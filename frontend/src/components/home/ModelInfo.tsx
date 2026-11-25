import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

const FACTS = [
  { label: 'Veri seti', value: 'Ekip tarafından eklenecek' },
  { label: 'Model mimarisi', value: 'Ekip tarafından eklenecek' },
  { label: 'Test doğruluğu', value: 'Ekip tarafından eklenecek' },
];

export function ModelInfo() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <Reveal>
      <div className="grid gap-12 rounded-3xl border border-border bg-surface/80 p-8 backdrop-blur-sm sm:p-12 lg:grid-cols-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Isı haritası ne anlatır?</h2>
          <p className="mt-4 max-w-[60ch] leading-relaxed text-fg/85">
            Isı haritası, modelin karar verirken görüntünün hangi bölgelerine daha çok ağırlık verdiğini gösterir.
            Kırmızı bölgeler tahmini en çok etkileyen alanlardır. Bu, modelin neden o sonuca vardığını anlamaya yardımcı
            olur; bir hastalığın yerini kesin olarak göstermez.
          </p>
          <Button href="/analiz" className="mt-8">
            Kendi görüntünüzle deneyin
          </Button>
        </div>
        <dl className="divide-y divide-border self-start rounded-2xl border border-border bg-bg/60">
          {FACTS.map((f) => (
            <div key={f.label} className="flex flex-wrap items-baseline justify-between gap-2 px-6 py-5">
              <dt className="font-medium">{f.label}</dt>
              <dd className="text-sm text-muted italic">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      </Reveal>
    </section>
  );
}
