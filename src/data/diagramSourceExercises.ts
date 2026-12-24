import type { TopicItem } from '@/src/types/topic';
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

export function includedDiagramSourceExercises(topics: readonly Pick<TopicItem, 'slug' | 'number' | 'htmlContent'>[]) {
  return DIAGRAM_SOURCE_EXERCISES.flatMap(exercise => {
    const topic = topics.find(item => item.slug === exercise.slug);
    return topic?.htmlContent.includes(`id="${exercise.anchor}"`) && exercise.files.length
      ? [{ ...exercise, number: topic.number, path: `course/topics/${exercise.slug}/lesson.html` }]
      : [];
  });
}
