import type { Metadata } from 'next';
import { Brain, Globe, Server } from 'lucide-react';
import { COURSE_NAME, SITE_NAME, TEAM_MEMBERS } from '@/lib/site';
import { Disclaimer } from '@/components/layout/Disclaimer';

export const metadata: Metadata = {
  title: 'Hakkında',
  description: 'Proje, ekip ve sistemin nasıl çalıştığı.',
};

const PIPELINE = [
  { icon: Globe, title: 'Web sitesi', text: 'Görüntüyü alır, modeli seçtirir ve sonucu gösterir.', tech: 'Next.js, TypeScript' },
  { icon: Server, title: 'API', text: 'Görüntüyü seçilen modele verir, sonucu siteye döner.', tech: 'Python, FastAPI' },
  { icon: Brain, title: 'Model', text: 'Röntgeni dört sınıfa ayırır ve her sınıfın olasılığını hesaplar.', tech: 'PyTorch: ResNet50 ve DenseNet121' },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="font-display text-5xl leading-tight sm:text-6xl">Hakkında</h1>
        <p className="mt-3 leading-relaxed text-muted">{COURSE_NAME}</p>
      </header>

      <section className="mt-12 max-w-[68ch]">
        <h2 className="font-display text-4xl">Proje</h2>
        <p className="mt-4 leading-relaxed text-fg/85">
          {SITE_NAME}, göğüs röntgenlerini yapay zekâ ile sınıflandıran bir ders projesidir. Amaç, derin öğrenme
          modellerinin tıbbi görüntülerde nasıl kullanılabileceğini göstermek ve iki farklı mimarinin (ResNet50,
          DenseNet121) aynı röntgeni nasıl yorumladığını karşılaştırmaktır. Site bir tanı aracı değildir.
        </p>
      </section>

      <section className="mt-16">
        <h2 className="font-display text-4xl">Sistem nasıl çalışır?</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {PIPELINE.map(({ icon: Icon, title, text, tech }, i) => (
            <li key={title} className="relative rounded-2xl border border-border bg-surface p-6">
              {i < PIPELINE.length - 1 && (
                <span aria-hidden className="absolute top-1/2 -right-4 hidden h-px w-4 bg-accent/50 md:block" />
              )}
              <Icon aria-hidden className="size-6 text-accent" />
              <h3 className="mt-4 font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">{text}</p>
              <p className="mt-4 text-xs text-fg/70">{tech}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-16">
        <h2 className="font-display text-4xl">Ekip</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {TEAM_MEMBERS.map((name) => (
            <li key={name} className="flex items-center gap-4 rounded-2xl border border-border p-5">
              <span aria-hidden className="grid size-11 place-items-center rounded-full bg-surface-2 font-semibold text-accent">
                {name.charAt(0)}
              </span>
              <span>
                <span className="block font-medium">{name}</span>
                <span className="text-sm text-muted">Görev eklenecek</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <Disclaimer className="mt-16" />
    </div>
  );
}
