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
