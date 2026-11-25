import { expect, test } from 'vitest';
import { fitWithin, needsDownscale, UPLOAD_SOFT_LIMIT } from '@/lib/resize';

test('fitWithin keeps aspect ratio and caps the long side', () => {
  expect(fitWithin(4000, 3000, 2048)).toEqual({ width: 2048, height: 1536 });
  expect(fitWithin(1000, 5000, 2048)).toEqual({ width: 410, height: 2048 });
  expect(fitWithin(800, 600, 2048)).toEqual({ width: 800, height: 600 });
});

test('only files above the soft limit are downscaled', () => {
  expect(UPLOAD_SOFT_LIMIT).toBeLessThan(4.5 * 1024 * 1024);
  expect(needsDownscale({ size: UPLOAD_SOFT_LIMIT })).toBe(false);
  expect(needsDownscale({ size: UPLOAD_SOFT_LIMIT + 1 })).toBe(true);
});
