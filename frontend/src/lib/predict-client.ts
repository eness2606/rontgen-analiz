import { CLASS_KEYS, isClassKey, type ClassKey } from './classes';
import type { PredictResponse } from './types';
import { ERR_SIZE } from './validate-file';
import { prepareUpload } from './resize';

const BAD_RESPONSE = 'Model beklenmeyen bir cevap döndürdü.';
const GENERIC_ERROR = 'Analiz sırasında bir hata oluştu.';
const NETWORK_ERROR = 'Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.';

const isProb = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;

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
    heatmap: typeof o.heatmap === 'string' && o.heatmap.length > 0 ? o.heatmap : null,
    model_version: typeof o.model_version === 'string' ? o.model_version : 'bilinmiyor',
    processing_ms: typeof o.processing_ms === 'number' ? o.processing_ms : 0,
  };
}

/** Sends the image to /api/predict. AbortError is re-thrown untouched so callers can ignore it. */
export async function predict(file: File, signal?: AbortSignal): Promise<PredictResponse> {
  const upload = await prepareUpload(file);
  const body = new FormData();
  body.append('file', upload, upload.name);

  let res: Response;
  try {
    res = await fetch('/api/predict', { method: 'POST', body, signal });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new Error(NETWORK_ERROR);
  }

  const json: unknown = await res.json().catch(() => null);
  if (res.status === 413) throw new Error(ERR_SIZE);
  if (!res.ok) {
    const msg = json && typeof json === 'object' && typeof (json as { error?: unknown }).error === 'string'
      ? (json as { error: string }).error
      : GENERIC_ERROR;
    throw new Error(msg);
  }
  return parsePredictResponse(json);
}
