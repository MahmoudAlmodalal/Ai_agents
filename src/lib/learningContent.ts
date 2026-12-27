import { LESSON_CHECKPOINTS } from '@/src/data/learning/checkpoints';
import { resolveCanonicalSlug } from '@/src/lib/topicIdentity';
import { LEARNING_CONTENT_GROUP_A } from '@/src/data/learning/group-a';
import { LEARNING_CONTENT_GROUP_B } from '@/src/data/learning/group-b';
import type { TopicLearningContent } from '@/src/types/learning';

/** Combined catalog is keyed only by canonical Topic.slug values. */
const groups = {
  ...LEARNING_CONTENT_GROUP_A,
  ...LEARNING_CONTENT_GROUP_B,
};

// The checkpoint edition adds one revision to every lesson without resetting
// independent quiz/policy versions or mutating the source group records.
export const TOPIC_LEARNING_CONTENT: Record<string, TopicLearningContent> = Object.fromEntries(
  Object.entries(groups).map(([slug, lesson]) => [slug, {
    ...lesson,
    checkpoint: LESSON_CHECKPOINTS[slug],
    contentVersion: lesson.contentVersion + 1,
  }]),
);

export function getTopicLearningContent(slugOrId: string): TopicLearningContent | undefined {
  const slug = resolveCanonicalSlug(slugOrId);
  return TOPIC_LEARNING_CONTENT[slug];
}

export function getAllTopicLearningContent(): TopicLearningContent[] {
  return Object.values(TOPIC_LEARNING_CONTENT);
}
