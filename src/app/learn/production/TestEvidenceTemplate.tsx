import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { QA_FIRST_CARD_ID, QA_CANCEL_RETRY_ID, QA_SORT_LATE_RESULT_ID, QA_SORT_STABILITY_ID, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

export function TestEvidenceTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={TEST_EVIDENCE_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق أدلة الاختبار</summary>
    <OpenDetailsFragment prefix={TEST_EVIDENCE_WORKSHEET_ID} openBeforeNavigation />
    <p>انسخه إلى <code dir="ltr">qa-evidence.md</code>. استعمل بطاقة لكل حالة حتى ما تنسب للردّ التمثيلي دليلًا عن قاعدة البيانات. الرفض المتوقّع ينجح كاختبار فقط إذا طابق النتيجة المطلوبة.</p>
    <a href="#qa-evidence-blank" className={`${styles.secondary} no-print mt-2`}>انتقل مباشرة لنص القالب الفارغ</a>
    <details className={styles.releaseAnswer}>
      <summary>القالب طويل؟ ابدأ ببطاقة حالة وحدة</summary>
      <section className={styles.traceTakeaways} aria-labelledby={QA_FIRST_CARD_ID}>
        <h3 id={QA_FIRST_CARD_ID} tabIndex={-1} className={styles.jumpTarget}>أول بطاقة: من قاعدة صغيرة إلى خطة فحص</h3>
        <p>ارجع لحالة «قاعدة الاسم» من التمرين. مش مطلوب تعبّي كل سطر شرطي في القالب لكل حالة؛ اكتب الأساس، وأضف الحقول اللي إلها علاقة بالادعاء اللي بدك تختبره.</p>
        <dl className="mt-2 space-y-2 text-sm leading-7">
          <div><dt className="font-bold">معرّف الحالة والادّعاء</dt><dd><bdi dir="ltr"><code>QA-UNIT-TITLE-01</code></bdi> · الدالّة ترفض عنوان واجب مكوّن من مسافات فقط.</dd></div>
          <div><dt className="font-bold">الإصدار والبيئة</dt><dd>اكتب معرّف نسختك وأداة الاختبار وتاريخ التشغيل الفعلي. في هاي الخطة التدريبية ما عنا تشغيل مسجّل.</dd></div>
          <div><dt className="font-bold">المستوى والأجزاء المتصلة</dt><dd>اختبار وحدة للدالّة وحدها؛ ما في متصفح أو خدمة أو قاعدة بيانات. هون معرّف سجل من قاعدة البيانات «لا ينطبق» على هذه الحالة.</dd></div>
          <div><dt className="font-bold">المدخل والخطوة</dt><dd>مرّر للدالّة نصًا من ثلاث مسافات عادية. لا تغيّر المدخل بعد ما تشوف الرد.</dd></div>
          <div><dt className="font-bold">المتوقّع من القاعدة قبل التشغيل</dt><dd>ترجع الدالّة «الاسم مطلوب». هاي نتيجة متوقّعة، مش نتيجة مرصودة.</dd></div>
          <div><dt className="font-bold">المشاهَد وحالة الاختبار</dt><dd>لم يُنفّذ. لا تكتب «نجح» لمجرّد إنك عارف الجواب المتوقَّع.</dd></div>
          <div><dt className="font-bold">الدليل وحدوده</dt><dd>رابط تقرير التشغيل لم يتوفر بعد. ظهور رسالة الرفض للمستخدم وعدم كتابة سجل عند الخادم لم يُفحصا، وهما فحصان منفصلان إذا كانوا ضمن شروط مشروعك.</dd></div>
        </dl>
        <p className="mt-2"><strong>بعد التشغيل:</strong> إذا رجعت الدالّة فعلًا «الاسم مطلوب»، سجّل القيمة المشاهَدة ومرجع التقرير و«نجح» لهذه الحالة فقط. إذا اختلفت القيمة سجّل الفرق. ما شغّلنا الدالّة في المثال.</p>
        <p><strong>قاعدة سريعة:</strong> «لا ينطبق» لحقل مش جزء من الحالة أصلًا؛ «لم يُفحص» لشرط مطلوب أو نتيجة تحتاج دليلًا ولسه ما اختبرناها. لا تستعمل الأولى حتى تخفي فحصًا ناقصًا.</p>
        <a href="#qa-evidence-blank" className={styles.secondary}>ابدأ بطاقة مشروعك في القالب الفارغ</a>
        <a href="#test-level-title" className={styles.secondary}>ارجع لاختيار مستوى الاختبار</a>
      </section>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>الواجب ظهر بالقائمة. هل القراءة أكّدت حفظه؟</summary>
      <p><strong>مثال افتراضي:</strong> بعد الضغط على «حفظ»، القائمة عرضت الواجب من نسخة مؤقتة في المتصفح. هذا دليل إن الصف ظهر، مش دليل إنه انكتب في قاعدة البيانات.</p>
      <p>إذا شرط الاختبار إن الواجب ينحفظ عند الخادم، اقرأ السجل نفسه بمعرّفه من مصدر التخزين في بيئة الاختبار. اكتب مصدر القراءة واللي شفته. إذا اكتفيت بالقائمة، سجّل «الحفظ في قاعدة البيانات غير متحقّق منه» بدل ما تفترض إنه نجح أو فشل.</p>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>ليش ما نستخدم نفس الدالّة لحساب النتيجة المتوقّعة؟</summary>
      <p><strong>مثال افتراضي:</strong> عدّاد الواجبات النشطة لازم يستبعد المؤرشف. بيانات الاختبار فيها واجبان نشطان وواحد مؤرشف. حسب القاعدة المتوقّع <bdi dir="ltr">2</bdi>، لكن دالّة العدّ رجّعت <bdi dir="ltr">3</bdi>.</p>
      <p>لو حسبت القيمة المتوقّعة بنفس دالّة العدّ، بتقارن <bdi dir="ltr">3</bdi> مع <bdi dir="ltr">3</bdi> وبيمرّ الاختبار رغم مخالفة القاعدة. خُد المتوقّع من القاعدة والمدخلات المعروفة: اكتب <bdi dir="ltr">2</bdi> ودوّن إن الواجب المؤرشف مستبعد.</p>
      <p>في مشروعك سجّل النتيجة الفعلية بعد التشغيل، مش من المثال. وحتى لو نجح فحص العدّ، ما بيثبت إن الرقم ظهر صح بالواجهة؛ هذا فحص منفصل.</p>
    </details>
    <section aria-labelledby="qa-worksheet-input-method" className={styles.traceTakeaways}>
      <h3 id="qa-worksheet-input-method">شو كانت طريقة الإدخال في فحصك؟</h3>
      <p id="qa-worksheet-keyboard-scope">إذا الحالة تخصّ الكيبورد، القالب بيفصل بين «وصلت للزر» و«فعّلت الزر». سجّل كل خطوة لحالها، واللي ما جرّبته اكتب عنه «لم يُنفّذ».</p>
      <a href="#qa-proof-keyboard-path" aria-describedby="qa-worksheet-keyboard-scope" className={`${styles.secondary} mt-2`}>راجع مثال الوصول للزر وتفعيله</a>
      <p id="qa-worksheet-touch-scope" className="mt-2">إذا ضيّقت الشاشة واستخدمت الماوس، سجّل فحص العرض والماوس فقط. ما تسجّل فحص اللمس ناجحًا إلا إذا جرّبت اللمس فعلًا، واذكر إذا كان على جهاز أو بمحاكاة.</p>
      <a href="#qa-proof-touch-input" aria-describedby="qa-worksheet-touch-scope" className={`${styles.secondary} mt-2`}>راجع مثال فحص اللمس على شاشة ضيّقة</a>
    </section>
    <p>إذا الحالة تسليم بين دورين، خصّص بطاقة لكل مسار. سجّل نفس رقم الطلب، ومين كان فاتح كل قائمة، وشو ظهر قبل الاستكمال وبعده. إذا ما فتحت قائمة المراجع، اكتب «استلام المراجع لم يُفحص» بدل ما تستنتجه من رسالة الطالب.</p>
    <a href="/diagrams#diagram-guide-handoff-criteria" className={`${styles.secondary} mt-2`}>ارجع لشرط قبول تسليم الطلب في دليل المخططات</a>
    <a href="#test-level-title" className={`${styles.secondary} no-print mt-2`}>ارجع لتمرين اختيار نوع الاختبار</a>
    <section aria-labelledby="qa-evidence-blank" className={styles.traceTakeaways}>
      <h3 id="qa-evidence-blank" tabIndex={-1} className={styles.jumpTarget}>نص قالب أدلة الاختبار الفارغ</h3>
      <MarkdownTemplateCopy practiceHref="#lab-title" id="qa-evidence-template" template={PRODUCTION_WORKSHEET_TEXT[15]} filename="qa-evidence.md" />
      <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لمقدمة القالب وأمثلته</a>
    </section>
    <details className={styles.releaseAnswer}>
      <summary>غيّرت الفلتر وظهرت نتائج. هل نجحت إعادة المحاولة؟</summary>
      <p><strong>مثال افتراضي:</strong> تحميل «المؤرشف» تعذّر، ثم اخترت «النشط» وظهرت واجبات. سجّل «تحميل المؤرشف: تعذّر» و«تحميل النشط: نجح». الثاني طلب لفلتر مختلف، مش إعادة للمؤرشف.</p>
      <p><strong>ولو وصل الخطأ متأخر؟</strong> في فحص منفصل، خلّي طلب «المؤرشف» يتأخر، وبعده خلّي طلب «النشط» ينجح أولًا. لما يوصل خطأ المؤرشف، تأكّد إن نتائج النشط بتضل ظاهرة وما بتظهر رسالة خطأ كأنها تخصّ الفلتر الحالي. سجّل ترتيب الردود والفلتر الظاهر؛ هاي خطة اختبار، مش نتيجة تشغيل.</p>
      <p>إذا زر «أعد المحاولة» المفروض يحمّل المؤرشف، تحقّق من الفلتر اللي طُلب فعليًا، مش عنوان الزر بس. ما سجّلنا نتيجة لإعادة المؤرشف في المثال؛ الإعادة لم تُنفّذ.</p>
      <p>المثال المكتوب في تمرين React بيبدأ بردّ نجاح متأخر. في المحاكاة بتقدر توصل خطأ بدل النجاح وتقارن السلوك. سجّل فحص الخطأ في مشروعك بحالة مستقلة؛ تشغيل المحاكاة ما بيثبت نتيجة مشروعك.</p>
      <a href="/learn/react-components-state#react-search-practice" className={`${styles.secondary} mt-2`}>جرّب ترتيب الردود في تمرين React</a>
    </details>
    <div className={`${styles.traceTakeaways} no-print mt-3`}>
      <p id="qa-worksheet-cancel-retry-scope">إذا ألغي تجهيز ملف وبدأ طلب جديد، سجّل حالة التجهيز بعد كل ردّ والطلب المرتبط فيه. عدّ الملفات بالنهاية بس ما يكفي لفحص حالة الانتظار والإلغاء.</p>
      <a href={`#${QA_CANCEL_RETRY_ID}`} aria-describedby="qa-worksheet-cancel-retry-scope" className={styles.secondary}>راجع مثال الإلغاء ثم إعادة التجهيز</a>
      <p id="qa-worksheet-late-sort-scope">إذا الردّ الأقدم نجح، برضه ما لازم يرجّع ترتيب القائمة للخيار الأول. سجّل خيار الفرز والصفوف بعد كل ردّ؛ هذا غير فحص رسالة خطأ فلتر قديم.</p>
      <a href={`#${QA_SORT_LATE_RESULT_ID}`} aria-describedby="qa-worksheet-late-sort-scope" className={styles.secondary}>ارجع لمثال نجاح ردّ الفرز القديم</a>
      <p id="qa-worksheet-stability-scope" className="mt-2">إذا المطلوب ثبات ترتيب المتساويين بعد التحديث، قارن العرضين بس بعد التحقّق إن البيانات والفلتر والفرز ما تغيّروا.</p>
      <a href={`#${QA_SORT_STABILITY_ID}`} aria-describedby="qa-worksheet-stability-scope" className={styles.secondary}>راجع مثال ثبات الترتيب بعد التحديث</a>
    </div>
    <a href="/learn/production/17#clean-start-filter-practice" className={`${styles.secondary} mt-3`}>راجع تمرين تعذّر التحميل بعد تغيير الفلتر</a>
  </details>;
}
