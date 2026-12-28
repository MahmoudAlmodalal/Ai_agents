import assert from 'node:assert/strict';
import test from 'node:test';
import { getTopicBySlug } from '@/src/lib/topicRegistry';
import { PORTFOLIO_SHEET_PATH, SAVE_PREVIEW_ID } from '@/src/lib/productionAnchors';
import { FAQ_GROUPS } from './faqContent';

test('FAQ keeps one stable question destination and a usable next step for each entry', () => {
  assert.deepEqual(FAQ_GROUPS.map(({ questions }) => questions.length), [6, 6, 5, 20]);
  const entries = FAQ_GROUPS.flatMap(({ questions }) => [...questions]);
  const ids = new Set(entries.map(({ id }) => id));
  assert.equal(ids.size, entries.length);
  assert.ok(entries.every(({ id, question, answer, label }) => /^[a-z]+(?:-[a-z]+)*$/.test(id)
    && question.length > 0 && answer.length > 0 && label.length > 0));
  for (const { href } of entries) {
    assert.ok(href.startsWith('/'));
    if (href.startsWith('/learn/')) {
      const slug = href.slice('/learn/'.length).split('#')[0];
      if (slug === 'production/14') assert.equal(href, `/learn/production/14#${SAVE_PREVIEW_ID}`);
      else if (slug === 'production/15') assert.equal(href, '/learn/production/15#qa-proof-stubbed-response');
      else if (slug === 'production/18') assert.equal(href, '/learn/production/18#release-observed-build');
      else if (slug === 'production/start') assert.equal(href, '/learn/production/start#workshop-export-guide');
      else if (slug === 'production') assert.equal(href, PORTFOLIO_SHEET_PATH);
      else if (slug !== 'diagram-lab') {
        const topic = getTopicBySlug(slug);
        assert.equal(topic?.slug, slug);
        if (href.endsWith('#python-assert-optimization-proof')) {
          assert.ok(topic?.htmlContent.includes('id="python-assert-optimization-proof"'));
        }
        if (href.endsWith('#github-remote-branch-evidence')) {
          assert.ok(topic?.htmlContent.includes('id="github-remote-branch-evidence"'));
        }
      }
    }
  }
});
