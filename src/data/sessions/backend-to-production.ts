import type { LearningSession } from '@/src/types/session';

/* =========================================================================
 * SESSION: BACKEND → PRODUCTION
 * A guided three-hour practice session that composes topics 38–58.
 * It is intentionally NOT a topic and has no sequencePosition.
 * ========================================================================= */

export const sessionOverviewHtml = `
<section id="overview" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-badge-group">
    <span class="stage-tag">جلسة تطبيقية · 3 ساعات</span>
    <span class="step-pill">من عقد API إلى خدمة واحدة تعمل ومنشورة</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">لماذا هذه الجلسة؟</h2>
      <div class="step-subtitle">قراءة واحدة تربط Python وPostgreSQL وDjango أو FastAPI والاختبار والنشر دون تكرار المواضيع التفصيلية</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    أنهيتَ مسار الواجهة: صفحات تعمل، وبيانات تجريبية موسومة بوضوح، وخطة Frontend موثقة.
    هذه الجلسة تنقلك خطوة واحدة محسوبة إلى الخلف: تستخرج عقد API مما تحتاجه واجهتك فعلاً،
    تبني <strong>مسارًا واحدًا</strong> مع اختباره، تربطه بالواجهة، ثم تنشر <strong>خدمة واحدة</strong> وتوثق حالتها بصدق.
  </p>

  <div class="callout note my-6">
    <div class="callout-header">
      <span class="callout-icon">🧭</span>
      <span>قاعدة الجلسة: مسار واحد، إطار واحد، هدف نشر واحد</span>
    </div>
    <p class="leading-7">
      لن نبني API كاملًا، ولن نجرب Django وFastAPI معًا، ولن ننشر على أكثر من منصة.
      نختار مسارًا واحدًا يخدم أولوية الواجهة، وإطارًا واحدًا (Django أو FastAPI)، ووجهة نشر واحدة.
      التوسع يأتي لاحقًا بنفس الطريقة: مسار واحد في كل مرة، مع اختباره، ثم مراجعة.
    </p>
  </div>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">أهداف الجلسة</h3>
  <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
    <li>استخراج عقد API من احتياجات الواجهة الموثقة، لا من التخمين.</li>
    <li>تهيئة بيئة Python وقاعدة PostgreSQL مع إدارة أسرار صحيحة.</li>
    <li>اختيار إطار واحد وتبرير الاختيار بجملة واحدة قابلة للمراجعة.</li>
    <li>بناء مسار واحد بطبقات واضحة: عرض، خدمة، استعلام قراءة.</li>
    <li>كتابة اختبار واحد حقيقي للمسار قبل ربط الواجهة.</li>
    <li>ربط الواجهة بالمسار ومعالجة حالات الخطأ والتحميل بصراحة.</li>
    <li>نشر خدمة واحدة وتوثيق ما يعمل وما لم يُتحقق منه بعد.</li>
  </ul>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">ما الذي لا تعد به هذه الجلسة؟</h3>
  <div class="table-container my-4">
    <table class="data-table">
      <thead>
        <tr><th>ضمن نطاق الجلسة</th><th>خارج النطاق (له مواضيعه التفصيلية)</th></tr>
      </thead>
      <tbody>
        <tr><td>مسار API واحد مع اختبار واحد</td><td>بناء API كامل بكل مساراته</td></tr>
        <tr><td>إطار واحد تختاره وتبرره</td><td>مقارنة عملية كاملة بين إطارين</td></tr>
        <tr><td>مصادقة بسيطة موثقة الحدود</td><td>نظام RBAC كامل جاهز للإنتاج</td></tr>
        <tr><td>نشر خدمة واحدة والتحقق منها</td><td>بنية تحتية متعددة الخوادم وCI/CD كامل</td></tr>
        <tr><td>توثيق صادق لحالة النشر</td><td>ادعاء جاهزية إنتاجية لم تُختبر</td></tr>
      </tbody>
    </table>
  </div>

  <div class="callout warning">
    <div class="callout-header">
      <span class="callout-icon">⚠️</span>
      <span>«يعمل على جهازي» ليس نشرًا</span>
    </div>
    <p class="leading-7">
      النشر الذي تقبله هذه الجلسة هو رابط عام يعمل، مع توثيق ما تم التحقق منه فعلاً:
      هل جرّبت المسار من متصفح مختلف؟ هل راجعت سجلات الخدمة؟ هل لديك طريقة موثقة للتراجع؟
      إذا لم تتحقق من شيء، اكتب أنه لم يُتحقق منه؛ فهذا أمانة هندسية وليس نقصًا.
    </p>
  </div>
</section>
`;

