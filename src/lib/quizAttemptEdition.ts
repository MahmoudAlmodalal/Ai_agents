import type { ObjectiveQuiz, QuizAttemptRecord } from '@/src/types/learning';

type QuizEdition = Pick<ObjectiveQuiz, 'id' | 'version'> & {
  scoringPolicy: Pick<ObjectiveQuiz['scoringPolicy'], 'id' | 'version'>;
  questions: readonly Pick<ObjectiveQuiz['questions'][number], 'id' | 'version'>[];
};

export function compareQuizAttemptEdition(attempt: QuizAttemptRecord, current?: QuizEdition) {
  if (!current) return 'unavailable' as const;
  if (attempt.quizId !== current.id) return 'different-quiz' as const;
  if (attempt.quizVersion < current.version) return 'older' as const;
  if (attempt.quizVersion > current.version) return 'newer' as const;

  const questionVersions = new Map(current.questions.map(({ id, version }) => [id, version]));
  if (attempt.policyId !== current.scoringPolicy.id
      || attempt.policyVersion !== current.scoringPolicy.version
      || attempt.answers.length !== current.questions.length
      || new Set(attempt.answers.map(answer => answer.questionId)).size !== current.questions.length
      || !attempt.answers.every(answer => questionVersions.get(answer.questionId) === answer.questionVersion)) {
    return 'different-configuration' as const;
  }
  return 'current' as const;
}

export const QUIZ_ATTEMPT_EDITION_LABEL = {
  current: 'مطابقة للنسخة المعروضة',
  older: 'نسخة أقدم من المعروضة',
  newer: 'نسخة أحدث من المعروضة',
  'different-quiz': 'معرّف اختبار مختلف؛ لا يمكن ترتيب النسختين',
  'different-configuration': 'رقم النسخة نفسه لكن الأسئلة أو سياسة التصحيح مختلفة',
  unavailable: 'تعذّرت المقارنة: ما في اختبار مطابق في الفهرس الحالي',
} as const satisfies Record<ReturnType<typeof compareQuizAttemptEdition>, string>;
