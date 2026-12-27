import type { TopicCategory, TopicItem } from '@/src/types/topic.ts';

export const APPLICATION_CHECKLIST_STORAGE_KEY = 'application-checklists-v1';

type SavedState = Record<string, string[]>;
type ChecklistStorage = Pick<Storage, 'getItem' | 'setItem'>;
export type ChecklistStorageStatus = 'loading' | 'available' | 'read-error' | 'write-error' | 'invalid';

export interface ApplicationChecklistSnapshot {
  readonly selected: ReadonlySet<string>;
  readonly storageStatus: ChecklistStorageStatus;
  readonly sessionOnlyChanges: ReadonlyArray<{ itemKey: string; checked: boolean }>;
}

export const EMPTY_APPLICATION_CHECKLIST: ApplicationChecklistSnapshot = {
  selected: new Set<string>(),
  storageStatus: 'loading',
  sessionOnlyChanges: [],
};

// Full normalized text is the semantic identity. Reordering never transfers a check
// to another item; edited text requires a fresh assessment. Do not infer identities
// from array positions or the old HTML checklist's numeric indices.
export function applicationChecklistItemKey(item: string) {
  return item.trim().replace(/\s+/gu, ' ').normalize('NFC');
}

function parseSavedState(raw: string | null): SavedState {
  if (raw === null) return Object.create(null);
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid checklist data');

  const saved: SavedState = Object.create(null);
  for (const [slug, items] of Object.entries(parsed)) {
    if (!Array.isArray(items) || !items.every((item) => typeof item === 'string' && item.trim().length > 0)) {
      throw new Error('Invalid checklist items');
    }
    saved[slug] = [...new Set(items.map(applicationChecklistItemKey))];
  }
  return saved;
}

interface Entry {
  snapshot: ApplicationChecklistSnapshot;
  pending: Map<string, boolean>;
  listeners: Set<() => void>;
}

/** Shared memory retains every local choice when persistence is unavailable. */
export function createApplicationChecklistStore(getStorage: () => ChecklistStorage) {
  const entries = new Map<string, Entry>();
  const globalListeners = new Set<() => void>();

  function getEntry(slug: string) {
    let entry = entries.get(slug);
    if (!entry) {
      entry = { snapshot: EMPTY_APPLICATION_CHECKLIST, pending: new Map(), listeners: new Set() };
      entries.set(slug, entry);
    }
    return entry;
  }

  function publish(entry: Entry, selected: ReadonlySet<string>, storageStatus: ChecklistStorageStatus) {
    const previous = entry.snapshot;
    const sessionOnlyChanges = [...entry.pending].map(([itemKey, checked]) => ({ itemKey, checked }));
    if (previous.storageStatus === storageStatus && previous.selected.size === selected.size
      && [...selected].every((key) => previous.selected.has(key))
      && previous.sessionOnlyChanges.length === sessionOnlyChanges.length
      && sessionOnlyChanges.every((change) => previous.sessionOnlyChanges.some((previousChange) => previousChange.itemKey === change.itemKey && previousChange.checked === change.checked))) return;
    entry.snapshot = { selected, storageStatus, sessionOnlyChanges };
    entry.listeners.forEach((listener) => listener());
    globalListeners.forEach((listener) => listener());
  }

  function read(): { storage: ChecklistStorage; saved: SavedState } | { error: 'read-error' | 'invalid' } {
    let storage: ChecklistStorage;
    let raw: string | null;
    try {
      storage = getStorage();
      raw = storage.getItem(APPLICATION_CHECKLIST_STORAGE_KEY);
    } catch {
      return { error: 'read-error' };
    }
    try {
      return { storage, saved: parseSavedState(raw) };
    } catch {
      return { error: 'invalid' };
    }
  }

  function reconcile(saved: SavedState, pendingStatus?: ChecklistStorageStatus) {
    for (const [slug, entry] of entries) {
      const selected = new Set(saved[slug] ?? []);
      entry.pending.forEach((checked, key) => checked ? selected.add(key) : selected.delete(key));
      publish(entry, selected, entry.pending.size ? pendingStatus ?? entry.snapshot.storageStatus : 'available');
    }
  }

  function refresh(persistPending = true) {
    const result = read();
    if ('error' in result) {
      entries.forEach((entry) => publish(entry, entry.snapshot.selected, result.error));
      return;
    }

    const pendingEntries = [...entries].filter(([, entry]) => entry.pending.size > 0);
    if (pendingEntries.length === 0) {
      reconcile(result.saved);
      return;
    }

    if (!persistPending) {
      // A passive refresh may show another tab's saved choices, but cannot
      // publish edits from this tab that failed an earlier save.
      reconcile(result.saved, 'write-error');
      return;
    }

    // Merge with the latest stored document, retaining other topics and retired
    // item text. Nothing is overwritten if reading or schema validation fails.
    for (const [slug, entry] of pendingEntries) {
      const selected = new Set(result.saved[slug] ?? []);
      entry.pending.forEach((checked, key) => checked ? selected.add(key) : selected.delete(key));
      result.saved[slug] = [...selected];
    }
    try {
      result.storage.setItem(APPLICATION_CHECKLIST_STORAGE_KEY, JSON.stringify(result.saved));
    } catch {
      for (const [, entry] of pendingEntries) publish(entry, entry.snapshot.selected, 'write-error');
      // Topics with no local changes can still receive external updates.
      reconcile(result.saved);
      return;
    }
    pendingEntries.forEach(([, entry]) => entry.pending.clear());
    reconcile(result.saved);
  }

  function listForExport(slugs: string[]): Record<string, ApplicationChecklistSnapshot> {
    const result = read();
    return Object.fromEntries([...new Set(slugs)].map(slug => {
      const entry = entries.get(slug);
      const pending = entry?.pending;
      const sessionOnlyChanges = pending ? [...pending].map(([itemKey, checked]) => ({ itemKey, checked })) : [];
      if ('error' in result) return [slug, {
        selected: new Set(entry?.snapshot.selected ?? []),
        storageStatus: result.error,
        sessionOnlyChanges,
      }];
      const selected = new Set(result.saved[slug] ?? []);
      pending?.forEach((checked, key) => checked ? selected.add(key) : selected.delete(key));
      return [slug, {
        selected,
        storageStatus: pending?.size ? 'write-error' : 'available',
        sessionOnlyChanges,
      }];
    }));
  }

  return {
    getSnapshot(slug: string) { return getEntry(slug).snapshot; },
    listForExport,
    listSnapshots(slugs: string[]) {
      const uniqueSlugs = [...new Set(slugs)];
      uniqueSlugs.forEach(getEntry);
      refresh(false);
      return Object.fromEntries(uniqueSlugs.map((slug) => [slug, getEntry(slug).snapshot]));
    },
    subscribe(slug: string, listener: () => void) {
      const entry = getEntry(slug);
      entry.listeners.add(listener);
      refresh(false);
      return () => { entry.listeners.delete(listener); };
    },
    subscribeAll(listener: () => void) {
      globalListeners.add(listener);
      refresh(false);
      return () => { globalListeners.delete(listener); };
    },
    toggle(slug: string, item: string, checked: boolean) {
      const entry = getEntry(slug);
      const key = applicationChecklistItemKey(item);
      if (!key) return;
      const selected = new Set(entry.snapshot.selected);
      if (checked) selected.add(key);
      else selected.delete(key);
      entry.pending.set(key, checked);
      publish(entry, selected, entry.snapshot.storageStatus);
      refresh();
    },
    refresh,
  };
}

