import assert from 'node:assert/strict';
import test from 'node:test';
import { isTopicSearchFragment, readTopicSearchFragment, topicSearchFragment, TOPIC_SHARE_QUERY_LIMIT } from './topicSearchLink';

test('public search links preserve query and supported filters in a fragment', () => {
  const fragment = topicSearchFragment({ query: '  مخطط "User Flow" & N+1  ', category: 'architecture', contentType: 'diagram' });
  assert.ok(fragment);
  assert.equal(isTopicSearchFragment(fragment), true);
  assert.deepEqual(readTopicSearchFragment(fragment), { query: 'مخطط "User Flow" & N+1', category: 'architecture', contentType: 'diagram' });
  const url = new URL(fragment, 'https://example.test/');
  assert.equal(url.search, '');
  assert.match(url.hash, /^#topic-search=/);
});

test('normal anchors, invalid options and oversized searches do not create unexpected state', () => {
  assert.equal(readTopicSearchFragment('#topics'), null);
  assert.equal(readTopicSearchFragment('#topic-search='), null);
  assert.equal(topicSearchFragment({ query: 'x'.repeat(TOPIC_SHARE_QUERY_LIMIT + 1), category: 'all', contentType: 'all' }), null);
  assert.equal(readTopicSearchFragment(`#topic-search=${'x'.repeat(TOPIC_SHARE_QUERY_LIMIT + 1)}`), null);
  assert.deepEqual(readTopicSearchFragment('#topic-search=ERD&category=constructor&type=unknown&onlyFavorites=true'), {
    query: 'ERD', category: 'all', contentType: 'all',
  });
});
