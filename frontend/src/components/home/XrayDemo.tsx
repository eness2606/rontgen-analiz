'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Pause, Play } from 'lucide-react';
import { SAMPLE_XRAYS, type SampleXray } from '@/content/xrays';
import { CLASS_META } from '@/lib/classes';
import { formatPercent } from '@/lib/format';
import { HeatSpots } from '@/components/xray/HeatSpots';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

const SCAN_S = 2.4;
const HOLD_MS = 2600;
const LOUPE = 150; // px
const ZOOM = 2.2;

type Loupe = { x: number; y: number; w: number; h: number };

/**
 * The hero's live demo: a real radiograph is scanned top to bottom, the heatmap
 * develops behind the scan line, the result tag lands, then the next film.
 * Hovering the film shows a radiologist's loupe.
 */
export function XrayDemo() {
  const reduce = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [scanning, setScanning] = useState(true);
  const [playing, setPlaying] = useState(true);
  const [loupe, setLoupe] = useState<Loupe | null>(null);

  const sample = SAMPLE_XRAYS[index];
  const meta = CLASS_META[sample.key];
  const running = playing && !reduce;
  const showResult = !running || !scanning;

  useEffect(() => {
    if (!running) return;
    const t = setTimeout(
      () => {
        if (scanning) setScanning(false);
        else {
          setIndex((i) => (i + 1) % SAMPLE_XRAYS.length);
          setScanning(true);
        }
      },
      scanning ? SCAN_S * 1000 : HOLD_MS,
    );
    return () => clearTimeout(t);
  }, [scanning, running]);

  return (
    <div className="relative mx-auto w-full max-w-[26rem]">
      <div aria-hidden className="absolute -inset-10 rounded-[3rem] bg-accent/10 blur-3xl" />

      <figure className="relative overflow-hidden rounded-[1.75rem] border border-border bg-black p-3 shadow-2xl shadow-black/60">
        <div
          className="relative cursor-crosshair overflow-hidden rounded-[1.1rem] bg-black"
          style={{ aspectRatio: '4 / 5' }}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return;
            const r = e.currentTarget.getBoundingClientRect();
            setLoupe({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height });
          }}
          onPointerLeave={() => setLoupe(null)}
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={sample.key}
              className="absolute inset-0 grid place-items-center"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <Film sample={sample} scanning={running && scanning} />
            </motion.div>
          </AnimatePresence>

          <span aria-hidden className="absolute top-3 left-4 font-display text-2xl text-fg/70">
            R
          </span>

          {loupe && (
            <div
              aria-hidden
              className="pointer-events-none absolute rounded-full border-2 border-accent/80 bg-black bg-no-repeat shadow-[0_0_0_6px_rgb(10_15_26/0.55),0_12px_40px_rgb(0_0_0/0.6)]"
              style={{
                width: LOUPE,
                height: LOUPE,
                left: loupe.x - LOUPE / 2,
                top: loupe.y - LOUPE / 2,
                backgroundImage: `url(${sample.src})`,
                filter: 'contrast(1.35) brightness(1.08)',
                ...loupeBackground(sample, loupe),
              }}
            />
          )}
        </div>

        <figcaption className="flex min-h-14 items-center justify-between gap-3 px-2 pt-3">
          <AnimatePresence mode="wait" initial={false}>
            {showResult ? (
              <motion.div
                key={`r-${sample.key}`}
                className="flex items-baseline gap-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
              >
                <span className="size-2.5 self-center rounded-full" style={{ backgroundColor: meta.colorVar }} />
                <span className="font-display text-2xl" style={{ color: meta.colorVar }}>
                  {meta.label}
                </span>
                <span className="text-sm text-muted tabular-nums">{formatPercent(sample.demoConfidence)}</span>
              </motion.div>
            ) : (
              <motion.span key={`s-${index}`} className="text-sm text-muted" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Taranıyor…
              </motion.span>
            )}
          </AnimatePresence>
          {!reduce && (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Demoyu duraklat' : 'Demoyu oynat'}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-border text-muted transition-colors duration-200 hover:border-accent/60 hover:text-fg active:scale-95"
            >
              {playing ? <Pause aria-hidden className="size-4" /> : <Play aria-hidden className="size-4" />}
            </button>
          )}
        </figcaption>
      </figure>
    </div>
  );
}

/** The radiograph sized to the frame, with the heatmap and scan line on the image itself. */
function Film({ sample, scanning }: { sample: SampleXray; scanning: boolean }) {
  const portrait = sample.height / sample.width >= 5 / 4;
  return (
    <div
      className="relative"
      style={{
        aspectRatio: `${sample.width} / ${sample.height}`,
        ...(portrait ? { height: '100%' } : { width: '100%' }),
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- small static file, sized by its frame */}
      <img src={sample.src} alt="" className="block size-full" draggable={false} />
      <motion.div
        key={String(scanning)}
        className="absolute inset-0"
        initial={scanning ? { clipPath: 'inset(0 0 100% 0)' } : false}
        animate={{ clipPath: 'inset(0 0 0% 0)' }}
        transition={{ duration: scanning ? SCAN_S : 0, ease: 'linear' }}
      >
        <HeatSpots spots={sample.hotspots} pulse={!scanning} />
      </motion.div>
      {scanning && (
        <motion.div
          aria-hidden
          className="absolute inset-x-0 h-0.5 bg-accent shadow-[0_0_22px_5px_rgb(34_211_238/0.55)]"
          initial={{ top: '0%' }}
          animate={{ top: '100%' }}
          transition={{ duration: SCAN_S, ease: 'linear' }}
        />
      )}
    </div>
  );
}

/** Positions the zoomed film inside the loupe so the point under the cursor sits in its centre. */
function loupeBackground(sample: { width: number; height: number }, l: Loupe): React.CSSProperties {
  const scale = Math.min(l.w / sample.width, l.h / sample.height);
  const w = sample.width * scale;
  const h = sample.height * scale;
  const ox = (l.w - w) / 2;
  const oy = (l.h - h) / 2;
  return {
    backgroundSize: `${w * ZOOM}px ${h * ZOOM}px`,
    backgroundPosition: `${-((l.x - ox) * ZOOM - LOUPE / 2)}px ${-((l.y - oy) * ZOOM - LOUPE / 2)}px`,
  };
}
