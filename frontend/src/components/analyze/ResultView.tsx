'use client';

import { motion } from 'motion/react';
import { RotateCcw, Shuffle } from 'lucide-react';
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

export function ResultView({
  previewUrl,
  result,
  modelLabel,
  other,
  onReset,
}: {
  previewUrl: string;
  result: PredictResponse;
  modelLabel: string;
  /** The other model, to read the same X-ray again. */
  other?: { label: string; onRun: () => void };
  onReset: () => void;
}) {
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
            <p className="text-sm text-muted">
              <span className="font-medium text-fg">{modelLabel}</span> modelinin tahmini
            </p>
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
            className="mt-1 font-display text-5xl focus:outline-none sm:text-6xl"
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

          <p className="mt-auto pt-6 text-xs text-muted">{metaLine}</p>
          <div className="flex flex-wrap items-center gap-3 pt-3">
            {other && (
              <button
                type="button"
                onClick={other.onRun}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-border px-4 py-2 text-sm transition-[border-color,transform] duration-200 hover:-translate-y-px hover:border-accent/60 active:scale-[0.97]"
              >
                <Shuffle aria-hidden className="size-4 text-accent" />
                {other.label} ile yorumla
              </button>
            )}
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
