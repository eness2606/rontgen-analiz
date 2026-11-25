'use client';

import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';

/**
 * Inertial wheel/touchpad scrolling. Touch devices keep native scrolling (syncTouch off),
 * and Lenis turns smoothing off by itself when the user prefers reduced motion.
 */
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  return (
    <ReactLenis
      root
      options={{
        lerp: 0.09,
        smoothWheel: true,
        autoRaf: true,
        // Lenis honours each target's CSS scroll-margin-top, so no extra offset here.
        anchors: true,
        stopInertiaOnNavigate: true,
      }}
    >
      {children}
    </ReactLenis>
  );
}
