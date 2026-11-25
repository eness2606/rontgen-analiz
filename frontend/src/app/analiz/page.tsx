import type { Metadata } from 'next';
import { AnalyzeFlow } from '@/components/analyze/AnalyzeFlow';

export const metadata: Metadata = {
  title: 'Röntgen analizi',
  description: 'Göğüs röntgeninizi yükleyin; model dört durum için olasılık ve ısı haritası üretsin.',
};

export default function AnalyzePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8 max-w-2xl">
        <h1 className="font-display text-5xl leading-tight sm:text-6xl">Röntgen analizi</h1>
        <p className="mt-3 leading-relaxed text-muted">
          Göğüs röntgenini yükleyin. Model dört durum için olasılık hesaplar ve karar verirken baktığı bölgeleri ısı
          haritasında gösterir.
        </p>
      </header>
      <AnalyzeFlow />
    </div>
  );
}
