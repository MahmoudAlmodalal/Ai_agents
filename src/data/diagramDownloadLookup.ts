import type { TopicItem } from '@/src/types/topic';
import { MERMAID_MEANING_TOPIC, MERMAID_MEANING_EXAMPLES, mermaidMeaningDataUrl } from './mermaidMeaningExamples';
import { PLANTUML_TRAINING_SOURCES, plantUmlSourceDataUrl } from './plantumlTrainingSources';

export type DiagramDownloadFile = { filename: string; anchor: string };

export function diagramDownloadFiles(topic: Pick<TopicItem, 'slug' | 'htmlContent'>): DiagramDownloadFile[] {
  const candidates = [
    ...MERMAID_MEANING_EXAMPLES.map(example => ({
      slug: MERMAID_MEANING_TOPIC, filename: example.filename, anchor: 'mermaid-meaning-review-example', dataUrl: mermaidMeaningDataUrl(example),
    })),
    ...PLANTUML_TRAINING_SOURCES.map(example => ({
      slug: example.topicSlug, filename: example.filename,
      anchor: example.topicSlug === 'plantuml' ? 'plantuml-intro-source' : 'borrowhub-use-case-source',
      dataUrl: plantUmlSourceDataUrl(example),
    })),
  ];
  return candidates.flatMap(file => {
    if (file.slug !== topic.slug) return [];
    const id = `id="${file.anchor}"`;
    const link = `href="${file.dataUrl}" download="${file.filename}"`;
    if (topic.htmlContent.split(id).length !== 2 || topic.htmlContent.split(link).length !== 2) return [];
    return [{ filename: file.filename, anchor: file.anchor }];
  });
}
