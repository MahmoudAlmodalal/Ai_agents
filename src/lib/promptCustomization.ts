export const PROMPT_CUSTOMIZATIONS_STORAGE_KEY = 'ai-agents-prompt-customizations-v1';
export const PROMPT_CUSTOMIZATIONS_CHANGE_EVENT = 'ai-agents-prompt-customizations-change';

export type PromptCustomizationStorageStatus = 'loading' | 'available' | 'invalid' | 'read-error' | 'write-error';

export interface PromptCustomizationRecord {
  promptSlug: string;
  text: string;
  sourceRevision: string;
  updatedAt: string;
}

export interface PromptCustomizationSnapshot {
  records: Record<string, PromptCustomizationRecord>;
  status: PromptCustomizationStorageStatus;
  conflicts?: readonly string[];
}

export type PromptCustomizationRecordEvidence = 'durable-read' | 'pending-save-unconfirmed' | 'retained-unconfirmed';

export interface PromptCustomizationExportEvidence {
  records: Record<string, PromptCustomizationRecordEvidence>;
  pendingRemovalSlugs: string[];
  conflictSlugs: string[];
}

export interface PromptCustomizationExportSnapshot extends PromptCustomizationSnapshot {
  exportEvidence: PromptCustomizationExportEvidence;
}

type CustomizationStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type SavedDocument = { schemaVersion: 1; records: Record<string, PromptCustomizationRecord> };

