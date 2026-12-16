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
    <section className={styles.traceTakeaways} aria-labelledby="integration-saved-stale-list">
      <h3 id="integration-saved-stale-list" tabIndex={-1} className={styles.jumpTarget}>مثال افتراضي: القراءة رجّعت التعديل، لكن القائمة عرضت القيمة القديمة</h3>
      <p>في بيئة اختبار معزولة، عدّل الطالب موعد الواجب الاصطناعي <bdi dir="ltr"><code>HW-42</code></bdi> من الاثنين للأربعاء. قراءة مستقلة من مصدر التخزين لنفس المعرّف أكّدت الأربعاء. بعد الحفظ، ردّ طلب القائمة احتوى الأربعاء لنفس الواجب، لكن الصف على الشاشة ظل يعرض الاثنين.</p>
      <p><strong>سجّل نتيجتين:</strong> حفظ الموعد تأكّد في المثال. عرض الموعد المحدّث فشل؛ الشرط كان ظهور الأربعاء من دون تحديث يدوي للصفحة. لا تعِد إرسال التعديل لمجرّد إن الصف عرض الاثنين.</p>
      <p><strong>وين تبدأ الفحص؟</strong> بما إن آخر ردّ للقائمة فيه القيمة الصحيحة، راجع كيف انعكس هالرد على الصف. لو ردّ القائمة نفسه فيه الاثنين، افصل مشكلة القراءة عن العرض وراجع مصدر الرد قبل ما تلوم الواجهة. الدليل ما بيثبت سببًا محددًا، وهذا مثال تعليمي مش نتيجة تشغيل لمشروعك.</p>
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="integration-optional-date">
      <h3 id="integration-optional-date" tabIndex={-1} className={styles.jumpTarget}>مثال افتراضي: غيّرت العنوان، ليش اختفى الموعد؟</h3>
      <p>في واجب تجريبي موعده الأربعاء. بعقد التعديل الجزئي لهذا المثال، عدم إرسال حقل الموعد يعني «اترك الموعد كما هو». إرسال <code dir="ltr">null</code> مسموح فقط إذا اختار الطالب «إزالة الموعد» بوضوح. هاي قاعدة المثال وليست اتفاقًا عامًا لكل خدمة.</p>
      <dl className={styles.concepts}>
        <div><dt>تعديل العنوان فقط</dt><dd>أرسل العنوان الجديد بدون حقل <code dir="ltr">dueDate</code>. المتوقّع: العنوان يتغيّر، والأربعاء يظل محفوظًا.</dd></div>
        <div><dt>إزالة الموعد عن قصد</dt><dd>على سجل تجريبي يبدأ بنفس الحالة، اختَر «إزالة الموعد» وأرسل <code dir="ltr">{'{"dueDate":null}'}</code>. المتوقّع: الموعد ينمسح، والعنوان يظل كما هو.</dd></div>
      </dl>
      <p>افحص محتوى الطلب، ثم اقرأ نفس السجل بعد التعديل وقارن قيمتي العنوان والموعد. نجاح الرد وحده ما بثبت إن الحقل اللي ما عدّلته بقي كما هو. إذا الموعد إلزامي أو معنى الحقل غير محسوم في مشروعك، احسم العقد قبل ما تعتمد هذا التصرّف. هذا تصميم فحص؛ النتيجة «لم يُشغّل» قبل تجربته.</p>
    </section>
    <MarkdownTemplateCopy practiceHref="#lab-title" id="integration-review-template" template={PRODUCTION_WORKSHEET_TEXT[14]} filename="integration-review.md" />
  </details>;
}
