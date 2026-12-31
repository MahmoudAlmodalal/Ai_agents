import {
  PRODUCTION_DRAFT_LAB_FILENAME, PRODUCTION_DRAFT_LAB_ID, PRODUCTION_DRAFT_LAB_SOURCE,
  PRODUCTION_DRAFT_LAB_OUTPUT, PRODUCTION_DRAFT_LAB_URL,
} from '@/src/data/productionDraftLab';
import { AI_EVALUATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { ProductionSupplementFragment } from './ProductionSupplementFragment';
import styles from './production.module.css';
import { ProductionLabTrainingLog, ProductionLabDirectoryReturn } from './ProductionLabEvidence';

export function DraftSourceLab() {
  return <section className={styles.workedTrace} aria-labelledby={PRODUCTION_DRAFT_LAB_ID}>
    <ProductionSupplementFragment id={PRODUCTION_DRAFT_LAB_ID} />
    <h3 id={PRODUCTION_DRAFT_LAB_ID} tabIndex={-1} className={styles.jumpTarget}>مختبر إضافي: JSON صحيح، هل الدليل يدعم الموعد؟</h3>
    <p>جرّب ملف Python مستقل مع 22 مسودة اصطناعية. نقرأ JSON فعليًا، ونفحص عقدًا تدريبيًا لثلاثة حقول: <bdi dir="ltr"><code>sourceId, taskId, dueDate</code></bdi>. بعدها نقارن القيمة بحقائق راجعناها مسبقًا لكل مهمة، مش بكلام النموذج نفسه. هذا مختبر إضافي للمحاضرة 16، منفصل عن المختبرات الأساسية والقوالب.</p>
    <dl className={styles.concepts}>
      <div><dt><bdi dir="ltr">NOTE-01</bdi></dt><dd>التقرير موعده <bdi dir="ltr">2027-06-15</bdi>، والشرائح بدون موعد مذكور.</dd></div>
      <div><dt><bdi dir="ltr">NOTE-02</bdi></dt><dd>الشرائح قد تكون يوم 16 أو 17 يونيو، لكن الموعد غير محسوم.</dd></div>
      <div><dt><bdi dir="ltr">NOTE-03</bdi></dt><dd>مصدر اصطناعي تعذّر فتحه في السيناريو. ما منعرف إذا فيه موعد.</dd></div>
    </dl>
    <ol className="list-decimal space-y-1 ps-6">
      <li>اقرأ سجلّ الحقائق الثابت قبل مقارنة المسودات. أي مهمة ينتمي إليها كل موعد؟</li>
      <li>نزّل الملف لمجلد تدريب مستقل. تحتاج Python 3.11+ مع <bdi dir="ltr">json</bdi> و<bdi dir="ltr">datetime</bdi> القياسيتين. شغّل يدويًا <bdi dir="ltr"><code>python3 draft_source_lab.py</code></bdi>.</li>
      <li>قارن نتائج القراءة، عقد الحقول، ودعم المصدر. انتبه للحالات التي لم يصل فيها الفحص الثالث أصلًا.</li>
    </ol>
    <a className={`${styles.secondary} no-print`} href={PRODUCTION_DRAFT_LAB_URL} download={PRODUCTION_DRAFT_LAB_FILENAME} aria-label={`تنزيل مختبر مصدر المسودة: ${PRODUCTION_DRAFT_LAB_FILENAME}`}>نزّل ملف التدريب <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_DRAFT_LAB_FILENAME}</bdi></a>
    <ProductionLabTrainingLog />
    <details className={styles.releaseAnswer}>
      <summary>اقرأ كود المختبر قبل التشغيل</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="كود مختبر مصدر المسودة"><code>{PRODUCTION_DRAFT_LAB_SOURCE}</code></pre>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>قارن مع مخرجات التشغيل المتوقعة</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="مخرجات مختبر مصدر المسودة">{PRODUCTION_DRAFT_LAB_OUTPUT}</pre>
      <dl className={styles.concepts}>
        <div><dt>الصيغة والعقد</dt><dd>JSON غير صالح يوقف فحص العقد. الحقل الغائب، وكلمة <bdi dir="ltr"><code>"null"</code></bdi>، والتاريخ المستحيل تخالف العقد حتى لو القراءة نجحت. لا نحكم على دعم المصدر إن لم يصل فحصه.</dd></div>
        <div><dt>صيغة JSON القياسية</dt><dd>محلل Python الافتراضي يقبل NaN وInfinity و-Infinity كقيم خاصة خارج صيغة JSON القياسية. نرفضها عبر parse_constant قبل فحص العقد، لذلك فحص الدليل NOT_RUN. النص المقتبس "NaN" صالح كـJSON لكنه مش تاريخ. والعدد 1e400 صحيح التركيب حتى لو تحوّل إلى Infinity في قراءة Python؛ عقد التاريخ يرفض الرقم، لا نص JSON. لا نعتمد على قبول المحلل الافتراضي ولا نخلط فشل العقد بفشل الصيغة.</dd></div>
        <div><dt>تكرار مفاتيح JSON</dt><dd>في Python قد يمحو التحويل لكائن dict القيمة الأولى قبل فحص العقد. في عقد التدريب لازم كل مفتاح يظهر مرة واحدة، حتى لو القيمتان متطابقتان أو أحد الاسمين مكتوب بترميز Unicode لكنه يفكّ إلى نفس المفتاح. نحتفظ بالأزواج أولًا، ونرفض التكرار قبل تحويلها إلى dict؛ المصفوفة الشبيهة بالأزواج ليست كائن JSON. إذا النص فيه جزء زائد غير صالح، يفشل فحص القراءة أولًا. فشل العقد يترك فحص الدليل NOT_RUN حتى لو القيمة الأخيرة توافق المصدر.</dd></div>
        <div><dt>قيمة موجودة، لكن لمهمة ثانية</dt><dd>موعد التقرير لا يدعم موعد الشرائح. حتى لو رقم المصدر صحيح ومرّ العقد، لازم يطابق الدليل المهمة المقصودة.</dd></div>
        <div><dt>ثلاثة أسباب للفراغ</dt><dd><bdi dir="ltr">UNSPECIFIED</bdi> يعني غير مذكور في مصدر مقروء، و<bdi dir="ltr">UNRESOLVED</bdi> يعني غير محسوم، و<bdi dir="ltr">UNKNOWN_SOURCE</bdi> يعني تعذّر التحقّق من المصدر. لا تساوي بينهم.</dd></div>
        <div><dt>موعد ثابت</dt><dd>حذفه من الاقتراح نقص، ومطابقته للمهمة والمصدر يدعم القيمة؛ لكنه ليس إذنًا بالحفظ.</dd></div>
      </dl>
    </details>
    <p><strong>حدّ الدليل:</strong> الكود يتحقّق من عقد ضيق وحقائق اصطناعية راجعناها يدويًا. لا يستخرج معنى النص الحر، لا يقيّم نموذجًا أو دقته، وما فيه طلب API أو مفاتيح أو حفظ. حتى <bdi dir="ltr">SUPPORTED</bdi> مسودة للمراجعة. في مشروعك افصل دليل الصيغة عن المعنى وعن تأكيد المستخدم وقراءة السجل بعد الحفظ.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href="#draft-case-format">ارجع لمثال JSON والموعد</a>
      <a className={styles.secondary} href={`#${AI_EVALUATION_WORKSHEET_ID}`}>وثّق دليل مشروعك في قالب التقييم</a>
      <ProductionLabDirectoryReturn lesson={16} />
    </div>
  </section>;
}