export const sessionScheduleHtml = `
<section id="schedule" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">خطة الوقت — 3 ساعات</h2>
      <div class="step-subtitle">تسعون دقيقة بناء وتسعون دقيقة ربط ونشر وتحقق</div>
    </div>
  </div>

  <div class="table-container my-4">
    <table class="data-table">
      <thead>
        <tr><th>الوقت</th><th>المرحلة</th><th>المخرج المطلوب قبل الانتقال</th></tr>
      </thead>
      <tbody>
        <tr><td>0:00 – 0:25</td><td>عقد API من الواجهة</td><td>جدول مسارات موثق في <code>docs/API_CONTRACT.md</code></td></tr>
        <tr><td>0:25 – 0:50</td><td>البيئة وقاعدة البيانات</td><td>اتصال ناجح بقاعدة محلية وأسرار في <code>.env</code> غير متتبع</td></tr>
        <tr><td>0:50 – 1:30</td><td>مسار واحد مع اختباره</td><td>اختبار يمر محليًا على المسار المختار</td></tr>
        <tr><td>1:30 – 2:00</td><td>ربط الواجهة</td><td>الواجهة تعرض بيانات المسار مع حالة خطأ واضحة</td></tr>
        <tr><td>2:00 – 2:40</td><td>النشر</td><td>رابط عام يعمل للخدمة</td></tr>
        <tr><td>2:40 – 3:00</td><td>التحقق والتوثيق</td><td><code>docs/DEPLOYMENT_NOTES.md</code> بما تحقق وما لم يتحقق</td></tr>
      </tbody>
    </table>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    إذا تجاوزت مرحلة وقتها، لا تختصر التحقق؛ بل أجلّ المرحلة التالية.
    النمط المتكرر في هذه الجلسة: خطوة صغيرة، دليل، ثم الخطوة التالية.
  </p>
</section>
`;

export const sessionContractHtml = `
<section id="contract" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">1. عقد API من الواجهة، لا من التخمين</h2>
      <div class="step-subtitle">الواجهة هي العميل الأول للخادم، واحتياجها الموثق هو مصدر العقد</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    افتح مخرجات مسار الواجهة: <code>docs/FRONTEND_DATA_CONTRACTS.md</code> و<code>docs/PRD.md</code>.
    لكل شاشة تحتاج بيانات حية، سجل: ما البيانات؟ من يملكها؟ ما العملية (قراءة أم كتابة)؟ وما شكل الاستجابة المتوقع؟
    ثم اختر <strong>أبسط مسار يخدم أولوية واحدة</strong> ليكون مسار هذه الجلسة.
  </p>

  <div class="table-container my-4">
    <table class="data-table">
      <thead>
        <tr><th>حقل العقد</th><th>مثال موجز</th></tr>
      </thead>
      <tbody>
        <tr><td>المسار والطريقة</td><td dir="ltr"><code>GET /api/items/</code></td></tr>
        <tr><td>الغرض المرتبط بالواجهة</td><td>قائمة العناصر في صفحة الاستعراض</td></tr>
        <tr><td>المدخلات</td><td>معاملات ترشيح اختيارية موثقة</td></tr>
        <tr><td>شكل الاستجابة</td><td>مصفوفة عناصر بحقول محددة وأنواعها</td></tr>
        <tr><td>حالات الخطأ</td><td>400 لمدخل غير صالح، 401 لغير المصادق عند الحاجة</td></tr>
        <tr><td>الصلاحية المطلوبة</td><td>علني / مستخدم مسجل / دور محدد</td></tr>
      </tbody>
    </table>
  </div>

  <div class="callout tip">
    <div class="callout-header">
      <span class="callout-icon">💡</span>
      <span>معيار اختيار المسار الأول</span>
    </div>
    <p class="leading-7">
      اختر مسار قراءة بسيطًا ما أمكن: يخدم شاشة واحدة، لا يتطلب صلاحيات معقدة، وله نجاح وفشل واضحان.
      مسار الكتابة الأول يأتي بعد أن ترى دورة كاملة (بناء، اختبار، ربط، نشر) على مسار قراءة.
    </p>
  </div>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">برومبت: استخراج عقد API من الواجهة</h3>
  <div class="code-container" id="prompt-api-contract">
    <div class="code-header">
      <span class="code-lang">Prompt</span>
      <button class="copy-btn" type="button">نسخ</button>
    </div>
    <pre class="code-content"><code>أنت مهندس Backend. اقرأ الملفات التالية فقط: docs/PRD.md وdocs/FRONTEND_DATA_CONTRACTS.md وdocs/UX_BLUEPRINT.md إن وُجد.

المطلوب:
1. استخرج قائمة بكل احتياج بيانات حيّة ذُكر في هذه الملفات، مع مرجع السطر أو القسم لكل احتياج.
2. لكل احتياج، اقترح مسار API واحدًا (الطريقة، المسار، المدخلات، شكل الاستجابة، حالات الخطأ).
3. ميّز بوضوح بين: احتياج موثق صراحة، واستنتاج منك يحتاج تأكيدي.
4. اقترح أبسط مسار قراءة أبدأ به، مع سبب الاختيار في جملة واحدة.

القيود:
- لا تكتب أي كود تنفيذي في هذه الخطوة.
- لا تخترع حقولًا أو قواعد عمل غير موجودة في الملفات.
- أي تعارض بين الملفات سجّله كسؤال قرار ولا تحسمه بصمت.</code></pre>
  </div>

  <p class="leading-8 text-[var(--text-muted)] mt-4">
    راجع الناتج بنفسك: كل مسار يجب أن يرتبط باحتياج واجهة موثق، وأي استنتاج يحتاج قرارًا منك قبل اعتماده.
    وثّق العقد النهائي في <code>docs/API_CONTRACT.md</code> قبل كتابة أي كود.
  </p>
</section>
`;

