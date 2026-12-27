import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyLaunch, launchCount, NOTE_LIMIT } from '../launchGuide';
import { parseProject, type ProjectV1 } from './schema';

function fixture(hosting: 'static' | 'server' = 'static'): ProjectV1 {
  const title = hosting === 'static' ? 'واجباتي' : 'حجز المواعيد';
  return {
    schemaVersion: 1, id: 'demo', title, kind: 'practice', revision: 2,
    createdAt: '2026-02-01T10:00:00Z', updatedAt: '2026-02-01T10:00:00.100Z',
    launch: {
      ...emptyLaunch, hosting, idea: 'أرتّب ' + title, url: 'https://demo.netlify.app/',
      results: Array.from({ length: 16 }, (_, i) => 'جرّبت الخطوة ' + (i + 1)),
    },
    decisions: [{ id: 'hosting', choice: hosting, reason: hosting === 'server' ? 'بيانات مشتركة' : 'جهاز واحد' }],
    documents: [{ id: 'PRD', generated: 'متطلبات', edited: null, sourceRevision: 1 }],
    tasks: [
      { id: 'b', title: 'جرّب', status: 'todo', dependsOn: ['a'] },
      { id: 'a', title: 'صمّم', status: 'done', dependsOn: [] },
    ],
  };
}

function rejects(value: unknown, path: string) {
  const before = JSON.stringify(value);
  const result = parseProject(value);
  if (result.ok === true) assert.fail('Expected rejection at ' + path);
  assert.equal(result.path, path);
  assert.ok(result.reason);
  assert.equal(JSON.stringify(value), before);
}

test('Arabic projects round trip without mutating or aliasing source records', () => {
  assert.equal(launchCount, 16);
  for (const source of [fixture(), fixture('server')]) {
    const decoded = JSON.parse(JSON.stringify(source));
    const result = parseProject(decoded);
    assert.deepEqual(result, { ok: true, project: source });
    if (!result.ok) assert.fail('Expected a project');
    result.project.tasks[0].dependsOn.pop();
    result.project.launch.results.pop();
    assert.deepEqual(decoded, source);
  }
});

test('only the versioned project is accepted, without foreign data', () => {
  const p = fixture();
  rejects(null, '$');
  rejects({ ...p, schemaVersion: 2 }, 'schemaVersion');
  rejects({ ...p, bookmarks: [] }, 'bookmarks');
  rejects({ ...p, title: '   ' }, 'title');
  rejects({ ...p, title: 'س'.repeat(101) }, 'title');
  assert.ok(parseProject({ ...p, title: 'س'.repeat(100) }).ok);
  rejects({ ...p, revision: 1.5 }, 'revision');
  rejects({ ...p, createdAt: '2026-02-31T10:00:00Z' }, 'createdAt');
  rejects({ ...p, updatedAt: '2025-12-01T10:00:00Z' }, 'updatedAt');
  rejects({ ...p, decisions: [{ ...p.decisions[0], reason: '' }] }, 'decisions[0].reason');
  rejects({ ...p, documents: [{ ...p.documents[0], sourceRevision: 3 }] }, 'documents[0].sourceRevision');
});

test('a contiguous launch prefix, confirmed hosting and a final public URL are required', () => {
  const p = fixture();
  assert.ok(parseProject({ ...p, launch: emptyLaunch, decisions: [] }).ok);
  const launch = p.launch;
  rejects({ ...p, launch: { ...launch, results: ['فكرة', , 'تصميم'] } }, 'launch.results[1]');
  rejects({ ...p, launch: { ...launch, results: ['فكرة', '  '] } }, 'launch.results[1]');
  rejects({ ...p, launch: { ...launch, results: ['ن'.repeat(NOTE_LIMIT + 1)] } }, 'launch.results[0]');
  rejects({ ...p, launch: { ...launch, results: [...launch.results, 'زائد'] } }, 'launch.results');
  rejects({ ...p, launch: { ...launch, hosting: 'undecided' } }, 'launch.hosting');
  for (const url of ['', 'http://localhost:3000', 'https://demo.netlify.app/?private=1']) {
    rejects({ ...p, launch: { ...launch, url } }, 'launch.url');
  }
});

test('tasks reject duplicate, broken, self-referencing or cyclic links', () => {
  const p = fixture();
  const [b, a] = p.tasks;
  rejects({ ...p, tasks: [a, a] }, 'tasks[1].id');
  rejects({ ...p, tasks: [b] }, 'tasks[0].dependsOn[0]');
  rejects({ ...p, tasks: [{ ...a, dependsOn: ['a'] }] }, 'tasks[0].dependsOn[0]');
  rejects({ ...p, tasks: [a, { ...b, dependsOn: ['a', 'a'] }] }, 'tasks[1].dependsOn[1]');
  rejects({ ...p, tasks: [b, { ...a, dependsOn: ['b'] }] }, 'tasks[0].dependsOn');
});
