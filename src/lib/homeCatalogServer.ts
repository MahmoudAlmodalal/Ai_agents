// Full catalog metadata is consulted during rendering, not shipped to the
// home search client. Project only an exact authored lesson fragment.
import type { TopicItem } from '@/src/types/topic';
import { includedLocalLabs } from '@/src/data/localLabs';
import { includedDiagramSourceExercises } from '@/src/data/diagramSourceExercises';
import { toHomeCatalogTopic, type HomeCatalogTopic } from '@/src/lib/homeCatalog';

export function homeCatalogTopicsWithLabs(topics: readonly TopicItem[]): HomeCatalogTopic[] {
  const anchors = new Map<string, string>(includedLocalLabs(topics).map(lab => [lab.slug, lab.anchor]));
  const sourceAnchors = new Map<string, string>(includedDiagramSourceExercises(topics).map(exercise => [exercise.slug, exercise.anchor]));
  return topics.map(topic => {
    const projected = toHomeCatalogTopic(topic);
    const localLabAnchor = anchors.get(topic.slug);
    const diagramSourceAnchor = sourceAnchors.get(topic.slug);
    return { ...projected, ...(localLabAnchor ? { localLabAnchor } : {}), ...(diagramSourceAnchor ? { diagramSourceAnchor } : {}) };
  });
}