export const sessionFoundationHtml = `
<section id="foundation" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">2. البيئة وقاعدة البيانات والأسرار</h2>
      <div class="step-subtitle">تهيئة قابلة للتكرار: بيئة افتراضية، اتصال موثق، وأسرار خارج المستودع</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    قبل أي إطار، ثبّت الأساس: بيئة Python معزولة (<code>venv</code>)، وتثبيت PostgreSQL أو الاتصال بقاعدة موجودة،
    وملف <code>.env</code> مدرج في <code>.gitignore</code> قبل وضع أي سر فيه.
    الموضوعان التفصيليان <strong>38</strong> و<strong>39</strong> يغطيان هذه الخطوات أمرًا أمرًا؛ هنا نثبت القواعد غير القابلة للتفاوض:
  </p>

  <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 my-4">
    <li>لا يُكتب أي سر في الكود أو في ملف متتبع؛ التحقق يكون بـ<code>git status</code> قبل أول Commit.</li>
    <li>الاتصال بقاعدة البيانات يُختبر بأمر موثق نجاحه أو فشله، لا بافتراض أنه يعمل.</li>
    <li>كلمة مرور قاعدة التطوير المحلية تختلف عن أي قاعدة منشورة لاحقًا.</li>
    <li>إذا تعذرت خطوة (صلاحيات تثبيت، منفذ مشغول)، وثّق العائق والبديل الذي اخترته بدل تجاوزه بصمت.</li>
  </ul>

  <div class="callout danger">
    <div class="callout-header">
      <span class="callout-icon">🚫</span>
      <span>خطأ شائع: نسخ ملف .env إلى المستودع</span>
    </div>
    <p class="leading-7">
      أكثر تسريبات الأسرار في مشاريع الطلاب تأتي من Commit مبكر قبل إضافة <code>.env</code> إلى <code>.gitignore</code>.
      رتّب المنع قبل الحاجة: أنشئ <code>.gitignore</code> أولاً، ثم <code>.env</code>، ثم تحقق بـ<code>git status</code> أن الملف غير ظاهر.
    </p>
  </div>

  <div class="callout tip">
    <div class="callout-header">
      <span class="callout-icon">🗄️</span>
      <span>قبل توسيع الجداول: راجع مخطط قاعدة البيانات</span>
    </div>
    <p class="leading-7">
      عندما يستقر النطاق المعتمد، أخرج مخطط <bdi dir="ltr">ERD</bdi> و<bdi dir="ltr">DBML</bdi> واطلب مراجعة الجودة قبل توسيع الجداول:
    </p>
    <div class="flex flex-col gap-1.5 mt-2">
      <a href="/prompts/prompt-12-erd-dbml-mermaid" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 12 كاملًا ←</a>
      <a href="/prompts/prompt-13-database-quality-review" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 13 كاملًا ←</a>
    </div>
  </div>
</section>

<section id="framework" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">3. اختيار إطار واحد: Django أو FastAPI</h2>
      <div class="step-subtitle">الموضوعان 41 و42 بديلان مستقلان؛ اختر واحدًا وبرره ولا تجمع بينهما</div>
    </div>
  </div>

  <div class="table-container my-4">
    <table class="data-table">
      <thead>
        <tr><th>معيار الاختيار</th><th>يميل إلى Django</th><th>يميل إلى FastAPI</th></tr>
      </thead>
      <tbody>
        <tr><td>حاجة المشروع</td><td>لوحة إدارة جاهزة ونماذج كاملة بسرعة</td><td>API خفيف سريع التطوير مع توثيق تلقائي</td></tr>
        <tr><td>خبرتك الحالية</td><td>تفضل بنية شاملة موجهة</td><td>تفضل التحكم الصريح بكل طبقة</td></tr>
        <tr><td>نمط التعلم</td><td>اتفاقيات جاهزة تقلل القرارات</td><td>قرارات صريحة تكشف التفاصيل</td></tr>
      </tbody>
    </table>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    اكتب قرارك في <code>docs/API_CONTRACT.md</code> بجملة واحدة: «اخترت X لأن Y».
    الجملة ليست شكلية؛ عند المراجعة ستقيس قراراتك اللاحقة عليها. التبديل منتصف الجلسة يعني البدء من جديد،
    لذلك القرار هنا قرار التزام.
  </p>
</section>
`;

