'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, LoaderCircle } from 'lucide-react';
import { Lightbox } from './Lightbox';
import { useFocusOnMount } from './useFocusOnMount';



const LAST_STEP = 2;

export function ScanningView({
  previewUrl,
  fileName,
  modelLabel,
  onCancel,
}: {
  previewUrl: string;
  fileName: string;
  modelLabel: string;
  onCancel: () => void;
}) {
  const STEPS = ['Görüntü işleniyor', `${modelLabel} çalışıyor`, 'Isı haritası oluşturuluyor'];
  const [step, setStep] = useState(0);
  const headingRef = useFocusOnMount<HTMLHeadingElement>(true);

  useEffect(() => {
    const id = setInterval(() => setStep((s) => Math.min(s + 1, LAST_STEP)), 700);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Lightbox
        src={previewUrl}
        alt="Analiz edilen röntgen"
        overlay={
          <>
            <div className="absolute inset-0 rounded-md bg-accent/5" />
            <div className="scan-line" style={{ ['--scan-duration' as string]: '1.6s' }} />
          </>
        }
      />

      <div className="flex flex-col justify-center rounded-2xl border border-border bg-surface p-6">
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-3xl focus:outline-none">
          Analiz ediliyor
        </h2>
        <p className="mt-1 truncate text-sm text-muted">{fileName}</p>
        <ol className="mt-6 space-y-4" aria-live="polite">
          {STEPS.map((label, i) => {
            const done = i < step;
            const active = i === step;
            return (
              <motion.li
                key={label}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: i <= step ? 1 : 0.4, x: 0 }}
                transition={{ delay: i * 0.08 }}
                className="flex items-center gap-3"
              >
                <span
                  className={`grid size-7 place-items-center rounded-full border ${
                    done ? 'border-accent bg-accent text-bg' : active ? 'border-accent text-accent' : 'border-border text-muted'
                  }`}
                >
                  {done ? (
                    <Check aria-hidden className="size-4" />
                  ) : active ? (
                    <LoaderCircle aria-hidden className="size-4 animate-spin" />
                  ) : (
                    <span className="size-1.5 rounded-full bg-current" />
                  )}
                </span>
                <span className={active ? 'text-fg' : done ? 'text-fg/80' : 'text-muted'}>{label}</span>
                <span className="sr-only">{done ? '(tamamlandı)' : active ? '(sürüyor)' : '(bekliyor)'}</span>
              </motion.li>
            );
          })}
        </ol>
        <button
          type="button"
          onClick={onCancel}
          className="mt-8 min-h-11 cursor-pointer self-start rounded-xl border border-border px-4 py-2 text-sm text-muted transition-colors duration-200 hover:border-accent/50 hover:text-fg"
        >
          İptal et
        </button>
      </div>
    </div>
  );
}
