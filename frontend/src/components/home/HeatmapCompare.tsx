'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, useInView } from 'motion/react';
import { MoveHorizontal } from 'lucide-react';
import { XRAY_BY_CLASS } from '@/content/xrays';
import { HeatSpots } from '@/components/xray/HeatSpots';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

const SAMPLE = XRAY_BY_CLASS.covid19;

/** Drag (or use arrow keys) to wipe the heatmap across the radiograph. */
export function HeatmapCompare() {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -25% 0px' });
  const reduce = usePrefersReducedMotion();
  const touched = useRef(false);

  // One hint sweep the first time it scrolls into view.
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(50, [50, 82, 18, 50], {
      duration: 2.4,
      ease: 'easeInOut',
      onUpdate: (v) => {
        if (!touched.current) setPos(v);
      },
    });
    return () => c.stop();
  }, [inView, reduce]);

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[34rem]">
      <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-black p-3">
        <div className="relative select-none overflow-hidden rounded-[1.1rem]" style={{ aspectRatio: `${SAMPLE.width} / ${SAMPLE.height}` }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- static sample */}
          <img src={SAMPLE.src} alt="COVID-19 örneği: göğüs röntgeni" className="block size-full" draggable={false} />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <HeatSpots spots={SAMPLE.hotspots} />
          </div>

          <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-fg/90" style={{ left: `${pos}%` }}>
            <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-fg/40 bg-bg/80 text-fg shadow-xl backdrop-blur">
              <MoveHorizontal className="size-5" />
            </span>
          </div>

          <span aria-hidden className="pointer-events-none absolute top-3 left-3 rounded-full bg-bg/75 px-3 py-1 text-xs backdrop-blur">
            Isı haritası
          </span>
          <span aria-hidden className="pointer-events-none absolute top-3 right-3 rounded-full bg-bg/75 px-3 py-1 text-xs backdrop-blur">
            Röntgen
          </span>

          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={pos}
            aria-label="Isı haritasını kaydırarak karşılaştır"
            onPointerDown={() => (touched.current = true)}
            onKeyDown={() => (touched.current = true)}
            onChange={(e) => setPos(Number(e.target.value))}
            className="absolute inset-0 size-full cursor-ew-resize opacity-0"
          />
        </div>
      </div>
    </div>
  );
}
