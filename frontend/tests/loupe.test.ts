import { expect, test } from 'vitest';
import { loupeBackground } from '@/lib/loupe';

test('box that exactly wraps the image: the point under the cursor sits in the lens centre', () => {
  const s = loupeBackground({ natural: { w: 800, h: 1000 }, box: { w: 400, h: 500 }, point: { x: 200, y: 250 }, lens: 150, zoom: 2 });
  expect(s.backgroundSize).toBe('800px 1000px');
  expect(s.backgroundPosition).toBe('-325px -425px');
});

test('object-contain letterboxing is taken into account', () => {
  // 800x800 image in a 400x500 box → drawn 400x400, 50px bands above and below
  const s = loupeBackground({ natural: { w: 800, h: 800 }, box: { w: 400, h: 500 }, point: { x: 0, y: 50 }, lens: 100, zoom: 2 });
  expect(s.backgroundSize).toBe('800px 800px');
  expect(s.backgroundPosition).toBe('50px 50px');
});
