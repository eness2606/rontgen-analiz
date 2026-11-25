import type { Metadata } from 'next';
import { Geist, Instrument_Serif } from 'next/font/google';
import './globals.css';
import { MotionProvider } from '@/components/layout/MotionProvider';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { AmbientBackground } from '@/components/layout/AmbientBackground';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { SITE_NAME, SITE_TAGLINE } from '@/lib/site';

const geist = Geist({ variable: '--font-geist', subsets: ['latin', 'latin-ext'] });
const serif = Instrument_Serif({ variable: '--font-serif', weight: '400', style: ['normal', 'italic'], subsets: ['latin', 'latin-ext'] });

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} — ${SITE_TAGLINE}`, template: `%s · ${SITE_NAME}` },
  description:
    'Göğüs röntgeni yükleyin; ResNet50 ya da DenseNet121 Normal, Zatürre, Tüberküloz ve COVID-19 için olasılık hesaplasın. Ders projesi.',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="tr" className={`${geist.variable} ${serif.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#icerik"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-accent focus:px-4 focus:py-2 focus:text-bg"
        >
          İçeriğe atla
        </a>
        <MotionProvider>
          <SmoothScroll>
            <AmbientBackground />
            <SiteHeader />
            <main id="icerik" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </SmoothScroll>
        </MotionProvider>
      </body>
    </html>
  );
}
