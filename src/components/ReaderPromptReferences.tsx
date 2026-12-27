'use client';

import Link from 'next/link';
import { useEffect, useRef, type ReactNode } from 'react';
import { createLocalNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';

const referenceIndexId = 'reader-related-prompts';
const readerPromptReturn = createLocalNavigationReturn<string>();

export function ReaderPromptReferences({ children, className }: { children: ReactNode; className: string }) {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const destination = readerPromptReturn.take(window.location.href);
    if (!destination) return;
    const frame = requestAnimationFrame(() => {
      const link = Array.from(nav.current?.querySelectorAll<HTMLAnchorElement>('a[data-reader-prompt-reference]') ?? [])
        .find(item => item.href === destination);
      if (link) restoreResultFocus(link, document.getElementById(window.location.hash.slice(1)));
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return <nav ref={nav} aria-label="برومبتات مرتبطة بالدرس" className={className}
    onClickCapture={event => {
      const link = internalSameTabLink(event);
      if (link?.hasAttribute('data-reader-prompt-reference')) {
        readerPromptReturn.remember(window.location.href, link.href);
      }
    }}>
    {children}
  </nav>;
}

export function ReaderPromptIndexJump({ className }: { className: string }) {
  return <Link href={`#${referenceIndexId}`} prefetch={false} scroll={false} className={className}
    onClick={event => {
      if (!internalSameTabLink(event)) return;
      const target = document.getElementById(referenceIndexId);
      if (event.detail === 0) target?.focus({ preventScroll: true });
      target?.scrollIntoView({ behavior: 'instant', block: 'start' });
    }}>
    اختَر من برومبتات التطبيق
  </Link>;
}
