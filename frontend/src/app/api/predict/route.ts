import { mockPredict } from '@/lib/mock-model';
import { DEFAULT_MODEL, isModelId } from '@/lib/models';
import { ERR_NOT_IMAGE, ERR_SIZE, MAX_BYTES, sniffImageType, validateImageFile } from '@/lib/validate-file';

// Free hosting tiers (Render, HF Spaces) can take well over 30 s on a cold start.
const BACKEND_TIMEOUT_MS = 60_000;

function error(status: number, message: string) {
  return Response.json({ error: message }, { status });
}

/**
 * POST /api/predict — multipart/form-data, field "file".
 * If BACKEND_URL is set, the file is forwarded to `${BACKEND_URL}/predict` and the answer is relayed as-is.
 * Otherwise a deterministic mock model answers (demo mode).
 */
export async function POST(req: Request): Promise<Response> {
  // Reject oversized uploads before buffering them (multipart overhead allowance: 64 KB).
  const declared = Number(req.headers.get('content-length'));
  if (Number.isFinite(declared) && declared > MAX_BYTES + 64 * 1024) return error(413, ERR_SIZE);

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return error(400, 'Lütfen bir röntgen görüntüsü seçin.');
  }

  const file = form.get('file');
  if (!(file instanceof File)) return error(400, 'Lütfen bir röntgen görüntüsü seçin.');

  const invalid = validateImageFile(file);
  if (invalid) return error(invalid === ERR_SIZE ? 413 : 415, invalid);

  const bytes = new Uint8Array(await file.arrayBuffer());
  // A JPEG renamed to .png is fine; only content that is not an image at all is rejected.
  if (!sniffImageType(bytes)) return error(415, ERR_NOT_IMAGE);

  const model = form.get('model');
  const modelId = typeof model === 'string' && model ? model : DEFAULT_MODEL;

  const backend = process.env.BACKEND_URL?.trim();
  if (backend) return forward(backend, file, modelId);

  if (!isModelId(modelId)) return error(400, `Bilinmeyen model: ${modelId}`);

  const delay = mockDelay(bytes.length);
  if (delay > 0) await new Promise((r) => setTimeout(r, delay));
  return Response.json(mockPredict(bytes, modelId));
}

async function forward(backend: string, file: File, model: string): Promise<Response> {
  const body = new FormData();
  body.append('file', file, file.name);
  body.append('model', model);
  try {
    const upstream = await fetch(`${backend.replace(/\/+$/, '')}/predict`, {
      method: 'POST',
      body,
      signal: AbortSignal.timeout(BACKEND_TIMEOUT_MS),
    });
    const text = await upstream.text();
    return new Response(text, {
      status: upstream.status,
      headers: { 'content-type': upstream.headers.get('content-type') ?? 'application/json' },
    });
  } catch {
    return error(502, 'Model sunucusuna ulaşılamadı.');
  }
}

function mockDelay(size: number): number {
  const fixed = process.env.MOCK_DELAY_MS;
  if (fixed !== undefined && fixed !== '') return Math.max(0, Number(fixed) || 0);
  return 1000 + (size % 1000);
}
