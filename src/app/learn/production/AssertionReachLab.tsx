import {
  PRODUCTION_ASSERTION_LAB_FILENAME, PRODUCTION_ASSERTION_LAB_ID,
  PRODUCTION_ASSERTION_LAB_SOURCE, PRODUCTION_ASSERTION_LAB_OUTPUT, PRODUCTION_ASSERTION_LAB_URL,
} from '@/src/data/productionAssertionLab';
import { QA_ASSERTION_EXAMPLE_ID, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { ProductionSupplementFragment } from './ProductionSupplementFragment';
import styles from './production.module.css';
import { ProductionLabTrainingLog, ProductionLabDirectoryReturn } from './ProductionLabEvidence';

export function AssertionReachLab() {
  return <section className={styles.workedTrace} aria-labelledby={PRODUCTION_ASSERTION_LAB_ID}>
    <ProductionSupplementFragment id={PRODUCTION_ASSERTION_LAB_ID} />
    <h3 id={PRODUCTION_ASSERTION_LAB_ID} tabIndex={-1} className={styles.jumpTarget}>مختبر إضافي: هل وصل الاختبار لشرط التحقّق؟</h3>
    <p>ملف Python مستقل يشغّل <bdi dir="ltr">unittest</bdi> فعليًا على نتائج قراءة اصطناعية في الذاكرة. شرط القبول في التدريب: وجود الواجب <bdi dir="ltr"><code>HW-LOCAL-41</code></bdi> بعنوان <bdi dir="ltr"><code>Read chapter</code></bdi>. هذا المختبر الإضافي للمحاضرة 15 منفصل عن المختبرات الأساسية والقوالب.</p>
    <ol className="list-decimal space-y-1 ps-6">
      <li>اقرأ الاختبار. شوف كيف النسخة الشرطية بتخرج لما المعرّف مش موجود بدون فشل، وقارنها بالنسخة اللي بتفرض وجوده.</li>
      <li>نزّل الملف لمجلد تدريب مستقل. تحتاج Python 3.11+ مع مكتبة <bdi dir="ltr">unittest</bdi> القياسية. شغّل يدويًا <bdi dir="ltr"><code>python3 assertion_reach_lab.py</code></bdi>.</li>
      <li>قارن التقرير الفعلي وعدّادات الوصول لكل شرط، مش عدد الحالات وحده. حالتان لازم تفشلا في المختبر عمدًا.</li>
    </ol>
    <a className={`${styles.secondary} no-print`} href={PRODUCTION_ASSERTION_LAB_URL} download={PRODUCTION_ASSERTION_LAB_FILENAME} aria-label={`تنزيل مختبر التحقّق: ${PRODUCTION_ASSERTION_LAB_FILENAME}`}>نزّل ملف التدريب <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_ASSERTION_LAB_FILENAME}</bdi></a>
    <ProductionLabTrainingLog />
    <details className={styles.releaseAnswer}>
      <summary>اقرأ كود المختبر قبل التشغيل</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="كود مختبر وصول التحقّق"><code>{PRODUCTION_ASSERTION_LAB_SOURCE}</code></pre>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>قارن مع مخرجات التشغيل المتوقعة</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="مخرجات مختبر وصول التحقّق">{PRODUCTION_ASSERTION_LAB_OUTPUT}</pre>
      <dl className={styles.concepts}>
        <div><dt>الأولى: سجل غائب</dt><dd>تقرير نجاح، لكن عدّادَا الوجود والعنوان صفر. حتى عدد الاختبارات المتخطّاة رسميًا صفر: الخروج المبكر مش تخطّي معلن.</dd></div>
        <div><dt>الثانية: نفس السجل الغائب</dt><dd>فشل شرط الوجود، ولم يصل لشرط العنوان. لا تسجّل أن العنوان فشل؛ لم يُفحص.</dd></div>
        <div><dt>الثالثة: عنوان خاطئ</dt><dd>الوجود نجح والعنوان فشل. هذا يلتقط خطأ مختلف عن غياب السجل.</dd></div>
        <div><dt>الرابعة: سجل مطابق</dt><dd>الشرطان نُفّذا ونجحا في بيانات التدريب.</dd></div>
      </dl>
      <p>رسالة <bdi dir="ltr"><code>TRAINING CHECKS OK</code></bdi> تعني أن التجربة رصدت النتائج الأربع المتوقّعة بما فيها فشلان مقصودان. ليست تقرير نجاح للحالات الأربع.</p>
    </details>
    <p><strong>حدّ الدليل:</strong> هذه اختبارات فعلية لقراءة اصطناعية، لا تحاكي متصفحًا ولا تشغّل طلب حفظ أو API أو قاعدة بيانات. في مشروعك جهّز بيانات مأذونة ومعيارًا مستقلًا، وثّق التحقّق من نتيجة الحفظ الفعلية ومن كل حقل مطلوب. اكتب «لم يُنفّذ» قبل الفحص.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href={`#${QA_ASSERTION_EXAMPLE_ID}`}>ارجع لمثال الاختبار الأخضر</a>
      <a className={styles.secondary} href={`#${TEST_EVIDENCE_WORKSHEET_ID}`}>وثّق دليل مشروعك في القالب الفارغ</a>
      <ProductionLabDirectoryReturn lesson={15} />
    </div>
  </section>;
}
