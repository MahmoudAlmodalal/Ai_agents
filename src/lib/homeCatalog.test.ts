import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from './topicRegistry';
import { createHomeSearchIndex, toHomeCatalogTopic } from './homeCatalog';
import { buildHomeSearchIndex } from './homeSearchBodies';
import { homeCatalogTopicsWithLabs } from './homeCatalogServer';
import { includedLocalLabs } from '@/src/data/localLabs';
import { buildTopicSearchFields, compileTopicMatcher, normalizeArabic, stripHtml, topicMatches } from '@/src/utils/searchUtils';

test('the home projection keeps the exact speech excerpt without full search text or authored HTML', () => {
  const topics = getAllTopics();
  for (const original of topics) {
    const item = toHomeCatalogTopic(original);
    assert.equal(Object.hasOwn(item, 'htmlContent'), false);
    assert.equal(Object.hasOwn(item, 'searchBody'), false);
    assert.equal(item.speechExcerpt, stripHtml(original.htmlContent).slice(0, 1500));
    assert.equal(item.slug, original.slug);
    assert.equal(item.id, original.id);
    assert.equal(Object.hasOwn(item, 'goal'), false);
    assert.deepEqual(item.outputs, original.outputs);
    assert.deepEqual(item.checklist, original.checklist);
    assert.equal(item.checklistCount, original.checklistCount);
    assert.equal(item.publicationStatus, original.publicationStatus);
  }
  const projection = topics.map(toHomeCatalogTopic);
  const index = buildHomeSearchIndex(projection);
  for (const query of ['TOKEN_UNDECIDED', 'QA-07', 'E.R.D.', 'مشكلة تخمة المهارات']) {
    const matches = (body: (topic: typeof topics[number]) => string) => topics
      .filter(topic => topicMatches(query, buildTopicSearchFields([
        topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary, topic.tags.join(' '), body(topic),
      ]))).map(topic => topic.slug);
    assert.deepEqual(projection.filter(topic => compileTopicMatcher(query)(index.get(topic.id)!)).map(topic => topic.slug), matches(topic => stripHtml(topic.htmlContent)));
  }
});

test('the home search index is lazy, reused across clears, and belongs only to its topic list', () => {
  const original = toHomeCatalogTopic(getAllTopics()[0]);
  let bodyReads = 0;
  const getIndex = createHomeSearchIndex([original], () => { bodyReads += 1; return 'isolated body marker'; });
  assert.equal(bodyReads, 0);
  const first = getIndex();
  assert.equal(bodyReads, 1);
  assert.equal(compileTopicMatcher('body marker')(first.get(original.id)!), true);
  assert.equal(getIndex(), first);
  assert.equal(bodyReads, 1);

  const replacement = createHomeSearchIndex([original], () => 'another edition')();
  assert.notEqual(first, replacement);
  assert.equal(compileTopicMatcher('body marker')(replacement.get(original.id)!), false);
  assert.equal(compileTopicMatcher('another edition')(replacement.get(original.id)!), true);
});

test('the compiled local index preserves original raw and technical matches for the entire catalog', () => {
  const authored = getAllTopics();
  const topics = authored.map(toHomeCatalogTopic);
  const index = buildHomeSearchIndex(topics);
  // The earlier comparison normalized each field and each query separately.
  const legacyTechnical = (value: string) => normalizeArabic(value)
    .replace(/\b(?:[a-z]\.)+[a-z]\b\.?/g, acronym => acronym.replace(/\./g, ''))
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  for (const query of ['TOKEN_UNDECIDED', 'QA-07', 'E.R.D.', 'مشكلة تخمة المهارات', '«docs/SRS.MD»،',
    'use-case-diagram', 'لا يوجد شيء مطلقا', 'rollback', 'MCP', 'API', '  ', '--', 'أَسئلة']) {
    const raw = normalizeArabic(query);
    const tech = legacyTechnical(query);
    const expected = topics.filter(topic => !raw || [
      topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary, topic.tags.join(' '), stripHtml(authored.find(item => item.slug === topic.slug)!.htmlContent),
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

test('deferred full search refuses to claim complete results when a topic is missing', () => {
  const item = toHomeCatalogTopic(getAllTopics()[0]);
  assert.throws(() => buildHomeSearchIndex([{ ...item, slug: 'not-published' }]), /Missing authored search body/);
});
