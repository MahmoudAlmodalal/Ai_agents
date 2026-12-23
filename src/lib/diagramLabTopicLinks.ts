import { getTopicBySlug } from '@/src/lib/topicRegistry';
import { getAllDiagramLabItems, type DiagramLabItem, type DiagramTopicLink, type DiagramTopicLinks } from '@/src/data/diagram-lab';

/**
 * Resolves the published topic for a diagram item from the topic registry.
 * Validates publication status and provides honest fallback if absent.
 */
export function resolveDiagramTopicLink(item: DiagramLabItem): DiagramTopicLink {
  const topic = getTopicBySlug(item.topicSlug);
  if (!topic) {
    return {
      isAvailable: false,
      title: item.stageName,
      slug: item.topicSlug,
      sequencePosition: item.expectedSequencePosition,
      url: '#',
      statusText: 'الموضوع قيد الإعداد في المسار (مغلق مؤقتاً)',
    };
  }

  return {
    isAvailable: true,
    title: topic.title,
    slug: topic.slug,
    sequencePosition: topic.sequencePosition ?? item.expectedSequencePosition,
    url: `/learn/${topic.slug}`,
    statusText: topic.publicationStatus === 'unified-complete' ? 'مسار موحد مكتمل ✓' : 'بانتظار استكمال التوحيد',
  };
}

/** Resolve on the server; send only the eight public link records to the client. */
export function getDiagramTopicLinks(): DiagramTopicLinks {
  return Object.fromEntries(getAllDiagramLabItems().map(item => [item.id, resolveDiagramTopicLink(item)]));
}
