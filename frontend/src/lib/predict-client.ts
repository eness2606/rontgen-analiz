import { CLASS_KEYS, isClassKey, type ClassKey } from './classes';
import type { PredictResponse } from './types';
import { ERR_SIZE } from './validate-file';
import { prepareUpload } from './resize';

const BAD_RESPONSE = 'Model beklenmeyen bir cevap döndürdü.';
const GENERIC_ERROR = 'Analiz sırasında bir hata oluştu.';
const NETWORK_ERROR = 'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.';

/** Error with the HTTP status that caused it (undefined for network failures). */
export class PredictError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'PredictError';
  }
}

/** Retrying the same file only helps for network failures and server-side (5xx) errors. */
export function isRetryable(e: unknown): boolean {
  if (!(e instanceof PredictError)) return true;
  return e.status === undefined || e.status >= 500;
}

const isProb = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;

/** Accepts data: URLs, absolute/relative URLs, or bare base64 (common from Python backends). */
function normaliseHeatmap(v: unknown): string | null {
  if (typeof v !== 'string' || v.trim() === '') return null;
  const s = v.trim();
  if (/^(data:|https?:\/\/|\/)/.test(s)) return s;
  return `data:image/png;base64,${s}`;
}

/** Validates a backend answer against the contract. Throws a Turkish error if it does not match. */
export function parsePredictResponse(json: unknown): PredictResponse {
  if (!json || typeof json !== 'object') throw new Error(BAD_RESPONSE);
  const o = json as Record<string, unknown>;
  if (!isClassKey(o.prediction) || !isProb(o.confidence)) throw new Error(BAD_RESPONSE);

  const raw = o.probabilities as Record<string, unknown> | undefined;
  if (!raw || typeof raw !== 'object') throw new Error(BAD_RESPONSE);
  const probabilities = {} as Record<ClassKey, number>;
  for (const k of CLASS_KEYS) {
    if (!isProb(raw[k])) throw new Error(BAD_RESPONSE);
    probabilities[k] = raw[k];
  }

  return {
    prediction: o.prediction,
    confidence: o.confidence,
    probabilities,
    heatmap: normaliseHeatmap(o.heatmap),
    model_version: typeof o.model_version === 'string' ? o.model_version : 'bilinmiyor',
    processing_ms: typeof o.processing_ms === 'number' ? o.processing_ms : 0,
    model: typeof o.model === 'string' && o.model ? o.model : null,
  };
}

function errorMessage(json: unknown): string {
  if (json && typeof json === 'object') {
    const o = json as { error?: unknown; detail?: unknown };
    if (typeof o.error === 'string') return o.error;
    if (typeof o.detail === 'string') return o.detail; // FastAPI HTTPException
  }
  return GENERIC_ERROR;
}

/** Sends the image to /api/predict. AbortError is re-thrown untouched so callers can ignore it. */
export async function predict(file: File, signal?: AbortSignal, model?: string): Promise<PredictResponse> {
  const upload = await prepareUpload(file);
  const body = new FormData();
  body.append('file', upload, upload.name);
  if (model) body.append('model', model);

  let res: Response;
  try {
    res = await fetch('/api/predict', { method: 'POST', body, signal });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new PredictError(NETWORK_ERROR);
  }

  const json: unknown = await res.json().catch(() => null);
  if (res.status === 413) throw new PredictError(ERR_SIZE, 413);
  if (!res.ok) throw new PredictError(errorMessage(json), res.status);
  return parsePredictResponse(json);
}
