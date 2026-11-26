import test from 'node:test';
import assert from 'node:assert/strict';
import { getAllTopics } from './topicRegistry';
import { LEARNING_SESSIONS, getLearningSession, getSessionForTopic, getSessionsForLibraryPrompt } from './learningSessions';

test('every canonical topic belongs to exactly one guided session', () => {
  const topics = getAllTopics();
  assert.equal(topics.length, 58);
  for (const topic of topics) {
    const matches = LEARNING_SESSIONS.filter((session) =>
      session.relatedGroups.some((group) => group.topicSlugs.includes(topic.slug))
    );
    assert.equal(matches.length, 1, `topic ${topic.slug} should be in exactly one session`);
  }
});

test('getSessionForTopic resolves representative topics to their sessions', () => {
  assert.equal(getSessionForTopic('project-idea-mvp')?.slug, 'idea-to-documented-plan');
  assert.equal(getSessionForTopic('ui-ux-roles-navigation')?.slug, 'stitch-to-frontend');
  assert.equal(getSessionForTopic('backend-architecture-api-contracts')?.slug, 'backend-to-production');
  assert.equal(getSessionForTopic('not-a-topic'), undefined);
});

test('every session slug resolves through getLearningSession', () => {
  for (const session of LEARNING_SESSIONS) {
    assert.equal(getLearningSession(session.slug)?.slug, session.slug);
  }
});

test('getSessionsForLibraryPrompt finds sessions referencing a library prompt', () => {
  const matches = getSessionsForLibraryPrompt('prompt-12-erd-dbml-mermaid');
  assert.deepEqual(
    matches.map((match) => match.session.slug).sort(),
    ['backend-to-production', 'idea-to-documented-plan']
  );
  assert.equal(getSessionsForLibraryPrompt('not-a-prompt').length, 0);
});
