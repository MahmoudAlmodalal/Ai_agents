import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INCIDENT_COVERAGE_EXAMPLE_ID, INCIDENT_VISIBILITY_EXAMPLE_ID, INCIDENT_WORKSHEET_ID } from '@/src/lib/productionAnchors';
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
    <section className={styles.traceTakeaways} aria-labelledby="incident-runbook-review">
      <h3 id="incident-runbook-review">قبل ما تعتمد سجلّ المراقبة</h3>
      <ol className="list-decimal space-y-2 ps-5">
        <li>هل زميلك بقدر يعيد حساب النسبة من عدد المحاولات ونتائجها، ضمن نفس الفترة؟ إذا تعذّر الحساب، اكتب ليش بدل ما تترك صفر يوحي إنه ما صار فشل.</li>
        <li>هل بيقدر يميّز اللي رصدته عن اللي بقي مجهول أو ما قسته؟ اربط الدليل من غير بيانات شخصية، واكتب أي نقص ممكن يغيّر القرار.</li>
        <li>هل قرار الإغلاق مطابق للشرط اللي اتفقتوا عليه قبل القياس؟ وضّح شو أثبت الإجراء المؤقت، ولا تسجّل السبب كأنه مؤكّد بدون دليل. إذا الشرط فترتان كاملتان، قراءة تحسّن واحدة ما بتكفّي.</li>
      </ol>
      <div className={styles.evidenceSheetActions}>
        <a href={`#${INCIDENT_COVERAGE_EXAMPLE_ID}`} className={styles.secondary}>ارجع لمثال تغطية القياس</a>
        <a href={`#${INCIDENT_VISIBILITY_EXAMPLE_ID}`} className={styles.secondary}>راجع مثال غياب قياس العرض في المتصفح</a>
        <a href="#incident-example-recovery-consecutive" className={styles.secondary}>راجع مثال فترتين قبل إغلاق الحادث</a>
        <a href="#incident-recovery-client-builds" className={styles.secondary}>راجع مثال التعافي لكل نسخة واجهة</a>
      </div>
    </section>
  </details>;
}
