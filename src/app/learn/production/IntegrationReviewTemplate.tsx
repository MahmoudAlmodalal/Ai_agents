import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INTEGRATION_FIELD_PATCH_ID, INTEGRATION_TEMPLATE_EXAMPLES_ID, INTEGRATION_WORKSHEET_ID, INTEGRATION_FIRST_REPORT_ID, INTEGRATION_BLANK_ID, SAVE_PREVIEW_ID, SAVE_OTHER_CACHED_RECORD_ID, SAVE_VALUE_WITHOUT_REQUEST_ID } from '@/src/lib/productionAnchors';
import { FieldUpdateComparison } from './FieldUpdateComparison';
import { RecordVersionLab } from './RecordVersionLab';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

const integrationExampleIndex = [
  ['integration-partial-save', 'الواجب محفوظ والمرفق ناقص'],
  ['integration-saved-stale-list', 'التعديل محفوظ والصف يعرض القيمة القديمة'],
  ['integration-late-account-read', 'وصل ردّ حساب سابق بعد تبديل الهوية'],
  ['integration-archived-during-edit', 'أُرشف الواجب أثناء تعديل مسودته'],
  ['integration-optional-date', 'تعديل العنوان مع إبقاء الموعد'],
  ['integration-row-error-identity', 'خطأ صف وصل بعد تبديل ترتيب المسودة'],
  [INTEGRATION_FIELD_PATCH_ID, 'استبدال سجل قديم أو تعديل حقل واحد'],
  ['integration-no-content-edit', 'نجاح التعديل بردّ بلا جسم'],
  ['integration-save-accepted-not-complete', 'استلام الطلب قبل اكتمال الحفظ'],
  ['integration-normalized-title', 'النص تغيّر عند الحفظ: هل هذا مسموح؟'],
  [SAVE_OTHER_CACHED_RECORD_ID, 'القيمة القديمة لسجل مختلف'],
] as const;

const exampleEntryId = (target: string) => `integration-entry-${target}`;

function ReturnToExample({ target }: { target: string }) {
  return <a href={`#${exampleEntryId(target)}`} className={`${styles.secondary} no-print mt-2`}>ارجع لنفس المثال في فهرس القالب</a>;
}

