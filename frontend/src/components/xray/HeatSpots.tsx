import type { Hotspot } from '@/content/xrays';

/**
 * Illustrative heatmap: soft hotspots positioned in fractions of the parent box.
 * The parent must be `relative` and sized exactly like the image.
 */
export function HeatSpots({ spots, className = '', pulse = false }: { spots: Hotspot[]; className?: string; pulse?: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 mix-blend-screen ${className}`}>
      {spots.map((s, i) => (
        <span
          key={i}
          className={`absolute aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full ${pulse ? 'heat-pulse' : ''}`}
          style={{
            left: `${s.x * 100}%`,
            top: `${s.y * 100}%`,
            width: `${s.r * 200}%`,
            animationDelay: `${i * 0.4}s`,
            background:
              'radial-gradient(circle, rgb(255 59 59 / 0.9) 0%, rgb(255 176 32 / 0.6) 30%, rgb(34 211 238 / 0.22) 58%, transparent 70%)',
          }}
        />
      ))}
    </div>
  );
}
