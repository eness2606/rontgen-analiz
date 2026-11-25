'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { predict } from '@/lib/predict-client';
import type { PredictResponse } from '@/lib/types';
import { Dropzone } from './Dropzone';
import { ResultView } from './ResultView';
import { ScanningView } from './ScanningView';

type State =
  | { phase: 'idle' }
  | { phase: 'scanning'; file: File; previewUrl: string }
  | { phase: 'result'; file: File; previewUrl: string; result: PredictResponse }
  | { phase: 'error'; file: File; previewUrl: string; message: string };

const MIN_SCAN_MS = 1200;

export function AnalyzeFlow() {
  const [state, setState] = useState<State>({ phase: 'idle' });
  const abortRef = useRef<AbortController | null>(null);
  const urlRef = useRef<string | null>(null);
  const lenis = useLenis();

  const releaseUrl = () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  };

  const run = useCallback(async (file: File, previewUrl: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setState({ phase: 'scanning', file, previewUrl });

    const started = performance.now();
    try {
      const result = await predict(file, controller.signal);
      const wait = MIN_SCAN_MS - (performance.now() - started);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      if (controller.signal.aborted) return;
      setState({ phase: 'result', file, previewUrl, result });
    } catch (e) {
      if (controller.signal.aborted) return;
      setState({ phase: 'error', file, previewUrl, message: e instanceof Error ? e.message : 'Analiz sırasında bir hata oluştu.' });
    }
  }, []);

  const start = (file: File) => {
    releaseUrl();
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    void run(file, url);
  };

  const reset = () => {
    abortRef.current?.abort();
    releaseUrl();
    setState({ phase: 'idle' });
  };

  useEffect(
    () => () => {
      abortRef.current?.abort();
      releaseUrl();
    },
    [],
  );

  // Lenis animates this, and jumps instantly when the user prefers reduced motion.
  useEffect(() => {
    if (state.phase !== 'result' && state.phase !== 'error') return;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0 });
  }, [state.phase, lenis]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={state.phase}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
      >
        {state.phase === 'idle' && <IdleView onFile={start} />}
        {state.phase === 'scanning' && <ScanningView previewUrl={state.previewUrl} fileName={state.file.name} onCancel={reset} />}
        {state.phase === 'result' && <ResultView previewUrl={state.previewUrl} result={state.result} onReset={reset} />}
        {state.phase === 'error' && (
          <div role="alert" className="mx-auto max-w-xl rounded-2xl border border-red-400/30 bg-red-400/5 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-red-300" />
              <div>
                <h2 className="font-semibold">Analiz tamamlanamadı</h2>
                <p className="mt-1 text-sm text-fg/85">{state.message}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void run(state.file, state.previewUrl)}
                className="min-h-11 cursor-pointer rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-bg hover:bg-accent-strong"
              >
                Tekrar dene
              </button>
              <button
                type="button"
                onClick={reset}
                className="min-h-11 cursor-pointer rounded-xl border border-border px-4 py-2 text-sm hover:border-accent/50"
              >
                Başka görüntü seç
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function IdleView({ onFile }: { onFile: (f: File) => void }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Dropzone onFile={onFile} />
      <aside className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="font-semibold">Hangi görüntüler uygun?</h2>
        <ul className="mt-4 space-y-3 text-sm text-fg/85">
          <li>Önden çekilmiş (PA veya AP) göğüs röntgeni</li>
          <li>PNG, JPG ya da WEBP biçiminde, en fazla 10 MB</li>
          <li>Akciğerlerin tamamı görünecek şekilde kırpılmış görüntü</li>
        </ul>
        <h2 className="mt-8 font-semibold">Sonra ne olur?</h2>
        <p className="mt-3 text-sm leading-relaxed text-fg/85">
          Model görüntüyü Normal, Zatürre, Tüberküloz ve COVID-19 için puanlar. Her durumun olasılığını ve modelin
          karar verirken baktığı bölgeleri gösteren ısı haritasını görürsünüz.
        </p>
        <p className="mt-4 text-xs text-muted">Görüntünüz yalnızca analiz için kullanılır ve saklanmaz.</p>
      </aside>
    </div>
  );
}
