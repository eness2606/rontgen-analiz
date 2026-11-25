import { afterEach, expect, test, vi } from 'vitest';
import { GET } from '@/app/api/models/route';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

test('without a backend both models are listed in demo mode', async () => {
  vi.stubEnv('BACKEND_URL', '');
  const body = await (await GET()).json();
  expect(body).toEqual({
    default: 'resnet50',
    models: [
      { id: 'resnet50', label: 'ResNet50', ready: false },
      { id: 'densenet121', label: 'DenseNet121', ready: false },
    ],
  });
});

test('relays the backend list', async () => {
  vi.stubEnv('BACKEND_URL', 'http://model.test/');
  const list = { default: 'densenet121', models: [{ id: 'densenet121', label: 'DenseNet121', ready: true }] };
  const fetchMock = vi.fn(async () => Response.json(list));
  vi.stubGlobal('fetch', fetchMock);
  expect(await (await GET()).json()).toEqual(list);
  expect((fetchMock.mock.calls[0] as unknown as [string])[0]).toBe('http://model.test/models');
});

test('falls back to the demo list when the backend is down', async () => {
  vi.stubEnv('BACKEND_URL', 'http://model.test');
  vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('fetch failed'); }));
  const body = await (await GET()).json();
  expect(body.models.map((m: { id: string }) => m.id)).toEqual(['resnet50', 'densenet121']);
});
