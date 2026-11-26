import type { LearningSession } from '@/src/types/session.ts';

const sessionOverviewHtml = `
<section id="overview" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <span class="step-pill">من فكرة مبهمة إلى توثيق معتمد</span>
      <h2 class="step-title">لماذا هذه الجلسة؟</h2>
      <div class="step-subtitle">أكثر المشاريع الطلابية تتعثر ليس في الكود، بل في فكرة لم تُستجوب وتوثيق لم يُراجع</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    هذه الجلسة تبدأ من الصفر: عندك فكرة مشروع ولا شيء موثق بعد. خلال ثلاث ساعات تستجوب الفكرة بأسئلة صارمة،
    تكتب وثيقة متطلبات قابلة للمراجعة، تنشئ مستودعًا يحمي وثائقك، ثم ترسم المخططات الأساسية التي سيبنى عليها
    التصميم لاحقًا: مسار المستخدم، حالات الاستخدام، ومخطط قاعدة البيانات. الجلسة تجمع المواضيع 1–17 في قراءة
    واحدة دون تكرارها، وتترك لكل موضوع صفحته التفصيلية.
  </p>

  <p class="leading-8 text-[var(--text-muted)] mt-4">
    المبدأ الحاكم طوال الجلسة: كل مخرج يجب أن يكون قابلًا للمراجعة من شخص آخر. لا «أفكار في الرأس»،
    ولا مخططات لا يشير إليها أي مستند. ما لا تستطيع تبريره من وثيقة معتمدة لا يدخل المخططات.
  </p>

  <div class="callout note">
    <div class="callout-header">
      <span class="callout-icon">🎯</span>
      <span>هدف الجلسة</span>
    </div>
    <p class="leading-7">
      الخروج بفكرة مستجوبة، وPRD معتمد بنطاق MVP صريح، ومستودع GitHub للوثائق، وثلاثة مخططات أساسية
      متسقة مع الوثيقة، ومراجعة اتساق تفصل ما تحقق عمّا بقي.
    </p>
  </div>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">ماذا ستكون قادرًا عليه؟</h3>
  <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
    <li>استجواب فكرة المشروع بأسئلة Grill Me وفصل المؤكد عن المفترض.</li>
    <li>كتابة PRD بنطاق MVP صريح: ما داخل النطاق وما خارجه.</li>
    <li>حفظ الوثائق في مستودع Git محلي ثم GitHub بعيد دون تسريب أسرار.</li>
    <li>رسم مخطط User Flow يغطي الرحلة الأساسية وحالة خطأ واحدة على الأقل.</li>
    <li>رسم مخطط Use Case يقتصر على حالات الاستخدام الموثقة في PRD.</li>
    <li>رسم مخطط ERD يطابق الكيانات الموثقة، مع لغة DBML عند الحاجة.</li>
    <li>مراجعة اتساق المخططات مع الوثيقة وتوثيق القرارات المتخذة.</li>
  </ul>

  <div class="callout warning">
    <div class="callout-header">
      <span class="callout-icon">⚠️</span>
      <span>حدود الجلسة بصدق</span>
    </div>
    <p class="leading-7">
      هذه الجلسة لا تصمم واجهات ولا تكتب كودًا. مخرجاتها مدخلات لجلسة التصميم والواجهات اللاحقة.
      إن كانت فكرتك موثقة أصلًا بـPRD معتمد، انتقل مباشرة إلى جلسة «من تصميم Stitch إلى Frontend احترافي».
    </p>
  </div>
</section>
`;