export const sessionEndpointHtml = `
<section id="endpoint" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">4. مسار واحد بطبقات واضحة، مع اختباره</h2>
      <div class="step-subtitle">الموضوعان 43 و44: الصلاحيات بحدود موثقة، وفصل العرض عن الخدمة عن الاستعلام</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    نفّذ المسار المختار بثلاث طبقات: <strong>العرض</strong> (استقبال الطلب والرد)،
    و<strong>الخدمة</strong> (منطق العمل والمعاملات)، و<strong>المحدد/الاستعلام</strong> (قراءة البيانات).
    هذا الفصل من موضوع Services وSelectors وهو ما يجعل الاختبار ممكنًا:
    تختبر الخدمة دون خادم، وتختبر المسار عبر خادم اختبار.
  </p>

  <div class="callout note my-4">
    <div class="callout-header">
      <span class="callout-icon">🔐</span>
      <span>الصلاحيات في هذه الجلسة</span>
    </div>
    <p class="leading-7">
      طبّق أبسط قاعدة صحيحة: إن كان المسار عامًا فوثّق أنه عام، وإن كان يتطلب مستخدمًا مسجلًا فطبّق الفحص فعلاً واختبر رفض غير المصادق.
      لا تدّعِ نظام أدوار كاملًا (RBAC) ما لم تختبره؛ موضوع 43 هو مرجعك عندما تحتاج الأدوار فعلاً.
    </p>
  </div>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">برومبت: تنفيذ مسار واحد مع اختباره</h3>
  <div class="code-container" id="prompt-single-endpoint">
    <div class="code-header">
      <span class="code-lang">Prompt</span>
      <button class="copy-btn" type="button">نسخ</button>
    </div>
    <pre class="code-content"><code>أنت مهندس Backend يعمل بحذر. اقرأ أولاً: docs/API_CONTRACT.md وهيكل المشروع الحالي.

المطلوب تنفيذ مسار واحد فقط من العقد المعتمد: [اذكر المسار هنا].
1. أنشئ طبقات المسار: العرض، الخدمة، والاستعلام، دون منطق عمل داخل العرض.
2. طبّق قاعدة الصلاحية الموثقة للمسار بالضبط، لا أكثر ولا أقل.
3. اكتب اختبارًا واحدًا يغطي: حالة النجاح، وحالة خطأ موثقة واحدة، ورفض غير المصادق إن كان المسار محميًا.
4. شغّل الاختبار فعلاً وألصق نتيجته الحقيقية.

القيود:
- لا تنفذ أي مسار آخر مهما بدا سهلًا.
- لا تغيّر مخطط قاعدة البيانات خارج ما يتطلبه هذا المسار، وأي تهجير يكون ملفًا مستقلًا قابلًا للمراجعة.
- إن نقصك قرار غير موثق في العقد، توقف واسأل بدل الافتراض.</code></pre>
  </div>

  <p class="leading-8 text-[var(--text-muted)] mt-4">
    لا تنتقل للربط قبل أن يمر الاختبار محليًا وتقرأ الكود بنفسك:
    هل العرض خالٍ من منطق العمل؟ هل حالات الخطأ تطابق العقد؟ هل التهجير محدود وقابل للتراجع؟
  </p>
</section>

<section id="integration" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">5. ربط الواجهة بالمسار</h2>
      <div class="step-subtitle">الموضوع 45: الطلبات والجلسات وحالات الخطأ كما تراها الواجهة</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    استبدل البيانات التجريبية في الشاشة المرتبطة بطلب حقيقي إلى المسار.
    أبقِ الحالات الثلاث صريحة في الواجهة: تحميل، خطأ مع رسالة مفهومة وإمكانية إعادة المحاولة، ونجاح.
    وثّق عنوان الخادم في متغير بيئة للواجهة، ولا تكتبه ثابتًا في الكود.
  </p>

  <div class="callout tip my-4">
    <div class="callout-header">
      <span class="callout-icon">💡</span>
      <span>تحقق يدوي سريع قبل الفحص الآلي</span>
    </div>
    <p class="leading-7">
      افتح أدوات المتصفح وراقب طلب الشاشة: هل يصل للمسار الصحيح؟ ما رمز الاستجابة؟ هل يطابق شكلها العقد؟
      ثم أطفئ الخادم وجرب: هل تظهر حالة الخطأ التي صممتها أم صفحة مكسورة؟
    </p>
  </div>
</section>
`;

export const sessionTestingHtml = `
<section id="testing" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">6. اختبار الرحلة المتكاملة</h2>
      <div class="step-subtitle">الموضوعان 46 و49: اختبر نجاح الواجهة وفشلها، ثم راجع جودة المجموعة قبل النشر</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    بعد نجاح المسار منفردًا وربطه بالواجهة، اختبر الرحلة كما يعيشها المستخدم:
    من فتح الشاشة إلى رؤية البيانات، ثم حالة الفشل (الخادم متوقف) وحالة البيانات الفارغة إن كانت ممكنة.
    سجّل لكل فحص: ما الذي جربته، وما النتيجة الفعلية، وما الذي لم تستطع فحصه ولماذا.
  </p>

  <div class="table-container my-4">
    <table class="data-table">
      <thead>
        <tr><th>الفحص</th><th>كيف تجريه</th><th>ما توثقه</th></tr>
      </thead>
      <tbody>
        <tr><td>اختبار المسار الآلي</td><td>أمر الاختبار في مشروع الخادم</td><td>الأمر والنتيجة الحقيقية</td></tr>
        <tr><td>رحلة النجاح</td><td>متصفح مع خادم يعمل</td><td>لقطة أو وصف لما ظهر</td></tr>
        <tr><td>رحلة الفشل</td><td>متصفح مع خادم متوقف</td><td>رسالة الخطأ المعروضة فعلاً</td></tr>
        <tr><td>فحوصات المشروع</td><td>الفحص الآلي المتاح في كل طرف</td><td>ما مر وما فشل وما تعذر</td></tr>
      </tbody>
    </table>
  </div>

  <div class="callout warning">
    <div class="callout-header">
      <span class="callout-icon">⚠️</span>
      <span>الفحص الذي لم يجرَ يُذكر صراحة</span>
    </div>
    <p class="leading-7">
      إذا تعذر تشغيل فحص (أداة غير مثبتة، بيئة ناقصة)، اكتب ذلك في ملاحظات التسليم.
      عبارة «لم يُفحص» الصادقة تحميك؛ عبارة «يعمل» غير الموثقة تكلفك عند أول عطل.
    </p>
  </div>
</section>
`;

