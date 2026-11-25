import Link from 'next/link';
import { COURSE_NAME, DISCLAIMER, NAV_LINKS, SITE_NAME, TEAM_MEMBERS } from '@/lib/site';
import { SAMPLE_XRAYS } from '@/content/xrays';

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-semibold">{SITE_NAME}</p>
          <p className="mt-2 text-sm text-muted">{COURSE_NAME}</p>
        </div>
        <div>
          <p className="text-sm font-medium text-fg/80">Sayfalar</p>
          <ul className="mt-2 space-y-1.5 text-sm text-muted">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="link-draw hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium text-fg/80">Ekip</p>
          <p className="mt-2 text-sm text-muted">{TEAM_MEMBERS.join(', ')}</p>
        </div>
      </div>
      <div className="border-t border-border">
        <div className="mx-auto max-w-6xl space-y-2 px-4 py-5 text-xs text-muted sm:px-6">
          <p>{DISCLAIMER}</p>
          <p>
            Röntgen görüntüleri Wikimedia Commons&apos;tan, gri tonlamaya çevrilerek kullanılmıştır:{' '}
            {SAMPLE_XRAYS.map((s, i) => (
              <span key={s.src}>
                <a href={s.credit.page} className="link-draw hover:text-fg" target="_blank" rel="noreferrer">
                  {s.credit.by}
                </a>{' '}
                (
                <a href={s.credit.licenceUrl} className="link-draw hover:text-fg" target="_blank" rel="noreferrer">
                  {s.credit.licence}
                </a>
                ){i < SAMPLE_XRAYS.length - 1 ? ', ' : '.'}
              </span>
            ))}
          </p>
        </div>
      </div>
    </footer>
  );
}
