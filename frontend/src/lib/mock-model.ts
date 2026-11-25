import { CLASS_KEYS, type ClassKey } from './classes';
import type { PredictResponse } from './types';
import { DEFAULT_MODEL } from './models';

/** FNV-1a 32-bit hash. */
export function hashBytes(bytes: Uint8Array): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** Small deterministic PRNG (mulberry32) so one seed gives a stable series of numbers. */
function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Transparent 512x512 SVG with 1–3 hotspots over the lung fields, as a base64 data URL. */
export function buildMockHeatmap(seed: number): string {
  const r = rng(seed ^ 0x9e3779b9);
  const count = 1 + Math.floor(r() * 3);
  const spots: string[] = [];
  const grads: string[] = [];
  for (let i = 0; i < count; i++) {
    const leftLung = r() < 0.5;
    const cx = Math.round(512 * (leftLung ? 0.25 + r() * 0.2 : 0.55 + r() * 0.2));
    const cy = Math.round(512 * (0.3 + r() * 0.45));
    const rad = Math.round(55 + r() * 60);
    grads.push(
      `<radialGradient id="g${i}"><stop offset="0" stop-color="#ff2d2d" stop-opacity="0.95"/><stop offset="0.35" stop-color="#ffb020" stop-opacity="0.75"/><stop offset="0.7" stop-color="#22d3ee" stop-opacity="0.35"/><stop offset="1" stop-color="#22d3ee" stop-opacity="0"/></radialGradient>`,
    );
    spots.push(`<circle cx="${cx}" cy="${cy}" r="${rad}" fill="url(#g${i})"/>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" preserveAspectRatio="none"><defs>${grads.join('')}</defs>${spots.join('')}</svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
}

/** Fake model: the same image and model always give the same result; each model answers differently. */
export function mockPredict(bytes: Uint8Array, model: string = DEFAULT_MODEL): PredictResponse {
  const seed = (hashBytes(bytes) ^ hashBytes(new TextEncoder().encode(model))) >>> 0;
  const r = rng(seed);
  const prediction: ClassKey = CLASS_KEYS[seed % CLASS_KEYS.length];
  const confidence = round4(0.7 + r() * 0.27);

  const others = CLASS_KEYS.filter((k) => k !== prediction);
  const weights = others.map(() => 0.1 + r());
  const wsum = weights.reduce((a, b) => a + b, 0);
  const rest = 1 - confidence;

  const probabilities = { [prediction]: confidence } as Record<ClassKey, number>;
  let assigned = confidence;
  others.forEach((k, i) => {
    const p = i === others.length - 1 ? round4(1 - assigned) : round4((rest * weights[i]) / wsum);
    probabilities[k] = p;
    assigned += p;
  });

  return {
    prediction,
    confidence,
    probabilities,
    heatmap: buildMockHeatmap(seed),
    model_version: `mock-${model}`,
    model,
    processing_ms: 900 + (seed % 1100),
  };
}

function round4(n: number) {
  return Math.round(n * 10000) / 10000;
}