export const sessionDeploymentHtml = `
<section id="deployment" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">7. نشر خدمة واحدة والتحقق منها</h2>
      <div class="step-subtitle">المواضيع 50–54: الحاوية عند الحاجة، والخادم عند اختياره، ووجهة نشر واحدة</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    النشر في هذه الجلسة يعني شيئًا واحدًا محددًا: الخدمة التي تخدم مسارك تعمل على رابط عام،
    متصلة بقاعدة بيانات منشورة، مع أسرارها في متغيرات بيئة المنصة لا في المستودع.
    الموضوع 54 هو المرجع التفصيلي لخطوات النشر وربط قاعدة البيانات؛ هنا نثبت قرارات الحدود:
  </p>

  <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 my-4">
    <li><strong>Docker أو لا Docker؟</strong> موضوع 50 مشروط بالحاجة: إن كانت منصة النشر تبني من المصدر مباشرة، لا تضف حاوية لمجرد أنها متاحة.</li>
    <li><strong>خادم Linux خاص؟</strong> موضوع 51 اختيار تشغيلي، ليس متطلبًا؛ منصة مُدارة تكفي لهذه الجلسة.</li>
    <li><strong>قاعدة البيانات المنشورة منفصلة</strong> عن قاعدة تطويرك المحلية، وبياناتها لا تُنسخ من بياناتك الشخصية.</li>
    <li><strong>وجهة واحدة</strong>: اختر منصة نشر واحدة ووثّق اختيارك؛ المقارنة بين المنصات تبقى قراءة نظرية في مواضيعها.</li>
  </ul>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">برومبت: فحص جاهزية النشر</h3>
  <div class="code-container" id="prompt-deploy-readiness">
    <div class="code-header">
      <span class="code-lang">Prompt</span>
      <button class="copy-btn" type="button">نسخ</button>
    </div>
    <pre class="code-content"><code>أنت مراجع نشر مستقل. افحص مستودع المشروع قبل أول نشر للخدمة.

افحص وافصل كل بند: جاهز / غير جاهز مع الدليل:
1. لا أسرار في الملفات المتتبعة (ابحث عن أنماط المفاتيح وكلمات المرور، واذكر الملف والسطر عند أي شك).
2. .gitignore يغطي .env ومجلدات البيئة الافتراضية والمخرجات المؤقتة.
3. إعدادات الإنتاج تفرض وضع عدم التصحيح (DEBUG معطل) ومضيفين مسموحين صحيحين.
4. الاعتماديات مثبتة بإصدارات محددة وملف القفل محدث.
5. أمر التشغيل وأمر التهجير موثقان في README أو ملف نشر.
6. قاعدة البيانات المنشورة مستقلة عن المحلية وبيان صلاحية وصولها.

القيود:
- لا تعدّل أي ملف؛ هذه مراجعة قراءة فقط.
- أي بند لا تستطيع التحقق منه من المستودع وحده، صنّفه «يحتاج فحصًا يدويًا» واذكر كيف يُفحص.</code></pre>
  </div>

  <div class="callout danger my-4">
    <div class="callout-header">
      <span class="callout-icon">🚫</span>
      <span>قبل الضغط على زر النشر</span>
    </div>
    <p class="leading-7">
      أي بند «غير جاهز» في فحص الأسرار أو وضع التصحيح يعني: لا نشر.
      أصلحه أولاً، ثم أعد الفحص. النشر بسر مكشوف خطأ لا يُصحح بحذف Commit لاحق؛ السر يُلغى ويُستبدل.
    </p>
  </div>

  <h3 class="text-xl font-black text-[var(--text-main)] mt-8 mb-3">التحقق بعد النشر</h3>
  <p class="leading-8 text-[var(--text-muted)]">
    بعد أول نشر ناجح، تحقق من ثلاثة أشياء ووثّقها: المسار يستجيب من شبكة مختلفة عن جهازك (جوال على بيانات مثلًا)،
    سجلات الخدمة تُقرأ وتظهر الطلبات، ولديك طريقة معروفة للتراجع (إعادة نشر النسخة السابقة).
    سجّل النتائج في <code>docs/DEPLOYMENT_NOTES.md</code> بصيغة: تحقق / لم يتحقق / تعذر، مع السبب.
  </p>
</section>

<section id="operations" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">8. التشغيل بعد النشر</h2>
      <div class="step-subtitle">الموضوع 55: أبسط نسخة صحيحة من المراقبة والنسخ الاحتياطي والتراجع</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    لا تحتاج في هذه المرحلة منظومة مراقبة كاملة. تحتاج ثلاثة قرارات موثقة:
    أين تُقرأ السجلات عند العطل؟ كيف يُؤخذ نسخ احتياطي من قاعدة البيانات ومتى؟ وكيف تُرجع النسخة السابقة من الخدمة؟
    اكتبها في <code>docs/DEPLOYMENT_NOTES.md</code> كإجراءات قابلة للتنفيذ، لا كنوايا.
  </p>

  <div class="callout tip my-4">
    <div class="callout-header">
      <span class="callout-icon">💡</span>
      <span>اختبار التراجع هو الدليل الوحيد على التراجع</span>
    </div>
    <p class="leading-7">
      خطة تراجع لم تُجرب هي أمنية. جرّب مرة واحدة على الأقل: أعد نشر النسخة السابقة وتأكد أن المسار يعود للعمل،
      ووثّق أن التجربة نجحت أو ما تعذر فيها.
    </p>
  </div>
</section>
`;

