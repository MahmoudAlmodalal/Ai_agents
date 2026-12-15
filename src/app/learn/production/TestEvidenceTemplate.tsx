import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

export function TestEvidenceTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={TEST_EVIDENCE_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق أدلة الاختبار</summary>
    <OpenDetailsFragment prefix={TEST_EVIDENCE_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">qa-evidence.md</code>. استعمل بطاقة لكل حالة حتى ما تنسب للردّ التمثيلي دليلًا عن قاعدة البيانات. الرفض المتوقّع ينجح كاختبار فقط إذا طابق النتيجة المطلوبة.</p>
    <details className={styles.releaseAnswer}>
      <summary>الواجب ظهر بالقائمة. هل القراءة أكّدت حفظه؟</summary>
      <p><strong>مثال افتراضي:</strong> بعد الضغط على «حفظ»، القائمة عرضت الواجب من نسخة مؤقتة في المتصفح. هذا دليل إن الصف ظهر، مش دليل إنه انكتب في قاعدة البيانات.</p>
      <p>إذا شرط الاختبار إن الواجب ينحفظ عند الخادم، اقرأ السجل نفسه بمعرّفه من مصدر التخزين في بيئة الاختبار. اكتب مصدر القراءة واللي شفته. إذا اكتفيت بالقائمة، سجّل «الحفظ في قاعدة البيانات غير متحقّق منه» بدل ما تفترض إنه نجح أو فشل.</p>
    </details>
    <MarkdownTemplateCopy practiceHref="#lab-title" id="qa-evidence-template" template={PRODUCTION_WORKSHEET_TEXT[15]} filename="qa-evidence.md" />
  </details>;
}
