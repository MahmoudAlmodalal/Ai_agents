import { IDEA_TO_DOCUMENTED_PLAN_SESSION } from '@/src/data/sessions/idea-to-documented-plan';
import { STITCH_TO_FRONTEND_SESSION } from '@/src/data/sessions/stitch-to-frontend';
import { BACKEND_TO_PRODUCTION_SESSION } from '@/src/data/sessions/backend-to-production';
import type { LearningSession } from '@/src/types/session';

/** Guided sessions compose existing topics; they are not part of the
 * 58-topic sequence and must not be added to roadmap groups. */
export const LEARNING_SESSIONS: readonly LearningSession[] = [
  IDEA_TO_DOCUMENTED_PLAN_SESSION,
  STITCH_TO_FRONTEND_SESSION,
  BACKEND_TO_PRODUCTION_SESSION,
];

export function getLearningSession(slug: string): LearningSession | undefined {
  return LEARNING_SESSIONS.find((session) => session.slug === slug);
}

export function getSessionForTopic(topicSlug: string): LearningSession | undefined {
  return LEARNING_SESSIONS.find((session) =>
    session.relatedGroups.some((group) => group.topicSlugs.includes(topicSlug))
  );
}

/** Sessions whose prompt table references a library prompt, for the
 *  prompt page's "used in these sessions" section. */
export function getSessionsForLibraryPrompt(librarySlug: string) {
  return LEARNING_SESSIONS.flatMap((session) =>
    session.prompts
      .filter((prompt) => prompt.librarySlug === librarySlug)
      .map((prompt) => ({ session, prompt }))
  );
}
