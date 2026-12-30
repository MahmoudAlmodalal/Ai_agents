import type { MouseEvent } from 'react';

export function internalSameTabLink(event: MouseEvent<HTMLElement>): HTMLAnchorElement | null {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement) || link.origin !== window.location.origin ||
      (link.target && link.target !== '_self') || link.hasAttribute('download')) return null;
  return link;
}

/** Retains only one return in this app document; never writes storage or history. */
export function createLocalNavigationReturn<T>() {
  let pending: { from: string; value: T } | null = null;
  return {
    remember(from: string, value: T) { pending = { from, value }; },
    take(from: string): T | null {
      const previous = pending;
      pending = null;
      return previous?.from === from ? previous.value : null;
    },
  };
}

// A stricter opt-in for searchable directories that promise restoration only
// on browser history traversal, not on a fresh visit to the same URL.
export function createHistoryScopedNavigationReturn<T>() {
  let pending: { from: string; entryKey: string | undefined; traversed: boolean; value: T } | null = null;
  const entryKey = () => (window as Window & {
    navigation?: { currentEntry?: { key?: string } };
  }).navigation?.currentEntry?.key;
  const onPopState = () => {
    if (pending) pending.traversed = window.location.href === pending.from &&
      (!pending.entryKey || entryKey() === pending.entryKey);
  };
  function clear() {
    window.removeEventListener('popstate', onPopState, true);
    pending = null;
  }
  return {
    remember(from: string, value: T) {
      clear();
      pending = { from, entryKey: entryKey(), traversed: false, value };
      window.addEventListener('popstate', onPopState, true);
    },
    // Next may remount within popstate before our listener observes it.
    // Wait a task before consuming the signal; no controls should accept
    // new search input until this decision has been delivered.
    takeAfterTraversal(from: string, receive: (value: T | null) => void) {
      const expected = pending;
      const timer = window.setTimeout(() => {
        if (expected !== pending) { receive(null); return; }
        const previous = pending;
        const isReturn = previous?.from === from && window.location.href === from &&
          (previous.traversed || (!!previous.entryKey && entryKey() === previous.entryKey));
        clear();
        receive(isReturn && previous ? previous.value : null);
      }, 0);
      return () => window.clearTimeout(timer);
    },
  };
}

export function restoreResultFocus(link: HTMLElement, restoredFragment: HTMLElement | null = null) {
  const active = document.activeElement;
  if (active !== document.body && active !== document.documentElement && active !== link && active !== restoredFragment && active?.id !== 'main-content') return;
  link.focus({ preventScroll: true });
  link.scrollIntoView({ behavior: 'instant', block: 'center' });
}

// Read the native disclosure state at navigation time rather than guessing
// from the search mode, which the learner may have manually overridden.
export function expandedResultKeys(list: HTMLElement | null, attribute: string): string[] {
  return Array.from(list?.querySelectorAll<HTMLAnchorElement>('a[' + attribute + ']') ?? []).flatMap(link => {
    const key = link.getAttribute(attribute);
    return key && link.closest('li')?.querySelector<HTMLDetailsElement>('details')?.open ? [key] : [];
  });
}
