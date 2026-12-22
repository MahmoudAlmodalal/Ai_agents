import type { TopicItem } from '@/src/types/topic';
import { stripHtml } from '@/src/utils/searchUtils';

export const HOME_TOPIC_SEARCH_ID = 'catalog-topic-search';

export type HomeCatalogTopic = Pick<TopicItem,
  'id' | 'number' | 'slug' | 'title' | 'subtitle' | 'category' | 'categoryName' |
  'stageTag' | 'summary' | 'goal' | 'outputs' | 'tags' | 'contentTypes' | 'diagramCount' | 'promptCount' |
  'codeSnippetCount' | 'checklistCount' | 'readingTimeMinutes' | 'checklist' |
  'publicationStatus'
> & { searchBody: string };

/** Exact plain-text body for existing offline search and reading aloud, not lesson markup. */
export function toHomeCatalogTopic(topic: TopicItem): HomeCatalogTopic {
  const {
    id, number, slug, title, subtitle, category, categoryName, stageTag, summary, goal, outputs,
    tags, contentTypes, diagramCount, promptCount, codeSnippetCount, checklistCount,
    readingTimeMinutes, checklist, publicationStatus,
  } = topic;
  return {
    id, number, slug, title, subtitle, category, categoryName, stageTag, summary, goal, outputs,
    tags, contentTypes, diagramCount, promptCount, codeSnippetCount, checklistCount,
    readingTimeMinutes, checklist, publicationStatus, searchBody: stripHtml(topic.htmlContent),
  };
}
