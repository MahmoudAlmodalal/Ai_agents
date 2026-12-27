import { coursePageMetadata } from '@/src/app/metadata';
import { PRODUCTION_LESSONS, productionLessonPath } from '@/src/data/productionTrack';
import { getLearningStageSummaries } from '@/src/lib/learningStageMap';
import { Planner } from './Planner';
import { studyCatalog } from '@/src/lib/studyCatalog';
import styles from './plan.module.css';

export const metadata = coursePageMetadata('خطة التعلّم', 'اختر نقطة بداية أو جرّب اثني عشر موقفًا قصيرًا لتحديد أول درس تراجعه.');

export default function PlanPage() {
  const starts = getLearningStageSummaries().map(({ stageNumber, shortTitle, firstTopic }) => ({
    stage: stageNumber, title: shortTitle, href: '/learn/' + firstTopic.slug,
  }));
  starts.push({ stage: 'production', title: 'أول محاضرة إنتاج', href: productionLessonPath(PRODUCTION_LESSONS[0].number) });
  return <div className={styles.shell}>
    <a className={styles.link} href="/learn">مسار التعلّم</a>
    <h1 className="text-3xl font-bold sm:text-4xl">خطة التعلّم</h1>
    <a className={styles.link} href="/plan/review">راجع أسئلة من دروس تختارها</a>
    <Planner starts={starts} lessons={studyCatalog()} />
  </div>;
}
