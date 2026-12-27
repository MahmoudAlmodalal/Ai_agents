import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createPromptCustomizationStore,
  PROMPT_CUSTOMIZATIONS_STORAGE_KEY,
  promptSourceRevision,
} from './promptCustomization';

function makeStorage(initial?: Record<string, string>) {
  const map = new Map(Object.entries(initial ?? {}));
  let failReads = false;
  let failWrites = false;
  return {
    map,
    storage: {
      getItem(key: string) {
        if (failReads) throw new Error('SecurityError');
        return map.get(key) ?? null;
      },
      setItem(key: string, value: string) {
        if (failWrites) throw new Error('QuotaExceededError');
        map.set(key, value);
      },
      removeItem(key: string) { map.delete(key); },
      failReads(value: boolean) { failReads = value; },
      failWrites(value: boolean) { failWrites = value; },
    },
  };
}

function save(store: ReturnType<typeof createPromptCustomizationStore>, slug: string, text = `custom ${slug}`) {
  return store.save(slug, text, promptSourceRevision(`source ${slug}`));
}

test('several failed saves remain in the session snapshot and merge safely when storage recovers', () => {
  const backing = makeStorage();
  backing.storage.failWrites(true);
  const store = createPromptCustomizationStore(() => backing.storage);

  assert.equal(save(store, 'prompt-a').status, 'write-error');
  const afterB = save(store, 'prompt-b');
  assert.deepEqual(Object.keys(afterB.records).sort(), ['prompt-a', 'prompt-b']);
  assert.equal(backing.map.has(PROMPT_CUSTOMIZATIONS_STORAGE_KEY), false);

  backing.storage.failWrites(false);
  const recovered = store.refresh();
  assert.equal(recovered.status, 'available');
  assert.deepEqual(Object.keys(recovered.records).sort(), ['prompt-a', 'prompt-b']);
  assert.deepEqual(Object.keys(JSON.parse(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY)!).records).sort(), ['prompt-a', 'prompt-b']);
});

test('a failed removal remains visible and is applied after a later refresh', () => {
  const backing = makeStorage();
  const store = createPromptCustomizationStore(() => backing.storage);
  save(store, 'prompt-a');
  save(store, 'prompt-b');
  backing.storage.failWrites(true);

  const removed = store.remove('prompt-a');
  assert.equal(removed.status, 'write-error');
  assert.equal(removed.records['prompt-a'], undefined);
  assert.ok(removed.records['prompt-b']);
  assert.ok(JSON.parse(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY)!).records['prompt-a']);

  backing.storage.failWrites(false);
  const recovered = store.refresh();
  assert.equal(recovered.status, 'available');
  assert.equal(recovered.records['prompt-a'], undefined);
  assert.ok(recovered.records['prompt-b']);
  assert.equal(JSON.parse(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY)!).records['prompt-a'], undefined);
});

test('blocked reads keep requested session edits until a later focus-style refresh succeeds', () => {
  const backing = makeStorage();
  backing.storage.failReads(true);
  const store = createPromptCustomizationStore(() => backing.storage);

  const first = save(store, 'prompt-a');
  assert.equal(first.status, 'read-error');
  assert.equal(first.records['prompt-a']?.text, 'custom prompt-a');
  const second = save(store, 'prompt-b');
  assert.deepEqual(Object.keys(second.records).sort(), ['prompt-a', 'prompt-b']);

  backing.storage.failReads(false);
  const afterFocus = store.refresh();
  assert.equal(afterFocus.status, 'available');
  assert.deepEqual(Object.keys(afterFocus.records).sort(), ['prompt-a', 'prompt-b']);
});

test('malformed saved data stays byte-for-byte intact and is reported as invalid', () => {
  const malformed = '{ broken prompt customizations';
  const backing = makeStorage({ [PROMPT_CUSTOMIZATIONS_STORAGE_KEY]: malformed });
  const store = createPromptCustomizationStore(() => backing.storage);

  assert.equal(store.refresh().status, 'invalid');
  const attempted = save(store, 'prompt-a');
  assert.equal(attempted.status, 'invalid');
  assert.equal(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY), malformed);
});

test('source revisions change when the original prompt text changes', () => {
  assert.notEqual(promptSourceRevision('original prompt'), promptSourceRevision('revised prompt'));
  assert.equal(promptSourceRevision('original prompt'), promptSourceRevision('original prompt'));
});

test('queued saves and removals cannot overwrite the same prompt changed in another tab', () => {
  const backing = makeStorage();
  const first = createPromptCustomizationStore(() => backing.storage);
  const second = createPromptCustomizationStore(() => backing.storage);
  save(first, 'prompt-a', 'initial a');
  save(first, 'prompt-b', 'initial b');
  backing.storage.failWrites(true);
  assert.equal(save(first, 'prompt-a', 'blocked a').status, 'write-error');
  assert.equal(first.remove('prompt-b').status, 'write-error');
  backing.storage.failWrites(false);

  save(second, 'prompt-a', 'latest a');
  save(second, 'prompt-b', 'latest b');
  const before = backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY);
  const refreshed = first.refresh();
  assert.deepEqual(refreshed.conflicts, ['prompt-a', 'prompt-b']);
  assert.equal(refreshed.records['prompt-a'].text, 'latest a');
  assert.equal(refreshed.records['prompt-b'].text, 'latest b');
  first.refresh();
  assert.equal(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY), before);
});

