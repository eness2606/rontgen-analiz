import { expect, test } from 'vitest';
import { CLASS_KEYS, CLASS_META } from '@/lib/classes';
import { DISEASES } from '@/content/diseases';

test('every class has meta and non-empty Turkish content', () => {
  expect(CLASS_KEYS).toEqual(['normal', 'pneumonia', 'tuberculosis', 'covid19']);
  for (const k of CLASS_KEYS) {
    expect(CLASS_META[k].label.length).toBeGreaterThan(0);
    expect(DISEASES[k].summary.length).toBeGreaterThan(40);
    expect(DISEASES[k].xrayFindings.length).toBeGreaterThanOrEqual(2);
    expect(DISEASES[k].symptoms.length).toBeGreaterThanOrEqual(2);
  }
});

test('anchors are unique and URL-safe', () => {
  const anchors = CLASS_KEYS.map((k) => CLASS_META[k].anchor);
  expect(new Set(anchors).size).toBe(4);
  for (const a of anchors) expect(a).toMatch(/^[a-z0-9-]+$/);
});

test('pneumonia anchor is spelled like the label (zaturre)', () => {
  expect(CLASS_META.pneumonia.anchor).toBe('zaturre');
});
