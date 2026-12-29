import Link from 'next/link';
import { ArrowLeft, ClipboardCheck, Lightbulb, Target } from 'lucide-react';
import { BEGINNER_PROMPTS } from '@/src/data/projectPrompts';
import { productionLessonPath } from '@/src/data/productionTrack';
import { INTEGRATION_WORKSHEET_ID, productionWorksheetPath, QA_BLOCKED_SETUP_EXAMPLE_ID, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { coursePageMetadata } from '@/src/app/metadata';
import { ReaderOnlineDestinations, ReaderOnlineDestinationLink } from '@/src/components/ReaderOnlineDestinations';
import { ProjectPromptWorkshop } from '../ProjectPromptWorkshop';
import styles from '../production.module.css';

export const metadata = coursePageMetadata(
  'ابدأ مشروعك من الصفر',
  'ورشة البداية: سبعة برومبتات موجّهة للمبتدئين، من اختيار فكرة إلى تشغيل أول ميزة واختبارها وتوثيقها.',
  'ورشة البداية: من الفكرة إلى أول ميزة شغّالة',
);

const starterExamples = [
  ['starter-first-task', 'كيف أختار أول مهمة؟'],
  ['starter-first-scope', 'شو أأجّل من أول نسخة؟'],
  ['starter-persistence-proof', 'وين انحفظ الواجب؟'],
  ['starter-duplicate-save', 'ليش الواجب ظهر مرتين؟'],
  ['starter-same-title-wrong-deadline', 'شو لو الموعد تغيّر؟'],
  ['starter-test-account-blocker', 'شو لو حساب الاختبار مش متاح؟'],
] as const;

const starterExampleShortcut = (id: (typeof starterExamples)[number][0]) => `${id}-shortcut`;

function StarterExampleReturn({ id }: { id: (typeof starterExamples)[number][0] }) {
  return <a href={`#${starterExampleShortcut(id)}`} className={`${styles.secondary} no-print mt-2`}>ارجع لنفس المثال في اختصارات الورشة</a>;
}

export default function ProjectStarterPage() {
  return (
    <div className={`${styles.shell} ${styles.starterPage}`}>
      <nav aria-label="مسار التنقل" className={styles.breadcrumb}>
        <Link href="/learn/production">مسار الإنتاج</Link><span aria-hidden="true">/</span><span aria-current="page">البداية من الصفر</span>
      </nav>
      <header className={styles.lessonHero}>
        <p className={styles.eyebrow}>سلاح العصر · دليل المبتدئ</p>
        <h1>من فكرة بكلماتك إلى أول ميزة شغّالة</h1>
        <p className={styles.lead}>ما تحتاج تختار لغة أو إطار عمل من البداية. امشِ بالخطوات بالترتيب: اختر مشكلة، صغّر الحل، شغّل نسخة على جهازك، وابنِ وجرّب ميزة واحدة. بعد كل خطوة استخدم علامة التحقق قبل ما تكمل.</p>
        <div className={styles.actions}><a href="#project-prompts" className={styles.primary}>افتح ورشة المشروع <ArrowLeft size={16} aria-hidden="true" /></a></div>
      </header>
      <section className={styles.starterExample} aria-labelledby="starter-example-title">
        <p className={styles.eyebrow}>مثال محلول قبل التطبيق</p>
        <h2 id="starter-example-title">كيف تحوّل فكرة عامة لأول ميزة؟</h2>
        <p>خلّينا نأخذ فكرة «منصّة لمساعدة الطلاب» ونضيّقها لشيء تقدر تبنيه وتجرّبه.</p>
        <ol className={styles.starterCards}>
          <li>
            <Lightbulb size={20} aria-hidden="true" />
            <h3>١. حدّد المشكلة</h3>
            <p>طالب الجامعة يتابع مواعيد واجباته من أكثر من مكان، وأحيانًا ينسى موعد التسليم.</p>
          </li>
          <li>
            <Target size={20} aria-hidden="true" />
            <h3>٢. اختَر ميزة واحدة</h3>
            <p>خليه يضيف واجبًا باسمه وموعده ويشوفه بالقائمة. أجّل تسجيل الدخول والإشعارات.</p>
          </li>
          <li>
            <ClipboardCheck size={20} aria-hidden="true" />
            <h3>٣. حدّد كيف تتأكّد</h3>
            <p><strong>حفظ صحيح:</strong> على نسخة تجربة، أضف «واجب البرمجة» بموعد الخميس. حدّث الصفحة وتأكد إن نفس الواجب ظاهر مرة واحدة وبالموعد نفسه.</p>
            <p><strong>إدخال ناقص:</strong> جرّب الإضافة بدون اسم. لازم تظهر رسالة واضحة وتضلّ القائمة مثل ما كانت، حتى بعد تحديث الصفحة.</p>
          </li>
        </ol>
        <p>هاي نتائج متوقّعة، مش نتائج اختبار مشروعك. سجّل شو شفت فعلًا؛ وإذا جرّبت ظهور الواجب بس قبل التحديث، اكتب إن بقاءه بعد التحديث ما تفحّص.</p>
        <nav aria-labelledby="starter-example-index">
          <h3 id="starter-example-index" tabIndex={-1} className={styles.jumpTarget}>اختَر مثال حسب سؤالك</h3>
          <p>الرابط بيوصلك للسؤال. افتحه لتقرأ المثال.</p>
          <ul className={styles.actions}>
            {starterExamples.map(([id, label]) => <li key={id}>
              <a id={starterExampleShortcut(id)} href={`#${id}`} className={`${styles.secondary} ${styles.jumpTarget}`}>{label}</a>
            </li>)}
          </ul>
        </nav>
        <details className={styles.releaseAnswer}>
          <summary id="starter-first-task" className={styles.jumpTarget}>شو أول مهمة قبل ما تطلب من الوكيل يبني الميزة؟</summary>
          <p><strong>مثال افتراضي:</strong> اتفقنا على نموذج فيه اسم وموعد، بس لسه ما قررنا وين ينحفظ الواجب. اطلب من الوكيل يراجع ملفات النموذج أولًا ويقترح مهمة وحدة: منع الإرسال إذا الاسم فارغ وعرض رسالة واضحة بجانب الحقل.</p>
          <p>اكتب حدودها: الفحص على نموذج تجريبي، بدون إضافة تخزين أو تسجيل دخول. المتوقّع عند ضغط «حفظ» والاسم فاضي: تظهر الرسالة، وما ينادى إجراء الحفظ. إذا نفّذت هاي المهمة، افحصها لحالها؛ نجاحها ما بيثبت إن الواجب الصحيح بينحفظ. حفظ الواجب يظلّ «لم يُفحص» لحد ما يتحدّد التخزين وتجرّبه.</p>
          <p><strong>كيف تسجّل النتيجة؟</strong> لو ظهر تنبيه المتصفح فقط، وشرط القبول يطلب رسالة بجانب الحقل، سجّل: «المتصفح منع الإرسال، لكن رسالة الحقل المطلوبة ما ظهرت». ولو شفت الرسالة المطلوبة من غير ما تفحص استدعاء إجراء الحفظ، سجّل «الرسالة طابقت المتوقع؛ إجراء الحفظ لم يُفحص». لا تغيّر الشرط عشان تعتبر النتيجة نجاحًا.</p>
          <details className={styles.releaseAnswer}>
            <summary>طيب إذا شرط المهمة نفسه لسه مفتوح؟</summary>
            <p><strong>مثال افتراضي:</strong> اتفقنا إن اسم الواجب إلزامي، لكن ما حسمنا إذا الموعد إلزامي. افحص الاسم الفارغ وحده إذا ممكن تفصله عن قرار الموعد. لا تطلب من الوكيل يرفض الموعد الفارغ أو يعبّيه بتخمين.</p>
            <p>سجّل في الخطة سؤالًا محددًا: «هل ينفع حفظ واجب بدون موعد؟» واكتب مين بحسمه. إذا المهمة ما بتنفع بدون القرار، خلي مخرجك الأول توثيق السؤال، مش تغيير الكود. لما ينحسم، اكتب المتوقع للموعد الفارغ وجرّبه؛ الحالة قبل القرار «غير محسومة»، مش فحصًا ناجحًا أو فاشلًا.</p>
            <a href="/templates#starter-decisions-log" className={styles.secondary}>افتح مسودة سجل قرار الموعد</a>
          </details>
          <div className={styles.actions}>
            <a href="#step-build" className={styles.secondary}>افتح خطوة بناء الميزة وحدّد أول مهمة</a>
            <a href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} className={styles.secondary}>سجّل دليل أول مهمة في قالب الاختبار</a>
          </div>
          <StarterExampleReturn id="starter-first-task" />
        </details>
        <details className={styles.releaseAnswer}>
          <summary id="starter-first-scope" className={styles.jumpTarget}>ليش نأجّل الإشعارات والمزامنة؟</summary>
          <p>المشكلة إن مواعيد الواجبات موزّعة. أول ميزة بتجمعها بقائمة واحدة، مش لازم تحلّ كل أسباب النسيان من أول نسخة.</p>
          <dl className={styles.concepts}>
            <div><dt>إذا الهدف قائمة على متصفح واحد</dt><dd>خلّي النسخة تضيف واجبًا وتعرض موعده بعد التحديث. أجّل التذكير والمزامنة، ولا توعد الطالب إنه رح يلاقي القائمة على جهاز ثاني.</dd></div>
            <div><dt>إذا الوصول من جهازين شرط من البداية</dt><dd>ما بنأجّل المزامنة ونعتبر الشرط متحققًا. ضيّق الميزة: أضف واجبًا على جهاز تجربة، وتحقّق إنه ظهر بنفس الموعد على الجهاز الثاني. أجّل الإشعارات إذا مش شرط.</dd></div>
          </dl>
          <p>قبل البرمجة، اكتب شو داخل النسخة وشو مؤجّل، وحوّل الشرط المهم لتجربة واضحة. هاي خيارات افتراضية، مش نتائج اختبار.</p>
          <a href="#step-scope" className={`${styles.secondary} mt-2`}>طبّق قرار النطاق على مشروعك</a>
          <StarterExampleReturn id="starter-first-scope" />
        </details>
        <details className={styles.releaseAnswer}>
          <summary id="starter-persistence-proof" className={styles.jumpTarget}>الواجب بقي بعد تحديث الصفحة. وين انحفظ؟</summary>
          <p>قبل ما تختار التقنية، اكتب وين المطلوب يظل الواجب متاح. الحفظ في نفس المتصفح خيار كافٍ لنسخة أولى إذا هيك حدّدت النطاق.</p>
          <dl className={styles.concepts}>
            <div><dt>إذا المطلوب في نفس المتصفح</dt><dd>جرّب تحديث الصفحة بنفس ملف المتصفح. إذا ظل الواجب ظاهرًا، سجّل هالنتيجة ضمن حدودها. ما توعد الطالب إنه رح يشوفه من جهاز أو متصفح ثاني.</dd></div>
            <div><dt>إذا المطلوب حفظ عند الخادم</dt><dd>تحديث الصفحة بنفس المتصفح مش كفاية. في بيئة اختبار، افتح ملف متصفح جديد ما فيه بيانات التطبيق، وبنفس الحساب التجريبي إذا في تسجيل دخول. تحقّق من نفس الواجب بمعرّفه، مش بالعنوان لحاله.</dd></div>
          </dl>
          <p>حتى القراءة من متصفح جديد ما بتحدّد لحالها نوع التخزين عند الخادم. إذا معيارك يطلب إثبات كتابة في قاعدة البيانات، افحص السجل نفسه بمصدر التخزين في بيئة اختبار معزولة.</p>
          <a href={`${productionLessonPath(17)}#clean-start-browser-storage`} className={`${styles.secondary} mt-2`}>شوف مثال الفرق بين حفظ المتصفح والخادم</a>
          <StarterExampleReturn id="starter-persistence-proof" />
        </details>
        <details className={styles.releaseAnswer}>
          <summary id="starter-duplicate-save" className={styles.jumpTarget}>ضغطت «حفظ» مرة وطلع الواجب مرتين. شو أطلب من الوكيل؟</summary>
          <p><strong>مثال افتراضي:</strong> بدأت بقائمة اختبار فارغة، وأضفت «واجب البرمجة» بموعد الخميس بضغطة واحدة. ظهر عنوان الواجب مرتين قبل تحديث الصفحة. ما فحصت لسه إذا التكرار من العرض أو التخزين.</p>
          <dl className={styles.concepts}>
            <div><dt>اكتب الفرق اللي شفته</dt><dd>المتوقّع: صف واحد بنفس العنوان والموعد. المرصود في المثال: صفّان بعد ضغطة واحدة. لا تكتب «انحفظ مرتين» من غير دليل على التخزين.</dd></div>
            <div><dt>اطلب تغييرًا صغيرًا بعد الفحص</dt><dd>«راجع مسار ضغطة الحفظ على بيانات الاختبار. فرّق بين إرسال عمليتَي حفظ وعرض النتيجة مرتين. بيّن شو تحقّقت منه واقترح تعديلًا واحدًا على السبب اللي قدرت تثبته. لا تغيّر شروط القبول حتى يمرّ الفحص».</dd></div>
            <div><dt>أعد نفس الحالة</dt><dd>ابدأ من قائمة اصطناعية فارغة مرة ثانية. استخدم نفس العنوان والموعد واضغط مرة. افحص عدد الصفوف قبل التحديث وبعده، وسجّل نتيجة كل خطوة مع نسخة الكود. احتفظ بالملاحظة الأولى؛ الإعادة لم تُنفّذ في المثال.</dd></div>
          </dl>
          <p>ما تحتاج تغيّر مشروعك كله حتى تشرح المشكلة. اكتب دليلًا واحدًا يقدر شخص ثاني يعيده، وما تمسح سجلات حقيقية حتى تجهّز التجربة.</p>
          <a href="#step-verify" className={`${styles.secondary} mt-2`}>انتقل لخطوة جرّب وأصلح خطأ واحدًا</a>
          <StarterExampleReturn id="starter-duplicate-save" />
        </details>
        <details className={styles.releaseAnswer}>
          <summary id="starter-same-title-wrong-deadline" className={styles.jumpTarget}>الواجب بقي بعد التحديث، بس الموعد تغيّر. هل الميزة جاهزة؟</summary>
          <p><strong>مثال افتراضي:</strong> أضفت «واجب البرمجة» بموعد الخميس. بعد تحديث الصفحة ظهر الواجب مرة واحدة وبنفس العنوان، لكن الموعد المعروض صار الجمعة.</p>
          <dl className={styles.concepts}>
            <div><dt>شو نجح وشو ما طابق؟</dt><dd>الظهور مرة واحدة والعنوان طابقوا المتوقّع. الموعد ما طابقه، فالحالة ككل ما حقّقت شروط القبول. ما بنعرف من الشاشة لحالها إذا الموعد تغيّر في التخزين أو بطريقة عرضه.</dd></div>
            <div><dt>شو تعمل قبل الخطوة الجاية؟</dt><dd>سجّل «الخميس متوقّع، الجمعة ظهر بعد التحديث» مع نسخة الكود. اطلب من الوكيل يفحص الموعد بتجربة معزولة ويقترح تغييرًا محدودًا. أعد نفس الحالة بدون تغيير المتوقّع، وافحص الاسم والموعد وعدد الصفوف معًا.</dd></div>
          </dl>
          <p>الإعادة ما انعملت في المثال. لا تسجّل الميزة ناجحة قبل ما تشوف النتيجة المطلوبة.</p>
          <div className={styles.actions}>
            <a href="#step-verify" className={styles.secondary}>طبّق إعادة الاختبار على ميزتك</a>
            <a href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} className={styles.secondary}>افتح قالب توثيق فرق الموعد</a>
          </div>
          <StarterExampleReturn id="starter-same-title-wrong-deadline" />
        </details>
        <details className={styles.releaseAnswer}>
          <summary id="starter-test-account-blocker" className={styles.jumpTarget}>وصلت لشاشة الدخول بس ما معي حساب اختبار. هل فشل الحفظ؟</summary>
          <p><strong>مثال افتراضي:</strong> النسخة المحلية من تطبيق الواجبات فتحت شاشة الدخول. تجربة الحفظ بدها حساب طالب مخصّص للاختبار، والحساب ما كان متاح. النموذج ما انفتح وزر الحفظ ما انضغط.</p>
          <dl className={styles.concepts}>
            <div><dt>شو سجّلنا؟</dt><dd>«شاشة الدخول فتحت» هي الملاحظة الفعلية في المثال. «حفظ الواجب: لم يُنفّذ» لأن تجهيز الحساب تعذّر. ما نكتب نجح ولا فشل للحفظ.</dd></div>
            <div><dt>شو الخطوة الجاية؟</dt><dd>جهّز حساب طالب اصطناعي بالطريقة المصرّح بها في بيئة اختبار. أعِد نفس الحالة وسجّل شو ظهر بعد الحفظ. لا تستخدم بيانات شخص حقيقي ولا تطفّي تسجيل الدخول بس عشان تكمّل الاختبار.</dd></div>
            <div><dt>شو ممكن توثّق هلق؟</dt><dd>دوّن النسخة وآخر خطوة والعائق، واترك تحقق الحفظ مفتوحًا. إذا جرّبت فحصًا مختلفًا بدل الحفظ، سجّل نتيجته لحاله. المثال مش نتيجة تشغيل لمشروعك.</dd></div>
          </dl>
          <div className={styles.actions}>
            <a href={`${productionLessonPath(15)}#${QA_BLOCKED_SETUP_EXAMPLE_ID}`} className={styles.secondary}>شوف كيف توثّق عائق التجهيز</a>
            <a href="#workshop-verification-note-title" className={`${styles.secondary} no-print`}>ارجع لدليل «آخر خطوة أنجزتها»</a>
          </div>
          <StarterExampleReturn id="starter-test-account-blocker" />
        </details>
        <div className={styles.actions}>
          <a href={productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID)} className={styles.secondary}>افتح قالب توثيق نتائج الاختبار</a>
          <a href="#starter-example-index" className={styles.secondary}>ارجع لاختصارات أمثلة الورشة</a>
        </div>
        <p className={`${styles.starterTakeaway} mt-4`}><strong>دورك:</strong> اكتب في خانة الفكرة مين المستخدم وشو المشكلة اللي بتواجهه. اختيار التقنية بيجي بعد ما تحدّد شو بدك تبني.</p>
        <div className={styles.actions}>
          <a href="#workshop-project-idea" className={styles.primary}>ابدأ بكتابة فكرتك <ArrowLeft size={16} aria-hidden="true" /></a>
          <a href="/start#start-no-idea" className={styles.secondary}>لسه ما عندك فكرة؟ شوف كيف تختار مشكلة صغيرة</a>
        </div>
      </section>
      <ProjectPromptWorkshop prompts={BEGINNER_PROMPTS} guided />
      <footer className={styles.lessonNav}>
        <p>جرّبت أول ميزة ووثّقت تشغيلها؟ الآن طبّق مراجعة الكود والاختبار والنشر على نفس مشروعك.</p>
        <p id="starter-next-worksheet-guide">إذا بدك تبدأ بتوثيق كيف وصلت النتيجة من الواجهة، افتح قالب مراجعة الربط الفارغ. القالب ما بياخد ملاحظاتك من الورشة، وبيفتح بتبويب جديد حتى تضل مسودتك هون.</p>
        <p id="starter-next-lecture-guide">إذا نص الورشة لسه مش محفوظ، الانتقال من هالتبويب ممكن يضيّعه. نزّل ملخّص الجلسة أولًا أو افتح المحاضرة بتبويب جديد وخلي الورشة مفتوحة؛ المحاضرة الجديدة ما بتستورد ملاحظاتك تلقائيًا.</p>
        <ReaderOnlineDestinations offlineMessage="الاتصال غير متاح حاليًا؛ فتح المحاضرة والقالب بحاجة للاتصال. لسه بإمكانك ترجع لدليل الملخّص وتنزّل نص الجلسة بدون إنترنت.">
          <div className={styles.actions}>
            <a href="#workshop-export-guide" className={styles.secondary}>ارجع لدليل ملخّص الورشة قبل الانتقال</a>
            <ReaderOnlineDestinationLink className={styles.primary} href={productionLessonPath(14)} describedBy="starter-next-lecture-guide">تابع إلى المحاضرة ١٤ <ArrowLeft size={16} aria-hidden="true" /></ReaderOnlineDestinationLink>
            <ReaderOnlineDestinationLink href={productionLessonPath(14)} className={`${styles.secondary} no-print`} newTab describedBy="starter-next-lecture-guide">افتح المحاضرة ١٤ (تبويب جديد)</ReaderOnlineDestinationLink>
            <ReaderOnlineDestinationLink href={productionWorksheetPath(14, INTEGRATION_WORKSHEET_ID)} className={`${styles.secondary} no-print`} newTab describedBy="starter-next-worksheet-guide">افتح قالب مراجعة الربط (تبويب جديد)</ReaderOnlineDestinationLink>
          </div>
        </ReaderOnlineDestinations>
      </footer>
    </div>
  );
}
