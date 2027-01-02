import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { DEMO_CASE_STUDY_ID, DEMO_FIRST_CARD_ID, DEMO_BLANK_ID, DEMO_FINAL_PAGE_NUMBER_ID, DEMO_REPLACED_EVIDENCE_ID, DEMO_REHEARSAL_ID, DEMO_STATUS_WITHOUT_COLOR_ID, HANDOFF_ACCESS_EXAMPLE_PATH, PORTFOLIO_SHEET_PATH } from '@/src/lib/productionAnchors';
import { DEMO_TIME_RANGES } from '@/src/lib/demoTiming';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import { ProductionReadingScope, ProductionReference, ProductionReferenceStatus } from './ProductionReadingScope';
import styles from './production.module.css';

export function DemoCaseStudyTemplate() {
  return <ProductionReadingScope kind="demoTemplate">
    <summary id={DEMO_CASE_STUDY_ID} className={styles.jumpTarget}>افتح قالب عرض الثلاث دقائق</summary>
    <OpenDetailsFragment prefix={DEMO_CASE_STUDY_ID} openBeforeNavigation />
    <OpenDetailsFragment prefix="step-portfolio" />
    <p>انسخه إلى <code dir="ltr">case-study.md</code>. عبّي الخطة قبل العرض، وبعده حدّث فقط ما ظهر فعليًا. إذا استخدمت تسجيلًا، اذكر إنه مسجّل وأي نسخة يبيّنها.</p>
    <ProductionReferenceStatus />
    <details className={styles.releaseAnswer}>
      <summary>القالب طويل؟ ابدأ بملخّص رحلة واحدة</summary>
      <section className={styles.traceTakeaways} aria-labelledby={DEMO_FIRST_CARD_ID}>
        <h3 id={DEMO_FIRST_CARD_ID} tabIndex={-1} className={styles.jumpTarget}>أول ملخّص: من خطة العرض إلى ما ظهر للجمهور</h3>
        <p>استعملنا نفس مثال الواجبات اللي انتهى فيه وقت العرض قبل حالة الخطأ. هذه بطاقة افتراضية للتعلّم، مش عرضًا صار فعلًا. اكتب خطة مشروعك قبل العرض، وحدّثها بعده من الأدلة اللي عندك، بدون تغيير القصة عشان تبين ناجحة.</p>
        <ol className="mt-2 space-y-3 text-sm leading-7">
          <li><strong><bdi dir="ltr">{DEMO_TIME_RANGES[0]}</bdi> · المشكلة</strong><p>طالب يتابع المواعيد من أكثر من مكان؛ نريد قائمة واحدة للواجبات. هذا وصف للمشكلة، مش دليل إن وقت الطالب تحسّن أو إن مستخدمين جرّبوا النظام.</p></li>
          <li><strong><bdi dir="ltr">{DEMO_TIME_RANGES[1]}</bdi> · الرحلة</strong><p>الخطة: واجب صالح يظهر في القائمة ثم تجربة عنوان فارغ. في المثال الافتراضي، الجمهور شاف الواجب الصالح يظهر، وانتهى الوقت قبل رفض العنوان الفارغ. اكتب «الرفض مخطّط، لم يُعرض». لا تدّعي إن السجل انحفظ بالخادم إذا ما عندك قراءة مستقلة.</p></li>
          <li><strong><bdi dir="ltr">{DEMO_TIME_RANGES[2]}</bdi> · القرار والدليل</strong><p>القرار المقترح: إدخال يدوي واضح للموعد بدل اقتراح غير مؤكد. إذا عندك تقرير سابق لنفس النسخة عن الرفض، اربطه بمعرّف الحالة وموضع النتيجة في التقرير، كدليل منفصل لم يُعرض. إذا ما تأكّدت من النسخة أو النتيجة، سجّلها غير مؤكّدة. ما تنسب دليلًا غير موجود للعرض.</p></li>
          <li><strong><bdi dir="ltr">{DEMO_TIME_RANGES[3]}</bdi> · الحدود والمساهمة والخطوة التالية</strong><p>دوّن شو نفّذت أنت وشو نفّذه زميلك وأداة المساعدة، من غير ادّعاء مساهمة ما صارت. حالة الرفض غابت عن العرض؛ فحص الحفظ بالخادم وإتاحة التقرير للمراجع لم يُتحقّق منهما في بطاقة المثال. خطّط لعرض الرفض لاحقًا كتجربة منفصلة بعد مراجعة الدليل، لا كجزء من العرض الأصلي.</p></li>
        </ol>
        <p className="mt-2"><strong>قبل مشاركة التقرير:</strong> حدّد النسخة والبيئة ونوع العرض، وجرّب فتح الملف النهائي بصلاحية المشاهد. لا تضع بيانات حقيقية أو رابطًا خاصًا في ملف عام. تقسيم الوقت خطة تدريب، ما قسنا زمن عرض فعلي في هذا المثال.</p>
        <a href={`#${DEMO_BLANK_ID}`} className={styles.secondary}>ابدأ ملخّص مشروعك في القالب الفارغ</a>
        <a href="#demo-planned-not-shown" className={styles.secondary}>ارجع لمثال ما لم يُعرض</a>
      </section>
    </details>
    <section className={styles.traceTakeaways} aria-labelledby={DEMO_BLANK_ID}>
      <h3 id={DEMO_BLANK_ID} tabIndex={-1} className={styles.jumpTarget}>نص قالب عرض المشروع الفارغ</h3>
      <MarkdownTemplateCopy practiceHref="#lab-title" id="demo-case-study-template" template={PRODUCTION_WORKSHEET_TEXT[20]} filename="case-study.md" />
      <a href={`#${DEMO_FIRST_CARD_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لمثال أول ملخّص عرض</a>
    </section>
    <div className={`${styles.traceTakeaways} no-print`}>
      <p>بعد ما تكتب الخطة، جرّب تحكيها بثلاث دقائق. المؤقّت اختياري وما بسجّل العرض. إذا ما اشتغل، استخدم التقسيم الزمني المكتوب.</p>
      <a className={styles.secondary} href={`#${DEMO_REHEARSAL_ID}`}>انتقل من القالب إلى التدريب</a>
      <p className="mt-3">إذا بدك تذكر رقمًا في العرض، سجّل المحاولات والأشخاص كل واحد لحاله. لو ما عرفت عدد الأشخاص، خليه «غير معروف» بدل العدّ من المحاولات.</p>
      <a className={styles.secondary} href="#demo-attempts-not-users">راجع مثال عدّ المحاولات والأشخاص</a>
      <p className="mt-3">إذا رح تشارك ملخّصًا أو تسجيلًا، افحص الملف النهائي نفسه، وبعدها جرّب فتحه بصلاحيات المشاهد. هذول فحصان منفصلان.</p>
      <a className={styles.secondary} href="#demo-sharing-check">راجع مثال فحص الملف قبل المشاركة</a>
      {' '}<a className={styles.secondary} href="#demo-pdf-overlay">راجع مثال النص المخفي بصريًا في PDF</a>
      <p className="mt-3">إذا استعملت لونًا لتمييز حالتين، اكتب وصف كل حالة وافحصها في الملف النهائي بدون الاعتماد على اللون. سجّل شو كان واضحًا وشو ظلّ ملتبسًا.</p>
      <a className={styles.secondary} href={`#${DEMO_STATUS_WITHOUT_COLOR_ID}`}>راجع مثال قراءة حالات العرض بدون لون</a>
      <p className="mt-3">العرض بيبيّن شو اشتغل قدّام الجمهور. التسليم خطوة ثانية: تأكّد إن المستلم نفسه بقدر يفتح النسخة وأدلة الفحص.</p>
      <ProductionReference referenceKey="template-handoff" className={styles.secondary} href={HANDOFF_ACCESS_EXAMPLE_PATH}>شوف مثال التسليم إذا دليل الاختبار ما فتح للمستلم</ProductionReference>
    </div>
    <section className={styles.traceTakeaways} aria-labelledby="demo-evidence-index-bridge">
      <h3 id="demo-evidence-index-bridge">شو بتنقل من العرض لفهرس أدلة المشروع؟</h3>
      <p>انقل النتيجة اللي عندك دليل عليها، ومعها نسخة التطبيق وموضع الدليل في الملف: مثل رقم الحالة أو عنوان القسم. إذا خطوة كانت بالخطة بس ما ظهرت بالعرض، سجّل «لم تُعرض». وإذا ما اختبرتها أصلًا، سجّل «لم تُفحص» بدل نسب نتيجة إلها.</p>
      <div className={styles.evidenceSheetActions}>
        <ProductionReference referenceKey="template-portfolio" className={styles.secondary} href={PORTFOLIO_SHEET_PATH}>افتح قالب فهرس أدلة المشروع</ProductionReference>
        <ProductionReference referenceKey="template-exact-evidence" className={styles.secondary} href="/learn/production#portfolio-exact-evidence">راجع مثال تحديد موضع الدليل داخل التقرير</ProductionReference>
        <a className={`${styles.secondary} no-print`} href={`#${DEMO_FINAL_PAGE_NUMBER_ID}`}>راجع مثال اختلاف رقم الصفحة في الملف والمطبوع</a>
        <a className={`${styles.secondary} no-print`} href={`#${DEMO_REPLACED_EVIDENCE_ID}`}>راجع مثال تغيّر الملف على نفس الرابط</a>
      </div>
    </section>
    <section aria-labelledby="demo-contribution-example">
      <h3 id="demo-contribution-example">مثال افتراضي: عرضت الميزة، بس مين نفّذها؟</h3>
      <p>في مشروع <bdi dir="ltr">BorrowHub</bdi>، حساب معتمد يقدر يرسل طلب إعارة للمراجعة. هذا لا يعني إن الإعارة نفسها اتوافق عليها.</p>
      <ul>
        <li><strong>زميلي:</strong> نفّذ إرسال طلب الإعارة.</li>
        <li><strong>أنا:</strong> كتبت حالة اختبار تفرّق بين السماح بإرسال الطلب والموافقة على الإعارة.</li>
        <li><strong>الوكيل:</strong> اقترح خطوات للتحقق، وراجعت صياغتها.</li>
      </ul>
      <p>حالة الاختبار: لم تُنفّذ. كتابة الحالة أو تقديم العرض لا يعني إن الاختبار نجح، ولا إنك نفّذت الميزة.</p>
      <div className={styles.evidenceSheetActions}>
        <ProductionReference referenceKey="template-contribution" className={styles.secondary} href="/learn/project-portfolio-entry#topic-58-portfolio">راجع الموضوع ٥٨: كيف توثّق مساهمتك</ProductionReference>
        <a className={styles.secondary} href="#step-portfolio">افتح برومبت مراجعة ملف الإنجاز</a>
      </div>
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="demo-contribution-commit">
      <h3 id="demo-contribution-commit" tabIndex={-1} className={styles.jumpTarget}>التعديل الأخير باسمي. هل هذا يعني إنّي كتبت كل الميزة؟</h3>
      <p><strong>مثال افتراضي منفصل:</strong> فريق صغير اشتغل على رحلة حفظ الواجب. تجمّعت تغييراتهم في النسخة <bdi dir="ltr"><code>DEMO-R7</code></bdi>، وحفظها طالب واحد بحسابه في Git. اسم الحساب ومعرّف النسخة بيساعدوا نلاقي التعديل، بس مش دليل كافي على مين كتب كل جزء أو نسبة مساهمة كل شخص.</p>
      <dl className={styles.concepts}>
        <div><dt>قرار الطالب ومراجعته</dt><dd>كتب معيار قبول العنوان الفارغ، وراجع مسودة الاختبار اللي اقترحها الوكيل، وعدّلها لتفحص عدم ظهور سجل إضافي. في السجل الافتراضي <bdi dir="ltr"><code>QA-R7</code></bdi> هو شغّل حالة الرفض على R7 وسجّل ظهور رسالة الرفض وبقاء عدد الصفوف في قائمة الاختبار كما كان. القراءة المستقلة من قاعدة البيانات لم تُفحص. هذا يوضح مساهمة محدّدة في المراجعة والاختبار، مش دعوى تأليف كل الشيفرة.</dd></div>
        <div><dt>التنفيذ والتعاون</dt><dd>زميله نفّذ منطق الحفظ، والوكيل اقترح مسودة الاختبار. اذكرهم بحسب ما فعله كل طرف في المثال، لا بحسب مين ضغط زر الحفظ في Git.</dd></div>
        <div><dt>صياغة مناسبة للعرض</dt><dd>«ضمن فريق، حدّدت معيار رفض العنوان الفارغ وراجعت واختبرت حالة الرفض بمساعدة الوكيل. زميلي نفّذ منطق الحفظ؛ وجمّعت التغييرات في النسخة المشتركة». اربط الادّعاء بمعرّف الحالة وموضع الدليل المسموح، لا بعدد commits أو أسطر الكود وحدهما.</dd></div>
      </dl>
      <p>في مشروعك سجّل الأدوار حسب سجل العمل والمراجعة، وميّز ما كتبته، وما اقترحه الوكيل، وما اختبرته بالفعل. إذا التقرير أو المحادثة الخاصة غير مسموح بمشاركتها، حضّر ملخصًا منقّحًا أو اذكر إن الدليل غير متاح. ما تخترع نسبة مساهمة من السجل ولا تغيّر التاريخ حتى يطابق ادّعاءك. المعرّفات والأدوار أعلاه اصطناعية؛ لم ننفّذ اختبارًا أو نراجع مستودع فريق حقيقي في المثال.</p>
      <a href={`#${DEMO_BLANK_ID}`} className={styles.secondary}>وثّق كل مساهمة ودليلها في القالب الفارغ</a>
    </section>
  </ProductionReadingScope>;
}
