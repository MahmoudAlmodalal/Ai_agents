'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { createLocalNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';

const readerGlossaryReturn = createLocalNavigationReturn<string>();

export function ReaderGlossaryTerms({ children, className, headingId }: {
  children: ReactNode; className: string; headingId: string;
}) {
  const region = useRef<HTMLElement>(null);
  useEffect(() => {
    const destination = readerGlossaryReturn.take(window.location.href);
    if (!destination) return;
    const frame = requestAnimationFrame(() => {
      const scope = region.current;
      const link = Array.from(scope?.querySelectorAll<HTMLAnchorElement>('a[data-reader-glossary-term]') ?? [])
        .find(candidate => candidate.href === destination);
      if (link) restoreResultFocus(link, document.getElementById(window.location.hash.slice(1)));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <section ref={region} aria-labelledby={headingId} className={className}
    onClickCapture={event => {
      const link = internalSameTabLink(event);
      if (link?.hasAttribute('data-reader-glossary-term') && link.pathname === '/glossary' && link.hash) {
        readerGlossaryReturn.remember(window.location.href, link.href);
      }
    }}>
    {children}
  </section>;
}
