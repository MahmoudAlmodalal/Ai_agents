'use client';

import { useEffect } from 'react';

/**
 * Initial-load fragment navigations (e.g. /start#project-path) can land short:
 * the browser starts its smooth scroll before webfonts and client components
 * settle, so the target offset is computed against a layout that then shifts.
 * Once fonts are ready, correct the position of the hashed element only when
 * it drifted measurably from where its scroll margin should place it.
 *
 * Bounded to initial landing intent: any real user scroll input before the
 * correction cancels it (wheel, touch move, keyboard scrolling, or pointer
 * down, which covers grabbing the scrollbar), so a reader who already moved
 * is never pulled back. The effect runs once on mount, so later user-triggered
 * hash navigation is untouched.
 */
export function AnchorRescroll() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el || typeof document.fonts === 'undefined') return;

    let userScrolled = false;
    const markUserScroll = () => {
      userScrolled = true;
    };
    window.addEventListener('wheel', markUserScroll, { passive: true });
    window.addEventListener('touchmove', markUserScroll, { passive: true });
    window.addEventListener('keydown', markUserScroll);
    window.addEventListener('pointerdown', markUserScroll, { passive: true });

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled || userScrolled) return;
      const top = el.getBoundingClientRect().top;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (Math.abs(top - margin) > 8) {
        el.scrollIntoView();
      }
    });

    return () => {
      cancelled = true;
      window.removeEventListener('wheel', markUserScroll);
      window.removeEventListener('touchmove', markUserScroll);
      window.removeEventListener('keydown', markUserScroll);
      window.removeEventListener('pointerdown', markUserScroll);
    };
  }, []);
  return null;
}
