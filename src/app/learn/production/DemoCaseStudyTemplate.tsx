import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { DEMO_CASE_STUDY_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import { DEMO_TIME_RANGES } from './ThreeMinuteDemo';
import styles from './production.module.css';

const template = [
  '# دراسة الحالة: [اسم المشروع]',
  '',
  `## ${DEMO_TIME_RANGES[0]} | المشكلة`,
  '- المستخدم والمشكلة التي تحلّها: [جملة واحدة]',
  '',
  `## ${DEMO_TIME_RANGES[1]} | الرحلة المعروضة`,
  '- الإصدار والبيئة وبيانات العرض الاصطناعية: [ما ستعرضه]',
  '- المتوقع من رحلة واحدة: [الفعل والنتيجة]',
  '- ما ظهر بالفعل: [املأ بعد العرض]',
  '- طريقة العرض: لم يُعرض بعد',
  '- إن استُخدم البديل: [تسجيل سابق أو لقطات من نسخة معلومة، وما الذي تعطل في العرض الحي]',
  '',
  `## ${DEMO_TIME_RANGES[2]} | القرار والدليل`,
  '- قرار واحد ولماذا اخترته: [المبرر وحدود القرار]',
  '- دليل غير حساس من نفس النسخة: [رابط يفتحه الجمهور أو اذكر أنه غير متاح]',
  '- ما لم يُختبر: [لا تستنتج النتيجة من التسجيل أو فتح الصفحة]',
  '',
  `## ${DEMO_TIME_RANGES[3]} | الحدود والخطوة الجاية`,
  '- ما نفّذته أنت وما ساعد فيه الوكيل: [وصف محدّد]',
  '- قيد معروف وتجربة تالية: [شيء واحد ستتحقق منه]',
  '- ملاحظة من العرض (إن وُجدت): [ما قيل أو حدث، بلا بيانات شخصية]',
  '- التجربة التالية: [تغيير واحد ومعيار تلاحظه دون تلميح]',
  '- نتيجة التجربة التالية: لم تُجرَ بعد',
].join('\n');

export function DemoCaseStudyTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={DEMO_CASE_STUDY_ID} className={styles.jumpTarget}>افتح قالب عرض الثلاث دقائق</summary>
    <OpenDetailsFragment prefix={DEMO_CASE_STUDY_ID} />
    <p>انسخه إلى <code dir="ltr">case-study.md</code>. عبّي الخطة قبل العرض، وبعده حدّث فقط ما ظهر فعليًا. إذا استخدمت تسجيلًا، اذكر إنه مسجّل وأي نسخة يبيّنها.</p>
    <MarkdownTemplateCopy id="demo-case-study-template" template={template} filename="case-study.md" />
  </details>;
}
