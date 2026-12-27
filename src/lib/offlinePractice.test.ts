import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { practiceBundle } from './offlineStorage';

test('the exported offline manifest matches all pinned worker assets, without private records or other labs', () => {
  const worker = readFileSync('public/sw.js', 'utf8');
  const { files, version } = runInNewContext(worker + '\n({files:PRACTICE_FILES,version:PRACTICE_VERSION})', {
    URL, self: { location: new URL('http://localhost'), addEventListener() {} },
  });
  assert.equal(version, practiceBundle.version);
  assert.deepEqual(Object.keys(files), practiceBundle.files);
  for (const path of practiceBundle.files) {
    const contents = readFileSync('public' + path);
    assert.equal(createHash('sha256').update(contents).digest('hex'), files[path]);
    assert.doesNotMatch(path, /booking|project|notes/);
  }
});

test('practice updates reject changed bytes and roll back a damaged active copy without touching lesson caches', async () => {
  const storage = new Map<string, Map<string, Response>>();
  const caches = {
    has: async (name: string) => storage.has(name),
    keys: async () => [...storage.keys()],
    delete: async (name: string) => storage.delete(name),
    async open(name: string) {
      const entries = storage.get(name) ?? new Map<string, Response>();
      storage.set(name, entries);
      return {
        match: async (url: string) => entries.get(url)?.clone(),
        put: async (url: string, response: Response) => { entries.set(url, response.clone()); },
        delete: async (url: string) => entries.delete(url),
      };
    },
  };
  const origin = 'http://localhost';
  const asset = origin + practiceBundle.files[0];
  const lesson = await caches.open('ai-agents-topic-v2-example');
  await lesson.put(asset, new Response('existing lesson'));
  let modified = false;
  const source = readFileSync('public/sw.js', 'utf8');
  const operate = runInNewContext(source + `
    readShellPointer = async () => ({cache: {match: async () => new Response('saved')}});
    practiceOperation;
  `, {
    URL, Response, caches, crypto, self: { location: new URL(origin), addEventListener() {} },
    fetch: async (url: string, options: RequestInit) => {
      assert.equal(options.credentials, 'omit');
      const path = new URL(url).pathname;
      assert.ok(practiceBundle.files.some(file => file === path));
      return new Response(modified && url === asset ? 'altered example' : readFileSync('public' + path));
    },
  });
  const save = () => operate({ action: 'save', version: practiceBundle.version });
  await save();
  const names = () => [...storage.keys()].filter(name => name.startsWith('ai-agents-practice-files-'));
  const first = names()[0];
  assert.ok(first);
  modified = true;
  await assert.rejects(save, /mismatch/);
  assert.deepEqual(names(), [first]);
  modified = false;
  await save();
  const second = names().find(name => name !== first)!;
  const cache = await caches.open(second);
  await cache.put(asset, new Response('damaged'));
  const damaged = await operate({ action: 'status' });
  assert.equal(damaged.version, null);
  assert.equal(damaged.rollback, true);
  const restored = await operate({ action: 'rollback' });
  assert.equal(restored.version, practiceBundle.version);
  await operate({ action: 'remove' });
  assert.deepEqual(names(), []);
  assert.equal(await (await lesson.match(asset))?.text(), 'existing lesson');
});
