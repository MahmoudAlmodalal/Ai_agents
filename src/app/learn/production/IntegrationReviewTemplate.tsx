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
    <section className={styles.traceTakeaways} aria-labelledby="integration-partial-save">
      <h3 id="integration-partial-save">مثال افتراضي: الواجب انحفظ، بس مرفقه ما انضاف</h3>
      <p>المواصفة هون بتسمح بحفظ الواجب بدون مرفق. في المثال، الخدمة أعطت الواجب معرّفًا وقراءة ثانية أكّدت وجوده، لكن رفع الملف التجريبي فشل وقائمة المرفقات كانت فاضية.</p>
      <p>اعرض النتيجتين: «انحفظ الواجب، لكن المرفق ما انضاف». اترك خيار إعادة رفع الملف للواجب نفسه بدل إعادة إنشاء الواجب. افحص بعدها إن الملف ظهر تحت نفس المعرّف وإنه ما انضاف واجب مكرر.</p>
      <p>إذا المرفق إلزامي في مشروعك، ما تعتبر الواجب جاهزًا للتسليم قبل ما يكتمل الشرط. هذا مثال لتصميم اختبار، مش نتيجة تشغيل.</p>
    </section>
    <MarkdownTemplateCopy practiceHref="#lab-title" id="integration-review-template" template={PRODUCTION_WORKSHEET_TEXT[14]} filename="integration-review.md" />
  </details>;
}
