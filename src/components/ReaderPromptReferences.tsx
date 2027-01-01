'use client';

import Link from 'next/link';
import { createContext, useContext, useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { useRouter } from 'next/navigation';
import { createHistoryScopedNavigationReturn, internalSameTabLink, restoreResultFocus } from '@/src/lib/localNavigationReturn';

const referenceIndexId = 'reader-related-prompts';
const readerPromptReturn = createHistoryScopedNavigationReturn<string>();
const readerShortcutReturn = createHistoryScopedNavigationReturn<string>();
const PromptOffline = createContext(false);
const referenceOfflineId = 'reader-prompt-offline';
const shortcutConnectionId = 'reader-step-prompt-connection';
const offlineMessage = 'المتصفح بدون اتصال. خطوات الدرس ومعلومات البرومبت تبقى متاحة هنا؛ فتح نص البرومبت يحتاج اتصالًا.';

function usePromptOffline() {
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
  return offline;
}

function PromptAnchor({ href, className, children, description, offline, reference = false, linkRef, onSameTabOpen }: {
  href: string; className: string; children: ReactNode; description: string; offline: boolean; reference?: boolean;
  linkRef?: Ref<HTMLAnchorElement>; onSameTabOpen?: () => void;
}) {
  const router = useRouter();
  return <a ref={linkRef} href={offline ? undefined : href} role={offline ? 'link' : undefined} tabIndex={offline ? 0 : undefined}
    aria-disabled={offline || undefined} aria-describedby={description}
    data-reader-prompt-reference={reference ? '' : undefined}
    data-reader-prompt-destination={reference ? href : undefined}
    className={className + (offline ? ' cursor-not-allowed !text-[var(--text-muted)]' : '')}
    onAuxClick={event => { if (offline || !navigator.onLine) event.preventDefault(); }}
    onClick={event => {
      if (offline || !navigator.onLine) { event.preventDefault(); return; }
      if ((reference || onSameTabOpen) && internalSameTabLink(event)) {
        event.preventDefault();
        onSameTabOpen?.();
        router.push(href);
      }
    }}>
    {children}
  </a>;
}

export function ReaderPromptReferenceLink({ href, children, className, describedBy }: {
  href: string; children: ReactNode; className: string; describedBy: string;
}) {
  const offline = useContext(PromptOffline);
  return <PromptAnchor href={href} className={className} reference offline={offline}
    description={describedBy + (offline ? ' ' + referenceOfflineId : '')}>{children}</PromptAnchor>;
}

export function ReaderPromptShortcut({ href, children, className }: {
  href: string; children: ReactNode; className: string;
}) {
  const offline = usePromptOffline();
  const shortcut = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const sourceUrl = window.location.href;
    let frame = 0;
    const cancelReturn = readerShortcutReturn.takeAfterTraversal(sourceUrl, destination => {
      if (destination !== href) return;
      frame = requestAnimationFrame(() => {
        const link = shortcut.current;
        if (link?.isConnected && window.location.href === sourceUrl) {
          restoreResultFocus(link, document.getElementById(window.location.hash.slice(1)));
        }
      });
    });
    return () => { cancelReturn(); cancelAnimationFrame(frame); };
  }, [href]);
  return <>
    <PromptAnchor href={href} className={className} offline={offline} description={shortcutConnectionId}
      linkRef={shortcut} onSameTabOpen={() => readerShortcutReturn.remember(window.location.href, href)}>{children}</PromptAnchor>
    <p id={shortcutConnectionId} role={offline ? 'status' : undefined} className="basis-full text-xs leading-6 text-[var(--text-muted)]">{offline ? offlineMessage : 'فتح نص البرومبت يحتاج اتصالًا بالإنترنت؛ حفظ الدرس وحده ما بيحفظ صفحة البرومبت. استخدم زر الرجوع في المتصفح للعودة للدرس.'}</p>
  </>;
}

export function ReaderPromptReferences({ children, className }: { children: ReactNode; className: string }) {
  const nav = useRef<HTMLElement>(null);
  const offline = usePromptOffline();

  useEffect(() => {
    const sourceUrl = window.location.href;
    let frame = 0;
    const cancelReturn = readerPromptReturn.takeAfterTraversal(sourceUrl, destination => {
      if (!destination) return;
      frame = requestAnimationFrame(() => {
        if (!nav.current?.isConnected || window.location.href !== sourceUrl) return;
        const link = Array.from(nav.current.querySelectorAll<HTMLAnchorElement>('a[data-reader-prompt-reference]'))
          .find(item => item.dataset.readerPromptDestination === destination);
        if (link) restoreResultFocus(link, document.getElementById(window.location.hash.slice(1)));
      });
    });
    return () => { cancelReturn(); cancelAnimationFrame(frame); };
  }, []);

  return <nav ref={nav} aria-label="برومبتات مرتبطة بالدرس" className={className}
    onClickCapture={event => {
      const link = internalSameTabLink(event);
      if (navigator.onLine && link?.hasAttribute('data-reader-prompt-reference')) {
        readerPromptReturn.remember(window.location.href, link.pathname + link.hash);
      }
    }}>
    <PromptOffline.Provider value={offline}>
      {children}
      {offline && <p id={referenceOfflineId} role="status" className="mt-2 text-xs font-bold leading-6 text-[var(--text-muted)]">{offlineMessage}</p>}
    </PromptOffline.Provider>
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
