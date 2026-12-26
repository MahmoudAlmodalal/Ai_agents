'use client';

import { useEffect } from 'react';

export function OpenDetailsFragment({ prefix, openBeforeNavigation = false, allowNestedTarget = false }: { prefix: string; openBeforeNavigation?: boolean; allowNestedTarget?: boolean }) {
  useEffect(() => {
    let frame = 0;
    function reveal(fragment: string) {
      if (!fragment.startsWith(prefix)) return;
      const summary = document.getElementById(fragment);
      const details = summary?.closest('details');
      if (!(summary instanceof HTMLElement) || (!allowNestedTarget && summary.tagName !== 'SUMMARY') || !details) return;
      details.open = true;
      if(allowNestedTarget){
        for(let ancestor=details.parentElement?.closest('details');ancestor;ancestor=ancestor.parentElement?.closest('details'))ancestor.open=true;
      }
      return { summary, details };
    }
    function openLinkedDetails(fromNavigation: boolean) {
      window.cancelAnimationFrame(frame);
      const fragment = window.location.hash.slice(1);
      const target = reveal(fragment);
      if (!target) return;
      const { summary, details } = target;
      const focusAtSchedule = document.activeElement;
      frame = window.requestAnimationFrame(() => {
        if (window.location.hash !== `#${fragment}`) return;
        const active = document.activeElement;
        if (active !== summary) {
          // Native fragment navigation may already have let the reader move into
          // the answer. A queued frame should not take focus back from that control.
          if (fromNavigation ? active !== focusAtSchedule || details.contains(active) : active !== document.body) return;
        }
        summary.focus({ preventScroll: true });
        summary.scrollIntoView({ block: 'start', behavior: 'instant' });
      });
    }
    const onHashChange = () => openLinkedDetails(true);
    function onAnchorClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(anchor instanceof HTMLAnchorElement) || anchor.target || anchor.hasAttribute('download')) return;
      if (anchor.href === window.location.href) {
        if (window.location.hash.slice(1).startsWith(prefix)) openLinkedDetails(true);
        return;
      }
      if (!openBeforeNavigation) return;
      const destination = new URL(anchor.href);
      if (destination.origin !== window.location.origin || destination.pathname !== window.location.pathname || destination.search !== window.location.search) return;
      // Reveal before native navigation moves focus. Waiting for hashchange
      // can leave a focused but closed summary for a brief window.
      reveal(destination.hash.slice(1));
    }
    openLinkedDetails(false);
    window.addEventListener('hashchange', onHashChange);
    document.addEventListener('click', onAnchorClick);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', onHashChange);
      document.removeEventListener('click', onAnchorClick);
    };
  }, [prefix, openBeforeNavigation, allowNestedTarget]);
  return null;
}
