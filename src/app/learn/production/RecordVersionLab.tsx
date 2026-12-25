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
    <p>في المقارنة فوق جرّبنا عقدين بلا قاعدة بيانات. هون ملف Python مستقل بننفّذه يدويًا، فيه سجل اصطناعي واحد بقاعدة SQLite في الذاكرة فقط. لا يحتاج خادمًا أو مكتبات خارجية أو ملفات مشروعك. هذا مختبر إضافي للمحاضرة 14، مش واحد من مختبرات المواضيع ولا قالب توثيق.</p>
    <ol className="list-decimal space-y-1 ps-6">
      <li>افتح الكود واقرأ شرط <bdi dir="ltr"><code>WHERE id = ? AND version = ?</code></bdi>. ليش لازم نقارن الإصدار وقت الكتابة نفسها؟</li>
      <li>نزّل الملف إلى مجلد تدريب مستقل. تحتاج Python 3.11 أو أحدث مع مكتبة <bdi dir="ltr">sqlite3</bdi> القياسية. من الطرفية شغّل <bdi dir="ltr"><code>python3 version_guard_lab.py</code></bdi>.</li>
      <li>قارن عدد الصفوف المتأثرة والقيمتين والإصدار بعد كل محاولة. دوّن مخرجات تشغيلك لا التوقعات المكتوبة.</li>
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
    </details>
    <p><strong>حدّ الدليل:</strong> تشغيل الملف ينفّذ SQL فعليًا على قاعدة ذاكرة معزولة بترتيب محدّد، لكنه لا يختبر ردود HTTP، الصلاحيات، طلبين متزامنين أو قاعدة مشروعك. مفتاح الإصدار ليس بديلًا عن التحقق من الحق في التعديل. لا تعِد إرسالًا بصمت لمجرّد أن المحاولة أثرت بصفر صفوف. سجّل «لم يُنفّذ» إذا لم تشغّل فحص مشروعك بعد.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href={`#${INTEGRATION_WORKSHEET_ID}`}>وثّق دليل مشروعك في قالب مراجعة الربط</a>
      <ProductionLabDirectoryReturn lesson={14} />
    </div>
  </section>;
}
