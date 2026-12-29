import type { ObjectiveQuiz, PracticalAssessment, RubricCriterion, RubricLevel } from '@/src/types/learning';
import type { ReaderSection } from '@/src/lib/readerPlace';
import type { TopicItem } from '@/src/types/topic';

export type DashboardTopic = Pick<TopicItem, 'slug' | 'title' | 'number' | 'checklist'> & {
  readingPlace?: { version: number; sections: ReaderSection[] };
  rubricWorksheetFilename?: string;
  quiz?: Pick<ObjectiveQuiz, 'id' | 'version' | 'title'> & {
    scoringPolicy: Pick<ObjectiveQuiz['scoringPolicy'], 'id' | 'version'>;
    questions: Pick<ObjectiveQuiz['questions'][number], 'id' | 'version'>[];
  };
  assessment?: Pick<PracticalAssessment, 'id' | 'version' | 'title'> & {
    criteria: Pick<RubricCriterion, 'id' | 'version' | 'name'>[];
    scale: Pick<PracticalAssessment['scale'], 'id' | 'version'> & {
      levels: Pick<RubricLevel, 'id' | 'label'>[];
    };
  };
};
