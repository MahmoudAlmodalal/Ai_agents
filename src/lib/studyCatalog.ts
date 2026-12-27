import { PRACTICE_INDEX, practicePath, type Practice } from '@/src/data/sessions/practiceIndex';
import { PRODUCTION_AGENDA, PRODUCTION_LESSONS, productionLessonPath } from '@/src/data/productionTrack';
import { getLearningStageSummaries } from './learningStageMap';
import { getTopicBySlug } from './topicRegistry';
import type { Lesson } from './studyPlan';

// Server projection. Keep topic HTML and lecture material out of the client.
export function studyCatalog(): Lesson[] {
  const lessons: Lesson[] = [];
  const practice = (stage: string, p: Practice) =>
    lessons.push({ stage, title: 'تطبيق · ' + p.title, href: practicePath(p), minutes: 30 });
  for (const p of PRACTICE_INDEX.filter(p => p.after === 0)) practice('01', p);
  for (const { stageNumber: stage, groups } of getLearningStageSummaries()) {
    for (const slug of groups.flatMap(g => g.topicSlugs)) {
      const { title, number, readingTimeMinutes } = getTopicBySlug(slug)!;
      lessons.push({ stage, title, href: '/learn/' + slug, minutes: readingTimeMinutes + 15 });
      for (const p of PRACTICE_INDEX.filter(p => p.after === Number(number))) practice(stage, p);
    }
  }
  for (const { number, title } of PRODUCTION_LESSONS) {
    lessons.push({
      stage: 'production', href: productionLessonPath(number), title,
      minutes: PRODUCTION_AGENDA.reduce((sum, slot) => sum + slot.minutes, 0),
    });
  }
  return lessons;
}
