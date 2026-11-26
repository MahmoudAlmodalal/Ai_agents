import { applicationChecklistItemKey } from './applicationChecklist';

const STABLE_KEY_PREFIX = 'application-html-checklist-v1:';

export function sessionChecklistStorageKey(slug: string, item: string): string {
  return `${STABLE_KEY_PREFIX}${JSON.stringify([slug, applicationChecklistItemKey(item)])}`;
}

/** Counts checked session checklist items in a storage snapshot.
 *  Pure and injectable so the /learn cards and tests share the same logic. */
export function countCheckedSessionItems(
  storage: Pick<Storage, 'getItem'>,
  slug: string,
  items: readonly string[],
): number {
  let count = 0;
  for (const item of items) {
    try {
      if (storage.getItem(sessionChecklistStorageKey(slug, item)) === 'true') count += 1;
    } catch {
      // Storage may throw (privacy mode); treat as no progress.
    }
  }
  return count;
}
