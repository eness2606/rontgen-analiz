'use client';

import { useId } from 'react';
import { motion } from 'motion/react';
import type { ModelInfo } from '@/lib/models';

/** Segmented control for choosing which network reads the X-ray. Arrow keys move between options. */
export function ModelPicker({ models, value, onChange }: { models: ModelInfo[]; value: string; onChange: (id: string) => void }) {
  const labelId = useId();

  function onKey(e: React.KeyboardEvent, i: number) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const next = models[(i + (e.key === 'ArrowRight' ? 1 : models.length - 1)) % models.length];
    onChange(next.id);
    (e.currentTarget.parentElement?.querySelector(`[data-id="${next.id}"]`) as HTMLElement | null)?.focus();
  }

  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2">
      <span id={labelId} className="text-sm text-muted">
        Yorumlayacak model
      </span>
      <div role="radiogroup" aria-labelledby={labelId} className="relative flex rounded-xl border border-border bg-surface/70 p-1">
        {models.map((m, i) => {
          const on = m.id === value;
          return (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={on}
              data-id={m.id}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(m.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={`relative isolate flex min-h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-sm transition-colors duration-200 ${
                on ? 'text-bg' : 'text-fg/75 hover:text-fg'
              }`}
            >
              {on && (
                <motion.span
                  layoutId="model-pill"
                  className="absolute inset-0 -z-10 rounded-lg bg-accent"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="font-medium">{m.label}</span>
              {!m.ready && (
                <span
                  className={`rounded-full px-1.5 py-px text-[0.65rem] ${on ? 'bg-bg/20 text-bg' : 'bg-c-pneumonia/15 text-c-pneumonia'}`}
                  title="Model dosyası henüz yüklenmedi; sonuçlar örnek amaçlıdır."
                >
                  demo
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
