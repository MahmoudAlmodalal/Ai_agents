'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';

const readerGlossaryReturn = createHistoryScopedNavigationReturn<string>();
const GlossaryOffline = createContext(false);
const offlineId = 'reader-glossary-offline';

// Keep the same native anchor element across a connection change, even
// while its public destination is paused. Ordinary online activation stays
// in the app document so the exact term can be restored with Back.
export function ReaderGlossaryTermLink({ href, children, className }: {
  href: string; children: ReactNode; className: string;
}) {
  const offline = useContext(GlossaryOffline);
  const router = useRouter();
  return <a data-reader-glossary-term="" data-reader-glossary-destination={href} href={offline ? undefined : href}
    role={offline ? 'link' : undefined} tabIndex={offline ? 0 : undefined}
    aria-disabled={offline || undefined}
    aria-describedby={'reader-glossary-connection' + (offline ? ' ' + offlineId : '')}
    className={className + (offline ? ' cursor-not-allowed !text-[var(--text-muted)]' : '')}
    onAuxClick={event => { if (offline || !navigator.onLine) event.preventDefault(); }}
    onClick={event => {
      if (offline || !navigator.onLine) { event.preventDefault(); return; }
      if (internalSameTabLink(event)) {
        event.preventDefault();
        router.push(href);
      }
    }}>
    {children}
  </a>;
}

export function ReaderGlossaryTerms({ children, className, headingId }: {
  children: ReactNode; className: string; headingId: string;
}) {
  const region = useRef<HTMLElement>(null);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener('online', sync);
    window.addEventListener('offline', sync);
    return () => {
      window.removeEventListener('online', sync);
      window.removeEventListener('offline', sync);
    };
  }, []);
  useEffect(() => {
    const sourceUrl = window.location.href;
    let frame = 0;
    const cancelReturn = readerGlossaryReturn.takeAfterTraversal(sourceUrl, destination => {
      if (!destination) return;
      frame = requestAnimationFrame(() => {
        const scope = region.current;
        if (!scope?.isConnected || window.location.href !== sourceUrl) return;
        const link = Array.from(scope.querySelectorAll<HTMLAnchorElement>('a[data-reader-glossary-term]'))
          .find(candidate => candidate.dataset.readerGlossaryDestination === destination);
        if (link) restoreResultFocus(link, document.getElementById(window.location.hash.slice(1)));
      });
    });
    return () => { cancelReturn(); cancelAnimationFrame(frame); };
  }, []);

  return <section ref={region} aria-labelledby={headingId} className={className}
    onClickCapture={event => {
      const link = internalSameTabLink(event);
      if (navigator.onLine && link?.hasAttribute('data-reader-glossary-term') && link.pathname === '/glossary' && link.hash) {
        readerGlossaryReturn.remember(window.location.href, link.pathname + link.hash);
      }
    }}>
    <GlossaryOffline.Provider value={offline}>
      {children}
      {offline && <p id={offlineId} role="status" className="no-print mt-2 text-xs font-bold leading-6 text-[var(--text-muted)]">المتصفح بدون اتصال. التعريفات وروابط أمثلة نفس الدرس تظل متاحة هون؛ رابط القاموس العام ينتظر الاتصال.</p>}
    </GlossaryOffline.Provider>
  </section>;
}
