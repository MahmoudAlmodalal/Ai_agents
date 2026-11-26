import test from 'node:test';
import assert from 'node:assert/strict';
import { countCheckedSessionItems, sessionChecklistStorageKey } from './sessionChecklistProgress';

function fakeStorage(entries: Record<string, string>): Pick<Storage, 'getItem'> {
  return { getItem: (key: string) => (key in entries ? entries[key] : null) };
}

test('counts only items stored as true for the session slug', () => {
  const items = ['البند الأول', 'البند الثاني', 'البند الثالث'];
  const storage = fakeStorage({
    [sessionChecklistStorageKey('session-a', 'البند الأول')]: 'true',
    [sessionChecklistStorageKey('session-a', 'البند الثاني')]: 'false',
    [sessionChecklistStorageKey('session-b', 'البند الثالث')]: 'true',
  });
  assert.equal(countCheckedSessionItems(storage, 'session-a', items), 1);
});

test('normalizes whitespace and unicode like the reader store', () => {
  const storage = fakeStorage({
    [sessionChecklistStorageKey('session-a', 'نص   بمسافات')]: 'true',
  });
  assert.equal(countCheckedSessionItems(storage, 'session-a', ['نص بمسافات']), 1);
});

test('returns zero when nothing is stored or storage throws', () => {
  assert.equal(countCheckedSessionItems(fakeStorage({}), 'session-a', ['بند']), 0);
  const throwing = { getItem: () => { throw new Error('denied'); } };
  assert.equal(countCheckedSessionItems(throwing, 'session-a', ['بند']), 0);
});
