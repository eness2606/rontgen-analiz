'use client';

import { useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { CLASS_KEYS, CLASS_META, type ClassKey } from '@/lib/classes';
import { DISEASES } from '@/content/diseases';
import { XRAY_BY_CLASS } from '@/content/xrays';
import { RevealHeading } from '@/components/ui/RevealHeading';
import { HeatSpots } from '@/components/xray/HeatSpots';

export function ConditionsGrid() {
  const [selected, setSelected] = useState<ClassKey>('pneumonia');
  const xray = XRAY_BY_CLASS[selected];
  const meta = CLASS_META[selected];

  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="max-w-2xl">
        <RevealHeading className="text-4xl leading-tight sm:text-5xl">Model dört durumu ayırt eder</RevealHeading>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Bir durumun üzerine gelin: o duruma ait gerçek bir röntgeni ve tipik bulgunun yerini görün.
        </p>
      </div>

      <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-16">
        <ul className="divide-y divide-border border-y border-border">
          {CLASS_KEYS.map((k) => {
            const m = CLASS_META[k];
            const on = k === selected;
            return (
              <li key={k}>
                <Link
                  href={`/hastaliklar#${m.anchor}`}
                  onMouseEnter={() => setSelected(k)}
                  onFocus={() => setSelected(k)}
                  aria-current={on ? 'true' : undefined}
                  className="group relative flex items-center gap-5 py-6 pr-2"
                >
                  <motion.span
                    aria-hidden
                    className="w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: m.colorVar }}
                    animate={{ height: on ? 56 : 28, opacity: on ? 1 : 0.55 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline gap-3">
                      <span className={`font-display text-3xl transition-colors duration-300 ${on ? 'text-fg' : 'text-fg/60'}`}>{m.label}</span>
                      <span className="text-sm text-muted">{m.latin}</span>
                    </span>
                    <span className={`mt-1 block leading-relaxed transition-colors duration-300 ${on ? 'text-fg/80' : 'text-muted'}`}>{DISEASES[k].short}</span>
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className={`size-5 shrink-0 transition-all duration-300 ${on ? 'translate-x-0 text-accent opacity-100' : '-translate-x-1 opacity-0'}`}
                  />
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="relative mx-auto w-full max-w-[26rem]">
          <div
            aria-hidden
            className="absolute -inset-8 rounded-[3rem] opacity-25 blur-3xl transition-colors duration-700"
            style={{ backgroundColor: meta.colorVar }}
          />
          <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-black p-3">
            <div className="relative grid place-items-center overflow-hidden rounded-[1.1rem]" style={{ aspectRatio: '4 / 5' }}>
              <AnimatePresence initial={false}>
                <motion.div
                  key={selected}
                  className="absolute inset-0 grid place-items-center"
                  initial={{ opacity: 0, scale: 1.05, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div
                    className="relative"
                    style={{
                      aspectRatio: `${xray.width} / ${xray.height}`,
                      ...(xray.height / xray.width >= 1.25 ? { height: '100%' } : { width: '100%' }),
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- static sample */}
                    <img src={xray.src} alt={`${meta.label} örneği: göğüs röntgeni`} className="block size-full" />
                    {selected !== 'normal' && <HeatSpots spots={xray.hotspots} pulse />}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
