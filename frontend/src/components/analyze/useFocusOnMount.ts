'use client';

import { useEffect, useRef } from 'react';

/** Focuses the element once it mounts, so keyboard and screen-reader users land on the new view. */
export function useFocusOnMount<T extends HTMLElement>(enabled: boolean) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (enabled) ref.current?.focus({ preventScroll: true });
  }, [enabled]);
  return ref;
}
