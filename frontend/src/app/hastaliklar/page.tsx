import type { Metadata } from 'next';
import Link from 'next/link';
import { CLASS_KEYS, CLASS_META } from '@/lib/classes';
import { DISEASES } from '@/content/diseases';
import { Disclaimer } from '@/components/layout/Disclaimer';
import { Button } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

export const metadata: Metadata = {
  title: 'Hastalıklar',
  description: 'Modelin ayırt ettiği dört durum: Normal, Zatürre, Tüberküloz ve COVID-19. Röntgen bulguları ve belirtiler.',
};

export default function DiseasesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Hastalıklar</h1>
        <p className="mt-3 leading-relaxed text-muted">
          Modelin ayırt ettiği dört durum, röntgende nasıl göründükleri ve hangi belirtilerle ortaya çıktıkları.
        </p>
      </header>

      <nav aria-label="Sayfa içi" className="sticky top-16 z-30 -mx-4 mt-8 border-y border-border bg-bg/85 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-xl sm:border">
        <ul className="flex gap-2 overflow-x-auto">
          {CLASS_KEYS.map((k) => (
            <li key={k} className="shrink-0">
              <a
                href={`#${CLASS_META[k].anchor}`}
                className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm text-muted transition-colors duration-200 hover:bg-surface-2 hover:text-fg"
              >
                <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: CLASS_META[k].colorVar }} />
                {CLASS_META[k].label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-6">
        {CLASS_KEYS.map((k) => {
          const meta = CLASS_META[k];
          const info = DISEASES[k];
          return (
            <section key={k} id={meta.anchor} aria-labelledby={`${meta.anchor}-baslik`} className="scroll-mt-36 border-b border-border py-14 last:border-b-0">
              <Reveal className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                <div>
                  <span aria-hidden className="block h-1 w-12 rounded-full" style={{ backgroundColor: meta.colorVar }} />
                  <h2 id={`${meta.anchor}-baslik`} className="mt-5 text-3xl font-bold tracking-tight">
                    {meta.label}
                  </h2>
                  <p className="mt-1 text-muted">{meta.latin}</p>
                  <p className="mt-5 max-w-[60ch] leading-relaxed text-fg/85">{info.summary}</p>
                </div>
                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <h3 className="font-semibold">Röntgende neye bakılır?</h3>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-fg/80">
                      {info.xrayFindings.map((f) => (
                        <li key={f} className="flex gap-2">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full" style={{ backgroundColor: meta.colorVar }} />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold">Sık görülen belirtiler</h3>
                    <ul className="mt-3 space-y-2 text-sm leading-relaxed text-fg/80">
                      {info.symptoms.map((s) => (
                        <li key={s} className="flex gap-2">
                          <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-muted" />
                          {s}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <p className="rounded-xl bg-surface p-5 text-sm leading-relaxed sm:col-span-2">
                    <span className="font-semibold">Ne zaman hekime gitmeli? </span>
                    {info.whatToDo}
                  </p>
                </div>
              </Reveal>
            </section>
          );
        })}
      </div>

      <Disclaimer className="mt-6" />
      <div className="mt-10 flex flex-wrap items-center gap-4">
        <Button href="/analiz">Röntgen yükle</Button>
        <Link href="/hakkinda" className="text-sm text-muted underline-offset-4 hover:text-fg hover:underline">
          Proje hakkında
        </Link>
      </div>
    </div>
  );
}
