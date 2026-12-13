import { TOPICS, UNIFIED_TOPICS } from '@/src/lib/topicRegistry.ts';
import type { TopicItem } from '@/src/types/topic';
import { countTopicCategories } from './topicCategories';

export { CATEGORY_METADATA, type CategoryMetadata } from './topicCategories';
export { TOPICS, UNIFIED_TOPICS };

export function deriveCategoryCounts(topics: TopicItem[] = TOPICS, predicate?: (topic: TopicItem) => boolean) {
  return countTopicCategories(predicate ? topics.filter(predicate) : topics);
}
