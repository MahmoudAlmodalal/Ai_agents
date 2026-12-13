import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INCIDENT_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';


const template = [
  '# مراجعة ارتفاع نسبة الفشل',
  '',
  '- العملية والإصدار والبيئة: [حدّد ما تقارنه]',
  '- قبل التغيير: [الفترة، المحاولات الفاشلة، وإجمالي المحاولات]',
  '- بعد التغيير: [الفترة، المحاولات الفاشلة، وإجمالي المحاولات]',
  '- حسب المجموعة: [قارن نفس العملية ونفس نوع الجهاز لكل فترة]',
  '- ما رأيناه فعلًا: [انتظر القياس؛ عند غياب البيانات لا تكتب ٠٪]',
  '- تغطية القياس: [اذكر عدد المحاولات التي وصلت نتيجتها والإجمالي إن كان معروفًا؛ انقل الحدود نفسها في التقرير المصدّر]',
  '- معرّفات تجريبية للربط مع السجل: [محاولة ناجحة وأخرى فاشلة، دون بيانات شخصية]',
  '- فرضية قابلة للفحص: [ماذا ستقارن بعدها؟]',
  '- السبب: غير مؤكّد',
  '- الإجراء المؤقت ووقت تطبيقه: [ما تغير فعلًا أو لم يُنفّذ]',
  '- قياس التعافي: [المحاولات والفشل وفترة قابلة للمقارنة، أو لا توجد بيانات]',
  '- شرط إغلاق الحادث وما لا يزال قيد المتابعة: [لا تفترض أن التخفيف أثبت السبب]',
  '- الخطوة التالية ومعيار القرار: [ما الدليل الذي يستدعي المتابعة أو التراجع؟]',
].join('\n');

export function IncidentRunbookTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={INCIDENT_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق نسبة الفشل</summary>
    <OpenDetailsFragment prefix={INCIDENT_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">runbook.md</code>. اكتب ما رصدته، واترك السبب غير مؤكّد إلى أن تفحص فرضيتك. المثال ما قاس خدمة حقيقية.</p>
    <MarkdownTemplateCopy id="incident-runbook-template" template={template} />
  </details>;
}
