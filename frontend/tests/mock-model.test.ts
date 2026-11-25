import { expect, test } from 'vitest';
import { CLASS_KEYS } from '@/lib/classes';
import { buildMockHeatmap, hashBytes, mockPredict } from '@/lib/mock-model';

const png = (seed: number) => new Uint8Array([0x89, 0x50, 0x4e, 0x47, seed & 0xff, (seed >> 8) & 0xff, 2, 3]);

test('hashBytes is stable and input-sensitive', () => {
  expect(hashBytes(png(1))).toBe(hashBytes(png(1)));
  expect(hashBytes(png(1))).not.toBe(hashBytes(png(2)));
});

test('mockPredict is deterministic', () => {
  expect(mockPredict(png(1))).toEqual(mockPredict(png(1)));
});

test('probabilities sum to 1 and winner is within 0.70–0.97', () => {
  for (let s = 0; s < 50; s++) {
    const r = mockPredict(png(s));
    const sum = CLASS_KEYS.reduce((a, k) => a + r.probabilities[k], 0);
    expect(sum).toBeCloseTo(1, 6);
    expect(r.confidence).toBe(r.probabilities[r.prediction]);
    expect(r.confidence).toBeGreaterThanOrEqual(0.7);
    expect(r.confidence).toBeLessThanOrEqual(0.97);
    for (const k of CLASS_KEYS) if (k !== r.prediction) expect(r.probabilities[k]).toBeLessThan(r.confidence);
    expect(r.model_version).toBe('mock-resnet50');
    expect(r.model).toBe('resnet50');
    expect(r.heatmap).toMatch(/^data:image\/svg\+xml;base64,/);
  }
});

test('all four classes are reachable', () => {
  const seen = new Set(Array.from({ length: 200 }, (_, s) => mockPredict(png(s)).prediction));
  expect(seen.size).toBe(4);
});

test('heatmap is a transparent 512x512 SVG with hotspots', () => {
  const svg = Buffer.from(buildMockHeatmap(42).split(',')[1], 'base64').toString('utf8');
  expect(svg).toContain('viewBox="0 0 512 512"');
  expect(svg).toContain('radialGradient');
  expect(svg).not.toMatch(/<rect[^>]*fill="(#000|black)"/);
});

test('each model gives its own deterministic answer for the same image', () => {
  const a = mockPredict(png(7), 'resnet50');
  const b = mockPredict(png(7), 'densenet121');
  expect(b.model).toBe('densenet121');
  expect(b.model_version).toBe('mock-densenet121');
  expect(a.probabilities).not.toEqual(b.probabilities);
  expect(mockPredict(png(7), 'densenet121')).toEqual(b);
});