const sessionScheduleHtml = `
<section id="schedule" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">خطة الوقت — 3 ساعات</h2>
      <div class="step-subtitle">كل مقطع ينتهي بمخرج ملموس يمكن فحصه، لا بشعور عام بالإنجاز</div>
    </div>
  </div>

  <div class="table-wrapper my-4">
    <table>
      <thead>
        <tr><th>الوقت</th><th>المرحلة</th><th>المخرج المتوقع</th></tr>
      </thead>
      <tbody>
        <tr><td>0:00 – 0:20</td><td>استجواب الفكرة</td><td>إجابات Grill Me موثقة في <code>docs/GRILL_ME.md</code></td></tr>
        <tr><td>0:20 – 0:50</td><td>كتابة PRD ومراجعته</td><td><code>docs/PRD.md</code> بنطاق MVP صريح وقرارات مراجعة مسجلة</td></tr>
        <tr><td>0:50 – 1:10</td><td>مستودع الوثائق</td><td>مستودع Git محلي مربوط بـGitHub وأول Commit للوثائق</td></tr>
        <tr><td>1:10 – 1:40</td><td>مسارات المستخدم والنموذج المفاهيمي</td><td><code>docs/USER_FLOW.md</code> ومخطط Mermaid للرحلة الأساسية</td></tr>
        <tr><td>1:40 – 2:20</td><td>مخططات UML وERD</td><td>مخطط Use Case ومخطط Activity ومخطط ERD في <code>docs/diagrams/</code></td></tr>
        <tr><td>2:20 – 2:45</td><td>مراجعة الاتساق</td><td>جدول اتساق يربط كل مخطط بمرجعه في الوثيقة</td></tr>
        <tr><td>2:45 – 3:00</td><td>قائمة الفحص والتكليف</td><td>تقييم ذاتي صادق وخطة إكمال لما بقي</td></tr>
      </tbody>
    </table>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    الأوقات إرشادية. إذا تجاوزت مرحلة وقتها، وثّق أين توقفت ولماذا بدل الضغط على المراحل اللاحقة؛
    الاستجواب الناقص يظهر أثره في كل مخطط لاحق.
  </p>
</section>
`;

const sessionIdeaHtml = `
<section id="idea" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <div class="step-number">01</div>
      <div>
        <h2 class="step-title">استجواب الفكرة قبل حبها</h2>
        <div class="step-subtitle">الفكرة التي لا تنجو من الأسئلة الصارمة لن تنجو من التنفيذ</div>
      </div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    ابدأ بجلسة Grill Me كاملة: اطلب من المساعد أن يستجوب فكرتك سؤالًا سؤالًا حول المستخدم، والمشكلة،
    والبدائل الحالية، وحدود الحل. لا تنتقل للكتابة قبل أن تجيب عن كل سؤال بجملة قابلة للفحص،
    أو تسجله صراحة كسؤال مفتوح يحتاج قرارًا لاحقًا.
  </p>
  <p class="leading-8 text-[var(--text-muted)] mt-3">
    افتح البرومبت الكامل من المكتبة:
    <a href="/prompts/prompt-01-grill-me-product-discovery" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 01 كاملًا ←</a>
  </p>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">برومبت: تحديد نطاق MVP بحدود صريحة</h3>
  <div class="code-container" id="prompt-mvp-scope">
    <div class="code-header">
      <span class="code-lang">Prompt</span>
      <button class="copy-btn" type="button">نسخ</button>
    </div>
    <pre class="code-content"><code>أنت مستشار منتج صارم. اقرأ إجابات الاستجواب في docs/GRILL_ME.md فقط.

المطلوب:
1. اقترح قائمة «داخل نطاق MVP» بثلاث ميزات كحد أقصى، كل ميزة مرتبطة بإجابة موثقة برقم سؤالها.
2. اقترح قائمة «خارج النطاق» بما يبدو مغريًا ويجب تأجيله، مع سبب التأجيل في جملة واحدة.
3. لكل ميزة داخل النطاق: ما أبسط سلوك يثبت أنها تعمل؟ صغه كمعيار قبول قابل للاختبار.

القيود:
- لا تضف ميزة لم ترد لها إشارة في إجابات الاستجواب.
- أي افتراض منك سجله في قائمة أسئلة قرار منفصلة ولا تحسمه بنفسك.</code></pre>
  </div>

  <div class="callout tip">
    <div class="callout-header">
      <span class="callout-icon">💡</span>
      <span>علامة نجاح المرحلة</span>
    </div>
    <p class="leading-7">
      تستطيع شرح مشروعك لزميل في ثلاث جمل: لمن، أي مشكلة، ولماذا حلك أبسط من البديل الحالي.
      إن احتجت أكثر من ذلك، فالنطاق لم يضيق بعد.
    </p>
  </div>
</section>
`;

