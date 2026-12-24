import { getAllTopics } from '@/src/lib/topicRegistry';
import { createHomeSearchIndex, type HomeCatalogTopic } from '@/src/lib/homeCatalog';
import { stripHtml } from '@/src/utils/searchUtils';

/** Deferred with the existing authored preview catalog. No query leaves the device. */
export function buildHomeSearchIndex(topics: readonly HomeCatalogTopic[]) {
  const bodies = new Map(getAllTopics().map(topic => [topic.slug, topic.htmlContent]));
  return createHomeSearchIndex(topics, topic => {
    const body = bodies.get(topic.slug);
    // Never claim a complete search using only a partial or missing catalog.
    if (body === undefined) throw new Error('Missing authored search body: ' + topic.slug);
    return stripHtml(body);
  })();
}
