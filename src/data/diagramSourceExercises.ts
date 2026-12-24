import type { TopicItem } from '@/src/types/topic';
import { diagramDownloadFiles } from './diagramDownloadLookup';
import { MERMAID_MEANING_TOPIC, MERMAID_MEANING_EXAMPLES, mermaidMeaningArchivePath, mermaidMeaningDataUrl } from './mermaidMeaningExamples';
import { PLANTUML_TRAINING_SOURCES, plantUmlSourceArchivePath, plantUmlSourceDataUrl } from './plantumlTrainingSources';

// These two lessons have downloadable diagram sources rather than standalone
// programming labs. Do not count them in LOCAL_LABS or imply a renderer ships.
export const DIAGRAM_SOURCE_EXERCISES = [
  {
    slug: MERMAID_MEANING_TOPIC,
    anchor: 'mermaid-meaning-review-example',
    name: 'Mermaid: الصياغة مقابل معنى القرار',
    runtime: 'Mermaid · .mmd',
    evidence: 'قارن مصدرًا مكسور الصياغة بمصدر صحيح الصياغة خاطئ القرار، ثم بالمسارين المتوقعين.',
    limit: 'المصادر مقروءة كنص؛ التصيير يحتاج أداة Mermaid متوافقة. نجاح التصيير لا يثبت تنفيذ الحجز.',
    files: MERMAID_MEANING_EXAMPLES.map(example => ({
      filename: example.filename, path: mermaidMeaningArchivePath(example), dataUrl: mermaidMeaningDataUrl(example),
    })),
  },
  {
    slug: 'plantuml',
    anchor: 'plantuml-role-review-example',
    name: 'PlantUML: السهم مقابل الدور والصلاحية',
    runtime: 'PlantUML · .puml',
    evidence: 'راجع سهم الطالب وسهم المسؤول وعلاقة include، ثم قارن تغيير الدور مع مصدر المتطلبات.',
    limit: 'المصدر مقروء كنص؛ التصيير يحتاج أداة PlantUML متوافقة. الرسم لا يثبت صلاحية الخادم.',
    files: PLANTUML_TRAINING_SOURCES.filter(example => example.topicSlug === 'plantuml').map(example => ({
      filename: example.filename, path: plantUmlSourceArchivePath(example), dataUrl: plantUmlSourceDataUrl(example),
    })),
  },
] as const;

type DirectoryTopic = Pick<TopicItem, 'slug' | 'number' | 'htmlContent'>;
type DirectoryCard = {
  slug: string;
  anchor: string;
  name: string;
  runtime: string;
  evidence: string;
  limit: string;
  files: readonly { filename: string; path: string; dataUrl: string }[];
};

function includedSourceCards(topics: readonly DirectoryTopic[], cards: readonly DirectoryCard[]) {
  return cards.flatMap(card => {
    const topic = topics.find(item => item.slug === card.slug);
    if (!topic || topic.htmlContent.split(`id="${card.anchor}"`).length !== 2) return [];
    const exactNames = new Set(diagramDownloadFiles(topic).map(file => file.filename));
    const files = card.files.filter(file => exactNames.has(file.filename));
    return files.length ? [{ ...card, files, number: topic.number, path: `course/topics/${card.slug}/lesson.html` }] : [];
  });
}

export function includedDiagramSourceExercises(topics: readonly DirectoryTopic[]) {
  return includedSourceCards(topics, DIAGRAM_SOURCE_EXERCISES);
}

// Topic 11 already has a programming lab. Its text source is useful in the
// diagram directory, but must not be counted as a third diagram-only topic.
const RELATED_DIAGRAM_SOURCES = [{
  slug: 'use-case-diagram',
  anchor: 'borrowhub-use-case-source',
  name: 'Use Case: مصدر مخطط BorrowHub',
  runtime: 'PlantUML · .puml',
  evidence: 'راجع حدود النظام وأدوار الطالب والمسؤول والمراقبة، وعلاقتي include وextend في المصدر التدريبي.',
  limit: 'مصدر نصي، وليس مختبر Python أو إثبات صلاحيات النظام أو تنفيذ قواعد الإعارة.',
  files: PLANTUML_TRAINING_SOURCES.filter(example => example.topicSlug === 'use-case-diagram').map(example => ({
    filename: example.filename, path: plantUmlSourceArchivePath(example), dataUrl: plantUmlSourceDataUrl(example),
  })),
}] as const;

export function includedRelatedDiagramSources(topics: readonly DirectoryTopic[]) {
  return includedSourceCards(topics, RELATED_DIAGRAM_SOURCES);
}
