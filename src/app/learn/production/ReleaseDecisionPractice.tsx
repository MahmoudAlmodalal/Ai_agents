import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import Link from 'next/link';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { RELEASE_CASE_INDEX_ID as decisionIndex, CODE_ROLLBACK_GLOSSARY_ID, RELEASE_CODE_ROLLBACK_ID, QA_RETEST_EXAMPLE_PATH, RELEASE_COMPATIBILITY_STATUS_ID, RELEASE_FLAG_EXAMPLE_ID, RELEASE_FLAG_GLOSSARY_ID, RELEASE_SIDE_EFFECT_ID, RELEASE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

const cases = [
  {
    title: 'البناء نجح لكن اختبار الحفظ فشل',
    evidence: 'تقرير التشغيل يقول إن البناء نجح، بس اختبار إضافة الواجب فشل قبل النشر على بيئة التجربة.',
    decision: 'أوقف الإصدار قبل النشر.',
    reasoning: 'راجع فشل الاختبار، صحّح السبب، وأعد تشغيل البناء والاختبارات على النسخة المصحّحة.',
  },
  {
    title: 'الرئيسية تفتح لكن الواجب لا يظهر',
    evidence: 'نجح البناء والاختبار، وفتحت الرئيسية في Staging. بعد الضغط على «حفظ»، الواجب التجريبي ما ظهر بالقائمة.',
    decision: 'لا تنقل النسخة إلى الإنتاج.',
    reasoning: 'فتح الصفحة يثبت الوصول إلها. الفحص المطلوب هو إكمال الرحلة: حفظ واجب وظهوره بالقائمة بدون تحديث يدوي.',
  },
  {
    title: 'الرحلة نجحت وخطة التراجع محددة',
    evidence: 'على نفس النسخة المرشّحة نجح البناء والاختبارات. ظهر الواجب بعد الحفظ في Staging، وموثّق لأي نسخة نرجع وكيف نفحصها.',
    decision: 'النسخة جاهزة لمراجعة قرار النشر.',
    reasoning: 'سجّل رقم النسخة ونتيجة الفحص وخطة التراجع. خلي قرار النشر النهائي منفصل عن نجاح التمرين.',
  },
  {
    title: 'التشغيل أخضر لكن اختبار الرحلة ما انشغّل',
    evidence: 'على النسخة المرشّحة نجح البناء ونجح اختبارا وحدة. فلتر التشغيل استبعد اختبار حفظ الواجب وظهوره بالقائمة. آخر تشغيل ناجح للرحلة كان على نسخة أقدم.',
    decision: 'خلّي قرار النشر معلّقًا.',
    reasoning: 'سجّل فحص الرحلة «لم يُفحص»، مش «ناجح» ولا «فشل». شغّل الحالة المطلوبة على نفس النسخة المرشّحة في بيئة التجربة، وتأكّد إنها انشغّلت فعلًا قبل مراجعة القرار.',
  },
] as const;

const observedBuildId = 'release-observed-build';
const decisionCases = [
  [RELEASE_CODE_ROLLBACK_ID, 'رجوع الكود ومخطط القاعدة'],
  ['release-rollback-new-write', 'قراءة تعديل جديد بعد الرجوع'],
  ['release-migration-preview', 'معاينة الترحيل دون تنفيذ'],
  [RELEASE_COMPATIBILITY_STATUS_ID, 'توافق التبويب القديم'],
  ['release-pdf-locale', 'لغة ملف PDF'],
  ['release-report-queued', 'قبول الطلب مش جاهزية التقرير'],
  ['release-scheduled-report', 'التشغيل اليدوي مش فحصًا للجدولة'],
  ['release-student-role', 'صلاحية الطالب'],
  [RELEASE_FLAG_EXAMPLE_ID, 'اختبار ميزة مطفّية'],
  [RELEASE_SIDE_EFFECT_ID, 'آثار خارج التطبيق'],
  [observedBuildId, 'النسخة التي خدمت الاختبار'],
  ['release-changed-config', 'نفس الكود بإعدادات مختلفة'],
  ['release-cohort-expansion', 'قرار توسيع التجربة'],
  ['release-keyboard-save', 'رحلة الحفظ بالكيبورد'],
  ['release-overlapping-saves', 'الحفظ بالتتابع مش الحفظ بالتزامن'],
  ['release-restore-missing-write', 'نسخة احتياطية لا تشمل حفظًا أحدث'],
] as const;

export function ReleaseDecisionPractice() {
  return (
    <section className={styles.workedTrace} aria-labelledby="release-practice-title">
      <p className={styles.eyebrow}>تمرين قرار · حالات افتراضية</p>
      <h2 id="release-practice-title">ننشر النسخة ولا نوقف؟</h2>
      <p>في تطبيق الواجبات، نجاح الرحلة يعني إن الطالب يضيف واجبًا تجريبيًا ويشوفه فورًا بالقائمة. اقرأ الدليل بكل حالة وخذ قرارك قبل ما تفتح الإجابة.</p>
      <ol className={`${styles.starterCards} ${styles.releaseCases}`}>
        {cases.map(item => <li key={item.title}>
          <h3>{item.title}</h3>
          <p>{item.evidence}</p>
          <details className={styles.releaseAnswer}>
            <summary aria-label={`راجع القرار: ${item.title}`}>راجع القرار</summary>
            <p><strong>{item.decision}</strong> {item.reasoning}</p>
          </details>
        </li>)}
      </ol>
      <div className={styles.traceTakeaways}>
        <p><strong>طبّقها على مشروعك:</strong> اكتب في <code dir="ltr">release-checklist.md</code> رقم النسخة، البيئة، الرحلة اللي جرّبتها، النتيجة الفعلية، ومتى توقف أو ترجع لنسخة سابقة.</p>
        <p>إذا دليل النجاح من نسخة أقدم، ما تحسبه للنسخة المرشّحة. <Link href={QA_RETEST_EXAMPLE_PATH} className={styles.secondary}>افتح مثال توثيق إعادة الاختبار</Link></p>
        <p>إذا الإصدار يغيّر قاعدة البيانات، <Link href="/learn/backend-database-deployment#compatible-column-rename">شوف مثال تغيير اسم عمود بدون كسر النسخة القديمة</Link> قبل كتابة خطة الرجوع.</p>
      </div>
      <OpenDetailsFragment prefix="release-" />
      <nav className={styles.lessonContents} aria-labelledby={decisionIndex}>
        <h3 id={decisionIndex} tabIndex={-1} className={styles.jumpTarget}>أمثلة قرار الإصدار</h3>
        <ul>{decisionCases.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
      </nav>
      <p><strong>جرّب قرارًا ثانيًا:</strong> النسخة الجديدة بتشتغل في Staging، بس ترحيلها حذف العمود القديم اللي بتحتاجه نسخة الرجوع. هل رقم النسخة القديمة وحده بكفي كخطة رجوع؟</p>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_CODE_ROLLBACK_ID} className={styles.jumpTarget}>شو بيصير لو رجّعنا الكود لحاله؟</summary>
        <dl className={styles.concepts}>
          <div><dt>قبل الإصدار</dt><dd>النسخة القديمة من تطبيق الواجبات تقرأ الموعد من <code dir="ltr">due_on</code>.</dd></div>
          <div><dt>بعد الترحيل</dt><dd>النسخة الجديدة تقرأ من <code dir="ltr">due_date</code>، والعمود <code dir="ltr">due_on</code> انحذف في المثال. رجوع الكود ما بيرجّع العمود؛ النسخة القديمة ما رح تلاقيه.</dd></div>
          <div><dt>القرار</dt><dd>أجّل النشر إذا كانت خطة الرجوع شرطًا وما ثبتت. اختبر القديم والجديد على مخطط بيئة اختبار مماثل، أو اختر ترحيلًا يحافظ على التوافق. ما تعتبر استرجاع نسخة احتياطية حلًا فوريًا: افحصه منفصلًا، وراجع أثره على البيانات اللي انكتبت بعدها.</dd></div>
        </dl>
        <a href={`/glossary#${CODE_ROLLBACK_GLOSSARY_ID}`} className={`${styles.secondary} mt-2`}>اقرأ تعريف الرجوع عن إصدار الكود</a>
        {' '}
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>

      <details className={styles.releaseAnswer}>
        <summary id="release-rollback-new-write" className={styles.jumpTarget}>النسخة القديمة قرأت البيانات القديمة. هل بتقرأ التعديل الجديد بعد الرجوع؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار معزولة:</strong> الموعد في الواجب الاصطناعي <bdi dir="ltr"><code>HW-72</code></bdi> كان يوم ١٠ يونيو في النسختين. الإصدار الجديد حفظه يوم ١٢ يونيو، وقراءته المستقلة من نفس الإصدار أكّدت الموعد الجديد. بعد تجربة رجوع الكود، فتحت النسخة القديمة نفس المعرّف وعرضت ١٠ يونيو.</p>
        <dl className={styles.concepts}>
          <div><dt>شو نجح؟</dt><dd>النسخة القديمة فتحت وقرأت نفس السجل. اختبار قراءة البيانات القديمة لحاله ما فحص أي تعديل حُفظ بالإصدار الجديد.</dd></div>
          <div><dt>شو فشل؟</dt><dd>إذا شرط الرجوع إن المستخدم يشوف آخر تعديل مؤكّد، فشل فحص الرجوع في المثال: المفروض يظل الموعد ١٢ يونيو، لكن النسخة القديمة عرضت ١٠ يونيو. هذا يثبت اختلاف القيمة المعروضة، مش إن التعديل انحذف من قاعدة البيانات أو إننا عرفنا سبب الاختلاف.</dd></div>
          <div><dt>شو بنعمل قبل النشر؟</dt><dd>أجّل الإصدار إذا كان هذا الشرط مطلوبًا. على بيانات اختبار مستقلة، وثّق نسخة الكتابة ونسخة القراءة، نفس معرّف السجل، والقيمة المتوقّعة والمشاهَدة قبل الرجوع وبعده. كرّر بالعكس إذا كانت النسختان ستكتبان أثناء التداخل. ما في داعي تجرّب الرجوع على بيانات حقيقية حتى توثّق هذا السيناريو.</dd></div>
        </dl>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب فحص التعديل بعد الرجوع</a>
          <a href="/learn/backend-database-deployment#compatible-column-rename" className={styles.secondary}>شوف كيف نختبر توافق النسختين وقت تغيير عمود</a>
          <a href={`#${decisionIndex}`} className={styles.secondary}>ارجع لفهرس أمثلة الإصدار</a>
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-migration-preview" className={styles.jumpTarget}>راجعنا خطة الترحيل. هل هيك انجرّب الترحيل؟</summary>
        <p><strong>مثال افتراضي:</strong> الفريق راجع خطة إضافة عمود لموعد الواجب. المعاينة عرضت الخطوات بدون تنفيذها. ما انطبّق الترحيل على قاعدة اختبار تحتوي سجلات من الإصدار القديم.</p>
        <dl className={styles.concepts}>
          <div><dt>ما الذي شوهد؟</dt><dd>راجعنا الخطوات المتوقّعة فقط. سجّل «الخطة روجعت، تطبيق الترحيل لم يُنفّذ»، مش «الترحيل نجح».</dd></div>
          <div><dt>شو الدليل المطلوب قبل النشر؟</dt><dd>في قاعدة اختبار معزولة ببيانات اصطناعية تمثّل الإصدار القديم، سجّل النسخة وشغّل الترحيل المعتمد. بعدها اقرأ موعد واجب قديم بمعرّفه وجرّب حفظ واجب جديد. نجاح تطبيق المخطط لا يثبت وحده إن البيانات والرحلة اشتغلوا.</dd></div>
        </dl>
        <p>إذا الترحيل شرط للإصدار، المعاينة وحدها ما بتكفي. المثال لتصميم الفحص، مش نتيجة تنفيذ.</p>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-3`}>افتح قالب توثيق معاينة الترحيل وتطبيقه</a>
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>
      <p><strong>فحص منفصل:</strong> فتحنا تطبيق الواجبات بنسختين مدعومتين على API الجديدة في Staging. النسخة الجديدة أظهرت الموعد. نسخة أقدم بتبويب مفتوح استلمت ردّ <code dir="ltr">200</code> لنفس الواجب، بس الموعد اختفى. ما في ترحيل قاعدة بيانات في هاي الحالة.</p>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_COMPATIBILITY_STATUS_ID} className={styles.jumpTarget}>إذا اشتغلت النسخة الجديدة، هل نتجاهل التبويب القديم؟</summary>

        <p><strong>لا. فحص التوافق فشل.</strong> الواجهة القديمة ما زالت مدعومة، وغياب الموعد نتيجة شفناها، مش حالة «لم تُفحص». أوقف النشر، راجع اسم الحقل في العقد، وأعد نفس الفحص على النسختين مع API المصحّحة. سجّل النتيجتين في خانة توافق الواجهة، مش في خانة ترحيل القاعدة.</p>
        <p><strong>خانة ترحيل القاعدة:</strong> اكتب «لا ينطبق» مع السبب: هذا الإصدار لا يتضمن ترحيلًا. لو فيه ترحيل مطلوب لكن ما جرّبته، اكتب «لم يُفحص» مع السبب. ولا وحدة تعني إن الفحص نجح.</p>
        <p><Link href="/learn/backend-architecture-api-contracts#api-old-client-example">شوف كيف تغيير اسم حقل JSON يكسر واجهة أقدم</Link>.</p>
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-pdf-locale" className={styles.jumpTarget}>القائمة بالعربي، هل هيك تأكّدنا من ملف PDF؟</summary>
        <p><strong>مثال افتراضي:</strong> في بيئة التجربة ظهرت قائمة الواجبات بالعربي، وتحقّقنا من زر التنزيل. الإصدار يشترط إن قائمة الواجبات قابلة للقراءة بالعربي في <bdi dir="ltr">PDF</bdi>، بس لسه ما فتحنا الملف الناتج.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>القائمة على الشاشة ظهرت بالعربي. فتح صفحة أو وجود ملف منزّل ما بثبت لغة محتوى الملف ولا اتجاهه.</dd></div>
          <div><dt>شو تفحص؟</dt><dd>افتح ملف PDF الناتج من نفس النسخة بواجب اصطناعي. طابق عنوان الواجب وموعده ومعرّفه مثل <bdi dir="ltr">HW-17/A</bdi>. راجع اتجاه القراءة واتصال الحروف وأي نص مقصوص، وسجّل النتيجة لكل لغة مطلوبة.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>اكتب «الواجهة فُحصت؛ ملف PDF لم يُفحص». إذا المستند شرط للإصدار، خلّي القرار معلّقًا حتى تشوف نتيجة الملف نفسه. لو بعد فتحه بان اتجاه أو نص غلط، وقتها الفحص فشل، مش «لم يُفحص».</dd></div>
        </dl>
        <details className={styles.releaseAnswer}>
          <summary>بدّلنا لغة الشاشة. شو لو التنزيل الجديد ظل باللغة القديمة؟</summary>
          <p><strong>مثال افتراضي تابع:</strong> فتحنا تنزيلًا إنجليزيًا صالحًا، ثم بدّلنا الواجهة للعربي وطلبنا تنزيلًا جديدًا لنفس الواجب. فتحنا الملف المرتبط بالطلب الجديد، وعناوينه لسه إنجليزية رغم إن الشاشة بالعربي.</p>
          <p>سجّل ثلاث نتائج منفصلة: عرض الواجهة بالعربي نجح، فحص الملف الإنجليزي الأول نجح في المثال، وتصدير العربي بعد التبديل فشل. ما نفترض إن السبب التخزين المؤقت، والتبديل العكسي لم يُفحص؛ ما جرّبناه.</p>
          <p>في فحص مشروعك، اربط كل ملف بطلب التنزيل وسجّل اللغة المطلوبة واللغة اللي شفتها فعلًا داخل الملف. اسم الملف المتطابق أو بقاء معرّف الواجب ما بيثبت إنك فتحت نتيجة الطلب الجديد.</p>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق لغة الملف</a>
        </details>
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-report-queued" className={styles.jumpTarget}>الخدمة قبلت طلب التقرير. هل صار الملف جاهزًا؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار:</strong> تقرير الواجبات بيتجهّز بالخلفية. ردّ طلب الإنشاء يحمل <bdi dir="ltr"><code>202 Accepted</code></bdi> ومعرّف <bdi dir="ltr"><code>REPORT-17</code></bdi>. الفريق متفق إن الطالب لازم يقدر ينزّل التقرير الصحيح خلال ٣٠ ثانية من الطلب.</p>
        <dl className={styles.concepts}>
          <div><dt>لو وقف الفحص عند ردّ القبول</dt><dd>سجّل «الطلب مقبول؛ جاهزية الملف لم تُفحص». معرّف الطلب بيساعدك تتابعه، مش دليل إن الملف اتولّد أو صار قابل للتنزيل.</dd></div>
          <div><dt>لو تابعنا لحدّ المهلة</dt><dd>إذا التقرير ظلّ «قيد التجهيز» عند ٣٠ ثانية وظهر بعد ٤٥، سجّل إن الملف ظهر لاحقًا وإن شرط الـ٣٠ ثانية فشل. لا تعتبر التأخّر نجاحًا، ولا تعتبر الملف مفقودًا إذا ظهر لاحقًا.</dd></div>
          <div><dt>شو لازم يغطّي الفحص؟</dt><dd>تابع نفس المعرّف في بيئة اختبار معزولة ببيانات اصطناعية. افتح التقرير لما يصير متاح وتحقّق إنه لنفس الطلب وإنه فيه الواجبات المتوقّعة. إذا الشرط إلزامي، لا تمرّر الإصدار بنتيجة «مقبول» وحدها.</dd></div>
        </dl>
        <p>الأوقات والنتائج افتراضية؛ ما شغّلنا تصديرًا حقيقيًا بهذا المثال.</p>
        <details className={styles.releaseAnswer}>
          <summary>طلبنا تقريرين بلغتين، والثاني جهز أولًا. لأي طلب هذا الملف؟</summary>
          <p><strong>افتراض للتمرين:</strong> لغة كل تقرير بتتثبّت وقت طلبه. طلبنا الإنجليزي ثم غيّرنا الواجهة للعربي وطلبنا تقريرًا عربيًا. في الشاشة ظهر ملف عربي أولًا مربوط بمعرّف الطلب الثاني، والطلب الأول لسه «قيد التجهيز».</p>
          <p>اربط الملف العربي بالطلب الثاني، وافحص محتواه كدليل له وحده. تابع الطلب الإنجليزي بمعرّفه؛ ظهور العربي ما بيعني إن الإنجليزي جهز أو فشل. لما يجهز الإنجليزي، افحص إن محتواه ظل إنجليزي رغم تغيّر لغة الواجهة.</p>
          <p>لو الملفين إلهم نفس الاسم، ما تعتمد على الاسم أو ترتيب ظهورهم. إذا ما قدرت تربط ملفًا بطلبه، سجّل المطابقة «غير مؤكّدة»، وقِس مهلة كل طلب من لحظة إرساله، مش من لحظة ظهور أول ملف.</p>
        </details>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق جاهزية التقرير</a>
          <a href="#release-pdf-locale" className={styles.secondary}>راجع فحص محتوى PDF بعد التنزيل</a>
          <a href={`#${decisionIndex}`} className={styles.secondary}>ارجع لفهرس أمثلة الإصدار</a>
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-scheduled-report" className={styles.jumpTarget}>التقرير طلع لما شغّلناه يدويًا. هل بيطلع بموعده؟</summary>
        <p><strong>مثال افتراضي:</strong> الشرط إن تقرير الواجبات الداخلي يتولّد تلقائيًا بالموعد المتفق عليه. الفريق ضغط «ولّد الآن» في بيئة التجربة، وفتح تقريرًا جديدًا ببيانات اصطناعية. ما راقب أي تشغيل تلقائي.</p>
        <dl className={styles.concepts}>
          <div><dt>شو نجح وشو لسه؟</dt><dd>التوليد اليدوي نجح في المثال. التشغيل المجدول لم يُفحص؛ وجود تقرير جديد ما بيقول كيف بدأ. خلّي قرار الإصدار معلّق إذا الجدولة شرط للتسليم.</dd></div>
          <div><dt>شو تفحص؟</dt><dd>على النسخة المرشّحة ببيئة اختبار معزولة، حدّد الموعد والمنطقة الزمنية ونافذة الانتظار المقبولة قبل الفحص. تأكّد إنه ما في تقرير جديد قبل الموعد. من دون ضغط «ولّد الآن»، راقب أثر بدء التشغيل من المجدول واربطه بتقرير جديد قابل للفتح لنفس الفترة. لا تستخدم بيانات حقيقية ولا ترسل التقرير لحدا.</dd></div>
          <div><dt>شو تكتب بالنتيجة؟</dt><dd>إذا توقّفت قبل نهاية النافذة، سجّل «الفحص لم يكتمل». إذا انتهت النافذة وتحقّقت إن التقرير ما تولّد، سجّل فشل شرط التوليد ضمن المهلة، من غير ما تفترض سبب الفشل. إذا ما قدرت تعرف شو بدأ التوليد، سجّل مصدر التشغيل غير مؤكّد. هاي خطة فحص، مش تجربة شغّلناها.</dd></div>
        </dl>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الجدولة</a>
          <a href={`#${decisionIndex}`} className={styles.secondary}>ارجع لفهرس أمثلة الإصدار</a>
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-student-role" className={styles.jumpTarget}>الحفظ نجح للمشرف. هل جرّبنا رحلة الطالب؟</summary>
        <p><strong>مثال افتراضي:</strong> شرط الإصدار إن الطالب يضيف واجبًا لقائمته. في بيئة التجربة، الحفظ اشتغل بحساب مشرف تجريبي، لكن الفريق ما جرّب حساب طالب.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>الحفظ اشتغل مع دور المشرف. رحلة الطالب «لم تُفحص»، حتى لو فتح نفس الشاشة.</dd></div>
          <div><dt>لو جرّبنا ودخلنا بحساب طالب؟</dt><dd>إذا الطالب المصرّح بإضافة واجب لقائمته استلم <bdi dir="ltr">403</bdi> وما انحفظ الواجب، الفحص فشل لهذا الدور. ما تخلط بين رفض متوقّع في اختبار صلاحيات ورفض عملية مسموحة حسب المتطلب.</dd></div>
          <div><dt>القرار</dt><dd>خلّي قرار الإصدار معلّق إذا رحلة الطالب ما انجرّبت. إذا انجرّبت وفشلت، أوقف النشر وراجع قاعدة الصلاحيات؛ لا تعطِ الطالب دور المشرف عشان يمرّ الاختبار. سجّل الدور المتوقع والنتيجة الفعلية لكل حساب اختبار.</dd></div>
        </dl>
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_FLAG_EXAMPLE_ID} className={styles.jumpTarget}>اختبار الحفظ نجح والميزة مطفّية. هل نفعّلها؟</summary>

        <p><strong>مثال افتراضي:</strong> للإصدار زر جديد لحفظ عدة واجبات معًا. إعداد التفعيل بيخفي الزر لحين اختباره. في بيئة التجربة كان الإعداد مطفّيًا، والاختبار حفظ واجبًا واحدًا بالطريقة القديمة ونجح.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>الحفظ الفردي اشتغل والميزة الجديدة مطفّية. الحفظ الجماعي «لم يُفحص»؛ نفس رقم الإصدار ما بيعني إن المسارين اشتغلوا.</dd></div>
          <div><dt>قرار التفعيل</dt><dd>خلّي تفعيل الميزة معلّق لحد ما تختبر الحفظ الجماعي بالإعداد المفعّل في بيئة اختبار، وتتأكد من الواجبات اللي ظهرت فعلًا. سجل حالة التفعيل والمسار والنتيجة. إذا كانت الميزة المطلوبة شرطًا للإصدار، نجاح الحفظ الفردي ما بيغطي الشرط.</dd></div>
          <div><dt>لو جرّبنا الدور والتفعيل بمحاولتين منفصلتين؟</dt><dd>في حالة افتراضية ثانية، نجح حفظ واجب واحد بحساب طالب والميزة مطفّية، ونجح الحفظ الجماعي بحساب مشرف والميزة مفعّلة. إذا الشرط إن الطالب يستخدم الحفظ الجماعي، سجّل «طالب + الحفظ الجماعي مفعّل: لم يُفحص». ما تجمع نجاح المحاولتين وتعتبره دليلًا على حالة ثالثة. اترك تفعيل الميزة للطلاب معلّق لحد ما تختبرها بحساب طالب تجريبي وبالإعداد المطلوب.</dd></div>
          <div><dt>لو احتجنا نطفيها</dt><dd>إطفاء زر الحفظ الجماعي ما بحذف الواجبات اللي انحفظت قبل الإطفاء. افحص أثر الإطفاء على المسار القديم وعلى السجلات الموجودة بشكل منفصل.</dd></div>
        </dl>
        <a href={`/glossary#${RELEASE_FLAG_GLOSSARY_ID}`} className={`${styles.secondary} mt-3`}>افتح تعريف مفتاح التفعيل</a>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>سجّل الدور والإعداد مع نتيجة الفحص</a>
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id={RELEASE_SIDE_EFFECT_ID} className={styles.jumpTarget}>رجع الإصدار القديم. هل اختفت الإشعارات اللي أرسلها الجديد؟</summary>

        <p><strong>مثال افتراضي:</strong> في بيئة اختبار مع صندوق بريد تجريبي معزول، وصل إشعار موعد واجب اصطناعي، وإشعار ثاني لسه ظاهر في طابور الإرسال. بعدها رجعنا لإصدار التطبيق القديم، وما أجرينا أي فحص للطابور بعد الرجوع.</p>
        <dl className={styles.concepts}>
          <div><dt>اللي وصل</dt><dd>رجوع الكود ما بسحب الرسالة من الصندوق. وصولها للصندوق التجريبي لا يعني إنها وصلت لمستخدم حقيقي.</dd></div>
          <div><dt>اللي كان بالطابور</dt><dd>مصيره بعد الرجوع غير مؤكّد. لا تفترض إنه انلغى، ولا تعيد إرساله بلا تحقق. طابق معرّف الإشعار مع سجلّ الإرسال وصندوق الاختبار قبل تسجيل النتيجة.</dd></div>
          <div><dt>دليل التراجع</dt><dd>سجّل نتيجة رجوع التطبيق منفصلة عن حالة كل إشعار. إذا شرط الرجوع منع الإرسال المكرّر أو المتأخر، ما تعتبره ناجحًا قبل فحصه في بيئة اختبار معزولة.</dd></div>
        </dl>
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>

      <details className={styles.releaseAnswer}>
        <summary id={observedBuildId} className={styles.jumpTarget}>رابط التجربة شغّال، بس أي نسخة فحصنا؟</summary>
        <p><strong>مثال افتراضي:</strong> بناء النسخة <bdi dir="ltr">B</bdi> نجح. على رابط بيئة التجربة ظهر واجب جديد بعد الحفظ، لكن معرّف النسخة اللي رجّعته الخدمة في نفس التجربة كان <bdi dir="ltr">A</bdi>.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>الحفظ اشتغل على النسخة A في هذا المثال. نجاح بناء B ما بثبت إنها النسخة اللي خَدَمت الطلب أو إن فحص الحفظ عليها نجح.</dd></div>
          <div><dt>شو القرار؟</dt><dd>سجّل «فحص الحفظ على B لم يُنفّذ». لا توسّع النشر اعتمادًا على نجاح A. تحقّق من النسخة اللي بتخدم مسار الحفظ في بيئة التجربة، وبعد ما تتأكد إنها B أعد الرحلة بنفس الشروط.</dd></div>
          <div><dt>إذا ما في معرّف ظاهر؟</dt><dd>اكتب «النسخة المشاهَدة غير مؤكّدة» إلى أن تربط الفحص بمعرّف نشر موثوق. لا تستنتج النسخة من عنوان الرابط أو وقت تشغيل البناء.</dd></div>
        </dl>
        <p>هاد مثال لتسجيل الدليل، مش فحص نشر حقيقي.</p>
        <p className="mt-2">تحقّق من شيئين منفصلين: إن الطلب راح لبيئة التجربة المقصودة، وإن النسخة اللي ردّت هي المرشّحة. حتى على <bdi dir="ltr">Staging</bdi> الصحيحة، ممكن تكون النسخة اللي بتخدم الطلب أقدم.</p>
        <a href="/glossary#term-staging" className={`${styles.secondary} mt-2`}>اقرأ تعريف بيئة التجربة قبل الإنتاج <bdi dir="ltr">(Staging)</bdi></a>
        <p><strong>ولو فحصنا B فعلًا، وبعدها تغيّر زر التأكيد؟</strong> نجاح رحلة الحفظ على <bdi dir="ltr">B</bdi> بضل موثّق لها. سجّل فحص الرحلة المعدّلة على <bdi dir="ltr">C</bdi> «لم يُفحص بعد». راجع أثر تغيير الزر وأعد رحلة التأكيد والحفظ على المرشّحة الجديدة. لا تنقل نتيجة <bdi dir="ltr">B</bdi> إلى <bdi dir="ltr">C</bdi>، ولا تعتبر <bdi dir="ltr">C</bdi> فاشلة قبل تجربتها.</p>
        <section className={styles.traceTakeaways} aria-labelledby="release-mixed-versions">
          <h3 id="release-mixed-versions">ولو الواجهة والخدمة إلهم نسختان منفصلتان؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> أثناء نشر تدريجي في بيئة اختبار، ظهر الواجب بعد الحفظ من واجهة <bdi dir="ltr"><code>UI-2</code></bdi> وخدمة <bdi dir="ltr"><code>API-1</code></bdi>. الفريق عرف نسخة الواجهة من معرّف بنائها بالمُتصفّح، وعرف نسخة الخدمة من دليل مرتبط بطلب الحفظ نفسه.</p>
          <p>النجاح يخص التركيبة اللي جُرّبت. إذا الهدف واجهة <bdi dir="ltr"><code>UI-2</code></bdi> مع خدمة <bdi dir="ltr"><code>API-2</code></bdi>، فهاي التركيبة لم تُفحص بعد. خلّي قرار النشر معلّقًا إذا كانت شرطًا، وأعد رحلة الحفظ والقراءة بعد التحقّق من النسختين. إذا تعذّر تحديد نسخة أحد الطرفين، سجّلها «غير مؤكّدة» بدل افتراض إنها الحالية.</p>
        </section>
        <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق النسخة المشاهَدة</a>
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>

      <details className={styles.releaseAnswer}>
        <summary id="release-changed-config" className={styles.jumpTarget}>ما تغيّر الكود، بس تغيّر إعداد التوقيت. هل بيكفي الفحص القديم؟</summary>
        <p><strong>مثال افتراضي:</strong> تقرير الواجبات لازم يتولّد الساعة <bdi dir="ltr">09:00</bdi> حسب المنطقة المضبوطة للتطبيق. في بيئة اختبار معزولة اشتغل التقرير عند <bdi dir="ltr">09:00 UTC</bdi> مع إعداد <bdi dir="ltr">UTC</bdi>. قبل الإصدار، تغيّر الإعداد إلى فرق ثابت <bdi dir="ltr">UTC+02:00</bdi>، لكن معرّف الكود ظل نفسه.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>النتيجة الأولى تخص الكود مع الإعداد القديم. نفس معرّف الكود ما بيثبت توقيت التشغيل بعد تغيير الإعداد.</dd></div>
          <div><dt>شو نعيد فحصه؟</dt><dd>ثبّت وقت الاختبار بنفس إصدار الكود والإعداد الجديد. تحقّق إنه يتولّد عند <bdi dir="ltr">09:00 UTC+02:00</bdi>، أي <bdi dir="ltr">07:00 UTC</bdi>، وما ينتظر <bdi dir="ltr">09:00 UTC</bdi>. اقرأ وقت إنشاء التقرير نفسه، مش بس رسالة بدء المهمة.</dd></div>
          <div><dt>شو القرار؟</dt><dd>إذا توقيت التقرير شرط للإصدار، خلّي القرار معلّق لحد ما تفحصه بالإعداد الجديد. احتفظ بنتيجة الإعداد القديم وما تنقل نجاحها للإعداد الجديد. الفحص المقترح لم يُنفّذ.</dd></div>
        </dl>
        <p>سجّل اسم الإعداد والإصدار المختبَر والقيمة غير الحسّاسة فقط. لا تنسخ ملف البيئة ولا بيانات حقيقية إلى التقرير.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الإعداد الذي جُرّب</a>
          <a href={`#${decisionIndex}`} className={styles.secondary}>ارجع لفهرس أمثلة الإصدار</a>
        </div>
      </details>

      <details className={styles.releaseAnswer}>
        <summary id="release-cohort-expansion" className={styles.jumpTarget}>الأخطاء قليلة بالمجموع. هل نوسّع تجربة الإصدار؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار:</strong> من ١٠٠ رحلة حفظ ببيانات اصطناعية، ٥ اشتغلت على النسخة المرشّحة و٩٥ ظلّت على النسخة الحالية. اتفق الفريق قبل التجربة إن أي فشل حفظ مرصود على المرشّحة يوقّف التوسيع للمراجعة.</p>
        <dl className={styles.concepts}>
          <div><dt>الرقم العام</dt><dd>فشل واحد من ١٠٠، أي ١٪، لكن الرقم بيجمع النسختين ولا يصف المرشّحة لحالها.</dd></div>
          <div><dt>الجزء اللي جرّب النسخة المرشّحة</dt><dd>فشل واحد من ٥، أي ٢٠٪ من هذه العيّنة. على النسخة الحالية: صفر من ٩٥. المقارنة الصغيرة ما بتثبت سبب الفشل ولا إن النسبة رح تظل نفسها لما يتوسّع الإصدار.</dd></div>
          <div><dt>قرار التوسيع</dt><dd>وقّف التوسيع حسب الشرط المتّفق عليه. سجّل النسخة والنتيجة لكل مجموعة وراجع رحلة الفشل بدون بيانات حساسة. ما تستبدل شرط التوسيع بمتوسط عام مريح.</dd></div>
        </dl>
        <a href={`#${decisionIndex}`} className={`${styles.secondary} mt-2`}>ارجع لفهرس أمثلة الإصدار</a>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-keyboard-save" className={styles.jumpTarget}>الحفظ نجح بالماوس. هل رحلة الكيبورد جاهزة؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار:</strong> على النسخة المرشّحة، الطالب فتح مراجعة الواجب وضغط «تأكيد» بالماوس، وظهر الواجب في القائمة. لما أعاد الرحلة بالكيبورد، تجاوز <bdi dir="ltr">Tab</bdi> زر «تأكيد»، فما قدر يوصل للحفظ. المواصفة بتطلب إكمال نفس الرحلة بالكيبورد.</p>
        <dl className={styles.concepts}>
          <div><dt>سجّل النتيجتين منفصلتين</dt><dd>رحلة الماوس نجحت في المثال. رحلة الكيبورد فشلت عند زر التأكيد؛ مش «لم تُفحص» لأنها انجرّبت فعلًا. هاد ما بيثبت إن طلب الحفظ وصل للخادم في محاولة الكيبورد.</dd></div>
          <div><dt>قرار الإصدار</dt><dd>أجّل نشر التغيير حسب شرط الوصول المتفق عليه. لا تعتبر نجاح الماوس بديلًا عن نجاح مسار مطلوب، ولا تعطي مسارًا ثانيًا للمستخدم يغيّر طريقة الحفظ لمجرد إنه يستخدم الكيبورد.</dd></div>
          <div><dt>شو تعيد فحصه؟</dt><dd>بنفس الدور وعلى النسخة المرشّحة المحدّثة، جرّب الوصول لزر «تأكيد» بالكيبورد وشوف وين التركيز. فعّل الزر وتحقّق إن الواجب التجريبي ظهر مرة واحدة. سجّل أول خطوة وقف عندها الفحص إن بقي عائق. هاد مثال تعليمي، مش نتيجة فحص لمشروعك.</dd></div>
        </dl>
        <p><strong>ولو وصل التركيز للزر بس وقف الفحص قبل التفعيل؟</strong> في محاولة ثانية، وصل الطالب لزر «تأكيد» بالكيبورد، لكن انتهت جلسة الاختبار قبل ما يضغطه. سجّل «الوصول للزر نجح»، و«التفعيل والحفظ لم يُفحصا». لا تعتبر انتهاء الجلسة فشلًا للزر ولا نجاحًا للرحلة. إذا الرحلة كاملة شرط للنشر، اترك قرارها معلّق لحد ما تعيد الفحص.</p>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق فحص الكيبورد</a>
          <a href={`#${decisionIndex}`} className={styles.secondary}>ارجع لفهرس أمثلة الإصدار</a>
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-overlapping-saves" className={styles.jumpTarget}>خمس عمليات حفظ نجحت بالتتابع. هل جرّبناها وهي شغّالة بنفس الوقت؟</summary>
        <p><strong>مثال افتراضي:</strong> شرط الإصدار إن خمس حسابات اختبار تقدر تحفظ خمس واجبات مختلفة لما تتداخل طلباتها، وكل واجب ينحفظ مرة واحدة. بالتجربة، الفريق انتظر اكتمال كل حفظ قبل بدء الحفظ اللي بعده. الخمسة ظهروا بالقائمة.</p>
        <dl className={styles.concepts}>
          <div><dt>شو سجّلنا؟</dt><dd>الحفظ المتتابع نجح في المثال. الحفظ المتزامن لم يُفحص؛ العدد نفسه ما يعني إن الطلبات تداخلت. لا تعتبره ناجح ولا فاشل قبل تجربة الشرط نفسه.</dd></div>
          <div><dt>شو الفحص المطلوب؟</dt><dd>على النسخة المرشّحة في بيئة اختبار معزولة، استخدم خمسة حسابات وواجبات اصطناعية بمعرّفات مختلفة. تحقّق من تداخل أوقات معالجة الطلبات، مش بس إن النقرات قريبة من بعض. بعد اكتمالها، اقرأ كل واجب تحت حسابه وتحقّق إنه موجود مرة واحدة. إذا ما قدرت تثبت التداخل، لا تحسب التجربة دليلًا عليه.</dd></div>
          <div><dt>شو قرار الإصدار؟</dt><dd>خلّي القرار معلّق إذا كان التزامن شرطًا. سجّل ما ظهر لكل طلب ونتيجة القراءة بعده. نجاح خمس عمليات متزامنة ما بيثبت سعة أعلى أو تحمّل ضغط لفترة طويلة. الفحص المقترح لم يُنفّذ.</dd></div>
        </dl>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الحفظ المتزامن</a>
          <a href={`#${decisionIndex}`} className={styles.secondary}>ارجع لفهرس أمثلة الإصدار</a>
        </div>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="release-restore-missing-write" className={styles.jumpTarget}>الاستعادة فتحت التطبيق. هل رجع كل واجب كان محفوظًا؟</summary>
        <p><strong>مثال افتراضي في بيئة اختبار معزولة:</strong> أخد الفريق نسخة احتياطية وكان الواجب التجريبي <bdi dir="ltr"><code>A-101</code></bdi> موجودًا. بعد أخذ النسخة حفظ واجبًا آخر وتحقّق من قراءته: <bdi dir="ltr"><code>A-102</code></bdi>. لما فتح تطبيق الاختبار بعد الاستعادة، ظهر الأول، لكن قراءة المعرّف الثاني من القاعدة المستعادة ما رجّعت سجلًا.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>فتح التطبيق ورجع الواجب الأول في المثال. الواجب المحفوظ بعد أخذ النسخة مش موجود في البيانات المستعادة. لا تعتبر فتح التطبيق أو وجود ملف النسخة دليلًا على استرجاع كل الحفظ.</dd></div>
          <div><dt>شو قرار الإصدار؟</dt><dd>إذا الشرط المتفق عليه هو ألّا يضيع أي حفظ مؤكّد، خطة الرجوع بهاي النسخة وحدها ما حقّقت الشرط. أجّل القرار إلى أن تتفق على طريقة لحفظ أو استرجاع السجلات الأحدث وتتحقّق منها في بيئة اختبار منفصلة.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>وقت أخذ النسخة، ومعرّفات اصطناعية محفوظة قبلها وبعدها، وما رجع فعليًا. اجعل فحص فتح التطبيق منفصلًا عن فحص البيانات. لا تسترجع فوق قاعدة الإنتاج لتجربة الفكرة، ولا تفترض إن السجل مفقود في كل مكان. هذا تمرين قرار، مش نتيجة استعادة فعلية.</dd></div>
        </dl>
        <div className={styles.evidenceSheetActions}>
          <a href={`#${RELEASE_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق حدود الاستعادة</a>
          <a href="/learn/project-operations-runbook#restore-drill-title" className={styles.secondary}>راجع مثال قياس هدف الاستعادة</a>
          <a href={`#${decisionIndex}`} className={styles.secondary}>ارجع لفهرس أمثلة الإصدار</a>
        </div>
      </details>
      <details className={styles.workshopHelp}>
        <summary id={RELEASE_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب دليل قرار الإصدار</summary>

        <p>هذا قالب فارغ، مش سجل نشر. اكتب «لم يُفحص» قدّام أي شيء ما جرّبته، ولا تضع كلمات مرور في الدليل.</p>
        <MarkdownTemplateCopy practiceHref="#lab-title" id="release-decision-template" template={PRODUCTION_WORKSHEET_TEXT[18]} filename="release-checklist.md" />
        <div className={styles.evidenceSheetActions}>
          <a href={`#${observedBuildId}`} className={styles.secondary}>راجع مثال النسخة اللي فحصتها فعلًا</a>
          <a href={`#${RELEASE_FLAG_EXAMPLE_ID}`} className={styles.secondary}>راجع مثال الدور وإعداد التفعيل</a>
          <a href="#release-cohort-expansion" className={styles.secondary}>راجع مثال قرار توسيع التجربة</a>
        </div>
      </details>
    </section>
  );
}
