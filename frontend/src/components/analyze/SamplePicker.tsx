'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { SAMPLE_XRAYS } from '@/content/xrays';

// Neutral names on purpose: the labels must not hint at the answer.
const ORDER = [2, 0, 3, 1];

/** Lets visitors try the flow without an X-ray of their own. */
export function SamplePicker({ onFile }: { onFile: (file: File) => void }) {
  const [loading, setLoading] = useState<number | null>(null);
  const [error, setError] = useState(false);

  async function pick(n: number, src: string) {
    setLoading(n);
    setError(false);
    try {
      const blob = await (await fetch(src)).blob();
      onFile(new File([blob], `ornek-${n}.jpg`, { type: 'image/jpeg' }));
    } catch {
      setError(true);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="mt-5">
      <p className="text-sm text-muted">Elinizde röntgen yok mu? Bir örnekle deneyin:</p>
      <ul className="mt-3 grid grid-cols-4 gap-3">
        {ORDER.map((idx, i) => {
          const s = SAMPLE_XRAYS[idx];
          const n = i + 1;
          return (
            <li key={s.src}>
              <motion.button
                type="button"
                onClick={() => pick(n, s.src)}
                disabled={loading !== null}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
                className="group relative block w-full cursor-pointer overflow-hidden rounded-xl border border-border bg-black text-left transition-colors duration-200 hover:border-accent/60 disabled:cursor-wait"
              >
                <span className="block aspect-square overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element -- static sample thumbnail */}
                  <img
                    src={s.src}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover opacity-80 transition-[opacity,transform] duration-500 group-hover:scale-[1.04] group-hover:opacity-100"
                  />
                </span>
                <span className="block px-2.5 py-2 text-xs text-fg/85">{loading === n ? 'Yükleniyor…' : `Örnek ${n}`}</span>
              </motion.button>
            </li>
          );
        })}
      </ul>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-200">
          Örnek görüntü yüklenemedi. Sayfayı yenileyip tekrar deneyin.
        </p>
      )}
    </div>
  );
}
