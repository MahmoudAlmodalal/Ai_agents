import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INTEGRATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

const template = [
  '# مراجعة ربط رحلة الحفظ',
  '',
  '- الإصدار والبيئة: [مثلاً نسخة محلية في بيئة اختبار]',
  '- مصدر الرد: [خدمة فعلية في الاختبار / رد تمثيلي]',
  '- المُدخل التجريبي: [بيانات اصطناعية فقط]',
  '- السلوك المتوقع: [ما الذي يفترض أن يحدث في القائمة؟]',
  '- قبل وصول الرد: [هل ظهر صف مؤقت؟ كيف وُسم؟]',
  '- رد الخدمة أو غياب الرد: [سجّل ما حصل لا ما افترضته]',
  '- إذا غاب الرد: [ما وجدته في قراءة المتابعة لنفس الطلب، أو الحفظ غير مؤكّد]',
  '- بعد الرد وقبل إعادة التحميل: [ما الذي رأيته في القائمة؟]',
  '- بعد إعادة التحميل: [هل ظهر نفس السجل أو اختفى؟]',
  '- في حالة الرفض: [هل أُزيل الصف المؤقت وبقي المدخل للتعديل؟]',
  '- عند تعديل السجل من مكانين (إن انطبق): [النسخة التي بقيت محفوظة، وما بقي مسودة، وما الرسالة التي ظهرت]',
  '- النتيجة الفعلية: لم يُشغّل',
  '- حدود الدليل والخطوة التالية: [ما الذي لم يفحصه هذا الاختبار؟]',
].join('\n');

export function IntegrationReviewTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={INTEGRATION_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق رحلة الحفظ</summary>
    <OpenDetailsFragment prefix={INTEGRATION_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">integration-review.md</code>. اكتب هل الرد تمثيلي أو من خدمة الاختبار؛ محاكاة الدرس لا تثبت أن الحفظ اشتغل بمشروعك.</p>
    <MarkdownTemplateCopy id="integration-review-template" template={template} filename="integration-review.md" />
  </details>;
}
