import { MERMAID_MEANING_EXAMPLES, mermaidMeaningCodeHtml, mermaidMeaningDataUrl } from '@/src/data/mermaidMeaningExamples';
import { BORROW_HUB_PICKUP_WINDOW } from '@/src/data/borrowHubPickupWindow';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 07: Mermaid Syntax & Renderer Usage
 * Sequence Position: 7
 * ========================================================================= */
export const topic07Html = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-07-mermaid" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 07 · المحطة الأساسية</span>
    <span class="step-pill">أدوات الرسم والنمذجة الهندسية</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">صيغة Mermaid ومحرك التصيير في المتصفح</h2>
      <div class="step-subtitle">كتابة المخططات الهندسية ككود نصي قابل للإصدار والمراجعة والتصيير المباشر</div>
    </div>
  </div>

  <!-- 1. Why Diagrams as Code -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. فلسفة المخططات ككود (Diagrams as Code)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في مسار هندسة البرمجيات المنضبطة، نتجنب استخدام الصور الثابتة (PNG / JPG) لتوثيق بنية النظام؛ فالصور الثابتة <strong>تفقد سياقها سريعاً</strong>، وتتعذر مراجعتها في طلبات السحب (Pull Requests)، ولا يمكن تتبع تاريخ تعديلاتها عبر Git.
      الحل الهندسي المعتمد هو <strong>Diagrams as Code</strong> بواسطة <code>Mermaid.js</code>: نكتب المخطط كنص برمجي بسيط داخل ملفات <code>Markdown</code>، فيقوم المتصفح أو بيئة التطوير بتصييره فورياً إلى رسم بياني تفاعلي.
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>المعيار الهندسي</th>
            <th>الصور النقطية التقليدية (Images)</th>
            <th>مخططات ككود نصي (Mermaid.js)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>التخزين والإصدار في Git</strong></td>
            <td>ملفات ثنائية ضخمة لا تظهر الفروق بين الإصدارات (No Diff)</td>
            <td>نص خالص خفيف يُظهر سطر التعديل بدقة متناهية (Git Diff)</td>
          </tr>
          <tr>
            <td><strong>المراجعة في Pull Requests</strong></td>
            <td>تتطلب إعادة تصدير الصورة ورفعها مجدداً</td>
            <td>مراجعة نصية فورية مباشرة بجانب التوثيق والكود</td>
          </tr>
          <tr>
            <td><strong>التحديث والتعديل</strong></td>
            <td>معقد، يتطلب ملف المصدر الأصلي والبرنامج الرسومي</td>
            <td>تعديل سطر واحد في ملف Markdown بنقرة زر واحدة</td>
          </tr>
          <tr>
            <td><strong>التصيير (Rendering)</strong></td>
            <td>ثابت ولا يدعم الثيم المظلم أو التكبير عالي الدقة</td>
            <td>ناقل شعاعي (SVG) متجاوب يدعم Dark Mode والتكبير غير المحدود</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 2. Core Mermaid Syntax -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. الصيغ الأساسية والأشكال في Mermaid</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تبدأ صياغة المخطط في Mermaid بتحديد نوعه واتجاهه. أكثر الأنواع استخداماً في مرحلة التحليل الأولي هما:
      <code>flowchart TD</code> (من الأعلى إلى الأسفل - Top-Down) لمسارات العمليات والقرارات، و<code>flowchart LR</code> (من اليسار إلى اليمين - Left-to-Right) للنماذج المفاهيمية والهيكلية.
    </p>

    <!-- Syntax Table -->
    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الشكل الهندسي</th>
            <th>صيغة الكود في Mermaid</th>
            <th>الاستخدام الشائع في المسار</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>مستطيل قياسي (Box)</strong></td>
            <td><code>id["نص الخطوة أو المفهوم"]</code></td>
            <td>الخطوات الإجرائية، مفاهيم العمل، الشاشات</td>
          </tr>
          <tr>
            <td><strong>معين القرار (Decision)</strong></td>
            <td><code>cond{"شرط القرار أو الفحص؟"}</code></td>
            <td>نقاط الفحص الشرطي (نعم / لا، نجاح / فشل)</td>
          </tr>
          <tr>
            <td><strong>مستطيل دائري الحواف (Rounded)</strong></td>
            <td><code>node("إجراء نظام أو حالة")</code></td>
            <td>العمليات التلقائية الداخلية وحالات النظام</td>
          </tr>
          <tr>
            <td><strong>شكل الملعب (Stadium)</strong></td>
            <td><code>start(["نقطة البداية / النهاية"])</code></td>
            <td>بداية الرحلة ونهايتها (Entry & Exit Points)</td>
          </tr>
          <tr>
            <td><strong>أسطوانة قاعدة بيانات (Cylinder)</strong></td>
            <td><code>db[("مخزن البيانات")]</code></td>
            <td>تمثيل مخازن البيانات وحفظ السجلات</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Copyable Mermaid Code Example -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Mermaid (flowchart TD) — مثال حي قابل للنسخ</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود Mermaid">نسخ</button>
      </div>
      <pre class="code-content"><code>flowchart TD
    Start(["بدء: تصفح المعدات"]) --&gt; CheckAuth{"هل الطالب مسجل ومعتمد؟"}
    CheckAuth -- نعم --&gt; Browse["عرض قائمة المعدات المتاحة"]
    CheckAuth -- لا --&gt; RedirectLogin["توجيه لصفحة تسجيل الدخول"]
    Browse --&gt; SelectItem["اختيار معدة وطلب استعارة"]
    SelectItem --&gt; Finish(["نهاية مرحلة الاختيار"])</code></pre>
    </div>
  </div>

  <!-- 3. RTL / LTR Directionality Rules -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. قواعد الاتجاهية: عربي RTL مقابل كود LTR</h3>
    <div class="callout tip">
      <div class="callout-header">
        <span class="callout-icon">💡</span>
        <span>قاعدة ذهبية للاتجاهات</span>
      </div>
      <p>
        شرح المخطط والتوثيق والتحليل يكتب دائماً باللغة العربية باتجاه <strong>RTL (من اليمين إلى اليسار)</strong> لضمان سلامة القراءة والفهم.
        بينما تُكتب كتل أكواد Mermaid دائماً باتجاه <strong>LTR (من اليسار إلى اليمين)</strong> داخل وسوم <code>dir="ltr"</code> وكتل كود <code>\`\`\`mermaid</code>؛ لضمان عدم انقلاب الأسهم الشرطية وتناسق علامات التنصيص والأقواس.
      </p>
    </div>
  </div>

  <!-- 4. Rendering Engine & Error Handling -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. محرك التصيير المحلي ومعالجة أخطاء الصياغة (Error Handling)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يعالج عارض المخططات المدمج نص المخطط داخل المتصفح بواسطة مكتبة <code>mermaid.render()</code> ولا يحتاج إرسال كود المخطط إلى خدمة تصيير خارجية. تحميل الصفحة والمكتبة لأول مرة يحتاج اتصالًا إذا لم تكن محفوظة؛ هذه الخاصية لا تعني أن كل أجزاء الموقع بلا طلبات شبكة.
      إذا احتوى كود Mermaid على خطأ صياغي (Syntax Error) مثل قوس غير مغلق أو سهم مكسور، يتعامل المحرك بحصافة:
      <strong>يُظهر تنبيهاً موضعياً واضحاً يحدد سبب الخطأ دون تعطيل الصفحة أو كسر قراءة بقية الدرس</strong>.
    </p>

    <!-- Error Demo Callout -->
    <div class="rounded-2xl border border-rose-300 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/20 p-5 my-4">
      <div class="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-bold mb-2">
        <span>⚠️</span>
        <span>كيف يعرض النظام أخطاء الصياغة دون تعطيل القراءة؟</span>
      </div>
      <p class="text-xs sm:text-sm text-rose-900 dark:text-rose-200 leading-6">
        عند حدوث خطأ نحوي في الكود (مثل نسيان علامة تنصيص <code>["نص</code>)، يلتقط العارض الخطأ في كتلة <code>try / catch</code> ويعرض رسالة الخطأ الموضعية التالية، مع إبقاء أزرار التنقل والدروس المحيطة قابلة للقراءة تماماً:
      </p>
      <div class="mt-3 p-3 rounded-xl bg-slate-900 text-rose-400 font-mono text-xs border border-rose-700/50" dir="ltr">
        تعذر تصيير المخطط: Parse error on line 2: ... Unclosed quotation mark
      </div>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="mermaid-meaning-review-example">
    <h4 id="mermaid-meaning-review-example" class="text-lg font-black">تجربة: المخطط اتصيّر، بس هل القرار صحيح؟</h4>
    <p class="mt-2 leading-7">نفترض قاعدة تدريبية في تطبيق حجز مواعيد: عندما يتحقق النظام من الوقت المختار، إذا كان متاحًا يعرض خيار المتابعة، وإذا لم يكن متاحًا يعرض سبب عدم التوفّر. لا نعني أن الحجز تم فعليًا، ولا نقرر أولوية وصول طلبين.</p>
    <p class="mt-2 leading-7">اقرأ الأمثلة الثلاثة وتوقّع النتيجة قبل المعاينة. نزّل ملف المصدر أو انسخ كل مقطع منفصلًا إلى محرّر Mermaid يدعم flowchart. الملفات الثلاثة مقصودة كما هي: الأول يحتوي خطأ صياغة عمدًا. التنزيل لا يشغّل المصيّر. يمكنك مقارنتها على الورق دون اتصال أو معاينتها في محرّر محلي مثبت مسبقًا؛ هذه المقاطع لا تشغّل مصيّرًا تلقائيًا في الدرس. لا تلصق مخطط مشروع خاص في محرر خارجي بلا إذن.</p>
    <div class="mt-3 space-y-4">
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h5 class="font-bold">أ. صياغة مكسورة (Syntax)</h5>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header"><span class="code-lang">Mermaid · A · broken.mmd</span><button class="copy-btn" type="button" aria-label="نسخ مخطط A بخطأ صياغة">نسخ</button></div>
          <pre class="code-content"><code>${mermaidMeaningCodeHtml(MERMAID_MEANING_EXAMPLES[0])}</code></pre>
        </div>
        <p class="mt-2 no-print"><a href="${mermaidMeaningDataUrl(MERMAID_MEANING_EXAMPLES[0])}" download="${MERMAID_MEANING_EXAMPLES[0].filename}" aria-label="تنزيل مصدر المثال A: ${MERMAID_MEANING_EXAMPLES[0].filename}" class="inline-flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-md border border-[var(--border-color)] px-2 py-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">نزّل مصدر المثال A <bdi dir="ltr">${MERMAID_MEANING_EXAMPLES[0].filename}</bdi></a></p>
        <p class="text-sm leading-7">أي قوس ناقص؟ إذا فشل التصيير، سجّل خطأ الصياغة بحسب رسالة المحرّك وأصلحه قبل الحكم على اتجاه الأسهم.</p>
      </div>
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h5 class="font-bold">ب. صياغة صحيحة لكن مسار غير مطابق للقاعدة</h5>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header"><span class="code-lang">Mermaid · B · wrong-meaning.mmd</span><button class="copy-btn" type="button" aria-label="نسخ مخطط B بمعنى خاطئ">نسخ</button></div>
          <pre class="code-content"><code>${mermaidMeaningCodeHtml(MERMAID_MEANING_EXAMPLES[1])}</code></pre>
        </div>
        <p class="mt-2 no-print"><a href="${mermaidMeaningDataUrl(MERMAID_MEANING_EXAMPLES[1])}" download="${MERMAID_MEANING_EXAMPLES[1].filename}" aria-label="تنزيل مصدر المثال B: ${MERMAID_MEANING_EXAMPLES[1].filename}" class="inline-flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-md border border-[var(--border-color)] px-2 py-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">نزّل مصدر المثال B <bdi dir="ltr">${MERMAID_MEANING_EXAMPLES[1].filename}</bdi></a></p>
        <p class="text-sm leading-7">كل العقد موجودة، لكن تتبّع سهم No من عقدة القرار. هل يصل المستخدم إلى النتيجة المطلوبة؟</p>
      </div>
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h5 class="font-bold">ج. صياغة ومساران مطابقان للقاعدة التدريبية</h5>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header"><span class="code-lang">Mermaid · C · expected-meaning.mmd</span><button class="copy-btn" type="button" aria-label="نسخ مخطط C بالمسارين المتوقعين">نسخ</button></div>
          <pre class="code-content"><code>${mermaidMeaningCodeHtml(MERMAID_MEANING_EXAMPLES[2])}</code></pre>
        </div>
        <p class="mt-2 no-print"><a href="${mermaidMeaningDataUrl(MERMAID_MEANING_EXAMPLES[2])}" download="${MERMAID_MEANING_EXAMPLES[2].filename}" aria-label="تنزيل مصدر المثال C: ${MERMAID_MEANING_EXAMPLES[2].filename}" class="inline-flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-md border border-[var(--border-color)] px-2 py-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">نزّل مصدر المثال C <bdi dir="ltr">${MERMAID_MEANING_EXAMPLES[2].filename}</bdi></a></p>
        <p class="text-sm leading-7">قارن السطر الأخير في ب وج. عدد العقد والأسهم نفسه، والذي تغيّر هو وجهة مسار No.</p>
      </div>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">راجع توقّعك: أي مثال يجتاز أي فحص؟</summary>
      <ul class="list-disc space-y-2 ps-5 text-sm leading-7">
        <li><strong>أ:</strong> المتوقع فشل الصياغة، ولا نحكم على المعنى قبل إصلاح القوس.</li>
        <li><strong>ب:</strong> المتوقع نجاح التصيير، لكنه يوجّه No للمتابعة بدل عدم التوفّر. وجود عقدة Unavailable وحدها لا يعني أن الفرع يصل إليها.</li>
        <li><strong>ج:</strong> المتوقع نجاح التصيير ومطابقة هذين المسارين للقاعدة التدريبية المحددة. هذا لا يثبت وجود حجز فعلي أو صحة API أو سلامة التزامن.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/diagrams/README.md</code></bdi> اربط كل قرار بمصدره في PRD أو SRS، ودوّن إصدار المحرّك ونتيجة المعاينة الفعلية (أو لم تُشغّل) ونتيجة مراجعة كل مسار بشكل مستقل. إذا لم يحسم المصدر النتيجة، سجّل سؤالًا مفتوحًا بدل تعديل السهم بالتخمين. ليس كل مخطط صالح للتصيير صالحًا للاعتماد.</p>
    <!-- reader-example-return:mermaid-meaning-review-example -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="mermaid-node-identity-proof">
    <h4 id="mermaid-node-identity-proof" class="text-lg font-black">تجربة Mermaid: نفس المعرّف، هل هما عقدتان؟</h4>
    <p class="mt-2 leading-7">في رحلة تدريبية مستقلة، الطالب يراجع مسودته ثم يرسل الطلب، والمسؤول يراجع الطلب المرسل ثم يسجل قراره. المراجعتان عمليتان مختلفتان. في Mermaid معرّف العقدة (مثل <bdi dir="ltr">Review</bdi>) غير النص داخل الشكل. إذا تكرر المعرّف في flowchart فهو مرجع للعقدة نفسها؛ وإذا عُرّف نصها أكثر من مرة، يستخدم المحرك النص الأخير.</p>
    <p class="mt-2 leading-7">انسخ كل مقطع على حدة إلى محرّر Mermaid محلي مثبت مسبقًا. قبل المعاينة توقّع عدد العقد ومسار الأسهم من الفتح إلى تسجيل القرار. لا يوجد ملف تنزيل مستقل أو تشغيل تلقائي لهذين المقطعين؛ لا تضع مخططات مشروعك الخاصة في محرّر خارجي دون إذن.</p>
    <div class="mt-3 space-y-4">
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h5 class="font-bold">أ. مراجعتان بنفس المعرّف</h5>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header"><span class="code-lang">Mermaid · A · repeated node ID</span><button class="copy-btn" type="button" aria-label="نسخ مخطط المعرّف المكرر">نسخ</button></div>
          <pre class="code-content"><code>flowchart TD
    Open["فتح المسودة"] --&gt; Review["مراجعة الطالب"]
    Review --&gt; Submit["إرسال الطلب"]
    Submit --&gt; Review["مراجعة المسؤول"]
    Review --&gt; Record["تسجيل القرار"]</code></pre>
        </div>
        <p class="text-sm leading-7">هل ترى صندوقين للمراجعة أم صندوقًا واحدًا؟ لو اتبعت سهم <bdi dir="ltr">Review → Record</bdi> مباشرة بعد فتح المسودة، وين ذهبت خطوة الإرسال؟</p>
      </div>
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h5 class="font-bold">ب. معرّف مستقل لكل مراجعة</h5>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header"><span class="code-lang">Mermaid · B · distinct node IDs</span><button class="copy-btn" type="button" aria-label="نسخ مخطط المعرّفات المستقلة">نسخ</button></div>
          <pre class="code-content"><code>flowchart TD
    Open["فتح المسودة"] --&gt; StudentReview["مراجعة الطالب"]
    StudentReview --&gt; Submit["إرسال الطلب"]
    Submit --&gt; StaffReview["مراجعة المسؤول"]
    StaffReview --&gt; Record["تسجيل القرار"]</code></pre>
        </div>
        <p class="text-sm leading-7">نفس ترتيب القرارات المطلوب، لكن <bdi dir="ltr">StudentReview</bdi> و<bdi dir="ltr">StaffReview</bdi> عقدتان، وكل سهم يشير للمعرّف المقصود.</p>
      </div>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق في العقد والمسار</summary>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><strong>أ:</strong> أربع عقد وأربعة أسهم. نص <bdi dir="ltr">Review</bdi> الأخير «مراجعة المسؤول». يظهر مسار من الفتح إلى القرار دون الإرسال، وتظهر حلقة غير مقصودة بين المراجعة والإرسال.</li>
        <li><strong>ب:</strong> خمس عقد وأربعة أسهم. لا يصل المسار إلى تسجيل القرار إلا بعد المرور بالإرسال ومراجعة المسؤول في الرسم. عدد الأسهم وحده لم يكشف الخلل.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب في نسخة ب جعل نص العقدتين «مراجعة» مع إبقاء معرّفيهما المختلفين: ستبقيان عقدتين، لكن وضوح الدور للإنسان يقل. أعد النصوص، ثم غيّر كل ظهور لـ <bdi dir="ltr">StaffReview</bdi> إلى <bdi dir="ltr">StudentReview</bdi> لترى الدمج. لا يكفي فصل المعرّفات أيضًا إذا أضفت سهمًا يتجاوز الإرسال.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/diagrams/README.md</code></bdi> اكتب معرّفًا ثابتًا لكل خطوة من المصدر، واستخدم المعرّف نفسه فقط حين تقصد الرجوع إلى العقدة نفسها. سجّل عدد العقد والمسارات الفعلية وتوافقها مع المصدر، لا المعاينة وحدها. راجع <a href="https://mermaid.js.org/syntax/flowchart.html" class="inline-flex min-h-[44px] items-center font-bold underline">توثيق Mermaid Flowchart: اسم العقدة ونصها</a>. نجاح التصيير لا يثبت تنفيذ رحلة أو صلاحيات الطالب والمسؤول أو حفظ طلب.</p>
    <p class="mt-2"><a href="#mermaid-meaning-review-example" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لفرق الصياغة والمعنى</a> · <a href="/learn/user-flow-modeling#user-flow-review-loop-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع مثال الرجوع المقصود للتعديل</a></p>
    <!-- reader-example-return:mermaid-node-identity-proof -->
  </section>

  <!-- 5. Online Testing with Mermaid Live -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. بيئة التجربة: محرّر Mermaid Live</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      قبل اعتماد المخطط في توثيق مشروعك، يمكنك تجربة كودك وتعديله في محرر
      <a href="https://mermaid.live" target="_blank" rel="noopener noreferrer" class="font-bold text-[var(--brand-primary)] underline">Mermaid Live Editor</a>.
      يتيح لك المحرر المباشر فحص المخطط فورياً وتنزيل صور SVG أو PNG واستخراج روابط قابلة للمشاركة.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 08: User Flow Modeling
 * Sequence Position: 8
 * ========================================================================= */
export const topic08Html = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-08-user-flow" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 08 · المحطة الأساسية</span>
    <span class="step-pill">رحلة المستخدم وهندسة السلوك</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">نمذجة مسارات تدفق المستخدم (User Flow)</h2>
      <div class="step-subtitle">رسم رحلة المستخدم وقراراته ومسارات النجاح والفشل استناداً إلى PRD</div>
    </div>
  </div>

  <!-- 1. What is User Flow -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ما هو الـ User Flow ولماذا يأتي بعد PRD مباشرة؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يوضح <strong>User Flow</strong> كيف ينجز المستخدم هدفاً محدداً من نقطة البداية إلى نقطة النهاية، متتبعاً الخطوات الإجرائية ونقاط اتخاذ القرار ومسارات النجاح والخطأ.
      <strong>القاعدة الذهبية:</strong> لا تضف أي سلوك أو شاشة أو ميزة غير موجودة في وثيقة <code>docs/PRD.md</code>. الـ User Flow ليس مكاناً لابتكار ميزات جديدة، بل هو ترجمة هندسية بصرية لمتطلبات معتمدة.
    </p>

    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>الفرق بين PRD و User Flow وتصميم الواجهات UI</span>
      </div>
      <p>
        <strong>PRD:</strong> تجيب عن <em>"ماذا نريد ولماذا وما هي قواعد العمل؟"</em>.<br>
        <strong>User Flow:</strong> يجيب عن <em>"ما هي الخطوات والقرارات التي يمر بها المستخدم لإنجاز هذا الهدف؟"</em>.<br>
        <strong>UI Screens:</strong> تجيب عن <em>"كيف سيبدو كل زر وكل حقل بصرياً على الشاشة؟"</em>.
      </p>
    </div>
  </div>

  <!-- 2. Anatomy of User Flow -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. أركان مخطط مسار المستخدم المتكامل</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      أي مخطط تدفق مستخدم احترافي لنطاق الـ MVP يجب أن يشتمل على المكونات الخمسة التالية بوضوح تام:
    </p>

    <ol class="space-y-3 my-4 pr-4 leading-7 text-[var(--text-muted)] list-decimal list-inside">
      <li><strong>حالة البداية (Entry State):</strong> أين يقف المستخدم عند انطلاق الرحلة (مثلاً: صفحة الهبوط أو كتالوج الأجهزة).</li>
      <li><strong>إجراءات المستخدم (User Actions):</strong> الأفعال التي يقوم بها المستخدم (النقر، البحث، ملء النموذج، إرسال الطلب).</li>
      <li><strong>ردود النظام (System Responses):</strong> الاستجابة الفورية للنظام (التحقق من البيانات، فحص الرصيد، عرض التنبيه).</li>
      <li><strong>نقاط اتخاذ القرار (Decision Points):</strong> تفرعات الشرط الحاسم بصيغة سؤال (نعم / لا) تحدد المسار اللاحق.</li>
      <li><strong>مسار النجاح ومسارات الفشل (Happy & Failure Paths):</strong>
        <ul>
          <li><strong>مسار النجاح (Happy Path):</strong> الطريق المباشر الذي يسير فيه المستخدم حين تسير كل الشروط بسلاسة.</li>
          <li><strong>مسارات الفشل والاعتذار (Failure & Edge Cases):</strong> معالجة الأخطاء (نفاد الكمية، تجاوز الحد الأقصى، رفض الاعتماد).</li>
        </ul>
      </li>
    </ol>
  </div>

  <!-- 3. Practical Case Study: BorrowHub Equipment Loan Flow -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. دراسة حالة BorrowHub: مسار استعارة معدة معملية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      المثال التالي يوضح مسار استعارة جهاز في دراسة حالة <strong>BorrowHub</strong>، مبيناً نقاط القرار المرتبطة بقواعد العمل الموثقة (مثل: الحد الأقصى 2 استعارة نشطة - القاعدة 3، ومهلة الاستلام 48 ساعة من تاريخ بداية الطلب وفق التعريف الموثق - القاعدة 6):
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Mermaid (flowchart TD) — كود مسار الاستعارة الكامل في BorrowHub</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود مسار الاستعارة">نسخ</button>
      </div>
      <pre class="code-content"><code>flowchart TD
    Start(["بدء: استعارة معدة معملية"]) --&gt; Browse["تصفح كتالوج المعدات المتاحة"]
    Browse --&gt; SelectItem["اختيار معدة والنقر على طلب استعارة"]
    
    SelectItem --&gt; CheckAuth{"هل حساب الطالب معتمد؟"}
    CheckAuth -- لا --&gt; ShowAuthError["عرض رسالة: الحساب بانتظار اعتماد الإدارة"] --&gt; ExitAuth(["نهاية: إيقاف الطلب"])
    
    CheckAuth -- نعم --&gt; CheckStock{"هل المعدة متوفرة في المخزن؟"}
    CheckStock -- لا --&gt; ShowOutOfStock["عرض رسالة: المعدة غير متوفرة حالياً"] --&gt; ExitStock(["نهاية: اقتراح بدائل"])
    
    CheckStock -- نعم --&gt; CheckActiveLoans{"هل عدد الإعارات النشطة للطالب &lt; 2؟"}
    CheckActiveLoans -- لا --&gt; ShowLimitError["خطأ: لقد وصلت للحد الأقصى للإعارة (جهازان)"] --&gt; ExitLimit(["نهاية: رفض تقديم الطلب"])
    
    CheckActiveLoans -- نعم --&gt; SubmitRequest["إدخال تواريخ الاستعارة والغرض وإرسال الطلب"]
    SubmitRequest --&gt; PendingReview["حالة الطلب: قيد مراجعة مسؤول المستودع"]
    
    PendingReview --&gt; AdminDecision{"قرار مسؤول المستودع"}
    AdminDecision -- رفض --&gt; NotifyRejection["إشعار الطالب بسبب الرفض وإغلاق الطلب"] --&gt; ExitReject(["نهاية: طلب مرفوض"])
    
    AdminDecision -- موافقة --&gt; ApprovedReady["اعتماد الطلب؛ ${BORROW_HUB_PICKUP_WINDOW}"]
    ApprovedReady --&gt; Handover["حضور الطالب ومسؤول المستودع وتأكيد التسليم"]
    Handover --&gt; ActiveLoan(["المعدة بحوزة الطالب: إعارة نشطة بنجاح ✓"])</code></pre>
    </div>
  </div>

  <section class="callout note" aria-labelledby="user-flow-pickup-clock">
    <h4 id="user-flow-pickup-clock">تمرين: أي لحظة تبدأ منها مهلة الاستلام؟</h4>
    <p>في مثال BorrowHub، تقديم الطلب والموافقة عليه وتاريخ بداية الطلب ثلاثة أشياء مختلفة. القاعدة الموثقة تربط مهلة الاستلام بتاريخ بداية الطلب؛ مش بمتى ضغط الطالب «إرسال» أو بمتى وافق المسؤول.</p>
    <p><strong>جرّب حالتين:</strong> إذا وافق المسؤول قبل تاريخ البداية، لا تبدأ المهلة مبكرًا بسبب الموافقة. وإذا سُجّلت الموافقة بعد بداية الطلب، لا تفترض أنها تعيد العدّ من جديد. لو ما وضّحت المواصفات كيف تتعامل مع اعتمادٍ بعد انتهاء المهلة، اتركها سؤالًا بدل اختراع انتهاء أو تمديد جديد.</p>
    <p>ارسم نقطة تأكيد التسليم منفصلة: الطلب المعتمد يظل مختلفًا عن استعارة بدأت بتسليم فعلي. سجّل في <code dir="ltr">docs/user-flow.md</code> ما الذي يبدأ المهلة وما الإجراء الذي يغيّر الحالة.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="user-flow-coverage-local-lab">
    <h4 id="user-flow-coverage-local-lab" class="text-lg font-black">مختبر محلي: تتبّع كل فرع حتى نتيجة مفهومة للمستخدم</h4>
    <p class="mt-2 leading-7">في مخطط BorrowHub أعلاه، الوصول إلى عقدة القرار مش نهاية الرحلة. تتبّع كل فرع من اختيار المعدة حتى رسالة رفض واضحة أو حالة انتظار أو نتيجة التسليم. القاعدة التدريبية: الحساب معتمد، والمعدة متاحة، والطالب تحت الحد؛ بعد إرسال الطلب يحتاج قرار المسؤول، وبعد الموافقة يحتاج تأكيد التسليم من المسؤول قبل حصول الطالب على المعدة.</p>
    <p class="mt-2 leading-7">افصل بين مسار التقديم ومسار التسليم: <bdi dir="ltr">wait-review</bdi> و<bdi dir="ltr">wait-handover</bdi> نقطتا توقف للرصد في هذا النموذج، مش نهايتان لطلب فعلي أو حالتان جديدتان في قاعدة البيانات. إذا لم يتقرر جواب نقطة قرار، لا تتبّع فرع «نعم» من عندك.</p>
    <p class="mt-2 leading-7">انسخ الكود كاملًا إلى ملف تدريبي جديد <bdi dir="ltr"><code>user_flow_coverage_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python user_flow_coverage_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). القاموس يمثل روابط المخطط يدويًا، وليس قارئ Mermaid أو تطبيقًا حقيقيًا. كل الإجابات مدخلات اصطناعية محددة؛ لا يقرأ بيانات طالب أو مخزن. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يعني اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · user_flow_coverage_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تغطية User Flow">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Edges of a manually transcribed, synthetic User Flow.
FLOW = {
    "account": {"yes": "stock", "no": "stop-account"},
    "stock": {"yes": "limit", "no": "stop-stock"},
    "limit": {"yes": "review", "no": "stop-limit"},
    "review": {"pending": "wait-review", "reject": "stop-reject",
               "approve": "handover"},
    "handover": {"staff-confirmed": "active", "not-confirmed": "wait-handover"},
}
ENDS = {"stop-account", "stop-stock", "stop-limit", "wait-review",
        "stop-reject", "wait-handover", "active"}
# Reviewed answer labels, independent of the draft edges.
ALLOWED = {
    "account": {"yes", "no"}, "stock": {"yes", "no"},
    "limit": {"yes", "no"}, "review": {"pending", "reject", "approve"},
    "handover": {"staff-confirmed", "not-confirmed"},
}

def walk(flow, answers):
    node = "account"
    path = []
    if not isinstance(flow, dict):
        return "invalid-flow", path
    if not isinstance(answers, dict):
        return "invalid-answers", path
    while True:
        if node in path:
            return "cycle-needs-review", path
        path.append(node)
        if node in ENDS:
            return node, path
        if node not in flow:
            return "unknown-node", path
        if node not in ALLOWED:
            return "unknown-decision", path
        edges = flow[node]
        if not isinstance(edges, dict):
            return "invalid-flow", path
        branch = answers.get(node)
        if branch is None:
            return "decision-unresolved", path
        if not isinstance(branch, str) or branch not in ALLOWED[node]:
            return "invalid-answer", path
        if branch not in edges:
            return "missing-branch", path
        destination = edges[branch]
        if not isinstance(destination, str) or not destination.strip():
            return "invalid-destination", path
        node = destination

ELIGIBLE = {"account": "yes", "stock": "yes", "limit": "yes"}
cases = [
    ("unapproved", {"account": "no"}, ["account", "stop-account"]),
    ("unavailable", {"account": "yes", "stock": "no"},
     ["account", "stock", "stop-stock"]),
    ("over-limit", {**ELIGIBLE, "limit": "no"},
     ["account", "stock", "limit", "stop-limit"]),
    ("review-pending", {**ELIGIBLE, "review": "pending"},
     ["account", "stock", "limit", "review", "wait-review"]),
    ("rejected", {**ELIGIBLE, "review": "reject"},
     ["account", "stock", "limit", "review", "stop-reject"]),
    ("approved-only", {**ELIGIBLE, "review": "approve", "handover": "not-confirmed"},
     ["account", "stock", "limit", "review", "handover", "wait-handover"]),
    ("handed-over", {**ELIGIBLE, "review": "approve", "handover": "staff-confirmed"},
     ["account", "stock", "limit", "review", "handover", "active"]),
]
for name, answers, expected_path in cases:
    result, path = walk(FLOW, answers)
    assert (result, path) == (expected_path[-1], expected_path), (name, result, path)
    print(name, "→".join(path), "product-test=not-run")
result, path = walk(FLOW, {"account": "yes"})
assert (result, path) == ("decision-unresolved", ["account", "stock"])
print("unanswered", result, "product-test=not-run")

# Only visited decisions and chosen edges are reviewed by one walk.
checks = [
    ("explicit-null", FLOW, {"account": None},
     "decision-unresolved", ["account"]),
    ("invalid-label", FLOW, {"account": "maybe"},
     "invalid-answer", ["account"]),
    ("blank-answer", FLOW, {"account": " "},
     "invalid-answer", ["account"]),
    ("list-answer", FLOW, {"account": ["yes"]},
     "invalid-answer", ["account"]),
    ("missing-answer-map", FLOW, None, "invalid-answers", []),
    ("missing-flow-map", None, {}, "invalid-flow", []),
    ("missing-expected-edge", {**FLOW, "account": {"no": "stop-account"}},
     {"account": "yes"}, "missing-branch", ["account"]),
    ("bad-edge-map", {**FLOW, "account": None}, {"account": "yes"},
     "invalid-flow", ["account"]),
    ("bad-destination", {**FLOW, "account": {"yes": []}}, {"account": "yes"},
     "invalid-destination", ["account"]),
    ("unknown-destination", {**FLOW, "account": {"yes": "typo"}}, {"account": "yes"},
     "unknown-node", ["account", "typo"]),
    ("unknown-decision", {**FLOW, "account": {"yes": "extra"}, "extra": {}},
     {"account": "yes"}, "unknown-decision", ["account", "extra"]),
    ("early-stop", FLOW, {"account": "no", "stock": ["yes"]},
     "stop-account", ["account", "stop-account"]),
]
for name, flow, answers, expected, expected_path in checks:
    result, path = walk(flow, answers)
    assert (result, path) == (expected, expected_path), (name, result, path)
    print(name, result, "→".join(path) or "-", "product-test=not-run")


# Inventory all edges of a normalized training map separately from a walk.
def audit_edges(flow):
    issues = []
    for node, labels in sorted(ALLOWED.items()):
        if node not in flow:
            issues.append("missing-decision:" + node)
            continue
        edges = flow[node]
        if not isinstance(edges, dict):
            issues.append("invalid-edges:" + node)
            continue
        for branch in sorted(labels - set(edges)):
            issues.append("missing-edge:" + node + ":" + branch)
        for branch in sorted(set(edges) - labels):
            issues.append("unexpected-edge:" + node + ":" + branch)
        for branch, destination in sorted(edges.items()):
            if not isinstance(destination, str) or destination not in ALLOWED.keys() | ENDS:
                issues.append("unknown-target:" + node + ":" + branch)
    for node in sorted(set(flow) - set(ALLOWED)):
        if node in ENDS:
            issues.append("terminal-entry:" + node)
        else:
            issues.append("unexpected-decision:" + node)
    return issues


# These seven path examples have independent expected destinations.
def paths_match(flow):
    return all(walk(flow, answers) == (expected[-1], expected)
               for _, answers, expected in cases)


inventory_cases = [
    ("normal inventory", FLOW, [], True),
    ("unused extra answer",
     {**FLOW, "account": {**FLOW["account"], "maybe": "active"}},
     ["unexpected-edge:account:maybe"], True),
    ("terminal has edges", {**FLOW, "active": {"again": "review"}},
     ["terminal-entry:active"], True),
    ("unvisited decision", {**FLOW, "extra": {"yes": "active"}},
     ["unexpected-decision:extra"], True),
    ("missing stock branch", {**FLOW, "stock": {"yes": "limit"}},
     ["missing-edge:stock:no"], False),
    ("valid names wrong destination",
     {**FLOW, "stock": {"yes": "limit", "no": "review"}},
     [], False),
]
for label, flow, expected_issues, expected_paths in inventory_cases:
    issues = audit_edges(flow)
    matched = paths_match(flow)
    assert (issues, matched) == (expected_issues, expected_paths), (label, issues, matched)
    print(label, "edge-inventory=" + (",".join(issues) or "matches"),
          "paths-match=" + str(matched), "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> ثلاث بوابات رفض قبل الإرسال؛ انتظار قرار المراجعة؛ رفض بعد المراجعة؛ انتظار التسليم بعد الموافقة؛ ومسار نجاح واحد بعد تأكيد المسؤول. الحالة الثامنة توقف التتبّع عند جواب غير محدد. ما دام القرار «لم يُحسم»، النتيجة ليست فشلًا تقنيًا في النظام.</p>
    <p class="mt-2 leading-7"><strong>ثلاث حالات مختلفة:</strong> جواب مفقود أو <bdi dir="ltr"><code>None</code></bdi> يعني <bdi dir="ltr">decision-unresolved</bdi>. جواب خارج قائمة الإجابات المعتمدة للعقدة (مثل <bdi dir="ltr">maybe</bdi> بدل yes/no) يعني <bdi dir="ltr">invalid-answer</bdi>؛ أما جواب مقبول لا نجد له سهمًا في مسودة المخطط فيعني <bdi dir="ltr">missing-branch</bdi>. لهذا فصلنا قائمة الإجابات التدريبية <bdi dir="ltr"><code>ALLOWED</code></bdi> عن روابط المخطط <bdi dir="ltr"><code>FLOW</code></bdi>. الوجهة التالفة لا تعطي نتيجة نجاح ولا توقف البرنامج باستثناء غير متوقع. الـ12 حالة الإضافية تختبر هذه الفروق؛ والتتبّع الواحد يراجع المسار المارّ به فقط. لو رفضنا الحساب أولًا، لا نتظاهر بأننا تحقّقنا من جواب التوفّر غير المستخدم. راجع بقية الفروع في حالات مستقلة. <strong>جرد الأسهم غير تتبّع المسارات:</strong> في الحالات الست التالية نفحص كل أسماء العقد والأسهم في خريطة تدريبية مطبّعة. لو أضفنا جواب <bdi dir="ltr">maybe</bdi> يختصر الطريق إلى <bdi dir="ltr">active</bdi>، قد تمر المسارات السبعة المعروفة كما هي لأن أياً منها لم يسلكه؛ جرد الأسهم يكشف أنه غير معتمد. كذلك عقدة نهاية فيها أسهم جديدة، أو قرار لم يزره أي مسار. والعكس ممكن: تسمية جميع الأسهم والوجهات صحيحة لكن سهم رفض التوفّر يوصل إلى المراجعة؛ يطابق الجرد المحدود الأسماء، ويفشل فحص المسار. اجمع الفحصين ولا تسمّ مطابقة الأسماء إثباتًا لصحة المخطط أو اختبارًا للتطبيق. الجرد يقارن مجموعة أسماء محددة مسبقًا، لا يقرأ Mermaid أو يثبت إمكانية وصول كل عقدة.</p>
    <p class="mt-2 leading-7">افحص نسختك التدريبية: غيّر وجهة <code dir="ltr">"no": "stop-stock"</code> إلى <code dir="ltr">"no": "review"</code>. يجب أن يفشل اختبار عدم التوفّر ولو بقيت بقية العقد سليمة. أعدها ثم غيّر وجهة <code dir="ltr">"not-confirmed": "wait-handover"</code> إلى <code dir="ltr">"not-confirmed": "active"</code>؛ يجب أن يفشل اختبار الموافقة بدون تسليم. الحلقة التي ترجع لنقطة زرتها تحتاج مراجعة في هذا التتبّع المحدود؛ ليست كل حلقات إعادة المحاولة أخطاء في تصميم حقيقي.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/user-flow.md</code></bdi> اختَر رحلة واحدة واكتب تعريف البداية والفعل وصاحب القرار والنتيجة المرئية لكل فرع، واربطها بالمصدر المعتمد أو السؤال المفتوح. سجّل التغطية كمراجعة للمخطط فقط. كل سطر تدريبي فيه <bdi dir="ltr">product-test=not-run</bdi>: لا يثبت أن الواجهة تعرض هذه الرسائل أو أن الخادم طبّق القاعدة أو أن الحجز محفوظ فعلًا.</p>
    <p class="mt-2"><a href="#user-flow-pickup-clock" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى الفرق بين الاعتماد وبدء مهلة الاستلام</a></p>
    <!-- reader-example-return:user-flow-coverage-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="user-flow-review-loop-proof">
    <h4 id="user-flow-review-loop-proof" class="text-lg font-black">مختبر: الرجوع للتعديل هل هو خطأ في المسار؟</h4>
    <p class="mt-2 leading-7">في المختبر السابق، تكرار عقدة دون جواب جديد أوقف التتبّع. لكن في رحلة حقيقية، المستخدم ممكن يرجع من المراجعة للتعديل أكثر من مرة. المثال التالي عقد تدريبي مستقل لمسودة، وليس سياسة جديدة لـ BorrowHub: كل انتقال يستهلك حدثًا محددًا، والتعديل الصحيح يرجع إلى المراجعة. الوصول للمراجعة لا يساوي قرار التأكيد.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>المراجعة</strong><p class="mt-1 text-sm leading-7">تعديل ← يفتح التحرير. تأكيد صريح ← جاهز للإرسال. إلغاء ← خروج بلا إرسال.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>التحرير</strong><p class="mt-1 text-sm leading-7">مدخل غير صالح ← يبقى في التحرير. مدخل صالح ← يرجع للمراجعة. إلغاء ← خروج بلا إرسال.</p></div>
    </div>
    <p class="mt-2 leading-7">توقّع النتيجة والمسار قبل التشغيل. انسخ الكود إلى <bdi dir="ltr"><code>user_flow_review_loop_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python user_flow_review_loop_lab.py</code></bdi> (Python 3.11+، بدون <code dir="ltr">-O</code>). قائمة الأحداث محدودة ومرتبة؛ ليست نقرات متصفح أو مؤقتًا أو سياسة إعادة محاولة للشبكة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · user_flow_review_loop_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الرجوع للتعديل">نسخ الكود</button></div>
      <pre class="code-content"><code># Finite, synthetic event log; no UI, API or writes.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

FLOW = {
    "review": {"edit": "edit", "confirm": "ready", "cancel": "cancelled"},
    "edit": {"invalid": "edit", "valid": "review", "cancel": "cancelled"},
}
ENDS = {"ready", "cancelled"}


def trace(events):
    state = "review"
    path = [state]
    for event in events:
        if state in ENDS:
            return "event-after-end", path
        if event not in FLOW[state]:
            return "event-not-allowed", path
        state = FLOW[state][event]
        path.append(state)
    if state in ENDS:
        return state, path
    return "waiting-for-event", path


cases = [
    ("confirm", ["confirm"], "ready", ["review", "ready"]),
    ("correct", ["edit", "invalid", "valid", "confirm"], "ready",
     ["review", "edit", "edit", "review", "ready"]),
    ("correct-twice", ["edit", "valid", "edit", "valid", "confirm"], "ready",
     ["review", "edit", "review", "edit", "review", "ready"]),
    ("cancel-in-edit", ["edit", "cancel"], "cancelled",
     ["review", "edit", "cancelled"]),
    ("cancel-in-review", ["cancel"], "cancelled", ["review", "cancelled"]),
    ("incomplete", ["edit", "invalid"], "waiting-for-event",
     ["review", "edit", "edit"]),
    ("confirm-in-edit", ["edit", "confirm"], "event-not-allowed",
     ["review", "edit"]),
    ("after-cancel", ["cancel", "confirm"], "event-after-end",
     ["review", "cancelled"]),
]

for name, events, expected, expected_path in cases:
    result, path = trace(events)
    assert (result, path) == (expected, expected_path), (name, result, path)
    print(name, result, "→".join(path), "product-test=not-run")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن توقعاتك بالمسار والنتيجة</summary>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">correct-twice</bdi>: زيارة المراجعة ثلاث مرات، ثم الوصول إلى <bdi dir="ltr">ready</bdi> بعد التأكيد فقط.</li>
        <li><bdi dir="ltr">incomplete</bdi>: آخر حدث مدخل غير صالح؛ انتهت قائمة الأحداث والمستخدم ينتظر خطوة لاحقة. لا نعدّه فشل تطبيق أو نجاحًا.</li>
        <li><bdi dir="ltr">confirm-in-edit</bdi>: الحدث لا يطابق الخطوة الحالية. <bdi dir="ltr">after-cancel</bdi>: الحدث بعد الخروج ليس استئنافًا مشروعًا لهذه الرحلة. يسجل النموذج التعارض بدل إرسال جديد.</li>
      </ul>
      <p class="mt-2 text-sm leading-7">غيّر مؤقتًا وجهة <bdi dir="ltr"><code>"valid": "review"</code></bdi> إلى <bdi dir="ltr"><code>"valid": "ready"</code></bdi> وتوقّع فشل الاختبار: التصحيح ليس موافقة. أعدها ثم جرّب توجيه الإلغاء أثناء التحرير إلى المراجعة بدل الإنهاء. لو تجاهل التتبّع الأحداث الباقية بعد الإلغاء سيفشل فحص <bdi dir="ltr">after-cancel</bdi>.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/user-flow.md</code></bdi> سمّ سهم الرجوع بالحدث الذي يسببه، واكتب ما يبقى من المسودة وما يتطلب تأكيدًا جديدًا. وثّق سلوك الإلغاء والاستئناف من مصدر متطلبات مشروعك بدل نسخ قاعدة العينة. <bdi dir="ltr">ready</bdi> يعني جاهز للإرسال فقط؛ لا طلب مرسل أو سجل محفوظ. كل نتيجة تحمل <bdi dir="ltr">product-test=not-run</bdi>، لأننا فحصنا نموذجًا يدويًا، لا واجهة أو خادمًا فعليًا.</p>
    <p class="mt-2"><a href="#user-flow-coverage-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لتمرين تغطية الفروع</a> · <a href="/learn/ux-blueprint#ux-form-recovery-example" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع استعادة النموذج بعد الخطأ</a></p>
    <!-- reader-example-return:user-flow-review-loop-proof -->
  </section>

  <!-- 4. Official PROMPT 05 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. برومبت توليد مسار المستخدم (PROMPT 05 المعتمد)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      استخدم هذا البرومبت المعتمد من مرجع المسار لتوليد مسارات مستخدم دقيقة لمشروعك استناداً إلى ملف <code>docs/PRD.md</code>:
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 05 — User Flow</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 05">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior UX Designer.
Read docs/PRD.md. Create a User Flow for each major confirmed MVP journey.
Include user actions, system responses, decision points, success/error paths,
entry/exit states and role-based navigation.
Use valid Mermaid flowchart TD. Do not invent business rules.
Create docs/user-flow.md with Mermaid source, Arabic explanation,
related PRD requirements and open questions.
Do not generate other diagrams or code.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 09: Conceptual Domain Model
 * Sequence Position: 9
 * ========================================================================= */
export const topic09Html = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-09-domain-model" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 09 · المحطة الأساسية</span>
    <span class="step-pill">نمذجة مفاهيم الأعمال</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">النموذج المفاهيمي لمجال العمل (Conceptual Domain Model)</h2>
      <div class="step-subtitle">تحديد مفاهيم العمل وعلاقاتها بلغة الأعمال دون تفاصيل تقنية أو جداول SQL</div>
    </div>
  </div>

  <!-- 1. What is Conceptual Domain Model -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ما هو النموذج المفاهيمي؟ ولمن نوجهه؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      الـ <strong>Conceptual Domain Model</strong> هو تمثيل بصري مجرد لمفاهيم مجال العمل (Business Concepts) ومسؤولياتها والعلاقات المنطقية التي تربط بينها، باستخدام <strong>لغة يفهمها العميل وصاحب العمل وخبير المجال</strong>.
      إنه يصف <em>عالم المشكلة (Problem Space)</em> وليس <em>عالم الحل البرمجي وقواعد البيانات (Solution Space)</em>.
    </p>

    <!-- The 3 Golden Negatives -->
    <div class="rounded-2xl border-2 border-amber-400 bg-amber-50/80 dark:bg-amber-950/30 p-6 my-6">
      <div class="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-black text-lg mb-3">
        <span>🛑</span>
        <span>المحظورات الثلاثة الإلزامية في النموذج المفاهيمي (Strict Boundaries)</span>
      </div>
      <p class="text-sm leading-7 text-amber-950 dark:text-amber-100 font-medium mb-4">
        لكي يظل النموذج مفاهيمياً خالصاً ولا يختلط بمخطط قاعدة البيانات (ERD) أو مخطط الفئات البرمجية (Class Diagram)، يُمنع منعاً باتاً تضمين أي من العناصر التالية:
      </p>
      <ul class="space-y-2.5 text-sm leading-6 text-amber-950 dark:text-amber-200">
        <li class="flex items-start gap-2">
          <span class="font-bold text-red-600 dark:text-red-400">✗ ممنوع:</span>
          <span><strong>مفاتيح قواعد البيانات:</strong> لا تضع معرّفات تقنية مثل <code>PK</code> أو <code>FK</code> أو <code>student_id UUID</code>. المفاهيم ترتبط بعلاقات تجارية صريحة وليست مفاتيح أجنبية.</span>
        </li>
        <li class="flex items-start gap-2">
          <span class="font-bold text-red-600 dark:text-red-400">✗ ممنوع:</span>
          <span><strong>أنواع بيانات SQL والبرمجة:</strong> لا تذكر <code>VARCHAR(255)</code> أو <code>INT</code> أو <code>BOOLEAN</code> أو <code>TIMESTAMP</code>. هذا توصيف تخزيني مكانه الـ ERD.</span>
        </li>
        <li class="flex items-start gap-2">
          <span class="font-bold text-red-600 dark:text-red-400">✗ ممنوع:</span>
          <span><strong>الدوال والعمليات البرمجية:</strong> لا تضع <code>()calculatePenalty</code> أو <code>()approveLoan</code> أو كلاسات OOP. هذا منطق برمجي مكانه الـ Class Diagram.</span>
        </li>
      </ul>
    </div>
  </div>

  <!-- 2. Difference Table -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. المقارنة الجوهرية: Domain Model مقابل ERD مقابل Class Diagram</h3>
    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>وجه المقارنة</th>
            <th>النموذج المفاهيمي (Domain Model)</th>
            <th>مخطط قاعدة البيانات (ERD)</th>
            <th>مخطط الكلاسات (Class Diagram)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>العدسة والتركيز</strong></td>
            <td>مفاهيم مجال العمل وعلاقاتها الواقعية</td>
            <td>جداول التخزين والمفاتيح والعلاقات العلائقية</td>
            <td>الهياكل البرمجية والخصائص والدوال</td>
          </tr>
          <tr>
            <td><strong>المفاتيح (PK / FK)</strong></td>
            <td><span class="text-rose-600 font-bold">مرفوضة تماماً</span></td>
            <td><span class="text-emerald-600 font-bold">إلزامية وأساسية</span></td>
            <td>غير مستخدمة (تُستبدل بمراجع الكائنات)</td>
          </tr>
          <tr>
            <td><strong>أنواع البيانات</strong></td>
            <td>مفاهيمية (مثل: اسم، كمية، تاريخ)</td>
            <td>أنواع SQL محددة (INT, VARCHAR, TIMESTAMP)</td>
            <td>أنواع اللغة البرمجية (string, number, Date)</td>
          </tr>
          <tr>
            <td><strong>الدوال والعمليات</strong></td>
            <td><span class="text-rose-600 font-bold">مرفوضة تماماً</span></td>
            <td>غير موجودة (تقتصر على القيود والـ Triggers)</td>
            <td><span class="text-emerald-600 font-bold">إلزامية (Methods / Functions)</span></td>
          </tr>
          <tr>
            <td><strong>الصيغة الموصى بها</strong></td>
            <td><code>Mermaid flowchart LR</code></td>
            <td><code>DBML + Mermaid erDiagram</code></td>
            <td><code>Mermaid classDiagram</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. BorrowHub Domain Model Example -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. مثال تطبيقي: النموذج المفاهيمي لمشروع BorrowHub</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في مشروع <strong>BorrowHub</strong>، نستخرج مفاهيم العمل ومسؤولياتها والعلاقات التي تربطها دون أي إشارة لقواعد البيانات أو لغات البرمجة:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Mermaid (flowchart LR) — Conceptual Domain Model الخالص</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود النموذج المفاهيمي">نسخ</button>
      </div>
      <pre class="code-content"><code>flowchart LR
    subgraph Users_Domain["مجال المستفيدين والإدارة"]
        Student["الطالب (Student)&lt;br/&gt;المستعير المعتمد في المنظومة"]
        Staff["مسؤول المستودع (Staff)&lt;br/&gt;إدارة العهدة والاعتماد والتسليم"]
    end

    subgraph Inventory_Domain["مجال الأجهزة والعهد"]
        Category["تصنيف المعدات (Equipment Category)&lt;br/&gt;القواعد والتعليمات العامة للنوع"]
        Equipment["المعدة المعملية (Equipment)&lt;br/&gt;الأصل الفيزيائي المتاح للإعارة"]
    end

    subgraph Loan_Domain["مجال عمليات الاستعارة والتسليم"]
        LoanRequest["طلب الاستعارة (Loan Request)&lt;br/&gt;فترة الحجز، الغرض، وحالة الاعتماد"]
        Handover["محضر التسليم (Handover Record)&lt;br/&gt;توثيق الاستلام الفعلي وبدء الإعارة"]
        Inspection["فحص الإرجاع (Inspection &amp; Return)&lt;br/&gt;معاينة سلامة المعدة ورصد التلفيات"]
    end

    Category -- "يصنّف ويحدد معايير" --&gt; Equipment
    Student -- "يطلب استعارة" --&gt; LoanRequest
    LoanRequest -- "يحدد الجهاز المطلوب" --&gt; Equipment
    Staff -- "يعتمد أو يرفض" --&gt; LoanRequest
    LoanRequest -- "يُوثّق بمحضر عند التسليم الفعلي" --&gt; Handover
    Staff -- "يشرف على تسليم" --&gt; Handover
    Handover -- "يُختتم بإجراء" --&gt; Inspection
    Inspection -- "يحدّث حالة التوفر لـ" --&gt; Equipment</code></pre>
    </div>
  </div>

  <section class="callout note" aria-labelledby="domain-handover-example">
    <h4 id="domain-handover-example">مثال: اعتماد الطلب ما يعني إن المعدّة تسلّمت</h4>
    <p>في BorrowHub التعليمي، إذا اعتمد المسؤول طلب كاميرا والطالب لسه ما حضر، عندك <strong>طلب معتمد</strong> لكن ما عندك <strong>محضر تسليم</strong>. المحضر يوثّق الشيء اللي حصل فعلاً لما يسلّم المسؤول المعدّة. ولو بقيت الكاميرا في المستودع، ما بنسجل إرجاعًا أو فحصًا كأنها خرجت.</p>
    <p><strong>اسأل صاحب المشروع:</strong> هل المهم عدّ كاميرتين من نفس النوع، أم معرفة أي واحدة خرجت وأي واحدة رجعت تالفة؟ إذا كانت متابعة قطعة بعينها مطلوبة، ميّز بين نوع المعدّة والقطعة نفسها في النموذج. إذا ما انحسم ذلك، سجّله سؤالًا بدل افتراض نظام أرقام تسلسلية.</p>
    <p><strong>دليل التطبيق:</strong> اكتب وصفًا من جملة واحدة لكل مفهوم، ثم اشرح لصاحب المشروع ماذا نعرف عن الطلب قبل التسليم وبعده. المطلوب هنا مفاهيم وعلاقات، مش جداول أو حقول تقنية.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="domain-multiplicity-local-lab">
    <h4 id="domain-multiplicity-local-lab" class="text-lg font-black">مختبر محلي: هل العينة تثبت تعددية العلاقة؟</h4>
    <p class="mt-2 leading-7">في BorrowHub، طلب الاستعارة والمعدة مفهومان بينهما علاقة «يحدد المطلوب». لكن هل يسمح طلب واحد بأكثر من معدة؟ عرض طلبين وكل طلب فيه معدة واحدة لا يحسم الحد الأقصى. وحتى قاعدة الحد لعدد الطلبات النشطة لا تجيب عن عدد المعدات داخل الطلب الواحد.</p>
    <p class="mt-2 leading-7">نستخدم أسماء رمزية لطلبين ومعدتين فقط، وليس مفاتيح قاعدة بيانات. القائمة تمثل ارتباطات مرصودة في عينة تدريبية. قد لا تصلنا كل العلاقات، وتكرار نفس الزوج لا يعني وجود معدتين مختلفتين. العدد المحسوب عدد الارتباطات المختلفة المرصودة، مش عدد القطع الحقيقي في المخزن.</p>
    <p class="mt-2 leading-7"><strong>عقد هذه العينة المغلقة:</strong> الطلبات الرمزية A وB، والمعدتان الرمزيّتان camera وprojector. كل ارتباط زوج صحيح بينهما؛ قيمة مفقودة أو اسم خارج هذه العينة لا يُحسب كارتباط جديد. اكتمال الرصد قيمة منطقية صريحة، والحد الأقصى المفتوح أو عدد صحيح غير سالب. هذه القيود تخص التمرين فقط، مش قائمة معدات BorrowHub أو قيدًا على مشروعك.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>domain_multiplicity_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python domain_multiplicity_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). <bdi dir="ltr">approved_max</bdi> يمثل حدًا مفترضًا معتمدًا في الحالة التدريبية فقط، و<code dir="ltr">None</code> يعني أن القرار مفتوح. لا نضع حدًا جديدًا في BorrowHub ولا نستخرج قاعدة من العينة. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يعني اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · domain_multiplicity_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تعددية Domain Model">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Synthetic concept relations; no database or real product policy.
REQUESTS = ("request-A", "request-B")
EQUIPMENT = ("camera", "projector")
ONE = ("request-A", "camera")
TWO = ("request-A", "projector")
OTHER = ("request-B", "camera")

def review(pairs, approved_max, complete):
    # The training maximum is open or a nonnegative integer.
    # A completeness flag must be Boolean, not text or a count.
    if type(complete) is not bool or (
        approved_max is not None and (
            type(approved_max) is not int or approved_max &lt; 0
        )
    ):
        return ("invalid-review", None)
    related = {request: set() for request in REQUESTS}
    for pair in pairs:
        if type(pair) is not tuple or len(pair) != 2:
            return ("invalid-sample", None)
        request, equipment = pair
        if request not in REQUESTS or equipment not in EQUIPMENT:
            return ("invalid-sample", None)
        related[request].add(equipment)
    observed = tuple(len(related[request]) for request in REQUESTS)
    if approved_max is None:
        return ("rule-open", observed)
    if any(count &gt; approved_max for count in observed):
        return ("sample-conflict", observed)
    if not complete:
        return ("incomplete-sample", observed)
    return ("sample-consistent", observed)

cases = [
    ("one-each, open", [ONE, OTHER], None, True, ("rule-open", (1, 1))),
    ("two-on-A, open", [ONE, TWO, OTHER], None, True, ("rule-open", (2, 1))),
    ("one-each, max-one", [ONE, OTHER], 1, True, ("sample-consistent", (1, 1))),
    ("two-on-A, max-one", [ONE, TWO, OTHER], 1, True, ("sample-conflict", (2, 1))),
    ("missing links", [ONE], 1, False, ("incomplete-sample", (1, 0))),
    ("partial conflict", [ONE, TWO], 1, False, ("sample-conflict", (2, 0))),
    ("repeated pair", [ONE, ONE, OTHER], 1, True, ("sample-consistent", (1, 1))),
    ("unexpected request", [("request-X", "camera")], 1, True, ("invalid-sample", None)),
    ("missing equipment", [("request-A", None)], 1, True, ("invalid-sample", None)),
    ("unexpected equipment", [("request-A", "unknown")], 1, True, ("invalid-sample", None)),
    ("malformed pair", [("request-A",)], 1, True, ("invalid-sample", None)),
    ("text completeness", [ONE], 1, "false", ("invalid-review", None)),
    ("Boolean maximum", [ONE], True, True, ("invalid-review", None)),
    ("negative maximum", [], -1, True, ("invalid-review", None)),
    ("complete empty, max-one", [], 1, True, ("sample-consistent", (0, 0))),
    ("complete empty, max-zero", [], 0, True, ("sample-consistent", (0, 0))),
    ("observed link, max-zero", [ONE], 0, True, ("sample-conflict", (1, 0))),
]
for name, pairs, approved_max, complete, expected in cases:
    result = review(pairs, approved_max, complete)
    assert result == expected, (name, result)
    print(name, *result, "product-test=not-run")

# Independent exercise: review hypothetical lower and upper bounds.
def review_bounds(pairs, approved_min, approved_max, complete):
    status, observed = review(pairs, approved_max, complete)
    if approved_min is not None and (
        type(approved_min) is not int or approved_min &lt; 0
    ):
        return ("invalid-review", None)
    if status in ("invalid-review", "invalid-sample"):
        return (status, observed)
    if approved_min is not None and approved_max is not None:
        if approved_min &gt; approved_max:
            return ("invalid-review", None)
    if status == "sample-conflict":
        return ("upper-conflict", observed)
    if not complete:
        return ("incomplete-sample", observed)
    if approved_min is not None and any(n &lt; approved_min for n in observed):
        return ("lower-conflict", observed)
    if approved_min is None or approved_max is None:
        return ("rule-open", observed)
    return ("sample-consistent", observed)

bounds = [
    ("exact-one each", [ONE, OTHER], 1, 1, True, ("sample-consistent", (1, 1))),
    ("missing B, complete", [ONE], 1, 1, True, ("lower-conflict", (1, 0))),
    ("missing B, partial", [ONE], 1, 1, False, ("incomplete-sample", (1, 0))),
    ("too many A, partial", [ONE, TWO], 1, 1, False, ("upper-conflict", (2, 0))),
    ("optional empty", [], 0, 1, True, ("sample-consistent", (0, 0))),
    ("min open", [], None, 1, True, ("rule-open", (0, 0))),
    ("max open, missing B", [ONE], 1, None, True, ("lower-conflict", (1, 0))),
    ("max open, each one", [ONE, OTHER], 1, None, True, ("rule-open", (1, 1))),
    ("inverted bounds", [], 2, 1, True, ("invalid-review", None)),
    ("Boolean minimum", [], False, 1, True, ("invalid-review", None)),
    ("negative minimum", [], -1, 1, True, ("invalid-review", None)),
    ("required empty", [], 1, 1, True, ("lower-conflict", (0, 0))),
]
for name, pairs, low, high, complete, expected in bounds:
    result = review_bounds(pairs, low, high, complete)
    assert result == expected, (name, result)
    print(name, *result, "product-test=not-run")</code></pre>
    </div>
    <ul class="mt-3 list-disc space-y-2 ps-5 text-sm leading-7">
      <li><strong>قرار مفتوح:</strong> لا تضع <bdi dir="ltr">1</bdi> أو <bdi dir="ltr">many</bdi> كتعددية معتمدة اعتمادًا على العينة وحدها، حتى لو شوهد ارتباطان لطلب واحد. اسأل صاحب المجال هل العينة صحيحة وما المسموح.</li>
      <li><strong>حد أقصى مفترض ومعتمد للتدريب:</strong> طلبان بارتباط واحد لكل منهما يتوافقان مع الحد في العينة، وليس إثباتًا أن التطبيق يمنع إضافة معدة ثانية لنفس الطلب. وارتباطان لنفس الطلب يتعارضان مع الحد، حتى لو العينة ناقصة، بشرط أن الارتباطين صحيحان.</li>
      <li><strong>نقص البيانات:</strong> صفر مرصود للطلب B لا يعني أنه لا يرتبط بأي معدة، ووجود تكرار يستدعي مراجعة المصدر؛ عدّ الأزواج المختلفة لا يثبت خلو البيانات من الأخطاء.</li>
      <li><strong>مدخلات غير صالحة:</strong> قيمة معدة <bdi dir="ltr"><code>None</code></bdi> أو اسم لا ينتمي للعينة أو زوج ناقص تعطي <bdi dir="ltr"><code>invalid-sample</code></bdi> بلا عدّ مؤكد. قيمة اكتمال نصية مثل <bdi dir="ltr"><code>"false"</code></bdi> أو حد أقصى منطقي أو سالب تعطي <bdi dir="ltr"><code>invalid-review</code></bdi>؛ لا تخلطها مع عينة ناقصة لكنها صحيحة.</li>
      <li><strong>حد أقصى فقط:</strong> عينة كاملة بدون ارتباطات تتوافق مع الحد الأقصى 1 المفترض، وحتى الحد 0 المفترض. وجود ارتباط واحد يتعارض مع الحد 0. لكن الحد الأدنى لم يُفحص؛ توافق العينة مع الحد الأقصى لا يثبت أن الطلب الفارغ مسموح.</li>
    </ul>
    <p class="mt-2 leading-7">جرّب تغيير <code dir="ltr">rule-open</code> إلى <code dir="ltr">sample-consistent</code> في فرع القرار المفتوح؛ يفشل أول اختبار لأنك خلطت بين الدليل والقاعدة. ثم أعده وغيّر المقارنة <code dir="ltr">&gt;</code> إلى <code dir="ltr">&gt;=</code>؛ يفشل الحد الصحيح بالضبط. كل الحالات <bdi dir="ltr">product-test=not-run</bdi>، وليست فحصًا لقاعدة بيانات أو سياسة فعلية في BorrowHub.</p>
    <p class="mt-2 leading-7"><strong>تجربة مستقلة: الفرق بين 0..1 و1..1.</strong> نفترض فقط في هذه الحالات التدريبية أن الحد الأقصى واحد، ولا نفترض أنه قرار BorrowHub. عند اكتمال سجل الطلبين، غياب معدة B يتوافق مع حد أدنى 0، لكنه يتعارض مع حد أدنى 1. إذا الرصد ناقص لا نحكم على B من الصفر المرصود؛ أما وجود معدتين صحيحتين لـ A فيثبت تعارضًا مع الحد الأقصى 1 حتى لو الرصد ناقص. عند وجود تعارض علوي نعرضه أولًا، لا قائمة شاملة بكل المخالفات.</p>
    <p class="mt-2 leading-7">الحد الأدنى المفتوح ليس صفرًا، والحد الأقصى المفتوح ليس غير محدود. يمكن كشف مخالفة حد أدنى معلوم في سجل كامل حتى لو الحد الأقصى لم يحسم؛ وإذا لم يظهر تعارض وبقي أحد الحدين مفتوحًا، النتيجة <bdi dir="ltr">rule-open</bdi> وليست اعتمادًا للعلاقة. حد أدنى أكبر من الحد الأقصى أو قيمة غير صالحة تعطي <bdi dir="ltr">invalid-review</bdi>. جرّب حذف فحص اكتمال الرصد في الدالة الثانية: سيُرفض B بلا دليل مكتمل. هذه الأمثلة لا تتحقق من قانون عمل أو قيد قاعدة بيانات حقيقي.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/diagrams/domain-model.md</code></bdi> اكتب العبارة اللغوية للعلاقة ومصدرها والحد الأدنى/الأقصى فقط إن حُسم كل منهما؛ إذا لم يحسم الحد سجّله كسؤال مفتوح، ولا تنقل قيم العينة كقاعدة. ظلّ على المستوى المفاهيمي؛ تصميم جدول الربط والقيود يأتي لاحقًا في ERD.</p>
    <p class="mt-2"><a href="#domain-handover-example" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى الفرق بين نوع المعدّة والقطعة والتسليم</a></p>
    <!-- reader-example-return:domain-multiplicity-local-lab -->
  </section>

  <!-- 4. Official PROMPT 06 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. برومبت توليد النموذج المفاهيمي (PROMPT 06 المعتمد)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      استخدم هذا البرومبت المعتمد لاستنطاق النموذج المفاهيمي لمشروعك من وثيقتي <code>docs/PRD.md</code> و<code>docs/user-flow.md</code>:
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 06 — Conceptual Domain Model (not UML)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 06">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Domain Analyst.
Read docs/PRD.md and docs/user-flow.md if available.
Create ONLY a conceptual Domain Model using Mermaid flowchart LR.
Show business concepts, their responsibilities, boundaries and labeled
relationships. Avoid SQL tables, PK/FK, data types, UML classes or methods.
Use cardinality only when confirmed. No invented business rules.
Save docs/diagrams/domain-model.md and domain-model.mmd.
Explain the model and open questions in Arabic.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * WAVE 2 ENTRIES EXPORT FOR TICKET 04
 * ========================================================================= */
export const t04Entries: TopicItem[] = [
  {
    id: 'mermaid-syntax',
    number: '07',
    slug: 'mermaid-syntax',
    title: 'صيغة Mermaid ومحرك التصيير في المتصفح',
    subtitle: 'كتابة المخططات ككود نصي قابل للإصدار والنسخ والتصيير المباشر',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'أدوات الرسم والنمذجة',
    summary: 'إتقان صيغة Mermaid.js كأداة رسم تعتمد على النصوص (Diagrams as Code)، واستخدام محرك التصيير المدمج ومحرر Mermaid Live، مع معالجة أخطاء الصياغة وفصل التوثيق عن التنفيذ البرمجي.',
    tags: ['Mermaid', 'Diagrams as Code', 'Mermaid Live', 'flowchart', 'sequenceDiagram', 'Syntax Error', 'RTL/LTR'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 4,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic07Html),
    htmlContent: topic07Html,

    goal: 'تمكين الطالب من صياغة مخططات Mermaid البرمجية والمعمارية بدقة، ومعاينة الرسوم محلياً ومشاركتها في ملفات docs/ عبر كتل كود LTR وشروحات RTL دون تعطيل القراءة.',
    prerequisites: [
      'معرفة أساسيات التوثيق المنظم في مجلد docs/',
      'معرفة صيغة Markdown الأساسية'
    ],
    steps: [
      '1. استوعب فلسفة Diagrams as Code: المخطط النصي يُحفظ في Git ويخضع للمراجعة والتعديل تماماً كالكود، ولا يُفقد سياقه كما يحدث مع الصور الثابتة.',
      '2. افتح محرر Mermaid Live (https://mermaid.live) وجرّب كتابة flowchart TD مع تعريف العقد والوصلات والأنماط التنسيقية.',
      '3. تعلّم التمييز بين اتجاهات الرسم: TD (من الأعلى للأسفل) للتدفقات، وLR (من اليسار لليمين) للمفاهيم والهياكل الأفقية.',
      '4. احرص على حصر كتل الكود باتجاه LTR حصراً داخل علامات ```mermaid مع كتابة الشروح العربية المحيطة باتجاه RTL لتجنب انقلاب الأسهم والرموز.',
      '5. افهم كيف يتعامل محرك التصيير المحلي مع أخطاء الكتابة: ظهور إشعار خطأ موضعي (Inline Error) دون إسقاط الصفحة أو كسر قراءة بقية التوثيق.',
      '6. جهّز قالباً نصياً للمخططات في مستودع مشروعك داخل docs/diagrams/ تمهيداً لرسم User Flow وDomain Model.'
    ],
    promptRefs: ['prompt-05-user-flow', 'prompt-06-conceptual-domain-model-not-uml'],
    outputs: [
      'docs/diagrams/README.md',
      'أكواد Mermaid قياسية صالحة للتصيير'
    ],
    checklist: [
      'فهم الفرق بين حفظ المخطط ككود نصي في Git وتخزينه كصورة نقطية جامدة.',
      'إتقان أنواع المخططات الأساسية في Mermaid (flowchart TD, flowchart LR, sequenceDiagram).',
      'الالتزام باتجاه LTR لكتل الكود النصية وRTL للشروح والتوثيق العربي.',
      'التأكد من جاهزية محرك التصيير المحلي والتعامل مع رسائل الأخطاء بوضوح دون تشويش التصفح.',
      'إنشاء مجلد docs/diagrams/ وتجهيزه لاستقبال مخططات التحليل القادمة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 7,
  },
  {
    id: 'user-flow-modeling',
    number: '08',
    slug: 'user-flow-modeling',
    title: 'نمذجة مسارات تدفق المستخدم (User Flow)',
    subtitle: 'رسم رحلة المستخدم وقراراته ومسارات النجاح والفشل استناداً إلى PRD',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'رحلة المستخدم وهندسة السلوك',
    summary: 'تحويل متطلبات PRD المعتمدة إلى مسارات تدفق مستخدم (User Flow) منضبطة بصيغة Mermaid flowchart TD، وتحديد نقاط القرار، ورسم مسار النجاح (Happy Path) ومسارات الفشل والاعتذار دون اختراع قواعد عمل غير موثقة.',
    tags: ['User Flow', 'Mermaid', 'Happy Path', 'Failure Path', 'Decision Points', 'PRD', 'BorrowHub'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 3,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic08Html),
    htmlContent: topic08Html,

    goal: 'صياغة مسار تدفق مستخدم كامل لنطاق الـ MVP يوضح خطوات المستخدم ونقاط القرار ومسارات النجاح والرفض، وتوثيقه في docs/user-flow.md استناداً الصارم لوثيقة PRD.',
    prerequisites: [
      'وثيقة متطلبات المنتج المعتمدة docs/PRD.md',
      'إتقان صيغة Mermaid flowchart TD من الموضوع السابق'
    ],
    steps: [
      '1. استخرج رحلات المستخدم الرئيسية من docs/PRD.md وحالات الاستخدام الأساسية لنطاق MVP.',
      '2. حدد نقطة البداية (Entry State) ونقطة النهاية (Exit State) لكل رحلة مستخدم مؤكدة.',
      '3. ارسم مسار النجاح الأساسي (Happy Path) من التصفح إلى إتمام العملية.',
      '4. حدد نقاط اتخاذ القرار (Decision Points) بصيغة شكل المعيّن {"{الشرط}"} وتفرعاته المباشرة (نعم / لا).',
      '5. ارسم مسارات الفشل والاعتذار (Failure Paths) مثل: تجاوز حد الاستعارة، الحساب غير معتمد، المعدة غير متوفرة.',
      '6. استخدم برومبت User Flow المعتمد (PROMPT 05) لإنشاء كود Mermaid flowchart TD دقيق دون إضافة أي سلوك غير موجود في PRD.',
      '7. احفظ المسار والشرح بالعربية في docs/user-flow.md وافحصه في عارض المخططات.'
    ],
    promptRefs: ['prompt-05-user-flow'],
    outputs: [
      'docs/user-flow.md',
      'مخطط Mermaid flowchart TD لمسارات MVP'
    ],
    checklist: [
      'ارتباط جميع المسارات بمتطلبات موثقة في PRD دون اختراع ميزات أو شاشات وهمية.',
      'ظهور مسار النجاح (Happy Path) بوضوح من البداية حتى المخرج النهائي.',
      'ظهور جميع نقاط القرار (Decision Points) وفروعها (نعم/لا) بصراحة.',
      'تغطية مسارات الفشل والاعتذار وكيفية تعافي المستخدم منها.',
      'صلاحية كود Mermaid flowchart TD وقابليته للتصيير دون أخطاء.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 8,
  },
  {
    id: 'conceptual-domain-model',
    number: '09',
    slug: 'conceptual-domain-model',
    title: 'النموذج المفاهيمي لمجال العمل (Conceptual Domain Model)',
    subtitle: 'تحديد مفاهيم العمل وعلاقاتها بلغة الأعمال دون تفاصيل تقنية أو جداول SQL',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'نمذجة مفاهيم الأعمال',
    summary: 'بناء نموذج مفاهيمي (Conceptual Domain Model) خالص بصيغة Mermaid flowchart LR يحدد مفاهيم النظام ومسؤولياتها والعلاقات بينها بلغة الأعمال، مع الالتزام التام بالابتعاد عن مفاتيح قواعد البيانات (No PK/FK)، وأنواع SQL، والكلاسات والدوال البرمجية.',
    tags: ['Domain Model', 'Conceptual', 'DDD', 'Business Terminology', 'No SQL Types', 'No DB Keys', 'Mermaid'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 2,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic09Html),
    htmlContent: topic09Html,

    goal: 'بناء وتوثيق نموذج مفاهيمي لنطاق MVP يربط مفاهيم العمل وعلاقاتها وحدودها بلغة واضحة يفهمها صاحب المشروع دون أي تفاصيل تقنية من عالم قواعد البيانات أو البرمجة.',
    prerequisites: [
      'وثيقة متطلبات المنتج docs/PRD.md',
      'مسارات تدفق المستخدم docs/user-flow.md',
      'قاموس مصطلحات المشروع المعتمد'
    ],
    steps: [
      '1. استخرج الكيانات ومفاهيم العمل الجوهرية (Domain Concepts) من PRD ومسارات تدفق المستخدم.',
      '2. عرّف مسؤولية كل مفهوم في جملة واحدة واضحة تعبر عن الغرض التجاري منه.',
      '3. ارسم العلاقات بين المفاهيم باستخدام مسميات لغة الأعمال (يقدم، يرتبط بـ، يخضع لفحص).',
      '4. احذر خلط المفاهيم بالتقنية: امنع تماماً إضافة مفاتيح أساسية أو أجنبية (PK/FK)، أو أنواع بيانات SQL، أو دوال برمجية.',
      '5. استخدم برومبت النموذج المفاهيمي المعتمد (PROMPT 06) لتوليد كود Mermaid flowchart LR منضبط.',
      '6. احفظ النموذج في docs/diagrams/domain-model.md وملف domain-model.mmd واشرح المفاهيم بالعربية.'
    ],
    promptRefs: ['prompt-06-conceptual-domain-model-not-uml'],
    outputs: [
      'docs/diagrams/domain-model.md',
      'docs/diagrams/domain-model.mmd'
    ],
    checklist: [
      'النموذج مفاهيمي خالص: خلو تام من مفاتيح PK/FK ومعرفات الجداول الفنية.',
      'خلو تام من أنواع بيانات SQL (مثل VARCHAR, INT, TIMESTAMP).',
      'خلو تام من الدوال البرمجية (Methods) أو تمثيل كلاسات الـ OOP.',
      'تسمية العلاقات بين المفاهيم بأفعال أعمال صريحة ومفهومة لأصحاب الشأن.',
      'حفظ وتوثيق النموذج في docs/diagrams/domain-model.md والتأكد من صحة تصييره.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 9,
  },
];
