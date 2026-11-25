import { Button } from '@/components/ui/Button';
import { RevealHeading } from '@/components/ui/RevealHeading';
import { HeatmapCompare } from './HeatmapCompare';

const FACTS = [
  { label: 'Veri seti', value: 'Ekip tarafından eklenecek' },
  { label: 'Model mimarisi', value: 'ResNet50 ve DenseNet121 (PyTorch)' },
  { label: 'Test doğruluğu', value: 'Ekip tarafından eklenecek' },
];

export function ModelInfo() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_minmax(0,34rem)] lg:gap-16">
        <div>
          <RevealHeading className="text-4xl leading-tight sm:text-5xl">Model nereye bakıyor?</RevealHeading>
          <p className="mt-5 max-w-[56ch] text-lg leading-relaxed text-fg/85">
            Isı haritası, modelin karar verirken görüntünün hangi bölgelerine daha çok ağırlık verdiğini gösterir.
            Kırmızı bölgeler tahmini en çok etkileyen alanlardır. Modelin neden o sonuca vardığını anlamaya yardım eder;
            hastalığın yerini kesin olarak göstermez.
          </p>
          <dl className="mt-8 divide-y divide-border border-y border-border">
            {FACTS.map((f) => (
              <div key={f.label} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                <dt className="font-medium">{f.label}</dt>
                <dd className="text-sm text-muted italic">{f.value}</dd>
              </div>
            ))}
          </dl>
          <Button href="/analiz" className="mt-9">
            Kendi görüntünüzle deneyin
          </Button>
        </div>
        <HeatmapCompare />
      </div>
    </section>
  );
}
