import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTopicSearchFields, parseTopicNumberQuery, topicMatches } from './searchUtils';

test('topic search keeps quoted technical syntax and accepts alternate separators', () => {
  const fields = buildTopicSearchFields(['ERD', 'User Flow', 'backend-architecture-api-contracts', 'Keep N+1 and B-Tree visible']);
  for (const query of ['E.R.D.', 'user-flow', 'backend architecture api contracts', 'N+1', 'B-Tree', 'B Tree']) {
    assert.equal(topicMatches(query, fields), true, query);
  }
  assert.equal(topicMatches('not in course', fields), false);
  assert.equal(topicMatches(' ', fields), true);
});

test('explicit topic numbers normalize three digit sets without hijacking technical queries', () => {
  for (const query of ['#31', '# ٣١', 'درس ۰۳۱', 'دَرْس: ٣١', 'موضوع رقم 31', 'Lesson 31', 'topic:31']) {
    assert.equal(parseTopicNumberQuery(query), '31', query);
  }
  for (const query of ['31', '404', 'topic-31', 'E.R.D.', 'درس ٣١ React', '#31.2', 'Topic 31 API', '#css']) {
    assert.equal(parseTopicNumberQuery(query), null, query);
  }
  assert.equal(parseTopicNumberQuery('#٠'), '0');
  assert.equal(parseTopicNumberQuery('درس ٩٩'), '99');
});
