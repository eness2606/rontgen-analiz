type Size = { w: number; h: number };

/**
 * Background size/position for a magnifier lens over an image drawn with object-fit: contain
 * inside `box` (an exact wrapper is just the case with no letterboxing), so the point under
 * the cursor sits in the lens centre.
 */
export function loupeBackground({
  natural,
  box,
  point,
  lens,
  zoom,
}: {
  natural: Size;
  box: Size;
  point: { x: number; y: number };
  lens: number;
  zoom: number;
}): { backgroundSize: string; backgroundPosition: string } {
  const scale = Math.min(box.w / natural.w, box.h / natural.h);
  const w = natural.w * scale;
  const h = natural.h * scale;
  const ox = (box.w - w) / 2;
  const oy = (box.h - h) / 2;
  const x = -((point.x - ox) * zoom - lens / 2);
  const y = -((point.y - oy) * zoom - lens / 2);
  return {
    backgroundSize: `${w * zoom}px ${h * zoom}px`,
    // `+ 0` turns -0 into 0 so the string never reads "-0px"
    backgroundPosition: `${x + 0}px ${y + 0}px`,
  };
}