const sessionPrdHtml = `
<section id="prd" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <div class="step-number">02</div>
      <div>
        <h2 class="step-title">كتابة PRD ومراجعته قبل أي مخطط</h2>
        <div class="step-subtitle">الوثيقة هي المرجع الوحيد الذي تقاس عليه كل المخططات اللاحقة</div>
      </div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    حوّل مخرجات الاستجواب ونطاق MVP إلى <code>docs/PRD.md</code>. اكتب الأقسام التي تحتاجها مراحلك القادمة
    أولًا: المستخدمون والمشكلة، أهداف MVP، الميزات داخل النطاق بمعايير قبولها، وما هو خارج النطاق صراحة.
    استخدم برومبت توليد PRD بعد الاستجواب، ثم برومبت المراجعة الذي يبحث عن الثغرات والتناقضات:
  </p>
  <div class="flex flex-col gap-1.5 mt-2">
    <a href="/prompts/prompt-02-generate-prd-after-grill-me" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 02 كاملًا ←</a>
    <a href="/prompts/prompt-03-prd-review" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 03 كاملًا ←</a>
    <a href="/prompts/stage-example-prd-planning" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح المثال المرحلي للتخطيط ←</a>
  </div>

  <div class="table-wrapper my-4">
    <table>
      <thead>
        <tr><th>قسم الوثيقة</th><th>سؤال الفحص</th></tr>
      </thead>
      <tbody>
        <tr><td>المستخدمون والمشكلة</td><td>هل يستطيع قارئ خارجي تسمية المستخدم والمشكلة دون سؤالك؟</td></tr>
        <tr><td>نطاق MVP</td><td>هل لكل ميزة معيار قبول قابل للاختبار ومرجع في الاستجواب؟</td></tr>
        <tr><td>خارج النطاق</td><td>هل القائمة صريحة بما لن يُبنى الآن، لا مجرد غياب ذكر؟</td></tr>
        <tr><td>الأسئلة المفتوحة</td><td>هل كل قرار مؤجل مسجل بصاحب قرار وموعد؟</td></tr>
      </tbody>
    </table>
  </div>

  <div class="callout mistake">
    <div class="callout-header">
      <span class="callout-icon">🚫</span>
      <span>خطأ شائع: PRD يصف التقنية لا المنتج</span>
    </div>
    <p class="leading-7">
      الوثيقة تجيب «ماذا ولماذا» قبل «كيف». اختيار قاعدة البيانات أو الإطار هنا سابق لأوانه؛
      سجله كسؤال قرار مفتوح إن ألحّ عليك، ولا تحسمه في هذه المرحلة.
    </p>
  </div>
</section>
`;

const sessionRepoHtml = `
<section id="repo" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <div class="step-number">03</div>
      <div>
        <h2 class="step-title">مستودع Git وGitHub للوثائق</h2>
        <div class="step-subtitle">الوثيقة التي لا تاريخ لها تضيع، والتاريخ المحلي وحده لا يكفي</div>
      </div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    أنشئ مستودعًا محليًا للوثائق فقط: <code>docs/</code> تضم PRD وإجابات الاستجواب وكل مخطط لاحق.
    أول Commit يحمل رسالة تصف ما دخل ولماذا. ثم اربط المستودع بمستودع GitHub بعيد، وتأكد أن
    <code>.gitignore</code> يستبعد أي ملف بيئة أو أسرار قبل أول رفع. راجع برومبت تهيئة توثيق GitHub:
    <a href="/prompts/prompt-04-github-documentation-setup" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 04 كاملًا ←</a>
  </p>

  <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 my-4">
    <li>رسالة الـCommit تصف القرار، لا تكتفي بـ«update».</li>
    <li>التحقق من عدم تتبع الأسرار يكون بـ<code>git status</code> قبل كل رفع.</li>
    <li>الوثائق الحساسة (مفاتيح، بيانات مستخدمين حقيقية) لا تدخل المستودع أصلًا.</li>
  </ul>

  <div class="callout danger">
    <div class="callout-header">
      <span class="callout-icon">🚫</span>
      <span>خطأ شائع: رفع أسرار مع أول Commit</span>
    </div>
    <p class="leading-7">
      حذف السر من Commit لاحق لا يزيله من التاريخ. رتّب <code>.gitignore</code> قبل أول Commit،
      وتحقق بـ<code>git status</code> أن ملفات البيئة غير ظاهرة، ثم ارفع.
    </p>
  </div>
</section>
`;

