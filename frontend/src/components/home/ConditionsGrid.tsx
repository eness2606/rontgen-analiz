import Link from 'next/link';
import { CLASS_KEYS, CLASS_META } from '@/lib/classes';
import { DISEASES } from '@/content/diseases';
import { Reveal } from '@/components/ui/Reveal';

export function ConditionsGrid() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <Reveal className="max-w-2xl">
        <h2 className="text-3xl font-bold tracking-tight">Model neleri ayırt eder?</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Her röntgen dört sınıftan birine atanır. Renkler sitenin her yerinde aynı durumu gösterir.
        </p>
      </Reveal>
      <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
        {CLASS_KEYS.map((k, i) => {
          const meta = CLASS_META[k];
          return (
            <li key={k} className="border-t border-border">
              <Reveal delay={i * 0.1} y={24}>
                <Link href={`/hastaliklar#${meta.anchor}`} className="group flex gap-5 py-7">
                  <span
                    aria-hidden
                    className="mt-1.5 h-10 w-1 shrink-0 rounded-full transition-all duration-300 group-hover:h-14"
                    style={{ backgroundColor: meta.colorVar }}
                  />
                  <span>
                    <span className="flex items-baseline gap-3">
                      <span className="text-xl font-semibold group-hover:underline group-hover:underline-offset-4">{meta.label}</span>
                      <span className="text-sm text-muted">{meta.latin}</span>
                    </span>
                    <span className="mt-1.5 block leading-relaxed text-muted">{DISEASES[k].short}</span>
                  </span>
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
