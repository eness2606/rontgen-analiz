'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert } from 'lucide-react';
import { useLenis } from 'lenis/react';
import { isRetryable, predict } from '@/lib/predict-client';
import type { PredictResponse } from '@/lib/types';
import { DEMO_MODEL_LIST, type ModelInfo, type ModelList } from '@/lib/models';
import { ModelPicker } from './ModelPicker';
import { Dropzone } from './Dropzone';
import { SamplePicker } from './SamplePicker';
import { ResultView } from './ResultView';
import { ScanningView } from './ScanningView';
import { useFocusOnMount } from './useFocusOnMount';

type State =
  | { phase: 'idle' }
  | { phase: 'scanning'; file: File; previewUrl: string; model: string }
  | { phase: 'result'; file: File; previewUrl: string; model: string; result: PredictResponse }
  | { phase: 'error'; file: File; previewUrl: string; model: string; message: string; retryable: boolean };

const MIN_SCAN_MS = 1200;

export function AnalyzeFlow() {
  const [state, setState] = useState<State>({ phase: 'idle' });
  // Move focus into each new view only after the user has acted, never on first page load.
  const [interacted, setInteracted] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const urlRef = useRef<string | null>(null);
  const lenis = useLenis();
  const [modelList, setModelList] = useState<ModelList>(DEMO_MODEL_LIST);
  const [model, setModel] = useState<string>(DEMO_MODEL_LIST.default);

  // Which models the backend has loaded (falls back to the demo list).
  useEffect(() => {
    let alive = true;
    fetch('/api/models')
      .then((r) => r.json())
      .then((list: ModelList) => {
        if (!alive || !Array.isArray(list?.models) || list.models.length === 0) return;
        setModelList(list);
        setModel((cur) => (list.models.some((m) => m.id === cur) ? cur : list.default));
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  const releaseUrl = () => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = null;
  };

  const run = useCallback(async (file: File, previewUrl: string, model: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setInteracted(true);
    setState({ phase: 'scanning', file, previewUrl, model });

    const started = performance.now();
    try {
      const result = await predict(file, controller.signal, model);
      const wait = MIN_SCAN_MS - (performance.now() - started);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      if (controller.signal.aborted) return;
      setState({ phase: 'result', file, previewUrl, model, result });
    } catch (e) {
      if (controller.signal.aborted) return;
      setState({
        phase: 'error',
        file,
        previewUrl,
        model,
        message: e instanceof Error ? e.message : 'Analiz sırasında bir hata oluştu.',
        retryable: isRetryable(e),
      });
    }
  }, []);

  const start = (file: File) => {
    releaseUrl();
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    void run(file, url, model);
  };

  // Read the same X-ray again with the other model.
  const rerunWithOther = () => {
    if (state.phase !== 'result') return;
    const o = otherModel(state.model);
    if (!o) return;
    setModel(o.id);
    void run(state.file, state.previewUrl, o.id);
  };

  const labelOf = (id: string) => modelList.models.find((m) => m.id === id)?.label ?? id;
  const otherModel = (id: string): ModelInfo | undefined => modelList.models.find((m) => m.id !== id);

  const reset = () => {
    abortRef.current?.abort();
    releaseUrl();
    setInteracted(true);
    setState({ phase: 'idle' });
  };

  useEffect(
    () => () => {
      abortRef.current?.abort();
      releaseUrl();
    },
    [],
  );

  // A file dropped just outside the drop zone would otherwise make the browser open it and leave the site.
  useEffect(() => {
    const block = (e: DragEvent) => e.preventDefault();
    window.addEventListener('dragover', block);
    window.addEventListener('drop', block);
    return () => {
      window.removeEventListener('dragover', block);
      window.removeEventListener('drop', block);
    };
  }, []);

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
        {state.phase === 'idle' && (
          <>
            <ModelPicker models={modelList.models} value={model} onChange={setModel} />
            <IdleView onFile={start} autoFocus={interacted} />
          </>
        )}
        {state.phase === 'scanning' && (
          <ScanningView previewUrl={state.previewUrl} fileName={state.file.name} modelLabel={labelOf(state.model)} onCancel={reset} />
        )}
        {state.phase === 'result' && (
          <ResultView
            previewUrl={state.previewUrl}
            result={state.result}
            modelLabel={labelOf(state.result.model ?? state.model)}
            onReset={reset}
            other={otherModel(state.model) ? { label: otherModel(state.model)!.label, onRun: rerunWithOther } : undefined}
          />
        )}
        {state.phase === 'error' && (
          <ErrorView
            message={state.message}
            onRetry={state.retryable ? () => void run(state.file, state.previewUrl, state.model) : undefined}
            onReset={reset}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}

function ErrorView({ message, onRetry, onReset }: { message: string; onRetry?: () => void; onReset: () => void }) {
  const headingRef = useFocusOnMount<HTMLHeadingElement>(true);
  return (
    <div role="alert" className="mx-auto max-w-xl rounded-2xl border border-red-400/30 bg-red-400/5 p-6 sm:p-8">
      <div className="flex items-start gap-3">
        <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-red-300" />
        <div>
          <h2 ref={headingRef} tabIndex={-1} className="font-display text-2xl focus:outline-none">
            Analiz tamamlanamadı
          </h2>
          <p className="mt-1 text-sm text-fg/85">{message}</p>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="min-h-11 cursor-pointer rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-bg hover:bg-accent-strong"
          >
            Tekrar dene
          </button>
        )}
        <button
          type="button"
          onClick={onReset}
          className={`min-h-11 cursor-pointer rounded-xl px-4 py-2 text-sm ${
            onRetry ? 'border border-border hover:border-accent/50' : 'bg-accent font-semibold text-bg hover:bg-accent-strong'
          }`}
        >
          Başka görüntü seç
        </button>
      </div>
    </div>
  );
}

function IdleView({ onFile, autoFocus }: { onFile: (f: File) => void; autoFocus: boolean }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div>
        <Dropzone onFile={onFile} autoFocus={autoFocus} />
        <SamplePicker onFile={onFile} />
      </div>
      <aside className="rounded-2xl border border-border bg-surface p-6">
        <h2 className="font-semibold">Hangi görüntüler uygun?</h2>
        <ul className="mt-4 space-y-3 text-sm text-fg/85">
          <li>Önden çekilmiş (PA veya AP) göğüs röntgeni</li>
          <li>PNG, JPG ya da WEBP biçiminde, en fazla 10 MB</li>
          <li>Akciğerlerin tamamı görünecek şekilde kırpılmış görüntü</li>
        </ul>
        <h2 className="mt-8 font-semibold">Sonra ne olur?</h2>
        <p className="mt-3 text-sm leading-relaxed text-fg/85">
          Seçtiğiniz model görüntüyü Normal, Zatürre, Tüberküloz ve COVID-19 için puanlar. Her durumun olasılığını
          görürsünüz; isterseniz aynı görüntüyü diğer modelle de yorumlatabilirsiniz.
        </p>
        <p className="mt-4 text-xs text-muted">Görüntünüz yalnızca analiz için kullanılır ve saklanmaz.</p>
      </aside>
    </div>
  );
}
