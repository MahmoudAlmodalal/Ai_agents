import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTopicSearchFields, matchingMarkdownOutput, normalizePastedFilename, parseTopicNumberQuery, parseLocalLabNumberQuery, parseProductionLectureNumber, topicMatches } from './searchUtils';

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

test('Markdown output matching respects explicit paths, basenames and extension boundaries', () => {
  const outputs = ['docs/SRS.md (شروط القبول)', 'docs/SRS.md.old', 'مراجعة TEST_RESULTS.md', 'docs/PLAN.md أو docs/DESIGN.md'];
  assert.equal(matchingMarkdownOutput(normalizePastedFilename('«docs/SRS.MD»،')!, outputs), 'docs/SRS.md');
  assert.equal(matchingMarkdownOutput('srs.md', outputs), 'docs/SRS.md');
  assert.equal(matchingMarkdownOutput('test_results.md', outputs), 'TEST_RESULTS.md');
  assert.equal(matchingMarkdownOutput('docs/design.md', outputs), 'docs/DESIGN.md');
  assert.equal(matchingMarkdownOutput('other/srs.md', outputs), undefined);
  assert.equal(matchingMarkdownOutput('srs.md', ['docs/SRS.md.old']), undefined);
  assert.equal(matchingMarkdownOutput('srs', outputs), undefined);
});


test('explicit lab numbers normalize digits without conflating topics or production lectures', () => {
  for (const query of ['مختبر ٥٢', 'مُختبر رقم ۰۵۲', 'Lab #52', 'lab:052', 'مختبر٥٢', 'تمرين رقم ٥٢', 'Exercise #52']) {
    assert.equal(parseLocalLabNumberQuery(query), '52', query);
    assert.equal(parseTopicNumberQuery(query), null, query);
    assert.equal(parseProductionLectureNumber(query), null, query);
  }
  for (const query of ['52', 'درس ٥٢', 'Lecture #20', 'مختبر ٥٢ Next.js', 'lab-52', 'lab 52.1', 'مختبر', 'Lab API', 'lab results']) {
    assert.equal(parseLocalLabNumberQuery(query), null, query);
  }
  assert.equal(parseLocalLabNumberQuery('مختبر ٠'), '0');
  assert.equal(parseLocalLabNumberQuery('مختبر ۹۹'), '99');
});
