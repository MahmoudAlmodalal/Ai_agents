import test from 'node:test';
import assert from 'node:assert/strict';
import { IDEA_TO_DOCUMENTED_PLAN_SESSION } from './idea-to-documented-plan.ts';
import { getAllProposedGroups } from '@/src/lib/educationalRoadmap.ts';
import { getTopicBySlug } from '@/src/lib/topicRegistry.ts';
import { getPromptLibraryRecord } from '@/src/lib/promptLibrary.ts';

const session = IDEA_TO_DOCUMENTED_PLAN_SESSION;

test('idea session is a companion page, not a 59th roadmap topic', () => {
  const roadmapSlugs = getAllProposedGroups().flatMap((group) => group.topicSlugs);
  assert.equal(roadmapSlugs.length, 58);
  assert.equal(roadmapSlugs.includes(session.slug), false);
  assert.equal(session.route, '/learn/idea-to-documented-plan');
  assert.equal(session.previousTopicSlug, 'project-idea-mvp');
  assert.equal(session.nextTopicSlug, 'ui-ux-roles-navigation');
});

test('every related topic slug resolves to an existing topic', () => {
  const slugs = session.relatedGroups.flatMap((group) => group.topicSlugs);
  assert.equal(slugs.length, 17);
  for (const slug of slugs) {
    assert.ok(getTopicBySlug(slug), `missing related topic: ${slug}`);
  }
});

test('every prompt library reference resolves', () => {
  const referenced = session.prompts.filter((prompt) => prompt.librarySlug);
  assert.ok(referenced.length > 0);
  for (const prompt of referenced) {
    assert.ok(
      getPromptLibraryRecord(prompt.librarySlug as string),
      `missing library prompt: ${prompt.librarySlug}`
    );
  }
});

test('prompt metadata is unique and every prompt has a usable target', () => {
  const ids = session.prompts.map((prompt) => prompt.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const prompt of session.prompts) {
    assert.ok(prompt.librarySlug || prompt.inline, `prompt ${prompt.id} has no target`);
    if (prompt.inline) {
      assert.ok(session.htmlContent.includes(`id="${prompt.id}"`), `missing inline anchor: ${prompt.id}`);
    }
  }
});

test('table of contents anchors exist in the authored HTML', () => {
  assert.ok(session.tableOfContents.length >= 10);
  for (const item of session.tableOfContents) {
    assert.ok(session.htmlContent.includes(`id="${item.id}"`), `missing section anchor: ${item.id}`);
  }
});

test('checklist metadata and rendered checklist stay in sync', () => {
  const renderedItems = session.htmlContent.match(/class="checklist-item"/g) ?? [];
  assert.equal(renderedItems.length, session.checklist.length);
  assert.ok(session.htmlContent.includes('class="checklist-card"'));
});

test('session keeps documentation-first and honesty boundaries explicit', () => {
  // Documentation before design, MVP scope, no mastery or fake guarantees.
  assert.match(session.htmlContent, /الوثيقة أولًا/);
  assert.match(session.htmlContent, /خارج النطاق/);
  assert.match(session.htmlContent, /لم يُنجز/);
  assert.doesNotMatch(session.htmlContent, /إتقان/);
  assert.doesNotMatch(session.htmlContent, /مضمون/);
});

test('every pre block carries the code-content class for readable contrast', () => {
  // The dark code-container background only pairs with the code-content
  // text color; a bare pre inherits body text and becomes unreadable.
  const barePre = session.htmlContent.match(/<pre(?![^>]*code-content)[^>]*>/g) ?? [];
  assert.deepEqual(barePre, []);
});
