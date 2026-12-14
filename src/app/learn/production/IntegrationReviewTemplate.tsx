import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INTEGRATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

export function IntegrationReviewTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={INTEGRATION_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق رحلة الحفظ</summary>
    <OpenDetailsFragment prefix={INTEGRATION_WORKSHEET_ID} />
    <p>انسخه إلى <code dir="ltr">integration-review.md</code>. اكتب هل الرد تمثيلي أو من خدمة الاختبار؛ محاكاة الدرس لا تثبت أن الحفظ اشتغل بمشروعك.</p>
    <div className={styles.traceTakeaways}>
      <p><strong>إذا الرد يعني «مقبول للمعالجة» فقط:</strong> سجّل قبول الطلب والنتيجة النهائية كل واحدة لحالها. إذا ما تحقّقت من النتيجة، لا تسجّل الحفظ كمكتمل.</p>
      <a className={styles.secondary} href="/learn/sequence-diagram-modeling#sequence-accepted-vs-finished">راجع مثال القبول قبل الاكتمال</a>
    </div>
    <MarkdownTemplateCopy id="integration-review-template" template={PRODUCTION_WORKSHEET_TEXT[14]} filename="integration-review.md" />
  </details>;
}
