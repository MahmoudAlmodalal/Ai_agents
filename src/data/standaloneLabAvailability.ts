import type { TopicItem } from '@/src/types/topic';
import { standaloneBashLab } from './standaloneBashLabs';
import { standaloneComposeLab } from './standaloneComposeLab';
import { standaloneFrameworkLab } from './standaloneFrameworkLabs';
import { standaloneBrowserLab } from './standaloneBrowserLabs';
import { standaloneNodeLab } from './standaloneNodeLabs';
import { standalonePythonLab } from './standalonePythonLabs';

// Server-side projection: expose only the filename and exact anchor, never the
// full source or its data URL on index pages. Missing/ambiguous snippets fail closed.
export function standaloneLabAvailability(topics: readonly Pick<TopicItem, 'slug' | 'htmlContent'>[]) {
  return new Map(topics.flatMap(topic => {
    const file = standaloneBrowserLab(topic.slug, topic.htmlContent)
      ?? standalonePythonLab(topic.slug, topic.htmlContent)
      ?? standaloneNodeLab(topic.slug, topic.htmlContent)
      ?? standaloneBashLab(topic.slug, topic.htmlContent)
      ?? standaloneFrameworkLab(topic.slug, topic.htmlContent)
      ?? standaloneComposeLab(topic.slug, topic.htmlContent);
    return file ? [[topic.slug, { filename: file.filename, anchor: file.anchor }] as const] : [];
  }));
}