const sessionModelingHtml = `
<section id="flows" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <div class="step-number">04</div>
      <div>
        <h2 class="step-title">مسارات المستخدم والنموذج المفاهيمي</h2>
        <div class="step-subtitle">ارسم الرحلة كما وثقتها، لا كما تتمنى أن تكون</div>
      </div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    من نطاق MVP في PRD، ارسم مخطط User Flow بصيغة Mermaid للرحلة الأساسية: من دخول المستخدم حتى إنجاز
    الهدف، مع فرع واحد على الأقل لحالة خطأ موثقة. ثم أوجز النموذج المفاهيمي: ما الكيانات الرئيسية
    وعلاقاتها بجمل عربية بسيطة قبل أي مخطط رسمي.
    <a href="/prompts/prompt-05-user-flow" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 05 كاملًا ←</a>
  </p>

  <p class="leading-8 text-[var(--text-muted)] mt-4">
    احفظ المخططات ككود في <code>docs/diagrams/</code> مع ملف <code>docs/USER_FLOW.md</code> يشرح كل فرع
    ومرجعه في PRD. صيغة Mermaid تُصيَّر مباشرة في الموقع وفي GitHub، فلا حاجة لصور تتقادم.
  </p>
</section>

<section id="usecase" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <div class="step-number">05</div>
      <div>
        <h2 class="step-title">مخطط حالات الاستخدام ومخطط النشاط</h2>
        <div class="step-subtitle">كل حالة استخدام يجب أن تطابق ميزة موثقة داخل نطاق MVP</div>
      </div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    ارسم مخطط Use Case بالممثلين وحالات الاستخدام المعتمدة من PRD فقط؛ أي حالة لا مرجع لها في الوثيقة
    إما تُسقَط أو تُعاد كسؤال قرار. ثم ارسم مخطط Activity لأعقد حالة استخدام واحدة: خطواتها، وقراراتها،
    ونهاياتها الممكنة بما فيها الفشل.
    <a href="/prompts/prompt-07-use-case-diagram" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 07 كاملًا ←</a>
  </p>

  <div class="callout tip">
    <div class="callout-header">
      <span class="callout-icon">💡</span>
      <span>قاعدة المرحلة</span>
    </div>
    <p class="leading-7">
      مخطط واحد متسق مع الوثيقة خير من خمسة مخططات تتجادل معها. وسّع المخططات فقط عندما توسع الوثيقة أولًا.
    </p>
  </div>
</section>

<section id="erd" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <div class="step-number">06</div>
      <div>
        <h2 class="step-title">مخطط ERD وDBML لنطاق MVP</h2>
        <div class="step-subtitle">الكيانات تأتي من الوثيقة، والعلاقات من سلوك موثق</div>
      </div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    استخرج الكيانات من PRD والنموذج المفاهيمي، وارسم مخطط ERD بصيغة Mermaid يغطي نطاق MVP فقط.
    عند الحاجة لنسخة قابلة للتنفيذ لاحقًا، اكتب تعريف DBML في محرر dbdiagram.io واحفظه بجانب المخطط.
    راجع برومبت إخراج ERD وDBML:
    <a href="/prompts/prompt-12-erd-dbml-mermaid" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 12 كاملًا ←</a>
  </p>

  <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 my-4">
    <li>كل كيان في المخطط مذكور في PRD أو في النموذج المفاهيمي بمرجع صريح.</li>
    <li>كل علاقة لها سبب سلوكي موثق، لا افتراض «قد نحتاجها».</li>
    <li>الحقول الاختيارية والإلزامية تطابق معايير القبول الموثقة.</li>
  </ul>
</section>
`;

