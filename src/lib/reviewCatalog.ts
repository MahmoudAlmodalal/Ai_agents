import { getAllTopicLearningContent } from './learningContent';
import { isPolicyApproved, hasPassedReviewEvidence } from './learningPolicy';
import { getTopicBySlug } from './topicRegistry';
import type { Question } from './reviewQuestions';

// Only question-level practice. The lesson review status and the formal quiz gate remain independent.
export function reviewCatalog(content = getAllTopicLearningContent()): Question[] {
  return content.flatMap(({ topicSlug: slug, contentVersion, objectives, quiz }) => {
    const topic = getTopicBySlug(slug);
    if (!topic || !isPolicyApproved(quiz.scoringPolicy.approval)) return [];
    return quiz.questions.flatMap(q => {
      const objective = objectives.find(item => item.id === q.objectiveId);
      if (!objective || !q.prompt.trim() || !q.explanation?.trim() || !q.reviewEvidence?.length ||
          !q.reviewEvidence.every(item => hasPassedReviewEvidence(item, 'question')) ||
          q.options.length < 2 || q.options.some(option => !option.text.trim()) ||
          !q.options.some(option => option.id === q.correctOptionId) ||
          new Set(q.options.map(option => option.id)).size !== q.options.length) return [];
      return [{
        key: slug + '/' + q.id, version: [contentVersion, quiz.version, q.version].join('.'),
        slug, title: topic.title, objective: objective.text, href: '/learn/' + slug + '#review-' + objective.id,
        prompt: q.prompt, options: q.options, correctOptionId: q.correctOptionId, explanation: q.explanation,
      }];
    });
  });
}