const store = createApplicationChecklistStore(() => window.localStorage);
let subscriptions = 0;

function onFocus() { store.refresh(false); }

function onStorage(event: StorageEvent) {
  if (event.key === null || event.key === APPLICATION_CHECKLIST_STORAGE_KEY) store.refresh(false);
}

function onVisible() {
  if (document.visibilityState === 'visible') store.refresh(false);
}

export function subscribeApplicationChecklist(slug: string, listener: () => void) {
  const unsubscribe = store.subscribe(slug, listener);
  if (subscriptions++ === 0) {
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
  }
  return () => {
    unsubscribe();
    if (--subscriptions === 0) {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    }
  };
}

export const getApplicationChecklistSnapshot = store.getSnapshot;
/** Read dashboard snapshots in one storage pass, including in-memory selections after a write failure. */
export const listApplicationChecklistSnapshots = store.listSnapshots;
export const listApplicationChecklistsForExport = store.listForExport;
export const toggleApplicationChecklistItem = store.toggle;
export const retryApplicationChecklistStorage = () => store.refresh();

export function subscribeAllApplicationChecklists(listener: () => void) {
  const unsubscribe = store.subscribeAll(listener);
  if (subscriptions++ === 0) {
    window.addEventListener('storage', onStorage);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisible);
  }
  return () => {
    unsubscribe();
    if (--subscriptions === 0) {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisible);
    }
  };
}

export interface ChecklistProgressSummary {
  readonly totalTopics: number;
  readonly completedTopics: number;
  readonly checklistTopics: number;
  readonly storageStatus: ChecklistStorageStatus;
  readonly totalChecklistItems: number;
  readonly completedChecklistItems: number;
  readonly percentage: number;
}

export function calculateChecklistProgress(
  topics: readonly Pick<TopicItem, 'category' | 'slug' | 'checklist'>[],
  category?: TopicCategory
): ChecklistProgressSummary {
  const filteredTopics = category && category !== 'all'
    ? topics.filter((t) => t.category === category)
    : topics;

  const checklists = filteredTopics.filter(topic => topic.checklist.length > 0);
  const slugs = checklists.map(topic => topic.slug);
  const snapshots = listApplicationChecklistSnapshots(slugs);

  const totalTopics = filteredTopics.length;
  let completedTopics = 0;
  let totalChecklistItems = 0;
  let completedChecklistItems = 0;

  for (const topic of checklists) {
    const checklist = topic.checklist || [];
    const itemCount = checklist.length;
    totalChecklistItems += itemCount;

    const snapshot = snapshots[topic.slug];
    if (snapshot && itemCount > 0) {
      let topicCompletedCount = 0;
      for (const item of checklist) {
        const key = applicationChecklistItemKey(item);
        if (snapshot.selected.has(key)) {
          topicCompletedCount++;
          completedChecklistItems++;
        }
      }
      if (topicCompletedCount === itemCount) {
        completedTopics++;
      }
    }
  }

  const percentage = totalChecklistItems > 0
    ? Math.round((completedChecklistItems / totalChecklistItems) * 100)
    : 0;

  const statuses = new Set(Object.values(snapshots).map(snapshot => snapshot.storageStatus));
  const storageStatus = (['invalid', 'read-error', 'write-error', 'loading'] as const)
    .find(status => statuses.has(status)) ?? 'available';

  return {
    totalTopics,
    completedTopics,
    checklistTopics: checklists.length,
    storageStatus,
    totalChecklistItems,
    completedChecklistItems,
    percentage,
  };
}
