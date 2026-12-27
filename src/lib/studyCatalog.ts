import { PRODUCTION, type StartOption } from '@/src/data/placement';
import { PRODUCTION_AGENDA, PRODUCTION_LESSONS, productionLessonPath } from '@/src/data/productionTrack';
import { PRACTICE_INDEX, practicePath } from '@/src/data/sessions/practiceIndex';
import { getLearningStageSummaries } from './learningStageMap';
import { getTopicBySlug } from './topicRegistry';
import type { PlanLesson } from './studyPlan';

// Server projection only. Keep full topic HTML and production labs off the client.
export function studyCatalog() {
  const stages = getLearningStageSummaries();
  const starts: StartOption[] = [];
  const catalog: PlanLesson[] = [];
  function addPractice(after: number, stage: string) {
    for (const lesson of PRACTICE_INDEX.filter(item => item.after === after)) {
      catalog.push({ stage, href: practicePath(lesson), title: lesson.title, minutes: 30, type: 'تطبيق' });
    }
  }
  addPractice(0, stages[0].stageNumber);
  for (const { stageNumber: stage, shortTitle, firstTopic, groups } of stages) {
    starts.push({ stage, label: stage + ' · ' + shortTitle, title: firstTopic.title, href: '/learn/' + firstTopic.slug });
    for (const slug of groups.flatMap(group => group.topicSlugs)) {
      const topic = getTopicBySlug(slug);
      if (!topic) throw new Error('Missing lesson ' + slug);
      catalog.push({
        stage, href: '/learn/' + topic.slug, title: topic.title,
        minutes: Math.max(1, topic.readingTimeMinutes), type: 'درس',
      });
      addPractice(Number(topic.number), stage);
    }
  }
  const first = PRODUCTION_LESSONS[0];
  starts.push({ stage: PRODUCTION, label: 'مسار الإنتاج', href: productionLessonPath(first.number), title: first.title });
  const minutes = PRODUCTION_AGENDA.reduce((sum, step) => sum + step.minutes, 0);
  for (const lesson of PRODUCTION_LESSONS) {
    catalog.push({ stage: PRODUCTION, href: productionLessonPath(lesson.number), title: lesson.title, minutes, type: 'إنتاج' });
  }
  return { starts, catalog };
}
