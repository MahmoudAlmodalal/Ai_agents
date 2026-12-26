// Full catalog metadata is consulted during rendering, not shipped to the
// home search client. Project only an exact authored lesson fragment.
import type { TopicItem } from '@/src/types/topic';
import { standaloneLabAvailability } from '@/src/data/standaloneLabAvailability';
import { buildLabSourcePack } from '@/src/data/buildLabSourcePacks';
import { includedLocalLabs } from '@/src/data/localLabs';
import { supplementalExampleSources } from '@/src/data/supplementalExampleSources';
import { authoredHeadingSections } from '@/src/lib/readerPlace';
import { diagramDownloadFiles } from '@/src/data/diagramDownloadLookup';
import { includedDiagramSourceExercises } from '@/src/data/diagramSourceExercises';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { rubricPrintFilename } from '@/src/lib/rubricPrintSheet';
import { rubricEvidenceWorksheet } from '@/src/lib/rubricEvidenceWorksheet';
import { toHomeCatalogTopic, type HomeCatalogTopic } from '@/src/lib/homeCatalog';

/** Project the actual downloadable names without source text or generated data URLs. */
export function labDownloadFilenames(topics: readonly TopicItem[]) {
  const files = standaloneLabAvailability(topics);
  return new Map<string, string>(includedLocalLabs(topics).flatMap(lab => {
    const topic = topics.find(item => item.slug === lab.slug)!;
    const file = files.get(lab.slug) ?? buildLabSourcePack(topic.slug, topic.htmlContent);
    return file?.anchor === lab.anchor ? [[lab.slug, file.filename] as const] : [];
  }));
}

// Project a filename only when the actual authored criteria can generate the worksheet.
export function rubricWorksheetFilename(topic: TopicItem) {
  return rubricEvidenceWorksheet(topic, getTopicLearningContent(topic.slug))?.filename;
}

// Only publish metadata when the exact source and reader heading both exist.
export function supplementalExampleDownloadFiles(topic: Pick<TopicItem, 'slug' | 'htmlContent'>) {
  const anchors = new Set(authoredHeadingSections(topic.htmlContent).map(([id]) => id));
  return supplementalExampleSources(topic.slug, topic.htmlContent)
    .filter(file => anchors.has(file.anchor))
    .map(({ filename, anchor }) => ({ filename, anchor }));
}

export function homeCatalogTopicsWithLabs(topics: readonly TopicItem[]): HomeCatalogTopic[] {
  const anchors = new Map<string, string>(includedLocalLabs(topics).map(lab => [lab.slug, lab.anchor]));
  const filenames = labDownloadFilenames(topics);
  const sourceAnchors = new Map<string, string>(includedDiagramSourceExercises(topics).map(exercise => [exercise.slug, exercise.anchor]));
  return topics.map(topic => {
    const projected = toHomeCatalogTopic(topic);
    const localLabAnchor = anchors.get(topic.slug);
    const diagramSourceAnchor = sourceAnchors.get(topic.slug);
    const labDownloadFilename = filenames.get(topic.slug);
    const diagramFiles = diagramDownloadFiles(topic);
    const supplementalFiles = supplementalExampleDownloadFiles(topic);
    const rubricFilename = rubricWorksheetFilename(topic);
    return { ...projected, ...(rubricFilename ? { rubricWorksheetFilename: rubricFilename, rubricPrintFilename: rubricPrintFilename(topic.slug) } : {}), ...(localLabAnchor ? { localLabAnchor } : {}), ...(labDownloadFilename ? { labDownloadFilename } : {}), ...(diagramSourceAnchor ? { diagramSourceAnchor } : {}), ...(diagramFiles.length ? { diagramDownloadFiles: diagramFiles } : {}), ...(supplementalFiles.length ? { supplementalExampleDownloadFiles: supplementalFiles } : {}) };
  });
}
