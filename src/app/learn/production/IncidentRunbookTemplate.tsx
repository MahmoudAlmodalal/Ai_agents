import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INCIDENT_COVERAGE_EXAMPLE_ID, INCIDENT_FIRST_REPORT_ID, INCIDENT_BLANK_ID, INCIDENT_VISIBILITY_EXAMPLE_ID, INCIDENT_WORKSHEET_ID, INCIDENT_RESTORE_CLOCK_ID, INCIDENT_RESTORE_POINT_ID, INCIDENT_RESTORE_WRITE_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import { ProductionReadingScope, ProductionReference, ProductionReferenceStatus } from './ProductionReadingScope';
import styles from './production.module.css';


export function IncidentRunbookTemplate() {
  return <ProductionReadingScope kind="incidentRunbook">
    <summary id={INCIDENT_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب توثيق نسبة الفشل</summary>
    <OpenDetailsFragment prefix={INCIDENT_WORKSHEET_ID} openBeforeNavigation />
    <ProductionReferenceStatus />
    <p>انسخه إلى <code dir="ltr">runbook.md</code>. اكتب ما رصدته، واترك السبب غير مؤكّد إلى أن تفحص فرضيتك. المثال ما قاس خدمة حقيقية.</p>
    <div className={styles.traceTakeaways}>
      <p><strong>إذا مشروعك بحاجة لاستعادة بيانات:</strong> وجود نسخة احتياطية ما بثبت إنها ترجع. جرّب ببيانات اصطناعية في بيئة معزولة، وسجّل إمتى رجعت الرحلة وكم من البيانات ممكن يضيع. إذا ما جرّبت، اكتب «لم يُشغّل» والسبب. وإذا عندك تقرير للتمرين، اربطه بدل ما تكرر النتيجة.</p>
      <ProductionReference referenceKey="restore-drill" href="/learn/project-operations-runbook#restore-drill-title" className={styles.secondary}>افتح المثال المحلول لاستعادة البيانات</ProductionReference>
      <a href={`#${INCIDENT_RESTORE_CLOCK_ID}`} className={styles.secondary}>راجع متى يتوقف حساب زمن التعافي</a>
      <a href={`#${INCIDENT_RESTORE_POINT_ID}`} className={styles.secondary}>راجع تغطية السجلات ونقطة فقد البيانات</a>
      <a href={`#${INCIDENT_RESTORE_WRITE_ID}`} className={styles.secondary}>راجع فحص إنشاء سجل جديد بعد الاستعادة</a>
    </div>
    <details className={styles.releaseAnswer}>
      <summary>القالب طويل؟ ابدأ بسجل مراقبة واحد</summary>
      <section className={styles.traceTakeaways} aria-labelledby={INCIDENT_FIRST_REPORT_ID}>
        <h3 id={INCIDENT_FIRST_REPORT_ID} tabIndex={-1} className={styles.jumpTarget}>أول سجل: العدد نزل، والنسبة ارتفعت</h3>
        <p>رتّب أرقام رسم بداية المحاضرة بتقرير صغير. هاي بيانات افتراضية للتدريب، مش قياس خدمة حقيقية أو إعلان وجود حادث. بمشروعك اكتب الأوقات والنسخ ومراجع القياس الفعلية.</p>
        <dl className="mt-2 space-y-2 text-sm leading-7">
          <div><dt className="font-bold">نطاق القياس</dt><dd>محاولات حفظ الواجب في ساعتين منفصلتين، قبل الإصدار التجريبي وبعده. البسط هو المحاولات الفاشلة والمقام محاولات الحفظ؛ مش عدد الطلاب المختلفين. وقتا البداية والنهاية الفعليان ومصدر القياس تُسجّلهم عند التجربة الحقيقية.</dd></div>
          <div><dt className="font-bold">القراءة قبل وبعد</dt><dd>قبل: ٢٠ فشل من ٢٠٠٠ = ١٪. بعد: ١٢ فشل من ٤٠٠ = ٣٪. عدد الفشل قلّ بـ٨، لكن نسبة الفشل ارتفعت بنقطتين مئويتين. الاتجاهان مختلفان لأن إجمالي المحاولات تغيّر.</dd></div>
          <div><dt className="font-bold">تغطية القياس</dt><dd>الرسم يعطي أعداد العينة الافتراضية. لو عندك عدّاد دخول مستقل، طابق معرّفات المحاولات ونتائجها لنفس الفترة قبل اعتماد التغطية. ما قسنا تغطية نظام حي في المثال.</dd></div>
          <div><dt className="font-bold">الفرضية، مش السبب</dt><dd>بالتقسيم على الأجهزة، نسبة الكمبيوتر ٠٫٥٪ في الفترتين، والهاتف ٥٫٥٪ في الفترتين. حصة الهاتف أكبر بعد الإصدار. تغيّر الخليط يفسّر الحساب في الأرقام المعروضة، لكنه لا يثبت شو سبّب فشل المحاولات أو إن الإصدار هو السبب.</dd></div>
          <div><dt className="font-bold">الإجراء وقرار الإغلاق</dt><dd>الإجراء المؤقت لم يُنفّذ والتعافي لم يُقَس. لا تغلق الحادث لأن العدد قلّ. إذا كان حدّ النسبة الكلية المتفق عليه مسبقًا ٢٪ أو أقل، القراءة الثانية لا تحقق هذا الشرط. وإذا الحدّ غير متفق عليه، سجّل إن قرار الإغلاق ما زال غير محسوم.</dd></div>
          <div><dt className="font-bold">الخطوة التالية</dt><dd>راجع نفس تعريف الفشل والفترة والنسخة، وقارن كل مجموعة بنظيرتها. سجلّ الفحص والقياس التالي لم يُنفّذا. لا تكتب إجراء رجوع أو إصلاح على إنه حصل دون دليل.</dd></div>
        </dl>
        <p className="mt-2">دوّن الحقول الأساسية أولًا، وأضف التفاصيل المشروطة بس لما تنطبق على قياسك. لا تملأ خانة نتيجة مفقودة بصفر. ولا تعتبر كتابة التقرير علاجًا للعطل.</p>
        <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>ابدأ سجل مشروعك في القالب الفارغ</a>
        <a href="#incident-rate-title" className={styles.secondary}>ارجع للرسم ونسب الفشل</a>
        <a href="#incident-example-device-mix" className={styles.secondary}>راجع تفصيل مجموعات الأجهزة</a>
      </section>
    </details>
    <section className={styles.traceTakeaways} aria-labelledby={INCIDENT_BLANK_ID}>
      <h3 id={INCIDENT_BLANK_ID} tabIndex={-1} className={styles.jumpTarget}>نص قالب سجل المراقبة الفارغ</h3>
      <MarkdownTemplateCopy practiceHref="#lab-title" id="incident-runbook-template" template={PRODUCTION_WORKSHEET_TEXT[19]} filename="runbook.md" />
      <a href={`#${INCIDENT_FIRST_REPORT_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لمثال أول سجل مراقبة</a>
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="incident-runbook-review">
      <h3 id="incident-runbook-review">قبل ما تعتمد سجلّ المراقبة</h3>
      <ol className="list-decimal space-y-2 ps-5">
        <li>هل زميلك بقدر يعيد حساب النسبة من عدد المحاولات ونتائجها، ضمن نفس الفترة؟ إذا تعذّر الحساب، اكتب ليش بدل ما تترك صفر يوحي إنه ما صار فشل.</li>
        <li>هل بيقدر يميّز اللي رصدته عن اللي بقي مجهول أو ما قسته؟ اربط الدليل من غير بيانات شخصية، واكتب أي نقص ممكن يغيّر القرار.</li>
        <li>هل قرار الإغلاق مطابق للشرط اللي اتفقتوا عليه قبل القياس؟ وضّح شو أثبت الإجراء المؤقت، ولا تسجّل السبب كأنه مؤكّد بدون دليل. إذا الشرط فترتان كاملتان، قراءة تحسّن واحدة ما بتكفّي.</li>
      </ol>
      <div className={styles.evidenceSheetActions}>
        <a href={`#${INCIDENT_COVERAGE_EXAMPLE_ID}`} className={styles.secondary}>ارجع لمثال تغطية القياس</a>
        <a href={`#${INCIDENT_VISIBILITY_EXAMPLE_ID}`} className={styles.secondary}>راجع مثال غياب قياس العرض في المتصفح</a>
        <a href="#incident-example-recovery-consecutive" className={styles.secondary}>راجع مثال فترتين قبل إغلاق الحادث</a>
        <a href="#incident-recovery-client-builds" className={styles.secondary}>راجع مثال التعافي لكل نسخة واجهة</a>
        <a href="#incident-oldest-pending-age" className={styles.secondary}>راجع مثال عمر أقدم طلب معلّق</a>
      </div>
    </section>
  </ProductionReadingScope>;
}
