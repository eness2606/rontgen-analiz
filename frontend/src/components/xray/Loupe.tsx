'use client';

import { useState } from 'react';
import { loupeBackground } from '@/lib/loupe';

const LENS = 150; // px
const ZOOM = 2.2;

type Point = { x: number; y: number; w: number; h: number };

/**
 * Wraps a radiograph and shows a radiologist's magnifier under the mouse or pen.
 * The film is assumed to be drawn with object-fit: contain inside this box
 * (an exact wrapper works too). Touch keeps scrolling the page, so no lens there.
 */
export function Loupe({
  src,
  natural,
  className = '',
  style,
  children,
}: {
  src: string;
  natural: { w: number; h: number } | null;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}) {
  const [p, setP] = useState<Point | null>(null);

  return (
    <div
      className={`relative cursor-crosshair ${className}`}
      style={style}
      onPointerMove={(e) => {
        if (e.pointerType === 'touch') return;
        const r = e.currentTarget.getBoundingClientRect();
        setP({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height });
      }}
      onPointerLeave={() => setP(null)}
    >
      {children}
      {p && natural && (
        <div
          aria-hidden
          className="pointer-events-none absolute z-10 rounded-full border-2 border-accent/80 bg-black bg-no-repeat shadow-[0_0_0_6px_rgb(10_15_26/0.55),0_12px_40px_rgb(0_0_0/0.6)]"
          style={{
            width: LENS,
            height: LENS,
            left: p.x - LENS / 2,
            top: p.y - LENS / 2,
            backgroundImage: `url("${src}")`,
            filter: 'contrast(1.35) brightness(1.08)',
            ...loupeBackground({ natural, box: { w: p.w, h: p.h }, point: p, lens: LENS, zoom: ZOOM }),
          }}
        />
      )}
    </div>
  );
}
