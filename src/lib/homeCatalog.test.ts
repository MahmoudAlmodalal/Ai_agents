import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import { createHomeSearchIndex, toHomeCatalogTopic } from './homeCatalog';
import { homeCatalogTopicsWithLabs } from './homeCatalogServer';
import { includedLocalLabs } from '@/src/data/localLabs';
import { buildTopicSearchFields, compileTopicMatcher, normalizeArabic, stripHtml, topicMatches } from '@/src/utils/searchUtils';

test('the home projection keeps exact searchable and reading-aloud text without carrying authored HTML', () => {
  const topics = getAllTopics();
  for (const original of topics) {
    const item = toHomeCatalogTopic(original);
    assert.equal(Object.hasOwn(item, 'htmlContent'), false);
    assert.equal(item.searchBody, stripHtml(original.htmlContent));
    assert.equal(item.searchBody.slice(0, 1500), stripHtml(original.htmlContent).slice(0, 1500));
    assert.equal(item.slug, original.slug);
    assert.equal(item.id, original.id);
    assert.equal(Object.hasOwn(item, 'goal'), false);
    assert.deepEqual(item.outputs, original.outputs);
    assert.deepEqual(item.checklist, original.checklist);
    assert.equal(item.checklistCount, original.checklistCount);
    assert.equal(item.publicationStatus, original.publicationStatus);
  }
  for (const query of ['TOKEN_UNDECIDED', 'QA-07', 'E.R.D.', 'مشكلة تخمة المهارات']) {
    const matches = (body: (topic: typeof topics[number]) => string) => topics
      .filter(topic => topicMatches(query, buildTopicSearchFields([
        topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary, topic.tags.join(' '), body(topic),
      ]))).map(topic => topic.slug);
    assert.deepEqual(matches(topic => toHomeCatalogTopic(topic).searchBody), matches(topic => stripHtml(topic.htmlContent)));
  }
});

test('the home search index is lazy, reused across clears, and belongs only to its topic list', () => {
  const original = toHomeCatalogTopic(getAllTopics()[0]);
  let bodyReads = 0;
  const item = { ...original, get searchBody() { bodyReads += 1; return 'isolated body marker'; } };
  const getIndex = createHomeSearchIndex([item]);
  assert.equal(bodyReads, 0);
  const first = getIndex();
  assert.equal(bodyReads, 1);
  assert.equal(compileTopicMatcher('body marker')(first.get(item.id)!), true);
  assert.equal(getIndex(), first);
  assert.equal(bodyReads, 1);

  const replacement = createHomeSearchIndex([{ ...original, searchBody: 'another edition' }])();
  assert.notEqual(first, replacement);
  assert.equal(compileTopicMatcher('body marker')(replacement.get(item.id)!), false);
  assert.equal(compileTopicMatcher('another edition')(replacement.get(item.id)!), true);
});

test('the compiled local index preserves original raw and technical matches for the entire catalog', () => {
  const topics = getAllTopics().map(toHomeCatalogTopic);
  const index = createHomeSearchIndex(topics)();
  // The earlier comparison normalized each field and each query separately.
  const legacyTechnical = (value: string) => normalizeArabic(value)
    .replace(/\b(?:[a-z]\.)+[a-z]\b\.?/g, acronym => acronym.replace(/\./g, ''))
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  for (const query of ['TOKEN_UNDECIDED', 'QA-07', 'E.R.D.', 'مشكلة تخمة المهارات', '«docs/SRS.MD»،',
    'use-case-diagram', 'لا يوجد شيء مطلقا', 'rollback', 'MCP', 'API', '  ', '--', 'أَسئلة']) {
    const raw = normalizeArabic(query);
    const tech = legacyTechnical(query);
    const expected = topics.filter(topic => !raw || [
      topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary, topic.tags.join(' '), topic.searchBody,
    ].some(field => normalizeArabic(field).includes(raw) || Boolean(tech && legacyTechnical(field).includes(tech))))
      .map(topic => topic.slug);
    const matches = compileTopicMatcher(query);
    assert.deepEqual(topics.filter(topic => matches(index.get(topic.id)!)).map(topic => topic.slug), expected);
  }
});


test('home lab shortcuts include only existing authored anchors and no full directory metadata', () => {
  const topics = getAllTopics();
  const labs = includedLocalLabs(topics);
  const projected = homeCatalogTopicsWithLabs(topics);
  assert.equal(projected.filter(topic => topic.localLabAnchor).length, 28);
  assert.deepEqual(projected.filter(topic => topic.localLabAnchor).map(({ slug, localLabAnchor }) => [slug, localLabAnchor]),
    labs.map(({ slug, anchor }) => [slug, anchor]));
  for (const topic of projected) {
    const source = topics.find(item => item.slug === topic.slug)!;
    const plain = toHomeCatalogTopic(source);
    const { localLabAnchor, ...rest } = topic;
    assert.deepEqual(rest, plain);
    if (localLabAnchor) assert.ok(source.htmlContent.includes(`id="${localLabAnchor}"`));
  }
  const git = topics.find(topic => topic.slug === 'github-docs-collaboration')!;
  const missing = { ...git, htmlContent: git.htmlContent.replace('id="github-local-remote-lab"', 'id="missing"') };
  assert.equal(homeCatalogTopicsWithLabs([missing])[0].localLabAnchor, undefined);
  assert.deepEqual(homeCatalogTopicsWithLabs([]), []);
});
