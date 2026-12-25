'use client';

import { useEffect } from 'react';
import { PRODUCTION_VERSION_LAB_ID } from '@/src/data/productionSupplement';

// Next's client navigation scrolls to the fragment without necessarily moving
// keyboard focus, unlike native navigation. Only handle this exact heading.
export function RecordVersionLabFragment() {
  useEffect(() => {
    let frame = 0;
    const align = () => {
      window.cancelAnimationFrame(frame);
      if (window.location.hash !== '#' + PRODUCTION_VERSION_LAB_ID) return;
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => {
          if (window.location.hash !== '#' + PRODUCTION_VERSION_LAB_ID) return;
          const target = document.getElementById(PRODUCTION_VERSION_LAB_ID);
          if (!target) return;
          const active = document.activeElement;
          if (active && active !== document.body && active !== document.documentElement && active.id !== 'main-content' && active !== target) return;
          for (let ancestor = target.parentElement; ancestor; ancestor = ancestor.parentElement) {
            if (ancestor instanceof HTMLDetailsElement) ancestor.open = true;
          }
          target.focus({ preventScroll: true });
          target.scrollIntoView({ block: 'start', behavior: 'instant' });
        });
      });
    };
    align();
    window.addEventListener('hashchange', align);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', align);
    };
  }, []);
  return null;
}
