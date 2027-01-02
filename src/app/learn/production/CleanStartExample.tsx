import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { PRODUCTION_CLEAN_START_LAB_ID } from '@/src/data/productionSupplement';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { CLEAN_START_CASE_INDEX_ID, CLEAN_START_WORKSHEET_ID, CLEAN_START_FIRST_REPORT_ID, CLEAN_START_BLANK_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import { ProductionReadingScope, ProductionReference, ProductionReferenceStatus } from './ProductionReadingScope';
import styles from './production.module.css';


const handoffSteps = [
  {
    title: '١. سلّم تعليمات التشغيل',
    text: 'حدّد نسخة المشروع ومتطلبات التشغيل، واذكر مكان تنفيذ كل أمر. اذكر أسماء إعدادات التطوير وقيمًا تجريبية غير سرّية؛ لا تعتمد على ملف موجود على جهازك فقط.',
  },
  {
    title: '٢. جرّب من نسخة نظيفة',
    text: 'خلي زميلك يبدأ بمجلد جديد ويمشي على التعليمات بدون ملفات جهازك. في مثال الواجبات، يفتح التطبيق ويضيف واجبًا تجريبيًا ظاهرًا في القائمة.',
  },
  {
    title: '٣. أعد التشغيل وتحقّق',
    text: 'أعد تشغيل التطبيق وارجع للقائمة. إذا كان المطلوب حفظ الواجبات بين مرات التشغيل، لازم يظل الواجب التجريبي موجودًا. إذا اختفى، سجّل النتيجة بدل اعتبار التجربة ناجحة.',
  },
] as const;

const caseLinks = [
  ['clean-start-browser-storage', 'حفظ المتصفح والخادم'],
  ['clean-start-empty-database', 'قاعدة جديدة أو موجودة'],
  ['clean-start-image-digest', 'وسم الصورة وبصمتها'],
  ['clean-start-assisted', 'تشغيل بمساعدة'],
  ['clean-start-delivered-archive', 'تشغيل نسخة Git مش فحص حزمة التسليم'],
  ['clean-start-readiness', 'جاهزية الحفظ'],
  ['clean-start-port-conflict', 'المنفذ مستخدم والصفحة تفتح'],
  ['clean-start-stale-build', 'العملية جديدة، بس ملفات البناء من نسخة قديمة'],
  ['clean-start-fresh-install', 'تثبيت الاعتماديات'],
  ['clean-start-runtime-version', 'إصدار الأداة المثبّت مش اللي اشتغل'],
  ['clean-start-missing-fixture', 'ملف موجود على جهازك بس مش في النسخة'],
  ['clean-start-path-case', 'الملف موجود بس كتابة المسار مختلفة'],
  ['clean-start-script-mode', 'الملف موجود بس مش قابل للتنفيذ مباشرة'],
  ['clean-start-effective-config', 'الإعداد الفعلي'],
  ['clean-start-filter-practice', 'تمرين: تعذّر التحميل بعد تغيير الفلتر'],
  ['clean-start-reset-scope', 'حدود إعادة التهيئة'],
  ['clean-start-repeat-setup', 'التجهيز نجح مرتين بس كرّر البيانات'],
  ['clean-start-restart-value', 'بقاء التعديل بعد إعادة التشغيل'],
] as const;

type CleanStartCaseId = (typeof caseLinks)[number][0];
const caseIndexLinkId = (id: CleanStartCaseId) => `startup-index-entry-${id}`;

function ReturnToCleanStartCase({ id }: { id: CleanStartCaseId }) {
  return <a href={`#${caseIndexLinkId(id)}`} className={`${styles.secondary} no-print mt-2`}>ارجع لنفس المثال في فهرس التشغيل</a>;
}

export function CleanStartExample() {
  return (
    <ProductionReadingScope kind="cleanStart">
      <OpenDetailsFragment prefix="clean-start-" openBeforeNavigation />
      <p className={styles.eyebrow}>تمرين تسليم · مثال افتراضي</p>
      <h2 id="clean-start-title" tabIndex={-1} className={styles.jumpTarget}>هل يشتغل المشروع على جهاز زميلك؟</h2>
      <p>لو تطبيق الواجبات اشتغل عندك بس ما اشتغل عند زميلك، خلّيه يحكي لك عند أي خطوة وقف. هاي طريقة لتوثّق التجربة بدون افتراض إنه عنده نفس إعداداتك.</p>
      <ProductionReferenceStatus />
      <ol className={styles.starterCards}>
        {handoffSteps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}
      </ol>
      <div className={styles.traceTakeaways}>
        <p><strong>مثال على عائق:</strong> زميلك وقف لأن تعليمات التشغيل ما ذكرت إعداد الاتصال بقاعدة الاختبار. وضّح اسم الإعداد ومكانه وإيش يعبّي محليًا، بدون رفع كلمة مرور. بعدها يعيد التجربة من نسخة نظيفة.</p>
        <p><strong>إذا ما جرّبه زميل:</strong> اكتب إنك جرّبته في بيئة نظيفة بنفسك. لا تسجّل تجربة على جهاز آخر إذا ما صارت.</p>
        <a href={`#${CLEAN_START_FIRST_REPORT_ID}`} className={`${styles.secondary} no-print mt-2`}>شوف كيف تكتب تقرير أول محاولة تشغيل</a>
        <a href={`#${CLEAN_START_BLANK_ID}`} className={`${styles.secondary} no-print mt-2`}>تخطّ الأمثلة وافتح قالب التشغيل الفارغ</a>
      </div>
      <nav className={styles.lessonContents} aria-labelledby="clean-start-stop-point">
        <h3 id="clean-start-stop-point" className="w-full">وين وقف أول تشغيل؟</h3>
        <p className="w-full text-sm">اختَر آخر خطوة متأكّد منها. فتح الصفحة، حفظ سجل، وبقاء التعديل بعد إعادة التشغيل ثلاث نتائج مختلفة.</p>
        <ul aria-label="اختصارات حسب نقطة التوقّف">
          <li><a href="#clean-start-fresh-install">التثبيت الجديد مش مؤكّد</a></li>
          <li><a href="#clean-start-readiness">الصفحة فتحت وأول حفظ ما زبط</a></li>
          <li><a href="#clean-start-restart-value">الحفظ نجح بس التعديل اختفى بعد التشغيل</a></li>
        </ul>
      </nav>
      <nav className={styles.lessonContents} aria-labelledby={CLEAN_START_CASE_INDEX_ID}>
        <h3 id={CLEAN_START_CASE_INDEX_ID} tabIndex={-1} className={styles.jumpTarget}>أمثلة أدلة التشغيل</h3>
        <ul>
          {caseLinks.map(([id, label]) => <li key={id}><a id={caseIndexLinkId(id)} className={styles.jumpTarget} href={`#${id}`}>{label}</a></li>)}
        </ul>
      </nav>
      <p><strong>سؤال عن الدليل:</strong> أضفت الواجب «تمرين تجريبي ١٧»، وأعدت تشغيل الخادم، ولسّه ظاهر في نفس المتصفح. هل هيك تأكّدت إنه محفوظ عند الخادم؟</p>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-browser-storage" className={styles.jumpTarget}>شو الفرق بين حفظ المتصفح وحفظ الخادم؟</summary>
        <dl className={styles.concepts}>
          <div><dt>نفس المتصفح</dt><dd>ظهور الواجب دليل إنه ظاهر بهالبيئة. ممكن المتصفح نفسه يكون محتفظ فيه. فتح تبويب ثاني على نفس الملف الشخصي مش تجربة مستقلة.</dd></div>
          <div><dt>إذا المطلوب حفظ عند الخادم</dt><dd>في بيئة الاختبار، افتح ملف متصفح جديد ما فيه بيانات التطبيق. سجّل الدخول بنفس الحساب التجريبي إذا كان الوصول مرتبطًا بالحساب، وابحث عن الواجب نفسه بمعرّفه. سجّل أي خدمة أعدت تشغيلها؛ بقاء السجل بعد إعادة تشغيل التطبيق وحده ما بيثبت تعافيه بعد إعادة تشغيل قاعدة البيانات.</dd></div>
          <div><dt>إذا الحفظ محلي عمدًا</dt><dd>السلوك المطلوب مختلف: افحص أن الواجب يبقى في نفس ملف المتصفح بعد إعادة التحميل، وأنه ما بينتقل للملف الجديد. اشرح هالحد للمستخدم بدل ما توعده بالمزامنة.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-first-browser-visit">
          <h3 id="clean-start-first-browser-visit" tabIndex={-1} className={styles.jumpTarget}>الكود جديد، بس المتصفح متذكّر الإعداد الأول</h3>
          <p><strong>مثال افتراضي مستقل:</strong> دليل تطبيق الواجبات بيقول إن الطالب أول ما يدخل يختار طريقة عرض المواعيد وبعدين بيوصل للقائمة. المطوّر نزّل الكود في مجلد جديد، بس فتحه من نفس ملف المتصفح اللي سبق اختار فيه «عرض أسبوعي». القائمة فتحت مباشرة، وما ظهرت شاشة الإعداد.</p>
          <p><strong>شو تسجّل؟</strong> «القائمة فتحت في ملف متصفح مهيّأ مسبقًا؛ مسار أول زيارة لم يُفحص». هاد مش دليل إن شاشة الإعداد معطّلة، ولا إنها نجحت. المجلد الجديد ما بيصفّر حالة المتصفح.</p>
          <p><strong>شو تفحص لأول زيارة؟</strong> ثبّت نسخة التطبيق والبيئة، وافتحها بملف متصفح منفصل للاختبار ما فيه حالة محفوظة للموقع. بدون مسح ملفك الأساسي، شوف هل ظهر الإعداد، اختَر «عرض أسبوعي»، وسجّل هل وصلت للقائمة، وهل ظلّ العرض أسبوعيًا بعد إعادة التحميل إذا كان حفظ الاختيار مطلوبًا. لا تفترض إن دخول القائمة يثبت أن الحفظ بالخادم اشتغل.</p>
          <p>الفحص من ملف منفصل مقترح، مش تجربة نفّذناها على مشروع حقيقي.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق أول زيارة للمتصفح</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-local-address">
          <h3 id="clean-start-local-address" tabIndex={-1} className={styles.jumpTarget}>نفس المتصفح، بس تغيّر منفذ التشغيل. انحذفت المسودة؟</h3>
          <p><strong>مثال افتراضي:</strong> تطبيق الواجبات يحفظ المسودات في <bdi dir="ltr"><code>localStorage</code></bdi> فقط. بنفس ملف المتصفح، حفظت مسودة على <bdi dir="ltr"><code>http://localhost:3000</code></bdi>. بعد تشغيل نفس البناء على <bdi dir="ltr"><code>http://localhost:3001</code></bdi> ما ظهرت المسودة هناك، لكنها ظهرت لما رجعت لعنوانها الأول.</p>
          <p><strong>شو ثبت؟</strong> المسودة بقيت على العنوان الأول وما ظهرت على الثاني. ذاكرة الموقع المحلية مرتبطة بالبروتوكول واسم المضيف والمنفذ معًا؛ تغيير المنفذ مش دليل على حذف البيانات، حتى لو الكود والمتصفح نفسهم.</p>
          <p><strong>شو تفحص بمشروعك؟</strong> سجّل عنوان كل قراءة واستخدم مسودة تجريبية. ارجع للعنوان الأول واقرأها بدون إعادة الحفظ أو مسح بيانات الموقع. إذا ما قدرت ترجع له، سجّل حالة المسودة هناك «غير معروفة» بدل «انحذفت». المثال لا يثبت استرجاعًا أو مزامنة بين العنوانين.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق عنوان التخزين المحلي</a>
        </section>
        <ReturnToCleanStartCase id="clean-start-browser-storage" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-empty-database" className={styles.jumpTarget}>هل نسخة كود جديدة تعني إن قاعدة البيانات جديدة؟</summary>
        <p><strong>مثال افتراضي من تطبيق الواجبات:</strong> زميلك نزّل نفس النسخة بمجلد جديد، بس التطبيق اتصل بقاعدة اختبار كانت جداولها جاهزة من تجربة سابقة.</p>
        <dl className={styles.concepts}>
          <div><dt>المجلد جديد، القاعدة موجودة</dt><dd>ظهور واجب تجريبي يبيّن إن التطبيق اشتغل مع القاعدة الموجودة. إنشاء الجداول من الصفر ما انجرّب.</dd></div>
          <div><dt>المجلد والقاعدة كلاهما جديد</dt><dd>في بيئة اختبار معزولة وفارغة، اتّبع توثيق التهيئة من غير نسخ قاعدة قديمة. بعدها أضف واجبًا تجريبيًا وتحقّق إنه ظهر. سجّل نتيجة إنشاء الجداول ونتيجة الحفظ كل وحدة لحالها.</dd></div>
        </dl>
        <p><strong>الحدّ الآمن:</strong> لا تمسح قاعدة موجودة عشان تعمل التجربة. جهّز قاعدة اختبار منفصلة، وإذا ما كانت متاحة سجّل «تهيئة القاعدة من الصفر: لم يُفحص». إذا مشروعك ما عنده قاعدة بيانات، سجّل «لا ينطبق» مع السبب.</p>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-fresh-vs-upgrade">
          <h3 id="clean-start-fresh-vs-upgrade">أنشأنا قاعدة من الصفر. هل جرّبنا الترقية من النسخة القديمة؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> النسخة «ب» غيّرت طريقة تخزين موعد الواجب. في قاعدة اختبار فارغة، تجهّزت الجداول مباشرةً بشكلها الجديد، وحفظنا واجبًا اصطناعيًا وقرأناه بنفس المعرّف. ما شغّلنا النسخة «ب» على قاعدة مهيّأة بالشكل القديم.</p>
          <dl className={styles.concepts}>
            <div><dt>مسار البداية من الصفر</dt><dd>التهيئة والحفظ والقراءة نجحوا في قاعدة فارغة. سجّل نقطة البداية، لأن الخطوات ما اضطرت تنقل أي سجل قديم.</dd></div>
            <div><dt>مسار الترقية</dt><dd>تطبيق تغيير المخطط ونقل مواعيد السجلات القديمة «لم يُفحصا». إذا التسليم لمشروع شغّال من قبل، لا تعتبر فحص القاعدة الفارغة كافيًا للترقية.</dd></div>
          </dl>
          <p>جهّز قاعدة اختبار منفصلة بمخطط النسخة القديمة وسجلات اصطناعية مع مواعيد معروفة. اتّبع خطة الترقية المعتمدة، واقرأ نفس السجلات بعد التغيير، ثم جرّب حفظًا جديدًا. سجّل النتيجتين منفصلتين. الترقية مقترحة وما تنفّذت هون؛ ما في حاجة تلمس قاعدة شغّالة.</p>
          <ProductionReference referenceKey="migration-preview" href="/learn/production/18#release-migration-preview" className={styles.secondary}>راجع دليل فحص تطبيق الترحيل قبل الإصدار</ProductionReference>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب فصل التهيئة عن الترقية</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-relative-database">
          <h3 id="clean-start-relative-database">نفس اسم ملف القاعدة، بس الواجب القديم اختفى من القائمة</h3>
          <p><strong>مثال افتراضي مستقل:</strong> دليل تطبيق الواجبات يستخدم مسار SQLite نسبيًا <bdi dir="ltr"><code>data/homework.sqlite3</code></bdi> محسوبًا من مجلد عمل عملية التشغيل. في المحاولة الأولى، العملية اشتغلت من <bdi dir="ltr"><code>/training/demo-a</code></bdi>، وحفظت وقرأت الواجب الاصطناعي <bdi dir="ltr"><code>HW-73</code></bdi>. في المحاولة الثانية، شغّل الزميل نفس الكود من <bdi dir="ltr"><code>/training/demo-b</code></bdi>؛ خطوة التهيئة جهّزت قاعدة اختبار أخرى، وصارت القائمة فاضية.</p>
          <dl className={styles.concepts}>
            <div><dt>شو هو الفرق المرصود؟</dt><dd>في المثال، قراءة مسار ملف القاعدة من اتصال كل عملية أثبتت إن الأول يستخدم <bdi dir="ltr"><code>/training/demo-a/data/homework.sqlite3</code></bdi> والثاني <bdi dir="ltr"><code>/training/demo-b/data/homework.sqlite3</code></bdi>. الاسم النسبي نفسه ما بيثبت إن الملف نفسه. قراءة مستقلة من القاعدة الأولى موجودة فيها نفس الواجب، فاختفاؤه من القائمة الثانية مش دليل إنه انحذف.</dd></div>
            <div><dt>شو ثبت وشو لسه ما ثبت؟</dt><dd>اشتغلت محاولتان مع ملفين مختلفين في هذا المثال؛ بقاء الواجب في القاعدة الأولى ثبت بالقراءة الافتراضية. إذا شرط التسليم هو إعادة فتح نفس ملف التخزين، المسار الثاني لم يحقّق الشرط. إذا المطلوب بدء قاعدة جديدة، القائمة الفارغة متوقّعة قبل تجهيز البيانات. حدّد القاعدة المطلوبة قبل الحكم.</dd></div>
            <div><dt>كيف تفحص مشروعك؟</dt><dd>في بيئة تدريب معزولة، سجّل مجلد عمل عملية الخدمة، وطريقة حساب مسار القاعدة والمسار الفعلي من الاتصال نفسه (مثل <bdi dir="ltr"><code>PRAGMA database_list</code></bdi> لـ SQLite). بعد حفظ سجل اصطناعي، أعد التشغيل حسب الدليل واقرأ نفس المعرّف من التخزين المقصود. لفحص ملف موجود منفصل، استخدم اتصال قراءة فقط لتجنّب إنشاء ملف فارغ بالخطأ. لا تنقل قاعدةً أو تفرغها لمجرد أن القائمة فاضية، ولا تنشر مسارات فعلية خاصة.</dd></div>
          </dl>
          <p>لو ما قدرت تحدد ملف القاعدة الذي استُخدم، سجّل «هوية التخزين غير مؤكّدة» بدل اعتبار البيانات محذوفة. ما شغّلنا التطبيق أو غيّرنا قاعدة فعلية في هذا المثال؛ إعادة التجربة مش منفّذة.</p>
          <div className={styles.evidenceSheetActions}>
            <ProductionReference referenceKey="working-directory" href="/learn/linux-server-operations#linux-working-directory-proof" className={styles.secondary}>جرّب أثر مجلد العمل على مسار ملف في درس Linux</ProductionReference>
            <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>وثّق ملف التخزين الفعلي في القالب الفارغ</a>
          </div>
        </section>
        <ReturnToCleanStartCase id="clean-start-empty-database" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-image-digest" className={styles.jumpTarget}>نفس وسم الصورة، يعني شغّلنا نفس النسخة؟</summary>
        <p><strong>مثال افتراضي:</strong> أنت وزميلك شغّلتوا تطبيق الواجبات باسم <code dir="ltr">assignments:demo</code> على نفس المنصة. السجل بيبيّن إن الوسم كان بيشير للصورة أ عندك، وبعد التحديث صار يشير للصورة ب عند زميلك.</p>
        <dl className={styles.concepts}>
          <div><dt>الوسم اسم</dt><dd>إذا كان الوسم قابلًا للتغيير، ممكن يشير لصورة مختلفة بوقت ثاني. تطابق الاسم ما بثبت تطابق الصورة.</dd></div>
          <div><dt>البصمة دليل على الصورة</dt><dd>سجّل بصمة الصورة التي شغّلها كل طرف فعلًا (<bdi dir="ltr">digest</bdi> إن كانت من سجل الصور)، مش بصمة الوسم اليوم. لو المرجع يدعم أكثر من معمارية، قارن نفس المنصة وبصمة صورتها.</dd></div>
          <div><dt>حد الدليل</dt><dd>حتى لو تطابقت الصورة، الإعدادات والتخزين ممكن يختلفوا. افحص رحلة الحفظ ببيانات تجريبية في بيئة معزولة. إذا ما قدرت تحدد الصورة التي اشتغلت، اكتب «غير متحقق».</dd></div>
        </dl>
        <p><ProductionReference referenceKey="docker-digest-docs" className="underline" href="https://docs.docker.com/dhi/explore/security-concepts/digests/">مرجع Docker لوسوم الصور وبصماتها</ProductionReference></p>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-emulated-platform">
          <h3 id="clean-start-emulated-platform" tabIndex={-1} className={styles.jumpTarget}>اشتغل على جهاز ARM. هل شغّلنا نسخة ARM الأصلية؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الكمبيوتر معماريته <bdi dir="ltr"><code>ARM64</code></bdi>، لكن سجلّ التشغيل بيبيّن إن الحاوية اللي اشتغلت فيها نسخة <bdi dir="ltr"><code>x86-64</code></bdi> عبر محاكاة. الزميل حفظ واجبًا اصطناعيًا وقرأه بنفس المعرّف.</p>
          <dl className={styles.concepts}>
            <div><dt>شو ثبت؟</dt><dd>الحفظ والقراءة نجحوا باستخدام النسخة المحاكاة على هذا الجهاز. نوع الجهاز لحاله ما بيثبت شو كان جوّا الحاوية.</dd></div>
            <div><dt>شو لسه ما انجرّب؟</dt><dd>تشغيل نسخة ARM الأصلية لم يُفحص. ونجاح الحفظ تحت المحاكاة ما بيثبت أداء النسخة الأصلية. إذا التسليم بيسمح بالمحاكاة، اذكر إن هذا المسار هو اللي فحصته.</dd></div>
          </dl>
          <p>سجّل معمارية الجهاز، ومعمارية الحزمة الفعلية وطريقة التشغيل، ودليل الحفظ والقراءة. إذا سجلّ التشغيل ما حدّد وجود محاكاة أو عدمها، اكتب «طريقة التشغيل غير مؤكّدة». هاي تجربة افتراضية، ما شغّلنا حاويات حقيقية.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق معمارية التشغيل</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-mounted-source">
          <h3 id="clean-start-mounted-source">نفس بصمة الصورة، بس ملفات التطبيق جاية من مجلد خارجها</h3>
          <p><strong>مثال افتراضي مستقل:</strong> صورة تطبيق الواجبات تحتوي داخل <bdi dir="ltr"><code>/app</code></bdi> نسخة تدريبية «أ»، وفيها ملف علامة آمن <bdi dir="ltr"><code>/app/version.txt</code></bdi> قيمته <bdi dir="ltr"><code>DEMO-A</code></bdi>. عند المطوّر، إعداد التطوير يربط مجلد كود محلي من نسخة «ب» على <bdi dir="ltr"><code>/app</code></bdi> في الحاوية باستخدام <bdi dir="ltr">bind mount</bdi>. بقراءة نفس الملف داخل الحاوية ظهر <bdi dir="ltr"><code>DEMO-B</code></bdi>، رغم إن بصمة الصورة ما تغيّرت.</p>
          <dl className={styles.concepts}>
            <div><dt>شو صار بالملفات؟</dt><dd>الربط وقت التشغيل بيغطّي الملفات الموجودة أصلًا في مسار الصورة، حتى لو الربط للقراءة فقط؛ ما بيعيد بناء الصورة أو يحذف ملفاتها. العلامة المقروءة دليل على الملف الظاهر في هذا المسار، مش إثبات إن كل أجزاء التطبيق تنفّذت من نسخة «ب».</dd></div>
            <div><dt>شو ثبت عن رحلة الحفظ؟</dt><dd>إذا الحفظ نجح عند المطوّر باستخدام مجلد التطوير المربوط، سجّل هذا المسار. تشغيل الحزمة المسلّمة بدون ربط كود التطوير والحفظ فيها «لم يُفحص». توافق بصمة الصورة وحدها ما بيغطي فرق ملفات التشغيل الفعلية.</dd></div>
            <div><dt>شو تفحص بدون تغيير بيانات؟</dt><dd>في بيئة اختبار معزولة، وثّق بصمة الصورة، نوع الربط ووجهته ومصدره المنقّح، وعلامة النسخة اللي قرأتها فعليًا. جرّب حاوية اختبار جديدة على طريقة التسليم المعتمدة، بدون ربط كود التطوير إذا لم يكن مطلوبًا، واقرأ العلامة وافحص الحفظ والقراءة. لو الربط مطلوب، افحص مصدره أيضًا. لا تمسح مجلد المضيف أو مجلدات بيانات التشغيل عشان تكشف الملفات المغطّاة.</dd></div>
          </dl>
          <p>لو ما تحقّقت من إعداد الربط الفعلي أو مصدر الملفات، سجّل مصدر الكود «غير مؤكّد». ما شغّلنا Docker أو حفظنا واجبًا في المثال. اقرأ <ProductionReference referenceKey="docker-mount-docs" href="https://docs.docker.com/engine/storage/bind-mounts/" className="underline">مرجع Docker لربط المجلدات</ProductionReference> وراجع <ProductionReference referenceKey="docker-build" href="/learn/docker-container-workflow#docker-build-vs-running" className="underline">الفرق بين بناء الصورة وتشغيل الحاوية</ProductionReference>.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق مصدر ملفات الحاوية</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-runtime-account">
          <h3 id="clean-start-runtime-account" tabIndex={-1} className={styles.jumpTarget}>حساب التجهيز بيكتب التقرير. هل حساب تشغيل الخدمة بيقدر؟</h3>
          <p><strong>مثال افتراضي مستقل في بيئة Linux معزولة:</strong> خطوة التجهيز أنشأت مجلد التقارير التدريبي بحساب <bdi dir="ltr"><code>setup-demo</code></bdi>، ونجحت بإنشاء ملف اختبار فيه. سجلّ المجلد يشير لمالك التجهيز ووضع <bdi dir="ltr"><code>0700</code></bdi>، بدون قواعد وصول إضافية في المثال. الخدمة نفسها تعمل بحساب مختلف غير root اسمه <bdi dir="ltr"><code>app-demo</code></bdi>.</p>
          <dl className={styles.concepts}>
            <div><dt>شو ظهر؟</dt><dd>الصفحة الرئيسية تفتح، لكن طلب إنشاء تقرير اصطناعي من الخدمة توقف عند محاولة فتح ملف التقرير برمز رفض صلاحية <bdi dir="ltr"><code>EACCES</code></bdi>. نجاح إنشاء ملف التجهيز لا يثبت إذن الكتابة لحساب التشغيل. شرط تجهيز التقرير فشل في هذه الحالة الافتراضية.</dd></div>
            <div><dt>شو تراجع أولًا؟</dt><dd>تحقّق من هوية العملية التي تحاول الكتابة فعلًا، والمسار الفعلي وملكيته وصلاحيات عبور المجلدات الأب وإعداد الربط إن وُجد. لا تعتمد على هوية نافذة الأوامر عندك، ولا تستنتج سبب كل رفض صلاحية من الوضع العددي وحده.</dd></div>
            <div><dt>كيف تعيد الفحص؟</dt><dd>اتّفق على طريقة تجهيز مجلد التقارير المخصّص بأضيق إذن لازم لحساب الخدمة، ضمن بيئة اختبار فقط. أعد التشغيل من الدليل بحساب الخدمة المحدّد، واطلب تقريرًا اصطناعيًا جديدًا وافتح الملف المرتبط بنفس الطلب وتحقّق من محتواه. لا تشغّل التطبيق كمدير نظام أو توسّع صلاحيات مجلدات المشروع كلها ليصير الفحص أخضر.</dd></div>
          </dl>
          <p>سجّل المحاولة الأولى وسبب الفشل المرصود، والمعالجة المعتمدة ونتيجة إعادة التجربة. إذا كانت الهوية أو المسار غير مؤكّدين، اكتب ذلك بدل تغيير الإذن بالتخمين. لم نُشغّل خدمة أو نغيّر أذونات ملفات في هذا المثال، وإعادة التجربة لم تُنفّذ.</p>
          <div className={styles.evidenceSheetActions}>
            <ProductionReference referenceKey="linux-parent-traversal" href="/learn/linux-server-operations#linux-parent-traversal-proof" className={styles.secondary}>جرّب مختبر عبور المجلّدات في درس Linux</ProductionReference>
            <a href={`#${CLEAN_START_BLANK_ID}`} className={styles.secondary}>وثّق حساب التشغيل ومجلد الكتابة في القالب الفارغ</a>
          </div>
        </section>
        <ReturnToCleanStartCase id="clean-start-image-digest" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-assisted" className={styles.jumpTarget}>اشتغل بعد رسالة منك. هل التعليمات لحالها كفَت؟</summary>
        <p><strong>مثال افتراضي:</strong> زميلك نفّذ أمر التشغيل من المجلد الرئيسي مثل ما فهم من <code dir="ltr">README.md</code>، ووقف. بعد ما حكيتله برسالة إن الأمر لازم يشتغل من <code dir="ltr">web/</code>، فتح التطبيق وأضاف واجبًا تجريبيًا.</p>
        <dl className={styles.concepts}>
          <div><dt>شو نجح فعليًا؟</dt><dd>التطبيق اشتغل مع توجيه شفهي أو مكتوب خارج الدليل. هذا دليل على التشغيل بمساعدة، مش تشغيل بالاعتماد على الدليل وحده.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>اذكر أول خطوة وقف عندها ومجلد تنفيذ الأمر. أضف المجلد لتعليمات التشغيل وصِف النتيجة المتوقعة، بدون نسخ إعدادات شخصية من جهازك.</dd></div>
          <div><dt>متى تعتبره تحقق؟</dt><dd>أعد التجربة من مجلد نظيف بالاعتماد على التعليمات المحدّثة فقط، وسجّل النسخة والنتيجة. إذا الإعادة لسه ما صارت، اكتب «إعادة التشغيل من الدليل وحده: لم تُنفّذ».</dd></div>
        </dl>
        <p><strong>ولو نفس الزميل أعادها من مجلد جديد؟</strong> إذا تذكّر <code dir="ltr">web/</code> من الرسالة، سجّل «إعادة بعد معرفة الخطوة»، حتى لو ما سأل مرة ثانية. لتفحص وضوح الدليل لأول مرة، خلّي زميلًا ما شاف التلميح يبدأ من نسخة نظيفة، وسجّل إذا لقى المجلد من الدليل نفسه وشو عمل بعدها. إذا ما صار هالفحص، لا تعتبر إعادة الزميل الأول بديلًا عنه.</p>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-guide-revision">
          <h3 id="clean-start-guide-revision">شغّل النسخة المسلّمة، بس من دليل أحدث</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الزميل نزّل كود النسخة <bdi dir="ltr">A</bdi>. فتح رابط <bdi dir="ltr"><code>README.md</code></bdi> من رأس الفرع بدل الملف المرفق بالنسخة، وكان الرابط يعرض تعليمات النسخة <bdi dir="ltr">B</bdi>. اشتغل التطبيق وظهر واجب تجريبي، بس المجرب ما فتح دليل <bdi dir="ltr">A</bdi> أصلًا.</p>
          <p>سجّل «اشتغلت النسخة A باتّباع دليل B». تشغيلها بالوثائق المرفقة معها لم يُفحص، ومش فشل مؤكد للدليل القديم. ثبّت رابط الدليل على النسخة المسلّمة، أو وضّح إذا كان دليل أحدث هو المرجع المعتمد وحدّد معرّفه بجانب الكود. بعدين أعد التجربة حسب طريقة التسليم اللي رح يستخدمها الزميل فعلًا.</p>
          <p>احتفظ بالنتيجة الأولى وما تبدّل مرجع دليلها بعد تحديث الرابط. إعادة الفحص لسه مقترحة، مش منفّذة في المثال.</p>
        </section>
        <div className={`${styles.evidenceSheetActions} no-print`}>
          <a href={`#${PRODUCTION_CLEAN_START_LAB_ID}`} className={styles.secondary}>جرّب مختبر Python من دليلين ومجلدين نظيفين</a>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق المساعدة وإعادة التشغيل</a>
          <ProductionReference referenceKey="handoff-start" href="/start#start-local-handoff" className={styles.secondary}>ارجع لخيار تجربة التسليم في صفحة البداية</ProductionReference>
        </div>
        <ReturnToCleanStartCase id="clean-start-assisted" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-delivered-archive" className={styles.jumpTarget}>التطبيق اشتغل من Git. هل فحصنا ملف التسليم؟</summary>
        <p><strong>مثال افتراضي مستقل:</strong> الزميل استلم <bdi dir="ltr"><code>handoff.zip</code></bdi> وفكّه. دليل الحزمة يطلب ملف تجهيز اصطناعي، لكنه مش موجود جوّاها؛ التجهيز توقف. بعدين الزميل أخذ نسخة من المستودع المصرّح له، على نفس معرّف الكود، وكان الملف موجودًا هناك. فتح التطبيق وحفظ وقرأ واجبًا تجريبيًا من مسار المستودع.</p>
        <dl className={styles.concepts}>
          <div><dt>نتيجة الحزمة المسلّمة</dt><dd>الوصول وفك الضغط نجحا، والتجهيز تعطّل بسبب الملف الناقص. «الحفظ من الحزمة: لم يُنفّذ». هذا مش دليل إن زر الحفظ معطّل.</dd></div>
          <div><dt>نتيجة المسار البديل</dt><dd>سجّل «التشغيل والحفظ والقراءة من المستودع نجحت في المثال». نفس معرّف الكود ما بيثبت إن المرفقات نفسها دخلت الحزمة. ما تنقل نتيجة المستودع إلى تقرير الحزمة.</dd></div>
          <div><dt>كيف تتأكد قبل التسليم؟</dt><dd>إذا الحزمة هي طريقة التسليم، جهّز نسخة جديدة فيها ملفات التجربة المصرّح بها فقط. افتح الحزمة الجديدة في مجلد مستقل، واتّبع دليلها من دون نسخ ملفات من مجلدك أو إدخال أسرار. سجّل أول عائق أو آخر خطوة فُحصت ونتيجتها. إعادة فحص الحزمة الجديدة لم تُنفّذ هنا.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-extra-archive-file">
          <h3 id="clean-start-extra-archive-file" tabIndex={-1} className={styles.jumpTarget}>الحزمة اشتغلت، بس فيها ملف زيادة. هل نشاركها؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في حزمة تجريبية، دليل التشغيل وبيانات التدريب المصرّح بها موجودة. التشغيل والحفظ نجحا في المثال. بس قائمة الملفات كشفت ملف ملاحظات داخلية مش ضمن المسموح للمستلم، وما بنحتاجه للتشغيل.</p>
          <p>سجّل نتيجتين: «التشغيل والحفظ من الحزمة نجحا» و«مراجعة محتوى المشاركة فشلت بسبب ملف خارج النطاق». النجاح الأول ما بيعطي إذن للمشاركة. أوقف إرسال الحزمة، وما تنسخ محتوى الملف الداخلي في تقريرك.</p>
          <p>جهّز حزمة مشاركة جديدة من قائمة الملفات المسموح بها. راجع أسماء الملفات داخل النسخة النهائية، وبعدها جرّب التشغيل بنفس الحزمة لحتى تتأكد إن حذف الملف الزائد ما شال إشي ضروري. إذا ما جرّبت الحزمة الجديدة بعد، اكتب «إعادة فحص الحزمة لم تُنفّذ» بدل نقل نتيجة الأولى إلها.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب مراجعة ملفات الحزمة</a>
        </section>
        <div className={styles.actions}>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق فحص الحزمة المسلّمة</a>
          <a href="#clean-start-missing-fixture" className={styles.secondary}>راجع كيف تتحقّق من ملف بيانات التجربة</a>
        </div>
        <ReturnToCleanStartCase id="clean-start-delivered-archive" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-readiness" className={styles.jumpTarget}>الحاوية اشتغلت. هل صار حفظ الواجب جاهز؟</summary>
        <p><strong>مثال افتراضي:</strong> بعد تشغيل جديد لتطبيق الواجبات، فتحت الصفحة الرئيسية. محاولة الحفظ الأولى فشلت لأن اتصال قاعدة الاختبار ما كان جاهزًا. ظهور الصفحة ما اختبر الحفظ.</p>
        <dl className={styles.concepts}>
          <div><dt>بداية التشغيل</dt><dd>وجود عملية شغّالة أو فتح الصفحة يثبتوا هالخطوة فقط. ميّز «بدأ التشغيل» عن «رحلة الحفظ جاهزة».</dd></div>
          <div><dt>تحقّق من الرحلة</dt><dd>لما تتأكّد من جاهزية الاعتماديات في بيئة معزولة، احفظ واجبًا تجريبيًا واقرأ نفس السجل. سجّل الفشل الأول ونتيجة القراءة بعد الجاهزية، بدل الاكتفاء بحالة الحاوية.</dd></div>
          <div><dt>إذا المشكلة استمرّت</dt><dd>أعطِ رسالة واضحة وأبقِ المسودة. إذا انتهت مهلة الجاهزية، وقّف الانتظار وراجع السجل والإعداد دون نسخ أسرار. الانتظار وحده ما بيصلح عنوان قاعدة غلط، ولا تعِد إرسال الحفظ بصمت.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-readiness-retry">
          <h3 id="clean-start-readiness-retry">نجح الحفظ بعد الانتظار. هل انحلّت مشكلة أول حفظ؟</h3>
          <p><strong>تكملة افتراضية:</strong> بعد ثانيتين من البدء، حاول الزميل يحفظ واترفض الطلب قبل كتابة أي سجل. بعد عشرين ثانية، تحقّق من جاهزية قاعدة الاختبار، وأعاد الحفظ بإرادته، وقرأ الواجب التجريبي نفسه.</p>
          <p>سجّل نتيجتين تحت نفس التشغيل: «أول حفظ فشل قبل الجاهزية» و«الحفظ والقراءة نجحا بعد الجاهزية». عشرين ثانية وقت رصدناه في المثال، مش مدة انتظار ثابتة تقترحها للمستخدم. نجاح الإعادة ما بيمحي الفشل، وما بيثبت إن التطبيق بمنع الحفظ المبكر.</p>
          <p>إذا عدّلت التطبيق حتى يوضّح سبب الانتظار ويمنع الإرسال قبل الجاهزية، جرّبه من تشغيل جديد في بيئة معزولة. افحص الحالتين: المسودة تظل من غير إرسال قبل الجاهزية، وبعدها يحفظ المستخدم بإرادته ويقرأ نفس السجل. فحص التعديل من تشغيل جديد لم يُنفّذ في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-report-worker">
          <h3 id="clean-start-report-worker">الواجب انحفظ. ليش التقرير لسه قيد التجهيز؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> الزميل شغّل التطبيق من الدليل، وحفظ واجبًا اصطناعيًا وقرأه بنفس المعرّف. بعدين طلب تقرير الواجبات، والطلب ظلّ «قيد التجهيز» بعد المهلة المتّفق عليها. سجل بيئة التدريب وثّق إن خدمة الويب بدأت، لكن خطوة تشغيل خدمة تجهيز التقارير بالخلفية ما كانت موجودة في الدليل وما اتنفّذت.</p>
          <p><strong>شو تسجّل؟</strong> الحفظ والقراءة نجحا. جاهزية التقرير ضمن المهلة فشلت في هالمحاولة، وما عرفنا إذا ملف رح يجهز لاحقًا. قبول الطلب مش نجاح التنزيل، وغياب خدمة التجهيز عن الدليل ما بيثبت إنها السبب الوحيد.</p>
          <p>أضف خطوة التجهيز المعتمدة للدليل وحدّد كيف يعرف الزميل إن الخدمة جاهزة. في محاولة جديدة ومعزولة، خلّيه يتّبع الدليل ويطلب تقريرًا اصطناعيًا واحدًا، ويتحقّق من ملف نفس الطلب ومحتواه. لا تعِد إرسال الطلب القديم حتى تعرف حالته. إعادة التجربة لم تُنفّذ في المثال.</p>
          <div className={styles.evidenceSheetActions}>
            <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق جاهزية خدمة التقارير</a>
            <ProductionReference referenceKey="report-readiness" href="/learn/production/18#release-report-queued" className={styles.secondary}>راجع الفرق بين قبول التقرير وجاهزية الملف</ProductionReference>
          </div>
        </section>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق أول حفظ وإعادته</a>
        <ReturnToCleanStartCase id="clean-start-readiness" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-port-conflict" className={styles.jumpTarget}>الصفحة فتحت رغم إن أمر التشغيل فشل. أي نسخة فتحنا؟</summary>
        <p><strong>مثال افتراضي:</strong> من مجلد نسخة جديدة لتطبيق الواجبات، أمر التشغيل توقّف برسالة <bdi dir="ltr"><code>EADDRINUSE</code></bdi> على المنفذ <bdi dir="ltr">3100</bdi>، يعني إن العنوان مستخدَم. عنوان الصفحة في الدليل لسه بيفتح، لكن معرّف النسخة الظاهر في الصفحة هو <bdi dir="ltr">A</bdi>، مش <bdi dir="ltr">B</bdi> اللي حاول زميلك يشغّلها.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>عنوان 3100 ردّ من النسخة A في المثال. بدء B على 3100 فشل، وفحص حفظ واجب على B لم يُنفّذ. ما تحسب فتح الصفحة دليل نجاح الدليل أو بدء B.</dd></div>
          <div><dt>كيف تعيد المحاولة؟</dt><dd>لا توقف برنامجًا ما بتعرف مين صاحبه. إذا الدليل بيسمح باختيار منفذ محلي آخر، جرّب منفذًا متاحًا في بيئة اختبار معزولة. افتح العنوان الذي طبعه التشغيل الناجح، وتحقّق إن الصفحة تابعة للنسخة B قبل حفظ واجب اصطناعي وقراءة نفس السجل.</dd></div>
          <div><dt>شو توثّق؟</dt><dd>افصل رسالة فشل التشغيل الأولى عن العنوان اللي فتح والنسخة اللي ردّت. إذا ما قدرت تتأكّد من النسخة، اكتب «غير مؤكّدة» بدل ما تحكم من تشابه الشاشتين. إعادة المحاولة هنا اقتراح، مش تشغيل نفّذناه.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-old-tab">
          <h3 id="clean-start-old-tab">التبويب القديم لسه بيعرض الصفحة. هل الخدمة شغّالة الآن؟</h3>
          <p><strong>مثال افتراضي ثاني:</strong> النسخة المطلوبة فتحت من عنوانها فعلًا. بعدين عملية التشغيل وقفت، والتبويب اللي كان مفتوح ظل يعرض الشاشة. محاولة فتح جديدة للعنوان نفسه ما وصلها ردّ من الخدمة.</p>
          <p>سجّل «فتحت وقت التشغيل الأول؛ ما حصلنا على ردّ من الخدمة في المحاولة الجديدة». شاشة كانت مفتوحة ما بيثبت منها إن الخدمة لسه شغّالة. وإذا فتح المتصفح نسخة محلية محفوظة، سجّلها كمحتوى محلي، مش ردّ جديد من الخادم.</p>
          <p>في بيئة اختبارك، راجع وقت استجابة العنوان ومصدرها ومعرّف النسخة قبل فحص الحفظ. لا تمسح بيانات المتصفح ولا توقف عملية ثانية لمجرّد إنك شفت تبويبًا قديمًا. فحص الحفظ في المثال لم يُنفّذ.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-other-device-localhost">
          <h3 id="clean-start-other-device-localhost">بعثت لزميلي عنوان localhost. ليش ما فتح؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> المؤلّف فتح النسخة عنده على <bdi dir="ltr"><code>localhost:3100</code></bdi>. الزميل فتح نفس العنوان من كمبيوتره قبل ما يشغّل التطبيق، وما وصل ردّ. العنوان <bdi dir="ltr">localhost</bdi> يشير للجهاز اللي عليه المتصفح، مش لجهاز المؤلّف.</p>
          <p>سجّل «فتح محلي عند المؤلّف؛ تجربة وصول الزميل لهذا العنوان ما وصلها ردّ؛ تشغيل الزميل وحفظه لم يُفحصا». لو العنوان فتح عند الزميل، هذا وحده ما بيثبت إنه وصل لنفس التطبيق أو النسخة.</p>
          <p>إذا المطلوب تشغيل مستقل، ابعث دليل التشغيل المصرّح به وخلي الزميل يفتح العنوان اللي طبعه تشغيله هو، ويتحقّق من النسخة قبل الحفظ والقراءة. وإذا المطلوب معاينة مشتركة، استخدم رابط معاينة مأذون وسمِّها «معاينة»، مش «تشغيل من الدليل على جهاز الزميل». ما فتحنا خدمة أو نشرنا رابطًا في المثال.</p>
        </section>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق عنوان التشغيل</a>
        <ReturnToCleanStartCase id="clean-start-port-conflict" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-stale-build" className={styles.jumpTarget}>أمر التشغيل نجح، بس هل الملفات المبنيّة لنفس نسخة الكود؟</summary>
        <p><strong>مثال افتراضي:</strong> زميلك أخذ كود النسخة «ب» بمجلّد جديد. دليل التشغيل شغّل خادمًا محليًا جديدًا على منفذ فاضي، لكن ملفات الواجهة الجاهزة اللي استخدمها الخادم كانت من بناء النسخة «أ» ونُقلت للمجلّد الجديد. في طلب جديد من ملف متصفح تجريبي، معلومات البناء اللي رجعت مع الصفحة أشارت لـ«أ».</p>
        <dl className={styles.concepts}>
          <div><dt>شو تأكّد؟</dt><dd>الخادم الجديد بدأ والصفحة ردّت. في المثال، سجلّ البناء يربط الملفات التي خدمت الصفحة بالنسخة «أ»، رغم إن كود المجلد هو «ب». هاي حالة مختلفة عن فتح تبويب قديم أو الرد من عملية على منفذ مستخدم.</dd></div>
          <div><dt>شو تسجّل للتسليم؟</dt><dd>سجّل مصدر الكود «ب» ومصدر البناء المشاهَد «أ». تشغيل بناء «ب» وحفظ واجب عليه لم يُنفّذا. وجود كود «ب» وفتح الصفحة ما بكفوا عشان تقول إن «ب» اشتغلت.</dd></div>
          <div><dt>كيف تعزل السبب في اختبارك؟</dt><dd>من مجلّد اختبار منفصل اتّبع خطوة البناء المعتمدة أو افتح الحزمة التي سلّمها الفريق. اربط البناء بالكود وأثبت إن نفس الحزمة خدمت طلبًا جديدًا قبل اختبار الحفظ. إذا ما قدرت تربط الصفحة ببناء معلوم، سجّل النسخة المخدومة «غير مؤكّدة». ما تحتاج تحذف مخرجات الشغل الأصلية أو توقف خدمة ثانية. الإعادة المقترحة لم تُنفّذ في المثال.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-local-patch">
          <h3 id="clean-start-local-patch">رقم النسخة نفسه، بس بنينا بعد تعديل محلّي</h3>
          <p><strong>مثال افتراضي منفصل:</strong> قبل البناء، المطوّر عدّل رسالة نجاح الحفظ من «تم» إلى «انحفظ الواجب» في ملف مصدر محلي، بدون تسجيل التعديل في Git. البناء اشتغل وظهر النص الجديد. رقم النسخة المطبوع بقي نفسه، لأن آخر نسخة مسجّلة ما تغيّرت.</p>
          <p>سجّل «بناء من النسخة المسجّلة مع تعديل محلي؛ النص الجديد ظهر في هذا البناء». ما تقول إن زميلك رح يشوف النص نفسه لما ينزّل النسخة المسجّلة وحدها. وإذا ما عرفت هل ملفات المصدر وقت البناء كانت معدّلة، سجّل نطاق البناء «غير مؤكّد» بدل وصفه بالنظيف.</p>
          <p>راجع الفرق بدون تعديل الملفات، وسجّل أسماء الملفات المعنية فقط إذا آمنة. لفحص ما استلمه الزميل، ابنِ نسخة نظيفة في مجلّد اختبار منفصل من نفس المرجع وشوف النص بعد حفظ واجب اصطناعي. اترك تعديلك المحلي بمكانه. الإعادة المقترحة ما انعملت في المثال.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-partial-build">
          <h3 id="clean-start-partial-build" tabIndex={-1} className={styles.jumpTarget}>البناء وقف بالنص، والصفحة تعرض الإصدار الجديد. هل الحزمة مكتملة؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في مجلّد تدريب لتطبيق الواجبات كانت مخرجات النسخة <bdi dir="ltr">A</bdi> موجودة. بدأ بناء النسخة <bdi dir="ltr">B</bdi> وكتب <bdi dir="ltr"><code>index.html</code></bdi> الجديد، ثم توقّف بخطأ قبل توليد <bdi dir="ltr"><code>app.js</code></bdi>. أمر البناء خرج بالرمز <bdi dir="ltr">7</bdi>، لكن أمرًا لاحقًا لحفظ السجل نجح ورجع صفر. خدمة معاينة محلية قرأت الملفات الموجودة وفتحت الصفحة؛ عنوانها يعرض B، بينما القراءة المستقلة لبصمة ملف JavaScript تطابقت مع المرجع القديم A، لا المرجع المتوقع لـ B.</p>
          <dl className={styles.concepts}>
            <div><dt>شو ثبت عن البناء؟</dt><dd>بناء B فشل؛ نجاح حفظ السجل لا يغيّر نتيجة أمر البناء. مجلّد المخرجات يحتوي ملفات من محاولتين مختلفتين في هذا المثال.</dd></div>
            <div><dt>شو ثبت عن الصفحة؟</dt><dd>الصفحة فتحت وظهر عنوان B، لكن ملف السلوك كان من A. لم تُفحص رحلة حفظ الواجب باستخدام حزمة B المكتملة. لا نعتبر اسم المجلّد أو العنوان أو وقت آخر تعديل دليلًا على اكتمال الحزمة.</dd></div>
            <div><dt>كيف تفحص نسخة تسليمك؟</dt><dd>أوقف اعتماد الحزمة الجزئية. سجّل رمز خروج البناء نفسه، وابنِ في مجلّد اختبار جديد وفق الدليل دون حذف مخرجاتك الأصلية. بعد نجاح البناء، اربط قائمة الملفات المطلوبة وبصماتها بمرجع بناء مستقل معلوم، وتحقّق من الملفات التي خَدَمت طلبًا جديدًا. بعدها افحص حفظ سجل اصطناعي وقراءته. إذا غاب مرجع مستقل، سجّل المطابقة «غير مؤكّدة»، ولا تنشئ مرجعًا من الحزمة المشكوك فيها لتثبت نفسها.</dd></div>
          </dl>
          <p>الإعادة وفحص الحفظ على حزمة B المكتملة لم يُنفّذا هنا؛ المثال للتدريب على فصل نتيجة البناء عن ظهور الصفحة، مش نتيجة مشروع فعلي.</p>
          <div className={styles.evidenceSheetActions}>
            <ProductionReference referenceKey="pipeline-exit" href="/learn/full-stack-journey-testing#test-pipeline-status-proof" className={styles.secondary}>جرّب كيف يخفي حفظ السجل رمز خروج فاشل</ProductionReference>
            <ProductionReference referenceKey="independent-digest" href="/learn/project-handoff-package#handoff-independent-digest-proof" className={styles.secondary}>جرّب التحقق من بصمة مرجع مستقل</ProductionReference>
            <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق البناء الجزئي</a>
          </div>
        </section>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق البناء المخدوم</a>
        <ReturnToCleanStartCase id="clean-start-stale-build" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-fresh-install" className={styles.jumpTarget}>اشتغل بمجلد جديد، بس مع اعتماديات قديمة. شو ثبت؟</summary>
        <p><strong>مثال افتراضي:</strong> زميلك أخذ نسخة جديدة من كود تطبيق الواجبات، بس نسخ مجلد الحزم المثبّتة من نسخة قديمة. التطبيق فتح. ما شغّل خطوات تثبيت الحزم المكتوبة في دليل المشروع.</p>
        <dl className={styles.concepts}>
          <div><dt>شو انجرّب؟</dt><dd>تشغيل الكود الجديد مع الحزم الموجودة. هذا ما بيثبت إن شخصًا يبدأ بدونها بيقدر يثبّت كل المطلوب من الدليل.</dd></div>
          <div><dt>شو تجرب بعدين؟</dt><dd>في مجلد اختبار جديد، ومن غير نسخ الحزم من تشغيل سابق، اتّبع خطوات تثبيت الاعتماديات المذكورة بالدليل. سجّل إصدار بيئة التشغيل وأداة التثبيت، وهل استخدمت ملف تثبيت الإصدارات (ملف بيحدّد نسخ الحزم)، وأول خطوة فشلت إن وجدت. بعدها جرّب رحلة حفظ واجب تجريبي بشكل منفصل.</dd></div>
          <div><dt>حدّ الدليل</dt><dd>إذا نجح التثبيت من ذاكرة تنزيلات موجودة، سجّل إنك استخدمتها. هذا لا يثبت إن مصادر التنزيل كانت متاحة. ما في داعي تمسح ذاكرة جهازك أو ملفات مشروعك الأصلي.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-package-access">
          <h3 id="clean-start-package-access">التثبيت وقف عند حزمة خاصة. شو النتيجة اللي نسجّلها؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> من نسخة جديدة، أداة التثبيت رجّعت «تم رفض الوصول» عند تنزيل حزمة من مصدر الفريق الخاص، وما وصل زميلك لخطوة تشغيل التطبيق.</p>
          <p>سجّل «التثبيت لم يكتمل» مع أول خطوة توقّفت ورسالة منقّحة بدون أسرار. سجّل تشغيل التطبيق وحفظ الواجب «لم يُنفّذا»، مش «فشلا». رسالة الرفض لحالها ما بتحدد سببها، ولا بتثبت إن الحزمة محذوفة.</p>
          <p>راجع مع مسؤول المشروع طريقة الوصول المصرّح بها، ووثّق المطلوب في الدليل بدون نسخ مفاتيح الوصول أو استخدام حساب زميلك. بعد التحقّق من الوصول، أعد التثبيت من مصدره المعتمد، ثم نفّذ رحلة الحفظ بشكل منفصل. هاي الإعادة مقترحة ولم تُنفّذ في المثال.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق عائق تنزيل الحزمة</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-lockfile-change">
          <h3 id="clean-start-lockfile-change">اشتغل بعد تحديث ملف إصدارات الحزم. هل النسخة الأولى قابلة للتشغيل؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> من نسخة التسليم «أ»، توقّف التثبيت لأن قائمة الحزم وملف الإصدارات <bdi dir="ltr"><code>package-lock.json</code></bdi> غير متطابقين. الفريق راجع الفرق وحدّث الملف ضمن نسخة جديدة «ب». التثبيت وفتح الصفحة نجحا على «ب»؛ حفظ الواجب ما انجرّب.</p>
          <dl className={styles.concepts}>
            <div><dt>النسخة «أ» مثل ما تسلّمتها</dt><dd>سجّل إن التثبيت توقّف، وإن تشغيل التطبيق ما انجرّب. احتفظ برسالة الخطأ المنقّحة ومعرّف النسخة، ولا تستبدل النتيجة بنجاح «ب».</dd></div>
            <div><dt>النسخة «ب» بعد التغيير</dt><dd>اربط النتيجة بتعديل ملف الإصدارات وأمر التثبيت الذي نُفّذ فعلًا. فتح الصفحة لا يثبت حفظ الواجب. قبل التسليم، جرّب التثبيت من «ب» بمجلّد مستقل حسب الدليل ودوّن النتيجة.</dd></div>
          </dl>
          <p>ما تحتاج تحذف ملف الإصدارات، أو تغيّر النسخة المسلّمة بصمت عشان يمرّ التثبيت. هاي بيانات تعليمية وليست نتيجة فحص مشروعك.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب تسجيل نتيجة التثبيت قبل التعديل وبعده</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-generated-output">
          <h3 id="clean-start-generated-output">الحزم نزلت. ليش ملفّ مولَّد لسه ناقص؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> من مجلّد جديد، زميلك ثبّت الحزم بنجاح. عند بدء التطبيق وقف التشغيل قبل فتح الصفحة: النسخة بحاجة لملف واجهة للبيانات يُولَّد من تعريفات المشروع، والدليل ما ذكر خطوة التوليد. عند المؤلف الملف موجود من تجربة سابقة، مش من تثبيت الزميل.</p>
          <p>سجّل أربع نتائج منفصلة: التثبيت نجح، التوليد لم يُنفّذ، محاولة بدء التطبيق فشلت، وحفظ الواجب لم يُنفّذ. لا تصف التثبيت كفشل، ولا تعتبر نجاحه دليلًا إن كل ملفات التشغيل اتجهّزت.</p>
          <p>حدّد مع الفريق خطوة التوليد المعتمدة ومكانها ومخرجها المتوقّع. في بيئة اختبار معزولة، أضفها للدليل وجرّب من مجلّد جديد بدون نسخ الملف من جهاز المؤلف. تأكّد إن الخطوة هي اللي أنشأت الملف المطلوب، ثم افحص بدء التطبيق وحفظ واجب اصطناعي كخطوتين منفصلتين. ما شغّلنا التوليد أو الإعادة في المثال.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الملف المولَّد</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-build-runtime-deps">
          <h3 id="clean-start-build-runtime-deps" tabIndex={-1} className={styles.jumpTarget}>البناء نجح بكل الحزم. هل حزمة التشغيل فيها اللي تحتاجه؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> فريق الواجبات يستخدم مرحلة بناء فيها أدوات التطوير وأدوات التشغيل، ثم يسلّم حزمة تشغيل أصغر ما بتحتفظ بالأدوات اللي تلزم للبناء فقط. البناء نجح. في بيئة اختبار جديدة للحزمة المسلّمة، بدء الخادم وقف برسالة إن مكتبة معالجة العناوين المطلوبة وقت التشغيل مش موجودة. الصفحة ما فتحت.</p>
          <dl className={styles.concepts}>
            <div><dt>مرحلة البناء</dt><dd>سجّل نجاح البناء بالحزم اللي كانت متاحة في تلك المرحلة.</dd></div>
            <div><dt>مرحلة التشغيل</dt><dd>سجّل نجاح تجهيز حزمة التشغيل منفصلًا عن محاولة بدء الخادم التي فشلت. حذف أدوات البناء من الحزمة مش خطأ بحد ذاته؛ المطلوب وجود المكتبات اللي يحتاجها الخادم فعليًا.</dd></div>
            <div><dt>رحلة الواجب</dt><dd>فتح الصفحة والحفظ لم يُنفّذا؛ ما نسجّل فشل حفظ قبل ما تبدأ الرحلة. لا تضف كل حزم التطوير إلى حزمة التشغيل عشان تخفي العائق.</dd></div>
          </dl>
          <p>راجع مع الفريق تصنيف المكتبة وطريقة تجهيز النسخة المطلوبة للنشر. حدّد الاعتماد اللازم وقت التشغيل ومصدره من دليل المشروع، واعمل حزمة اختبار جديدة طبقًا للطريقة المعتمدة. جرّب بدء الحزمة بنفسها، وبعدها احفظ واقرأ واجبًا اصطناعيًا. الإعادة المقترحة لم تُنفّذ؛ ما بنفترض إن تصنيفًا خاطئًا هو سبب المشكلة الوحيد.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق اعتماديات البناء والتشغيل</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-parent-dependency">
          <h3 id="clean-start-parent-dependency" tabIndex={-1} className={styles.jumpTarget}>المجلّد جديد. هل التطبيق قرأ حزمة من مجلّد خارجه؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> مشروع Node CommonJS تدريبي مستقل (مش جزءًا من workspace معتمد) يستعمل المكتبة الاصطناعية <bdi dir="ltr"><code>demo-label</code></bdi> من ملف <bdi dir="ltr"><code>server.cjs</code></bdi>. نسخة المشروع لا تصرّح بها ضمن الاعتماديات المباشرة. زميلك فكّ المشروع داخل مجلّد تدريب فيه هذه الحزمة مثبتة مسبقًا في المجلّد الأب.</p>
          <dl className={styles.concepts}>
            <div><dt>التشغيل الأول</dt><dd>الصفحة فتحت. فحص <bdi dir="ltr"><code>require.resolve("demo-label")</code></bdi> من سياق الملف الذي يستدعي المكتبة أعاد مسارًا داخل <bdi dir="ltr"><code>node_modules</code></bdi> في المجلّد الأب، مش داخل نسخة المشروع. CommonJS يبحث في مسارات الحزم المرتبطة بالملف المستدعي صعودًا؛ مجلّد عمل الطرفية وحده مش دليل على مكان القراءة.</dd></div>
            <div><dt>التشغيل المستقل</dt><dd>في نسخة اختبار جديدة خارج هذا المجلّد، بنفس إصدار الأداة وتعليمات التثبيت، لم تتوفر المكتبة ووقف بدء الخادم برسالة <bdi dir="ltr"><code>MODULE_NOT_FOUND</code></bdi>. سجّل نجاح التشغيل الأول باعتماد خارج النسخة وفشل بدء الخادم في الثاني. حفظ الواجب من النسخة المستقلة لم يُنفّذ. مجرد اسم الحزمة في رسالة الخطأ لا يكفي لإثبات مصدرها أو سبب غيابها؛ راجع الملف المستدعي وقائمة الاعتماديات.</dd></div>
            <div><dt>كيف تراجع القابلية للتسليم؟</dt><dd>إذا المكتبة لازمة مباشرة، راجع مع الفريق التصريح بها وتثبيت نسختها وفق سياسة المشروع وملف إصداراته. إذا كان المشروع فعلًا جزءًا من workspace، اختبر إصدار الـ workspace وطريقة تجهيزه الموثّقة بدل افتراض أن كل حزمة فرعية مستقلة. اقرأ نتيجة حلّ المسار من نفس سياق الاستدعاء وتحقق من أن المصدر ضمن البيئة المعتمدة. أعد التثبيت والتشغيل في مجلّد اختبار منفصل بلا اعتماديات موروثة، ثم افحص رحلة الحفظ والقراءة.</dd></div>
          </dl>
          <p>سجّل المسارات بشكل منقّح، ولا تنسخ مجلّد حزم من جهاز زميل أو تحذف حزم المجلّد الأب. هذا مثال يوضّح دليل المصدر لمكتبة CommonJS؛ لا يعمم على كل أدوات الاستيراد أو bundlers. لم نثبّت حزمة خارجية أو نشغّل مشروعًا فعليًا أو نختبر الحفظ والإعادة في هذه الحالة المكتوبة.</p>
          <div className={styles.evidenceSheetActions}>
            <a href="#clean-start-runtime-version" className={styles.secondary}>راجع إثبات إصدار أداة التشغيل الفعلي</a>
            <a href="#clean-start-blank" className={styles.secondary}>وثّق مصدر الاعتماد المستعمل في القالب الفارغ</a>
          </div>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-optional-export">
          <h3 id="clean-start-optional-export">التثبيت خلص بتخطّي اعتماد. هل تصدير PDF جاهز؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> دليل تطبيق الواجبات يسمح بتشغيل القائمة بدون محرّك PDF، لكنه يطلب المحرّك لتصدير التقرير. على جهاز الاختبار، انتهى التثبيت برسالة واضحة إن خطوة تجهيز المحرّك اتخطّت. القائمة فتحت وظهر واجب اصطناعي. ما انضغط زر تصدير التقرير.</p>
          <p>سجّل «تشغيل القائمة نجح؛ تجهيز محرّك PDF لم يُنفّذ؛ التصدير لم يُفحص». لا تقول إن التصدير نجح أو فشل من مجرد فتح القائمة أو قراءة رسالة التثبيت. إذا التصدير شرط للتسليم، هالدليل ما بيكفي لاعتماده.</p>
          <p>في نسخة اختبار معزولة، جرّب مسار التصدير المطلوب حسب الدليل: افحص الرسالة لما يفقد الاعتماد إذا كان هذا وضعًا مدعومًا، وافحص إنشاء ملف وفتحه بعد تجهيز المحرّك المعتمد. سجّل كل نتيجة لحالها. ما شغّلنا تثبيتًا أو تصديرًا في المثال.</p>
        </section>
        <ReturnToCleanStartCase id="clean-start-fresh-install" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-runtime-version" className={styles.jumpTarget}>الإصدار المطلوب مثبّت. هل هو اللي استخدمته نافذة التشغيل؟</summary>
        <p><strong>مثال افتراضي:</strong> دليل هذا المشروع يطلب <bdi dir="ltr"><code>Node 22</code></bdi>. زميلك عنده ٢٢ مثبّت، وظهر في نافذة طرفية ثانية. بس في النافذة اللي استخدمها لخطوات المشروع، فحص الإصدار رجّع <bdi dir="ltr"><code>v20.0.0</code></bdi>، وخطوة التثبيت توقفت قبل فتح التطبيق.</p>
        <dl className={styles.concepts}>
          <div><dt>شو تراجع أولًا؟</dt><dd>من نفس نافذة الطرفية ومجلد التشغيل، اقرأ نتيجة <bdi dir="ltr"><code>node --version</code></bdi> وقارنها بشرط المشروع. وجود ٢٢ على الجهاز مش دليل إن الأمر اختاره في هالنافذة. هذا فحص قراءة، مش أمر لتغيير الإصدار.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>الإصدار المطلوب ٢٢، والفعلي في نافذة المحاولة ٢٠. التثبيت لم يكتمل في المثال؛ فتح التطبيق وحفظ الواجب «لم يُنفّذا». اختلاف الإصدار دليل على عدم مطابقة الشرط، مش إثبات إنه السبب الوحيد للتوقّف.</dd></div>
          <div><dt>كيف تعيد التجربة؟</dt><dd>اتّبع طريقة الفريق المعتمدة لاختيار الإصدار لهالمشروع، وأعد قراءة النسخة من النافذة نفسها قبل التثبيت. بعدها سجّل نتيجة التثبيت وجرّب الحفظ كخطوة منفصلة. ما تحتاج تغيّر إصدار مشاريع ثانية أو تنشر مسارات خاصة من جهازك.</dd></div>
        </dl>
        <p>الأرقام لتوضيح الحالة، مش توصية بإصدار لكل المشاريع. إعادة التشغيل لم تُنفّذ هنا.</p>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق إصدار التشغيل الفعلي</a>
        <ReturnToCleanStartCase id="clean-start-runtime-version" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-missing-fixture" className={styles.jumpTarget}>ملف بيانات التجربة عندك، بس زميلك ما لقاه. وين المشكلة؟</summary>
        <p><strong>مثال افتراضي:</strong> تطبيق الواجبات فتح عندك لأن دليل التشغيل استخدم ملفًا محليًا اسمه <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">fixtures/demo-assignments.json</code></bdi>. زميلك أخذ النسخة المحدّدة من المستودع واتّبع الدليل، لكن خطوة تجهيز الواجبات توقفت لأن الملف مش موجود في النسخة المسلّمة.</p>
        <dl className={styles.concepts}>
          <div><dt>افحص النسخة، مش مجلدك</dt><dd>افتح شجرة الملفات لمعرّف التغيير المسلّم تحديدًا وابحث عن المسار. ظهوره بجهازك أو بآخر نسخة من الفرع ما بيثبت إنه كان موجودًا في النسخة اللي أخذها زميلك.</dd></div>
          <div><dt>وثّق مصدرًا يقدر زميلك يستخدمه</dt><dd>إذا الملف مطلوب، وفّر بيانات اصطناعية مصرح بمشاركتها ضمن نسخة مسلّمة جديدة أو اكتب خطوة توليدها من مدخلات اصطناعية موجودة. لا ترفع ملفًا محليًا كاملًا إذا فيه بيانات حقيقية أو أسرار.</dd></div>
          <div><dt>افصل التجهيز عن تشغيل الميزة</dt><dd>سجّل «تجهيز بيانات التجربة تعذّر» و«رحلة الحفظ لم تُنفّذ». بعد تعديل الدليل أو النسخة، أعد التجهيز من مجلد نظيف بدون نسخ ملف من جهازك، ثم جرّب الحفظ بشكل منفصل. الإعادة المقترحة لم تُنفّذ هنا.</dd></div>
        </dl>
        <h3 id="clean-start-fixture-content" tabIndex={-1} className={styles.jumpTarget}>إذا الملف اتولّد، افحص محتواه قبل الميزة</h3>
        <p>لو الحالة تحتاج واجبًا نشطًا وآخر مؤرشفًا، وجود صفّين مش كفاية. اقرأ حالة كل واجب في بيئة الاختبار؛ لو الاثنين نشطين، سجّل «بيانات البداية ما طابقت» و«فحص سلوك الأرشفة لم يُنفّذ». صحّح توليد البيانات الاصطناعية قبل ما تبدأ الفحص، من غير تعديل سجلات حقيقية.</p>
        <p><strong>الملف صحيح بس شو حمّل التطبيق؟</strong> ممكن الملف فيه واجب نشط وآخر مؤرشف، بينما التطبيق عم يقرأ قائمة تجريبية قديمة فيها واجبان نشطان. سجّل «الملف طابق» و«بيانات البداية وقت التشغيل ما طابقت» بشكل منفصل. راجع المصدر اللي استخدمه التطبيق في بيئة الاختبار، وما تفترض إن التوليد أو الأرشفة فيها مشكلة من هالملاحظة لحالها.</p>
        <div className={styles.actions}>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق مصدر بيانات التجربة</a>
          <a href="#clean-start-effective-config" className={`${styles.secondary} mt-2`}>شوف كيف تتحقّق من إعداد التشغيل الفعلي</a>
        </div>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-fixture-import">
          <h4 id="clean-start-fixture-import">ملف البيانات انقرأ. هل استُورد كل سجل؟</h4>
          <p><strong>مثال افتراضي منفصل:</strong> ملف <bdi dir="ltr">JSON</bdi> صالح وفيه واجبان اصطناعيان. قاعدة التجهيز بتطلب حالة «نشط» أو «مؤرشف». سجلّ الاستيراد قبل <bdi dir="ltr"><code>FIX-A</code></bdi> بحالة «نشط»، وتخطّى <bdi dir="ltr"><code>FIX-B</code></bdi> لأن حالته فارغة. قراءة بيئة الاختبار أكّدت وجود الأول فقط.</p>
          <p>سجّل «الملف انقرأ؛ استُورد سجل من اثنين؛ حالة الأرشفة لم تُختبر لأن سجل البداية المطلوب غائب». رسالة اكتمال الاستيراد ما بتعني إن البيانات المطلوبة كلها جاهزة. لا تعبّي الحالة من التخمين أو تعدّل سجلًا حقيقيًا عشان يمرّ الفحص.</p>
          <p>في مشروعك قارن المعرّفات المقبولة والمتخطّاة بالمطلوب، وأصلح القيم الاصطناعية حسب قاعدة التجهيز. أعد التجربة في بيئة اختبار منفصلة، واقرأ سجل البداية المطلوب قبل فحص الأرشفة. إعادة الاستيراد لم تُنفّذ في المثال.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق السجلات المتخطّاة</a>
        </section>
        <ReturnToCleanStartCase id="clean-start-missing-fixture" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-path-case" className={styles.jumpTarget}>الملف موجود في النسخة. ليش مسار التجهيز ما لاقاه؟</summary>
        <p><strong>مثال افتراضي:</strong> الفريق يستخدم نفس معرّف النسخة. خطوة تجهيز الواجبات طلبت <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">fixtures/tasks.json</code></bdi>، بينما شجرة الملفات في النسخة المسلّمة فيها <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">fixtures/Tasks.json</code></bdi>. عند زميلك ظهر خطأ «الملف غير موجود» للمسار المطلوب.</p>
        <dl className={styles.concepts}>
          <div><dt>سجّل الفرق اللي شفته</dt><dd>الملف مش غايب عن النسخة، بس المساران مش مكتوبين بنفس الطريقة. قارن المسار الحرفي في الرسالة بمسار الملف في نفس النسخة، بما فيه الأحرف الكبيرة والصغيرة. سجّل كمان من أي مجلّد نُفّذت الخطوة.</dd></div>
          <div><dt>اختبر التصحيح بدل ما تفترض السبب</dt><dd>خلّي الدليل ومرجع التشغيل يطابقوا المسار المُسلّم. أعد نفس خطوة التجهيز من نسخة نظيفة في بيئة الاختبار اللي ظهر فيها العائق، بدون نسخ ملف من جهازك. نجاح جهاز المطوّر لحاله ما بيثبت ليش اختلفت النتيجة.</dd></div>
          <div><dt>افصل نتيجة التجهيز عن حفظ الواجب</dt><dd>في هذا المثال التجهيز تعذّر، ورحلة الحفظ لم تُنفّذ. بعد نجاح التجهيز، سجّل الحفظ والقراءة كفحص منفصل. إعادة الفحص المقترحة لم تُنفّذ هنا.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-space-in-path">
          <h3 id="clean-start-space-in-path">وإذا المجلّد موجود واسمه فيه مسافة؟</h3>
          <p><strong>مثال منفصل في Bash:</strong> نسخة التدريب داخل مجلّد اسمه <bdi dir="ltr"><code>Demo Workshop</code></bdi>. من المجلّد الأب، السطر الأول بيقسّم المسار لكلمتين وبيوقف عند الانتقال. السطر الثاني بيخلّي المسار كله وسيطًا واحدًا.</p>
          <dl className={styles.concepts}>
            <div><dt>السطر اللي توقّف</dt><dd><bdi dir="ltr"><code className="[overflow-wrap:anywhere]">cd ./Demo Workshop/web</code></bdi> ← <bdi dir="ltr"><code>too many arguments</code></bdi>.</dd></div>
            <div><dt>السطر المصحّح</dt><dd><bdi dir="ltr"><code className="[overflow-wrap:anywhere]">cd "./Demo Workshop/web"</code></bdi>. بعده استخدم <bdi dir="ltr"><code>pwd</code></bdi> لتتأكّد من المجلّد قبل تشغيل أي خطوة ثانية.</dd></div>
          </dl>
          <p>إذا الانتقال فشل، وقف عند هالخطوة بدل ما تشغّل الأوامر التالية بمجلّد غلط. نجاح الانتقال ما بيثبت تشغيل التطبيق أو حفظ الواجب؛ هالخطوتين لم تُنفّذا في هذا المثال. عند توثيق الدليل استخدم مسارًا نسبيًا غير حسّاس.</p>
        </section>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق المسار المستخدم</a>
        <ReturnToCleanStartCase id="clean-start-path-case" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-script-mode" className={styles.jumpTarget}>ملف التجهيز موجود، ليش ما اشتغل عند زميلك؟</summary>
        <p><strong>مثال افتراضي على Linux:</strong> دليل مشروع الواجبات يشغّل الملف مباشرةً بالأمر <bdi dir="ltr"><code>./scripts/setup-demo</code></bdi>. زميلك استخدم نفس نسخة الكود، والملف موجود بالمسار، لكن الخطوة وقفت عند <bdi dir="ltr"><code>Permission denied</code></bdi> قبل ما تبدأ تجهيز البيانات. عند المطوّر الملف قابل للتنفيذ في نسخة العمل المحلية.</p>
        <dl className={styles.concepts}>
          <div><dt>افحص شو تسلّم الزميل</dt><dd>من نسخة اختبار نظيفة، <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">git ls-files --stage -- scripts/setup-demo</code></bdi> يعرض طريقة تسجيل الملف في Git بدون تشغيله. في المثال ظهر <bdi dir="ltr"><code>100644</code></bdi> (ملف عادي بلا علامة تنفيذ)، بدل <bdi dir="ltr"><code>100755</code></bdi> (ملف عادي معلَّم للتنفيذ). الرسالة لحالها ما بتثبت السبب؛ قارن العلامة وصلاحية الملف الفعلية في النسخة المستلَمة.</dd></div>
          <div><dt>طابِق الإصلاح مع الدليل</dt><dd>إذا التشغيل المباشر مقصود، صحّح علامة التنفيذ لنفس الملف في النسخة اللي رح تسلّمها وجرّب الأمر من جديد. إذا المشروع مصمَّم يستدعي مفسّرًا صراحةً، اختبر الأمر الموثّق مع المفسّر المطلوب. ما تعطي صلاحيات لكل المجلّد، ولا تسجّل إن الدليل اشتغل إذا نجح عندك بأمر غير المكتوب.</dd></div>
          <div><dt>سجّل نقطة الوقوف</dt><dd>«الملف موجود؛ تعذّر تشغيل خطوة التجهيز في النسخة المستلَمة». تشغيل الميزة وحفظ واجب تجريبي لم يُنفّذا. بعد تصحيح التجهيز، افحص رحلة الحفظ منفصلة في قاعدة اختبار معزولة. هذا مثال قراءة دليل، مش تشغيلًا حقيقيًا.</dd></div>
        </dl>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق عائق تشغيل الملف</a>
        <ReturnToCleanStartCase id="clean-start-script-mode" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-effective-config" className={styles.jumpTarget}>نفس النسخة ونفس الدليل، ليش القائمة مختلفة؟</summary>
        <p><strong>مثال افتراضي:</strong> مع نفس نسخة تطبيق الواجبات و٢٥ واجبًا اصطناعيًا، الدليل يتوقّع ٢٠ واجبًا في الصفحة الأولى. ظهرت ٢٠ عندك و١٠ عند زميلك. الدليل يذكر القيمة الافتراضية، مش بالضرورة القيمة اللي قرأها التطبيق عند التشغيل.</p>
        <dl className={styles.concepts}>
          <div><dt>افحص الإعداد الفعلي</dt><dd>في هذا المثال، سجّل التطبيق قيمة حجم الصفحة من إعداد محلي غير سرّي تجاوز القيمة الافتراضية. اكتب اسم الإعداد ومصدره والقيمة الآمنة في بيئة الاختبار فقط. لا تنسخ ملف الإعدادات كاملًا أو أي أسرار.</dd></div>
          <div><dt>أعد التجربة بعد تثبيت الشروط</dt><dd>ثبّت نسخة التطبيق وبيانات البداية والقيمة الفعلية، وأعد فتح الصفحة. دوّن عدد الواجبات اللي ظهر فعلًا. إذا ما عرفت أي إعداد استُخدم، سجّل «غير متحقق» بدل ما تنسب الفرق للكود أو تقول إن السبب تأكّد.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-build-setting">
          <h3 id="clean-start-build-setting">غيّرنا الإعداد وأعدنا التشغيل. ليش الواجهة ما تغيّرت؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> في نسخة الاختبار، واجهة الواجبات قرأت خيار إظهار تلميح الإعداد وقت البناء فقط. وقت تجميع الواجهة كانت قيمة <bdi dir="ltr"><code>SHOW_SETUP_HINT</code></bdi> هي <bdi dir="ltr"><code>false</code></bdi>. زميلك شغّل نفس ملفات البناء بقيمة <bdi dir="ltr"><code>true</code></bdi> في بيئة التشغيل. خدمة التطبيق اشتغلت، لكن التلميح ظل مخفيًا.</p>
          <p><strong>شو بتوثّق؟</strong> افصل قيمة البناء عن القيمة اللي وصلت لعملية التشغيل، واربطها بملفات البناء المعروضة. وجود القيمة الجديدة في سجل بدء الخدمة مش دليل إن الواجهة قرأتها. إذا ما عرفت متى تُقرأ القيمة أو أي ملفات اتعرضت، اكتب «غير متحقق» بدل افتراض إن إعادة التشغيل غيّرتها.</p>
          <p><strong>شو تفحص بعدها؟</strong> حسب تصميم المثال، ابنِ نسخة اختبار جديدة بالقيمة المطلوبة، وتحقّق من هوية ملفاتها ثم ظهور التلميح. وإذا المشروع يشترط تغيير الخيار بدون بناء، افحص إنه يُقرأ فعليًا وقت التشغيل بدل اعتماد إعداد مضمّن في الملفات. إعادة البناء والفحص لم تُنفّذا هون.</p>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-inherited-setting">
          <h3 id="clean-start-inherited-setting">مجلد جديد، بس الجلسة ورثت إعدادًا من جهازك</h3>
          <p><strong>مثال افتراضي:</strong> على جهاز المؤلف، التطبيق اشتغل من مجلد جديد وظهرت واجبات التجربة. جلسة الطرفية ورثت اسم مجموعة البيانات الاصطناعية من إعداد سابق على جهازه. عند الزميل، نفس الكود وقف عند خطوة التجهيز برسالة «اسم مجموعة بيانات الاختبار مطلوب». الدليل ما ذكر الإعداد؛ هذا مش فشل في حفظ الواجب، لأن الزميل ما وصل للحفظ.</p>
          <p>اكتب «اشتغل بإعداد موجود مسبقًا على جهاز المؤلف»، مش «اشتغل من الدليل وحده». أضف للدليل اسم الإعداد، وين ينحط، ومثالًا غير سرّي لبيانات الاختبار. لا تنسخ ملف إعداداتك أو قيم اتصال حقيقية.</p>
          <p>بعد التحديث، جرّب نفس نسخة الكود في بيئة اختبار معزولة ما بترث إعدادات الجلسة القديمة. جهّز المطلوب حسب الدليل فقط، وتحقّق من مجموعة البيانات المستخدمة قبل حفظ واجب اصطناعي وقراءة نفس السجل. إذا ما تأكدت شو ورث التشغيل، سجّل «مصدر الإعداد غير متحقق». إعادة الفحص لم تُنفّذ بالمثال.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق الإعداد الموروث</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-demo-data-source">
          <h3 id="clean-start-demo-data-source" tabIndex={-1} className={styles.jumpTarget}>القائمة فتحت عند الزميل. من وين إجت البيانات؟</h3>
          <p><strong>مثال افتراضي:</strong> ببيئة المطوّر القائمة بتقرأ من خدمة الاختبار. عند الزميل اشتغلت نفس النسخة، بس التطبيق اختار وضع العرض التجريبي لما إعداد خدمة الاختبار ما كان موجودًا. ظهر نفس عنوان الواجب في الوضعين، فشكل القائمة ما كشف الفرق.</p>
          <p>إذا ظهر في سجل التشغيل المنقّح إن المصدر هو البيانات التمثيلية، اكتب «فتح العرض التجريبي؛ الربط بخدمة الاختبار لم يُفحص». وإذا ما عرفت المصدر الفعلي، اكتبه «غير متحقق» بدل استنتاجه من العنوان أو من إعداد كان المفروض يُستخدم.</p>
          <p>إذا كان المطلوب فحص الربط، جهّز خدمة اختبار معزولة حسب الدليل، وتحقّق من مصدر القراءة الفعلي بسجل آمن أو نتيجة مرتبطة بمعرّف اصطناعي. افصل نتيجة العرض التجريبي عن القراءة من الخدمة، ولا تستخدم إعدادات الإنتاج أو تشارك بيانات اتصال سرّية. إعادة الفحص لم تُنفّذ في المثال.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب توثيق مصدر البيانات</a>
        </section>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-calendar-zone">
          <h3 id="clean-start-calendar-zone" tabIndex={-1} className={styles.jumpTarget}>نفس الواجب ظهر تحت يومين مختلفين. هل تغيّر موعده؟</h3>
          <p><strong>مثال افتراضي:</strong> بعد تشغيل نفس نسخة التدريب على جهازين، قرأ الفريق نفس معرّف الواجب ونفس وقت التسليم من بيانات الاختبار: <bdi dir="ltr"><code>2027-01-05T23:30:00Z</code></bdi>. الجهاز الأول عرض <bdi dir="ltr"><code>2027-01-05 23:30 (UTC)</code></bdi>، والثاني عرض <bdi dir="ltr"><code>2027-01-06 01:30 (UTC+02:00)</code></bdi>. اللحظة نفسها؛ اليوم المعروض تغيّر بعد منتصف الليل.</p>
          <p>إذا الدليل متفق على تقويم المنطقة الزمنية للمقرر، افحص إعداد العرض الفعلي: القائمتان لازم تعرضا نفس يوم المقرر. إذا الاتفاق هو العرض حسب منطقة الجهاز، اختلاف اليوم متوقّع لهالمدخل. بدون قاعدة مكتوبة، سجّل الاختلاف واسأل أي تقويم مطلوب بدل تعديل الموعد المخزّن أو اعتبار الاختبار ناجحًا تلقائيًا.</p>
          <p>في فحص مستقل، ثبّت معرّف الواجب والموعد، وسجّل المنطقة الفعلية لكل تشغيل واليوم المتوقع والظاهر. قراءة الموعد بمعرّفه تثبت نتيجة القراءة في المثال، مش قاعدة تجميع الواجهة. ما شغّلنا تطبيقًا حقيقيًا أو غيّرنا منطقة أي جهاز هون.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} no-print`}>افتح قالب توثيق يوم العرض</a>
        </section>
        <p><strong>وإذا السجل موجود بس مش ظاهر؟</strong> لو فحصت واجبًا اصطناعيًا بمعرّفه ولقيته في بيانات الاختبار، بس ما ظهر بالقائمة، سجّل «السجل موجود» و«العرض ما طابق المتوقع» بشكل منفصل، إذا كان لازم يظهر ضمن الفلتر المتفق عليه. افحص الصفحة والفلتر اللي شغّالين قبل ما تقول إن الحفظ فشل أو تعيد إضافة الواجب. إذا الفلتر مش معروف، سجّل إن سبب الفرق لسه مش متحقق.</p>
        <dl className={styles.concepts}>
          <div><dt>التحميل نجح وما في مطابقات</dt><dd>لو فلتر «المؤرشف» ما طابق أي سجل، اعرض «ما في واجبات مؤرشفة». ما تعمّم إن القائمة كلها فاضية.</dd></div>
          <div><dt>التحميل تعذّر</dt><dd>لو ما وصلتك نتيجة، اعرض «تعذّر تحميل القائمة» وخيار إعادة المحاولة. سجّل «عدد النتائج غير معروف»، مش صفر.</dd></div>
          <div><dt>التحديث تعذّر والقائمة القديمة لسه ظاهرة</dt><dd>إذا نفس الفلتر لسه شغّال، ممكن تخلّي آخر نتائج ناجحة واضحة بعنوان «نتائج من آخر تحميل ناجح» وتبيّن إن التحديث تعذّر. سجّل «المعروض سابقًا: ٣» و«العدد الآن: غير معروف». إذا الفلتر تغيّر، لا تعرض النتائج القديمة كأنها نتيجة الفلتر الجديد.</dd></div>
        </dl>
        <div className={styles.workshopHelp}>
          <h3 id="clean-start-filter-practice" tabIndex={-1} className={styles.jumpTarget}>دورك: شو تظهر بعد تعذّر التحميل؟</h3>
          <p>كانت قائمة «النشط» تعرض ٣ واجبات. اخترت «المؤرشف» وتعذّر التحميل. اكتب رسالة للمستخدم: هل بتقول «ما في واجبات مؤرشفة» أو «٣ واجبات مؤرشفة»؟</p>
          <details>
            <summary>قارن جوابك برسالة مقترحة</summary>
            <p>«تعذّر تحميل الواجبات المؤرشفة. أعد المحاولة». عدد المؤرشف غير معروف. الثلاثة من فلتر «النشط»، وما بنحسبهم ضمن الفلتر الجديد.</p>
          </details>
          <p><strong>طبّقها على مشروعك:</strong> في بيئة اختبار، خلّي أول تحميل لفلتر محدّد يتعذّر، وبعدين أعد المحاولة بنفس الفلتر. سجّل الرسالة الأولى، وبشكل منفصل شو ظهر فعلًا بعد الإعادة. إذا الإعادة ما انعملت، اكتب «لم تُنفّذ» بدل ما تتوقّع نتيجتها.</p>
          <ProductionReference referenceKey="qa-worksheet" href="/learn/production/15#qa-evidence-worksheet" className={`${styles.secondary} mt-2`}>افتح قالب توثيق المحاولة وإعادتها</ProductionReference>
          <ReturnToCleanStartCase id="clean-start-filter-practice" />
        </div>
        <p>هاي طريقة لتصميم الفحص، مش تجربة منفّذة.</p>
        <ReturnToCleanStartCase id="clean-start-effective-config" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-reset-scope" className={styles.jumpTarget}>زميلك شغّل المشروع. هل يقدر يجهّزه للتجربة التالية؟</summary>
        <p><strong>مثال افتراضي:</strong> زميلك شغّل تطبيق الواجبات من الدليل وأضاف «واجب تجربة التسليم». بس دليل إعادة التهيئة ما بيحدّد إذا قاعدة الاختبار خاصة فيه أو مشتركة مع الفريق.</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>قدر يشغّل التطبيق ويضيف واجبًا من الدليل. هذا ما بيثبت إنه يقدر يعيد بيانات البداية بأمان أو إن عنده إذن يعدّل بيانات فريقه.</dd></div>
          <div><dt>شو يعمل قبل أي تغيير؟</dt><dd>إذا القاعدة مشتركة أو نوعها غير مؤكّد، ما يعيد تهيئتها. خليه يتفق مع مسؤول البيئة على نسخة اختبار معزولة وبيانات اصطناعية قبل تجربة أي إعادة تهيئة. ما في داعي يطلب صلاحية أوسع عشان يكمل خطوة القراءة أو العرض.</dd></div>
          <div><dt>شو يسجّل في التسليم؟</dt><dd>افصل «التشغيل والحفظ نجحا في المثال» عن «إعادة التهيئة لم تُجرّب». لما يُسمح بالتجربة المعزولة، حدّد بيانات البداية المتوقّعة واقرأ النتيجة بعد الإجراء وقارنها. اكتب مين مسؤول عن الخطوة بدل افتراض إن أي زميل يقدر يعملها.</dd></div>
        </dl>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق حدود إعادة التهيئة</a>
        <ReturnToCleanStartCase id="clean-start-reset-scope" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-repeat-setup" className={styles.jumpTarget}>خطوة التجهيز قالت «تم» مرتين. هل تكرارها آمن؟</summary>
        <p><strong>مثال افتراضي:</strong> دليل تطبيق الواجبات يسمح بإعادة تجهيز مثالَي التدريب بنفس قاعدة الاختبار المعزولة، بشرط ما يتكرّروا وما يتغيّر واجب أضافه المجرب. في التشغيل الأول ظهرت نسخة واحدة لكل مثال. أضاف المجرب واجبًا منفصلًا بمعرّف معروف، ثم أعاد التجهيز بدون تفريغ القاعدة.</p>
        <dl className={styles.concepts}>
          <div><dt>المتوقّع بعد الإعادة</dt><dd>٣ سجلات: نسخة واحدة لكل مثال، وواجب المجرب بنفس المعرّف والعنوان.</dd></div>
          <div><dt>ما لوحظ في المثال</dt><dd>الخطوة رجّعت «تم»، والقراءة أظهرت ٥ سجلات: نسختين لكل مثال وواجب المجرب بدون تغيير. شرط عدم التكرار فشل، وشرط الحفاظ على واجب المجرب نجح. نجاح الأمر أو بقاء واجب المجرب ما بكفوا لوحدهم.</dd></div>
          <div><dt>شو تختبر في مشروعك؟</dt><dd>إذا الدليل بيسمح بالإعادة، جرّب التشغيلين على نفس قاعدة اختبار معزولة ومصرّح بها وبيانات اصطناعية. قارن عدد النسخ لكل مثال ومحتوى السجل اللي ما لازم يتغيّر. تفريغ القاعدة بين التشغيلين بيفحص التجهيز من الصفر مرتين، مش أثر الإعادة على الموجود. إذا الخطوة للاستخدام مرة واحدة، وضّح ذلك بدل افتراض إنها قابلة للإعادة. ما نفّذنا هالفحص على مشروعك.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-interrupted-setup">
          <h3 id="clean-start-interrupted-setup">التجهيز الأول وقف بالنص. هل الإعادة العادية بتكفي؟</h3>
          <p><strong>مثال افتراضي منفصل:</strong> تجهيز معزول كان لازم يضيف مثالين اصطناعيين. توقف بعد المثال الأول، وقراءة مستقلة أظهرت الأول فقط. في تجربة منفصلة نجحت إعادة التجهيز بعد تشغيل أول مكتمل. هالنجاح ما بيثبت إن نفس الخطوة بتتعافى بعد تشغيل ناقص.</p>
          <p>سجّل ما تأكّد بعد الانقطاع وراجع مسار الاستكمال اللي سامح فيه دليل المشروع. لو مسموح تستكمل من الحالة الجزئية، تحقّق بعد الاستكمال إن كل مثال موجود مرة واحدة وإن البيانات الاصطناعية اللي ما إلها علاقة بالتجهيز ما تغيّرت. إذا الدليل ما حدّد استكمالًا مصرحًا، وثّق العائق بدل ما تمسح القاعدة أو تعيد الأمر عالعمياني. الاستكمال المقترح لم يُنفّذ في المثال.</p>
        </section>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق إعادة التجهيز</a>
        <ReturnToCleanStartCase id="clean-start-repeat-setup" />
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-restart-value" className={styles.jumpTarget}>بقي نفس عدد الواجبات. هل بقي آخر تعديل؟</summary>
        <p><strong>مثال افتراضي:</strong> في بيئة اختبار معزولة، غيّر الطالب عنوان واجب تجريبي من «قراءة الفصل» إلى «قراءة الفصل الثاني». قرأ العنوان الجديد من خدمة الحفظ قبل إعادة تشغيل التطبيق. بعد إعادة التشغيل ظهر نفس المعرّف ونفس عدد الواجبات، لكن عنوان نفس السجل رجع إلى «قراءة الفصل».</p>
        <dl className={styles.concepts}>
          <div><dt>شو ثبت؟</dt><dd>السجل بقي موجود، لكن شرط بقاء آخر تعديل فشل في المثال. تطابق العدد أو المعرّف وحده ما بيثبت إن قيمة الحقل بقيت.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>سجّل المعرّف التجريبي، والقيمة المؤكدة قبل إعادة التشغيل، والقيمة المقروءة بعده، وأي خدمة أُعيد تشغيلها. إذا فحصت الشاشة فقط، ما تنسب المشكلة للتخزين قبل قراءة مستقلة من الخدمة.</dd></div>
          <div><dt>شو لسه مجهول؟</dt><dd>سبب رجوع القيمة غير مؤكد. راجع مصدر القراءة وإجراءات بدء التشغيل في بيئة الاختبار قبل تسمية السبب. لا تمسح بيانات أو تعِد التهيئة لمجرد إن العنوان رجع.</dd></div>
        </dl>
        <section className={styles.traceTakeaways} aria-labelledby="clean-start-restart-vs-replacement">
          <h3 id="clean-start-restart-vs-replacement">أعدنا تشغيل نفس الحاوية. هل جرّبنا استبدالها؟</h3>
          <p><strong>مثال افتراضي مستقل:</strong> في بيئة تدريب معزولة، حفظنا واجبًا اصطناعيًا بمعرّف <bdi dir="ltr"><code>HW-51</code></bdi> وقرأنا عنوانه «قراءة الفصل الثاني». أوقفنا حاوية التطبيق التجريبية <bdi dir="ltr"><code>WEB-A</code></bdi> وشغّلنا الحاوية نفسها. القراءة من خدمة الاختبار رجّعت نفس المعرّف ونفس العنوان.</p>
          <p>سجّل «الحفظ بقي بعد إعادة تشغيل نفس الحاوية». ما بنقدر نكتب «الحفظ بقي بعد الاستبدال»؛ ما جهّزنا حاوية بديلة وما تحقّقنا إنها استخدمت التخزين المقصود. كمان ما بنقدر نقول إن البيانات رح تضيع إذا استبدلناها. الحالتان مش نفس الفحص.</p>
          <p>إذا الاستبدال جزء من طريقة التسليم، وثّق إعداد التخزين المعتمد للتجربة، وجرّب بحاوية بديلة في بيئة اختبار معزولة ومصرّح بها فقط. تأكّد من هوية الحاوية ومصدر قراءة السجل، واقرأ المعرّف والقيمة نفسها بدل الاكتفاء بفتح الصفحة. لا تحذف أي تخزين للتحقق. فحص الاستبدال لم يُنفّذ في المثال.</p>
          <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={styles.secondary}>افتح قالب فصل إعادة التشغيل عن الاستبدال</a>
        </section>
        <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.secondary} mt-2`}>افتح قالب توثيق بقاء التعديل</a>
        <ReturnToCleanStartCase id="clean-start-restart-value" />
      </details>
      <details className={styles.workshopHelp}>
        <summary id={CLEAN_START_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب دليل التشغيل</summary>
        <p>انسخ الحقول إلى <code dir="ltr">local-deployment.md</code> واملأها من تجربتك الفعلية.</p>
        <details className={styles.releaseAnswer}>
          <summary>القالب طويل؟ ابدأ بتقرير محاولة واحدة</summary>
          <section className={styles.traceTakeaways} aria-labelledby={CLEAN_START_FIRST_REPORT_ID}>
            <h3 id={CLEAN_START_FIRST_REPORT_ID} tabIndex={-1} className={styles.jumpTarget}>أول تقرير: التثبيت اكتمل والتشغيل توقّف</h3>
            <p>خلّينا نرتّب مثال إعداد الاتصال من بداية المحاضرة. هاي نتيجة افتراضية للتوضيح، مش تشغيلًا نفّذناه. في مشروعك استبدلها بالملاحظات الفعلية، وأضف الحقول المشروطة اللي بتحتاجها.</p>
            <dl className="mt-2 space-y-2 text-sm leading-7">
              <div><dt className="font-bold">النسخة والدليل والمنفّذ</dt><dd>نسخة تدريبية «أ»، زميل يبدأ أول مرة من مجلد مستقل وبتعليمات النسخة نفسها. عند التطبيق سجّل معرّف النسخة الفعلي ومرجع الدليل والبيئة وإصدارات الأدوات؛ لا تكتب «زميل جرّبها» إذا جرّبتها أنت.</dd></div>
              <div><dt className="font-bold">التثبيت</dt><dd>في المثال، خطوة تثبيت الاعتماديات اكتملت بحسب سجلها. هل كانت الحزم من تنزيل جديد أو ذاكرة مؤقتة؟ غير متحقّق منه؛ مجلد جديد لحاله ما بيثبت مصدر الحزم.</dd></div>
              <div><dt className="font-bold">أول عائق</dt><dd>عند بدء التطبيق ظهر إن إعداد الاتصال بقاعدة الاختبار ناقص، وما وصل الزميل لفتح الصفحة. سجّل الخطوة ورسالة الخطأ المنقَّحة واسم الإعداد فقط، بدون كلمة مرور أو ملف إعدادات كامل.</dd></div>
              <div><dt className="font-bold">شو بقي لم يُفحص؟</dt><dd>فتح الصفحة، تهيئة قاعدة اختبار جديدة، إضافة واجب اصطناعي وقراءة قيمته، وبقاؤه بعد إعادة تشغيل الخدمة. كلها لم تُنفّذ في مثالنا، فلا تحسبها فاشلة أو ناجحة لأن بدء التطبيق توقف.</dd></div>
              <div><dt className="font-bold">الخطوة التالية والدليل</dt><dd>وضّح في دليل النسخة أين يضبط الزميل الاتصال بقاعدة اختبار مستقلة ومصرّح بها. أعد المحاولة من الدليل وحده وسجّل مرجعها منفصلًا. الإعادة لم تُنفّذ في المثال.</dd></div>
              <div><dt className="font-bold">حدود التقرير</dt><dd>لو المشروع لا يستخدم حاويات، سجّل فحص هوية حاوية «لا ينطبق». أما إذا كان الحفظ بالخادم مطلوبًا، فبقاؤه بعد إعادة التشغيل «لم يُفحص». لا تخفِ فحصًا مطلوبًا بعبارة لا ينطبق.</dd></div>
            </dl>
            <p className="mt-2">احتفظ بتقرير المحاولة الأولى حتى لو نجحت الإعادة. لا تمسح قاعدة موجودة أو تستخدم بيانات حقيقية لتجاوز العائق. تقرير البداية مش شهادة جاهزية للنشر.</p>
            <a href={`#${CLEAN_START_BLANK_ID}`} className={styles.secondary}>ابدأ تقرير مشروعك في القالب الفارغ</a>
            <a href="#clean-start-title" className={styles.secondary}>ارجع لخطوات تجربة التشغيل</a>
          </section>
        </details>
        <section className={styles.traceTakeaways} aria-labelledby={CLEAN_START_BLANK_ID}>
          <h3 id={CLEAN_START_BLANK_ID} tabIndex={-1} className={styles.jumpTarget}>نص قالب دليل التشغيل الفارغ</h3>
          <MarkdownTemplateCopy practiceHref="#lab-title" id="clean-start-template" template={PRODUCTION_WORKSHEET_TEXT[17]} filename="local-deployment.md" />
          <a href={`#${CLEAN_START_FIRST_REPORT_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لمثال تقرير أول محاولة</a>
        </section>
        <nav className={`${styles.traceTakeaways} no-print mt-3`} aria-label="أمثلة فحص حزمة التسليم">
          <p>إذا بتسلّم حزمة، افصل فحص تشغيل النسخة المسلّمة عن فحص الملفات المسموح بمشاركتها.</p>
          <div className={styles.actions}>
            <a href="#clean-start-delivered-archive" className={styles.secondary}>راجع تجربة تشغيل الحزمة المسلّمة</a>
            <a href="#clean-start-extra-archive-file" className={styles.secondary}>راجع مثال الملف الزائد داخل الحزمة</a>
          </div>
        </nav>
        <a href="#clean-start-fresh-install" className={`${styles.secondary} mt-3`}>راجع مثال التشغيل بدون تثبيت جديد</a>
        {' '}<a href="#clean-start-build-runtime-deps" className={`${styles.secondary} no-print mt-3`}>راجع مثال اعتماديات حزمة التشغيل</a>
        {' '}<a href="#clean-start-partial-build" className={`${styles.secondary} no-print mt-3`}>راجع مثال البناء الجزئي وملفات النسخة القديمة</a>
        {' '}<a href="#clean-start-assisted" className={`${styles.secondary} mt-3`}>راجع مثال التشغيل بمساعدة</a>
        {' '}<a href="#clean-start-fixture-content" className={`${styles.secondary} mt-3`}>راجع مثال مطابقة بيانات البداية</a>
        {' '}<a href="#clean-start-effective-config" className={`${styles.secondary} mt-3`}>راجع مثال الإعداد الفعلي وقت التشغيل</a>
        {' '}<a href="#clean-start-calendar-zone" className={`${styles.secondary} no-print mt-3`}>راجع مثال اختلاف يوم العرض</a>
      </details>
    </ProductionReadingScope>
  );
}
