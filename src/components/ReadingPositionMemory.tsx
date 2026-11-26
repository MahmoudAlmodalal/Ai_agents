'use client';

import React from 'react';
import { shouldRestorePosition } from '@/src/lib/readingPosition';

/** Automatic reading-position restoration: remembers how far the visitor
 *  scrolled on this page (localStorage only) and returns them there on a
 *  later plain visit. Restoration yields to explicit hash/deep links, to
 *  the browser's own back/forward scroll restoration, and to any scrolling
 *  the visitor already did before the restore fires (see
 *  shouldRestorePosition). Storage failures degrade to a no-op. */
export function ReadingPositionMemory({ slug }: { slug: string }) {
  React.useEffect(() => {
    const key = `reading-position-v1:${slug}`;

    let saved = 0;
    try {
      saved = Number(window.localStorage.getItem(key)) || 0;
    } catch {
      // Storage unavailable: the page simply behaves as a first visit.
    }
    const navType =
      (performance.getEntriesByType?.('navigation')?.[0] as PerformanceNavigationTiming | undefined)?.type ?? null;

    let restoreTimer = 0;
    if (shouldRestorePosition({ savedPosition: saved, hash: window.location.hash, navigationType: navType, currentScrollY: window.scrollY })) {
      restoreTimer = window.setTimeout(() => {
        // Re-check at fire time: a scroll or hash change since mount wins.
        if (!window.location.hash && window.scrollY === 0) {
          window.scrollTo({ top: saved, behavior: 'instant' as ScrollBehavior });
        }
      }, 50);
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
      window.clearTimeout(restoreTimer);
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('beforeunload', save);
      save();
    };
  }, [slug]);

  return null;
}
