/**
 * The radiology "lightbox" frame. The image wrapper shrink-wraps the X-ray,
 * so anything placed `absolute inset-0` inside `overlay` lines up exactly with the image.
 */
export function Lightbox({
  src,
  alt,
  overlay,
  footer,
}: {
  src: string;
  alt: string;
  overlay?: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="bg-grid relative overflow-hidden rounded-2xl border border-border bg-black/60">
      <div className="flex min-h-72 items-center justify-center p-4 sm:min-h-96 sm:p-6">
        <div className="relative inline-block">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL, not optimisable */}
          <img src={src} alt={alt} className="block max-h-[60vh] w-auto max-w-full rounded-md" />
          {overlay}
        </div>
      </div>
      {footer && <div className="border-t border-border bg-surface/80 px-4 py-3 sm:px-5">{footer}</div>}
    </div>
  );
}
