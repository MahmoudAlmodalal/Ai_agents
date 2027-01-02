import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { INCIDENT_BLANK_ID, INCIDENT_RESTORE_CLOCK_ID, INCIDENT_RESTORE_POINT_ID, INCIDENT_RESTORE_WRITE_ID, INCIDENT_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { ProductionReadingScope, ProductionReference, ProductionReferenceStatus } from './ProductionReadingScope';
import styles from './production.module.css';

export function RecoveryWriteExample(){
  return <ProductionReadingScope kind="recoveryWrite">
    <summary id={INCIDENT_RESTORE_WRITE_ID} className={styles.jumpTarget}>رجعت السجلات القديمة. هل إنشاء سجل جديد سليم؟</summary>
    <OpenDetailsFragment prefix={INCIDENT_RESTORE_WRITE_ID} openBeforeNavigation/>
    <ProductionReferenceStatus />
    <section aria-labelledby="incident-restore-write-title">
      <p className={styles.eyebrow}>حالة افتراضية مستقلة · تمرين معزول</p>
      <h3 id="incident-restore-write-title">فحص القراءة لا يثبت جاهزية الكتابة بعد الاستعادة</h3>
      <p>نفترض تطبيق تذاكر تدريبية يشترط عدم إعادة إصدار رقم تذكرة سبق إصدارها، حتى لو حُذفت وفق السياسة. لدينا مرجع اصطناعي مستقل يقول إن <bdi dir="ltr"><code>R-83</code></bdi> صدر سابقًا ثم حُذف قبل نقطة النسخ. تأكدنا في السيناريو من هوية هدف الاستعادة المعزول، ووجود التذكرتين <bdi dir="ltr"><code>R-81</code></bdi> و<bdi dir="ltr"><code>R-82</code></bdi> بقيمهما المطلوبة. ما نطلب إرجاع التذكرة المحذوفة. السؤال عن استمرار العمل بعد استعادة البيانات.</p>
      <dl className={styles.concepts}>
        <div><dt>حالة أ · القراءة صحيحة، والإنشاء خالف العقد</dt><dd>إنشاء تذكرة تدريبية جديدة نجح بالرد، وقراءة مستقلة من الهدف رجّعت التذكرة الجديدة بعنوانها الصحيح لكن بالمعرّف <bdi dir="ltr"><code>R-83</code></bdi>. العدد والمعرّف فريدان بين الصفوف الحالية، لكن شرط عدم إعادة إصدار رقم سابق فشل. لا نستنتج سبب الخلل من الرقم وحده.</dd></div>
        <div><dt>حالة ب · القراءة صحيحة، والإنشاء غير مفحوص</dt><dd>لو اكتفينا بقراءة التذكرتين القديمتين دون محاولة إنشاء مأذونة في بيئة الاختبار، سجّل أن الكتابة لم تُفحص. هذه ليست نتيجة فشل، ولا دليل نجاح لها.</dd></div>
        <div><dt>حالة ج · قراءة السجل الجديد تطابق العقد</dt><dd>في حالة مستقلة، المرجع الكامل للعينة لا يحتوي <bdi dir="ltr"><code>R-84</code></bdi>، والرد والقراءة المستقلة لنفس الهدف رجّعا هذا المعرّف الجديد والعنوان المتوقع؛ اجتاز فحص الإنشاء في العينة فقط. لا نحكم أن مولّد الأرقام آمن لكل الحالات أو أن الأرقام يجب أن تكون متتالية دون فجوات.</dd></div>
      </dl>
      <p className="mt-3"><strong>قرار التعافي:</strong> إذا كان إنشاء التذكرة وفق العقد جزءًا من شرط رجوع الخدمة، خلّي هذا الشرط غير مستوفى في الحالة أ، وغير مؤكّد في الحالة ب. سجّل أوقات التحقق الفعلية بشكل منفصل؛ لا توقف حساب زمن التعافي عند نجاح القراءة وحدها. تحقق هدف RPO للصفوف المطلوبة، إن ثبت، لا يعني أن مولّد المعرّفات أو الكتابة يعملان بشكل صحيح.</p>
      <p>في مشروعك وثّق سياسة الهوية ومصدر المرجع، ونفّذ تجربة كتابة صغيرة فقط على هدف استعادة معزول ومأذون بالكتابة إليه. افحص رد الإنشاء وقراءة السجل الجديد المرتبط بالمحاولة، وتحقق من بقاء القيم القديمة المطلوبة. لا تعِد ضبط مولّد المعرّف أو تعِد إرسال طلب كتابة حقيقي بالتخمين. هذه حالات افتراضية؛ لم ننفّذ استعادة أو كتابة في خدمة أو قاعدة مشروعك. مختبر الموضوع 55 مستقل ويعمل في ذاكرة SQLite على عقد تدريبي، وليس إثباتًا لمحرك مشروعك أو PostgreSQL.</p>
      <div className={styles.evidenceSheetActions}>
        <ProductionReference referenceKey="id-history" href="/learn/project-operations-runbook#restore-id-history-proof" className={styles.secondary}>جرّب مختبر تاريخ المعرّفات (الموضوع 55)</ProductionReference>
        <a href={`#${INCIDENT_RESTORE_POINT_ID}`} className={styles.secondary}>ارجع لفحص تغطية البيانات</a>
        <a href={`#${INCIDENT_RESTORE_CLOCK_ID}`} className={styles.secondary}>راجع متى يتوقف حساب التعافي</a>
        <a href={`#${INCIDENT_WORKSHEET_ID}`} className={styles.secondary}>ارجع لقالب سجل المراقبة</a>
        <a href={`#${INCIDENT_BLANK_ID}`} className={styles.secondary}>افتح النص الفارغ لتوثيق الكتابة بعد الاستعادة</a>
      </div>
    </section>
  </ProductionReadingScope>;
}
