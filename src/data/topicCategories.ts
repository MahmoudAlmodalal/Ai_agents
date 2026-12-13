import type { TopicCategory, TopicItem } from '@/src/types/topic';

export interface CategoryMetadata {
  id: TopicCategory;
  label: string;
}

export const CATEGORY_METADATA: readonly CategoryMetadata[] = [
  { id: 'all', label: 'كافة الأقسام' },
  { id: 'foundations', label: 'المرحلة التأسيسية' },
  { id: 'architecture', label: 'المعمارية والنمذجة' },
  { id: 'database', label: 'قواعد البيانات والأداء' },
  { id: 'frontend', label: 'الواجهات والفرونت إند' },
  { id: 'qa', label: 'الجودة والتحقق' },
  { id: 'reference', label: 'المراجع والقاموس' },
] as const;

export function countTopicCategories(
  topics: readonly Pick<TopicItem, 'category'>[]
): Record<TopicCategory, number> {
  const counts: Record<TopicCategory, number> = {
    all: 0,
    foundations: 0,
    architecture: 0,
    database: 0,
    frontend: 0,
    qa: 0,
    reference: 0,
  };

  for (const topic of topics) {
    counts.all++;
    if (topic.category in counts) {
      counts[topic.category]++;
    }
  }

  return counts;
}
