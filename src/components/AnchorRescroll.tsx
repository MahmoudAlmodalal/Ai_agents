'use client';

import { useEffect } from 'react';

/**
 * Initial-load fragment navigations (e.g. /start#project-path) can land short:
 * the browser starts its smooth scroll before webfonts and client components
 * settle, so the target offset is computed against a layout that then shifts.
 * Once fonts are ready, correct the position of the hashed element only when
 * it drifted measurably from where its scroll margin should place it.
 */
export function AnchorRescroll() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el || typeof document.fonts === 'undefined') return;
    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      const top = el.getBoundingClientRect().top;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (Math.abs(top - margin) > 8) {
        el.scrollIntoView();
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);
  return null;
}
