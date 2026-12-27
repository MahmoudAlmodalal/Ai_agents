import type { TopicItem } from '@/src/types/topic';
import { buildTopicSearchFields, normalizeTechnicalSearch, stripHtml } from '@/src/utils/searchUtils';
import { matchingProjectOutputPaths } from './projectOutputFiles';

export const HOME_TOPIC_SEARCH_ID = 'catalog-topic-search';

export type HomeCatalogTopic = Pick<TopicItem,
  'id' | 'number' | 'slug' | 'title' | 'subtitle' | 'category' | 'categoryName' |
  'stageTag' | 'summary' | 'outputs' | 'tags' | 'contentTypes' | 'diagramCount' | 'promptCount' |
  'codeSnippetCount' | 'checklistCount' | 'readingTimeMinutes' | 'checklist' |
  'publicationStatus'
> & { speechExcerpt: string; rubricWorksheetFilename?: string; rubricPrintFilename?: string; localLabAnchor?: string; diagramSourceAnchor?: string; labDownloadFilename?: string; diagramDownloadFiles?: readonly { filename: string; anchor: string }[]; supplementalExampleDownloadFiles?: readonly { filename: string; anchor: string }[] };

/** Only the existing speech excerpt, not every complete search body.
 * Full-text search is loaded on demand from the authored catalog.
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
    readingTimeMinutes, checklist, publicationStatus, speechExcerpt: stripHtml(topic.htmlContent).slice(0, 1500),
  };
}


/** Allocate no normalized body index until the first textual query.
 * The mounted catalog's immutable authored topics keep that index across clears,
 * number lookups, and filter changes; a new topic list gets its own index.
 */
export function createHomeSearchIndex(topics: readonly HomeCatalogTopic[], bodyFor: (topic: HomeCatalogTopic) => string) {
  let index: Map<string, ReturnType<typeof buildTopicSearchFields>> | undefined;
  return () => {
    if (!index) {
      index = new Map(topics.map(topic => [
        topic.id,
        buildTopicSearchFields([
          topic.title, topic.subtitle, topic.slug, topic.stageTag, topic.summary,
          topic.tags.join(' '), bodyFor(topic),
        ]),
      ]));
    }
    return index;
  };
}


/** All exact authored output matches available from the small initial catalog.
 * No body index is consulted, and ambiguous filenames are never collapsed. */
export function matchCatalogOutputShortcuts(name: string | null, topics: readonly HomeCatalogTopic[]) {
  if (!name) return [];
  return topics.flatMap(topic => {
    const outputs = matchingProjectOutputPaths(name, topic.outputs);
    return outputs.length ? [{ topic, outputs }] : [];
  });
}

/** A unique exact item from the initial public metadata, not a full-text search.
 * If more than one lesson can match, keep the choice unresolved.
 */
export function matchCatalogMetadataShortcut(input: string, topics: readonly HomeCatalogTopic[]) {
  const normalized = normalizeTechnicalSearch(input);
  if (!normalized) return null;
  const matches = topics.flatMap(topic => {
    const exact = normalizeTechnicalSearch(topic.title) === normalized || normalizeTechnicalSearch(topic.slug) === normalized;
    const outputs = matchingProjectOutputPaths(input, topic.outputs);
    return exact || outputs.length ? [{ topic, outputs }] : [];
  });
  return matches.length === 1 ? matches[0] : null;
}
