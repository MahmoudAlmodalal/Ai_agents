'use client';

import React from 'react';

/** Remembers how far the visitor scrolled on this page (localStorage only)
 *  and returns them there on the next visit. Restores only when the page
 *  just opened at the top and the saved position is meaningfully deep, so
 *  deliberate top-of-page visits are never hijacked. */
export function ReadingPositionMemory({ slug }: { slug: string }) {
  React.useEffect(() => {
    const key = `reading-position-v1:${slug}`;

    let saved = 0;
    try {
      saved = Number(window.localStorage.getItem(key)) || 0;
    } catch {
      // Storage unavailable: the page simply behaves as a first visit.
    }
    if (saved > 400 && window.scrollY === 0) {
      const restore = window.setTimeout(() => {
        if (window.scrollY === 0) window.scrollTo({ top: saved, behavior: 'instant' as ScrollBehavior });
      }, 50);
      window.setTimeout(() => window.clearTimeout(restore), 2000);
    }

    let frame = 0;
    let lastSavedAt = 0;
    const save = () => {
      try {
        window.localStorage.setItem(key, String(Math.round(window.scrollY)));
      } catch {
        // Ignore write failures; memory is best-effort.
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const now = Date.now();
        if (now - lastSavedAt >= 500) {
          lastSavedAt = now;
          save();
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('beforeunload', save);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('beforeunload', save);
      save();
    };
  }, [slug]);

  return null;
}
