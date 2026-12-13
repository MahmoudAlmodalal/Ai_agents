import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

const template = [
  '# أدلة الاختبار',
  '',
  '- الإصدار والبيئة وتاريخ التشغيل: [ما شغّلته على هذه النسخة]',
  '- الادعاء أو معيار القبول: [ما الذي تريد إثباته تحديدًا؟]',
  '',
  '## بطاقة حالة (كرّرها لكل اختبار)',
  '- المستوى: [وحدة / تكامل / اختبار متصفح] ولماذا يكفي لهذا الادعاء:',
  '- الأجزاء المتصلة: [استجابة تمثيلية / خدمة وقاعدة اختبار معزولتان / لا ينطبق]',
  '- المدخل الاصطناعي والخطوة: [ما فعلته]',
  '- النتيجة المتوقّعة: [ما يجب أن يحدث، بما فيه أي رفض متوقّع]',
  '- النتيجة التي شاهدتها: [املأ بعد التشغيل فقط]',
  '- الحالة: لم يُنفّذ',
  '- إذا أُعيدت الحالة على نفس النسخة: [احتفظ بنتيجة كل محاولة ودليلها؛ نجاح الإعادة لا يمحو الفشل]',
  '- لو استُبعد: [الفلتر أو سبب التخطي؛ لا تحسبه ناجحًا]',
  '- رابط دليل غير حساس وحدوده: [شو ما أثبته الاختبار؟]',
].join('\n');

export function TestEvidenceTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={TEST_EVIDENCE_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق أدلة الاختبار</summary>
    <OpenDetailsFragment prefix={TEST_EVIDENCE_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">qa-evidence.md</code>. استعمل بطاقة لكل حالة حتى ما تنسب للردّ التمثيلي دليلًا عن قاعدة البيانات. الرفض المتوقّع ينجح كاختبار فقط إذا طابق النتيجة المطلوبة.</p>
    <MarkdownTemplateCopy id="qa-evidence-template" template={template} filename="qa-evidence.md" />
  </details>;
}