const sessionReviewHtml = `
<section id="review" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <div class="step-number">07</div>
      <div>
        <h2 class="step-title">مراجعة الاتساق بين الوثائق والمخططات</h2>
        <div class="step-subtitle">الاتساق يُفحص بجدول مراجع، لا بالنظر العام</div>
      </div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    ابنِ جدول اتساق بسيطًا في <code>docs/CONSISTENCY_REVIEW.md</code>: كل ميزة في PRD، ما مخططاتها؟
    وكل عنصر في المخططات، ما مرجعه؟ أي خلل يُعالج في المصدر الصحيح: إن تغيرت الفكرة تُحدَّث الوثيقة أولًا
    ثم المخططات، لا العكس.
  </p>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">برومبت: مراجعة اتساق المخططات مع PRD</h3>
  <div class="code-container" id="prompt-diagram-consistency">
    <div class="code-header">
      <span class="code-lang">Prompt</span>
      <button class="copy-btn" type="button">نسخ</button>
    </div>
    <pre class="code-content"><code>أنت مراجع توثيق صارم. اقرأ docs/PRD.md وكل الملفات في docs/diagrams/ فقط.

المطلوب:
1. أخرج جدولًا من عمودين: كل ميزة داخل نطاق MVP، والمخططات التي تغطيها (أو «لا يغطيها شيء»).
2. أخرج قائمة عكسية: كل كيان أو حالة استخدام في المخططات لا مرجع لها في PRD.
3. لكل تعارض، اقترح: هل يُصحَّح في الوثيقة أم في المخطط، مع سبب من جملة واحدة.

القيود:
- لا تعدّل أي ملف؛ التقرير فقط.
- لا تعتبر تشابه الأسماء مرجعًا؛ المطلوب مرجع صريح باسم القسم أو رقمه.</code></pre>
  </div>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">برومبت: فحص جاهزية التوثيق قبل التصميم</h3>
  <div class="code-container" id="prompt-doc-readiness">
    <div class="code-header">
      <span class="code-lang">Prompt</span>
      <button class="copy-btn" type="button">نسخ</button>
    </div>
    <pre class="code-content"><code>أنت مدير مشروع يراجع جاهزية مرحلة التوثيق قبل بدء التصميم. راجع docs/ كاملة بقراءة فقط.

المطلوب:
1. تحقق من وجود: PRD بنطاق MVP صريح، User Flow، Use Case، ERD، وجدول اتساق محدث.
2. لكل عنصر ناقص أو قديم، اذكر أثره على مرحلة التصميم القادمة في جملة واحدة.
3. اختم بحكم واحد: جاهز للتصميم، أو جاهز بشروط (اذكرها)، أو غير جاهز (اذكر السبب الأكبر).

القيود:
- لا تفترض جودة ما لم تقرأه؛ الصفحة الفارغة عنصر ناقص.
- أي ملف لم تستطع قراءته سجله كعائق، لا كموجود.</code></pre>
  </div>
</section>
`;

const sessionClosingHtml = `
<section id="checklist" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">قائمة فحص الاعتماد</h2>
      <div class="step-subtitle">تقييم ذاتي صادق: علّم فقط ما تستطيع إثباته من المستودع</div>
    </div>
  </div>

  <div class="checklist-card">
    <label class="checklist-item"><input type="checkbox" /><span>فكرة المشروع مستجوبة بأسئلة Grill Me وإجاباتها موثقة في المستودع.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>نطاق MVP محدد بقائمة «داخل النطاق» وقائمة «خارج النطاق» صريحتين.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>PRD مكتوب وكل ميزة فيه لها معيار قبول ومرجع في الاستجواب.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>PRD رُوجع ببرومبت المراجعة والقرارات المتخذة مسجلة بتاريخها.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>مستودع Git محلي مربوط بـGitHub وأول Commit برسالة تصف المحتوى.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span><code>.gitignore</code> يمنع ملفات البيئة والأسرار، وتم التحقق بـ<code>git status</code>.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>مخطط User Flow يغطي الرحلة الأساسية وحالة خطأ واحدة على الأقل.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>مخطط Use Case يقتصر على حالات الاستخدام الموثقة في PRD.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>مخطط ERD يطابق الكيانات الموثقة دون إضافة غير مبررة.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>جدول الاتساق يربط كل مخطط بمرجعه، والتعارضات معالجة من المصدر الصحيح.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>كل ما لم يُنجز مكتوب صراحة في ملاحظات الجلسة مع الخطوة التالية.</span></label>
  </div>
</section>

<section id="assignment" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">التكليف العملي</h2>
      <div class="step-subtitle">نفّذ على مشروعك الحقيقي، لا على مثال جاهز</div>
    </div>
  </div>

  <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 my-4">
    <li>استجب فكرتك بجلسة Grill Me كاملة ووثّق الإجابات في <code>docs/GRILL_ME.md</code>.</li>
    <li>حدّد نطاق MVP بقائمتي «داخل» و«خارج» وثلاث ميزات كحد أقصى بمعايير قبول.</li>
    <li>اكتب <code>docs/PRD.md</code> وراجعه ببرومبت المراجعة، وسجّل القرارات المتخذة.</li>
    <li>أنشئ مستودع Git للوثائق واربطه بـGitHub مع <code>.gitignore</code> قبل أول Commit.</li>
    <li>ارسم مخطط User Flow للرحلة الأساسية مع فرع خطأ واحد واحفظه في <code>docs/diagrams/</code>.</li>
    <li>ارسم مخطط Use Case من ميزات النطاق فقط، ومخطط Activity لأعقد حالة.</li>
    <li>ارسم مخطط ERD لكيانات النطاق، وأضف تعريف DBML إن احتجته.</li>
    <li>ابنِ جدول الاتساق وعالج كل تعارض من مصدره الصحيح.</li>
    <li>أكمل قائمة الفحص بصدق وسجّل ما بقي في ملاحظات الجلسة.</li>
  </ol>

  <div class="callout note">
    <div class="callout-header">
      <span class="callout-icon">📦</span>
      <span>معايير التسليم</span>
    </div>
    <ul class="list-disc list-inside space-y-1.5 text-sm leading-7">
      <li>PRD معتمد بنطاق MVP صريح ومعايير قبول قابلة للاختبار.</li>
      <li>مستودع GitHub للوثائق بتاريخ Commits مفهوم الرسائل.</li>
      <li>ثلاثة مخططات أساسية متسقة مع الوثيقة بجدول مراجع.</li>
      <li>ملاحظات جلسة صادقة تذكر ما لم يُنجز وخطوته التالية.</li>
    </ul>
  </div>
</section>

<section id="summary" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">الخلاصة</h2>
      <div class="step-subtitle">توثيق قليل متسق خير من وثائق كثيرة متجادلة</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    خرجت من هذه الجلسة بأساس مشروع قابل للمراجعة: فكرة صمدت أمام الاستجواب، وثيقة بنطاق صريح،
    مستودع يحفظ التاريخ، ومخططات تشتق من الوثيقة لا من الخيال. هذه المخرجات هي مدخلات جلسة
    «من تصميم Stitch إلى Frontend احترافي» مباشرة، وارجع للمواضيع 1–17 كلما احتجت العمق التفصيلي في أي خطوة.
  </p>

  <p class="leading-8 text-[var(--text-muted)] mt-4">
    الخطوة التالية بعد هذه الجلسة: موضوع 18 (تصميم تجربة وواجهة المستخدم) لتبدأ مسار التصميم،
    ثم جلسة Stitch إلى Frontend عندما تجهز وثائق التصميم الأولى.
  </p>
</section>
`;

