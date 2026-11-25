'use client';

import { animate } from 'motion/react';
import { useEffect, useRef } from 'react';
import { formatPercent } from '@/lib/format';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

/** Counts from 0 up to `value` (a 0–1 fraction) and shows it as a percentage. */
export function CountUp({ value, duration = 0.9, className }: { value: number; duration?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();
  const target = value * 100;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduce) {
      el.textContent = formatPercent(value);
      return;
    }
    const controls = animate(0, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = formatPercent(v, { fromPercent: true });
      },
    });
    return () => controls.stop();
  }, [target, value, duration, reduce]);

  return (
    <span ref={ref} className={className}>
      {formatPercent(value)}
    </span>
  );
}
