import { Cpu, FileSearch, Upload } from 'lucide-react';
import { Reveal } from '@/components/ui/Reveal';

const STEPS = [
  { icon: Upload, title: 'Röntgeni yükleyin', text: 'Önden çekilmiş bir göğüs röntgenini PNG, JPG ya da WEBP olarak sürükleyip bırakın.' },
  { icon: Cpu, title: 'Model inceler', text: 'Derin öğrenme modeli görüntüyü dört durum için puanlar.' },
  { icon: FileSearch, title: 'Sonucu okuyun', text: 'Tahmini, tüm olasılıkları ve modelin odaklandığı bölgeleri gösteren ısı haritasını görün.' },
];

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <Reveal>
        <h2 className="text-3xl font-bold tracking-tight">Nasıl çalışır?</h2>
      </Reveal>
      <ol className="mt-10 grid gap-4 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title}>
            <Reveal delay={i * 0.12} className="h-full">
              <div className="h-full rounded-2xl border border-border bg-bg/70 p-7 backdrop-blur-sm">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-surface-2 text-accent">
                    <Icon aria-hidden className="size-5" />
                  </span>
                  <span className="text-sm text-muted">Adım {i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{text}</p>
              </div>
            </Reveal>
          </li>
        ))}
      </ol>
    </section>
  );
}
