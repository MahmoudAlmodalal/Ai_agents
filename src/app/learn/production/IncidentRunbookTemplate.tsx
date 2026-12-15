import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INCIDENT_COVERAGE_EXAMPLE_ID, INCIDENT_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';


export function IncidentRunbookTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={INCIDENT_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق نسبة الفشل</summary>
    <OpenDetailsFragment prefix={INCIDENT_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">runbook.md</code>. اكتب ما رصدته، واترك السبب غير مؤكّد إلى أن تفحص فرضيتك. المثال ما قاس خدمة حقيقية.</p>
    <div className={styles.traceTakeaways}>
      <p><strong>إذا مشروعك بحاجة لاستعادة بيانات:</strong> وجود نسخة احتياطية ما بثبت إنها ترجع. جرّب ببيانات اصطناعية في بيئة معزولة، وسجّل إمتى رجعت الرحلة وكم من البيانات ممكن يضيع. إذا ما جرّبت، اكتب «لم يُشغّل» والسبب. وإذا عندك تقرير للتمرين، اربطه بدل ما تكرر النتيجة.</p>
      <a href="/learn/project-operations-runbook#restore-drill-title" className={styles.secondary}>افتح المثال المحلول لاستعادة البيانات</a>
    </div>
    <MarkdownTemplateCopy practiceHref="#lab-title" id="incident-runbook-template" template={PRODUCTION_WORKSHEET_TEXT[19]} filename="runbook.md" />
    <a href={`#${INCIDENT_COVERAGE_EXAMPLE_ID}`} className={`${styles.secondary} mt-3`}>ارجع لمثال تغطية القياس</a>
  </details>;
}
