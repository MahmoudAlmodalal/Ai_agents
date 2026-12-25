import { coursePageMetadata } from '@/src/app/metadata';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { rubricEvidenceWorksheet } from '@/src/lib/rubricEvidenceWorksheet';
import { readerPlacesForTopic } from '@/src/lib/readerPlace';
import { SavedTopicsExperience, type CurrentReaderPlaces } from './SavedTopicsExperience';
import { productionLectureIndex } from '@/src/data/productionTrack';

export const metadata = coursePageMetadata(
  'المحتوى المحفوظ بدون إنترنت',
  'افتح نسخ الدروس المحفوظة في ملف هذا المتصفح. مشاركة رابط الصفحة لا تنقل النسخ إلى جهاز أو متصفح آخر.',
);

export default function SavedTopicsPage() {
  // The browser gets current titles, versions and safe destination labels.
  // Older saved lessons still take their headings from their verified bundle.
  const currentPlaces: CurrentReaderPlaces = {};
  for (const topic of getAllTopics()) {
    const content = getTopicLearningContent(topic.slug);
    if (!content) continue;
    const worksheet = rubricEvidenceWorksheet(topic, content);
    currentPlaces[topic.slug] = {
      title: topic.title,
      number: topic.number,
      version: content.contentVersion,
      ...(worksheet ? { rubricWorksheetFilename: worksheet.filename } : {}),
      sections: readerPlacesForTopic(topic, true),
    };
  }

  return <SavedTopicsExperience currentPlaces={currentPlaces} productionLectures={productionLectureIndex()} />;
}
