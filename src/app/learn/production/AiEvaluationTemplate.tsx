import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { AI_EVALUATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

const template = [
  '# تقييم اقتراح أو حل أبسط',
  '',
  '- الميزة وحاجة المستخدم: [جملة واحدة]',
  '- الحل المختار: [قاعدة أو إدخال يدوي / نموذج للمساعدة]',
  '- لماذا اخترته؟ [الوقت أو الدقة أو قيود المشروع، حسب ما قِيس]',
  '',
  '## بطاقة حالة واحدة (كرّرها لكل مدخل)',
  '- المدخل الاصطناعي: [نص بلا بيانات شخصية أو أسرار]',
  '- السلوك المتوقع: [قيمة مدعومة، رفض، أو متابعة يدويّة]',
  '- فحص الصيغة وفحص المعنى: [وثّق كل واحد، أو اكتب لا ينطبق]',
  '- شروط المصدر والقيود التي بقيت أو سقطت: [قارن بالنص الأصلي؛ لا تعتبر غياب الاختراع دليل اكتمال]',
  '- النتيجة التي رأيتها فعليًا: [املأ بعد التشغيل]',
  '- الحالة: لم تُختبر',
  '- هل تعدّلت البيانات قبل موافقة المستخدم؟ [ما رصدته أو لم يُفحص]',
  '- إذا تغيّر المدخل أثناء الانتظار: [هل بقي النص الجديد؟ ماذا حصل بالاقتراح القديم؟ أو لا ينطبق]',
  '',
  '## حدود القرار',
  '- إذا ما اخترت نموذجًا: [شو أثبت الحل الأبسط؟ وشو ما بيسويه؟]',
  '- إذا اخترت نموذجًا: [ماذا يحصل عند الرد غير المدعوم أو غياب الخدمة؟]',
  '- الخطوة الجاية: [حالة واحدة ستجرّبها]',
].join('\n');

export function AiEvaluationTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={AI_EVALUATION_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب تقييم الاقتراح أو الحل الأبسط</summary>
    <OpenDetailsFragment prefix={AI_EVALUATION_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">ai-evaluation.md</code>. مش لازم تضيف نموذجًا لتستخدم القالب. اكتب شو جرّبت فعلًا، وميّز «لا ينطبق» عن «لم تُختبر».</p>
    <MarkdownTemplateCopy id="ai-evaluation-template" template={template} filename="ai-evaluation.md" />
  </details>;
}
