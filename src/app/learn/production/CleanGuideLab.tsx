import {
  PRODUCTION_CLEAN_START_LAB_FILENAME, PRODUCTION_CLEAN_START_LAB_ID,
  PRODUCTION_CLEAN_START_LAB_SOURCE, PRODUCTION_CLEAN_START_LAB_OUTPUT, PRODUCTION_CLEAN_START_LAB_URL,
} from '@/src/data/productionCleanStartLab';
import { CLEAN_START_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { ProductionSupplementFragment } from './ProductionSupplementFragment';
import styles from './production.module.css';
import { ProductionLabTrainingLog, ProductionLabDirectoryReturn } from './ProductionLabEvidence';

export function CleanGuideLab() {
  return <section className={styles.workedTrace} aria-labelledby={PRODUCTION_CLEAN_START_LAB_ID}>
    <ProductionSupplementFragment id={PRODUCTION_CLEAN_START_LAB_ID} />
    <h3 id={PRODUCTION_CLEAN_START_LAB_ID} tabIndex={-1} className={styles.jumpTarget}>مختبر إضافي: من نسخة نظيفة بالتعليمات نفسها</h3>
    <p>ملف Python يصنع تطبيق طرفية اصطناعي صغير في ستة مجلدات مؤقتة مستقلة، بنفس الكود؛ في الخامس نسخة إعداد إضافية مقصودة، وفي السادس مدخل مختلف عمدًا رغم نفس المعرّف. يشغّل فعليًا أوامر الحفظ والقراءة في عمليات منفصلة. الدليل الأول ينسى مجلد التنفيذ الصحيح؛ الثاني يحدّده. في الزوج الآخر دليل ثالث ناقص خطوة الحفظ. مختبر إضافي للمحاضرة 17، منفصل عن المختبرات الأساسية والقوالب.</p>
    <dl className={styles.concepts}>
      <div><dt>الدليل الأول <bdi dir="ltr">guide-v1</bdi></dt><dd>من المجلد الرئيسي: <bdi dir="ltr"><code>python web/app.py save</code></bdi> ثم <bdi dir="ltr"><code>python web/app.py read</code></bdi>. التطبيق يطلب ملفًا نسبيًا في مجلد تنفيذ الأمر، لذلك الحفظ يوقف عند التجهيز.</dd></div>
      <div><dt>التلميح خارج الدليل</dt><dd>نفّذ من <bdi dir="ltr"><code>web/</code></bdi>. نجاحه دليل على تشغيل مساعد، مش إن الدليل الأول كافٍ.</dd></div>
      <div><dt>الدليل الثاني <bdi dir="ltr">guide-v2</bdi></dt><dd>من <bdi dir="ltr"><code>web/</code></bdi>: <bdi dir="ltr"><code>python app.py save</code></bdi> ثم <bdi dir="ltr"><code>python app.py read</code></bdi>. المجلد الثاني جديد، بلا سجل محفوظ من الأولى.</dd></div>
      <div><dt>الدليل الناقص <bdi dir="ltr">guide-read-only</bdi></dt><dd>في C وD نفس الكود والمدخلات والدليل، والأمر الوحيد فيه <bdi dir="ltr"><code>python app.py read</code></bdi>. حفظنا في C مسبقًا بأمر خارج هذا الدليل. في D لا يوجد مخرج سابق.</dd></div>
      <div><dt>E · نجاح في المجلد الخطأ</dt><dd>نسخة جديدة بنفس guide-v1، لكن نضيف نسخة مطابقة من demo.json في الجذر. هل نجاح الحفظ والقراءة بنفس المعرّف يثبت وجود المخرج داخل web/؟</dd></div>
      <div><dt>F · نجاح مع مدخل مختلف</dt><dd>مجلد جديد بنفس كود B وguide-v2، لكن عنوان السجل في demo.json مختلف. هل نجاح العمليتين في المسار الصحيح وبنفس المعرّف يثبت أن المدخلات والنتيجة تطابق المرجع المستقل؟</dd></div>
    </dl>
    <ol className="list-decimal space-y-1 ps-6">
      <li>اقرأ كود التطبيق والأدلة الثلاثة، وراقب مجلد التنفيذ لا اسم الملف وحده.</li>
      <li>نزّل الملف إلى مجلد تدريب. يحتاج Python 3.11+ ومكتباته القياسية فقط. شغّل <bdi dir="ltr"><code>python3 clean_guide_lab.py</code></bdi> يدويًا. الملف ينشئ مجلدًا مؤقتًا للتجربة وينظّفه بعد الانتهاء؛ ما بيلمس ملفات مشروعك.</li>
      <li>قارن سجل العائق الأول والحفظ المساعد والإعادة المستقلة. تحقّق من موضع المخرج المعتمد ومعرّف وقيمة السجل في قراءة العملية الثانية، مش رسالة نجاح الحفظ فقط.</li>
    </ol>
    <a className={`${styles.secondary} no-print`} href={PRODUCTION_CLEAN_START_LAB_URL} download={PRODUCTION_CLEAN_START_LAB_FILENAME} aria-label={`تنزيل مختبر دليل التشغيل: ${PRODUCTION_CLEAN_START_LAB_FILENAME}`}>نزّل ملف التدريب <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_CLEAN_START_LAB_FILENAME}</bdi></a>
    <ProductionLabTrainingLog />
    <details className={styles.releaseAnswer}>
      <summary>اقرأ كود المختبر قبل التشغيل</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="كود مختبر دليل التشغيل"><code>{PRODUCTION_CLEAN_START_LAB_SOURCE}</code></pre>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>قارن مع مخرجات التشغيل المتوقعة</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="مخرجات مختبر دليل التشغيل">{PRODUCTION_CLEAN_START_LAB_OUTPUT}</pre>
      <p>في A خرجت العملية بالرمز 2 قبل الحفظ والقراءة؛ السبب المشاهَد ملف الإعداد النسبي مش موجود من المجلد الحالي. بعد تلميح المجلد نجاح A مساعد. في B بدأ التشغيل بنفس الكود والبيانات ومن دليل ثانٍ آلي، وقرأ السجل المحدد بعد الحفظ في عملية منفصلة.</p>
      <p>في C قرأ الدليل الناقص السجل الصحيح من ملف أنشأه تشغيل سابق؛ لم ينفذ الدليل خطوة حفظ. في D الدليل نفسه والكود والمدخلات نفسها، لكنه خرج بالرمز 4 لأن ملف saved.json غير موجود. تطابق قيمة القراءة في C لا يثبت قدرة الدليل على إنشاء المخرج من البداية. احتفظ بهذا الفرق بدل إعلان نجاح إعادة التجربة من مجلد نظيف. ما حذفنا أي ملف مشروع أو ذاكرة مؤقتة حقيقية.</p>
      <p>في E رجع SAVE_OK وREAD_OK بنفس المعرّف والعنوان في عمليتين منفصلتين، لكن الملف الذي أُنشئ هو saved.json في الجذر، وليس web/saved.json الذي يتوقعه العقد. نسخة الإعداد الإضافية أخفت خطأ المجلد دون إصلاحه. فحص القراءة المستقلة من web/ رجّع الرمز 4، ولم ينشئ الملف. نجاح الرسائل والقيمة لا يثبت موضع المخرج المطلوب. لا تنسخ ملفات الإعداد عشوائيًا لإخفاء خطأ المسار في مشروعك.</p>
      <p>في F نجح الحفظ والقراءة من مجلد نظيف وبنفس المعرّف والمسار المعتمد، لكن العنوان المقروء Old chapter بدل Read chapter. المدخل الاصطناعي هو الذي تغيّر؛ رسالة النجاح تثبت تنفيذ العمليتين على ذلك المدخل، مش تطابقهما مع البيانات المعتمدة. لا تعتبر الرسالتين أو المعرّف وحده دليل إعادة الرحلة المطلوبة. افحص مصدر البيانات والقيمة المتوقعة والمرصودة من مرجع مستقل، وسجّل اختلاف المدخل قبل إعادة التجربة؛ لا تعدّل بيانات حقيقية لمجرد مطابقة اختبار.</p>
    </details>
    <p><strong>حدّ الدليل:</strong> هذه إعادة آلية لتعليمات منظّمة في بيئة تدريبية على مفسّر Python الحالي (<bdi dir="ltr"><code>sys.executable -I -B</code></bdi>). لا تثبت وضوح دليل بشري لزميل جديد، ولا تثبيت حزم من الإنترنت أو جاهزية خادم أو قاعدة بيانات مشروعك. سجّل تجربة الزميل المستقلة منفصلة، مع نسخة الدليل والكود والبيئة؛ اكتب «لم تُنفّذ» قبل التجربة.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href="#clean-start-assisted">ارجع لمثال التشغيل بمساعدة</a>
      <a className={styles.secondary} href={`#${CLEAN_START_WORKSHEET_ID}`}>وثّق دليل مشروعك في قالب التشغيل</a>
      <ProductionLabDirectoryReturn lesson={17} />
    </div>
  </section>;
}
