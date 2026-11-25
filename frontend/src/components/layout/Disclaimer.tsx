import { TriangleAlert } from 'lucide-react';
import { DISCLAIMER } from '@/lib/site';

export function Disclaimer({ className = '' }: { className?: string }) {
  return (
    <p
      role="note"
      className={`flex items-start gap-2.5 rounded-xl border border-c-pneumonia/30 bg-c-pneumonia/5 px-4 py-3 text-sm text-fg/90 ${className}`}
    >
      <TriangleAlert aria-hidden className="mt-0.5 size-4 shrink-0 text-c-pneumonia" />
      <span>
        {DISCLAIMER} Sonuçlar yalnızca eğitim amaçlıdır; sağlık sorunlarınız için bir hekime başvurun.
      </span>
    </p>
  );
}
