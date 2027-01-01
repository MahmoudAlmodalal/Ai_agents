'use client';

import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';

const relatedReturn = createHistoryScopedNavigationReturn<string>();

export function PromptRelatedTopics({ children, className }: { children: ReactNode; className: string }) {
  const region = useRef<HTMLElement>(null);

  useEffect(() => {
    const sourceUrl = window.location.href;
    let frame = 0;
    const cancelReturn = relatedReturn.takeAfterTraversal(sourceUrl, destination => {
      if (!destination) return;
      frame = requestAnimationFrame(() => {
        const scope = region.current;
        if (!scope?.isConnected || window.location.href !== sourceUrl) return;
        const link = Array.from(scope.querySelectorAll<HTMLAnchorElement>('a[href]'))
          .find(item => item.href === destination);
        if (link) restoreResultFocus(link, scope);
      });
    });
    return () => { cancelReturn(); cancelAnimationFrame(frame); };
  }, []);

  return <section ref={region} id="prompt-related-topics" tabIndex={-1}
    aria-labelledby="prompt-related-topics-heading" className={className}
    onClickCapture={event => {
      const link = internalSameTabLink(event);
      if (link?.pathname.startsWith('/learn/')) relatedReturn.remember(window.location.href, link.href);
    }}>
    {children}
  </section>;
}

export function PromptRelatedJump({ href, className }: { href: string; className: string }) {
  return <Link href={href} prefetch={false} scroll={false} className={className}
    onClick={event => {
      if (!internalSameTabLink(event)) return;
      const target = document.getElementById('prompt-related-topics');
      if (event.detail === 0) target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }}>شوف الدروس المرتبطة</Link>;
}
