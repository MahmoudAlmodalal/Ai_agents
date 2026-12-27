import { hasTopicIdentity, resolveCanonicalSlug } from './topicIdentity';

export const BOOKMARKS_KEY = 'engineering_guide_bookmarks';
export const RECENTLY_VIEWED_KEY = 'engineering_guide_recently_viewed';

export type TopicStorageStatus = 'loading' | 'available' | 'read-error' | 'write-error' | 'invalid';

export interface StorageResult {
  list: string[];
  status: TopicStorageStatus;
}

type ClearHistoryResult = StorageResult & { outcome?: 'cleared' | 'absent' };

export type StorageAdapter = Pick<Storage, 'getItem' | 'setItem'>;

function parseStoredList(raw: string | null): { list: string[] } | { error: 'invalid' } {
  if (raw === null) return { list: [] };
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.every((item) => typeof item === 'string')) {
      return { error: 'invalid' };
    }
    const list = Array.from(new Set(parsed.map((id) => resolveCanonicalSlug(id)).filter(Boolean)));
    return { list };
  } catch {
    return { error: 'invalid' };
  }
}

export function createTopicStorage(getStorage: () => StorageAdapter) {
  let bookmarksSnapshot: string[] = [];
  let bookmarksStatus: TopicStorageStatus = 'loading';
  let bookmarksInitialRead = false;
  let bookmarksBaseline: Set<string> | null = null;
  const addedBookmarks = new Set<string>();
  const removedBookmarks = new Set<string>();
  let hasPendingBookmarks = false;

  let recentlyViewedSnapshot: string[] = [];
  let recentlyViewedStatus: TopicStorageStatus = 'loading';
  let recentlyViewedInitialRead = false;
  let sessionViewedOrder: string[] = [];
  let fullHistoryClearPending = false;
  let hasPendingRecentlyViewed = false;

  const listeners = new Set<() => void>();

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function readRaw(key: string): { storage: StorageAdapter; raw: string | null } | { error: 'read-error' } {
    try {
      const storage = getStorage();
      const raw = storage.getItem(key);
      return { storage, raw };
    } catch {
      return { error: 'read-error' };
    }
  }

  function ensureBookmarksRead() {
    if (bookmarksInitialRead) return;
    bookmarksInitialRead = true;
    const result = readRaw(BOOKMARKS_KEY);
    if ('error' in result) {
      bookmarksStatus = result.error;
      return;
    }
    const parsed = parseStoredList(result.raw);
    if ('error' in parsed) {
      bookmarksStatus = parsed.error;
      return;
    }
    bookmarksSnapshot = parsed.list;
    bookmarksBaseline = new Set(parsed.list);
    bookmarksStatus = 'available';
  }

  function ensureRecentlyViewedRead() {
    if (recentlyViewedInitialRead) return;
    recentlyViewedInitialRead = true;
    const result = readRaw(RECENTLY_VIEWED_KEY);
    if ('error' in result) {
      recentlyViewedStatus = result.error;
      return;
    }
    const parsed = parseStoredList(result.raw);
    if ('error' in parsed) {
      recentlyViewedStatus = parsed.error;
      return;
    }
    recentlyViewedSnapshot = parsed.list;
    recentlyViewedStatus = 'available';
  }

  function recordBookmarkIntent(canonicalSlugs: string[]) {
    const previousSnapshot = bookmarksSnapshot;
    bookmarksSnapshot = canonicalSlugs;
    hasPendingBookmarks = true;

    if (bookmarksBaseline !== null) {
      // Recompute added and removed relative to the last known baseline
      addedBookmarks.clear();
      removedBookmarks.clear();
      for (const id of canonicalSlugs) {
        if (!bookmarksBaseline.has(id)) addedBookmarks.add(id);
      }
      for (const id of bookmarksBaseline) {
        if (!canonicalSlugs.includes(id)) removedBookmarks.add(id);
      }
    } else {
      // Read failure: the persisted baseline is unknown, but a removal
      // from the visible session list is still an explicit choice. Never
      // remove unrelated, unread records or resurrect a cancelled addition.
      for (const id of previousSnapshot) {
        if (!canonicalSlugs.includes(id)) {
          addedBookmarks.delete(id);
          removedBookmarks.add(id);
        }
      }
      for (const id of canonicalSlugs) {
        addedBookmarks.add(id);
        removedBookmarks.delete(id);
      }
    }
  }

  function recordRecentlyViewedIntent(canonicalSlugs: string[]) {
    recentlyViewedSnapshot = canonicalSlugs;
    hasPendingRecentlyViewed = true;

    if (canonicalSlugs.length === 0) {
      fullHistoryClearPending = true;
      sessionViewedOrder = [];
    } else {
      // The most recent ordered write wins, including revisits in this session.
      // A pending explicit full clear remains in force until persistence succeeds.
      sessionViewedOrder = Array.from(new Set([...canonicalSlugs, ...sessionViewedOrder]));
    }
  }

  function mergedPendingBookmarks(currentPersistedList: string[]): string[] {
    const set = new Set(currentPersistedList);
    removedBookmarks.forEach((id) => set.delete(id));
    addedBookmarks.forEach((id) => set.add(id));
    return Array.from(set);
  }

  function attemptBookmarksPersist(storage: StorageAdapter, currentPersistedList: string[]): boolean {
    const toPersist = hasPendingBookmarks ? mergedPendingBookmarks(currentPersistedList) : currentPersistedList;

    try {
      storage.setItem(BOOKMARKS_KEY, JSON.stringify(toPersist));
      bookmarksSnapshot = toPersist;
      bookmarksBaseline = new Set(toPersist);
      bookmarksStatus = 'available';
      addedBookmarks.clear();
      removedBookmarks.clear();
      hasPendingBookmarks = false;
      return true;
    } catch {
      bookmarksStatus = 'write-error';
      return false;
    }
  }

  function mergedPendingRecentlyViewed(currentPersistedList: string[]): string[] {
    // A full clear excludes the old persisted list, not visits since the clear.
    // Ordinary pending visits continue to merge unresolved and other-tab records.
    const previous = fullHistoryClearPending ? [] : currentPersistedList;
    const combined = Array.from(new Set([...sessionViewedOrder, ...recentlyViewedSnapshot, ...previous]));
    return [
      ...combined.filter((slug) => hasTopicIdentity(slug)).slice(0, 5),
      ...combined.filter((slug) => !hasTopicIdentity(slug)),
    ];
  }

  function attemptRecentlyViewedPersist(storage: StorageAdapter, currentPersistedList: string[]): boolean {
    const toPersist = hasPendingRecentlyViewed ? mergedPendingRecentlyViewed(currentPersistedList) : currentPersistedList;

    try {
      storage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(toPersist));
      recentlyViewedSnapshot = toPersist;
      recentlyViewedStatus = 'available';
      sessionViewedOrder = [];
      fullHistoryClearPending = false;
      hasPendingRecentlyViewed = false;
      return true;
    } catch {
      recentlyViewedStatus = 'write-error';
      return false;
    }
  }

  function writeBookmarksInternal(canonicalSlugs: string[]) {
    recordBookmarkIntent(canonicalSlugs);

    const rawResult = readRaw(BOOKMARKS_KEY);
    if ('error' in rawResult) {
      bookmarksStatus = rawResult.error;
      notify();
      return canonicalSlugs;
    }

    const parsed = parseStoredList(rawResult.raw);
    if ('error' in parsed) {
      bookmarksStatus = parsed.error;
      notify();
      return canonicalSlugs;
    }

    attemptBookmarksPersist(rawResult.storage, parsed.list);
    notify();
    return bookmarksSnapshot;
  }

  function writeRecentlyViewedInternal(canonicalSlugs: string[]) {
    recordRecentlyViewedIntent(canonicalSlugs);

    const rawResult = readRaw(RECENTLY_VIEWED_KEY);
    if ('error' in rawResult) {
      recentlyViewedStatus = rawResult.error;
      notify();
      return canonicalSlugs;
    }

    const parsed = parseStoredList(rawResult.raw);
    if ('error' in parsed) {
      recentlyViewedStatus = parsed.error;
      notify();
      return canonicalSlugs;
    }

    attemptRecentlyViewedPersist(rawResult.storage, parsed.list);
    notify();
    return recentlyViewedSnapshot;
  }

  function refreshBookmarks() {
    bookmarksInitialRead = true;
    const rawResult = readRaw(BOOKMARKS_KEY);
    if ('error' in rawResult) {
      bookmarksStatus = rawResult.error;
      return;
    }
    const parsed = parseStoredList(rawResult.raw);
    if ('error' in parsed) {
      bookmarksStatus = parsed.error;
      return;
    }

    if (hasPendingBookmarks) {
      attemptBookmarksPersist(rawResult.storage, parsed.list);
    } else {
      // A passive read is not a user edit. Preserve raw legacy bytes and do
      // not report a failed write just because the key cannot be written.
      bookmarksSnapshot = parsed.list;
      bookmarksBaseline = new Set(parsed.list);
      bookmarksStatus = 'available';
    }
  }

  function refreshRecentlyViewed() {
    recentlyViewedInitialRead = true;
    const rawResult = readRaw(RECENTLY_VIEWED_KEY);
    if ('error' in rawResult) {
      recentlyViewedStatus = rawResult.error;
      return;
    }
    const parsed = parseStoredList(rawResult.raw);
    if ('error' in parsed) {
      recentlyViewedStatus = parsed.error;
      return;
    }

    if (hasPendingRecentlyViewed) {
      attemptRecentlyViewedPersist(rawResult.storage, parsed.list);
    } else {
      // A retry of an unchanged history is only a read. Do not rewrite
      // legacy bytes or report a write failure when there is no pending write.
      recentlyViewedSnapshot = parsed.list;
      recentlyViewedStatus = 'available';
    }
  }

  // A download is a read-only snapshot, not a retry of pending storage writes.
  // A fresh backing-key failure keeps the retained session list but marks it
  // unconfirmed; even a readable key cannot confirm an outstanding write.
  function exportList(key: string, retained: string[], pending: boolean, merge: (persisted: string[]) => string[]): StorageResult {
    const result = readRaw(key);
    if ('error' in result) return { list: [...retained], status: result.error };
    const parsed = parseStoredList(result.raw);
    if ('error' in parsed) return { list: [...retained], status: parsed.error };
    return pending
      ? { list: merge(parsed.list), status: 'write-error' }
      : { list: parsed.list, status: 'available' };
  }

  return {
    readForExport(): { bookmarks: StorageResult; recentlyViewed: StorageResult } {
      return {
        bookmarks: exportList(BOOKMARKS_KEY, bookmarksSnapshot, hasPendingBookmarks, mergedPendingBookmarks),
        recentlyViewed: exportList(RECENTLY_VIEWED_KEY, recentlyViewedSnapshot, hasPendingRecentlyViewed, mergedPendingRecentlyViewed),
      };
    },
    getBookmarksStatus(): TopicStorageStatus {
      ensureBookmarksRead();
      return bookmarksStatus;
    },
    getRecentlyViewedStatus(): TopicStorageStatus {
      ensureRecentlyViewedRead();
      return recentlyViewedStatus;
    },
    readBookmarks(): string[] {
      ensureBookmarksRead();
      return bookmarksSnapshot;
    },
    readRecentlyViewed(): string[] {
      ensureRecentlyViewedRead();
      return recentlyViewedSnapshot;
    },
    writeBookmarks(slugs: string[]): string[] {
      ensureBookmarksRead();
      const canonicalSlugs = Array.from(new Set(slugs.map((s) => resolveCanonicalSlug(s)).filter(Boolean)));
      return writeBookmarksInternal(canonicalSlugs);
    },
    writeRecentlyViewed(slugs: string[]): string[] {
      ensureRecentlyViewedRead();
      const saved = Array.from(new Set(slugs.map(resolveCanonicalSlug).filter(Boolean)));
      const canonicalSlugs = [
        ...saved.filter((slug) => hasTopicIdentity(slug)).slice(0, 5),
        ...saved.filter((slug) => !hasTopicIdentity(slug)),
      ];
      return writeRecentlyViewedInternal(canonicalSlugs);
    },
    clearKnownRecentlyViewed(confirmedSlugs: readonly string[]): ClearHistoryResult {
      ensureRecentlyViewedRead();
      const result = readRaw(RECENTLY_VIEWED_KEY);
      if ('error' in result) {
        recentlyViewedStatus = result.error;
        notify();
        return { list: recentlyViewedSnapshot, status: recentlyViewedStatus };
      }
      const parsed = parseStoredList(result.raw);
      if ('error' in parsed) {
        recentlyViewedStatus = parsed.error;
        notify();
        return { list: recentlyViewedSnapshot, status: recentlyViewedStatus };
      }

      // Use the exact set shown at confirmation. New entries from other tabs,
      // unresolved legacy identifiers, and unrelated pending visits are kept.
      const confirmed = new Set(confirmedSlugs.map(resolveCanonicalSlug).filter(hasTopicIdentity));
      const current = hasPendingRecentlyViewed
        ? [...sessionViewedOrder, ...recentlyViewedSnapshot, ...(fullHistoryClearPending ? [] : parsed.list)]
        : parsed.list;
      if (!current.some(slug => confirmed.has(slug))) {
        // A different tab may have cleared the selection while confirmation was open.
        // Don't rewrite the other tab's records or flush unrelated pending visits.
        recentlyViewedSnapshot = Array.from(new Set(current));
        if (!hasPendingRecentlyViewed) recentlyViewedStatus = 'available';
        notify();
        return { list: recentlyViewedSnapshot, status: recentlyViewedStatus, outcome: 'absent' };
      }
      const remaining = Array.from(new Set(current.filter((slug) => !confirmed.has(slug))));
      try {
        result.storage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(remaining));
        recentlyViewedSnapshot = remaining;
        recentlyViewedStatus = 'available';
        sessionViewedOrder = [];
        fullHistoryClearPending = false;
        hasPendingRecentlyViewed = false;
      } catch {
        // Do not hide the current history or queue an unexpected later deletion.
        recentlyViewedStatus = 'write-error';
      }
      notify();
      return recentlyViewedStatus === 'available'
        ? { list: recentlyViewedSnapshot, status: recentlyViewedStatus, outcome: 'cleared' }
        : { list: recentlyViewedSnapshot, status: recentlyViewedStatus };
    },
    retryRecentlyViewed(): StorageResult {
      refreshRecentlyViewed();
      notify();
      return { list: recentlyViewedSnapshot, status: recentlyViewedStatus };
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    refresh() {
      refreshBookmarks();
      refreshRecentlyViewed();
      notify();
    },
  };
}

