import {
  PRODUCTION_INCIDENT_LAB_FILENAME, PRODUCTION_INCIDENT_LAB_ID,
  PRODUCTION_INCIDENT_LAB_SOURCE, PRODUCTION_INCIDENT_LAB_OUTPUT, PRODUCTION_INCIDENT_LAB_URL,
} from '@/src/data/productionIncidentLab';
import { INCIDENT_COVERAGE_EXAMPLE_ID, INCIDENT_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { ProductionSupplementFragment } from './ProductionSupplementFragment';
import styles from './production.module.css';
import { ProductionLabTrainingLog, ProductionLabDirectoryReturn } from './ProductionLabEvidence';

export function IncidentCoverageLab() {
  return <section className={styles.workedTrace} aria-labelledby={PRODUCTION_INCIDENT_LAB_ID}>
    <ProductionSupplementFragment id={PRODUCTION_INCIDENT_LAB_ID} />
    <h3 id={PRODUCTION_INCIDENT_LAB_ID} tabIndex={-1} className={styles.jumpTarget}>مختبر إضافي: التغطية ونسبة الفشل من نفس المحاولات</h3>
    <p>ملف Python يحسب نتائج خمس عشرة حالة اصطناعية باستخدام قائمة معرّفات دخول مستقلة وسجل نتائج، ويرفض حالة إضافية بقائمة دخول غير صالحة. اتفقنا في التدريب على الفترة والعملية ومعرّفات المحاولات مسبقًا؛ ما بنعتبر سطر السجل محاولة جديدة ولا النتيجة الغائبة نجاحًا. المختبر إضافي للمحاضرة 19، منفصل عن المختبرات الأساسية والقوالب.</p>
    <dl className={styles.concepts}>
      <div><dt>التغطية</dt><dd>عدد المعرّفات ذات نتيجة مؤكّدة ÷ عدد المعرّفات المستقلة في الفترة. إذا القائمة فارغة، التغطية لا تنطبق. أما إذا كان فيها دخول معروف ولم تُقَس أي نتيجة فالتغطية صفر، ونسبة الفشل المقاسة لا تنطبق؛ لا تخلط الحالتين.</dd></div>
      <div><dt>الفشل المقاس</dt><dd>الفشل ÷ المحاولات المقاسة فقط. اذكر بجانبه المجهول، والتكرار، والنتائج الخارجة عن الفترة أو المتعارضة.</dd></div>
      <div><dt>نطاق ممكن</dt><dd>الفشل المعروف ÷ الإجمالي إلى (الفشل المعروف + المجهول) ÷ الإجمالي، بافتراض كل مجهول قد ينجح أو يفشل. هذا نطاق للقيم الممكنة، مش قياسًا أو توقّعًا.</dd></div>
      <div><dt>نتيجة العملية النهائية</dt><dd>تحتاج معرّف عملية ونتيجة نهائية مستقلة، لا تجمع محاولات الشبكة وتصنّفها كعمليات مستخدم.</dd></div>
      <div><dt>هوية مرتبطة بالنطاق</dt><dd>إذا أمكن تكرار المعرّف القصير في أكثر من فترة أو عملية، نحتاج مفتاح ربط يتضمن الفترة والعملية والمعرّف وفق عقد العينة. لا نفترض أن الاسم وحده فريد عالميًا.</dd></div>
    </dl>
    <ol className="list-decimal space-y-1 ps-6">
      <li>اقرأ قائمة المعرّفات ومصدر النتائج لكل حالة، وتوقّع عدد المجهول والفشل.</li>
      <li>نزّل الملف لمجلد تدريب مستقل. Python 3.11+ ومكتباته القياسية تكفي. شغّل يدويًا <bdi dir="ltr"><code>python3 incident_coverage_lab.py</code></bdi>.</li>
      <li>قارن النسب ومقاماتها، ودوّن ليش ما بصير تغلق حادثًا من عيّنة ناقصة أو من عداد غير مربوط بالعملية.</li>
    </ol>
    <a className={`${styles.secondary} no-print`} href={PRODUCTION_INCIDENT_LAB_URL} download={PRODUCTION_INCIDENT_LAB_FILENAME} aria-label={`تنزيل مختبر تغطية الحادث: ${PRODUCTION_INCIDENT_LAB_FILENAME}`}>نزّل ملف التدريب <bdi dir="ltr" className="[overflow-wrap:anywhere]">{PRODUCTION_INCIDENT_LAB_FILENAME}</bdi></a>
    <ProductionLabTrainingLog />
    <details className={styles.releaseAnswer}>
      <summary>اقرأ كود المختبر قبل التشغيل</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="كود مختبر تغطية الحادث"><code>{PRODUCTION_INCIDENT_LAB_SOURCE}</code></pre>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>قارن مع مخرجات التشغيل المتوقعة</summary>
      <pre className="overflow-x-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg p-3 text-xs border border-[var(--border-color)]" dir="ltr" tabIndex={0} aria-label="مخرجات مختبر تغطية الحادث">{PRODUCTION_INCIDENT_LAB_OUTPUT}</pre>
      <dl className={styles.concepts}>
        <div><dt>100 دخول و60 نتيجة</dt><dd>0 فشل من 60 مقاسة، 40 مجهولة؛ النطاق الإجمالي 0–40% وليس نسبة مقاسة.</dd></div>
        <div><dt>100 دخول و100 سطر</dt><dd>98 نتيجة مؤكّدة فقط: سطر مكرّر وآخر من خارج الفترة. العدد الخام ما بيثبت التطابق.</dd></div>
        <div><dt>نتائج متعارضة</dt><dd>1 فشل من 9 مقاسة، وإحدى العشر مجهولة، رغم وجود سطرَي نتيجة نهائية متعارضين. ما منختار آخر واحد.</dd></div>
        <div><dt>4 دخول ولا نتيجة</dt><dd>التغطية 0%، والفشل المقاس غير قابل للحساب (0 من 0)، وكل الأربع مجهولة. النطاق الإجمالي الممكن 0–100%، بخلاف فترة بلا دخول.</dd></div>
        <div><dt>فشل واحد من نتيجة واحدة</dt><dd>التغطية 25%، والفشل المقاس 100% من محاولة مقاسة واحدة. ثلاث مجهولة، والنطاق الإجمالي الممكن 25–100%؛ لا تكتب إن كل المحاولات فشلت.</dd></div>
        <div><dt>معرّف دخول مكرر</dt><dd>لا نعتبر سطرين مكررين محاولة واحدة ولا محاولتين مؤكدتين. المدخل غير صالح وفق عقد التدريب؛ نوقف حساب المقام ونطلب معرفات مستقلة قابلة للمطابقة.</dd></div>
        <div><dt>محاولات مقابل عمليات</dt><dd>2 فشل من 12 محاولة شبكة، و0 من 10 عمليات نهائية مؤكّدة في المثال. إذا غابت إحدى نتائج العمليات، 0 من 9 مؤكّدة وواحدة مجهولة؛ لا تستنتج نجاحها من محاولة شبكة.</dd></div>
        <div><dt>مجموعتان بتغطية مختلفة</dt><dd>A فيها فشل مؤكد من محاولة واحدة، وB فيها 99 دخولًا و9 نجاحات مقاسة و90 نتيجة مجهولة. متوسط نسب المجموعتين 50%، لكنه ليس نسبة المحاولات المقاسة المجمّعة: فشل واحد من 10 = 10%، والتغطية 10%، والنطاق الممكن من 1% إلى 91%. لا نعتبر 1 فشل من 100 نسبة فشل نهائية. المجموعتان مستقلتان بمعرفات غير متداخلة وتعريف واحد للفشل؛ إذا لم يثبت ذلك فلا تجمع المقامات هكذا.</dd></div>
        <div><dt>معرّف مطابق في نطاق آخر</dt><dd>في العينة ثلاث محاولات للحفظ في W2. سطر نجاح A من W1، وسطر نجاح C لعملية قراءة في W2، وفشل B للحفظ في W2. المطابقة بالمعرّف القصير وحده تعطي تغطية 100% وفشل 33.3% خطأً. المطابقة بالنطاق تعطي نتيجة واحدة فقط: 100% فشل مقاس من واحدة، اثنتان مجهولتان، وسطران خارج النطاق؛ نطاق الفشل الممكن 33.3–100%. في لقطة مستقلة أضفنا نتيجتي A وC المطابقتين فصارت التغطية 100% على الرغم من خمسة أسطر. لا نستنتج من إعادة استخدام المعرّف أن العملية نفسها انتهت.</dd></div>
      </dl>
    </details>
    <p><strong>حدّ الدليل:</strong> هذه سجلات مصنوعة مسبقًا، والتطابق حسب معرّفات موثوقة مفترضَة ومصدر نهائي مميّز. مفتاح النطاق في العينة معروف؛ لا يخمّن الكود فترة أو عملية مفقودة، ولا يثبت إسناد النتائج المتأخرة فعليًا. لا نعرف النتيجة الفعلية للمجهول ولا عدد المستخدمين المتأثرين أو سبب الفشل. لا يوجد اتصال بمراقبة حيّة أو اختبار أداء أو تنفيذ إعادة حفظ أو إغلاق حادث. في مشروعك ثبّت الفترة ومصدر القياس وحدّ القبول، واحتفظ بالمجهول في الشاشة والتقرير.</p>
    <div className={styles.actions}>
      <a className={styles.secondary} href={`#${INCIDENT_COVERAGE_EXAMPLE_ID}`}>ارجع لمثال نتائج القياس الناقصة</a>
      <a className={styles.secondary} href="#incident-example-attempts">راجع الفرق بين محاولة وعملية</a>
      <a className={styles.secondary} href={`#${INCIDENT_WORKSHEET_ID}`}>وثّق بيانات مشروعك في قالب الحادث</a>
      <ProductionLabDirectoryReturn lesson={19} />
    </div>
  </section>;
}
