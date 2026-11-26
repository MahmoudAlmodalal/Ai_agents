'use client';

import { useEffect } from 'react';

/** Opens the FAQ disclosure targeted by the URL fragment so deep-linked
 *  questions arrive expanded. Scroll position is handled natively by the
 *  browser plus scroll-mt on the details element. */
export function FaqAnchorOpener() {
  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (!hash) return;
    const target = document.getElementById(hash);
    if (target instanceof HTMLDetailsElement) target.open = true;
  }, []);
  return null;
}