let browserTopicStorage: ReturnType<typeof createTopicStorage> | null = null;

export function getBrowserTopicStorage() {
  if (!browserTopicStorage) {
    browserTopicStorage = createTopicStorage(() => window.localStorage);
    if (typeof window !== 'undefined') {
      const onStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === BOOKMARKS_KEY || e.key === RECENTLY_VIEWED_KEY) {
          browserTopicStorage?.refresh();
        }
      };
      window.addEventListener('storage', onStorage);
      window.addEventListener('focus', () => browserTopicStorage?.refresh());
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') browserTopicStorage?.refresh();
      });
    }
  }
  return browserTopicStorage;
}

export function readSavedBookmarks(): string[] {
  if (typeof window === 'undefined') return [];
  return getBrowserTopicStorage().readBookmarks();
}

export function writeSavedBookmarks(slugs: string[]): string[] {
  if (typeof window === 'undefined') {
    return Array.from(new Set(slugs.map((s) => resolveCanonicalSlug(s)).filter(Boolean)));
  }
  return getBrowserTopicStorage().writeBookmarks(slugs);
}

export function readSavedRecentlyViewed(): string[] {
  if (typeof window === 'undefined') return [];
  return getBrowserTopicStorage().readRecentlyViewed();
}

export function writeSavedRecentlyViewed(slugs: string[]): string[] {
  if (typeof window === 'undefined') {
    const saved = Array.from(new Set(slugs.map(resolveCanonicalSlug).filter(Boolean)));
    return [...saved.filter((slug) => hasTopicIdentity(slug)).slice(0, 5), ...saved.filter((slug) => !hasTopicIdentity(slug))];
  }
  return getBrowserTopicStorage().writeRecentlyViewed(slugs);
}

