'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { RevealHeading } from '@/components/ui/RevealHeading';
import { CLASS_KEYS, CLASS_META } from '@/lib/classes';
import { XrayDemo } from './XrayDemo';
import { usePrefersReducedMotion } from '@/lib/use-reduced-motion';

const fade = (delay: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] as const },
});

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = usePrefersReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  // As the hero scrolls away the film lags behind and recedes.
  const filmY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 120]);
  const filmScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 0.92]);
  const filmOpacity = useTransform(scrollYProgress, [0, 0.9], reduce ? [1, 1] : [1, 0.3]);

  return (
    <section ref={ref} className="relative">
      <div className="mx-auto grid min-h-[calc(100svh-4rem)] max-w-6xl items-center gap-14 px-4 py-14 sm:px-6 lg:grid-cols-[1.15fr_1fr] lg:py-20">
        <div>
          <RevealHeading as="h1" onLoad delay={0.1} className="text-[2.9rem] leading-[1.02] text-balance sm:text-7xl">
            Göğüs röntgenini saniyeler içinde okuyun
          </RevealHeading>

          <motion.p className="mt-7 max-w-xl text-lg leading-relaxed text-muted" {...fade(0.55)}>
            Görüntüyü yükleyin. Model dört durum için olasılık hesaplar ve karar verirken baktığı bölgeleri ısı
            haritasında gösterir.
          </motion.p>

          <motion.ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm" aria-label="Tanınan durumlar" {...fade(0.7)}>
            {CLASS_KEYS.map((k) => (
              <li key={k} className="flex items-center gap-2 text-fg/85">
                <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: CLASS_META[k].colorVar }} />
                <span className={k === 'covid19' ? 'whitespace-nowrap' : undefined}>{CLASS_META[k].label}</span>
              </li>
            ))}
          </motion.ul>

          <motion.div className="mt-10 flex flex-wrap gap-3" {...fade(0.85)}>
            <Button href="/analiz">
              <Upload aria-hidden className="size-4" />
              Röntgen yükle
            </Button>
            <Button href="/hastaliklar" variant="ghost">
              Hastalıkları incele
            </Button>
          </motion.div>
        </div>

        <motion.div style={{ y: filmY, scale: filmScale, opacity: filmOpacity }}>
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            <XrayDemo />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
