'use client';

import { useId, useState } from 'react';
import { motion } from 'motion/react';
import { Search } from 'lucide-react';
import { Lightbox } from './Lightbox';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

export function HeatmapViewer({ imageUrl, heatmap }: { imageUrl: string; heatmap: string | null }) {
  const [visible, setVisible] = useState(true);
  const [opacity, setOpacity] = useState(60);
  const sliderId = useId();
  const reduce = usePrefersReducedMotion();

  const overlay = heatmap ? (
    <motion.img
      src={heatmap}
      alt=""
      aria-hidden
      className="pointer-events-none absolute inset-0 size-full rounded-md object-fill mix-blend-screen"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: visible ? opacity / 100 : 0 }}
      transition={{ duration: reduce ? 0 : visible ? 0.9 : 0.25 }}
    />
  ) : null;

  const footer = heatmap ? (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <div className="flex items-center gap-3">
        <button
          type="button"
          role="switch"
          aria-checked={visible}
          onClick={() => setVisible((v) => !v)}
          className={`relative h-6 w-11 cursor-pointer rounded-full transition-colors duration-200 ${visible ? 'bg-accent' : 'bg-surface-2 ring-1 ring-border'}`}
        >
          <span className="sr-only">Isı haritasını göster</span>
          <motion.span
            className="absolute top-0.5 left-0.5 size-5 rounded-full bg-fg"
            animate={{ x: visible ? 20 : 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        </button>
        <span className="text-sm">Isı haritası</span>
      </div>
      <div className="flex min-w-48 flex-1 items-center gap-3">
        <label htmlFor={sliderId} className="text-sm text-muted">
          Yoğunluk
        </label>
        <input
          id={sliderId}
          type="range"
          min={0}
          max={100}
          value={opacity}
          disabled={!visible}
          onChange={(e) => setOpacity(Number(e.target.value))}
          className="h-11 flex-1 cursor-pointer accent-[var(--color-accent)] disabled:cursor-not-allowed disabled:opacity-40"
        />
        <span className="w-11 text-right text-sm tabular-nums text-fg/80">%{opacity}</span>
      </div>
    </div>
  ) : (
    <p className="text-sm text-muted">Bu model ısı haritası üretmedi.</p>
  );

  return (
    <Lightbox
      src={imageUrl}
      alt="Yüklenen röntgen"
      overlay={overlay}
      loupe
      footer={
        <>
          {footer}
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted [@media(hover:none)]:hidden">
            <Search aria-hidden className="size-3.5" />
            Ayrıntıya bakmak için fareyle görüntünün üzerinde gezinin.
          </p>
        </>
      }
    />
  );
}