export function IntegrationReviewTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={INTEGRATION_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق رحلة الحفظ</summary>
    <OpenDetailsFragment prefix={INTEGRATION_WORKSHEET_ID} openBeforeNavigation />
    <p>انسخه إلى <code dir="ltr">integration-review.md</code>. اكتب هل الرد تمثيلي أو من خدمة الاختبار؛ محاكاة الدرس لا تثبت أن الحفظ اشتغل بمشروعك.</p>
    <a href={`#${INTEGRATION_BLANK_ID}`} className={`${styles.secondary} no-print mt-2`}>انتقل مباشرة لنص قالب رحلة الحفظ الفارغ</a>
    <details className={styles.releaseAnswer}>
      <summary>القالب طويل؟ ابدأ بتقرير رحلة حفظ واحدة</summary>
      <section className={styles.traceTakeaways} aria-labelledby={INTEGRATION_FIRST_REPORT_ID}>
        <h3 id={INTEGRATION_FIRST_REPORT_ID} tabIndex={-1} className={styles.jumpTarget}>أول تقرير: الرد انقطع والقراءة أكّدت نفس الطلب</h3>
        <p>رتّب واحدة من حالات محاكاة الحفظ اللي في المحاضرة. الخطوات أدناه مسار تدريبي مكتوب، لا تعمل اتصالًا بخادم أو قاعدة بيانات. لا تنقل نتائجه لخانة نتيجة مشروعك.</p>
        <dl className="mt-2 space-y-2 text-sm leading-7">
          <div><dt className="font-bold">النطاق والنسخة</dt><dd>محاكاة الدرس، ردود وقراءات تمثيلية. في مشروعك سجّل معرّف نسختك وبيئة الاختبار المعزولة ومصدر الرد الحقيقي أو التمثيلي، بدون بيانات شخصية.</dd></div>
          <div><dt className="font-bold">المدخل والسلوك المتوقّع</dt><dd>واجب اصطناعي بعنوان «واجب البرمجة»، ومعرّف الطلب في المحاكاة <bdi dir="ltr"><code>REQ-A17</code></bdi>. المتوقّع ظهور صف مؤقّت قبل التأكيد، وعدم إنشاء طلب جديد تلقائيًا إذا انقطع الرد.</dd></div>
          <div><dt className="font-bold">قبل الرد</dt><dd>في المسار التمثيلي، الصف بيظهر بانتظار التأكيد؛ ما في تأكيد حفظ بعد. في مشروعك دوّن ما ظهر والوقت بالنسبة للرد.</dd></div>
          <div><dt className="font-bold">عند انقطاع الرد</dt><dd>نتيجة الحفظ غير مؤكدة؛ لا تأكيد ولا رفض. ما تعيد الإرسال لمجرد غياب الرد، وخلي المسودة متاحة للمراجعة.</dd></div>
          <div><dt className="font-bold">القراءة اللاحقة</dt><dd>عنوان مطابق من <bdi dir="ltr"><code>REQ-B24</code></bdi> لا يكفي؛ ما زال طلبنا غير مؤكّد. في المسار اللي تُرجع فيه المحاكاة قراءة مرتبطة بـ<bdi dir="ltr"><code>REQ-A17</code></bdi>، تنتقل الحالة إلى تأكيد بالقراءة بلا إعادة إرسال. في الاختبار الفعلي اقرأ معرّف السجل وقيمه من مصدر مصرّح به واربط القراءة بالمحاولة نفسها.</dd></div>
          <div><dt className="font-bold">الدليل والحدود</dt><dd>هذا تأكيد في المحاكاة فقط، مش إثبات تخزين. تحديث الصفحة، بقاء القيمة، وعدم التكرار في قاعدة بيانات مشروعك لم تُفحص. نتيجة تجربة المشروع: لم يُشغّل. اكتب الحقول الشرطية ذات العلاقة بالرحلة؛ لا تعتبر فحصًا مطلوبًا «لا ينطبق» لأنه ما انشغّل.</dd></div>
        </dl>
        <p className="mt-2">إذا رجعت القراءة الفعلية بدون سجل مطابق، أو تعذّرت القراءة، احفظ النتيجة «غير مؤكّدة» حسب الحالة. خانة التقرير ما بتأكد الحفظ، لازم دليل يربط الرد أو القراءة بالسجل المقصود.</p>
        <a href={`#${INTEGRATION_BLANK_ID}`} className={styles.secondary}>ابدأ تقرير مشروعك في القالب الفارغ</a>
        <a href={`#${SAVE_PREVIEW_ID}`} className={styles.secondary}>ارجع لمحاكاة رحلة الحفظ</a>
      </section>
    </details>
    <section className={styles.traceTakeaways} aria-labelledby="integration-first-observation">
      <h3 id="integration-first-observation">شو أكتب إذا شفت القيمة على الشاشة بس؟</h3>
      <p>اكتب اللي ظهر ومتى ظهر، مثل: «ظهر الأربعاء في القائمة بعد الضغط». إذا ما فحصت مصدر القيمة بعد تحديث الصفحة، سجّل «الحفظ لم يتأكد» بدل «انحفظ». وإذا رجّعت قراءة لاحقة نفس القيمة بدون ما تربطها بمحاولتك، سجّل القراءة ونتيجة المحاولة كل واحدة لحالها.</p>
      <a href={`#${SAVE_VALUE_WITHOUT_REQUEST_ID}`} className={`${styles.secondary} no-print`}>شوف مثال قراءة القيمة بدون تأكيد المحاولة</a>
    </section>
    <nav className={`${styles.lessonContents} no-print`} aria-labelledby={INTEGRATION_TEMPLATE_EXAMPLES_ID}>
      <h3 id={INTEGRATION_TEMPLATE_EXAMPLES_ID} tabIndex={-1} className={styles.jumpTarget}>أمثلة داخل قالب التكامل</h3>
      <ul>{integrationExampleIndex.map(([target, label]) => (
        <li key={target}><a id={exampleEntryId(target)} href={`#${target}`} className={styles.jumpTarget}>{label}</a></li>
      ))}</ul>
    </nav>
    <div className={styles.traceTakeaways}>
      <p><strong>إذا الرد يعني «مقبول للمعالجة» فقط:</strong> سجّل قبول الطلب والنتيجة النهائية كل واحدة لحالها. إذا ما تحقّقت من النتيجة، لا تسجّل الحفظ كمكتمل.</p>
      <a className={styles.secondary} href="/learn/sequence-diagram-modeling#sequence-accepted-vs-finished">راجع مثال القبول قبل الاكتمال</a>
    </div>
    <section className={styles.traceTakeaways} aria-labelledby="integration-partial-save">
      <h3 id="integration-partial-save" tabIndex={-1} className={styles.jumpTarget}>مثال افتراضي: الواجب انحفظ، بس مرفقه ما انضاف</h3>
      <p>المواصفة هون بتسمح بحفظ الواجب بدون مرفق. في المثال، الخدمة أعطت الواجب معرّفًا وقراءة ثانية أكّدت وجوده، لكن رفع الملف التجريبي فشل وقائمة المرفقات كانت فاضية.</p>
      <p>اعرض النتيجتين: «انحفظ الواجب، لكن المرفق ما انضاف». اترك خيار إعادة رفع الملف للواجب نفسه بدل إعادة إنشاء الواجب. افحص بعدها إن الملف ظهر تحت نفس المعرّف وإنه ما انضاف واجب مكرر.</p>
      <p>إذا المرفق إلزامي في مشروعك، ما تعتبر الواجب جاهزًا للتسليم قبل ما يكتمل الشرط. هذا مثال لتصميم اختبار، مش نتيجة تشغيل.</p>
      <section className={styles.traceTakeaways} aria-labelledby="integration-attachment-format">
        <h4 id="integration-attachment-format" tabIndex={-1} className={styles.jumpTarget}>اسم المرفق PDF. هل المحتوى فعلًا PDF؟</h4>
        <p><strong>مثال افتراضي مستقل:</strong> مواصفة واجبات التدريب تشترط مرفق <bdi dir="ltr">PDF</bdi> صالحًا للقراءة. جهّز ملفين اصطناعيين: مستند PDF قابل للفتح، وملف اختبار نصّي اسمه ينتهي بـ <bdi dir="ltr"><code>.pdf</code></bdi>. اختيار الملف من الواجهة أو قبول اسمه ما بيثبت إن محتواه من النوع المطلوب.</p>
        <dl className={styles.concepts}>
          <div><dt>المرفق الصحيح</dt><dd>المتوقّع: الخادم يقبل الملف حسب القاعدة، ويربطه بالواجب المطلوب بعد التأكيد. قراءة مستقلة من نفس الواجب لازم تتيح فتح محتواه الاصطناعي المتوقع.</dd></div>
          <div><dt>الاسم صحيح والصيغة مختلفة</dt><dd>المتوقّع: فحص المحتوى عند الخادم يرفض المرفق بسبب الصيغة، وما ينضاف ربط له بالواجب. إذا فحص الواجهة الاسم وسمح بالاختيار، هذا مش نتيجة فحص الخادم.</dd></div>
        </dl>
        <p><strong>دليل كل خطوة:</strong> سجّل ردّ التحقق من الصيغة، ونتيجة ربط الملف وفتحه بعد التأكيد كل وحدة لحالها. افحص الحالة الصحيحة كمان حتى ما تعتبر رفض كل الملفات تطبيقًا ناجحًا للقاعدة. صلاحية الصيغة وحدها مش إثبات إن الملف آمن؛ مواصفات النوع والحجم وفحوص الأمان إلها شروط مستقلة.</p>
        <p>الحالتان نتائج متوقعة لفحص لم يُنفّذ. ما رفعنا ملفات أو فتحنا مرفقًا في خدمة حقيقية.</p>
        <a href="#integration-review-template" className={styles.secondary}>افتح قالب توثيق صيغة المرفق</a>
      </section>
      <details className={styles.releaseAnswer}>
        <summary id="integration-attachment-content" className={styles.jumpTarget}>المرفق ظهر بنفس الاسم والحجم. هل هو الملف اللي اخترناه؟</summary>
        <p><strong>مثال افتراضي منفصل:</strong> الواجب التجريبي فيه مرفق قديم اسمه <bdi dir="ltr"><code>notes.txt</code></bdi> ومحتواه <bdi dir="ltr"><code>DRAFT-A</code></bdi>. الطالب اختار بديلًا بنفس الاسم والحجم، لكن محتواه <bdi dir="ltr"><code>FINAL-B</code></bdi>. بعد الاستبدال ظهر اسم واحد كما هو متوقّع، لكن تنزيل المرفق المرتبط بنفس الواجب رجّع <bdi dir="ltr"><code>DRAFT-A</code></bdi>.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>الاسم والحجم وعدد المرفقات طابقوا التوقّع. محتوى الملف المنزّل ما طابق البديل المختار، فشرط الاستبدال فشل في المثال. التنزيل ما بيحدّد سبب الفرق لحاله.</dd></div>
          <div><dt>شو تفحص بمشروعك؟</dt><dd>جهّز نصين اصطناعيين معروفين بنفس الاسم والحجم. سجّل معرّف الواجب والمرفق المختار، وافتح تنزيل المرفق من قراءة جديدة لنفس السجل المصرّح لك به، وقارن محتوى النص الفعلي. إذا ما فحصته، اكتب «محتوى المرفق لم يُفحص» بدل اعتماد الاسم أو الحجم.</dd></div>
        </dl>
        <p>لا ترفع ملفات طلاب حقيقية للفحص. ما رفعنا أو نزّلنا ملفات من خدمة حقيقية في المثال.</p>
        <section className={styles.traceTakeaways} aria-labelledby="integration-preview-versus-download">
          <h4 id="integration-preview-versus-download">المعاينة عرضت النص الجديد. هل التنزيل رجّع نفس المحتوى؟</h4>
          <p><strong>مثال افتراضي مستقل:</strong> بعد تأكيد الاستبدال، قراءة جديدة لنفس الواجب أظهرت المرفق البديل. فتحنا معاينته من قراءة الواجب، وظهر النص الاصطناعي «النسخة الجديدة». ضغطنا «تنزيل» للمرفق نفسه، لكن الملف اللي انفتح بعد التنزيل فيه «النسخة القديمة».</p>
          <p>اكتب «المعاينة طابقت، ومحتوى التنزيل خالف المتوقع». لا تستخدم نجاح المعاينة لاعتماد التنزيل، ولا تنسب الفرق لذاكرة المتصفح أو للتخزين من غير دليل. قارن النص في كل مسار بمعرّف المرفق نفسه، وافحص رابط التنزيل الذي استُخدم بدل إعادة رفع الملف بالتخمين.</p>
          <p>إذا طابقت المعاينة وما نزلت الملف أصلًا، اكتب «التنزيل لم يُفحص». هاي حالة تدريبية؛ ما نفّذنا استبدالًا أو تنزيلًا حقيقيًا.</p>
        </section>
        <a href="#integration-review-template" className={styles.secondary}>سجّل دليل محتوى المرفق في القالب</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="integration-attachment-rename" className={styles.jumpTarget}>اسم المرفق تغيّر بالقائمة. هل تغيّر اسم التنزيل كمان؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> قاعدة المشروع بتقول إن إعادة تسمية المرفق تغيّر اسمه في القائمة واسم التنزيل المقترح، بدون تبديل الملف. غيّر الطالب <bdi dir="ltr"><code>draft-notes.txt</code></bdi> إلى <bdi dir="ltr"><code>final-notes.txt</code></bdi>. قراءة جديدة لنفس الواجب عرضت الاسم الجديد لنفس معرّف المرفق. التنزيل اقترح الاسم القديم، مع إن المحتوى طابق النص الاصطناعي الأصلي.</p>
        <dl className={styles.concepts}>
          <div><dt>سجّل كل شرط لحاله</dt><dd>اسم القائمة طابق، ومحتوى الملف بقي نفسه، لكن اسم التنزيل المقترح خالف المتوقع. لا تحكي إن إعادة التسمية نجحت بالكامل، ولا تستنتج إن محتوى الملف تبدّل.</dd></div>
          <div><dt>فرّق بين الاسم المقترح والاسم على جهازك</dt><dd>لو ظهر <bdi dir="ltr"><code>final-notes (1).txt</code></bdi> في مجلد فيه تنزيل سابق بنفس الاسم، الاسم المحفوظ لحاله ما بيحسم شو اقترح التطبيق. جرّب تنزيل الملف في مجلد اختبار فارغ، وسجّل الاسم الذي اقترحه المتصفح قبل تعديله يدويًا. لا تمسح تنزيلاتك الحقيقية عشان تجرّب.</dd></div>
        </dl>
        <p>اربط الفحص بمعرّف المرفق والواجب نفسه، وسجّل اسم القائمة واسم التنزيل والمحتوى كأدلة منفصلة. هاي قاعدة المثال، مش سلوك إلزامي لكل تطبيق. ما نزّلنا ملفًا حقيقيًا في هالحالة.</p>
        <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={styles.secondary}>سجّل نتيجة فحص اسم التنزيل في القالب</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="integration-upload-not-linked" className={styles.jumpTarget}>رفع الملف نجح، بس هل انربط بالواجب؟</summary>
        <p><strong>مثال افتراضي منفصل:</strong> خدمة الرفع في بيئة الاختبار أكّدت تخزين ملف اصطناعي مؤقّت بمعرّف <bdi dir="ltr"><code>FILE-19</code></bdi>. طلب ربطه بالواجب <bdi dir="ltr"><code>HW-27</code></bdi> رجع برفض صريح. بعدها قرأنا مرفقات نفس الواجب وكانت فاضية.</p>
        <p><strong>شو ثبت؟</strong> رفع الملف المؤقّت نجح، وربطه بالواجب فشل في المثال. وجود الملف مش دليل إن الطالب بيقدر يفتحه من الواجب، وقائمة الواجب الفاضية مش دليل إن الملف المؤقّت انحذف.</p>
        <p><strong>شو تفحص قبل أي إعادة؟</strong> اقرأ حالة الملف وربطه من المصدر المصرّح به. إذا عقد الاختبار بيسمح بإعادة الربط وبيأكد إن نفس الملف لسه صالح لها، افحص خطوة الربط وحدها بدل إنشاء واجب أو رفع نسخة ثانية. إذا الصلاحية أو الحالة مش معروفة، وثّقها واتبع مسار الاسترجاع المعتمد. التحقق بعد إعادة الربط لم يُنفّذ في المثال.</p>
        <section className={styles.traceTakeaways} aria-labelledby="integration-keep-old-attachment">
          <h4 id="integration-keep-old-attachment">البديل ما انربط. هل المرفق القديم ظلّ متاح؟</h4>
          <p><strong>مثال افتراضي منفصل:</strong> الواجب التجريبي فيه مرفق قديم <bdi dir="ltr"><code>ATT-OLD</code></bdi>. شرط الاستبدال يقول إنه يظل متاحًا لحد ما ينجح ربط البديل. رفع البديل <bdi dir="ltr"><code>ATT-NEW</code></bdi> نجح مؤقتًا، لكن طلب الاستبدال رجع برفض. قراءة جديدة لنفس الواجب أظهرت معرّف القديم وحده، وتنزيله رجّع محتواه الاصطناعي المعروف.</p>
          <dl className={styles.concepts}>
            <div><dt>سجّل نتيجتين</dt><dd>البديل ما انربط. الحفاظ على القديم نجح في المثال: قراءة مستقلة أثبتت هويته ومحتواه، مش مجرد بقاء اسمه في الواجهة. مصير الملف المؤقّت ما زال غير مؤكّد.</dd></div>
            <div><dt>لو قائمة المرفقات رجعت فاضية</dt><dd>بشرط إن القراءة من نفس الواجب والمصدر المصرّح، يكون شرط الحفاظ على القديم خالف المتوقع. ما بنستنتج إن الملف انحذف من التخزين؛ ممكن يكون الرابط وحده اختفى.</dd></div>
          </dl>
          <p>في مشروعك سجّل نتيجة الربط وحالة المرفق القديم كل وحدة لحالها. لا تحذف القديم حتى تعالج الرفض. ما رفعنا أو نزّلنا ملفات من خدمة حقيقية في المثال.</p>
        </section>
        <a href="#integration-review-template" className={styles.secondary}>سجّل دليل رفع الملف وربطه في القالب</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="integration-required-attachment-draft" className={styles.jumpTarget}>المرفق مطلوب للتسليم. هل لازم نمنع حفظ المسودة؟</summary>
        <p><strong>مثال افتراضي منفصل:</strong> المواصفة بتسمح تحفظ مسودة بلا ملف، لكنها بتمنع تسليمها للمراجع إلا إذا ارتبط فيها المرفق المطلوب. حفظ المسودة يفترض ينجح؛ محاولة التسليم بدون الملف يفترض تُرفض، والسجل نفسه يظل مسودة.</p>
        <p>بعد ربط الملف بنجاح، صارت المسودة مستوفية شرط المرفق، لكنها لسه ما انسلّمت. لا تغيّر حالتها إلى «مسلّم» بمجرد الرفع أو الربط. لازم الطالب يضغط «سلّم الواجب» بشكل مستقل.</p>
        <p>في مشروعك، اقرأ نفس المعرّف بعد حفظ المسودة، وبعد رفض التسليم، وبعد ربط الملف، وبعد تأكيد التسليم. إذا شرط القبول يتضمن وصول الواجب للمراجع، افحص قائمته بنفس المعرّف بعد التأكيد فقط، وافصل فحص قائمته عن حالة سجل الطالب. هاي نتائج متوقّعة لفحص لم يُشغّل.</p>
        <a href="#integration-review-template" className={styles.secondary}>وثّق حفظ المسودة وتسليمها بشكل منفصل</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="integration-unlink-shared-attachment" className={styles.jumpTarget}>أزلنا المرفق من واجب. هل لازم يختفي من الواجب الثاني؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> ملف تدريب واحد مرتبط بواجبين اصطناعيين. المواصفة بتقول إن «أزل المرفق من هذا الواجب» تفكّ الربط عن الواجب الأول فقط، وتترك الملف متاحًا للثاني. بعد التأكيد، قراءة جديدة للواجب الأول أظهرت قائمة مرفقات فاضية.</p>
        <dl className={styles.concepts}>
          <div><dt>الواجب الأول</dt><dd>فحص إزالة الربط من الواجب الأول نجح في المثال. غياب المرفق من قائمته ما بيثبت إن الملف انحذف.</dd></div>
          <div><dt>الواجب الثاني</dt><dd>ما قرأنا مرفقات الواجب الثاني ولا نزّلنا الملف منه؛ بقاء المرفق قابلًا للفتح لم يُفحص. إذا ظهر الرابط لكن التنزيل ما اشتغل، افصل فحص وجود الرابط عن فحص فتح محتوى الملف.</dd></div>
        </dl>
        <p>في مشروعك اختبر على واجبين وملف اصطناعي ضمن بيئة معزولة، بس إذا المواصفة بتسمح بإعادة استخدام المرفق. اقرأ المعرّفين بشكل مستقل ومن حساب مخوّل. ما تستخدم حذفًا عامًا لإثبات إزالة الربط، وما نفّذنا حذفًا أو تنزيلًا حقيقيًا في المثال.</p>
        <section className={styles.traceTakeaways} aria-labelledby="integration-cancel-replacement">
          <h4 id="integration-cancel-replacement">الملف البديل صار جاهزًا. شو بيضل بعد إلغاء التعديل؟</h4>
          <p><strong>مثال افتراضي مستقل:</strong> الواجب مربوط بالملف <bdi dir="ltr"><code>ATT-21</code></bdi>. الطالب اختار ملفًا ثانيًا بنفس الاسم؛ الرفع المؤقّت أعطاه معرّف <bdi dir="ltr"><code>ATT-22</code></bdi>. حسب مواصفة المثال، تبديل المرفق يحتاج تأكيد تعديل الواجب. الطالب ضغط «إلغاء التعديل» قبل التأكيد.</p>
          <p>المتوقّع إن يبقى <bdi dir="ltr"><code>ATT-21</code></bdi> مرتبطًا، وإن ما يرتبط <bdi dir="ltr"><code>ATT-22</code></bdi> بالواجب. ما بكفي ترجع تفتح القائمة وتشوف نفس اسم الملف؛ اقرأ المعرّفات لنفس الواجب من خدمة الاختبار بعد الإلغاء. ولو بدك تفحص الوصول للمرفق القديم، افتحه بحساب مخوّل ضمن البيئة المعزولة.</p>
          <p>عدم ربط البديل ما بيثبت إن الملف المؤقّت انحذف. إذا للمشروع قاعدة تنظيف للملفات المؤقتة، افحصها بشكل منفصل ببيانات اصطناعية، بدون حذف عام. فحص الإلغاء وقراءة المرفق القديم لم يُنفّذا في هذا المثال.</p>
          <a href="#integration-review-template" className={styles.secondary}>افتح قالب توثيق الإلغاء والمرفق الباقي</a>
        </section>
        <a href="#integration-review-template" className={styles.secondary}>وثّق نتيجة إزالة الربط لكل واجب</a>
      </details>
      <section className={styles.traceTakeaways} aria-labelledby="integration-late-attachment">
        <h4 id="integration-late-attachment">وصل نجاح الرفع بعد ما الطالب اختار ملفًا ثانيًا</h4>
        <p><strong>مثال افتراضي منفصل:</strong> الطالب اختار ملف التدريب «المسودة» وبدأ رفعه مؤقّتًا، ثم اختار «النسخة النهائية» بدلًا منه قبل الربط بالواجب. وصل تأكيد رفع <bdi dir="ltr"><code>FILE-A</code></bdi> للملف الأول، بينما طلب <bdi dir="ltr"><code>FILE-B</code></bdi> للثاني لسه ما اكتمل. ولا واحد انربط بالواجب في هاي اللحظة.</p>
        <p><strong>شو نعرض؟</strong> نجاح رفع الأول يخصّ <bdi dir="ltr"><code>FILE-A</code></bdi> فقط. خَلّي «النسخة النهائية» هي الاختيار الحالي بحالة «جارٍ الرفع»، مش «جاهزة». لا ترجع تختار الأول تلقائيًا ولا تربطه عند وصول ردّه. بقاء الملف الأول مؤقتًا أو حذفه ما بنعرفه من تغيير الاختيار وحده.</p>
        <p><strong>كيف تفحص؟</strong> في بيئة اختبار مع ملفين اصطناعيين، ثبّت ترتيب الاختيارين والردّين. بعد اكتمال رفع الثاني وتأكيد الربط المطلوب، اقرأ مرفقات نفس الواجب وتحقّق من معرّف الملف المرتبط، مش من علامة نجاح الرفع. اكتمال رفع الثاني والربط والقراءة لم تُنفّذ في المثال.</p>
        <a href="#integration-review-template" className={styles.secondary}>سجّل تبديل الملف قبل وصول الرد في القالب</a>
      </section>
      <ReturnToExample target="integration-partial-save" />
    </section>
    <details className={styles.releaseAnswer}>
      <summary>ردّ الإعادة رجّع نفس المعرّف. هل تأكّدنا إنه ما في سجل مكرّر؟</summary>
      <p><strong>مثال افتراضي في بيئة اختبار معزولة:</strong> عقد الحفظ بيسمح بإعادة نفس الطلب مرة واحدة بنفس معرّف العملية ومن دون تغيير البيانات. الردّان أشارا للواجب <bdi dir="ltr"><code>HW-52</code></bdi>، والقائمة عرضت صفًا واحدًا ضمن الفلتر النشط.</p>
      <dl className={styles.concepts}>
        <div><dt>شو ثبت؟</dt><dd>الردّان أشارا لنفس المعرّف، والواجهة أظهرت صفًا واحدًا. فحص عدم التكرار في التخزين لم يُنفّذ؛ الفلتر أو الصفحة ممكن يخفوا سجلًا ثانيًا.</dd></div>
        <div><dt>كيف تتحقّق؟</dt><dd>ابدأ من بيانات اختبار معروفة. بعد التجربة المصرّح بها، استخدم قراءة مستقلة تشمل كل سجلات نفس العملية أو علامة الاختبار، مش قراءة <bdi dir="ltr"><code>HW-52</code></bdi> لحاله. قارن المعرّفات والعدد قبل وبعد. إذا القراءة جزئية أو متعذّرة، سجّل إن عدم التكرار غير مؤكّد.</dd></div>
      </dl>
      <p>ما تعِد إرسال حفظ حقيقي لمجرّد إن الرد ضاع. هاي تجربة محدّدة بعقد خدمة الاختبار، والقراءة المستقلة المقترحة لم تُنفّذ في المثال.</p>
    </details>
    <section className={styles.traceTakeaways} aria-labelledby="integration-saved-stale-list">
      <h3 id="integration-saved-stale-list" tabIndex={-1} className={styles.jumpTarget}>مثال افتراضي: القراءة رجّعت التعديل، لكن القائمة عرضت القيمة القديمة</h3>
      <p>في بيئة اختبار معزولة، عدّل الطالب موعد الواجب الاصطناعي <bdi dir="ltr"><code>HW-42</code></bdi> من الاثنين للأربعاء. قراءة مستقلة من مصدر التخزين لنفس المعرّف أكّدت الأربعاء. بعد الحفظ، ردّ طلب القائمة احتوى الأربعاء لنفس الواجب، لكن الصف على الشاشة ظل يعرض الاثنين.</p>
      <p><strong>سجّل نتيجتين:</strong> حفظ الموعد تأكّد في المثال. عرض الموعد المحدّث فشل؛ الشرط كان ظهور الأربعاء من دون تحديث يدوي للصفحة. لا تعِد إرسال التعديل لمجرّد إن الصف عرض الاثنين.</p>
      <p><strong>وين تبدأ الفحص؟</strong> بما إن آخر ردّ للقائمة فيه القيمة الصحيحة، راجع كيف انعكس هالرد على الصف. لو ردّ القائمة نفسه فيه الاثنين، افصل مشكلة القراءة عن العرض وراجع مصدر الرد قبل ما تلوم الواجهة. الدليل ما بيثبت سببًا محددًا، وهذا مثال تعليمي مش نتيجة تشغيل لمشروعك.</p>
      <ReturnToExample target="integration-saved-stale-list" />
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="integration-late-account-read">
      <h3 id="integration-late-account-read" tabIndex={-1} className={styles.jumpTarget}>مثال افتراضي: وصل ردّ حساب سابق بعد تبديل الهوية</h3>
      <p>نفترض حسابين تدريبيين لهما الدور نفسه، لكن كل واحد يرى واجباته فقط. المعرفات في المثال اصطناعية. عقد العرض: عند الخروج من الحساب تُزال بياناته الخاصة من الواجهة، وما يُعرض بعد الدخول للحساب الثاني يخص هويته الحالية وحدها.</p>
      <dl className={styles.concepts}>
        <div><dt>قبل التبديل</dt><dd>الحساب <bdi dir="ltr"><code>ST-A</code></bdi> يرى واجبه <bdi dir="ltr"><code>HW-A</code></bdi> من قراءة سابقة. يرسل قراءة تحديث <bdi dir="ltr"><code>READ-A</code></bdi> لقائمته، لكن نؤخر اكتمال الرد عمدًا في اختبار معزول.</dd></div>
        <div><dt>بعد التبديل</dt><dd>يخرج A ويدخل <bdi dir="ltr"><code>ST-B</code></bdi> في نفس تبويب التدريب. قراءة <bdi dir="ltr"><code>READ-B</code></bdi> ترجع أولًا بالواجب <bdi dir="ltr"><code>HW-B</code></bdi> ويظهر وحده.</dd></div>
        <div><dt>الرد المتأخر</dt><dd>يصل رد READ-A الذي كان صحيحًا عند بدء الطلب، وفيه <bdi dir="ltr"><code>HW-A</code></bdi>. نفترض أن الواجهة استبدلت القائمة الحالية به. شرط عزل العرض فشل في المثال، حتى لو الخدمة فحصت الإذن بشكل صحيح لكل طلب عند إرساله.</dd></div>
      </dl>
      <p><strong>شو نفحص بعد التصحيح؟</strong> عند تغيير سياق الهوية امسح الصفوف والاختيارات والحالة الخاصة بالسياق السابق. اربط كل قراءة بسياق دخولها وبالمحاولة الحالية، وافحص التطابق قبل تحديث الصفوف أو الخطأ أو التحميل. الإلغاء مفيد لتقليل العمل لكنه وحده مش دليل إن ردًا قديمًا لن يصل. حتى الرجوع لنفس الحساب بعد خروج ودخول جديد يحتاج سياقًا جديدًا، مش مقارنة اسم الحساب فقط.</p>
      <p>اضبط الترتيب نفسه: اختبر إزالة بيانات A فور الخروج، ثم ظهور HW-B بعد رده كحالة ضابطة، ثم وصول نجاح A بعده أو خطأ A في جولة مستقلة. افحص أيضًا وصول A بينما B لسه ينتظر: لا تظهر بيانات A، ولا تنتهِ حالة تحميل B بسبب الرد القديم. المتوقّع بعد ردّ B بقاء HW-B وحده، وعدم تغيّر حالة B بسبب خطأ A. افحص أن الاستعلامات المخبّأة وصلاحيات الخادم تُختبر بصورة مستقلة؛ منع العرض القديم لا يثبت عزل التخزين المؤقت أو صلاحيات الخدمة.</p>
      <p>هذا تصميم اختبار ونتيجة افتراضية، لم نسجّل دخولًا أو نرسل قراءة لخدمة فعلية. استخدم حسابات وملفات اختبار اصطناعية مصرّحًا بها فقط؛ وثّق ترتيب الأحداث ومعرّفات التدريب، لا رموز الجلسة أو بياناتًا خاصة. اكتب «لم يُفحص» إذا لم تُجرّب المسار.</p>
      <p>لو بدك تبدأ بدون خدمة حقيقية، شغّل مختبر <bdi dir="ltr"><code>session_switch_lab.mjs</code></bdi> من الموضوع 45؛ هو نموذج حالة محلي مضبوط، وبعده جرّب شاشة مشروعك واكتب دليل الواجهة من هناك بدل نقل مخرجات النموذج كدليل مصادقة أو واجهة.</p>
      <div className="flex flex-wrap gap-2">
        <a href="/learn/frontend-backend-integration#integration-session-switch-proof" className={styles.secondary}>شغّل مختبر تبديل الجلسة المحلي</a>
        <a href="/learn/auth-permissions#auth-cache-scope-proof" className={styles.secondary}>افصل فحص صلاحيات ومخبأ الحسابين</a>
        <a href={`#${INTEGRATION_BLANK_ID}`} className={styles.secondary}>وثّق سياق الهوية وترتيب الردود في القالب الفارغ</a>
      </div>
      <ReturnToExample target="integration-late-account-read" />
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="integration-optional-date">
      <h3 id="integration-optional-date" tabIndex={-1} className={styles.jumpTarget}>مثال افتراضي: غيّرت العنوان، ليش اختفى الموعد؟</h3>
      <p>في واجب تجريبي موعده الأربعاء. بعقد التعديل الجزئي لهذا المثال، عدم إرسال حقل الموعد يعني «اترك الموعد كما هو». إرسال <code dir="ltr">null</code> مسموح فقط إذا اختار الطالب «إزالة الموعد» بوضوح. هاي قاعدة المثال وليست اتفاقًا عامًا لكل خدمة.</p>
      <dl className={styles.concepts}>
        <div><dt>تعديل العنوان فقط</dt><dd>أرسل العنوان الجديد بدون حقل <code dir="ltr">dueDate</code>. المتوقّع: العنوان يتغيّر، والأربعاء يظل محفوظًا.</dd></div>
        <div><dt>إزالة الموعد عن قصد</dt><dd>على سجل تجريبي يبدأ بنفس الحالة، اختَر «إزالة الموعد» وأرسل <code dir="ltr">{'{"dueDate":null}'}</code>. المتوقّع: الموعد ينمسح، والعنوان يظل كما هو.</dd></div>
      </dl>
      <p>افحص محتوى الطلب، ثم اقرأ نفس السجل بعد التعديل وقارن قيمتي العنوان والموعد. نجاح الرد وحده ما بثبت إن الحقل اللي ما عدّلته بقي كما هو. إذا الموعد إلزامي أو معنى الحقل غير محسوم في مشروعك، احسم العقد قبل ما تعتمد هذا التصرّف. هذا تصميم فحص؛ النتيجة «لم يُشغّل» قبل تجربته.</p>
      <ReturnToExample target="integration-optional-date" />
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="integration-row-error-identity">
      <h3 id="integration-row-error-identity" tabIndex={-1} className={styles.jumpTarget}>خطأ الصف الأول وصل بعد ما صار الصف الثاني</h3>
      <p><strong>مثال افتراضي مستقل:</strong> الطالب جهّز مسودة واجب فيها بندان اصطناعيان. أرسل الطلب <bdi dir="ltr"><code>REQ-ROW-7</code></bdi> بترتيب <bdi dir="ltr"><code>ROW-A, ROW-B</code></bdi>. كمية A صفر (غير مسموحة بعقد المثال)، وكمية B اثنتان. المسودة بتسمح بتبديل ترتيب البنود أثناء الانتظار، فصار B أولًا وA ثانيًا.</p>
      <dl className={styles.concepts}>
        <div><dt>الرد مرتبط بالطلب المرسل</dt><dd>الخدمة رفضت الدفعة ورجّعت خطأ <bdi dir="ltr"><code>items[0].quantity</code></bdi>. الفهرس يبدأ من صفر ويشير للبند الأول في الطلب المرسل: A. لو طبّقناه على ترتيب الشاشة الحالي، رح نعلّم B بالخطأ.</dd></div>
        <div><dt>إذا تبدّل الترتيب فقط</dt><dd>احتفظ بربط مواضع الطلب بهويات ثابتة محليّة للبنود وقت الإرسال. بعد وصول الرد، اربط الخطأ بالبند A وحقل الكمية، مش بموقعه الحالي. لا تغيّر ترتيب مسودة الطالب.</dd></div>
        <div><dt>إذا صحّح الطالب كمية A أو حذفه أثناء الانتظار</dt><dd>الردّ ما زال رفضًا للمحاولة السابقة. لا تعرضه كخطأ في القيمة الجديدة أو تنقله لصف آخر. اترك المسودة الحالية غير محفوظة، ووضّح أن الرد يخصّ نسخة سابقة من المدخلات. صلاحية المسودة الحالية تحتاج فحصًا جديدًا؛ لا تُرسلها تلقائيًا.</dd></div>
      </dl>
      <p><strong>كيف تفحص؟</strong> في بيئة اختبار معزولة اضبط ترتيب الأحداث بدل انتظار بطء شبكة عشوائي: أرسل المسودة، بدّل ترتيبها، ثم أطلق ردّ الرفض. كرّرها مع تصحيح A أو حذفه. سجّل معرّف الطلب، هويات الصفوف والقيم وقت الإرسال وعند الرد، والصف الذي حمل الخطأ. عقد هذا المثال يرفض كتابة أي بند عند وجود خطأ، لكن عدم الكتابة يحتاج قراءة مستقلة مرتبطة بالمحاولة. فحص الخدمة والواجهة والتخزين لم يُنفّذ في المثال.</p>
      <a href={`#${INTEGRATION_BLANK_ID}`} className={styles.secondary}>وثّق موضع الخطأ وهوية البند في القالب الفارغ</a>
      <ReturnToExample target="integration-row-error-identity" />
    </section>
    <section className={styles.traceTakeaways} aria-labelledby={INTEGRATION_FIELD_PATCH_ID}>
      <h3 id={INTEGRATION_FIELD_PATCH_ID} tabIndex={-1} className={styles.jumpTarget}>حقلان من تبويبين: شو بضيع لما تحفظ سجلًا قديمًا؟</h3>
      <FieldUpdateComparison />
      <RecordVersionLab />
      <a href={`#${INTEGRATION_BLANK_ID}`} className={`${styles.secondary} no-print`}>وثّق نتيجة كل حقل في القالب الفارغ</a>
      <div className={styles.evidenceSheetActions}>
        <a href="/learn/backend-architecture-api-contracts#api-field-update-contract" className={styles.secondary}>ارجع لعقد تحديث الحقل في موضوع 40</a>
        <a href="/learn/frontend-backend-integration#integration-field-update-check" className={styles.secondary}>ارجع لخطة فحص التكامل في موضوع 45</a>
      </div>
      <ReturnToExample target={INTEGRATION_FIELD_PATCH_ID} />
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="integration-no-content-edit">
      <h3 id="integration-no-content-edit" tabIndex={-1} className={styles.jumpTarget}>مثال افتراضي: التعديل نجح، بس الرد ما فيه جسم</h3>
      <p>الطالب عدّل عنوان واجب موجود بمعرّف اصطناعي <bdi dir="ltr"><code>HW-204</code></bdi>. عقد التعديل في المثال بيستخدم <bdi dir="ltr"><code>204 No Content</code></bdi> عند النجاح. الواجهة حاولت تقرأ الجسم على إنه <bdi dir="ltr"><code>JSON</code></bdi> وعرضت «تعذّر الحفظ».</p>
      <dl className={styles.concepts}>
        <div><dt>افصل الرد عن النتيجة المرئية</dt><dd>الرد اللي وصل نجاح بلا جسم. فشل قراءة جسم غير موجود مش دليل إن الخادم رفض التعديل، ولا يعني إن قائمة الواجبات صارت فاضية. الواجهة خالفت عقد الرد في هذا المثال.</dd></div>
        <div><dt>اقرأ نفس السجل بدل إعادة الكتابة</dt><dd>لا تعِد إرسال التعديل لمجرد ظهور الرسالة. من بيئة اختبار معزولة، اقرأ الواجب بمعرّفه للتأكد من عنوانه، وافحص شو ظهر بالقائمة بعد ما الواجهة تعاملت مع الرد بشكل صحيح. إذا القراءة تعذّرت، سجّل إن القيمة النهائية غير مؤكّدة بالفحص.</dd></div>
      </dl>
      <p>إذا عقد مشروعك يتوقّع ردًّا بجسم مختلف، دوّن مخالفة العقد بدل افتراض إن كل تعديل لازم يرجع <bdi dir="ltr"><code>204</code></bdi>. هذا تصميم فحص، وقراءة السجل المقترحة لم تُنفّذ.</p>
      <div className={styles.evidenceSheetActions}>
        <a href="/glossary#term-http-204" className={styles.secondary}>اقرأ تعريف نجاح بلا محتوى</a>
        <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5" className={styles.secondary}>راجع مرجع HTTP للرد 204</a>
      </div>
      <ReturnToExample target="integration-no-content-edit" />
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="integration-save-accepted-not-complete">
      <h3 id="integration-save-accepted-not-complete" tabIndex={-1} className={styles.jumpTarget}>الخدمة ردّت «استلمنا الطلب». هل انحفظ الواجب؟</h3>
      <p><strong>مثال افتراضي مستقل:</strong> عقد مشروع التدريب يفصل بين استلام طلب الحفظ وبين اكتماله. الخدمة رجّعت معرّف طلب وأكدت إنّه بانتظار المعالجة. قراءة حالة نفس الطلب رجّعت «بانتظار المعالجة» أيضًا. ما شفنا نتيجة نهائية أو سجلًا محفوظًا مرتبطًا بالمحاولة.</p>
      <p>سجّل «الطلب مستلَم؛ الحفظ لم يتأكّد». ردّ الاستلام مش مثل غياب الرد، لكنه مش تأكيد حفظ. خلّي حالة الانتظار واضحة ولا تعِد إرسال الطلب تلقائيًا. إذا انتهت مهلة المتابعة بلا نتيجة نهائية، سجّل إن النتيجة غير مؤكّدة ضمن المهلة، مش إن الخدمة رفضت الحفظ.</p>
      <p>في بيئة اختبار، اربط الرد والمتابعة بمعرّف الطلب نفسه، وإذا أكدت الخدمة الاكتمال افحص قيمة السجل بقراءة منفصلة. فحص الاكتمال والقراءة لم يُنفّذ في المثال.</p>
      <section className={styles.traceTakeaways} aria-labelledby="integration-batch-item-status">
        <h4 id="integration-batch-item-status" tabIndex={-1} className={styles.jumpTarget}>الدفعة انتهت. هل كل واجباتها انحفظت؟</h4>
        <p><strong>مثال افتراضي منفصل:</strong> عقد الاستيراد التدريبي بيسمح بنتيجة مختلفة لكل بند. الدفعة فيها ثلاثة بنود اصطناعية. الحالة العامة «انتهت المعالجة». الأول معه تأكيد حفظ ومعرّف سجل، والثاني معه رفض لأن عنوانه ناقص، والثالث ما رجعت له نتيجة نهائية في التقرير المتاح.</p>
        <p>اعرض نتيجة كل بند: «١ مؤكّد من رد الخدمة، ١ مرفوض، و١ نتيجته غير مؤكّدة». حالة الدفعة ما بتعوّض النتيجة الناقصة. لا تعِد إرسال الدفعة كلها؛ ممكن تكرّر الواجب الأول. خلّي تصحيح البند المرفوض قرارًا مستقلًا، وافحص حالة البند المجهول قبل أي إعادة.</p>
        <p>في اختبارك، طابق البنود بنتائجها باستخدام معرّف كل بند، واقرأ السجل المؤكّد وتحقّق من قيمته بشكل مستقل. إذا بدك تثبت إن البند المرفوض ما خلّف سجلًا، افحصه بشكل منفصل. هاي خطة تحقق؛ ما شغّلنا استيرادًا أو قراءة فعلية.</p>
        <a href="#integration-review-template" className={`${styles.secondary} no-print`}>افتح قالب توثيق نتائج الدفعة</a>
      </section>
      <section className={styles.traceTakeaways} aria-labelledby="integration-parallel-write-rejection">
        <h4 id="integration-parallel-write-rejection" tabIndex={-1} className={styles.jumpTarget}>وعد الدفعة انرفض. هل الطلب الثاني توقّف؟</h4>
        <p><strong>مثال افتراضي مستقل:</strong> عقد تطبيق الواجبات التدريبي يسمح بحفظ بندين مستقلّين، بدون ضمان معاملة واحدة. الواجهة بدأت عمليتي حفظ اصطناعيتين <bdi dir="ltr"><code>REQ-A</code></bdi> و<bdi dir="ltr"><code>REQ-B</code></bdi>، وتنتظر وعودهما باستخدام <bdi dir="ltr"><code>Promise.all</code></bdi>. دالة الطلب في المثال تحوّل رد الرفض من الخدمة إلى Promise مرفوض.</p>
        <dl className={styles.concepts}>
          <div><dt>عند أول رفض</dt><dd>الخدمة رفضت عنوان البند أ، ووعده انرفض، فانتقل الوعد المجمّع لمسار الخطأ. طلب ب لسه بلا نتيجة نهائية. ما بنعرض «فشل البندان»؛ رفض Promise.all لا يلغي تلقائيًا الوعود الأخرى أو الكتابة بالخدمة.</dd></div>
          <div><dt>بعد وصول نتيجة ب</dt><dd>وصل تأكيد للبند ب مرتبط بـ<bdi dir="ltr"><code>REQ-B</code></bdi>، وقراءة مستقلة في المثال رجّعت السجل <bdi dir="ltr"><code>HW-B</code></bdi> بالقيمة المتوقّعة. عندها اعرض «أ: مرفوض، ب: تأكّد حفظه». ما تنفّذ إعادة الدفعة كلها بناءً على الرفض الأول. إذا بقيت نتيجة ب مجهولة، خلّيها مجهولة وافحص سجلها قبل أي إعادة.</dd></div>
          <div><dt>شو تفحص في مشروعك؟</dt><dd>اضبط ترتيب ردود اصطناعية في اختبار الواجهة: رفض أ أولًا وب قيد الانتظار، وبعده تأكيد ب. افصل حالة الوعد المجمّع عن حالة كل طلب. ممكن تراقب نتائج الوعود كلٌّ على حدة مثل <bdi dir="ltr"><code>Promise.allSettled</code></bdi>؛ اكتمال الوعود مش ضمان لنجاح كل طلب أو لحفظه فعليًا. افحص القراءة المرتبطة بكل معرّف في بيئة اختبار معزولة. إذا المطلوب حفظ ذري للجميع أو لا شيء، هاي حالة عقد مختلفة تحتاج فحص الخادم والتخزين.</dd></div>
        </dl>
        <p>السلوك الموصوف افتراضي داخل هذا الشرح. ما أرسلنا طلبات ولا أعدنا حفظًا حقيقيًا. رجوع الدالة أو رفضها لا يكفي لمعرفة حالة المهمة: جرّب مختبر TypeScript المحلي أولًا لتشوف الفرق بين بدء المهمة وانتظارها.</p>
        <div className={styles.evidenceSheetActions}>
          <a href="/learn/frontend-backend-integration#integration-parallel-read-proof" className={styles.secondary}>جرّب رفض وعد مع بقاء قراءة ثانية معلّقة (بدون كتابة)</a>
          <a href="/learn/typescript-types#ts-async-callback-proof" className={styles.secondary}>جرّب مختبر TypeScript لانتظار اكتمال الدوال</a>
          <a href={`#${INTEGRATION_BLANK_ID}`} className={styles.secondary}>وثّق نتيجة كل طلب بعد الرفض الأول في القالب الفارغ</a>
          <a href="#integration-optimistic-rollback-scope" className={styles.secondary}>ماذا لو تراجع عرض التعديل الناجح بسبب رفض الآخر؟</a>
        </div>
      </section>
      <section className={styles.traceTakeaways} aria-labelledby="integration-optimistic-rollback-scope">
        <h4 id="integration-optimistic-rollback-scope" tabIndex={-1} className={styles.jumpTarget}>رجّعنا التعديل المرفوض. ليش اختفى تعديل ناجح من القائمة؟</h4>
        <p><strong>مثال افتراضي مستقل:</strong> واجب أ عنوانه «واجب أ القديم» وواجب ب عنوانه «واجب ب القديم». عقد التدريب يسمح بتعديلهما بشكل مستقل. الواجهة تحتفظ بلقطة القائمة قبل التعديل أ، وتعرض عنوان «واجب أ الجديد» مؤقتًا بانتظار <bdi dir="ltr"><code>EDIT-A</code></bdi>. بعدها بدأ تعديل ب بطلب <bdi dir="ltr"><code>EDIT-B</code></bdi>.</p>
        <dl className={styles.concepts}>
          <div><dt>ب ينجح أولًا</dt><dd>تأكيد ب وقراءة مرتبطة بنفس الواجب في المثال أعادا «واجب ب الجديد». أ لسه بانتظار الرد. الواجهة تُظهر عنوان ب الجديد كقيمة مؤكدة.</dd></div>
          <div><dt>أ يُرفض لاحقًا</dt><dd>الخدمة ترفض تعديل أ صراحة. نفترض أن قراءة منفصلة تؤكد أن أ ظلّ على عنوانه القديم وأن ب ما زال بعنوانه الجديد. لو معالج خطأ أ استبدل القائمة كلها بلقطة البداية، يرجّع ب أيضًا لعنوانه القديم على الشاشة، رغم أن حفظ ب بقي مؤكدًا.</dd></div>
          <div><dt>شو ثبت؟</dt><dd>في المثال، فشل تعديل أ ونجح تعديل ب من دليل القراءة. شرط اتساق العرض فشل: تراجع واجهة أ أخفى التعديل الناجح لب. مش دليل إن الخادم رجّع حفظ ب، وما نعيد كتابة ب أو نحذف سجله لمجرد أن الواجهة قديمة.</dd></div>
          <div><dt>شو نختبر بعد التصحيح؟</dt><dd>احتفظ بهوية كل طلب والسجل الذي يخصّه، وميّز آخر قيمة مؤكدة عن التعديل المؤقت. عند رفض صريح، تراجع فقط عن أثر المحاولة المرفوضة إذا لسه هي المعروضة، أو أعد بناء العرض من القراءة المعتمدة مع إبقاء التعديلات المعلقة منفصلة. خلّي نص أ المرفوض قابلًا للمراجعة، وما تغيّر قيمة ب المؤكدة. لو تداخل تعديلان على نفس السجل أو غاب الرد، تحتاج عقد تعارض أو قراءة متابعة؛ عكس آخر قيمة قديمة بشكل أعمى مش ضمان.</dd></div>
        </dl>
        <p>اختبر ترتيب وصول الردود نفسه بمصدر اصطناعي مضبوط، وقارن عنوان كل معرّف في القائمة والقراءة المستقلة قبل رفض أ وبعده. جرّب أيضًا عكس ترتيب الردود كحالة مستقلة. هذا المثال مكتوب فقط؛ لم نُنفّذ طلبات HTTP أو كتابة قاعدة بيانات أو فحص مشروع فعلي.</p>
        <div className={styles.evidenceSheetActions}>
          <a href="/learn/react-components-state#react-nested-state-proof" className={styles.secondary}>راجع الفرق بين لقطة الحالة وتحديث الصف في React</a>
          <a href="#integration-parallel-write-rejection" className={styles.secondary}>ارجع لمثال استقلال نتائج الطلبات</a>
          <a href={`#${INTEGRATION_BLANK_ID}`} className={styles.secondary}>وثّق نطاق التراجع وحالة كل سجل في القالب الفارغ</a>
        </div>
      </section>
      <section className={styles.traceTakeaways} aria-labelledby="integration-cancellation-accepted">
        <h4 id="integration-cancellation-accepted" tabIndex={-1} className={styles.jumpTarget}>وصل طلب الإلغاء. هل الحفظ انلغى فعلًا؟</h4>
        <p><strong>مثال افتراضي مستقل:</strong> تطبيق التدريب بيسمح بطلب إلغاء حفظ قبل اكتماله. الطالب طلب إلغاء عملية الحفظ <bdi dir="ltr"><code>REQ-41</code></bdi>، والخدمة ردّت «استلمنا طلب الإلغاء» فقط. هاد الرد ما بحسم مين اكتمل أول: الحفظ أو الإلغاء.</p>
        <dl className={styles.concepts}>
          <div><dt>عند استلام طلب الإلغاء</dt><dd>اعرض «الإلغاء قيد المعالجة»، وما تعرض «أُلغي الحفظ» قبل نتيجة نهائية مرتبطة بهالطلب.</dd></div>
          <div><dt>بعد المتابعة في المثال</dt><dd>الحالة النهائية قالت «الإلغاء لم يُطبّق لأن الحفظ سبق واكتمل». الحالة ربطت العملية بالواجب <bdi dir="ltr"><code>HW-41</code></bdi>، وقراءة الواجب رجّعت العنوان الصحيح. سجّل فشل الإلغاء ونجاح الحفظ كنتيجتين منفصلتين، ولا تحذف الواجب تلقائيًا.</dd></div>
        </dl>
        <p>لو عقد مشروعك يسمح بإلغاء نهائي، افحص حالة صار فيها الإلغاء قبل الحفظ وحالة اكتمل فيها الحفظ قبله، ببيانات اصطناعية. اربط نتيجة الإلغاء وقراءة السجل بالعملية نفسها. إذا ما وصل غير رد الاستلام، اترك نتيجة الإلغاء غير مؤكّدة. هاي خطة فحص، مش نتيجة تشغيل خدمة حقيقية.</p>
        <a href="#integration-review-template" className={styles.secondary}>افتح قالب توثيق نتيجة طلب الإلغاء</a>
      </section>
      <ReturnToExample target="integration-save-accepted-not-complete" />
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="integration-archived-during-edit">
      <h3 id="integration-archived-during-edit" tabIndex={-1} className={styles.jumpTarget}>أرشفنا الواجب في تبويب، وفي التبويب الثاني لسه مسودة تعديل</h3>
      <p><strong>مثال افتراضي في بيئة اختبار معزولة:</strong> اتفقنا في التمرين إن الأرشفة بتخفي الواجب من قائمة النشط، لكن ما بتحذفه، وإن تعديل واجب مؤرشف لازم يُرفض. في التبويب الأول تأكّدت أرشفة الواجب الاصطناعي <bdi dir="ltr"><code>HW-81</code></bdi>. التبويب الثاني بقي مفتوحًا على مسودة موعد جديد من وقت ما كان الواجب نشطًا.</p>
      <dl className={styles.concepts}>
        <div><dt>نتيجة الحفظ من التبويب الثاني</dt><dd>الطلب انرفض لأن الواجب مؤرشف. خلي الموعد الجديد مسودة غير محفوظة مع سبب الرفض. ما تنشئ نسخة ثانية من الواجب وما ترجعّه للنشط كجزء من إعادة الحفظ.</dd></div>
        <div><dt>شو بتقول القائمتان؟</dt><dd>قراءة مستقلة ومصرّح بها لنفس المعرّف بتبيّن إن الواجب مؤرشف وموعده الأصلي ما تغيّر. غيابه من قائمة النشط متوقّع، مش دليل إن الواجب انحذف.</dd></div>
        <div><dt>كيف تفصل الفحوص؟</dt><dd>سجّل سبب الرفض، وشو ظلّ مسودة، والحالة والموعد من المصدر المصرّح به، وما ظهر أو ما ظهر من خلال فلتر النشط. إذا ما قرأت السجل، اكتب «الحالة بعد الرفض لم تُفحص» بدل الاستنتاج من القائمة لحالها. لو مشروعك بيسمح بإعادة التنشيط، خليها إجراء منفصل وفق القاعدة، مش أثر خفيّ لزر الحفظ.</dd></div>
      </dl>
      <p>النتائج للتعلّم؛ ما أرشفنا أو عدّلنا سجلات حقيقية.</p>
      <a href="#integration-review-template" className={styles.secondary}>افتح قالب توثيق الأرشفة أثناء التعديل</a>
      <ReturnToExample target="integration-archived-during-edit" />
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="integration-normalized-title">
      <h3 id="integration-normalized-title" tabIndex={-1} className={styles.jumpTarget}>النص تغيّر عند الحفظ. هل هذا مسموح؟</h3>
      <p><strong>مثال افتراضي:</strong> عقد الحفظ بيحذف المسافات من طرفَي عنوان الواجب فقط، وبيترك المسافات اللي داخل العنوان. الرمز <bdi dir="ltr"><code>␠</code></bdi> بيمثّل مسافة واحدة في الشرح؛ مش حرف بينرسل للخدمة.</p>
      <dl className={styles.concepts}>
        <div><dt>النص الذي أُرسل</dt><dd><bdi dir="ltr"><code>␠Read␠␠chapter␠</code></bdi></dd></div>
        <div><dt>المتوقّع من القاعدة</dt><dd><bdi dir="ltr"><code>Read␠␠chapter</code></bdi>. حذف الأطراف مطابق، حتى لو النتيجة مش نسخة حرفية من المدخل.</dd></div>
        <div><dt>ما رجع من قراءة السجل</dt><dd><bdi dir="ltr"><code>Read␠chapter</code></bdi>. نقصت مسافة داخلية، فالقراءة خالفت الشرط رغم نجاح ردّ الحفظ.</dd></div>
      </dl>
      <p>جهّز الأحرف المتوقّعة من القاعدة قبل تشغيل الاختبار، وقارن نص الحقل المقروء من نفس المعرّف بدون تعديل النصّين داخل الاختبار. طيّ المسافات في الواجهة ممكن يخلّي العنوانين يبينوا نفس الشي؛ شكل الصف مش دليل على نفس القيمة. إذا القاعدة مش مكتوبة، وثّق الفرق كسؤال قبل اعتبار أي تحويل متوقّع. ما شغّلنا خدمة حفظ في المثال.</p>
      <section className={styles.traceTakeaways} aria-labelledby="integration-whitespace-only-title">
        <h4 id="integration-whitespace-only-title">العنوان فيه أحرف مسافة فقط. هل يُقبل كعنوان؟</h4>
        <p><strong>مثال افتراضي مستقل:</strong> حسب عقد هذا التطبيق، الخادم يشيل المسافات من طرفَي العنوان وبعدين يفحص إذا ظلّ غير فارغ. إرسال ثلاث مسافات عادية <bdi dir="ltr"><code>␠␠␠</code></bdi> يصير عنوانًا فارغًا بعد التحويل؛ المتوقّع رفضه برسالة واضحة وعدم إنشاء سجل.</p>
        <p>قارن الحالتين بنفس الشروط: ثلاث مسافات فقط، وعنوان «قراءة» محاط بمسافة من كل طرف. العنوان الثاني متوقّع ينحفظ بقيمة «قراءة». لا تكتفِ بإثبات إن نص الإدخال قبل التحويل كان طوله أكبر من صفر، ولا تعتبر رسالة الرفض دليلًا على عدم الكتابة.</p>
        <p>في بيئة اختبار معزولة، اربط كل محاولة ببيانات اصطناعية تقدر تميّزها. تحقّق من سبب الرفض ومن عدم وجود سجل للمحاولة الأولى، واقرأ القيمة الفعلية للسجل الثاني. هدول نتائج متوقعة، وفحص الحفظ ما انشغّل في المثال.</p>
        <a href="#integration-review-template" className={styles.secondary}>افتح قالب توثيق العنوان بعد التحويل</a>
      </section>
      <ReturnToExample target="integration-normalized-title" />
    </section>
    <details className={styles.releaseAnswer}>
      <summary>الواجب مش ظاهر لحساب الطالب. هل الحفظ فشل؟</summary>
      <p><strong>مثال افتراضي:</strong> في بيئة اختبار معزولة، أرسل المعلّم واجبًا اصطناعيًا لمجموعة «أ». ردّ الحفظ ما وصل، وبحساب طالب من مجموعة «ب» الواجب مش ظاهر. قاعدة التمرين بتقول إن عرض الطالب محدود بمجموعته.</p>
      <dl className={styles.concepts}>
        <div><dt>شو بتثبت شاشة الطالب؟</dt><dd>الواجب ما ظهر لحساب مجموعة «ب». هاي ملاحظة عن العرض بهذا الدور، مش دليل إن الحفظ فشل أو إن التخزين فاضي.</dd></div>
        <div><dt>وين تتأكّد من الحفظ؟</dt><dd>اطلب قراءة مستقلة مصرح بها من بيئة الاختبار واربط نتيجتها بمعرّف محاولة الحفظ الأصلية. إذا تأكّد وجود نفس الواجب للمجموعة «أ»، سجّل نتيجة التخزين ونتيجة العرض كتحقّقين منفصلين. إذا ما قدرت تقرأ أو تربط النتيجة، اكتب «الحفظ غير مؤكّد».</dd></div>
      </dl>
      <p>لا تعِد إرسال الحفظ بسبب القائمة الفاضية، ولا تغيّر صلاحيات حساب الطالب عشان تمرّر الفحص. هاي خطة تحقق؛ القراءة المستقلة لم تُنفّذ في المثال.</p>
    </details>
    <a href={`#${SAVE_VALUE_WITHOUT_REQUEST_ID}`} className={`${styles.secondary} no-print`}>راجع مثال قيمة مطابقة وطلب غير مؤكّد</a>
    <section className={styles.traceTakeaways} aria-labelledby={INTEGRATION_BLANK_ID}>
      <h3 id={INTEGRATION_BLANK_ID} tabIndex={-1} className={styles.jumpTarget}>نص قالب مراجعة رحلة الحفظ الفارغ</h3>
      <MarkdownTemplateCopy practiceHref="#lab-title" id="integration-review-template" template={PRODUCTION_WORKSHEET_TEXT[14]} filename="integration-review.md" />
      <a href={`#${INTEGRATION_FIRST_REPORT_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لمثال أول تقرير رحلة حفظ</a>
    </section>
    <a href="#integration-batch-item-status" className={`${styles.secondary} no-print mt-2`}>راجع مثال نتائج البنود داخل الدفعة</a>
    <a href="#integration-attachment-format" className={`${styles.secondary} no-print mt-2`}>راجع مثال التحقق من صيغة المرفق</a>
  </details>;
}
