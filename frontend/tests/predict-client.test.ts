import { afterEach, expect, test, vi } from 'vitest';
import { isRetryable, parsePredictResponse, predict, PredictError } from '@/lib/predict-client';

const valid = {
  prediction: 'pneumonia',
  confidence: 0.92,
  probabilities: { normal: 0.03, pneumonia: 0.92, tuberculosis: 0.02, covid19: 0.03 },
  heatmap: 'data:image/png;base64,AAAA',
  model_version: 'v1',
  processing_ms: 840,
};

afterEach(() => vi.unstubAllGlobals());

test('parsePredictResponse returns a valid response unchanged', () => {
  expect(parsePredictResponse(valid)).toEqual({ ...valid, model: null });
});

test('missing or null heatmap becomes null', () => {
  const { heatmap: _omit, ...noHeatmap } = valid;
  void _omit;
  expect(parsePredictResponse(noHeatmap).heatmap).toBeNull();
  expect(parsePredictResponse({ ...valid, heatmap: null }).heatmap).toBeNull();
});

test('missing model_version / processing_ms get safe defaults', () => {
  const { model_version: _a, processing_ms: _b, ...minimal } = valid;
  void _a;
  void _b;
  const r = parsePredictResponse(minimal);
  expect(r.model_version).toBe('bilinmiyor');
  expect(r.processing_ms).toBe(0);
});

test('rejects unknown class or incomplete probabilities', () => {
  expect(() => parsePredictResponse({ ...valid, prediction: 'flu' })).toThrow('Model beklenmeyen bir cevap döndürdü.');
  expect(() => parsePredictResponse({ ...valid, probabilities: { normal: 1 } })).toThrow('Model beklenmeyen bir cevap döndürdü.');
  expect(() => parsePredictResponse({ ...valid, confidence: '0.9' })).toThrow('Model beklenmeyen bir cevap döndürdü.');
  expect(() => parsePredictResponse(null)).toThrow('Model beklenmeyen bir cevap döndürdü.');
});

test('predict posts the file and parses the answer', async () => {
  const fetchMock = vi.fn(async () => Response.json(valid));
  vi.stubGlobal('fetch', fetchMock);
  const file = new File([new Uint8Array([1])], 'x.png', { type: 'image/png' });

  const r = await predict(file);

  expect(r.prediction).toBe('pneumonia');
  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe('/api/predict');
  expect(init.method).toBe('POST');
  expect((init.body as FormData).get('file')).toBeInstanceOf(File);
});

test('predict throws the server error message', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'Geçersiz görüntü dosyası.' }, { status: 415 })));
  await expect(predict(new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toThrow('Geçersiz görüntü dosyası.');
});

test('predict falls back to a generic message when error body is not JSON', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('<html>', { status: 500 })));
  await expect(predict(new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toThrow('Analiz sırasında bir hata oluştu.');
});

test('predict turns a network failure into a Turkish message', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
  await expect(predict(new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toThrow('Sunucuya bağlanılamadı. İnternet bağlantınızı kontrol edin.');
});

test('predict lets AbortError through untouched', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => { throw new DOMException('aborted', 'AbortError'); }));
  await expect(predict(new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toMatchObject({ name: 'AbortError' });
});

test('predict maps a platform 413 with a non-JSON body to the size message', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response('Request Entity Too Large FUNCTION_PAYLOAD_TOO_LARGE', { status: 413 })));
  await expect(predict(new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toThrow("Dosya 10 MB'tan büyük olamaz.");
});

test('raw base64 heatmap without a data: prefix becomes a PNG data URL', () => {
  expect(parsePredictResponse({ ...valid, heatmap: 'iVBORw0KGgo=' }).heatmap).toBe('data:image/png;base64,iVBORw0KGgo=');
  expect(parsePredictResponse({ ...valid, heatmap: 'https://x.test/h.png' }).heatmap).toBe('https://x.test/h.png');
  expect(parsePredictResponse({ ...valid, heatmap: '/heatmaps/1.png' }).heatmap).toBe('/heatmaps/1.png');
});

test('predict uses FastAPI-style {detail} error messages', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ detail: 'Görüntü okunamadı' }, { status: 400 })));
  await expect(predict(new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toThrow('Görüntü okunamadı');
});

test('predict errors carry the HTTP status so the UI can decide whether retrying makes sense', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'Geçersiz görüntü dosyası.' }, { status: 415 })));
  await expect(predict(new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toMatchObject({ status: 415 });
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
  await expect(predict(new File(['x'], 'x.png', { type: 'image/png' }))).rejects.toMatchObject({ status: undefined });
});

test('isRetryable: network and 5xx yes, 4xx no', () => {
  expect(isRetryable(new PredictError('x'))).toBe(true);
  expect(isRetryable(new PredictError('x', 502))).toBe(true);
  expect(isRetryable(new PredictError('x', 415))).toBe(false);
  expect(isRetryable(new PredictError('x', 413))).toBe(false);
});

test('predict sends the chosen model and keeps it in the result', async () => {
  const fetchMock = vi.fn(async () => Response.json({ ...valid, model: 'densenet121' }));
  vi.stubGlobal('fetch', fetchMock);
  const r = await predict(new File([new Uint8Array([1])], 'x.png', { type: 'image/png' }), undefined, 'densenet121');
  const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect((init.body as FormData).get('model')).toBe('densenet121');
  expect(r.model).toBe('densenet121');
});

test('model is null when the backend does not say', () => {
  expect(parsePredictResponse(valid).model).toBeNull();
});
