import test from 'node:test';
import assert from 'node:assert/strict';
import { newProject, ProjectStore } from '../workspace/store';
import { backup } from '../workspace/transfer';
import { addSnapshot, lineChanges, validHistory, type Snapshot } from './history';

function sample(id: number): Snapshot {
  return { id: String(id), projectId: 'a', templateId: 'homework-analysis', version: 1, text: 'سر خاص ' + id,
    savedAt: new Date(id).toISOString() };
}

test('history is newest-first, requires consent for eviction and never mixes projects', () => {
  let rows: Snapshot[] = [];
  for (let i = 1; i <= 20; i++) rows = addSnapshot(rows, sample(i), false);
  assert.ok(validHistory(rows, 'a'));
  assert.equal(addSnapshot(rows, sample(21), false), null);
  const replaced = addSnapshot(rows, sample(21), true);
  assert.equal(replaced.length, 20);
  assert.equal(replaced.at(-1).id, '2');
  assert.equal(replaced[0].id, '21');
  assert.equal(rows.at(-1).id, '1');
  assert.equal(validHistory(rows, 'b'), false);
  assert.equal(validHistory([sample(1), sample(1)], 'a'), false);
  assert.throws(() => lineChanges(rows[0], { ...rows[1], projectId: 'b' }));
});

test('line comparison preserves code, Arabic, blank lines and order', () => {
  const before = { ...sample(1), text: 'ابدأ\nconst a = 1;\nثابت\n\nالنهاية' };
  const after = { ...sample(2), text: 'ابدأ\nconst a = 2;\nثابت\nالنهاية' };
  assert.deepEqual(lineChanges(before, after), [
    { kind: 'حذف', line: 'const a = 1;' }, { kind: 'إضافة', line: 'const a = 2;' }, { kind: 'حذف', line: '' },
  ]);
  assert.deepEqual(lineChanges(before, before), []);
});

test('deletion also removes private history and stale writes cannot recreate it', async () => {
  const store = new ProjectStore();
  const project = newProject('عنوان', 'فكرة', 'static');
  await store.create(project);
  const key = 'history:' + project.id;
  const snapshots = [{ ...sample(1), projectId: project.id }];
  assert.equal((await store.writeMeta(key, snapshots, undefined)).status, 'ok');
  assert.equal((await store.writeMeta(key, [], undefined)).status, 'conflict');
  assert.doesNotMatch(backup((await store.get(project.id)).value), /سر خاص/);
  await store.remove(project.id, 1);
  assert.equal((await store.readMeta(key)).value, undefined);
  assert.equal((await store.writeMeta(key, snapshots, undefined)).status, 'conflict');
});
