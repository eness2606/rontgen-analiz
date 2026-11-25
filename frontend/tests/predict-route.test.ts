import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { POST } from '@/app/api/predict/route';
import { CLASS_KEYS } from '@/lib/classes';
import { MAX_BYTES } from '@/lib/validate-file';

const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3]);

function requestWith(file?: File) {
  const fd = new FormData();
  if (file) fd.append('file', file);
  return new Request('http://localhost/api/predict', { method: 'POST', body: fd });
}

beforeEach(() => {
  vi.stubEnv('MOCK_DELAY_MS', '0');
  vi.stubEnv('BACKEND_URL', '');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('400 when no file', async () => {
  const res = await POST(requestWith());
  expect(res.status).toBe(400);
  expect(await res.json()).toEqual({ error: 'Lütfen bir röntgen görüntüsü seçin.' });
});

test('415 when declared type is not an image', async () => {
  const res = await POST(requestWith(new File(['%PDF'], 'a.pdf', { type: 'application/pdf' })));
  expect(res.status).toBe(415);
  expect((await res.json()).error).toMatch(/PNG, JPG veya WEBP/);
});

test('415 when bytes are not an image', async () => {
  const res = await POST(requestWith(new File(['hello'], 'fake.png', { type: 'image/png' })));
  expect(res.status).toBe(415);
  expect(await res.json()).toEqual({ error: 'Geçersiz görüntü dosyası.' });
});

test('413 when over 10 MB', async () => {
  const big = new Uint8Array(MAX_BYTES + 1);
  big.set(PNG);
  const res = await POST(requestWith(new File([big], 'big.png', { type: 'image/png' })));
  expect(res.status).toBe(413);
  expect((await res.json()).error).toMatch(/10 MB/);
});

test('200 mock response matches the contract', async () => {
  const res = await POST(requestWith(new File([PNG], 'x.png', { type: 'image/png' })));
  expect(res.status).toBe(200);
  const body = await res.json();
  expect(CLASS_KEYS).toContain(body.prediction);
  expect(typeof body.heatmap).toBe('string');
  expect(body.model_version).toBe('mock-resnet50');
  expect(body.model).toBe('resnet50');
  expect(typeof body.processing_ms).toBe('number');
});

test('proxies to BACKEND_URL/predict and relays the response', async () => {
  vi.stubEnv('BACKEND_URL', 'http://model.test/');
  const upstream = { prediction: 'normal', confidence: 0.9, probabilities: {}, heatmap: null, model_version: 'v1', processing_ms: 5 };
  const fetchMock = vi.fn(async () => Response.json(upstream, { status: 200 }));
  vi.stubGlobal('fetch', fetchMock);

  const res = await POST(requestWith(new File([PNG], 'x.png', { type: 'image/png' })));

  expect(fetchMock).toHaveBeenCalledOnce();
  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe('http://model.test/predict');
  expect((init.body as FormData).get('file')).toBeInstanceOf(File);
  expect(res.status).toBe(200);
  expect(await res.json()).toEqual(upstream);
});

test('relays backend error status and body', async () => {
  vi.stubEnv('BACKEND_URL', 'http://model.test');
  vi.stubGlobal('fetch', vi.fn(async () => Response.json({ error: 'Model hatası' }, { status: 500 })));
  const res = await POST(requestWith(new File([PNG], 'x.png', { type: 'image/png' })));
  expect(res.status).toBe(500);
  expect(await res.json()).toEqual({ error: 'Model hatası' });
});

test('502 when backend is unreachable', async () => {
  vi.stubEnv('BACKEND_URL', 'http://model.test');
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
  const res = await POST(requestWith(new File([PNG], 'x.png', { type: 'image/png' })));
  expect(res.status).toBe(502);
  expect(await res.json()).toEqual({ error: 'Model sunucusuna ulaşılamadı.' });
});

test('413 from Content-Length before buffering the body', async () => {
  const req = new Request('http://localhost/api/predict', {
    method: 'POST',
    headers: { 'content-length': String(MAX_BYTES + 1024 * 1024) },
    body: 'x',
  });
  const formData = vi.spyOn(req, 'formData');
  const res = await POST(req);
  expect(res.status).toBe(413);
  expect(formData).not.toHaveBeenCalled();
});

function requestWithModel(file: File, model: string) {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('model', model);
  return new Request('http://localhost/api/predict', { method: 'POST', body: fd });
}

test('mock honours the chosen model', async () => {
  const res = await POST(requestWithModel(new File([PNG], 'x.png', { type: 'image/png' }), 'densenet121'));
  expect((await res.json()).model).toBe('densenet121');
});

test('unknown model is a 400 in mock mode', async () => {
  const res = await POST(requestWithModel(new File([PNG], 'x.png', { type: 'image/png' }), 'vgg16'));
  expect(res.status).toBe(400);
  expect(await res.json()).toEqual({ error: 'Bilinmeyen model: vgg16' });
});

test('forwards the chosen model to the backend', async () => {
  vi.stubEnv('BACKEND_URL', 'http://model.test');
  const fetchMock = vi.fn(async () => Response.json({ ok: true }));
  vi.stubGlobal('fetch', fetchMock);
  await POST(requestWithModel(new File([PNG], 'x.png', { type: 'image/png' }), 'densenet121'));
  const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect((init.body as FormData).get('model')).toBe('densenet121');
});
