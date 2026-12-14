import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { AI_EVALUATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

export function AiEvaluationTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={AI_EVALUATION_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب تقييم الاقتراح أو الحل الأبسط</summary>
    <OpenDetailsFragment prefix={AI_EVALUATION_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">ai-evaluation.md</code>. مش لازم تضيف نموذجًا لتستخدم القالب. اكتب شو جرّبت فعلًا، وميّز «لا ينطبق» عن «لم تُختبر».</p>
    <div className={styles.traceTakeaways}>
      <p><strong>مثال افتراضي:</strong> اخترنا إدخال الموعد يدويًا بدل اقتراحه من النص.</p>
      <dl className={styles.concepts}>
        <div><dt>لا ينطبق</dt><dd>فحص ردّ النموذج مش مطلوب بهالنسخة لأنها ما بتستخدم نموذجًا أصلًا. اكتب السبب.</dd></div>
        <div><dt>لم يُختبر</dt><dd>حفظ الموعد المدخل يدويًا مطلوب، لكن لو ما شغّلت رحلة الحفظ، سجّل إنها لم تُختبر. اختيار حل أبسط مش دليل إنه اشتغل.</dd></div>
      </dl>
    </div>
    <MarkdownTemplateCopy id="ai-evaluation-template" template={PRODUCTION_WORKSHEET_TEXT[16]} filename="ai-evaluation.md" />
  </details>;
}
