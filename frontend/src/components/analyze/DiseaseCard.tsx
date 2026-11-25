import Link from 'next/link';
import { CLASS_META, type ClassKey } from '@/lib/classes';
import { DISEASES } from '@/content/diseases';

export function DiseaseCard({ condition }: { condition: ClassKey }) {
  const meta = CLASS_META[condition];
  const info = DISEASES[condition];

  return (
    <article className="rounded-2xl border border-border bg-surface p-6 sm:p-8" style={{ borderTopColor: meta.colorVar, borderTopWidth: 3 }}>
      <h3 className="text-xl font-semibold">{condition === 'normal' ? 'Normal bir göğüs röntgeni' : `${meta.label} nedir?`}</h3>
      <p className="mt-3 max-w-[70ch] leading-relaxed text-fg/85">{info.summary}</p>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section>
          <h4 className="font-medium">Röntgende neye bakılır?</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-fg/80">
            {info.xrayFindings.map((f) => (
              <li key={f} className="flex gap-2">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full" style={{ backgroundColor: meta.colorVar }} />
                {f}
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h4 className="font-medium">Sık görülen belirtiler</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-fg/80">
            {info.symptoms.map((s) => (
              <li key={s} className="flex gap-2">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-muted" />
                {s}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <p className="mt-6 max-w-[70ch] rounded-xl bg-surface-2 p-4 text-sm leading-relaxed">
        <span className="font-medium">Ne yapmalı? </span>
        {info.whatToDo}
      </p>

      <Link
        href={`/hastaliklar#${meta.anchor}`}
        className="mt-5 inline-flex min-h-11 items-center text-sm font-medium text-accent underline-offset-4 hover:underline"
      >
        {meta.label} hakkında daha fazla bilgi
      </Link>
    </article>
  );
}
