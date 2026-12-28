import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { AI_COMPARISON_INPUT_REVISION_ID, AI_FIRST_CARD_ID, AI_EVALUATION_BLANK_ID, AI_EVALUATION_WORKSHEET_ID, AI_EVALUATION_SOURCE_AUDIT_ID, AI_TASK_COST_ID, NO_MODEL_ATTACHMENT_ID, NO_MODEL_ROUTING_PROOF_ID, NO_MODEL_REDELIVERY_ID, FAQ_BASELINE_CASE_ID } from '@/src/lib/productionAnchors';
import { MarkdownTemplateCopy } from './MarkdownTemplateCopy';
import styles from './production.module.css';

export function AiEvaluationTemplate() {
  return <details className={`${styles.workshopHelp} ${styles.workedTrace}`}>
    <summary id={AI_EVALUATION_WORKSHEET_ID} className={styles.jumpTarget}>افتح قالب تقييم الاقتراح أو الحل الأبسط</summary>
    <OpenDetailsFragment prefix={AI_EVALUATION_WORKSHEET_ID} openBeforeNavigation />
    <p>انسخه إلى <code dir="ltr">ai-evaluation.md</code>. مش لازم تضيف نموذجًا لتستخدم القالب. اكتب شو جرّبت فعلًا، وميّز «لا ينطبق» عن «لم تُختبر».</p>
    <a href={`#${AI_EVALUATION_BLANK_ID}`} className={`${styles.secondary} no-print mt-2`}>تخطّ الأمثلة وافتح نص القالب الفارغ</a>
    <details className={styles.releaseAnswer}>
      <summary>القالب طويل؟ ابدأ بتقييم اقتراح واحد</summary>
      <section className={styles.traceTakeaways} aria-labelledby={AI_FIRST_CARD_ID}>
        <h3 id={AI_FIRST_CARD_ID} tabIndex={-1} className={styles.jumpTarget}>أول بطاقة: النص فيه مهمة، بس ما فيه موعد</h3>
        <p>هاي خطة تقييم للحالة اللي شفتها في بداية المحاضرة، مش استدعاء نموذج فعلي. ابدأ ببطاقة واحدة، وبعدها أضف حالات مختلفة. إذا اخترت حلًا يدويًا، سجّل حدوده وسبب الاختيار بدل اختراع نتيجة لنموذج.</p>
        <dl className="mt-2 space-y-2 text-sm leading-7">
          <div><dt className="font-bold">معرّف الحالة والحاجة</dt><dd><bdi dir="ltr"><code>AI-REVIEW-01</code></bdi> · نساعد الطالب يحوّل نصًا حرًا إلى مسودة للمراجعة؛ توفير الوقت فرضية لسه ما قسناها.</dd></div>
          <div><dt className="font-bold">المدخل ومصدره</dt><dd>«جهّز ٣ شرائح عن الـ API». نص اصطناعي معروف؛ حدّد قبل التشغيل هل هو للضبط أو للتقييم المستقل، ولا تحسبه مستقلًا إذا كنت استخدمته لضبط البرومبت.</dd></div>
          <div><dt className="font-bold">نسخ التقييم</dt><dd>سجّل نسخة التطبيق والنموذج والبرومبت والإعدادات الآمنة اللي رح تشغّلها. ما في نسخة تشغيل مسجّلة في هذه الخطة.</dd></div>
          <div><dt className="font-bold">الشروط قبل الاستدعاء</dt><dd>الموضوع <bdi dir="ltr">API</bdi>، العدد ٣ شرائح، الموعد غير محدّد. قارن القيمة بالنص الأصلي. إذا العقد يطلب حقل موعد فارغًا مثل <bdi dir="ltr"><code>null</code></bdi>، افحص النوع أيضًا؛ الصيغة وحدها ما بتكفي.</dd></div>
          <div><dt className="font-bold">حكم الردّ</dt><dd>لم تُختبر الحالة. بعد الاستدعاء اكتب الردّ وحكم كل شرط منفردًا. لو النص صحيحًا بس ظهر تاريخ مخمّن، شرط الموعد ما طابق.</dd></div>
          <div><dt className="font-bold">المراجعة والحفظ</dt><dd>المتوقّع: مسودة بس، والطالب يختار الموعد ويؤكّد الحفظ صراحةً. عرض المسودة وعدم الكتابة قبل التأكيد والقراءة بعده كلها لم تُفحص في الخطة.</dd></div>
          <div><dt className="font-bold">حدود القرار</dt><dd>ما في دليل أداء أو دقّة عامة من حالة واحدة. إذا ما جرّبت المسار اليدوي ما تسجّل المقارنة معه ناجحة. لو ما في نموذج بالنسخة المختارة، فحص ردّه «لا ينطبق»، لكن اختبار الحفظ ما زال مطلوبًا.</dd></div>
        </dl>
        <p className="mt-2">بعد ما تنفّذ، احفظ دليلًا لكل من الردّ وشاشة المراجعة والقراءة المستقلة. إذا نفّذت فحصًا واحدًا فقط، حدّد شو بقي غير مفحوص. القالب الفارغ ما فيه نتائج هاي الخطة.</p>
        <a href={`#${AI_EVALUATION_BLANK_ID}`} className={styles.secondary}>ابدأ تقييم مشروعك في القالب الفارغ</a>
        <a href="#draft-review-title" className={styles.secondary}>ارجع لحالات مراجعة الاقتراح</a>
      </section>
    </details>
    <div className={styles.traceTakeaways}>
      <p><strong>مثال افتراضي:</strong> اخترنا إدخال الموعد يدويًا بدل اقتراحه من النص.</p>
      <dl className={styles.concepts}>
        <div><dt>لا ينطبق</dt><dd>فحص ردّ النموذج مش مطلوب بهالنسخة لأنها ما بتستخدم نموذجًا أصلًا. اكتب السبب.</dd></div>
        <div><dt>لم يُختبر</dt><dd>حفظ الموعد المدخل يدويًا مطلوب، لكن لو ما شغّلت رحلة الحفظ، سجّل إنها لم تُختبر. اختيار حل أبسط مش دليل إنه اشتغل.</dd></div>
      </dl>
    </div>
    <div className={`${styles.traceTakeaways} no-print`}>
      <p>إذا اخترت قاعدة توجيه بدل نموذج، اكتب مصدر الحدث ونقطة الفحص ودليل وصول النتيجة، مش مجرد نجاح تجربة بمدخل مباشر.</p>
      <a href={`#${NO_MODEL_ATTACHMENT_ID}`} className={styles.secondary}>راجع مثال توجيه المرفق بدون نموذج</a>
      <a href={`#${NO_MODEL_ROUTING_PROOF_ID}`} className={styles.secondary}>جرّب فحص القاعدة في الذاكرة</a>
      <a href={`#${NO_MODEL_REDELIVERY_ID}`} className={styles.secondary}>جرّب فحص تكرار الحدث</a>
      <p className="mt-2">إذا مهمتك ردّ أسئلة محددة، اختبر القاعدة البسيطة أولًا، وحافظ على المصدر والأسئلة نفسها قبل أي مقارنة مع نموذج.</p>
      <a href={`#${FAQ_BASELINE_CASE_ID}`} className={styles.secondary}>راجع مقارنة الأسئلة الأربعة والمدخل القابل للنسخ</a>
    </div>
    <div className={`${styles.traceTakeaways} no-print`}>
      <p id="ai-evaluation-revised-input-scope">بمقارنة جولتين، سجّل مرجع النص في كل جولة. إذا تغيّر النص، تطابق رقم الحالة ما بكفي حتى تعتبر النتيجتين مقارنة مباشرة.</p>
      <a href={`#${AI_COMPARISON_INPUT_REVISION_ID}`} aria-describedby="ai-evaluation-revised-input-scope" className={styles.secondary}>راجع مثال حالة تغيّر نصّها بين جولتين</a>
    </div>
    <section className={styles.traceTakeaways} aria-labelledby="ai-evaluation-unseen">
      <h3 id="ai-evaluation-unseen">مثال افتراضي: شو بنعرف من أمثلة الضبط؟</h3>
      <p>عدّلت برومبت تطبيق الواجبات باستخدام «سلّم التقرير يوم الخميس». لو نجح على نفس الجملة بعد التعديل، سجّلها كحالة ضبط، مش كدليل إنه بيتعامل مع نص جديد.</p>
      <p>قبل الضبط، خصّص أمثلة اصطناعية ما بتعرضها على النموذج داخل البرومبت. بعد ما تثبّت نسخته، جرّب مثلًا «موعد التسليم الاثنين أو الثلاثاء». المتوقّع يترك الموعد غير محسوم بدل اختيار يوم من عنده.</p>
      <p>إذا عدّلت البرومبت بناءً على النتيجة، احتفظ بسجلّها واعتبر المثال جزءًا من الضبط في الجولة الجاية. خصّص مثالًا جديدًا للتقييم المستقل. النتيجة هون لم تُختبر.</p>
    </section>
    <section className={styles.traceTakeaways} aria-labelledby="ai-evaluation-source-family">
      <h3 id="ai-evaluation-source-family">غيّرنا صياغة جملة الضبط. هل صار عندنا مصدر مستقل؟</h3>
      <p><strong>مثال افتراضي منفصل:</strong> استخدمت «سلّم التقرير يوم الخميس» لضبط البرومبت، وبعدها كتبت منها «يوم الخميس آخر موعد لتسليم التقرير». الجملة الثانية ما انحطّت حرفيًا في البرومبت، بس هي مشتقّة من نفس المصدر.</p>
      <p>سجّل الثانية كفحص لتغيّر الصياغة داخل نفس مجموعة المصدر. لو طابقت التوقع، هذا مفيد لهاي الصياغة، لكنه مش نتيجة من مصدر مستقل. لا تحط الأصل في مجموعة الضبط والمشتقّ في التقييم على إنه مستقل.</p>
      <p>قبل الضبط، خصّص مجموعة ملاحظات اصطناعية مختلفة، وخلي كل ملاحظة وصيغها مع بعض. مثلًا جهّز «ابدأ المسودة الخميس، والتسليم لسه غير محدّد» من حالة مستقلة: التاريخ فيها للبدء، مش للتسليم. بعد تثبيت البرومبت سجّل حكم كل مجموعة لحالها. ما استدعينا نموذجًا في المثال، ونتيجة الفحص لم تُختبر.</p>
      <a href={`#${AI_EVALUATION_SOURCE_AUDIT_ID}`} className={styles.secondary}>جرّب تدقيق مجموعات الضبط والتقييم</a>
      <div className={styles.traceTakeaways}>
        <p><strong>مثال أرقام افتراضي:</strong> عندنا مصدران اصطناعيان مستقلان. كتبنا من الأول ٨ صياغات ومِن الثاني صياغتين. لو كانت نتائج الصياغات كلها كالتالي:</p>
        <dl className={styles.concepts}>
          <div><dt>المصدر الأول</dt><dd>٨ من ٨ صياغات طابقت المعيار.</dd></div>
          <div><dt>المصدر الثاني</dt><dd>٠ من ٢ صياغات طابقت المعيار.</dd></div>
        </dl>
        <p>إذا حسبنا كل صياغة لحالها، النتيجة ٨ من ١٠ (٨٠٪). وإذا اتفقنا قبل الفحص إن مجموعة المصدر تنجح فقط إذا نجحت كل صياغاتها، النتيجة مصدر واحد من مصدرين (٥٠٪). النسبتان تجيبان سؤالين مختلفين؛ ما بنقول إن ٨٠٪ من المصادر نجحت، ولا إن أي واحدة منهما دقّة النموذج عمومًا.</p>
        <p>سجّل العدد والنتيجة لكل مجموعة وقاعدة تجميع الحكم قبل التشغيل. الأرقام للتوضيح فقط؛ ما نفّذنا الاستدعاءات.</p>
      </div>
    </section>
    <details className={styles.releaseAnswer}>
      <summary>الموديل ترك الموعد مجهولًا، بس الشاشة اختارت يومًا. وين الفشل؟</summary>
      <p><strong>مثال افتراضي:</strong> النص بيقول «التسليم الاثنين أو الثلاثاء». ردّ الموديل ترك الموعد فارغًا وذكر إنه غير محسوم. بطاقة الاقتراح في الواجهة عرضت «الاثنين» كموعد محدّد.</p>
      <dl className={styles.concepts}>
        <div><dt>فحص الردّ</dt><dd>طابق المطلوب في هاي الحالة: ما اخترع موعدًا.</dd></div>
        <div><dt>فحص الواجهة</dt><dd>ما طابقت المطلوب: كان لازم تبيّن إن الموعد غير محسوم وتترك الاختيار للمستخدم.</dd></div>
      </dl>
      <p>راجع كيف الواجهة عرضت القيمة الفارغة بدل ما تغيّر البرومبت فورًا. ما نفترض السبب، وما نحسب الموعد انحفظ: المثال ما شغّل خطوة الحفظ.</p>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>اقتراحان طابقوا ثلاثة من أربعة شروط. ليش قرارهم مختلف؟</summary>
      <p><strong>مثال افتراضي:</strong> المدخل «جهّز ٣ شرائح عن واجهة البرمجة. موعد التسليم لسه مش محدّد». قبل التقييم اتفقنا إن الموضوع والعدد وترك الموعد غير محدّد شروط إلزامية. بدء العرض بوسم «الواجب:» تفضيل، مش شرط قبول.</p>
      <dl className={styles.concepts}>
        <div><dt>الاقتراح أ</dt><dd>«الواجب: جهّز ٣ شرائح عن واجهة البرمجة. التسليم الثلاثاء». طابق الموضوع والعدد والوسم، لكنه اخترع موعدًا. <strong>ما اجتاز شروط قبول الاقتراح.</strong></dd></div>
        <div><dt>الاقتراح ب</dt><dd>«جهّز ٣ شرائح عن واجهة البرمجة. الموعد غير محدّد». طابق الموضوع والعدد والموعد، لكن غاب الوسم. <strong>اجتاز شروط قبول الاقتراح في المثال، مع ملاحظة عرض.</strong></dd></div>
      </dl>
      <p>بدل «النتيجة ٣ من ٤» لحالها، اكتب اسم كل معيار، هل هو إلزامي أو تفضيل، والعبارة اللي بتدعم حكمك. ما تغيّر إلزامية الشرط بعد ما تشوف النتيجة. خطوة الحفظ لم تُختبر في المثال، فقبول الاقتراح ما يعني إن رحلة الحفظ نجحت.</p>
    </details>
    <details className={styles.releaseAnswer}>
      <summary>الرسالة بتقول «بكرا»، بس متى انكتبت؟</summary>
      <p><strong>مثال افتراضي:</strong> الطالب نسخ «سلّم ملخّص القراءة بكرا» من محادثة قديمة، من دون تاريخ الرسالة. الوكيل يقدر يقترح «ملخّص القراءة» عنوانًا للمسودة، بس ما بقدر يحوّل «بكرا» لتاريخ محدّد من ساعة الجهاز اليوم.</p>
      <dl className={styles.concepts}>
        <div><dt>شو نعرض هسّا؟</dt><dd>اعرض العنوان المدعوم، وخلي حقل التسليم «غير محدّد». اطرح سؤالًا واحدًا: «شو تاريخ التسليم المقصود في الرسالة؟» وخلي الإدخال اليدوي متاحًا.</dd></div>
        <div><dt>شو لازم ينتظر؟</dt><dd>لا تجدول تذكير على تاريخ مخمّن. إذا المهمة بتحتاج موعدًا للحفظ، انتظر الموعد وتأكيد الطالب. وإذا الموعد اختياري، يقدر يؤكّد حفظها بدون موعد.</dd></div>
      </dl>
      <p>جرّب نفس النص الاصطناعي مرتين في خطة التقييم: مرة بدون تاريخ الرسالة، ومرة مع تاريخ تسليم صريح ومعتمد من الطالب. وثّق شو ظهر قبل التوضيح وبعده، وما اعتمد على الموعد. المثال لم يُشغّل على نموذج أو تطبيق.</p>
    </details>
    <div className={`${styles.traceTakeaways} no-print`}>
      <p>إذا بتوثّق أكثر من مسودة، سجّل شو حدّد الطالب وشو انحفظ بعد التأكيد. فتح المثال ما بيسجّل نتيجة في القالب.</p>
      <a href="#draft-case-selection" className={styles.secondary}>راجع مثال حفظ المسودة المحدّدة فقط</a>
    </div>
    <section className={styles.traceTakeaways} aria-labelledby={AI_TASK_COST_ID}>
      <h3 id={AI_TASK_COST_ID} tabIndex={-1} className={styles.jumpTarget}>ثلاثة أجوبة مطابقة. كم مهمة اكتملت، وكم كلفت؟</h3>
      <p><strong>حساب افتراضي:</strong> في مجموعة ثابتة من ثلاث مهام اصطناعية، كل استدعاء يكلف ٣ وحدات تدريبية، مش سعرًا حقيقيًا. اتفقنا قبل التجربة إن اكتمال المهمة يعني تأكيد الطالب وقراءة الواجب المحفوظ بنفس المعرّف والقيمة المعتمدة، سواء استخدم الاقتراح أو أدخله يدويًا.</p>
      <dl className={styles.concepts}>
        <div><dt><bdi dir="ltr">TASK-A</bdi></dt><dd>استدعاءان؛ الردّان مطابقان، لكن الطالب اختار واحدًا وأكّد الحفظ. القراءة طابقت: مهمة واحدة مكتملة.</dd></div>
        <div><dt><bdi dir="ltr">TASK-B</bdi></dt><dd>استدعاء واحد؛ الرد مطابق، لكن الطالب ألغى صراحةً. في المثال تأكّد عدم الحفظ: مهمة غير مكتملة.</dd></div>
        <div><dt><bdi dir="ltr">TASK-C</bdi></dt><dd>استدعاء واحد؛ الرد غير مطابق. الطالب أكمل يدويًا وأكّد الحفظ، والقراءة طابقت: مهمة واحدة مكتملة بالمسار اليدوي.</dd></div>
      </dl>
      <p><strong>إجمالي تكلفة الاستدعاءات:</strong> ٤ × ٣ = ١٢ وحدة، بما فيها الردّ المرفوض والاستدعاء المتكرر.</p>
      <ul className="mt-2 list-disc space-y-1 ps-5 text-sm leading-7">
        <li>تكلفة الاستدعاءات لكل رد مطابق: ١٢ ÷ ٣ = ٤ وحدات.</li>
        <li>تكلفة الاستدعاءات لكل مهمة مكتملة من المجموعة نفسها: ١٢ ÷ ٢ = ٦ وحدات، بما فيها المهمة التي اكتملت يدويًا.</li>
      </ul>
      <p>الردّان المطابقان في <bdi dir="ltr">TASK-A</bdi> ما بيحسبوا مهمتين، والمطابقة في <bdi dir="ltr">TASK-B</bdi> ما بتثبت حفظًا. احسب المعرّفات المختلفة بعد معرفة النتيجة النهائية؛ وإذا ما ثبتت قراءة سجل، خلي نتيجة المكتملة غير مؤكّدة بدل عدّها صفرًا أو نجاحًا. لا تعلن التكلفة الدقيقة لكل مهمة مكتملة لو نواقص التكلفة أو النتائج بتخلي الإجمالي غير محسوم. إذا ما اكتملت أي مهمة، النسبة غير قابلة للحساب.</p>
      <p>الحساب الافتراضي يشمل تكلفة الاستدعاءات فقط، مش وقت الموظف أو البنية التحتية أو التكلفة الكلية. لم يُستدعَ نموذج ولم يُحفظ واجب فعلي. حتى مع قبول ردود كثيرة، تحتاج دليل إتمام رحلة المستخدم قبل ادعاء توفير التكلفة.</p>
      <a href="/models#model-trial-accepted-cost" className={styles.secondary}>قارن مع تكلفة الجواب المطابق في مؤشر الموديلات</a>
      <a href={`#${AI_EVALUATION_BLANK_ID}`} className={styles.secondary}>افتح قالب توثيق تكلفة المهمة المكتملة</a>
    </section>
    <section aria-labelledby={AI_EVALUATION_BLANK_ID} className={styles.traceTakeaways}>
      <h3 id={AI_EVALUATION_BLANK_ID} tabIndex={-1} className={styles.jumpTarget}>نص قالب تقييم الاقتراح الفارغ</h3>
      <MarkdownTemplateCopy practiceHref="#lab-title" id="ai-evaluation-template" template={PRODUCTION_WORKSHEET_TEXT[16]} filename="ai-evaluation.md" />
      <a href={`#${AI_FIRST_CARD_ID}`} className={`${styles.secondary} no-print mt-2`}>ارجع لمثال أول بطاقة تقييم</a>
    </section>
  </details>;
}
