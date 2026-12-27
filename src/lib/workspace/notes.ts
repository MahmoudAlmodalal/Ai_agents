import type { ReaderSection } from '../readerPlace';
import { isRecord, utc } from './schema';
import type { ProjectStore, Result } from './store';

export type ReaderNote = {
  id: string;
  topicSlug: string;
  sectionId: string;
  quote: string;
  note: string;
  revision: number;
  updatedAt: string;
};
type Notebook = { version: 1; notes: ReaderNote[] };

function isNotebook(value: unknown, slug: string): value is Notebook {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.notes)) return false;
  const ids = new Set<string>();
  for (const row of value.notes) {
    if (!isRecord(row) || typeof row.id !== 'string' || !row.id || ids.has(row.id) ||
        row.topicSlug !== slug || typeof row.sectionId !== 'string' || !row.sectionId ||
        !Number.isSafeInteger(row.revision) || Number(row.revision) < 1 || !utc(row.updatedAt) ||
        typeof row.quote !== 'string' || Array.from(row.quote).length > 240 ||
        typeof row.note !== 'string' || !row.note.trim() || Array.from(row.note).length > 2000) return false;
    ids.add(row.id);
  }
  return true;
}

// Notes use their own versioned namespace, independent of project revisions,
// content versions and the old single reading-position record.
export async function loadNotebook(store: ProjectStore, slug: string): Promise<Result<Notebook>> {
  const result = await store.readMeta<unknown>('notes:' + slug);
  if (result.status !== 'ok') return { status: result.status };
  if (result.value === undefined) return { status: 'ok' };
  if (!isNotebook(result.value, slug)) return { status: 'invalid' };
  return { status: 'ok', value: result.value };
}

export function saveNotebook(store: ProjectStore, slug: string, previous: Notebook | undefined, notes: ReaderNote[]) {
  const next: Notebook = { version: 1, notes };
  if (!isNotebook(next, slug)) return Promise.resolve<Result<Notebook>>({ status: 'invalid' });
  return store.writeMeta('notes:' + slug, next, previous);
}

export function noteSection(note: ReaderNote, sections: readonly ReaderSection[]) {
  return sections.find(([id]) => id === note.sectionId);
}
