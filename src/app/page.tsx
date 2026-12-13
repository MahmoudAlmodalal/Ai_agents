import HomeCatalog from './HomeCatalog';
import { getAllTopics, HISTORICAL_TOPICS } from '@/src/lib/topicRegistry';
import { toHomeCatalogTopic } from '@/src/lib/homeCatalog';
import { getAllProposedGroups } from '@/src/lib/educationalRoadmap';

export default function HomePage() {
  return <HomeCatalog topics={getAllTopics().map(toHomeCatalogTopic)}
    proposedGroupCount={getAllProposedGroups().length} historicalTopics={HISTORICAL_TOPICS} />;
}
