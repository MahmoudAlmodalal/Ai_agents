// Full catalog metadata is consulted during rendering, not shipped to the
// home search client. Project only an exact authored lesson fragment.
import type { TopicItem } from '@/src/types/topic';
import { includedLocalLabs } from '@/src/data/localLabs';
import { toHomeCatalogTopic, type HomeCatalogTopic } from '@/src/lib/homeCatalog';

export function homeCatalogTopicsWithLabs(topics: readonly TopicItem[]): HomeCatalogTopic[] {
  const anchors = new Map<string, string>(includedLocalLabs(topics).map(lab => [lab.slug, lab.anchor]));
  return topics.map(topic => {
    const projected = toHomeCatalogTopic(topic);
    const localLabAnchor = anchors.get(topic.slug);
    return localLabAnchor ? { ...projected, localLabAnchor } : projected;
  });
}
