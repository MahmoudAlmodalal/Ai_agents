import test from 'node:test';
import assert from 'node:assert/strict';
import { ProjectStore, newProject } from './store';
import { loadNotebook, noteSection, saveNotebook } from './notes';

const slug = 'project-idea-mvp';
const row = {
  id: 'a', topicSlug: slug, sectionId: 'old', revision: 1, updatedAt: new Date().toISOString(),
  quote: 'عنوان <b>نص</b>', note: 'تذكير خاص',
};

test('a stale section survives, can be rebound without leaking into a project and refuses a stale write', async () => {
  const store = new ProjectStore();
  const project = newProject('مشروع', 'فكرة', 'static');
  await store.create(project);
  const saved = await saveNotebook(store, slug, undefined, [row]);
  assert.equal(saved.status, 'ok');
  const current = (await loadNotebook(store, slug)).value!;
  assert.deepEqual(current.notes, [row]);
  assert.equal(noteSection(row, [['new', 'عنوان']]), undefined);
  const updated = { ...row, sectionId: 'new', revision: 2 };
  assert.equal((await saveNotebook(store, slug, current, [updated])).status, 'ok');
  assert.equal((await saveNotebook(store, slug, current, [])).status, 'conflict');
  const rebound = (await loadNotebook(store, slug)).value!;
  assert.equal(noteSection(rebound.notes[0], [['new', 'عنوان آخر']])?.[1], 'عنوان آخر');
  assert.deepEqual((await store.get(project.id)).value, project);
  assert.equal((await loadNotebook(store, 'another-topic')).value, undefined);
});

test('invalid lengths, corrupt records and unknown versions fail without replacement', async () => {
  const store = new ProjectStore();
  for (const change of [{ quote: 'ع'.repeat(241) }, { note: 'س'.repeat(2001) }, { note: ' ' }, { topicSlug: 'wrong' }]) {
    assert.equal((await saveNotebook(store, slug, undefined, [{ ...row, ...change }])).status, 'invalid');
  }
  const future = { version: 2, notes: [row] };
  await store.writeMeta('notes:' + slug, future, undefined);
  assert.equal((await loadNotebook(store, slug)).status, 'invalid');
  assert.deepEqual((await store.readMeta('notes:' + slug)).value, future);
});
