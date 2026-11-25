'use client';

import { motion } from 'motion/react';
import { Upload } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { XrayScan } from './XrayScan';

const HEADLINE = 'Göğüs röntgenini saniyeler içinde analiz edin';

export function Hero() {
  const words = HEADLINE.split(' ');
  return (
    <section className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pt-14 pb-20 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-24 lg:pb-28">
        <div>
          <h1 className="text-[2.6rem] leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
            {words.map((w, i) => (
              <motion.span
                key={i}
                className="inline-block"
                initial={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.55, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
              >
                {w}
                {i < words.length - 1 && ' '}
              </motion.span>
            ))}
          </h1>
          <motion.p
            className="mt-6 max-w-xl text-lg leading-relaxed text-muted"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7, duration: 0.6 }}
          >
            Görüntüyü yükleyin. Model Normal, Zatürre, Tüberküloz ve <span className="whitespace-nowrap">COVID-19</span> için olasılık hesaplasın, karar verirken
            baktığı bölgeleri de ısı haritasında göstersin.
          </motion.p>
          <motion.div
            className="mt-9 flex flex-wrap gap-3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85, duration: 0.5 }}
          >
            <Button href="/analiz">
              <Upload aria-hidden className="size-4" />
              Röntgen yükle
            </Button>
            <Button href="/hastaliklar" variant="ghost">
              Hastalıkları incele
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          <XrayScan />
        </motion.div>
      </div>
    </section>
  );
}
