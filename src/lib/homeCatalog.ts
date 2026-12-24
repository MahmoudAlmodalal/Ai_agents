import type { TopicItem } from '@/src/types/topic';
import { buildTopicSearchFields, stripHtml } from '@/src/utils/searchUtils';

export const HOME_TOPIC_SEARCH_ID = 'catalog-topic-search';

export type HomeCatalogTopic = Pick<TopicItem,
  'id' | 'number' | 'slug' | 'title' | 'subtitle' | 'category' | 'categoryName' |
  'stageTag' | 'summary' | 'outputs' | 'tags' | 'contentTypes' | 'diagramCount' | 'promptCount' |
  'codeSnippetCount' | 'checklistCount' | 'readingTimeMinutes' | 'checklist' |
  'publicationStatus'
> & { searchBody: string; localLabAnchor?: string };

/** Exact plain-text body for existing offline search and reading aloud, not lesson markup.
 * Checklist text is required to match the existing semantic identities in the
 * progress summary. The first topic’s goal alone is passed to the hero; other
 * goals are already available from the deferred preview/full lesson.
 */
export function toHomeCatalogTopic(topic: TopicItem): HomeCatalogTopic {
  const {
    id, number, slug, title, subtitle, category, categoryName, stageTag, summary, outputs,
    tags, contentTypes, diagramCount, promptCount, codeSnippetCount, checklistCount,
    readingTimeMinutes, checklist, publicationStatus,
  } = topic;
  return {
    id, number, slug, title, subtitle, category, categoryName, stageTag, summary, outputs,
    tags, contentTypes, diagramCount, promptCount, codeSnippetCount, checklistCount,
    readingTimeMinutes, checklist, publicationStatus, searchBody: stripHtml(topic.htmlContent),
  };
}


/** Allocate no normalized body index until the first textual query.
 * The mounted catalog's immutable authored topics keep that index across clears,
 * number lookups, and filter changes; a new topic list gets its own index.
 */
export function createHomeSearchIndex(topics: readonly HomeCatalogTopic[]) {
  let index: Map<string, ReturnType<typeof buildTopicSearchFields>> | undefined;
  return () => {
    if (!index) {
      index = new Map(topics.map(topic => [
        topic.id,
        buildTopicSearchFields([
          topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary,
          topic.tags.join(' '), topic.searchBody,
        ]),
      ]));
    }
    return index;
  };
}
