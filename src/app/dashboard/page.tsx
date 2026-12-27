import { coursePageMetadata } from '@/src/app/metadata';
import { TodayAction } from '@/src/components/TodayAction';
import { studyCatalog } from '@/src/lib/studyCatalog';
import { reviewCatalog } from '@/src/lib/reviewCatalog';
import { DashboardExperience } from '@/src/components/DashboardExperience';
import type { DashboardTopic } from '@/src/lib/dashboardCatalog';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { PROMPT_LIBRARY } from '@/src/lib/promptLibrary';
import { dashboardPromptRevision } from '@/src/lib/dashboardPromptPayload';
import { readerPlacesForTopic } from '@/src/lib/readerPlace';
import { getAllTopics } from '@/src/lib/topicRegistry';

export const metadata = coursePageMetadata(
  'لوحة تعلّمي',
  'راجع نشاطك وتقييماتك الذاتية في هذا المتصفح. رابط اللوحة لا ينقل سجلاتك المحلية إلى من يفتحه.',
);

export default function DashboardPage() {
  // Only version and display fields needed to interpret local records.
  const topics: DashboardTopic[] = getAllTopics().map(topic => {
    const { slug, title, number, checklist } = topic;
    const content = getTopicLearningContent(slug);
    if (!content) return { slug, title, number, checklist };
    const { quiz, practicalAssessment: assessment } = content;
    return {
      slug, title, number, checklist,
      readingPlace: { version: content.contentVersion, sections: readerPlacesForTopic(topic, true) },
      quiz: {
        id: quiz.id, version: quiz.version, title: quiz.title,
        scoringPolicy: { id: quiz.scoringPolicy.id, version: quiz.scoringPolicy.version },
        questions: quiz.questions.map(({ id, version }) => ({ id, version })),
      },
      assessment: {
        id: assessment.id, version: assessment.version, title: assessment.title,
        criteria: assessment.criteria.map(({ id, version, name }) => ({ id, version, name })),
        scale: {
          id: assessment.scale.id, version: assessment.scale.version,
          levels: assessment.scale.levels.map(({ id, label }) => ({ id, label })),
        },
      },
    };
  });
  const versions = Object.fromEntries(reviewCatalog().map(q => [q.key, q.version]));
  return <DashboardExperience topics={topics} today={<TodayAction lessons={studyCatalog()} versions={versions} />} promptRevision={dashboardPromptRevision(JSON.stringify(PROMPT_LIBRARY))} />;
}
