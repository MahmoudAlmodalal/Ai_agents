import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { DEMO_CASE_STUDY_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

export function DemoCaseStudyTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={DEMO_CASE_STUDY_ID} className={styles.jumpTarget}>افتح قالب عرض الثلاث دقائق</summary>
    <OpenDetailsFragment prefix={DEMO_CASE_STUDY_ID} />
    <p>انسخه إلى <code dir="ltr">case-study.md</code>. عبّي الخطة قبل العرض، وبعده حدّث فقط ما ظهر فعليًا. إذا استخدمت تسجيلًا، اذكر إنه مسجّل وأي نسخة يبيّنها.</p>
    <MarkdownTemplateCopy id="demo-case-study-template" template={PRODUCTION_WORKSHEET_TEXT[20]} filename="case-study.md" />
  </details>;
}
