import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { CLEAN_START_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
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
  ['clean-start-readiness', 'جاهزية الحفظ'],
  ['clean-start-fresh-install', 'تثبيت الاعتماديات'],
  ['clean-start-effective-config', 'الإعداد الفعلي'],
  ['clean-start-reset-scope', 'حدود إعادة التهيئة'],
] as const;

export function CleanStartExample() {
  return (
    <section className={styles.workedTrace} aria-labelledby="clean-start-title">
      <OpenDetailsFragment prefix="clean-start-" />
      <p className={styles.eyebrow}>تمرين تسليم · مثال افتراضي</p>
      <h2 id="clean-start-title">هل يشتغل المشروع على جهاز زميلك؟</h2>
      <p>لو تطبيق الواجبات اشتغل عندك بس ما اشتغل عند زميلك، خلّيه يحكي لك عند أي خطوة وقف. هاي طريقة لتوثّق التجربة بدون افتراض إنه عنده نفس إعداداتك.</p>
      <ol className={styles.starterCards}>
        {handoffSteps.map(step => <li key={step.title}><h3>{step.title}</h3><p>{step.text}</p></li>)}
      </ol>
      <div className={styles.traceTakeaways}>
        <p><strong>مثال على عائق:</strong> زميلك وقف لأن تعليمات التشغيل ما ذكرت إعداد الاتصال بقاعدة الاختبار. وضّح اسم الإعداد ومكانه وإيش يعبّي محليًا، بدون رفع كلمة مرور. بعدها يعيد التجربة من نسخة نظيفة.</p>
        <p><strong>إذا ما جرّبه زميل:</strong> اكتب إنك جرّبته في بيئة نظيفة بنفسك. لا تسجّل تجربة على جهاز آخر إذا ما صارت.</p>
      </div>
      <nav className={styles.lessonContents} aria-labelledby="clean-start-cases">
        <h3 id="clean-start-cases" tabIndex={-1} className={styles.jumpTarget}>أمثلة أدلة التشغيل</h3>
        <ul>
          {caseLinks.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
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
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-empty-database" className={styles.jumpTarget}>هل نسخة كود جديدة تعني إن قاعدة البيانات جديدة؟</summary>
        <p><strong>مثال افتراضي من تطبيق الواجبات:</strong> زميلك نزّل نفس النسخة بمجلد جديد، بس التطبيق اتصل بقاعدة اختبار كانت جداولها جاهزة من تجربة سابقة.</p>
        <dl className={styles.concepts}>
          <div><dt>المجلد جديد، القاعدة موجودة</dt><dd>ظهور واجب تجريبي يبيّن إن التطبيق اشتغل مع القاعدة الموجودة. إنشاء الجداول من الصفر ما انجرّب.</dd></div>
          <div><dt>المجلد والقاعدة كلاهما جديد</dt><dd>في بيئة اختبار معزولة وفارغة، اتّبع توثيق التهيئة من غير نسخ قاعدة قديمة. بعدها أضف واجبًا تجريبيًا وتحقّق إنه ظهر. سجّل نتيجة إنشاء الجداول ونتيجة الحفظ كل وحدة لحالها.</dd></div>
        </dl>
        <p><strong>الحدّ الآمن:</strong> لا تمسح قاعدة موجودة عشان تعمل التجربة. جهّز قاعدة اختبار منفصلة، وإذا ما كانت متاحة سجّل «تهيئة القاعدة من الصفر: لم يُفحص». إذا مشروعك ما عنده قاعدة بيانات، سجّل «لا ينطبق» مع السبب.</p>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-image-digest" className={styles.jumpTarget}>نفس وسم الصورة، يعني شغّلنا نفس النسخة؟</summary>
        <p><strong>مثال افتراضي:</strong> أنت وزميلك شغّلتوا تطبيق الواجبات باسم <code dir="ltr">assignments:demo</code> على نفس المنصة. السجل بيبيّن إن الوسم كان بيشير للصورة أ عندك، وبعد التحديث صار يشير للصورة ب عند زميلك.</p>
        <dl className={styles.concepts}>
          <div><dt>الوسم اسم</dt><dd>إذا كان الوسم قابلًا للتغيير، ممكن يشير لصورة مختلفة بوقت ثاني. تطابق الاسم ما بثبت تطابق الصورة.</dd></div>
          <div><dt>البصمة دليل على الصورة</dt><dd>سجّل بصمة الصورة التي شغّلها كل طرف فعلًا (<bdi dir="ltr">digest</bdi> إن كانت من سجل الصور)، مش بصمة الوسم اليوم. لو المرجع يدعم أكثر من معمارية، قارن نفس المنصة وبصمة صورتها.</dd></div>
          <div><dt>حد الدليل</dt><dd>حتى لو تطابقت الصورة، الإعدادات والتخزين ممكن يختلفوا. افحص رحلة الحفظ ببيانات تجريبية في بيئة معزولة. إذا ما قدرت تحدد الصورة التي اشتغلت، اكتب «غير متحقق».</dd></div>
        </dl>
        <p><a className="underline" href="https://docs.docker.com/dhi/explore/security-concepts/digests/">مرجع Docker لوسوم الصور وبصماتها</a></p>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-assisted" className={styles.jumpTarget}>اشتغل بعد رسالة منك. هل التعليمات لحالها كفَت؟</summary>
        <p><strong>مثال افتراضي:</strong> زميلك نفّذ أمر التشغيل من المجلد الرئيسي مثل ما فهم من <code dir="ltr">README.md</code>، ووقف. بعد ما حكيتله برسالة إن الأمر لازم يشتغل من <code dir="ltr">web/</code>، فتح التطبيق وأضاف واجبًا تجريبيًا.</p>
        <dl className={styles.concepts}>
          <div><dt>شو نجح فعليًا؟</dt><dd>التطبيق اشتغل مع توجيه شفهي أو مكتوب خارج الدليل. هذا دليل على التشغيل بمساعدة، مش تشغيل بالاعتماد على الدليل وحده.</dd></div>
          <div><dt>شو تسجّل؟</dt><dd>اذكر أول خطوة وقف عندها ومجلد تنفيذ الأمر. أضف المجلد لتعليمات التشغيل وصِف النتيجة المتوقعة، بدون نسخ إعدادات شخصية من جهازك.</dd></div>
          <div><dt>متى تعتبره تحقق؟</dt><dd>أعد التجربة من مجلد نظيف بالاعتماد على التعليمات المحدّثة فقط، وسجّل النسخة والنتيجة. إذا الإعادة لسه ما صارت، اكتب «إعادة التشغيل من الدليل وحده: لم تُنفّذ».</dd></div>
        </dl>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-readiness" className={styles.jumpTarget}>الحاوية اشتغلت. هل صار حفظ الواجب جاهز؟</summary>
        <p><strong>مثال افتراضي:</strong> بعد تشغيل جديد لتطبيق الواجبات، فتحت الصفحة الرئيسية. محاولة الحفظ الأولى فشلت لأن اتصال قاعدة الاختبار ما كان جاهزًا. ظهور الصفحة ما اختبر الحفظ.</p>
        <dl className={styles.concepts}>
          <div><dt>بداية التشغيل</dt><dd>وجود عملية شغّالة أو فتح الصفحة يثبتوا هالخطوة فقط. ميّز «بدأ التشغيل» عن «رحلة الحفظ جاهزة».</dd></div>
          <div><dt>تحقّق من الرحلة</dt><dd>لما تتأكّد من جاهزية الاعتماديات في بيئة معزولة، احفظ واجبًا تجريبيًا واقرأ نفس السجل. سجّل الفشل الأول ونتيجة القراءة بعد الجاهزية، بدل الاكتفاء بحالة الحاوية.</dd></div>
          <div><dt>إذا المشكلة استمرّت</dt><dd>أعطِ رسالة واضحة وأبقِ المسودة. إذا انتهت مهلة الجاهزية، وقّف الانتظار وراجع السجل والإعداد دون نسخ أسرار. الانتظار وحده ما بيصلح عنوان قاعدة غلط، ولا تعِد إرسال الحفظ بصمت.</dd></div>
        </dl>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-fresh-install" className={styles.jumpTarget}>اشتغل بمجلد جديد، بس مع اعتماديات قديمة. شو ثبت؟</summary>
        <p><strong>مثال افتراضي:</strong> زميلك أخذ نسخة جديدة من كود تطبيق الواجبات، بس نسخ مجلد الحزم المثبّتة من نسخة قديمة. التطبيق فتح. ما شغّل خطوات تثبيت الحزم المكتوبة في دليل المشروع.</p>
        <dl className={styles.concepts}>
          <div><dt>شو انجرّب؟</dt><dd>تشغيل الكود الجديد مع الحزم الموجودة. هذا ما بيثبت إن شخصًا يبدأ بدونها بيقدر يثبّت كل المطلوب من الدليل.</dd></div>
          <div><dt>شو تجرب بعدين؟</dt><dd>في مجلد اختبار جديد، ومن غير نسخ الحزم من تشغيل سابق، اتّبع خطوات تثبيت الاعتماديات المذكورة بالدليل. سجّل إصدار بيئة التشغيل وأداة التثبيت، وهل استخدمت ملف تثبيت الإصدارات (ملف بيحدّد نسخ الحزم)، وأول خطوة فشلت إن وجدت. بعدها جرّب رحلة حفظ واجب تجريبي بشكل منفصل.</dd></div>
          <div><dt>حدّ الدليل</dt><dd>إذا نجح التثبيت من ذاكرة تنزيلات موجودة، سجّل إنك استخدمتها. هذا لا يثبت إن مصادر التنزيل كانت متاحة. ما في داعي تمسح ذاكرة جهازك أو ملفات مشروعك الأصلي.</dd></div>
        </dl>
      </details>
      <details className={styles.releaseAnswer}>
        <summary id="clean-start-effective-config" className={styles.jumpTarget}>نفس النسخة ونفس الدليل، ليش القائمة مختلفة؟</summary>
        <p><strong>مثال افتراضي:</strong> مع نفس نسخة تطبيق الواجبات و٢٥ واجبًا اصطناعيًا، الدليل يتوقّع ٢٠ واجبًا في الصفحة الأولى. ظهرت ٢٠ عندك و١٠ عند زميلك. الدليل يذكر القيمة الافتراضية، مش بالضرورة القيمة اللي قرأها التطبيق عند التشغيل.</p>
        <dl className={styles.concepts}>
          <div><dt>افحص الإعداد الفعلي</dt><dd>في هذا المثال، سجّل التطبيق قيمة حجم الصفحة من إعداد محلي غير سرّي تجاوز القيمة الافتراضية. اكتب اسم الإعداد ومصدره والقيمة الآمنة في بيئة الاختبار فقط. لا تنسخ ملف الإعدادات كاملًا أو أي أسرار.</dd></div>
          <div><dt>أعد التجربة بعد تثبيت الشروط</dt><dd>ثبّت نسخة التطبيق وبيانات البداية والقيمة الفعلية، وأعد فتح الصفحة. دوّن عدد الواجبات اللي ظهر فعلًا. إذا ما عرفت أي إعداد استُخدم، سجّل «غير متحقق» بدل ما تنسب الفرق للكود أو تقول إن السبب تأكّد.</dd></div>
        </dl>
        <p>هاي طريقة لتصميم الفحص، مش تجربة منفّذة.</p>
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
      </details>
      <details className={styles.workshopHelp}>
        <summary id={CLEAN_START_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب دليل التشغيل</summary>
        <p>انسخ الحقول إلى <code dir="ltr">local-deployment.md</code> واملأها من تجربتك الفعلية.</p>
        <MarkdownTemplateCopy practiceHref="#lab-title" id="clean-start-template" template={PRODUCTION_WORKSHEET_TEXT[17]} filename="local-deployment.md" />
        <a href="#clean-start-fresh-install" className={`${styles.secondary} mt-3`}>راجع مثال التشغيل بدون تثبيت جديد</a>
        {' '}<a href="#clean-start-effective-config" className={`${styles.secondary} mt-3`}>راجع مثال الإعداد الفعلي وقت التشغيل</a>
        {' '}<a href="#clean-start-cases" className={`${styles.secondary} mt-3`}>ارجع لفهرس أمثلة التشغيل</a>
      </details>
    </section>
  );
}
