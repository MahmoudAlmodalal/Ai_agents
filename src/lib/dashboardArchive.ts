// Loaded in the background, separately from the dashboard's local record view.
import { REFERENCE_TEMPLATES } from '@/src/data/reference-templates';
import { getAllTopicLearningContent } from '@/src/lib/learningContent';
import { createCourseMaterialsExportArchive, createLearningExportArchive, type LearningExportSnapshot } from '@/src/lib/learningExport';
import type { PromptLibraryRecord } from '@/src/lib/promptLibrary';
import { getAllTopics } from '@/src/lib/topicRegistry';

export function createDashboardMaterialsArchive(generatedAt: string, prompts: PromptLibraryRecord[]) {
  return createCourseMaterialsExportArchive(generatedAt, getAllTopics(), getAllTopicLearningContent(), prompts, REFERENCE_TEMPLATES);
}

export function createDashboardLearningArchive(snapshot: LearningExportSnapshot, prompts: PromptLibraryRecord[]) {
  return createLearningExportArchive(snapshot, getAllTopics(), getAllTopicLearningContent(), prompts, REFERENCE_TEMPLATES);
}
