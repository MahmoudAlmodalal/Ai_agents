/* =========================================================================
 * Metadata-only topic lookups (TopicSummary = TopicItem minus htmlContent).
 * Use these in client catalog bundles; the full registry keeps lesson bodies.
 * ========================================================================= */

import { TOPIC_METADATA } from '@/src/data/topicMetadata.generated.ts';
import { resolveCanonicalSlug } from './topicAliases.ts';
import type { TopicSummary } from '@/src/types/topic.ts';

export function getAllTopicSummaries(): TopicSummary[] {
  return TOPIC_METADATA;
}

/**
 * Returns a topic summary by canonical slug, legacy id (topic-NN), or alias.
 * Same resolution rules as getTopicBySlug, without the lesson body.
 */
export function getTopicSummaryBySlug(slugOrId: string): TopicSummary | undefined {
  if (!slugOrId) return undefined;
  const canonical = resolveCanonicalSlug(slugOrId);
  return TOPIC_METADATA.find((t) => t.slug === canonical || t.id === slugOrId || t.slug === slugOrId);
}
