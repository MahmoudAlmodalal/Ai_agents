import {
  PRODUCTION_VERSION_LAB_FILENAME, PRODUCTION_VERSION_LAB_ID, PRODUCTION_VERSION_LAB_OUTPUT,
  PRODUCTION_VERSION_LAB_SOURCE, PRODUCTION_VERSION_LAB_URL,
} from '@/src/data/productionVersionLab';
import styles from './production.module.css';
import { ProductionLabTrainingLog, ProductionLabDirectoryReturn } from './ProductionLabEvidence';
import { ProductionSupplementFragment } from './ProductionSupplementFragment';
import { INTEGRATION_WORKSHEET_ID } from '@/src/lib/productionAnchors';

export function RecordVersionLab() {
  return <section className="rounded-xl border border-[var(--border-color)] p-3 space-y-2" aria-labelledby={PRODUCTION_VERSION_LAB_ID}>
    <ProductionSupplementFragment id={PRODUCTION_VERSION_LAB_ID} />
    <h4 id={PRODUCTION_VERSION_LAB_ID} tabIndex={-1} className={styles.jumpTarget}>مختبر إضافي: افحص إصدار السجل فعليًا في SQLite</h4>
    <p>في المقارنة فوق جرّبنا عقدين بلا قاعدة بيانات. هون ملف Python مستقل بننفّذه يدويًا، فيه خمس تجارب مستقلة بقواعد SQLite في الذاكرة فقط، كل واحدة بسجل اصطناعي نشط واحد. لا يحتاج خادمًا أو مكتبات خارجية أو ملفات مشروعك. هذا مختبر إضافي للمحاضرة 14، مش واحد من مختبرات المواضيع ولا قالب توثيق.</p>
    <ol className="list-decimal space-y-1 ps-6">
      <li>افتح الكود واقرأ شرط <bdi dir="ltr"><code>WHERE id = ? AND version = ?</code></bdi>. ليش لازم نقارن الإصدار وقت الكتابة نفسها؟</li>
      <li>نزّل الملف إلى مجلد تدريب مستقل. تحتاج Python 3.11 أو أحدث مع مكتبة <bdi dir="ltr">sqlite3</bdi> القياسية. من الطرفية شغّل <bdi dir="ltr"><code>python3 version_guard_lab.py</code></bdi>.</li>
      <li>قارن عدد الصفوف المتأثرة والقيمتين والإصدار بعد كل محاولة. في تجربتين منفصلتين نعيد استخدام معرّف العرض ونبدأ الإصدار من 1 لسجل جديد. توقّع هل المسودة القديمة ستعدّله؟ وفي تجربتين إضافيتين يتغير عنوان السجل من مسار كتابة آخر، مرة بلا رفع الإصدار ومرة مع رفعه. دوّن مخرجات تشغيلك لا التوقعات المكتوبة.</li>
    </ol>
    <a className={`${styles.secondary} no-print`} href={PRODUCTION_VERSION_LAB_URL} download={PRODUCTION_VERSION_LAB_FILENAME} aria-label={`تنزيل مختبر الإصدار: ${PRODUCTION_VERSION_LAB_FILENAME}`}>نزّل ملف التدريب <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_VERSION_LAB_FILENAME}</bdi></a>
    <ProductionLabTrainingLog />
    <details className={styles.releaseAnswer}>
      <summary>اقرأ كود المختبر قبل التشغيل</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="كود مختبر إصدار السجل"><code>{PRODUCTION_VERSION_LAB_SOURCE}</code></pre>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>قارن مع المخرجات المتوقعة</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="المخرجات المتوقعة لاختبار الإصدار">{PRODUCTION_VERSION_LAB_OUTPUT}</pre>
      <p>تعديل A أثّر بصف واحد وزاد الإصدار إلى 2. محاولة B القديمة أثرت بصفر صفوف؛ القراءة لنفس المعرّف أظهرت وجوده بالإصدار 2 وعنوان A بقي. الصفر وحده ما بيحدّد سبب عدم التعديل. بعد مراجعة الإصدار 2 وموافقة مستقلة مفترضة في السيناريو، B غيّر الموعد فقط وبقي العنوان، وزاد الإصدار إلى 3.</p>
      <p>في التجربتين التاليتين، المسودة القديمة تشير إلى G1، لكن نفس معرّف العرض HW-LOCAL-42 والإصدار 1 أصبحا لسجل جديد G2 بعنوان مختلف وموعد الجمعة. الشرط بالمعرّف والإصدار وحدهما يغيّر G2 إلى الأربعاء رغم أنها مسودة لسجل آخر. إضافة هوية إنشاء ثابتة إلى شرط الكتابة تعيد صفر صفوف وتبقي الجمعة. تعديل جديد مبني على G2 ينجح ويغيّر الموعد إلى الخميس. لا نعيد إرسال المسودة القديمة.</p>
      <p>في التجربتين الأخيرتين، كاتب آخر يغيّر Original إلى Alternate edit. إذا لم يرفع الإصدار، يبقى 1؛ فتنجح مسودة Old draft القديمة وتستبدل العنوان رغم شرط الإصدار. في النسخة الضابطة، تغيير الكاتب الآخر يرفع الإصدار إلى 2؛ المحاولة القديمة تؤثر بصفر صفوف ويبقى Alternate edit. لازم كل مسار يغيّر قيمة محمية يحدّث الإصدار وفق عقد موحّد، مش مسار الحفظ في الواجهة وحده. ما فحصنا trigger أو ترحيل أو كاتبًا متزامنًا.</p>
      <p>إذا كان معرّف السجل نفسه فريدًا ولا يُعاد استخدامه أبدًا، فلا تحتاج بالضرورة حقل generation إضافيًا. G1 وG2 مجرد قيم تدريب ثابتة؛ في مشروعك وثّق كيف تضمن عدم إعادة استخدام هوية الإنشاء. القراءة اللاحقة في هذه العينة متسلسلة وليست إثباتًا لسلامة كل حالات التزامن.</p>
    </details>
    <p><strong>حدّ الدليل:</strong> تشغيل الملف ينفّذ SQL فعليًا على قاعدة ذاكرة معزولة بترتيب محدّد، لكنه لا يختبر ردود HTTP، الصلاحيات، طلبين متزامنين أو قاعدة مشروعك. مفتاح الإصدار ليس بديلًا عن التحقق من الحق في التعديل. لا تعِد إرسالًا بصمت لمجرّد أن المحاولة أثرت بصفر صفوف. سجّل «لم يُنفّذ» إذا لم تشغّل فحص مشروعك بعد.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href={`#${INTEGRATION_WORKSHEET_ID}`}>وثّق دليل مشروعك في قالب مراجعة الربط</a>
      <ProductionLabDirectoryReturn lesson={14} />
    </div>
  </section>;
}
