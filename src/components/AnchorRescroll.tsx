'use client';

import { useEffect } from 'react';

/**
 * Initial-load fragment navigations (e.g. /start#project-path) can land short:
 * the browser starts its smooth scroll before webfonts and client components
 * settle, so the target offset is computed against a layout that then shifts.
 * (document.fonts.ready is not a reliable settle signal here: the fonts arrive
 * through an async @import stylesheet, so fonts.ready can resolve before the
 * faces it eventually introduces have even been requested.)
 *
 * Instead, watch the hashed element for a short window after load: whenever
 * the scroll position is stable but the element sits measurably away from its
 * scroll-margin offset, correct it. A correction can be invalidated by a
 * later layout shift (e.g. the webfont swap), so the watch continues until
 * the window expires rather than stopping at the first correction.
 *
 * Bounded to initial landing intent: any real user scroll input before the
 * correction cancels it (wheel, touch move, keyboard scrolling, or pointer
 * down). Native scrollbar drags fire no document events, so they are caught
 * instead by what they cause: a scroll that moves the content (both scrollY
 * and the element's viewport position change). Font-swap scroll anchoring
 * changes scrollY while keeping the element's viewport position fixed, so it
 * is not mistaken for the reader leaving. The effect runs once on mount and
 * stops watching a few seconds later, so later user-triggered hash
 * navigation is untouched.
 */
const WATCH_WINDOW_MS = 3500;
const HARD_STOP_MS = 5000;
const ARM_DELAY_MS = 900; // give a fast reader a moment to grab the page first
const POLL_MS = 250;
const DRIFT_TOLERANCE_PX = 8;

export function AnchorRescroll() {
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;

    let userScrolled = false;
    const markUserScroll = () => {
      userScrolled = true;
    };
    window.addEventListener('wheel', markUserScroll, { passive: true });
    window.addEventListener('touchmove', markUserScroll, { passive: true });
    window.addEventListener('keydown', markUserScroll);
    window.addEventListener('pointerdown', markUserScroll, { passive: true });

    const startedAt = performance.now();
    document.documentElement.dataset.anchorRescrollWatching = 'true';
    let lastY = window.scrollY;
    let lastStable: { y: number; top: number } | null = null;
    let justCorrected = false;
    const interval = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      if (elapsed > HARD_STOP_MS) {
        cleanup();
        return;
      }
      if (userScrolled) {
        document.documentElement.dataset.anchorRescrollSkipped = 'user-input';
        cleanup();
        return;
      }
      const y = window.scrollY;
      const stable = Math.abs(y - lastY) < 2;
      lastY = y;
      if (!stable) return;
      const top = el.getBoundingClientRect().top;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      const armed = elapsed >= ARM_DELAY_MS;
      if (justCorrected) {
        // The last movement was our own correction; adopt the new position.
        justCorrected = false;
        lastStable = { y, top };
      } else if (
        armed &&
        lastStable &&
        Math.abs(y - lastStable.y) > 30 &&
        Math.abs(top - lastStable.top) > 30
      ) {
        // The content moved to a different place while armed: the reader
        // scrolled somewhere the input listeners cannot see (native scrollbar
        // drag). Not a font anchoring adjustment, which moves scrollY but
        // keeps the element's viewport position fixed. Movement during the
        // arming window only re-anchors the tracked position, so the tail of
        // the browser's own fragment scroll is not mistaken for the reader.
        document.documentElement.dataset.anchorRescrollSkipped = 'user-scroll';
        cleanup();
        return;
      } else {
        lastStable = { y, top };
      }
      if (!armed) return;
      if (Math.abs(top - margin) > DRIFT_TOLERANCE_PX) {
        document.documentElement.dataset.anchorRescrollApplied = 'true';
        justCorrected = true;
        lastStable = null;
        el.scrollIntoView();
        return;
      }
      if (elapsed > WATCH_WINDOW_MS) {
        cleanup();
      }
    }, POLL_MS);

    function cleanup() {
      window.clearInterval(interval);
      delete document.documentElement.dataset.anchorRescrollWatching;
      window.removeEventListener('wheel', markUserScroll);
      window.removeEventListener('touchmove', markUserScroll);
      window.removeEventListener('keydown', markUserScroll);
      window.removeEventListener('pointerdown', markUserScroll);
    }
    return cleanup;
  }, []);
  return null;
}
