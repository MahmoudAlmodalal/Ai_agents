import assert from 'node:assert/strict';
import test from 'node:test';
import { createLocalNavigationReturn } from './localNavigationReturn';

test('a same-page search return is in-memory and one-shot', () => {
  const restore = createLocalNavigationReturn<{ query: string; id: string }>();
  const origin = 'https://example.test/faq#faq-question-reading-place';
  const value = { query: 'متابعة القراءة', id: 'faq-question-reading-place' };

  assert.equal(restore.take(origin), null);
  restore.remember(origin, value);
  assert.deepEqual(restore.take(origin), value);
  assert.equal(restore.take(origin), null);
});

test('a different URL or a new instance cannot reuse the old page query', () => {
  const restore = createLocalNavigationReturn<string>();
  const origin = 'https://example.test/glossary#term-design-token';
  restore.remember(origin, 'design tokens');
  assert.equal(createLocalNavigationReturn<string>().take(origin), null);
  assert.equal(restore.take('https://example.test/glossary'), null);
  assert.equal(restore.take(origin), null);
});
