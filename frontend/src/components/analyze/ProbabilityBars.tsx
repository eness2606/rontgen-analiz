'use client';

import { motion } from 'motion/react';
import { CLASS_KEYS, CLASS_META, type ClassKey } from '@/lib/classes';
import { formatPercent } from '@/lib/format';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

export function ProbabilityBars({ probabilities, winner }: { probabilities: Record<ClassKey, number>; winner: ClassKey }) {
  const reduce = usePrefersReducedMotion();
  const rows = [...CLASS_KEYS].sort((a, b) => probabilities[b] - probabilities[a]);

  return (
    <ul className="space-y-3.5" aria-label="Sınıf olasılıkları">
      {rows.map((k, i) => {
        const pct = probabilities[k] * 100;
        const meta = CLASS_META[k];
        return (
          <li key={k}>
            <div className="mb-1.5 flex items-baseline justify-between text-sm">
              <span className={k === winner ? 'font-semibold text-fg' : 'text-muted'}>{meta.label}</span>
              <span className="tabular-nums text-fg/80">{formatPercent(probabilities[k])}</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-surface-2">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: meta.colorVar, opacity: k === winner ? 1 : 0.55 }}
                initial={reduce ? false : { width: 0 }}
                animate={{ width: `${Math.max(pct, 0.5)}%` }}
                transition={{ duration: 0.8, delay: 0.25 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}