export const IDEA_TO_DOCUMENTED_PLAN_SESSION: LearningSession = {
  slug: 'idea-to-documented-plan',
  route: '/learn/idea-to-documented-plan',
  title: 'من الفكرة إلى توثيق ومخططات معتمدة',
  subtitle: 'جلسة تطبيقية واحدة تربط استجواب الفكرة وكتابة PRD ومستودع الوثائق ومخططات User Flow وUse Case وERD',
  summary:
    'جلسة عملية من ثلاث ساعات تبدأ من فكرة غير موثقة: تستجوبها بأسئلة Grill Me، تكتب PRD بنطاق MVP صريح وتراجعه، تنشئ مستودع Git وGitHub للوثائق، ثم ترسم مخططات المسارات وحالات الاستخدام وقاعدة البيانات وتتحقق من اتساقها مع الوثيقة. الجلسة تجمع المواضيع 1–17 في قراءة واحدة دون تكرارها، وتترك لكل موضوع صفحته التفصيلية.',
  goal:
    'الخروج من الجلسة بفكرة مستجوبة، وPRD معتمد بنطاق MVP صريح ومعايير قبول، ومستودع GitHub للوثائق دون أسرار، وثلاثة مخططات أساسية متسقة مع الوثيقة، ومراجعة اتساق تفصل ما تحقق عمّا بقي.',
  durationLabel: '3 ساعات',
  levelLabel: 'مبتدئ إلى متوسط',
  scopeBadgeLabel: 'التأسيس والتوثيق',
  coverageBadgeLabel: 'تجمع المواضيع 1–17',
  sourceNote:
    'نقطة البداية لمسار المشروع كله، وتسبق جلستي Stitch إلى Frontend وBackend إلى النشر. لا تُغيّر ترتيب المواضيع ولا تضيف موضوعًا إلى مسار الـ58 موضوعًا.',
  outcomes: [
    'استجواب فكرة المشروع بأسئلة Grill Me وتوثيق الإجابات مع فصل المؤكد عن المفترض.',
    'تحديد نطاق MVP بقائمتي «داخل النطاق» و«خارج النطاق» ومعايير قبول قابلة للاختبار.',
    'كتابة PRD ومراجعته ببرومبت مخصص وتسجيل القرارات المتخذة.',
    'إنشاء مستودع Git محلي مربوط بـGitHub مع منع تسريب الأسرار من أول Commit.',
    'رسم مخطط User Flow للرحلة الأساسية مع فرع خطأ واحد على الأقل.',
    'رسم مخططي Use Case وActivity من الوثيقة فقط دون إضافات غير مبررة.',
    'رسم مخطط ERD لكيانات النطاق مع تعريف DBML عند الحاجة.',
    'بناء جدول اتساق يربط كل مخطط بمرجعه ويعالج التعارضات من مصدرها.',
  ],
  prerequisites: [
    'فكرة مشروع أولية حتى لو كانت مبهمة؛ الجلسة تبدأ من الاستجواب.',
    'حساب GitHub وقدرة على تثبيت Git محليًا.',
    'ثلاث ساعات متواصلة تقريبًا أو مقاطع قصيرة تُوثَّق نقطة توقفها.',
  ],
  deliverables: [
    'docs/GRILL_ME.md وdocs/PRD.md',
    'مستودع GitHub للوثائق',
    'docs/diagrams/ بمخططات Mermaid الأساسية',
    'docs/CONSISTENCY_REVIEW.md',
  ],
  tableOfContents: [
    { id: 'overview', title: 'لماذا هذه الجلسة؟' },
    { id: 'schedule', title: 'خطة الوقت — 3 ساعات' },
    { id: 'idea', title: 'استجواب الفكرة' },
    { id: 'prd', title: 'كتابة PRD ومراجعته' },
    { id: 'repo', title: 'مستودع Git وGitHub للوثائق' },
    { id: 'flows', title: 'مسارات المستخدم والنموذج المفاهيمي' },
    { id: 'usecase', title: 'حالات الاستخدام والنشاط' },
    { id: 'erd', title: 'مخطط ERD وDBML' },
    { id: 'review', title: 'مراجعة الاتساق' },
    { id: 'checklist', title: 'قائمة فحص الاعتماد' },
    { id: 'assignment', title: 'التكليف العملي' },
    { id: 'summary', title: 'الخلاصة' },
  ],
  checklist: [
    'فكرة المشروع مستجوبة بأسئلة Grill Me وإجاباتها موثقة في المستودع.',
    'نطاق MVP محدد بقائمة «داخل النطاق» وقائمة «خارج النطاق» صريحتين.',
    'PRD مكتوب وكل ميزة فيه لها معيار قبول ومرجع في الاستجواب.',
    'PRD رُوجع ببرومبت المراجعة والقرارات المتخذة مسجلة بتاريخها.',
    'مستودع Git محلي مربوط بـGitHub وأول Commit برسالة تصف المحتوى.',
    '.gitignore يمنع ملفات البيئة والأسرار، وتم التحقق بـgit status.',
    'مخطط User Flow يغطي الرحلة الأساسية وحالة خطأ واحدة على الأقل.',
    'مخطط Use Case يقتصر على حالات الاستخدام الموثقة في PRD.',
    'مخطط ERD يطابق الكيانات الموثقة دون إضافة غير مبررة.',
    'جدول الاتساق يربط كل مخطط بمرجعه، والتعارضات معالجة من المصدر الصحيح.',
    'كل ما لم يُنجز مكتوب صراحة في ملاحظات الجلسة مع الخطوة التالية.',
  ],
  assignment: [
    'استجواب الفكرة بجلسة Grill Me كاملة وتوثيق الإجابات.',
    'تحديد نطاق MVP بقائمتي «داخل» و«خارج» وثلاث ميزات كحد أقصى.',
    'كتابة PRD ومراجعته وتسجيل القرارات المتخذة.',
    'إنشاء مستودع الوثائق وربطه بـGitHub مع منع الأسرار قبل أول Commit.',
    'رسم مخطط User Flow للرحلة الأساسية مع فرع خطأ واحد.',
    'رسم مخطط Use Case من ميزات النطاق ومخطط Activity لأعقد حالة.',
    'رسم مخطط ERD لكيانات النطاق مع تعريف DBML عند الحاجة.',
    'بناء جدول الاتساق ومعالجة كل تعارض من مصدره الصحيح.',
    'إكمال قائمة الفحص بصدق وتسجيل ما بقي في ملاحظات الجلسة.',
  ],
  deliveryCriteria: [
    'PRD معتمد بنطاق MVP صريح ومعايير قبول قابلة للاختبار.',
    'مستودع GitHub للوثائق بتاريخ Commits مفهوم الرسائل.',
    'ثلاثة مخططات أساسية متسقة مع الوثيقة بجدول مراجع.',
    'ملاحظات جلسة صادقة تذكر ما لم يُنجز وخطوته التالية.',
  ],
  htmlContent: [
    sessionOverviewHtml,
    sessionScheduleHtml,
    sessionIdeaHtml,
    sessionPrdHtml,
    sessionRepoHtml,
    sessionModelingHtml,
    sessionReviewHtml,
    sessionClosingHtml,
  ].join('\n'),
  prompts: [
    { id: 'prompt-mvp-scope', number: '01', title: 'تحديد نطاق MVP بحدود صريحة', purpose: 'تحويل إجابات الاستجواب إلى قائمتي «داخل النطاق» و«خارج النطاق» بمعايير قبول.', inline: true },
    { id: 'prompt-diagram-consistency', number: '02', title: 'مراجعة اتساق المخططات مع PRD', purpose: 'جدول اتساق ثنائي الاتجاه بين الميزات والمخططات مع اقتراح مصدر التصحيح.', inline: true },
    { id: 'prompt-doc-readiness', number: '03', title: 'فحص جاهزية التوثيق قبل التصميم', purpose: 'حكم قراءة فقط على اكتمال الوثائق والمخططات قبل بدء مرحلة التصميم.', inline: true },
    { id: 'prompt-grill-me', number: '04', title: 'استجواب الفكرة (Grill Me)', purpose: 'استجواب كامل للفكرة قبل كتابة أي وثيقة.', librarySlug: 'prompt-01-grill-me-product-discovery' },
    { id: 'prompt-generate-prd', number: '05', title: 'توليد PRD بعد الاستجواب', purpose: 'تحويل مخرجات Grill Me إلى مسودة PRD منظمة.', librarySlug: 'prompt-02-generate-prd-after-grill-me' },
    { id: 'prompt-prd-review', number: '06', title: 'مراجعة PRD', purpose: 'البحث عن الثغرات والتناقضات في الوثيقة قبل اعتمادها.', librarySlug: 'prompt-03-prd-review' },
    { id: 'prompt-github-docs', number: '07', title: 'تهيئة توثيق GitHub', purpose: 'إعداد المستودع والملفات المرجعية للوثائق.', librarySlug: 'prompt-04-github-documentation-setup' },
    { id: 'prompt-user-flow', number: '08', title: 'نمذجة مسارات المستخدم', purpose: 'إخراج مخطط User Flow من نطاق MVP.', librarySlug: 'prompt-05-user-flow' },
    { id: 'prompt-use-case', number: '09', title: 'مخطط حالات الاستخدام', purpose: 'إخراج مخطط Use Case من الوثيقة المعتمدة.', librarySlug: 'prompt-07-use-case-diagram' },
    { id: 'prompt-erd-dbml', number: '10', title: 'مخطط ERD وDBML', purpose: 'إخراج ERD وتعريف DBML لنطاق MVP.', librarySlug: 'prompt-12-erd-dbml-mermaid' },
    { id: 'prompt-prd-example', number: '—', title: 'مثال مرحلي: التخطيط وPRD', purpose: 'نموذج جاهز لصياغة طلبات مرحلة التخطيط.', librarySlug: 'stage-example-prd-planning' },
    { id: 'prompt-review-template', number: '—', title: 'قالب المراجعة', purpose: 'قالب عام لمراجعة المخرجات قبل الاعتماد.', librarySlug: 'cheatsheet-b-review' },
  ],
  relatedGroups: [
    {
      title: 'الفكرة والمتطلبات',
      topicSlugs: ['project-idea-mvp', 'discovery-grill-me', 'prd-specification', 'srs'],
    },
    {
      title: 'إدارة الوثائق بالمستودع',
      topicSlugs: ['git-project-docs', 'github-docs-collaboration'],
    },
    {
      title: 'النمذجة والمسارات',
      topicSlugs: ['mermaid-syntax', 'user-flow-modeling', 'conceptual-domain-model', 'plantuml'],
    },
    {
      title: 'مخططات UML وقواعد البيانات',
      topicSlugs: ['use-case-diagram', 'activity-diagram', 'state-diagram', 'relational-erd-design', 'dbml-dbdiagram-io', 'sequence-diagram-modeling', 'class-diagram-design'],
    },
  ],
  previousTopicSlug: 'project-idea-mvp',
  nextTopicSlug: 'ui-ux-roles-navigation',
};
