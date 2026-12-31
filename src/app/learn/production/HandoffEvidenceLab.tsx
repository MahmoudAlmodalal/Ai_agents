import {
  PRODUCTION_HANDOFF_LAB_FILENAME, PRODUCTION_HANDOFF_LAB_ID,
  PRODUCTION_HANDOFF_LAB_SOURCE, PRODUCTION_HANDOFF_LAB_OUTPUT, PRODUCTION_HANDOFF_LAB_URL,
} from '@/src/data/productionHandoffLab';
import { DEMO_CASE_STUDY_ID } from '@/src/lib/productionAnchors';
import { ProductionSupplementFragment } from './ProductionSupplementFragment';
import styles from './production.module.css';
import { ProductionLabTrainingLog, ProductionLabDirectoryReturn } from './ProductionLabEvidence';

export function HandoffEvidenceLab() {
  return <section className={styles.workedTrace} aria-labelledby={PRODUCTION_HANDOFF_LAB_ID}>
    <ProductionSupplementFragment id={PRODUCTION_HANDOFF_LAB_ID} />
    <h3 id={PRODUCTION_HANDOFF_LAB_ID} tabIndex={-1} className={styles.jumpTarget}>مختبر إضافي: افحص الدليل في الحزمة اللي رح تسلّمها</h3>
    <p>ملف Python يصنع 15 حزمة ZIP اصطناعية في الذاكرة ويقرأ الملف المسمّى <bdi dir="ltr"><code>evidence.json</code></bdi> من كل حزمة. المرجع المطلوب في التدريب: النسخة <bdi dir="ltr"><code>build-B-training</code></bdi> وحالة <bdi dir="ltr"><code>SAVE-04</code></bdi> وتشغيل <bdi dir="ltr"><code>RUN-07</code></bdi> وبيئة <bdi dir="ltr"><code>staging-fixture</code></bdi>. هذا مختبر إضافي للمحاضرة 20، منفصل عن المختبرات الأساسية والقوالب.</p>
    <dl className={styles.concepts}>
      <div><dt>وجود الملف وبصمته</dt><dd>نقرأ العضو المقصود بالاسم من الحزمة نفسها ونقارن بصمة <bdi dir="ltr">SHA-256</bdi> بمرجع البايتات قبل التجهيز. الاسم وحده لا يكفي. إذا مرجع البصمة المستقل غائب، النتيجة UNVERIFIED؛ بصمة الملف المستلم نفسه لا تصبح مرجعًا مستقلًا.</dd></div>
      <div><dt>مرجع الدليل</dt><dd>حتى إذا تطابقت البايتات، افتح معلومات النسخة ومعرّف الحالة. ملف صحيح من نسخة A أو حالة ثانية لا يدعم الادعاء عن B وSAVE-04. حتى لو النسخة والحالة طابقتا، تشغيل RUN-06 أو بيئة local-fixture غير التشغيل والبيئة المطلوبين.</dd></div>
      <div><dt>النتيجة المدوّنة</dt><dd>اقرأ <bdi dir="ltr">PASS / FAIL / NOT_RUN</bdi> كما وردت في الملف. مطابقة الملف والمرجع لا تغيّر نتيجة الاختبار ولا تثبت صحّة ما كُتب فيه.</dd></div>
    </dl>
    <ol className="list-decimal space-y-1 ps-6">
      <li>اقرأ الحالات والمرجع، وتوقّع أيها يسمح بمراجعة التقرير المطلوب.</li>
      <li>نزّل الملف إلى مجلد تدريب مستقل. Python 3.11+ مع مكتباته القياسية يكفي. شغّل يدويًا <bdi dir="ltr"><code>python3 handoff_evidence_lab.py</code></bdi>. الحزم في الذاكرة، ولا يفتح ملفات مشروعك.</li>
      <li>قارن حالة الملف وحالة المصدر والنتيجة المكتوبة منفصلة، ودوّن أي خطوة لم تصل إليها المراجعة.</li>
    </ol>
    <a className={`${styles.secondary} no-print`} href={PRODUCTION_HANDOFF_LAB_URL} download={PRODUCTION_HANDOFF_LAB_FILENAME} aria-label={`تنزيل مختبر حزمة الإنجاز: ${PRODUCTION_HANDOFF_LAB_FILENAME}`}>نزّل ملف التدريب <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_HANDOFF_LAB_FILENAME}</bdi></a>
    <ProductionLabTrainingLog />
    <details className={styles.releaseAnswer}>
      <summary>اقرأ كود المختبر قبل التشغيل</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="كود مختبر حزمة الإنجاز"><code>{PRODUCTION_HANDOFF_LAB_SOURCE}</code></pre>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>قارن مع مخرجات التشغيل المتوقعة</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="مخرجات مختبر حزمة الإنجاز">{PRODUCTION_HANDOFF_LAB_OUTPUT}</pre>
      <p>ملف غائب أو متغيّر يوقف مراجعة المرجع؛ ملف مطابق من نسخة أقدم أو حالة ثانية لا يطابق المطلوب. وكذلك مرجع بصمة غائب يترك التحقق غير مؤكد، وملف مطابق من تشغيل آخر أو بيئة أخرى يوقف مراجعة نتيجته لهذا الادعاء. خمس حالات جديدة تطابق بصمة البايتات نفسها لكن التقرير غير صالح للمراجعة: ترميز UTF-8 غير صالح، JSON ناقص، حقل البيئة غائب، حالة GREEN غير معتمدة، أو نطاق يزعم تنفيذ مشروع خلاف عقد التدريب. نحتفظ بـ MATCH للبصمة لكن نرجع INVALID_ENCODING أو INVALID_JSON أو INVALID_CONTRACT، والنتيجة NOT_REVIEWED. مطابقة البصمة لا تجعل تقريرًا غير مقروء أو مخالفًا للعقد دليلًا. الحالات الثلاث الأخيرة تطابق الملف والمرجع لكنها تحمل نتائج مدوّنة مختلفة. حتى <bdi dir="ltr">DECLARED_PASS</bdi> يعني «التقرير كتب نجاح»، وليس إن تجربة المشروع انشغّلت هون.</p>
    </details>
    <p><strong>حدّ الدليل:</strong> فحص البايتات والمرجع تم فعليًا على حزم وتقارير مصنوعة للتدريب؛ البصمة تحتاج مرجعًا موثوقًا ولا تثبت مصدر التقرير أو صحته أو إذن المشاركة. لا فيديو أو اختبار مشروع أو مراجعة صلاحيات مستلم أو قبول تسليم تم هنا. في مشروعك افحص الحزمة المسموح مشاركتها بصلاحية المراجع، وافتح موضع الدليل، ودوّن نتيجة الاختبار والعرض الحقيقيين منفصلين.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href="#demo-pin-evidence">ارجع لمثال تحديد موضع الدليل</a>
      <a className={styles.secondary} href={`#${DEMO_CASE_STUDY_ID}`}>وثّق نتائج ودليل مشروعك في قالب ملف الإنجاز</a>
      <ProductionLabDirectoryReturn lesson={20} />
    </div>
  </section>;
}
