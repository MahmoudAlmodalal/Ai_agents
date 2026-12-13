'use client';

import { useEffect } from 'react';

export function OpenDetailsFragment({ prefix }: { prefix: string }) {
  useEffect(() => {
    let frame = 0;
    function openLinkedDetails(fromNavigation: boolean) {
      window.cancelAnimationFrame(frame);
      const fragment = window.location.hash.slice(1);
      if (!fragment.startsWith(prefix)) return;
      const summary = document.getElementById(fragment);
      const details = summary?.closest('details');
      if (!(summary instanceof HTMLElement) || summary.tagName !== 'SUMMARY' || !details) return;
      details.open = true;
      frame = window.requestAnimationFrame(() => {
        if (window.location.hash !== `#${fragment}`) return;
        if (!fromNavigation && document.activeElement !== document.body && document.activeElement !== summary) return;
        summary.focus({ preventScroll: true });
        summary.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    }
    const onHashChange = () => openLinkedDetails(true);
    function onCurrentAnchorClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target || anchor.hasAttribute('download')) return;
      if (anchor.href === window.location.href && window.location.hash.slice(1).startsWith(prefix)) openLinkedDetails(true);
    }
    openLinkedDetails(false);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', onCurrentAnchorClick);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', onCurrentAnchorClick);
    };
  }, [prefix]);
  return null;
}