export const sessionClosingHtml = `
<section id="checklist" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">قائمة فحص الاعتماد</h2>
      <div class="step-subtitle">فحص ذاتي صادق: علّم فقط ما لديك دليل عليه</div>
    </div>
  </div>

  <div class="checklist-card">
    <label class="checklist-item"><input type="checkbox" /><span>عقد API موثق في <code>docs/API_CONTRACT.md</code> ومرتبط باحتياجات الواجهة.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>قرار الإطار مكتوب بجملة واحدة قابلة للمراجعة.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>لا أسرار في الملفات المتتبعة، وتم التحقق بـ<code>git status</code> وفحص الجاهزية.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>المسار منفذ بثلاث طبقات: عرض وخدمة واستعلام.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>اختبار المسار يمر محليًا ويغطي النجاح وحالة خطأ موثقة.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>قاعدة صلاحية المسار مطبقة ومختبرة كما وثقت بالضبط.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>الواجهة تعرض بيانات المسار مع حالات تحميل وخطأ صريحة.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>الخدمة منشورة على رابط عام وتم التحقق منها من شبكة أخرى.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>وضع التصحيح معطل في الإنتاج والمضيفون المسموحون صحيحون.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>السجلات والنسخ الاحتياطي والتراجع موثقة، وتجربة التراجع مسجلة نتيجتها.</span></label>
    <label class="checklist-item"><input type="checkbox" /><span>كل ما لم يُتحقق منه مكتوب صراحة في <code>docs/DEPLOYMENT_NOTES.md</code>.</span></label>
  </div>
</section>

<section id="assignment" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">التكليف العملي</h2>
      <div class="step-subtitle">دورة واحدة كاملة على مشروعك: عقد، مسار، ربط، نشر، تحقق</div>
    </div>
  </div>

  <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 my-4">
    <li>استخرج عقد API من وثائق واجهتك واعتمد مسار قراءة واحدًا، ووثّقه في <code>docs/API_CONTRACT.md</code>.</li>
    <li>هيّئ البيئة وقاعدة البيانات مع حماية الأسرار، ووثّق أي عائق وبديله.</li>
    <li>اختر إطارًا واحدًا واكتب تبرير الاختيار بجملة واحدة.</li>
    <li>نفّذ المسار بثلاث طبقات مع اختبار يمر، ولا تضف مسارًا ثانيًا.</li>
    <li>اربط شاشة واحدة بالمسار مع حالات التحميل والخطأ والنجاح.</li>
    <li>أجرِ فحص جاهزية النشر وعالج كل بند غير جاهز قبل المتابعة.</li>
    <li>انشر الخدمة على وجهة واحدة وتحقق منها من شبكة مختلفة.</li>
    <li>وثّق السجلات والنسخ الاحتياطي والتراجع، وجرب التراجع مرة واحدة.</li>
    <li>أكمل <code>docs/DEPLOYMENT_NOTES.md</code>: ما تحقق، وما لم يتحقق، وما الخطوة التالية.</li>
  </ol>

  <div class="callout note">
    <div class="callout-header">
      <span class="callout-icon">📦</span>
      <span>معايير التسليم</span>
    </div>
    <ul class="list-disc list-inside space-y-1.5 text-sm leading-7">
      <li>عقد API معتمد ومرتبط باحتياجات موثقة.</li>
      <li>مسار واحد مع اختبار يمر ونتيجته مذكورة.</li>
      <li>رابط عام يعمل، مع توثيق التحقق وحدوده.</li>
      <li>ملاحظات نشر صادقة تذكر صراحة ما لم يُفحص.</li>
    </ul>
  </div>

  <p class="leading-8 text-[var(--text-muted)] mt-4">
    عند جاهزية التسليم، استخدم برومبت تسليم GitHub لخطة الـ<bdi dir="ltr">Commit</bdi> وملخص الـ<bdi dir="ltr">Pull Request</bdi>:
    <a href="/prompts/prompt-30-github-handoff" class="inline-block text-sm font-bold text-[var(--primary)] hover:underline">افتح البرومبت 30 كاملًا ←</a>
  </p>
</section>

<section id="summary" class="topic-section" style="scroll-margin-top:5.5rem">
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">الخلاصة</h2>
      <div class="step-subtitle">مسار واحد يعمل ومنشور بصدق خير من عشرة مسارات «شبه جاهزة»</div>
    </div>
  </div>

  <p class="leading-8 text-[var(--text-muted)]">
    خرجت من هذه الجلسة بدورة Backend كاملة مصغرة: عقد من احتياج حقيقي، مسار مع اختبار، ربط صادق بالواجهة،
    نشر متحقق منه، وتوثيق يفصل ما عمل عمّا لم يُفحص. كرر نفس الدورة لكل مسار جديد،
    وارجع للمواضيع 38–58 كلما احتجت العمق التفصيلي في أي خطوة.
  </p>

  <p class="leading-8 text-[var(--text-muted)] mt-4">
    الخطوة التالية بعد هذه الجلسة: موضوع 47 (هندسة أداء قاعدة البيانات) عندما تكبر البيانات،
    ثم موضوع 55 لتحويل ملاحظات التشغيل إلى Runbook كامل قبل عرض المشروع وتسليمه.
  </p>
</section>
`;

