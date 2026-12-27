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