export function promptSourceRevision(text: string) {
  let hash = 0x811c9dc5;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return `fnv1a-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

function parseDocument(raw: string | null): SavedDocument {
  if (raw === null) return { schemaVersion: 1, records: Object.create(null) };
  const parsed: unknown = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Invalid customization document');
  const document = parsed as Partial<SavedDocument>;
  if (document.schemaVersion !== 1 || !document.records || typeof document.records !== 'object' || Array.isArray(document.records)) {
    throw new Error('Unsupported customization document');
  }
  const records: Record<string, PromptCustomizationRecord> = Object.create(null);
  for (const [slug, value] of Object.entries(document.records)) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid customization record');
    const record = value as Partial<PromptCustomizationRecord>;
    if (record.promptSlug !== slug || typeof record.text !== 'string' || typeof record.sourceRevision !== 'string'
      || typeof record.updatedAt !== 'string' || !Number.isFinite(Date.parse(record.updatedAt))) {
      throw new Error('Invalid customization record');
    }
    records[slug] = {
      promptSlug: slug,
      text: record.text,
      sourceRevision: record.sourceRevision,
      updatedAt: record.updatedAt,
    };
  }
  return { schemaVersion: 1, records };
}

export function samePromptCustomization(left?: PromptCustomizationRecord, right?: PromptCustomizationRecord) {
  return left === right || Boolean(left && right && left.promptSlug === right.promptSlug
    && left.text === right.text && left.sourceRevision === right.sourceRevision && left.updatedAt === right.updatedAt);
}

export function createPromptCustomizationStore(getStorage: () => CustomizationStorage, now: () => Date = () => new Date()) {
  let snapshot: PromptCustomizationSnapshot = { records: Object.create(null), status: 'loading' };
  const pending = new Map<string, { value: PromptCustomizationRecord | null; expected?: PromptCustomizationRecord }>();
  const conflicts = new Set<string>();
  let persisted: SavedDocument['records'] = Object.create(null);
  const listeners = new Set<() => void>();

  function notify() {
    listeners.forEach((listener) => listener());
  }

  function refresh(replayPending = true) {
    let storage: CustomizationStorage;
    let raw: string | null;
    try {
      storage = getStorage();
      raw = storage.getItem(PROMPT_CUSTOMIZATIONS_STORAGE_KEY);
    } catch {
      snapshot = { ...snapshot, status: 'read-error' };
      notify();
      return snapshot;
    }
    let document: SavedDocument;
    try {
      document = parseDocument(raw);
    } catch {
      snapshot = { ...snapshot, status: 'invalid' };
      notify();
      return snapshot;
    }

    persisted = document.records;
    const records = { ...persisted };
    pending.forEach(({ value, expected }, slug) => {
      // A later refresh must never replay a failed mutation over a different saved record.
      if (!samePromptCustomization(expected, persisted[slug])) {
        pending.delete(slug);
        conflicts.add(slug);
        return;
      }
      if (value) records[slug] = value;
      else delete records[slug];
    });
    const conflictSlugs = conflicts.size ? [...conflicts] : undefined;
    if (!pending.size) {
      snapshot = { records, status: 'available', conflicts: conflictSlugs };
      notify();
      return snapshot;
    }
    if (!replayPending) {
      snapshot = { records, status: 'write-error', conflicts: conflictSlugs };
      notify();
      return snapshot;
    }
    try {
      storage.setItem(PROMPT_CUSTOMIZATIONS_STORAGE_KEY, JSON.stringify({ schemaVersion: 1, records }));
      pending.clear();
      persisted = records;
      snapshot = { records, status: 'available', conflicts: conflictSlugs };
    } catch {
      snapshot = { records, status: 'write-error', conflicts: conflictSlugs };
    }
    notify();
    return snapshot;
  }

  function setPending(promptSlug: string, record: PromptCustomizationRecord | null, baseline?: { expected?: PromptCustomizationRecord }) {
    if (!baseline && snapshot.status === 'loading') refresh();
    if (conflicts.has(promptSlug)) return snapshot;
    const previous = pending.get(promptSlug);
    const expected = baseline ? baseline.expected : previous ? previous.expected : persisted[promptSlug];
    pending.set(promptSlug, { value: record, expected });
    const records = { ...snapshot.records };
    if (record) records[promptSlug] = record;
    else delete records[promptSlug];
    snapshot = { ...snapshot, records };
    return refresh();
  }

  // Exports inspect current storage and compatible session intents without
  // replaying failed saves, acknowledging conflicts, or changing the editor.
  function readForExport(): PromptCustomizationExportSnapshot {
    const retained = (status: 'read-error' | 'invalid'): PromptCustomizationExportSnapshot => ({
      ...snapshot,
      records: { ...snapshot.records },
      status,
      exportEvidence: {
        records: Object.fromEntries<PromptCustomizationRecordEvidence>(
          Object.keys(snapshot.records).map(slug => [slug, 'retained-unconfirmed'])),
        pendingRemovalSlugs: [...pending].filter(([, intent]) => intent.value === null).map(([slug]) => slug),
        conflictSlugs: [...conflicts],
      },
    });
    let raw: string | null;
    try { raw = getStorage().getItem(PROMPT_CUSTOMIZATIONS_STORAGE_KEY); }
    catch { return retained('read-error'); }
    let document: SavedDocument;
    try { document = parseDocument(raw); }
    catch { return retained('invalid'); }

    const records = { ...document.records };
    const recordEvidence = Object.fromEntries<PromptCustomizationRecordEvidence>(
      Object.keys(records).map(slug => [slug, 'durable-read']));
    const pendingRemovalSlugs: string[] = [];
    const observedConflicts = new Set(conflicts);
    pending.forEach(({ value, expected }, slug) => {
      if (!samePromptCustomization(expected, document.records[slug])) {
        // The current durable record wins over a conflicting session draft;
        // an export neither resolves that conflict nor discards the draft.
        observedConflicts.add(slug);
        return;
      }
      if (value) {
        records[slug] = value;
        recordEvidence[slug] = 'pending-save-unconfirmed';
      } else {
        delete records[slug];
        delete recordEvidence[slug];
        pendingRemovalSlugs.push(slug);
      }
    });
    return {
      records,
      status: pending.size ? 'write-error' : 'available',
      conflicts: observedConflicts.size ? [...observedConflicts] : undefined,
      exportEvidence: {
        records: recordEvidence,
        pendingRemovalSlugs,
        conflictSlugs: [...observedConflicts],
      },
    };
  }

  return {
    getSnapshot() { return snapshot; },
    readForExport,
    refresh,
    acknowledgeReviewedRecord(promptSlug: string, expected?: PromptCustomizationRecord) {
      const current = refresh(false);
      if (current.status !== 'available' || !samePromptCustomization(expected, current.records[promptSlug])) return false;
      if (conflicts.delete(promptSlug)) {
        snapshot = { ...current, conflicts: conflicts.size ? [...conflicts] : undefined };
        notify();
      }
      return true;
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    save(promptSlug: string, text: string, sourceRevision: string, baseline?: { expected?: PromptCustomizationRecord }) {
      if (!promptSlug.trim() || !sourceRevision || !text.trim()) return { ...snapshot, status: 'invalid' as const };
      const record: PromptCustomizationRecord = {
        promptSlug,
        text,
        sourceRevision,
        updatedAt: now().toISOString(),
      };
      return setPending(promptSlug, record, baseline);
    },
    remove(promptSlug: string, baseline?: { expected?: PromptCustomizationRecord }) {
      return setPending(promptSlug, null, baseline);
    },
  };
}

let browserStore: ReturnType<typeof createPromptCustomizationStore> | null = null;

export function getBrowserPromptCustomizationStore() {
  if (!browserStore) {
    browserStore = createPromptCustomizationStore(() => window.localStorage);
    const refresh = () => browserStore?.refresh();
    window.addEventListener('storage', (event) => {
      if (event.key === null || event.key === PROMPT_CUSTOMIZATIONS_STORAGE_KEY) refresh();
    });
    window.addEventListener(PROMPT_CUSTOMIZATIONS_CHANGE_EVENT, refresh);
    window.addEventListener('focus', refresh);
  }
  return browserStore;
}

export function announcePromptCustomizationChange() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROMPT_CUSTOMIZATIONS_CHANGE_EVENT));
}
