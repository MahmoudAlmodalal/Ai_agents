import { STITCH_TO_FRONTEND_SESSION } from '@/src/data/sessions/stitch-to-frontend';
import type { LearningSession } from '@/src/types/session';
import { PRACTICE_INDEX, practicePath } from '@/src/data/sessions/practiceIndex';
import type { TopicItem } from '@/src/types/topic';

/** Guided sessions compose existing topics; they are not part of the
 * 58-topic sequence and must not be added to roadmap groups. */
export const LEARNING_SESSIONS: readonly LearningSession[] = [STITCH_TO_FRONTEND_SESSION];

export function getLearningSession(slug: string): LearningSession | undefined {
  return LEARNING_SESSIONS.find((session) => session.slug === slug);
}

export function getSessionForTopic(topicSlug: string): LearningSession | undefined {
  return LEARNING_SESSIONS.find((session) =>
    session.relatedGroups.some((group) => group.topicSlugs.includes(topicSlug))
  );
}

// Guided practices sit between two topics without changing canonical numbering.
export function getPracticeSession(slug: string, topics: readonly TopicItem[]) {
  const item = PRACTICE_INDEX.find(entry => entry.slug === slug);
  if (!item) return undefined;
  const previous = topics.find(topic => Number(topic.number) === item.after);
  const next = topics.find(topic => Number(topic.number) === item.after + 1);
  if (!next || (item.after && !previous)) throw new Error('Missing practice neighbor: ' + slug);
  return { ...item, route: practicePath(item), previous, next };
}
