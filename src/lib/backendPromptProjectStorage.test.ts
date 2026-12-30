import test from 'node:test';
import assert from 'node:assert/strict';
import { BACKEND_PROMPT_PROJECT_KEY, createBackendPromptProjectStorage, EMPTY_BACKEND_PROMPT_PROJECT } from './backendPromptProjectStorage';

function memoryStorage(raw?: string) {
  const values = new Map<string, string>([['unrelated', 'keep']]);
  if (raw !== undefined) values.set(BACKEND_PROMPT_PROJECT_KEY, raw);
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => { values.set(key, value); },
    removeItem: (key: string) => { values.delete(key); },
  };
  return { storage, values };
}

test('preserves blank and partial values without inserting example data or losing additional keys', () => {
  const { storage, values } = memoryStorage('{"projectName":"","coreEntities":"Devices","legacyKey":true}');
  const project = createBackendPromptProjectStorage(() => storage);
  const expected = { ...EMPTY_BACKEND_PROMPT_PROJECT, coreEntities: 'Devices' };
  const loaded = project.read();
  assert.equal(loaded.status, 'restored');
  if (loaded.status !== 'restored') return;
  assert.deepEqual(loaded.variables, expected);
  assert.equal(project.save({ ...expected, domainSummary: 'Warehouse' }), 'saved');
  assert.deepEqual(JSON.parse(values.get(BACKEND_PROMPT_PROJECT_KEY)!), { ...expected, domainSummary: 'Warehouse', legacyKey: true });
});

test('invalid saved records are never overwritten by automatic edits; reset clears only this project key', () => {
  for (const raw of ['{invalid', '[]', 'null', '{"projectName":123}']) {
    const { storage, values } = memoryStorage(raw);
    const project = createBackendPromptProjectStorage(() => storage);
    assert.equal(project.read().status, 'invalid');
    assert.equal(project.save(EMPTY_BACKEND_PROMPT_PROJECT), 'invalid');
    assert.equal(values.get(BACKEND_PROMPT_PROJECT_KEY), raw);
    assert.equal(project.reset(), 'cleared');
    assert.equal(project.read().status, 'none');
    assert.equal(values.get('unrelated'), 'keep');
  }
});

test('describes unavailable reads, refused writes, and refused clears separately', () => {
  const noAccess = createBackendPromptProjectStorage(() => { throw new Error('Cannot access storage'); });
  assert.equal(noAccess.read().status, 'read-error');
  assert.equal(noAccess.save(EMPTY_BACKEND_PROMPT_PROJECT), 'read-error');
  assert.equal(noAccess.reset(), 'clear-error');

  const { values, storage } = memoryStorage('{"projectName":"Old"}');
  const readOnly = createBackendPromptProjectStorage(() => ({
    ...storage,
    setItem() { throw new Error('Quota'); },
    removeItem() { throw new Error('Denied'); },
  }));
  assert.equal(readOnly.save({ ...EMPTY_BACKEND_PROMPT_PROJECT, projectName: 'New' }), 'write-error');
  assert.equal(readOnly.reset(), 'clear-error');
  assert.equal(values.get(BACKEND_PROMPT_PROJECT_KEY), '{"projectName":"Old"}');
});

test('single-field patches merge with the newest readable record across separate store instances', () => {
  const { storage, values } = memoryStorage('{"projectName":"Old","domainSummary":"","legacyKey":true}');
  const a = createBackendPromptProjectStorage(() => storage);
  const b = createBackendPromptProjectStorage(() => storage);
  assert.equal(b.read().status, 'restored');
  const first = a.savePatch({ projectName: 'new name' });
  assert.equal(first.status, 'saved');
  const second = b.savePatch({ domainSummary: 'new domain' });
  assert.equal(second.status, 'saved');
  if (second.status !== 'saved') return;
  assert.deepEqual(second.variables, { ...EMPTY_BACKEND_PROMPT_PROJECT, projectName: 'new name', domainSummary: 'new domain' });
  assert.equal(JSON.parse(values.get(BACKEND_PROMPT_PROJECT_KEY)!).legacyKey, true);
  assert.equal(a.savePatch({ projectName: '' }).status, 'saved');
  assert.equal(JSON.parse(values.get(BACKEND_PROMPT_PROJECT_KEY)!).projectName, '');
  assert.equal(JSON.parse(values.get(BACKEND_PROMPT_PROJECT_KEY)!).domainSummary, 'new domain');
  assert.equal(values.get('unrelated'), 'keep');
});

test('field patch refuses invalid or blocked storage and does not silently write pending fields', () => {
  const bad = memoryStorage('{"projectName":23}');
  const invalid = createBackendPromptProjectStorage(() => bad.storage);
  assert.deepEqual(invalid.savePatch({ projectName: 'new' }), { status: 'invalid' });
  assert.equal(bad.values.get(BACKEND_PROMPT_PROJECT_KEY), '{"projectName":23}');
  const valid = memoryStorage('{"projectName":"saved A","domainSummary":"old domain"}');
  const blocked = createBackendPromptProjectStorage(() => ({
    ...valid.storage, setItem() { throw new Error('Quota'); },
  }));
  assert.deepEqual(blocked.savePatch({ projectName: 'pending B' }), { status: 'write-error' });
  const recovered = createBackendPromptProjectStorage(() => valid.storage);
  const unrelated = recovered.savePatch({ domainSummary: 'new domain' });
  assert.equal(unrelated.status, 'saved');
  assert.equal(JSON.parse(valid.values.get(BACKEND_PROMPT_PROJECT_KEY)!).projectName, 'saved A');
  assert.equal(recovered.savePatch({ projectName: 'pending B' }).status, 'saved');
  assert.equal(JSON.parse(valid.values.get(BACKEND_PROMPT_PROJECT_KEY)!).domainSummary, 'new domain');
});

test('review snapshot distinguishes missing, malformed, exact bytes, and inaccessible records without writing', () => {
  const { storage, values } = memoryStorage();
  const project = createBackendPromptProjectStorage(() => storage);
  assert.deepEqual(project.readSnapshot(), { raw: null, project: { status: 'none' } });
  values.set(BACKEND_PROMPT_PROJECT_KEY, '{bad');
  assert.deepEqual(project.readSnapshot(), { raw: '{bad', project: { status: 'invalid' } });
  const raw = '{ "projectName":"", "legacyKey":true }';
  values.set(BACKEND_PROMPT_PROJECT_KEY, raw);
  assert.equal(project.readSnapshot().raw, raw);
  assert.equal(values.get(BACKEND_PROMPT_PROJECT_KEY), raw);
  const blocked = createBackendPromptProjectStorage(() => { throw new Error('Denied'); });
  assert.deepEqual(blocked.readSnapshot(), { raw: undefined, project: { status: 'read-error' } });
  assert.equal(values.get('unrelated'), 'keep');
});
