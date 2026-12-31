import {
  PRODUCTION_ROLLBACK_LAB_FILENAME, PRODUCTION_ROLLBACK_LAB_ID,
  PRODUCTION_ROLLBACK_LAB_SOURCE, PRODUCTION_ROLLBACK_LAB_OUTPUT, PRODUCTION_ROLLBACK_LAB_URL,
} from '@/src/data/productionRollbackLab';
import { RELEASE_CODE_ROLLBACK_ID, RELEASE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { ProductionSupplementFragment } from './ProductionSupplementFragment';
import styles from './production.module.css';
import { ProductionLabTrainingLog, ProductionLabDirectoryReturn } from './ProductionLabEvidence';

export function RollbackCompatibilityLab() {
  return <section className={styles.workedTrace} aria-labelledby={PRODUCTION_ROLLBACK_LAB_ID}>
    <ProductionSupplementFragment id={PRODUCTION_ROLLBACK_LAB_ID} />
    <h3 id={PRODUCTION_ROLLBACK_LAB_ID} tabIndex={-1} className={styles.jumpTarget}>مختبر إضافي: رجوع الكود مش رجوع البيانات</h3>
    <p>نفّذ SQL فعليًا في سبع قواعد SQLite مستقلة بالذاكرة، كل واحدة تبدأ بواجب اصطناعي <bdi dir="ltr"><code>HW-72</code></bdi> وموعد 10 يونيو 2027. قارئ قديم يستخدم <bdi dir="ltr"><code>due_on</code></bdi> وقارئ جديد يستخدم <bdi dir="ltr"><code>due_date</code></bdi>. المختبر إضافي للمحاضرة 18، منفصل عن المختبرات الأساسية والقوالب.</p>
    <dl className={styles.concepts}>
      <div><dt>A · تغيير الاسم مباشرة</dt><dd>الترحيل يحوّل اسم العمود؛ الكتابة الجديدة تطابق موعد 12 يونيو. جرّب نفس القارئ القديم واتحقق من المخطط والقيمة بعد فشله.</dd></div>
      <div><dt>B · إضافة ونسخ فقط</dt><dd>العمودان يقرآن 10 يونيو قبل الكتابة. بعد تعديل الجديد وحده، شوف شو يقرأ القديم: وجود العمود ليس ضمانًا لصحة القيمة.</dd></div>
      <div><dt>C · مسار توافق تدريبي منفصل</dt><dd>تجربة جديدة نظيفة تحافظ على الكتابة في العمود القديم أثناء التداخل. مش إصلاح للقاعدة B. Trigger يحدّث العمود الجديد في نفس المعاملة عند تعديل القديم.</dd></div>
      <div><dt>D · الإضافة ليست التعديل</dt><dd>قاعدة جديدة بنفس مشغّل UPDATE فقط. عدّل السجل الأول ثم أضف سجلًا ثانيًا باستخدام العمود القديم. اقرأ كلا المعرّفين من القارئين بدل الاكتفاء بفحص السجل الأول.</dd></div>
      <div><dt>E · فراغ النقل مقابل المسح المقصود</dt><dd>قاعدة جديدة فيها سجلان لهما نفس الموعد القديم وNULL في الحقل الجديد. الأول بانتظار النقل والثاني مسح موعده صراحة بمؤشر جاهزية مستقل. هل COALESCE يميز بينهما؟</dd></div>
      <div><dt>F · دفعة نقل متأخرة</dt><dd>قاعدتان مستقلتان بالتسلسل نفسه: التقط الموعد القديم لسجلين، ثم امسح موعد HW-72 في الحقل الجديد مع مؤشر الجاهزية. قارن إعادة كتابة اللقطة بلا شرط مع تحديث السجل الذي ما زال غير جاهز فقط.</dd></div>
    </dl>
    <ol className="list-decimal space-y-1 ps-6">
      <li>اقرأ الكود، وتوقّع نتيجة القراءة القديمة والجديدة بعد كل تعديل، بما فيها مسح الموعد بقيمة <bdi dir="ltr">NULL</bdi>.</li>
      <li>نزّل الملف إلى مجلد تدريب مستقل. Python 3.11+ مع <bdi dir="ltr">sqlite3</bdi> القياسية يكفي. شغّل يدويًا <bdi dir="ltr"><code>python3 rollback_compatibility_lab.py</code></bdi>.</li>
      <li>قارن المخطط والقيم ومعرّف السجل بدل عدد الصفوف. الفشل في A وB والإضافة في D والقراءة البديلة في E والدفعة غير المشروطة في F متوقّع في التدريب، لكنه لو ظهر في شرط إصدار حقيقي يوقف القرار.</li>
    </ol>
    <a className={`${styles.secondary} no-print`} href={PRODUCTION_ROLLBACK_LAB_URL} download={PRODUCTION_ROLLBACK_LAB_FILENAME} aria-label={`تنزيل مختبر توافق الرجوع: ${PRODUCTION_ROLLBACK_LAB_FILENAME}`}>نزّل ملف التدريب <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_ROLLBACK_LAB_FILENAME}</bdi></a>
    <ProductionLabTrainingLog />
    <details className={styles.releaseAnswer}>
      <summary>اقرأ كود المختبر قبل التشغيل</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="كود مختبر توافق الرجوع"><code>{PRODUCTION_ROLLBACK_LAB_SOURCE}</code></pre>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>قارن مع مخرجات التشغيل المتوقعة</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="مخرجات مختبر توافق الرجوع">{PRODUCTION_ROLLBACK_LAB_OUTPUT}</pre>
      <p>في A، فشل القارئ القديم، لكن العمود الجديد وقيمة 12 يونيو ظلا موجودين؛ اختيار القارئ القديم لم يستعد المخطط أو البيانات. في B، القراءة القديمة تنجح شكليًا لكنها تعرض 10 يونيو مقابل 12 يونيو. في C، مسار التعديل المشترك أعطى القيم نفسها في القراءتين، بما فيها المسح الصريح.</p>
      <p>في D توافق تعديل HW-72 فعليًا، لكن عند إضافة HW-73 بموعد 14 يونيو من المسار القديم رجّع القارئ القديم الموعد، والجديد رجّع NULL. السجلان موجودان؛ عدد الصفوف وقراءة HW-72 طابقا، لكن توافق إضافة HW-73 فشل. مشغّل UPDATE لا يغطي INSERT. اقتراح معالجة مسار الإضافة يحتاج فحصًا مستقلًا؛ لم ننفّذ إصلاحه في المختبر.</p>
      <p>في E، قيمة NULL وحدها لا تقول هل الحقل الجديد غير منقول أم الموعد ممسوح عمدًا. <bdi dir="ltr"><code>COALESCE(due_date,due_on)</code></bdi> يعيد 10 يونيو لكلا السجلين فيعيد الموعد الممسوح خطأً. في العينة، مؤشر <bdi dir="ltr"><code>due_date_ready</code></bdi> يحدد المصدر المعتمد، فتعود NULL للسجل HW-73 و10 يونيو للسجل HW-72. لكن القارئ القديم لا يعرف المؤشر ويظل يعرض 10 يونيو لـ HW-73. اختيار المصدر في القارئ الجديد وحده ليس توافق رجوع.</p>
      <p>في F، الدفعة القديمة بلا شرط تعدّل السجلين وتعيد الموعد الممسوح في HW-72 مع أن التنفيذ نجح. في قاعدة مستقلة، شرط <bdi dir="ltr"><code>due_date_ready=0</code></bdi> داخل التحديث نفسه يترك HW-72 كما هو (صفر صفوف معدلة) وينقل HW-73 (صف واحد). اقرأ قيمة كل معرّف بعد المعاملة؛ صفر تعديل للأول ليس فشلًا هنا. لكن القارئ القديم ما زال يعرض موعد HW-72 السابق؛ حماية النقل ليست إثبات توافق الرجوع.</p>
    </details>
    <p><strong>حدّ الدليل:</strong> فحص C يختبر تعديل سجل موجود فقط، بشكل متسلسل، والمسار الجديد يتعمّد الكتابة في العمود القديم أثناء مرحلة التوافق. لا يختبر الإضافة في C؛ فحص D المحدود يكشف فشل مسار إضافة واحد. E يختبر قراءتين من حالة معروفة، لا بروتوكول ترحيل كاملًا؛ ضمان تحديث المؤشر وتوافق مسارات الكتابة القديمة يحتاج دليلًا مستقلًا. F يعيد ترتيبًا متسلسلًا معلومًا للكتابة والدفعة في اتصال واحد؛ لا يثبت سلامة التزامن أو حداثة اللقطة إذا تغيّر المصدر وهو غير جاهز. لا نختبر الحذف أو الكتابات المتزامنة أو تحويل كل السجلات أو PostgreSQL أو استعادة نسخة احتياطية أو نشرًا حقيقيًا. نفّذ خطة مستقلة لكل مسار مطلوب في مشروعك، ولا تستخدم كود التدريب لتعديل قاعدة مشروعك.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href={`#${RELEASE_CODE_ROLLBACK_ID}`}>ارجع لمثال رجوع الكود</a>
      <a className={styles.secondary} href={`#${RELEASE_WORKSHEET_ID}`}>وثّق خطة الرجوع ودليل مشروعك</a>
      <ProductionLabDirectoryReturn lesson={18} />
    </div>
  </section>;
}
