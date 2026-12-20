import type { Metadata } from 'next';
import { DashboardExperience } from '@/src/components/DashboardExperience';
import type { DashboardTopic } from '@/src/lib/dashboardCatalog';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { PROMPT_LIBRARY } from '@/src/lib/promptLibrary';
import { readerPlacesForTopic } from '@/src/lib/readerPlace';
import { getAllTopics } from '@/src/lib/topicRegistry';

export const metadata: Metadata = {
  title: 'لوحة تعلّمي',
  description: 'راجع زياراتك ونتائجك وتقييماتك الذاتية المحفوظة محليًا على هذا الجهاز.',
};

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
  return <DashboardExperience topics={topics} prompts={PROMPT_LIBRARY} />;
}
