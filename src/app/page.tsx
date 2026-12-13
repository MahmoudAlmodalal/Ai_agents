import HomeCatalog from './HomeCatalog';
import { getAllTopics, HISTORICAL_TOPICS } from '@/src/lib/topicRegistry';
import { toHomeCatalogTopic } from '@/src/lib/homeCatalog';
import { getAllProposedGroups } from '@/src/lib/educationalRoadmap';
import { productionLessonPath, PRODUCTION_LESSONS } from '@/src/data/productionTrack';

export default function HomePage() {
  return <HomeCatalog topics={getAllTopics().map(toHomeCatalogTopic)}
    historicalTopics={HISTORICAL_TOPICS}
    productionLectures={PRODUCTION_LESSONS.map(lesson => ({ number: String(lesson.number), title: lesson.title, href: productionLessonPath(lesson.number) }))}
    proposedGroupCount={getAllProposedGroups().length} />;
}