export function clearKnownRecentlyViewed(confirmedSlugs: readonly string[]): ClearHistoryResult {
  if (typeof window === 'undefined') return { list: [], status: 'read-error' as const };
  return getBrowserTopicStorage().clearKnownRecentlyViewed(confirmedSlugs);
}

export function readTopicRecordsForExport(): { bookmarks: StorageResult; recentlyViewed: StorageResult } {
  if (typeof window === 'undefined') return {
    bookmarks: { list: [], status: 'read-error' },
    recentlyViewed: { list: [], status: 'read-error' },
  };
  return getBrowserTopicStorage().readForExport();
}

export function retrySavedRecentlyViewed(): StorageResult {
  if (typeof window === 'undefined') return { list: [], status: 'read-error' };
  return getBrowserTopicStorage().retryRecentlyViewed();
}

export function getSavedBookmarksStatus(): TopicStorageStatus {
  if (typeof window === 'undefined') return 'available';
  return getBrowserTopicStorage().getBookmarksStatus();
}

export function getSavedRecentlyViewedStatus(): TopicStorageStatus {
  if (typeof window === 'undefined') return 'available';
  return getBrowserTopicStorage().getRecentlyViewedStatus();
}

export function subscribeTopicStorage(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  return getBrowserTopicStorage().subscribe(listener);
}
