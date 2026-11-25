'use client';

import { motion, useScroll, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

const GRID = 48;

/**
 * Fixed layer behind every page: three soft light fields drifting slowly,
 * plus a faint grid that moves at 30% of scroll speed for depth.
 * Light fields are radial gradients (no blur filter) so they stay cheap on phones.
 */
export function AmbientBackground() {
  const reduce = usePrefersReducedMotion();
  const { scrollY } = useScroll();
  // Loop within one grid cell so the layer never runs out.
  const gridY = useTransform(scrollY, (v) => (reduce ? 0 : -((v * 0.3) % GRID)));

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="ambient-orb ambient-orb-a" />
      <div className="ambient-orb ambient-orb-b" />
      <div className="ambient-orb ambient-orb-c" />
      <motion.div
        style={{ y: gridY }}
        className="bg-grid absolute inset-x-0 -top-12 -bottom-12 opacity-70 [mask-image:radial-gradient(ellipse_at_50%_30%,black_20%,transparent_75%)]"
      />
      {/* keeps text contrast steady over the brightest part of an orb */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,var(--color-bg)_100%)] opacity-60" />
    </div>
  );
}
