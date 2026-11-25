'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useScroll, useSpring } from 'motion/react';
import { FileImage } from 'lucide-react';
import { RevealHeading } from '@/components/ui/RevealHeading';
import { XRAY_BY_CLASS } from '@/content/xrays';
import { CLASS_KEYS, CLASS_META } from '@/lib/classes';
import { formatPercent } from '@/lib/format';
import { HeatSpots } from '@/components/xray/HeatSpots';

const STEPS = [
  { title: 'Röntgeni yükleyin', text: 'Önden çekilmiş bir göğüs röntgenini sürükleyip bırakın. PNG, JPG ya da WEBP, en fazla 10 MB.' },
  { title: 'Model inceler', text: 'Derin öğrenme modeli görüntüyü katman katman tarar ve dört durumun her biri için bir puan üretir.' },
  { title: 'Sonucu okuyun', text: 'Tahmini, dört olasılığı ve modelin en çok baktığı bölgeleri gösteren ısı haritasını birlikte görün.' },
];

const SAMPLE = XRAY_BY_CLASS.pneumonia;
const DEMO_PROBS = { pneumonia: 0.91, covid19: 0.05, tuberculosis: 0.03, normal: 0.01 } as const;

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 60%', 'end 60%'] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const select = useCallback((i: number) => setActive(i), []);

  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <RevealHeading className="max-w-xl text-4xl leading-tight sm:text-5xl">Üç adımda sonuç</RevealHeading>

      <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="sticky top-20 z-10 h-[44vh] lg:order-2 lg:top-24 lg:h-[72vh]">
          <StageVisual step={active} />
        </div>

        <div className="relative lg:order-1">
          <div aria-hidden className="absolute top-0 bottom-0 left-[1.15rem] w-px bg-border">
            <motion.div className="h-full w-full origin-top bg-accent" style={{ scaleY: progress }} />
          </div>
          <ol ref={listRef}>
            {STEPS.map((s, i) => (
              <Step key={s.title} index={i} active={active === i} onEnter={select} {...s} />
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function Step({
  index,
  title,
  text,
  active,
  onEnter,
}: {
  index: number;
  title: string;
  text: string;
  active: boolean;
  onEnter: (i: number) => void;
}) {
  const ref = useRef<HTMLLIElement>(null);
  const inView = useInView(ref, { margin: '-45% 0px -45% 0px' });
  useEffect(() => {
    if (inView) onEnter(index);
  }, [inView, onEnter, index]);

  return (
    <li ref={ref} className="relative flex min-h-[48vh] items-center pl-14 lg:min-h-[72vh]">
      <span
        className={`absolute left-0 grid size-9 place-items-center rounded-full border text-sm tabular-nums transition-colors duration-500 ${
          active ? 'border-accent bg-accent text-bg' : 'border-border bg-bg text-muted'
        }`}
      >
        {index + 1}
      </span>
      <div className={`transition-opacity duration-500 ${active ? 'opacity-100' : 'opacity-40'}`}>
        <h3 className="font-display text-3xl sm:text-4xl">{title}</h3>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted">{text}</p>
      </div>
    </li>
  );
}

function StageVisual({ step }: { step: number }) {
  return (
    <div className="relative flex h-full items-center justify-center overflow-hidden rounded-[1.75rem] border border-border bg-black/70 p-5 backdrop-blur-sm">
      <div className="bg-grid absolute inset-0 opacity-60" aria-hidden />
      <div className="relative h-full max-h-full" style={{ aspectRatio: `${SAMPLE.width} / ${SAMPLE.height}` }}>
        {/* the film drops into the tray on step 1, stays for the rest */}
        <motion.div
          className="absolute inset-0 overflow-hidden rounded-xl"
          initial={false}
          animate={step === 0 ? { y: [40, 0], opacity: [0, 1], rotate: [-2, 0] } : { y: 0, opacity: 1, rotate: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          key={step === 0 ? 'drop' : 'stay'}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- static sample */}
          <img src={SAMPLE.src} alt="" className="size-full object-cover" />

          {step === 1 && (
            <>
              <FeatureGrid />
              <div className="scan-line" style={{ ['--scan-duration' as string]: '2.2s' }} />
            </>
          )}

          <AnimatePresence>
            {step === 2 && (
              <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9 }}>
                <HeatSpots spots={SAMPLE.hotspots} pulse />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* dashed tray outline on step 1 */}
        <AnimatePresence>
          {step === 0 && (
            <motion.div
              aria-hidden
              className="absolute -inset-3 rounded-2xl border-2 border-dashed border-accent/60"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <Chip key="file">
              <FileImage aria-hidden className="size-4 text-accent" />
              akciger-pa.jpg
            </Chip>
          )}
          {step === 1 && (
            <Chip key="model">
              <span className="size-2 animate-pulse rounded-full bg-accent" />
              Model çalışıyor
            </Chip>
          )}
          {step === 2 && <ResultCard key="result" />}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="absolute -bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-bg/90 px-4 py-2 text-sm whitespace-nowrap shadow-xl backdrop-blur"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      transition={{ duration: 0.35 }}
    >
      {children}
    </motion.div>
  );
}

/** Cells lighting up across the film: the model's convolution windows, loosely. */
function FeatureGrid() {
  const cells = Array.from({ length: 48 }, (_, i) => i);
  return (
    <div aria-hidden className="absolute inset-0 grid grid-cols-6 grid-rows-8">
      {cells.map((i) => (
        <motion.span
          key={i}
          className="border border-accent/10"
          animate={{ backgroundColor: ['rgb(34 211 238 / 0)', 'rgb(34 211 238 / 0.22)', 'rgb(34 211 238 / 0)'] }}
          transition={{ duration: 1.6, repeat: Infinity, delay: ((i * 7) % 48) * 0.05, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

function ResultCard() {
  const rows = [...CLASS_KEYS].sort((a, b) => DEMO_PROBS[b] - DEMO_PROBS[a]);
  return (
    <motion.div
      className="absolute right-[-0.75rem] bottom-[-0.75rem] w-48 rounded-2xl border border-border bg-bg/90 p-4 shadow-2xl backdrop-blur sm:w-56"
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <p className="font-display text-2xl" style={{ color: CLASS_META.pneumonia.colorVar }}>
        Zatürre
      </p>
      <ul className="mt-3 space-y-2">
        {rows.map((k, i) => (
          <li key={k} className="text-xs">
            <div className="flex justify-between text-muted">
              <span>{CLASS_META[k].label}</span>
              <span className="tabular-nums">{formatPercent(DEMO_PROBS[k])}</span>
            </div>
            <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-2">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: CLASS_META[k].colorVar }}
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(DEMO_PROBS[k] * 100, 1)}%` }}
                transition={{ duration: 0.8, delay: 0.2 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </li>
        ))}
      </ul>
    </motion.div>
  );
}