test('an explicit stale editor baseline cannot save over a newer record before a storage notification', () => {
  const backing = makeStorage();
  const first = createPromptCustomizationStore(() => backing.storage);
  const second = createPromptCustomizationStore(() => backing.storage);
  const initial = save(first, 'prompt-a', 'initial').records['prompt-a'];
  save(second, 'prompt-a', 'second tab');
  const before = backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY);
  const rejected = first.save('prompt-a', 'old tab', 'body', { expected: initial });
  assert.deepEqual(rejected.conflicts, ['prompt-a']);
  assert.equal(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY), before);
});

test('acknowledging the reviewed record rechecks it, clears the conflict, and does not write', () => {
  const backing = makeStorage();
  const first = createPromptCustomizationStore(() => backing.storage);
  const second = createPromptCustomizationStore(() => backing.storage);
  const initial = save(first, 'prompt-a', 'initial').records['prompt-a'];
  const reviewed = save(second, 'prompt-a', 'reviewed').records['prompt-a'];
  assert.deepEqual(first.save('prompt-a', 'old draft', 'body', { expected: initial }).conflicts, ['prompt-a']);
  const current = save(second, 'prompt-a', 'third edit').records['prompt-a'];
  const before = backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY);
  assert.equal(first.acknowledgeReviewedRecord('prompt-a', reviewed), false);
  assert.deepEqual(first.getSnapshot().conflicts, ['prompt-a']);
  assert.equal(first.acknowledgeReviewedRecord('prompt-a', current), true);
  assert.equal(first.getSnapshot().conflicts, undefined);
  assert.equal(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY), before);
  assert.equal(first.save('prompt-a', 'deliberately edited', 'body', { expected: current }).records['prompt-a'].text, 'deliberately edited');
});

test('export includes compatible pending prompt edits as unconfirmed without saving or resolving them', () => {
  const backing = makeStorage();
  const store = createPromptCustomizationStore(() => backing.storage);
  save(store, 'prompt-a', 'original saved');
  save(store, 'prompt-c', 'other durable record');
  const before = backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY);
  backing.storage.failWrites(true);
  assert.equal(save(store, 'prompt-b', 'pending addition').status, 'write-error');
  assert.equal(store.remove('prompt-a').status, 'write-error');
  const live = store.getSnapshot();
  backing.storage.failWrites(false);
  const exported = store.readForExport();
  assert.equal(exported.status, 'write-error');
  assert.equal(exported.records['prompt-b'].text, 'pending addition');
  assert.equal(exported.records['prompt-a'], undefined);
  assert.deepEqual(exported.exportEvidence, {
    records: { 'prompt-b': 'pending-save-unconfirmed', 'prompt-c': 'durable-read' },
    pendingRemovalSlugs: ['prompt-a'],
    conflictSlugs: [],
  });
  assert.equal(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY), before);
  assert.equal(store.getSnapshot(), live);
  assert.equal(store.refresh().status, 'available');
  assert.equal(JSON.parse(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY)!).records['prompt-a'], undefined);
});

test('export probes the fresh customization record without discarding a conflicting pending draft', () => {
  const backing = makeStorage();
  const first = createPromptCustomizationStore(() => backing.storage);
  const other = createPromptCustomizationStore(() => backing.storage);
  save(first, 'prompt-a', 'initial');
  backing.storage.failWrites(true);
  save(first, 'prompt-a', 'pending from first tab');
  const live = first.getSnapshot();
  backing.storage.failWrites(false);
  save(other, 'prompt-a', 'newer second tab');
  const before = backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY);
  const exported = first.readForExport();
  assert.equal(exported.records['prompt-a'].text, 'newer second tab');
  assert.equal(exported.status, 'write-error');
  assert.deepEqual(exported.conflicts, ['prompt-a']);
  assert.deepEqual(exported.exportEvidence, {
    records: { 'prompt-a': 'durable-read' },
    pendingRemovalSlugs: [],
    conflictSlugs: ['prompt-a'],
  });
  assert.equal(first.getSnapshot(), live);
  assert.equal(first.getSnapshot().records['prompt-a'].text, 'pending from first tab');
  assert.equal(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY), before);

  backing.storage.failReads(true);
  const unreadable = first.readForExport();
  assert.equal(unreadable.status, 'read-error');
  assert.equal(unreadable.records['prompt-a'].text, 'pending from first tab');
  assert.deepEqual(unreadable.exportEvidence, {
    records: { 'prompt-a': 'retained-unconfirmed' },
    pendingRemovalSlugs: [],
    conflictSlugs: [],
  });
  assert.equal(first.getSnapshot(), live);
  backing.storage.failReads(false);
  backing.map.set(PROMPT_CUSTOMIZATIONS_STORAGE_KEY, '{bad');
  assert.equal(first.readForExport().status, 'invalid');
  assert.equal(backing.map.get(PROMPT_CUSTOMIZATIONS_STORAGE_KEY), '{bad');
  assert.equal(first.getSnapshot(), live);
});
