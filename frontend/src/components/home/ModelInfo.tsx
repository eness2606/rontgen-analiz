import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { RevealHeading } from '@/components/ui/RevealHeading';

const MODELS = [
  {
    name: 'ResNet50',
    depth: '50 katman',
    params: '≈ 25,6 milyon parametre',
    text: 'Katmanlar arasındaki kısa yollar (artık bağlantılar) sayesinde derin ağ kararlı biçimde eğitilir. Görüntü sınıflandırmada en yaygın kullanılan mimarilerden biridir.',
  },
  {
    name: 'DenseNet121',
    depth: '121 katman',
    params: '≈ 8 milyon parametre',
    text: 'Her katman kendinden önceki tüm katmanların çıktısını kullanır. Daha az parametreyle ince ayrıntıları yakalar; göğüs röntgeni çalışmalarında sık tercih edilir.',
  },
];

const FACTS = [
  { label: 'Veri seti', value: 'Ekip tarafından eklenecek' },
  { label: 'Test doğruluğu', value: 'Ekip tarafından eklenecek' },
];

export function ModelInfo() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="max-w-2xl">
        <RevealHeading className="text-4xl leading-tight sm:text-5xl">İki model, iki görüş</RevealHeading>
        <p className="mt-5 text-lg leading-relaxed text-fg/85">
          Aynı röntgeni iki farklı derin öğrenme modeli yorumlayabilir. Analiz sayfasında modeli seçin; sonuçtan sonra
          aynı görüntüyü diğer modelle de okutup iki tahmini karşılaştırın.
        </p>
      </div>

      <ul className="mt-12 grid gap-5 md:grid-cols-2">
        {MODELS.map((m, i) => (
          <li key={m.name}>
            <Reveal delay={i * 0.12} className="h-full">
              <article className="lift h-full rounded-[1.5rem] border border-border bg-surface/80 p-7 backdrop-blur-sm sm:p-8">
                <h3 className="font-display text-4xl">{m.name}</h3>
                <p className="mt-2 text-sm text-accent">
                  {m.depth}, {m.params}
                </p>
                <p className="mt-5 leading-relaxed text-fg/80">{m.text}</p>
              </article>
            </Reveal>
          </li>
        ))}
      </ul>

      <div className="mt-10 grid items-end gap-8 md:grid-cols-[1fr_auto]">
        <dl className="divide-y divide-border border-y border-border">
          {FACTS.map((f) => (
            <div key={f.label} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
              <dt className="font-medium">{f.label}</dt>
              <dd className="text-sm text-muted italic">{f.value}</dd>
            </div>
          ))}
        </dl>
        <Button href="/analiz">Kendi görüntünüzle deneyin</Button>
      </div>
    </section>
  );
}
