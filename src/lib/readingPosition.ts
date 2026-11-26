/** Guard deciding whether automatic reading-position restoration may run.
 *  Restoration yields to anything with a stronger claim on where the page
 *  opens: explicit hash/deep links, the browser's own back/forward scroll
 *  restoration, and any scrolling the visitor already did. */
export interface RestoreContext {
  savedPosition: number;
  hash: string;
  navigationType: string | null;
  currentScrollY: number;
}

export const MIN_RESTORE_DEPTH = 400;

export function shouldRestorePosition({ savedPosition, hash, navigationType, currentScrollY }: RestoreContext): boolean {
  if (navigationType === 'back_forward') return false;
  if (hash) return false;
  if (savedPosition <= MIN_RESTORE_DEPTH) return false;
  if (currentScrollY !== 0) return false;
  return true;
}
