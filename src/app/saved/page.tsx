import { coursePageMetadata } from '@/src/app/metadata';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { rubricPrintFilename } from '@/src/lib/rubricPrintSheet';
import { rubricEvidenceWorksheet } from '@/src/lib/rubricEvidenceWorksheet';
import { readerPlacesForTopic } from '@/src/lib/readerPlace';
import { SavedTopicsExperience, type CurrentReaderPlaces } from './SavedTopicsExperience';
import { productionLectureIndex } from '@/src/data/productionTrack';
import { onlineTrainingFiles } from '@/src/lib/onlineTrainingFiles';
import { supplementalExampleDownloadFiles } from '@/src/lib/homeCatalogServer';
import { supplementalExampleSourcePath } from '@/src/data/supplementalExampleSources';
import type { SavedCatalogTrainingFile } from '@/src/lib/savedTrainingFiles';

export const metadata = coursePageMetadata(
  'المحتوى المحفوظ بدون إنترنت',
  'افتح نسخ الدروس المحفوظة في ملف هذا المتصفح. مشاركة رابط الصفحة لا تنقل النسخ إلى جهاز أو متصفح آخر.',
);

export default function SavedTopicsPage() {
  // The browser gets current titles, versions and safe destination labels.
  // Older saved lessons still take their headings from their verified bundle.
  const currentPlaces: CurrentReaderPlaces = {};
  const topics=getAllTopics();
  for (const topic of topics) {
    const content = getTopicLearningContent(topic.slug);
    if (!content) continue;
    const worksheet = rubricEvidenceWorksheet(topic, content);
    currentPlaces[topic.slug] = {
      title: topic.title,
      number: topic.number,
      version: content.contentVersion,
      ...(worksheet ? { rubricWorksheetFilename: worksheet.filename, rubricPrintFilename: rubricPrintFilename(topic.slug) } : {}),
      sections: readerPlacesForTopic(topic, true),
    };
  }

  const catalogTrainingFiles:SavedCatalogTrainingFile[]=onlineTrainingFiles(topics).flatMap(file=>{
    if(file.kind!=='core-files'&&file.kind!=='core-packs'&&file.kind!=='diagram-files')return [];
    const topicSlug=file.href.match(/^\/learn\/([a-z0-9-]+)#/)?.[1];
    return topicSlug&&Object.hasOwn(currentPlaces,topicSlug)?[{filename:file.filename,path:file.path,href:file.href,kind:file.kind,topicSlug}]:[];
  });
  // Separate suggestions for reviewed extra examples; not part of the 77
  // regular training directory. This metadata never makes cached files exist.
  for (const topic of topics) {
    if (!Object.hasOwn(currentPlaces,topic.slug)) continue;
    for (const file of supplementalExampleDownloadFiles(topic)) {
      catalogTrainingFiles.push({
        filename: file.filename,
        path: supplementalExampleSourcePath({slug: topic.slug, filename: file.filename}),
        href: '/learn/' + topic.slug + '#' + file.anchor,
        topicSlug: topic.slug,
        kind: 'supplemental-examples',
      });
    }
  }
  return <SavedTopicsExperience currentPlaces={currentPlaces} productionLectures={productionLectureIndex()} catalogTrainingFiles={catalogTrainingFiles} />;
}
