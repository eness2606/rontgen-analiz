'use client';

import { useState } from 'react';
import { Loupe } from '@/components/xray/Loupe';

/**
 * The radiology "lightbox" frame. The image wrapper hugs the X-ray exactly,
 * so anything placed `absolute inset-0` inside `overlay` lines up with the image.
 * With `loupe`, hovering the film shows a magnifier.
 */
export function Lightbox({
  src,
  alt,
  overlay,
  footer,
  loupe = false,
}: {
  src: string;
  alt: string;
  overlay?: React.ReactNode;
  footer?: React.ReactNode;
  loupe?: boolean;
}) {
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);

  // Once the size is known the wrapper gets an explicit width: as wide as the column allows
  // while the film stays within the display height. Small films (e.g. 256 px dataset images)
  // are scaled up too, and the box keeps the image's exact aspect ratio.
  const wrapperStyle: React.CSSProperties | undefined = natural
    ? { width: `min(100%, calc(min(60vh, 34rem) * ${natural.w / natural.h}))` }
    : undefined;
  const wrapperClass = natural ? 'block' : 'inline-block';

  const film = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL, not optimisable */}
      <img
        src={src}
        alt={alt}
        className={natural ? 'block h-auto w-full rounded-md' : 'block max-h-[60vh] w-auto max-w-full rounded-md'}
        onLoad={(e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
      />
      {overlay}
    </>
  );

  return (
    <div className="bg-grid relative overflow-hidden rounded-2xl border border-border bg-black/60">
      <div className="flex min-h-72 items-center justify-center p-4 sm:min-h-96 sm:p-6">
        {loupe ? (
          <Loupe src={src} natural={natural} className={wrapperClass} style={wrapperStyle}>
            {film}
          </Loupe>
        ) : (
          <div className={`relative ${wrapperClass}`} style={wrapperStyle}>
            {film}
          </div>
        )}
      </div>
      {footer && <div className="border-t border-border bg-surface/80 px-4 py-3 sm:px-5">{footer}</div>}
    </div>
  );
}