export const BACKEND_TO_PRODUCTION_SESSION: LearningSession = {
  slug: 'backend-to-production',
  route: '/learn/backend-to-production',
  title: 'من الواجهة الجاهزة إلى Backend منشور',
  subtitle: 'جلسة تطبيقية واحدة تربط Python وPostgreSQL وDjango أو FastAPI والاختبار والنشر من عقد API إلى خدمة تعمل',
  summary:
    'جلسة عملية من ثلاث ساعات تبدأ من مخرجات مسار الواجهة: تستخرج عقد API من احتياج الواجهة الموثق، تبني مسارًا واحدًا مع اختباره على إطار واحد تختاره، تربطه بالواجهة بحالات صريحة، ثم تنشر خدمة واحدة وتوثق ما تحقق وما لم يتحقق. الجلسة تجمع المواضيع 38–58 في قراءة واحدة دون تكرارها، وتترك لكل موضوع صفحته التفصيلية.',
  goal:
    'الخروج من الجلسة بعقد API معتمد، ومسار واحد منفذ بطبقات واضحة مع اختبار يمر، وواجهة مربوطة بحالات صريحة، وخدمة منشورة تم التحقق منها، وملاحظات نشر صادقة تذكر ما لم يُفحص.',
  durationLabel: '3 ساعات',
  levelLabel: 'متوسط إلى متقدم',
  scopeBadgeLabel: 'Backend والنشر',
  coverageBadgeLabel: 'تجمع المواضيع 38–58',
  sourceNote:
    'امتداد لمسار الواجهة وجلسة Stitch إلى Frontend، وتُكمل المسار نحو النشر والتسليم. لا تُغيّر ترتيب المواضيع ولا تضيف موضوعًا إلى مسار الـ58 موضوعًا.',
  outcomes: [
    'استخراج عقد API من احتياجات الواجهة الموثقة مع فصل الموثق عن المستنتج.',
    'تهيئة بيئة Python وPostgreSQL مع حماية الأسرار قبل أول Commit.',
    'اختيار إطار واحد وتبرير الاختيار بجملة قابلة للمراجعة.',
    'تنفيذ مسار واحد بثلاث طبقات: عرض وخدمة واستعلام، مع اختبار يمر.',
    'تطبيق قاعدة صلاحية المسار كما وثقت بالضبط واختبار رفض غير المصادق.',
    'ربط الواجهة بالمسار مع حالات تحميل وخطأ ونجاح صريحة.',
    'فحص جاهزية النشر ومعالجة الأسرار ووضع التصحيح قبل أي نشر.',
    'نشر خدمة واحدة والتحقق منها من شبكة أخرى وتوثيق التراجع.',
  ],
  prerequisites: [
    'إتمام مسار الواجهة أو ما يعادله: صفحات تعمل ببيانات تجريبية موسومة، ووثائق PRD وعقود بيانات الواجهة.',
    'مستودع مشروع مربوط بـGitHub تملك صلاحية التعديل عليه.',
    'إمكانية تثبيت Python وPostgreSQL محليًا، أو الوصول إلى بدائل موثقة (الموضوعان 38 و39 يفصّلان الخيارات).',
    'حساب على منصة نشر واحدة تختارها؛ لا حاجة لخادم Linux خاص في هذه الجلسة.',
  ],
  deliverables: [
    'docs/API_CONTRACT.md',
    'مسار API واحد منفذ مع اختبار يمر',
    'شاشة واحدة مربوطة بالمسار بحالات صريحة',
    'رابط عام يعمل للخدمة',
    'docs/DEPLOYMENT_NOTES.md',
  ],
  tableOfContents: [
    { id: 'overview', title: 'لماذا هذه الجلسة؟' },
    { id: 'schedule', title: 'خطة الوقت — 3 ساعات' },
    { id: 'contract', title: 'عقد API من الواجهة' },
    { id: 'foundation', title: 'البيئة وقاعدة البيانات والأسرار' },
    { id: 'framework', title: 'اختيار إطار واحد' },
    { id: 'endpoint', title: 'مسار واحد مع اختباره' },
    { id: 'integration', title: 'ربط الواجهة بالمسار' },
    { id: 'testing', title: 'اختبار الرحلة المتكاملة' },
    { id: 'deployment', title: 'نشر خدمة واحدة والتحقق' },
    { id: 'operations', title: 'التشغيل بعد النشر' },
    { id: 'checklist', title: 'قائمة فحص الاعتماد' },
    { id: 'assignment', title: 'التكليف العملي' },
    { id: 'summary', title: 'الخلاصة' },
  ],
  checklist: [
    'عقد API موثق في docs/API_CONTRACT.md ومرتبط باحتياجات الواجهة.',
    'قرار الإطار مكتوب بجملة واحدة قابلة للمراجعة.',
    'لا أسرار في الملفات المتتبعة، وتم التحقق بـgit status وفحص الجاهزية.',
    'المسار منفذ بثلاث طبقات: عرض وخدمة واستعلام.',
    'اختبار المسار يمر محليًا ويغطي النجاح وحالة خطأ موثقة.',
    'قاعدة صلاحية المسار مطبقة ومختبرة كما وثقت بالضبط.',
    'الواجهة تعرض بيانات المسار مع حالات تحميل وخطأ صريحة.',
    'الخدمة منشورة على رابط عام وتم التحقق منها من شبكة أخرى.',
    'وضع التصحيح معطل في الإنتاج والمضيفون المسموحون صحيحون.',
    'السجلات والنسخ الاحتياطي والتراجع موثقة، وتجربة التراجع مسجلة نتيجتها.',
    'كل ما لم يُتحقق منه مكتوب صراحة في docs/DEPLOYMENT_NOTES.md.',
  ],
  assignment: [
    'استخراج عقد API من وثائق الواجهة واعتماد مسار قراءة واحد وتوثيقه.',
    'تهيئة البيئة وقاعدة البيانات مع حماية الأسرار وتوثيق العوائق وبدائلها.',
    'اختيار إطار واحد وكتابة تبرير الاختيار بجملة واحدة.',
    'تنفيذ المسار بثلاث طبقات مع اختبار يمر دون إضافة مسار ثانٍ.',
    'ربط شاشة واحدة بالمسار مع حالات التحميل والخطأ والنجاح.',
    'إجراء فحص جاهزية النشر ومعالجة كل بند غير جاهز.',
    'نشر الخدمة على وجهة واحدة والتحقق منها من شبكة مختلفة.',
    'توثيق السجلات والنسخ الاحتياطي والتراجع وتجربة التراجع مرة واحدة.',
    'إكمال docs/DEPLOYMENT_NOTES.md بما تحقق وما لم يتحقق والخطوة التالية.',
  ],
  deliveryCriteria: [
    'عقد API معتمد ومرتبط باحتياجات موثقة.',
    'مسار واحد مع اختبار يمر ونتيجته مذكورة.',
    'رابط عام يعمل، مع توثيق التحقق وحدوده.',
    'ملاحظات نشر صادقة تذكر صراحة ما لم يُفحص.',
  ],
  htmlContent: [
    sessionOverviewHtml,
    sessionScheduleHtml,
    sessionContractHtml,
    sessionFoundationHtml,
    sessionEndpointHtml,
    sessionTestingHtml,
    sessionDeploymentHtml,
    sessionClosingHtml,
  ].join('\n'),
  prompts: [
    { id: 'prompt-api-contract', number: '01', title: 'استخراج عقد API من الواجهة', purpose: 'تحويل احتياجات الواجهة الموثقة إلى مسارات مرشحة مع فصل الموثق عن المستنتج.', inline: true },
    { id: 'prompt-single-endpoint', number: '02', title: 'تنفيذ مسار واحد مع اختباره', purpose: 'بناء المسار المعتمد بثلاث طبقات مع اختبار يمر، دون توسيع النطاق.', inline: true },
    { id: 'prompt-deploy-readiness', number: '03', title: 'فحص جاهزية النشر', purpose: 'مراجعة قراءة فقط للأسرار ووضع التصحيح والاعتماديات قبل أول نشر.', inline: true },
    { id: 'prompt-erd', number: '04', title: 'مراجعة مخطط قاعدة البيانات', purpose: 'إخراج ERD وDBML للنطاق المعتمد قبل توسيع الجداول.', librarySlug: 'prompt-12-erd-dbml-mermaid' },
    { id: 'prompt-db-review', number: '05', title: 'مراجعة جودة قاعدة البيانات', purpose: 'مراجعة الاتساق والتطبيع والفهارس مقابل PRD.', librarySlug: 'prompt-13-database-quality-review' },
    { id: 'prompt-backend-example', number: '—', title: 'مثال مرحلي: Backend وAPI', purpose: 'نموذج جاهز لصياغة طلب بناء مسار في مشروع الطالب.', librarySlug: 'stage-example-backend-api' },
    { id: 'prompt-security-example', number: '—', title: 'مثال مرحلي: الأمن', purpose: 'نموذج لمراجعة الأمن والأسرار قبل النشر.', librarySlug: 'stage-example-security' },
    { id: 'prompt-deployment-example', number: '—', title: 'مثال مرحلي: النشر', purpose: 'نموذج لطلبات خطوات النشر والتحقق منه.', librarySlug: 'stage-example-deployment' },
    { id: 'prompt-review', number: '—', title: 'قالب المراجعة', purpose: 'قالب عام لمراجعة المخرجات قبل الاعتماد.', librarySlug: 'cheatsheet-b-review' },
    { id: 'prompt-handoff', number: '—', title: 'تسليم GitHub', purpose: 'خطة Commit وملخص Pull Request للتسليم.', librarySlug: 'prompt-30-github-handoff' },
  ],
  relatedGroups: [
    {
      title: 'تأسيس الخادم والعقود',
      topicSlugs: ['python-backend-foundation', 'postgresql-database-setup', 'backend-architecture-api-contracts'],
    },
    {
      title: 'إطار العمل والأمان والطبقات',
      topicSlugs: ['django-backend', 'fastapi-backend', 'auth-permissions', 'services-selectors'],
    },
    {
      title: 'الربط والاختبار والجودة',
      topicSlugs: ['frontend-backend-integration', 'full-stack-journey-testing', 'database-performance-engineering', 'redis-optional-infrastructure', 'integrated-project-qa'],
    },
    {
      title: 'النشر والتشغيل والتسليم',
      topicSlugs: ['docker-container-workflow', 'linux-server-operations', 'vercel-frontend-deployment', 'netlify-frontend-deployment', 'backend-database-deployment', 'project-operations-runbook', 'project-handoff-package', 'project-demo-day', 'project-portfolio-entry'],
    },
  ],
  previousTopicSlug: 'frontend-incremental-implementation',
  nextTopicSlug: 'python-backend-foundation',
};
