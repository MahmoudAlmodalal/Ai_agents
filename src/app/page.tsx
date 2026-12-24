import HomeCatalog from './HomeCatalog';
import { getAllTopics, HISTORICAL_TOPICS } from '@/src/lib/topicRegistry';
import { homeCatalogTopicsWithLabs } from '@/src/lib/homeCatalogServer';
import { getAllProposedGroups } from '@/src/lib/educationalRoadmap';
import { productionLessonPath, PRODUCTION_LESSONS } from '@/src/data/productionTrack';

export default function HomePage() {
  const topics = getAllTopics();
  return <HomeCatalog topics={homeCatalogTopicsWithLabs(topics)} firstTopicGoal={topics[0].goal}
    historicalTopics={HISTORICAL_TOPICS}
    productionLectures={PRODUCTION_LESSONS.map(lesson => ({ number: String(lesson.number), title: lesson.title, href: productionLessonPath(lesson.number) }))}
    proposedGroupCount={getAllProposedGroups().length} />;
}
