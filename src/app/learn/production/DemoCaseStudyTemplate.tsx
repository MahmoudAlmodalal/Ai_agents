import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { DEMO_CASE_STUDY_ID, DEMO_FINAL_PAGE_NUMBER_ID, DEMO_REHEARSAL_ID, DEMO_STATUS_WITHOUT_COLOR_ID, HANDOFF_ACCESS_EXAMPLE_PATH, PORTFOLIO_SHEET_PATH } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

export function DemoCaseStudyTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={DEMO_CASE_STUDY_ID} className={styles.jumpTarget}>افتح قالب عرض الثلاث دقائق</summary>
    <OpenDetailsFragment prefix={DEMO_CASE_STUDY_ID} />
    <OpenDetailsFragment prefix="step-portfolio" />
    <p>انسخه إلى <code dir="ltr">case-study.md</code>. عبّي الخطة قبل العرض، وبعده حدّث فقط ما ظهر فعليًا. إذا استخدمت تسجيلًا، اذكر إنه مسجّل وأي نسخة يبيّنها.</p>
    <MarkdownTemplateCopy practiceHref="#lab-title" id="demo-case-study-template" template={PRODUCTION_WORKSHEET_TEXT[20]} filename="case-study.md" />
    <div className={`${styles.traceTakeaways} no-print`}>
      <p>بعد ما تكتب الخطة، جرّب تحكيها بثلاث دقائق. المؤقّت اختياري وما بسجّل العرض. إذا ما اشتغل، استخدم التقسيم الزمني المكتوب.</p>
      <a className={styles.secondary} href={`#${DEMO_REHEARSAL_ID}`}>انتقل من القالب إلى التدريب</a>
      <p className="mt-3">إذا بدك تذكر رقمًا في العرض، سجّل المحاولات والأشخاص كل واحد لحاله. لو ما عرفت عدد الأشخاص، خليه «غير معروف» بدل العدّ من المحاولات.</p>
      <a className={styles.secondary} href="#demo-attempts-not-users">راجع مثال عدّ المحاولات والأشخاص</a>
      <p className="mt-3">إذا رح تشارك ملخّصًا أو تسجيلًا، افحص الملف النهائي نفسه، وبعدها جرّب فتحه بصلاحيات المشاهد. هذول فحصان منفصلان.</p>
      <a className={styles.secondary} href="#demo-sharing-check">راجع مثال فحص الملف قبل المشاركة</a>
      <p className="mt-3">إذا استعملت لونًا لتمييز حالتين، اكتب وصف كل حالة وافحصها في الملف النهائي بدون الاعتماد على اللون. سجّل شو كان واضحًا وشو ظلّ ملتبسًا.</p>
      <a className={styles.secondary} href={`#${DEMO_STATUS_WITHOUT_COLOR_ID}`}>راجع مثال قراءة حالات العرض بدون لون</a>
      <p className="mt-3">العرض بيبيّن شو اشتغل قدّام الجمهور. التسليم خطوة ثانية: تأكّد إن المستلم نفسه بقدر يفتح النسخة وأدلة الفحص.</p>
      <a className={styles.secondary} href={HANDOFF_ACCESS_EXAMPLE_PATH}>شوف مثال التسليم إذا دليل الاختبار ما فتح للمستلم</a>
    </div>
    <section className={styles.traceTakeaways} aria-labelledby="demo-evidence-index-bridge">
      <h3 id="demo-evidence-index-bridge">شو بتنقل من العرض لفهرس أدلة المشروع؟</h3>
      <p>انقل النتيجة اللي عندك دليل عليها، ومعها نسخة التطبيق وموضع الدليل في الملف: مثل رقم الحالة أو عنوان القسم. إذا خطوة كانت بالخطة بس ما ظهرت بالعرض، سجّل «لم تُعرض». وإذا ما اختبرتها أصلًا، سجّل «لم تُفحص» بدل نسب نتيجة إلها.</p>
      <div className={styles.evidenceSheetActions}>
        <a className={styles.secondary} href={PORTFOLIO_SHEET_PATH}>افتح قالب فهرس أدلة المشروع</a>
        <a className={styles.secondary} href="/learn/production#portfolio-exact-evidence">راجع مثال تحديد موضع الدليل داخل التقرير</a>
        <a className={`${styles.secondary} no-print`} href={`#${DEMO_FINAL_PAGE_NUMBER_ID}`}>راجع مثال اختلاف رقم الصفحة في الملف والمطبوع</a>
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
        <a className={styles.secondary} href="/learn/project-portfolio-entry#topic-58-portfolio">راجع الموضوع ٥٨: كيف توثّق مساهمتك</a>
        <a className={styles.secondary} href="#step-portfolio">افتح برومبت مراجعة ملف الإنجاز</a>
      </div>
    </section>
  </details>;
}
