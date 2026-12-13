import assert from 'node:assert/strict';
import test from 'node:test';
import identities from '@/src/data/topic-identities.json';
import { getAllTopics, getTopicBySlug } from './topicRegistry';
import { hasTopicIdentity, resolveCanonicalSlug } from './topicIdentity';

test('the lightweight topic identity index stays in sync with the full authored registry', () => {
  const topics = getAllTopics();
  assert.deepEqual(identities, topics.map(({ id, slug }) => [id, slug]), 'Run npm run build:topic-identities after changing a topic identity');
  assert.equal(new Set(identities.map(([, slug]) => slug)).size, identities.length);
  for (const { id, slug } of topics) {
    assert.equal(resolveCanonicalSlug(id), slug);
    assert.equal(resolveCanonicalSlug(slug), slug);
    assert.equal(getTopicBySlug(id)?.slug, slug);
    assert.equal(hasTopicIdentity(slug), true);
  }
});

test('legacy source identities preserve ambiguous records instead of guessing a current lesson', () => {
  assert.equal(resolveCanonicalSlug(' topic-03 '), 'user-flow-modeling');
  assert.equal(resolveCanonicalSlug('github'), 'git-project-docs');
  assert.equal(resolveCanonicalSlug('requirements-grill-me'), 'topic-02');
  assert.equal(hasTopicIdentity('requirements-grill-me'), false);
  assert.equal(hasTopicIdentity('topic-05-git'), true);
  assert.equal(hasTopicIdentity('__proto__'), false);
  assert.equal(hasTopicIdentity('not-an-authored-lesson'), false);
});
