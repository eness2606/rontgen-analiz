'use client';

import { motion } from 'motion/react';
import { RotateCcw } from 'lucide-react';
import { CLASS_META } from '@/lib/classes';
import { formatSeconds } from '@/lib/format';
import type { PredictResponse } from '@/lib/types';
import { Disclaimer } from '@/components/layout/Disclaimer';
import { CountUp } from './CountUp';
import { DiseaseCard } from './DiseaseCard';
import { HeatmapViewer } from './HeatmapViewer';
import { ProbabilityBars } from './ProbabilityBars';
import { useFocusOnMount } from './useFocusOnMount';

const enter = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export function ResultView({ previewUrl, result, onReset }: { previewUrl: string; result: PredictResponse; onReset: () => void }) {
  const meta = CLASS_META[result.prediction];
  const demo = result.model_version.startsWith('mock-');
  const headingRef = useFocusOnMount<HTMLHeadingElement>(true);
  // Only show the details the backend actually sent.
  const metaLine = [
    result.model_version !== 'bilinmiyor' && `Model ${result.model_version}`,
    result.processing_ms > 0 && formatSeconds(result.processing_ms),
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <motion.div {...enter(0)}>
          <HeatmapViewer imageUrl={previewUrl} heatmap={result.heatmap} />
        </motion.div>

        <motion.section {...enter(0.1)} aria-labelledby="sonuc-baslik" className="flex flex-col rounded-2xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-muted">Modelin tahmini</p>
            {demo && (
              <span className="rounded-full border border-c-pneumonia/40 bg-c-pneumonia/10 px-2.5 py-0.5 text-xs text-c-pneumonia" title="Gerçek model henüz bağlı değil; sonuçlar örnek amaçlıdır.">
                Demo modu
              </span>
            )}
          </div>
          <h2
            id="sonuc-baslik"
            ref={headingRef}
            tabIndex={-1}
            className="mt-2 text-4xl font-bold tracking-tight focus:outline-none sm:text-5xl"
            style={{ color: meta.colorVar }}
          >
            {meta.label}
          </h2>
          <p className="mt-1 text-sm text-muted">{meta.latin}</p>

          <div className="mt-5 flex items-baseline gap-2">
            <CountUp value={result.confidence} className="text-4xl font-semibold tracking-tight tabular-nums" />
            <span className="text-sm text-muted">güven</span>
          </div>

          <div className="mt-6 border-t border-border pt-5">
            <ProbabilityBars probabilities={result.probabilities} winner={result.prediction} />
          </div>

          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
            <p className="text-xs text-muted">{metaLine}</p>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-bg transition-colors duration-200 hover:bg-accent-strong"
            >
              <RotateCcw aria-hidden className="size-4" />
              Yeni analiz
            </button>
          </div>
        </motion.section>
      </div>

      <motion.div {...enter(0.25)}>
        <Disclaimer />
      </motion.div>

      <motion.div {...enter(0.35)}>
        <DiseaseCard condition={result.prediction} />
      </motion.div>
    </div>
  );
}
