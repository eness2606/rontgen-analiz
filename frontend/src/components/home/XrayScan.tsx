/**
 * Stylised chest X-ray film drawn in SVG, with a scan line sweeping over it.
 * When the line crosses the right lung, a hotspot glows — a preview of the heatmap on /analiz.
 * Purely decorative.
 */
const RIBS = Array.from({ length: 9 }, (_, i) => i);

export function XrayScan() {
  return (
    <div aria-hidden className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-8 rounded-[2.5rem] bg-accent/10 blur-3xl" />
      <div className="relative overflow-hidden rounded-3xl border border-border bg-black shadow-2xl shadow-black/60">
        <svg viewBox="0 0 400 480" className="block w-full">
          <defs>
            <radialGradient id="xr-lung" cx="50%" cy="45%" r="60%">
              <stop offset="0" stopColor="#0b1220" />
              <stop offset="1" stopColor="#1c2638" />
            </radialGradient>
            <radialGradient id="xr-body" cx="50%" cy="40%" r="70%">
              <stop offset="0" stopColor="#3a4658" />
              <stop offset="1" stopColor="#111823" />
            </radialGradient>
            <radialGradient id="xr-hot">
              <stop offset="0" stopColor="#ff3b3b" stopOpacity="0.9" />
              <stop offset="0.4" stopColor="#ffb020" stopOpacity="0.6" />
              <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
            </radialGradient>
            <filter id="xr-soft">
              <feGaussianBlur stdDeviation="1.6" />
            </filter>
          </defs>

          <g filter="url(#xr-soft)">
            {/* torso */}
            <path d="M40 480 C40 300 60 150 120 110 C150 92 170 88 200 88 C230 88 250 92 280 110 C340 150 360 300 360 480 Z" fill="url(#xr-body)" />
            {/* lungs */}
            <path d="M188 128 C150 130 112 170 100 250 C92 320 100 380 120 396 C150 404 178 392 188 372 Z" fill="url(#xr-lung)" />
            <path d="M212 128 C250 130 288 170 300 250 C308 320 300 380 280 396 C250 404 222 392 212 372 Z" fill="url(#xr-lung)" />
            {/* heart */}
            <path d="M200 250 C240 248 268 290 262 336 C256 372 226 384 204 378 C190 372 184 330 186 300 Z" fill="#4b5668" opacity="0.75" />
            {/* diaphragm */}
            <path d="M96 392 C140 360 180 372 200 386 C222 372 262 360 304 392" stroke="#8b97a8" strokeWidth="4" fill="none" opacity="0.6" />
            {/* ribs */}
            {RIBS.map((i) => {
              const y = 138 + i * 28;
              const w = 70 + i * 9;
              return (
                <g key={i} stroke="#c9d3df" strokeWidth={5 - i * 0.25} fill="none" opacity={0.55 - i * 0.025} strokeLinecap="round">
                  <path d={`M194 ${y} C${200 - w} ${y - 4}, ${200 - w - 20} ${y + 26}, ${200 - w + 4} ${y + 44}`} />
                  <path d={`M206 ${y} C${200 + w} ${y - 4}, ${200 + w + 20} ${y + 26}, ${200 + w - 4} ${y + 44}`} />
                </g>
              );
            })}
            {/* clavicles */}
            <path d="M190 120 C160 108 130 110 96 124" stroke="#dbe3ec" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.7" />
            <path d="M210 120 C240 108 270 110 304 124" stroke="#dbe3ec" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.7" />
            {/* spine */}
            {Array.from({ length: 13 }, (_, i) => (
              <rect key={i} x="191" y={96 + i * 26} width="18" height="20" rx="5" fill="#d3dbe5" opacity="0.6" />
            ))}
          </g>

          {/* hotspot revealed by the scan line */}
          <circle cx="262" cy="230" r="46" fill="url(#xr-hot)" className="xr-hotspot" style={{ mixBlendMode: 'screen' }} />

          {/* film side marker, as on real radiographs */}
          <text x="26" y="44" fill="#e6edf5" opacity="0.75" fontSize="22" fontWeight="700" fontFamily="var(--font-figtree)">
            R
          </text>
        </svg>
        <div className="scan-line" />
      </div>
    </div>
  );
}
