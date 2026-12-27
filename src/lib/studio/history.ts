import { isRecord, utc } from '../workspace/schema';

export const historyLimit = 20;
export interface Snapshot {
  id: string;
  projectId: string;
  templateId: string;
  version: number;
  text: string;
  savedAt: string;
}

export function validHistory(value: unknown, projectId: string): value is Snapshot[] {
  return Array.isArray(value) && value.length <= historyLimit &&
    value.every(item => isRecord(item) && typeof item.id === 'string' && item.id.length > 0 &&
      item.projectId === projectId && typeof item.templateId === 'string' && typeof item.version === 'number' &&
      Number.isSafeInteger(item.version) && item.version > 0 && typeof item.text === 'string' &&
      item.text.trim().length > 0 && utc(item.savedAt)) &&
    new Set(value.map(item => item.id)).size === value.length;
}

export function addSnapshot(rows: Snapshot[], next: Snapshot, replaceOldest: boolean) {
  if (rows.length >= historyLimit && !replaceOldest) return null;
  return [next, ...rows].slice(0, historyLimit);
}

type Change = { kind: 'إضافة' | 'حذف'; line: string };

export function lineChanges(before: Snapshot, after: Snapshot): Change[] {
  if (before.projectId !== after.projectId) throw Error('اختر نسختين من المشروع نفسه.');
  const a = before.text.split(/\r?\n/);
  const b = after.text.split(/\r?\n/);
  const changes: Change[] = [];
  let i = 0, j = 0;
  while (i < a.length && a[i] === b[j]) { i++; j++; }
  while (a.length > i && b.length > j && a.at(-1) === b.at(-1)) { a.pop(); b.pop(); }

  // Bound the LCS table for very long pastes. Fall back to the whole changed block.
  const n = a.length - i, m = b.length - j;
  if (n * m > 250000 || !n || !m) {
    while (i < a.length) changes.push({ kind: 'حذف', line: a[i++] });
    while (j < b.length) changes.push({ kind: 'إضافة', line: b[j++] });
    return changes;
  }
  const lengths = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let x = n - 1; x >= 0; x--) {
    for (let y = m - 1; y >= 0; y--) {
      lengths[x][y] = a[i + x] === b[j + y]
        ? 1 + lengths[x + 1][y + 1] : Math.max(lengths[x + 1][y], lengths[x][y + 1]);
    }
  }
  let x = 0, y = 0;
  while (x < n || y < m) {
    if (x < n && y < m && a[i + x] === b[j + y]) { x++; y++; }
    else if (y === m || (x < n && lengths[x + 1][y] >= lengths[x][y + 1])) {
      changes.push({ kind: 'حذف', line: a[i + x++] });
    } else changes.push({ kind: 'إضافة', line: b[j + y++] });
  }
  return changes;
}
