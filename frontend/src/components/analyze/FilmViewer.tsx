import { Search } from 'lucide-react';
import { Lightbox } from './Lightbox';

/** The uploaded X-ray on the result screen, with the radiologist's loupe. */
export function FilmViewer({ imageUrl }: { imageUrl: string }) {
  return (
    <Lightbox
      src={imageUrl}
      alt="Yüklenen röntgen"
      loupe
      footer={
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Search aria-hidden className="size-3.5" />
          <span className="[@media(hover:none)]:hidden">Ayrıntıya bakmak için fareyle görüntünün üzerinde gezinin.</span>
          <span className="hidden [@media(hover:none)]:inline">Yüklediğiniz röntgen</span>
        </p>
      }
    />
  );
}
