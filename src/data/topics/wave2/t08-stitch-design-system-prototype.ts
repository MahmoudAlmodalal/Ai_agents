import { BORROWHUB_SCREEN_ROUTES as screenRoute } from '@/src/data/borrowHubScreenRoutes';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 21: GOOGLE STITCH & REFERENCE SCREEN (تصميم الشاشة المرجعية)
 * Sequence Position: 21
 * ========================================================================= */
export const topic21StitchHtml = `
<section id="topic-21-stitch" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 21 · المحطة الأساسية</span>
    <span class="step-pill">تصميم الواجهات والشاشة المرجعية</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">تصميم الشاشة المرجعية الأولى في Google Stitch</h2>
      <div class="step-subtitle">تأسيس الهوية البصرية ونمط التخطيط واللغة المشتركة بشاشة تمثيلية واحدة قبل توليد بقية الشاشات</div>
    </div>
  </div>

  <!-- 1. The Single Reference Screen Rule -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. قاعدة الشاشة المرجعية الواحدة: منع الانجراف البصري والتشتت</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      الخطأ الفادح الأكثر شيوعاً عند استخدام أدوات التصميم بالذكاء الاصطناعي (مثل <strong>Google Stitch</strong>) هو كتابة برومبت ضخم يطلب توليد كامل شاشات التطبيق دفعة واحدة. هذه الممارسة قد تؤدي إلى <strong>الانجراف البصري (Visual Drift)</strong>: تباين أحجام الأزرار وهوامش الحقول من شاشة لأخرى، اختلال لوحة الألوان، وتناقض التايبوجرافي وتجربة المستخدم بين الصفحات.
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      يقترح هذا التمرين البدء بشاشة مرجعية تمثيلية واحدة فقط (One Reference Screen First). اختر شاشة محورية من نطاق النسخة الأولى (MVP)، ثم وثّق قراراتها المرئية ومصدرها وحالتها قبل تطبيقها على شاشات أخرى؛ مثال BorrowHub اختياري ولا يثبت وجود تصميم مولد أو قرار معتمد.
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">🎯</span>
        <span>لماذا شاشة واحدة أولاً؟</span>
      </div>
      <p class="leading-7">
      الشاشة المرجعية دليل على القرارات المرئية التي يمكن فحصها في ذلك التصميم، وليست دليلاً على قاعدة عامة لكل مشروع. وثّق الخطوط والمسافات والألوان وأشكال المكونات التي تظهر فعلاً، وميّزها عن المقترحات. يمكن تجربة قاعدة 60-30-10 أو مقياس مسافات 8px كاتفاق اختياري للمشروع، لكن لا تعتبرهما متطلبين عالميين ولا تفرضهما إذا خالفا المرجع أو احتياج المستخدم.
      </p>
    </div>
  </div>

  <!-- 2. Tool Reference & Availability Status -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. مرجع Google Stitch وحالة التوفر الفعلي للأداة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نلتزم في هذا المسار التعليمي بعرض الروابط الرسمية المعتمدة وتوضيح حالة التوفر الفعلية للأدوات دون اختراع روابط وهمية أو تزييف توفر الميزات:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الأداة / المرجع</th>
            <th>الوظيفة في هذا الموضوع</th>
            <th>الرابط الرسمي المعتمد</th>
            <th>حالة التوفر الفعلي والتوجيه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Google Stitch</strong></td>
            <td>توليد الواجهات والشاشات وتجربتها بصرياً انطلاقاً من الوصف النصي</td>
            <td><a href="https://stitch.withgoogle.com/" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">stitch.withgoogle.com</a></td>
            <td>قد يتطلب حساباً مؤهلاً؛ تحقق من الإتاحة والميزات الحالية. إذا تعذر الوصول فسجّل إنشاء الشاشة Not Run.</td>
          </tr>
          <tr>
            <td><strong>Google Codelab: Design to Code</strong></td>
            <td>دليل Google الإرشادي العملي لربط التصميم بالكود</td>
            <td><a href="https://codelabs.developers.google.com/design-to-code-with-antigravity-stitch?hl=ar" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">codelabs.developers.google.com</a></td>
            <td><span class="badge-available">توثيق مرجعي متاح</span> (مادة تعليمية رسمية باللغة العربية تشرح تكامل Stitch)</td>
          </tr>
          <tr>
            <td><strong>بديل أداة التصميم عند تعذر الوصول</strong></td>
            <td>تصميم الشاشة التمثيلية عبر Figma أو HTML Wireframe بنفس البرومبت</td>
            <td><span class="text-[var(--text-muted)]">مسار بديل محلي</span></td>
            <td><span class="badge-conditional">مسار بديل مشروط</span> (إذا لم تتوفر الأداة في حسابك، يمكن تطبيق البرومبتات ذاتها على Figma أو عارض HTML دون تغيير القواعد)</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>تنبيه هندسي: تأجيل أدوات التنفيذ والكود</span>
      </div>
      <p class="leading-7">
        في هذا الموضوع (موضوع 21) والموضوعين التاليين (22 و23)، ينصب عمل الطالب كلياً على <strong>التصميم وتجربة المستخدم</strong>. لا نثبت وكلاء برمجة (AI Coding Agents)، ولا نربط Stitch MCP، ولا نعد ملف DESIGN.md أو بيئة Next.js؛ فهذه الأدوات موقعها الصحيح يبدأ من الموضوع 24 فصاعداً بعد اعتماد التصميم بالكامل.
      </p>
    </div>
  </div>

  <!-- 3. Master Stitch Prompt Generator (PROMPT 16) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. البرومبت الرئيسي لمشروعك في Google Stitch (PROMPT 16)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا تبدأ بكتابة أوامر عشوائية داخل Stitch. استخدم برومبت مولّد البرومبت الرئيسي (PROMPT 16) المعتمد في المسار، والذي يوجّه النموذج لقراءة <code>PRD.md</code> و<code>UX_BLUEPRINT.md</code> و<code>SCREEN_INVENTORY.md</code> وتوليد برومبت Stitch مخصص بالكامل لمشروعك، مع حثّه صراحةً على توليد <strong>شاشة تمثيلية واحدة فقط</strong>:
    </p>

    <!-- Copyable PROMPT 16 Container -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 16 — Project-Specific Stitch Master Prompt Generator</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ برومبت 16">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Google Stitch Prompt Engineer.
Read PRD, UX_BLUEPRINT.md, SCREEN_INVENTORY.md and approved branding.
Generate a READY-TO-PASTE master prompt for Google Stitch tailored to
this actual product: its users, platform, roles, journeys, layout needs,
accessibility, language, RTL if relevant, visual direction and shared UI rules.
Ask Stitch to produce ONE representative MVP screen first and establish
a consistent design direction. Do not generate all screens at once.
Save docs/STITCH_MASTER_PROMPT.md.</code></pre>
    </div>

    <p class="leading-8 text-[var(--text-muted)]">
      احفظ الناتج المولّد في مستودع مشروعك داخل ملف <code>docs/STITCH_MASTER_PROMPT.md</code> قبل تطبيقه في واجهة Stitch، ليكون سجلاً موثقاً يخضع للمراجعة والإصدار في Git.
    </p>
  </div>

  <!-- 4. Case Study: BorrowHub Reference Screen Structure -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. دراسة حالة BorrowHub: تشريح الشاشة المرجعية (Browse Equipment)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في مشروع BorrowHub (وهو دراسة حالة استرشادية واختيارية توضح طريقة التحليل، ويمكنك استبدالها بشاشة تمثيلية في مشروعك الخاص دون أي قيود)، تم اختيار شاشة <strong>تصفح المعدات (Browse Equipment)</strong> كشاشة مرجعية؛ لأنها تجمع أهم مكونات المنصة وقواعد العمل الموثقة في وثيقة PRD:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>الشريط العلوي (Navbar):</strong> يوضح هوية المنصة، ودور المستخدم (طالب معتمد)، ومؤشر الاستعارات النشطة الحالية (حد أقصى جهازين - PRD Rule 3).</li>
      <li><strong>شريط البحث والتصفية:</strong> بحث فوري مع فلترة حسب الأقسام (كاميرات، حواسيب، بروجكتورات).</li>
      <li><strong>شبكة البطاقات (Cards Grid):</strong> بطاقة المعدة القياسية، وتتضمن: صورة العنصر، اسمه، قسمه، شارة حالة التوفر (متاح: X وحدات / محجوز بالكامل)، وزر الإجراء الأساسي (CTA).</li>
      <li><strong>التوجيه العربي الكامل (RTL):</strong> محاذاة العناصر من اليمين لليسار مع إبقاء المسميات التقنية الإنجليزية واضحة.</li>
    </ul>

    <!-- Visual Structural Diagram / SVG Wireframe -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (11): رسم توضيحي اختياري لشاشة BorrowHub المرجعية</h4>
    <p id="reference-screen-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">يبدأ المخطط من اليمين مثل شاشة RTL. استخدم التمرير الأفقي بالسحب أو بسهم اليسار بعد التركيز، وسهم اليمين للعودة. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="rtl" role="region" tabindex="0" aria-label="عرض الشاشة المرجعية بالحجم الكامل" aria-describedby="reference-screen-diagram-scroll-help">
      <svg viewBox="0 0 800 420" width="800" height="420" direction="ltr" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="رسم تخطيطي للشاشة المرجعية تصفح المعدات">
          <rect data-diagram-ground x="0" y="0" width="800" height="420" rx="8" fill="#0f172a"/>
          <!-- Top Navbar -->
          <rect x="0" y="0" width="800" height="50" fill="#1e293b"/>
          <circle cx="765" cy="25" r="12" fill="#2563eb"/>
          <text x="740" y="30" fill="#f8fafc" font-size="14" font-weight="bold" text-anchor="end">BorrowHub · نظام استعارة الأجهزة</text>
          <rect x="180" y="12" width="180" height="26" rx="13" fill="#334155"/>
          <text x="270" y="29" fill="#93c5fd" font-size="11" font-weight="bold" text-anchor="middle">استعارات نشطة: 1 من 2 (الحد الأقصى)</text>
          <circle cx="50" cy="25" r="14" fill="#10b981"/>
          <text x="50" y="29" fill="#0f172a" font-size="11" font-weight="bold" text-anchor="middle">طالب</text>

          <!-- Search & Filter Bar -->
          <rect x="30" y="68" width="520" height="42" rx="6" fill="#1e293b" stroke="#334155"/>
          <text x="530" y="94" fill="#cbd5e1" font-size="12" text-anchor="end">🔍 ابحث باسم المعدة، الكاميرا، المعمل...</text>
          <rect x="565" y="68" width="105" height="42" rx="6" fill="#1e293b" stroke="#334155"/>
          <text x="617" y="94" fill="#94a3b8" font-size="12" text-anchor="middle">التصنيف: الكل ▾</text>
          <rect x="685" y="68" width="85" height="42" rx="6" fill="#2563eb"/>
          <text x="727" y="94" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">بحث</text>

          <!-- Card 1 (Available) -->
          <rect x="535" y="125" width="235" height="265" rx="8" fill="#1e293b" stroke="#334155"/>
          <rect x="535" y="125" width="235" height="120" rx="8" fill="#334155"/>
          <text x="652" y="190" fill="#94a3b8" font-size="13" text-anchor="middle">📷 صورة المعدة</text>
          <text x="755" y="265" fill="#f8fafc" font-size="13" font-weight="bold" text-anchor="end">Sony Alpha A7 IV</text>
          <text x="755" y="285" fill="#94a3b8" font-size="11" text-anchor="end">معمل الميديا والتوثيق</text>
          <rect x="660" y="300" width="95" height="22" rx="4" fill="#064e3b"/>
          <text x="707" y="315" fill="#34d399" font-size="10" font-weight="bold" text-anchor="middle">متاح: 4 وحدات</text>
          <rect x="550" y="335" width="205" height="34" rx="6" fill="#2563eb"/>
          <text x="652" y="357" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">عرض التفاصيل</text>

          <!-- Card 2 (Limited Stock) -->
          <rect x="282" y="125" width="235" height="265" rx="8" fill="#1e293b" stroke="#334155"/>
          <rect x="282" y="125" width="235" height="120" rx="8" fill="#334155"/>
          <text x="399" y="190" fill="#94a3b8" font-size="13" text-anchor="middle">💻 صورة اللابتوب</text>
          <text x="502" y="265" fill="#f8fafc" font-size="13" font-weight="bold" text-anchor="end">MacBook Pro 16 M3</text>
          <text x="502" y="285" fill="#94a3b8" font-size="11" text-anchor="end">معمل الذكاء الاصطناعي</text>
          <rect x="407" y="300" width="95" height="22" rx="4" fill="#451a03"/>
          <text x="454" y="315" fill="#fbbf24" font-size="10" font-weight="bold" text-anchor="middle">متاح: 1 وحدة فقط</text>
          <rect x="297" y="335" width="205" height="34" rx="6" fill="#2563eb"/>
          <text x="399" y="357" fill="#fff" font-size="12" font-weight="bold" text-anchor="middle">عرض التفاصيل</text>

          <!-- Card 3 (Unavailable / Reserved) -->
          <rect x="30" y="125" width="235" height="265" rx="8" fill="#1e293b" stroke="#334155"/>
          <rect x="30" y="125" width="235" height="120" rx="8" fill="#334155"/>
          <text x="147" y="190" fill="#94a3b8" font-size="13" text-anchor="middle">📽️ صورة البروجكتور</text>
          <text x="250" y="265" fill="#f8fafc" font-size="13" font-weight="bold" text-anchor="end">Epson 4K Laser</text>
          <text x="250" y="285" fill="#94a3b8" font-size="11" text-anchor="end">قاعة المؤتمرات</text>
          <rect x="155" y="300" width="95" height="22" rx="4" fill="#450a0a"/>
          <text x="202" y="315" fill="#f87171" font-size="10" font-weight="bold" text-anchor="middle">محجوز بالكامل</text>
          <rect x="45" y="335" width="205" height="34" rx="6" fill="#334155"/>
          <text x="147" y="357" fill="#94a3b8" font-size="12" font-weight="bold" text-anchor="middle">غير متوفر حالياً</text>
        </svg>
    </div>
    <p class="diagram-caption text-xs text-[var(--text-muted)] mt-2">الشكل نموذج توضيحي داخل دراسة BorrowHub الاختيارية، وليس نتيجة تشغيل Stitch أو اعتماداً بصرياً. قارنه بمصادر مشروعك ولا تنقل قيمه دون دليل.</p>
    <section aria-label="شرح الشاشة المرجعية BorrowHub" class="mt-3 rounded-lg border border-[var(--border-color)] p-3">
      <h4 class="font-bold">المخطط بالنص</h4>
      <ol class="list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>الشريط يعرض هوية BorrowHub والطالب وعدد استعاراته التمثيلي. ثم البحث والتصنيف وشبكة تبدأ من اليمين؛ كاميرا متاحة بأربع وحدات، حاسوب بقيت منه وحدة، وجهاز عرض محجوز بالكامل.</li>
        <li>الإجراء على البطاقتين المتاحتين في هذا الرسم «عرض التفاصيل» للانتقال إلى SCR-03؛ فتح التفاصيل لا ينشئ طلبًا. راجع مصفوفة الرحلة لمعرفة السلوك المعتمد للعنصر غير المتاح، ولا تعتمد الشارة أو إخفاء الزر كتحقق صلاحية.</li>
        <li>هذا رسم توضيحي غير تفاعلي، وليس قياسًا لمقاسات الواجهة أو اختبارًا للبحث أو توفر المعدات أو حفظ طلب. قارن مع المرجع المعتمد في نفس العرض والحالة، ولا تستعمل قياسات الرسم بدل اختبار المكون الحقيقي.</li>
      </ol>
    </section>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="reference-refinement-local-lab">
    <h4 id="reference-refinement-local-lab" class="text-lg font-black">مختبر محلي: هل التنقيح أصلح المشكلة وحافظ على المرجع؟</h4>
    <p class="mt-2 leading-7">تخيّل نسختين تدريبيتين لنفس بطاقة الكتالوج <bdi dir="ltr">SCR-02</bdi> في وضع الطالب المعتمد وبعرض 390px. في مراجعة افتراضية اختار الفريق رفع ارتفاع الزر من 34 إلى 44px كحد أدنى للراحة خاص بهذه الشاشة، مش معيار WCAG عامًا. طلب التنقيح تغيير الارتفاع فقط، مع إبقاء المسافات الأخرى واللون ومعنى الإجراء (فتح التفاصيل SCR-03) وشارة التوفر كما هي. لا يثبت الرسم أعلاه هذه القياسات ولا أن وجهته تعمل.</p>
    <p class="mt-2 leading-7">قارن في البداية معرّف النسخة السابقة واللاحقة وسياق المراجعة. لا تقارن شاشة الطالب بحالة الزائر أو لقطة الجوال بالديسكتوب ثم تحكم أن التعديل نجح. إذا تغيّر عرض الجهاز أو بيانات التوفر، أعد المقارنة في سياق مماثل بدل تفسير كل فرق على أنه عيب بصري.</p>
    <p class="mt-2 leading-7">يمكنك حل التمرين على الورق. إن أردت تشغيل المقارنة، انسخ الكود إلى ملف تدريبي منفصل <bdi dir="ltr"><code>reference_refinement_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python reference_refinement_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). الأرقام والملصقات مسجّلة يدويًا وافتراضية؛ لا نولّد شاشة أو نقيس بكسلات أو نقرأ مشروع Stitch أو نبدأ تنفيذ المنتج. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · reference_refinement_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مراجعة التنقيح">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Manually recorded, synthetic design review observations.
BEFORE = {
    "revision": "reference-v1", "screen": "SCR-02",
    "role": "approved-student", "viewport": 390,
    "state": "available-card", "direction": "rtl",
    "buttonHeight": 34, "spacing": 16,
    "colorToken": "primary", "cta": "open-details",
    "destination": "SCR-03", "stockLabel": "available-4"
}
CONTEXT = ("screen", "role", "viewport", "state", "direction")
PRESERVE = ("spacing", "colorToken", "cta", "destination", "stockLabel")
AFTER = dict(BEFORE, revision="reference-v2",
             comparedAgainst="reference-v1", buttonHeight=44)

def review(candidate):
    needed = ("revision", "comparedAgainst", "buttonHeight") + CONTEXT + PRESERVE
    if any(candidate.get(key) is None for key in needed):
        return "evidence-incomplete"
    if candidate["comparedAgainst"] != BEFORE["revision"]:
        return "wrong-baseline"
    if candidate["revision"] == BEFORE["revision"]:
        return "candidate-not-identified"
    if any(candidate[key] != BEFORE[key] for key in CONTEXT):
        return "context-mismatch"
    if candidate["buttonHeight"] &lt; 44:
        return "target-not-met"
    if any(candidate[key] != BEFORE[key] for key in PRESERVE):
        return "unrequested-change"
    return "review-subset-aligned"

cases = [
    ("only-height", AFTER, "review-subset-aligned"),
    ("old-baseline", dict(AFTER, comparedAgainst="reference-v0"), "wrong-baseline"),
    ("same-revision", dict(AFTER, revision="reference-v1"), "candidate-not-identified"),
    ("different-screen", dict(AFTER, screen="SCR-05"), "context-mismatch"),
    ("different-role", dict(AFTER, role="guest"), "context-mismatch"),
    ("different-viewport", dict(AFTER, viewport=1440), "context-mismatch"),
    ("different-state", dict(AFTER, state="unavailable-card"), "context-mismatch"),
    ("too-short", dict(AFTER, buttonHeight=43), "target-not-met"),
    ("changed-spacing", dict(AFTER, spacing=8), "unrequested-change"),
    ("changed-destination", dict(AFTER, destination="favorites"), "unrequested-change"),
    ("changed-label", dict(AFTER, stockLabel="available-0"), "unrequested-change"),
    ("missing-observation", dict(AFTER, colorToken=None), "evidence-incomplete"),
]
for name, candidate, expected in cases:
    result = review(candidate)
    assert result == expected, (name, result)
    print(name, result, "stitch-run=not-run", "approval=pending")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> وصول الارتفاع إلى 44 لا يكفي إذا تغيّر مسار الزر أو اختل لون أو هامش متفق عليه. النسخة ذات السياق المختلف أو القياس المفقود تحتاج مراجعة أخرى. النتيجة المتسقة هنا تخص الصفات المحددة فقط؛ لا تثبت تطابق كل بكسل أو قابلية الوصول أو صلاحية التنفيذ.</p>
    <p class="mt-2 leading-7">في نسختك التدريبية، بدّل <code dir="ltr">if candidate["buttonHeight"] &lt; 44:</code> إلى <code dir="ltr">if candidate["buttonHeight"] &lt; 43:</code>؛ يفشل اختبار ارتفاع 43. ثم أعد الشرط وجرب حذف <code dir="ltr">destination</code> من المقارنة: سينكشف تنقيح بدّل وجهة الزر مع بقاء شكله.</p>
    <p class="mt-2 leading-7">في وثيقة مراجعة الشاشة المرجعية سجّل معرّفي النسختين، الشاشة والدور والحالة والعرض المتفق عليه، القياس قبل وبعد، وما يجب أن يبقى ثابتًا، وحدود الملاحظة. اجعل القرار البصري منفصلًا عن الاختبارات لاحقًا. لا تتطلب هذه التجربة حسابًا أو مفاتيح، وكل الحالات <bdi dir="ltr">stitch-run=not-run</bdi> و<bdi dir="ltr">approval=pending</bdi>.</p>
    <!-- reader-example-return:reference-refinement-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="reference-image-fit-proof">
    <h4 id="reference-image-fit-proof" class="text-lg font-black">مختبر التصميم: نفس مقاس الإطار، هل الصورة نفسها كاملة؟</h4>
    <p class="mt-2 leading-7">إذا كانت الشاشة المرجعية أو صورة المنتج بنسبة 2:1 ووضعناها في بطاقة مربعة، لا يكفي أن تقيس عرض البطاقة وارتفاعها لتقبل أنها مطابقة. يمكن أن يكون الإطار نفسه في كل النسخ، بينما تُقص أجزاء من المحتوى أو تتشوّه نسبه. نستخدم رسمة اصطناعية واحدة 600×300 فيها علامتان عند الحافتين ودائرة وسطية، داخل أربعة إطارات 240×240 في هذا التمرين.</p>
    <p class="mt-2 leading-7">توقّع نتيجة <code dir="ltr">object-fit: contain</code> التي تُبقي الصورة كاملة مع المساحة الفارغة، مقابل <code dir="ltr">cover</code> الذي يملأ الإطار محافظًا على النسبة لكن يقصّ الزائد. <code dir="ltr">object-position</code> يغيّر موضع الجزء الظاهر ولا يُعيد الجزء المقطوع. أما <code dir="ltr">fill</code> فيمدد المصدر إلى المقاس المطلوب؛ قد تتشوّه النسبة. اختر بناءً على معنى الصورة لا رغبة ملء المساحة فقط.</p>
    <p class="mt-2 leading-7">انسخ إلى ملف <code dir="ltr">reference_image_fit_lab.html</code> وافتحه محليًا. المصدر SVG اصطناعي مضمّن في بيانات الصورة نفسها مع السماح بالتمدد في حالة fill. لا يوجد أصل خارجي أو JavaScript أو اعتماديات. افحص النسخة على عرض 320px وعلى شاشة أوسع، وقارن كل صورة بالمصدر: الشكل والحدود والمحتوى الظاهر، وليس أبعاد العنصر وحدها.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / CSS · reference_image_fit_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مقاس وقص الصورة المرجعية">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width,initial-scale=1"&gt;
&lt;title&gt;المرجع البصري في إطار ثابت&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem/1.7 system-ui,sans-serif; padding: 12px; margin: 0; }
  main { max-width: 1100px; margin: auto; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,260px),1fr)); gap: 12px; }
  figure { min-width: 0; border: 1px solid #65758c; padding: 8px; margin: 0; border-radius: 8px; }
  img { display: block; width: 240px; height: 240px; max-width: 100%; background: white; outline: 1px solid #65758c; }
  #contain { object-fit: contain; object-position: center; }
  #cover { object-fit: cover; object-position: center; }
  #cover-left { object-fit: cover; object-position: left center; }
  #fill { object-fit: fill; object-position: center; }
  figcaption { margin-bottom: 8px; font-weight: 700; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;مرجع واحد، أربعة إطارات&lt;/h1&gt;
  &lt;p&gt;المصدر الاصطناعي 600×300. العلامتان عند الحافتين والدائرة في الوسط.&lt;/p&gt;
  &lt;div class="grid"&gt;
    &lt;figure&gt;
      &lt;figcaption&gt;contain — إظهار الصورة كاملة&lt;/figcaption&gt;
      &lt;img id="contain" alt="مرجع تدريبي بحافتين ودائرة مركزية" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22600%22%20height%3D%22300%22%20viewBox%3D%220%200%20600%20300%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%22600%22%20height%3D%22300%22%20fill%3D%22%23303030%22%2F%3E%3Crect%20width%3D%22100%22%20height%3D%22300%22%20fill%3D%22%23e11d48%22%2F%3E%3Crect%20x%3D%22500%22%20width%3D%22100%22%20height%3D%22300%22%20fill%3D%22%23164eae%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22150%22%20r%3D%2260%22%20fill%3D%22%2310a650%22%2F%3E%3C%2Fsvg%3E"&gt;
    &lt;/figure&gt;
    &lt;figure&gt;
      &lt;figcaption&gt;cover center — قص حول الوسط&lt;/figcaption&gt;
      &lt;img id="cover" alt="مرجع تدريبي بحافتين ودائرة مركزية" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22600%22%20height%3D%22300%22%20viewBox%3D%220%200%20600%20300%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%22600%22%20height%3D%22300%22%20fill%3D%22%23303030%22%2F%3E%3Crect%20width%3D%22100%22%20height%3D%22300%22%20fill%3D%22%23e11d48%22%2F%3E%3Crect%20x%3D%22500%22%20width%3D%22100%22%20height%3D%22300%22%20fill%3D%22%23164eae%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22150%22%20r%3D%2260%22%20fill%3D%22%2310a650%22%2F%3E%3C%2Fsvg%3E"&gt;
    &lt;/figure&gt;
    &lt;figure&gt;
      &lt;figcaption&gt;cover left — تقديم الحافة اليسرى&lt;/figcaption&gt;
      &lt;img id="cover-left" alt="مرجع تدريبي بحافتين ودائرة مركزية" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22600%22%20height%3D%22300%22%20viewBox%3D%220%200%20600%20300%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%22600%22%20height%3D%22300%22%20fill%3D%22%23303030%22%2F%3E%3Crect%20width%3D%22100%22%20height%3D%22300%22%20fill%3D%22%23e11d48%22%2F%3E%3Crect%20x%3D%22500%22%20width%3D%22100%22%20height%3D%22300%22%20fill%3D%22%23164eae%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22150%22%20r%3D%2260%22%20fill%3D%22%2310a650%22%2F%3E%3C%2Fsvg%3E"&gt;
    &lt;/figure&gt;
    &lt;figure&gt;
      &lt;figcaption&gt;fill — تمديد الصورة إلى الإطار&lt;/figcaption&gt;
      &lt;img id="fill" alt="مرجع تدريبي بحافتين ودائرة مركزية" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22600%22%20height%3D%22300%22%20viewBox%3D%220%200%20600%20300%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%22600%22%20height%3D%22300%22%20fill%3D%22%23303030%22%2F%3E%3Crect%20width%3D%22100%22%20height%3D%22300%22%20fill%3D%22%23e11d48%22%2F%3E%3Crect%20x%3D%22500%22%20width%3D%22100%22%20height%3D%22300%22%20fill%3D%22%23164eae%22%2F%3E%3Ccircle%20cx%3D%22300%22%20cy%3D%22150%22%20r%3D%2260%22%20fill%3D%22%2310a650%22%2F%3E%3C%2Fsvg%3E"&gt;
    &lt;/figure&gt;
  &lt;/div&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف المقارنة البصرية المتوقعة</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li><code dir="ltr">contain</code>: الصورة الفعلية 240×120 في المنتصف، والعلامتان الحمراء والزرقاء ظاهرتان؛ فراغ أبيض أعلى وأسفل. الدائرة تبقى دائرة.</li>
        <li><code dir="ltr">cover center</code>: الصورة تُقاس 480×240 ثم تُقص حول المنتصف، فتختفي العلامتان الطرفيتان. لا يعني بقاء الدائرة سليمة أن كل المحتوى موجود.</li>
        <li><code dir="ltr">cover left</code>: تظهر الحافة الحمراء، لكن الطرف الأزرق يظل خارج الإطار. تغيير المحاذاة لا يجعل الصورة كاملة.</li>
        <li><code dir="ltr">fill</code>: تظهر العلامتان، لكن الدائرة تمددت في الاتجاه الرأسي إلى شكل بيضاوي لأن نسبة الإطار مختلفة عن المصدر. في الأمثلة الأربعة مقاس عنصر الصورة نفسه 240×240.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">في <code dir="ltr">docs/STITCH_SCREEN_REFERENCES.md</code> سجّل معرّف المرجع وعرض العرض وقياس الإطار وطريقة العرض وما بقي ظاهرًا، وأي قصّ أو تشوّه غير مقبول. إذا كانت اللقطة تتضمن نصًا أو حالة مطلوبة فلا تقبل قصّها لمجرد ملء البطاقة؛ اختبر أيضًا القراءة والتكبير والتفاعلات في الواجهة الحقيقية. هذا فحص CSS وصورة تدريبية فقط، لا تشغيل Google Stitch أو اعتماد تصميم أو فحص قارئ شاشة أو نص داخل لقطة حقيقية. مراجع: <a href="https://www.w3.org/TR/css-images-3/#the-object-fit" class="underline">CSS Images: object-fit</a> · <a href="https://www.w3.org/TR/css-images-3/#the-object-position" class="underline">object-position</a>.</p>
    <!-- reader-example-return:reference-image-fit-proof -->
  </section>

  <!-- 5. Single Screen Refinement (PROMPT 19) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. تنقيح الشاشة المرجعية حتى الاعتماد (PROMPT 19)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نادراً ما يُعطي التوليد الأول نتيجة متكاملة من المحاولة الأولى. عند رصد مشكلات بصرية (مثل هوامش غير متناسقة، خط غير مقروء في وضع الموبايل، أو شارات حالة باهتة التباين)، <strong>لا تُعد توليد المشروع بالكامل</strong>، بل استخدم برومبت التنقيح الفردي (PROMPT 19) المخصص لمعالجة المشكلات المرصودة في هذه الشاشة حصراً مع تثبيت بقية القرارات:
    </p>

    <!-- Copyable PROMPT 19 Container -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 19 — Single Screen Refinement in Stitch</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ برومبت 19">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Improve ONLY the selected screen.
Specific problems to correct: [WRITE OBSERVED PROBLEMS].
Preserve the approved Design System, content, user role, functions,
navigation destinations and shared component patterns.
Explain what changed. Do not redesign unrelated screens or add features.</code></pre>
    </div>

    <p class="leading-8 text-[var(--text-muted)]">
      كرر دورة التنقيح حتى تصبح الشاشة التمثيلية مطابقة لكافة معايير القبول. بمجرد اعتمادها، تكون جاهزاً للانتقال إلى الموضوع التالي لاستخراج نظام التصميم وصياغة برومبتات منفصلة لبقية شاشات المشروع.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 22: DESIGN SYSTEM & SCREEN PROMPTS (قواعد نظام التصميم وبرومبتات الشاشات)
 * Sequence Position: 22
 * ========================================================================= */
export const topic22DesignSystemHtml = `
<section id="topic-22-design-system" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 22 · المحطة الأساسية</span>
    <span class="step-pill">النظم البصرية وتوليد الشاشات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">قواعد نظام التصميم وتوليد برومبتات الشاشات المنفصلة</h2>
      <div class="step-subtitle">استخراج الرموز المرئية الموثقة أو تسجيلها UNKNOWN، ثم كتابة برومبت مستقل لكل شاشة دون كتابة كود</div>
    </div>
  </div>

  <!-- 1. Design System Rules & Core Anatomy -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. القواعد الهندسية لنظام التصميم (Design System Rules)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نظام التصميم يوثق القرارات المرئية التي اختارها المشروع ومصادرها، ثم يساعد الفريق على تطبيقها باتساق. استخرج القواعد التي يدعمها دليل شاشة متاحة فعلاً؛ إذا لم تتوفر شاشة أو مراجعة، سجل القيمة <code>UNKNOWN</code> أو كمقترح يحتاج قراراً. الأمثلة التالية وسائل اختيارية للنقاش، وليست قواعد إلزامية لكل واجهة:
    </p>

    <div class="grid-3col my-6" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.25rem;">
      <!-- Rule 1: Colors 60-30-10 -->
      <div class="card-inner" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem;">
        <h4 style="color: #3b82f6; margin-bottom: 0.5rem; font-weight: bold;">🎨 قاعدة الألوان 60-30-10</h4>
        <p style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.7;">
          قاعدة 60-30-10 اقتراح بصري اختياري لتجربة توزيع الألوان، وليست نسبة نجاح عامة. إذا جرّبها المشروع، راجعها مقابل الشاشة المرجعية واحتياجات القراءة والتباين؛ قد تحتاج الواجهات إلى توزيع آخر، ولا يقتصر اللون البارز بالضرورة على أزرار الإجراء.
        </p>
      </div>

      <!-- Rule 2: Typography Scale -->
      <div class="card-inner" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem;">
        <h4 style="color: #10b981; margin-bottom: 0.5rem; font-weight: bold;">📐 مقياس التايبوجرافي المتزن</h4>
        <p style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.7;">
          يمكن أن تكون Cairo وInter أو أحجام H1/H2/Body أمثلة أولية فقط. اختر الخطوط والأحجام وارتفاع السطر من متطلبات المشروع ومراجعة القراءة الفعلية؛ لا توجد عائلة خط أو قيمة واحدة تناسب جميع اللغات والشاشات.
        </p>
      </div>

      <!-- Rule 3: 8px Grid Spacing -->
      <div class="card-inner" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem;">
        <h4 style="color: #a855f7; margin-bottom: 0.5rem; font-weight: bold;">📏 شبكة المسافات القياسية (8px Grid)</h4>
        <p style="font-size: 0.9rem; color: var(--text-muted); line-height: 1.7;">
          يمكن تجربة شبكة 8px أو مقياس آخر لتنظيم المسافات، بشرط أن يتوافق مع المرجع واحتياجات التخطيط. سجل القيم التي اعتمدها المشروع فقط، واترك غير المقاس أو غير المحسوم كـ <code>UNKNOWN</code>.
        </p>
      </div>
    </div>

    <!-- Common UI states to consider -->
    <div class="table-container my-6">
      <h4 class="font-bold text-[var(--text-main)] mb-3">حالات واجهة شائعة تُراجع عند انطباقها (UI States to Consider)</h4>
      <table class="data-table">
        <thead>
          <tr>
            <th>الحالة التفاعلية</th>
            <th>الظهور السلوكي في الواجهة</th>
            <th>توجيه عند الحاجة</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. الحالة الافتراضية (Default / Populated)</strong></td>
            <td>عرض البيانات العادية المكتملة للمستخدم</td>
            <td>تنظيم المعلومات بتسلسل هرمي بصري واضح، مع إبراز الإجراء الأساسي.</td>
          </tr>
          <tr>
            <td><strong>2. حالة التحميل (Loading / Skeleton)</strong></td>
            <td>انتظار جلب البيانات من الخادم</td>
            <td>أظهر تقدماً مناسباً عند انتظار عملية؛ اختر Skeleton أو مؤشراً آخر بما يلائم السياق، ولا توحِ بأن البيانات جاهزة.</td>
          </tr>
          <tr>
            <td><strong>3. الحالة الفارغة (Empty State)</strong></td>
            <td>انعدام النتائج أو خلو السجل (مثل نتيجة بحث منعدمة)</td>
            <td>اشرح عدم وجود النتائج وأظهر خطوة تالية مفيدة إذا كان ذلك مدعوماً بالمهمة.</td>
          </tr>
          <tr>
            <td><strong>4. حالة الخطأ (Error State)</strong></td>
            <td>فشل الاتصال أو رفض العملية من قواعد العمل</td>
            <td>اشرح المشكلة والخطوة التالية؛ لا تعتمد على اللون وحده ولا تعرض إعادة المحاولة إن لم تكن مناسبة.</td>
          </tr>
          <tr>
            <td><strong>5. الحالة المعطلة (Disabled State)</strong></td>
            <td>عنصر أو زر غير متاح حالياً</td>
            <td>بيّن أن الإجراء غير متاح ووفّر السبب بطريقة قابلة للإدراك بلوحة المفاتيح وقارئ الشاشة عند انطباقه؛ لا تعتمد على التحويم وحده.</td>
          </tr>
          <tr>
            <td><strong>6. حالة حظر الصلاحية (Permission Denied)</strong></td>
            <td>محاولة وصول ممنوعة وفق قاعدة صلاحيات موثقة</td>
            <td>أظهر رسالة أو مساراً مناسباً فقط إذا حددت المتطلبات قاعدة الصلاحية والسلوك.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Accessibility and RTL Rules -->
    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">♿</span>
        <span>إمكانية الوصول وتباين الألوان ودعم RTL</span>
      </div>
      <p class="leading-7">
        - <strong>تباين الألوان:</strong> افحص النص وفق حجمه ووزنه (4.5:1 للنص العادي، و3:1 للنص الكبير)، وافحص حدود وأجزاء التحكم غير النصية وفق معيارها المناسب. لا تدّعِ النجاح دون قياس.<br/>
        - <strong>مساحات التفاعل:</strong> اختر مساحة الهدف وفق معيار الوصول والمنصة المستهدفين وافحصها؛ 44×44 CSS px قيمة إرشادية شائعة للراحة وليست شرطاً عاماً من WCAG AA لكل عنصر.<br/>
        - <strong>دعم الاتجاه (RTL First):</strong> تدفق القوائم، محاذاة العناوين، وسلاسل البطاقات تبدأ من اليمين، مع انعكاس اتجاه أيقونات الأسهم والتنقل.
      </p>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="design-token-local-lab">
    <h4 id="design-token-local-lab" class="text-lg font-black">مختبر محلي: لون واحد، معنيان مختلفان</h4>
    <p class="mt-2 leading-7">تخيّل أن زر فتح التفاصيل وشارة «متاح» في عينة تصميم لهما نفس اللون الأزرق. هل يجب ربطهما بنفس الرمز؟ ليس بمجرد تطابق اللون. نسمّي الرمز الدلالي بحسب وظيفته: لون الإجراء الأساسي ولون حالة التوفر قراران منفصلان في هذا المثال. عندما يتغير لون الإجراء، لا يلزم أن تتغير الشارة معه.</p>
    <p class="mt-2 leading-7">جرّب الملف على متصفحك: انسخ الكود إلى <bdi dir="ltr"><code>design_tokens_lab.html</code></bdi> وافتحه محليًا حتى بدون JavaScript. الألوان أمثلة تدريبية وليست هوية BorrowHub المعتمدة. نستخدم عينة A وعينة B لعرض أثر قرار واحد، ورابطًا فعليًا إلى شرح داخل الملف بدل زر حجز وهمي. هذا توضيح مرئي للرموز وليس كود واجهة المشروع في هذه المرحلة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + CSS · design_tokens_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الرموز الدلالية">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مختبر الرموز الدلالية&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem/1.6 system-ui, sans-serif; margin: 1rem; color: #172033; background: #f5f7fb; }
  main { max-width: 44rem; margin: auto; }
  .example {
    --action-primary: #17427c;
    --status-available: #17427c;
    padding: 1rem; margin-block: 1rem;
    background: white; border: 1px solid #a5afbf; border-radius: 12px;
  }
  .revision { --action-primary: #5b238d; }
  .action, .literal, .badge {
    padding: .5rem .75rem; border-radius: 8px; color: white;
  }
  .action { background: var(--action-primary); }
  .literal { background: #17427c; }
  .badge { background: var(--status-available); display: inline-block; }
  .action, .literal { display: flex; align-items: center; min-height: 44px; margin-block: .5rem; }
  .unknown { border: 1px solid currentColor; padding: .5rem; }
  :focus-visible { outline: 3px solid #a34a00; outline-offset: 2px; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;الرمز الدلالي قبل قيمة اللون&lt;/h1&gt;
  &lt;p&gt;لون الإجراء وحالة التوفر متساويان في العينة الأولى فقط. الأسماء تعبّر عن المعنى، لا اللون.&lt;/p&gt;
  &lt;section id="base" class="example" aria-labelledby="base-title"&gt;
    &lt;h2 id="base-title"&gt;العينة A · مرجع تدريبي&lt;/h2&gt;
    &lt;a class="action" href="#explanation"&gt;عرض التفاصيل&lt;/a&gt;
    &lt;span class="badge"&gt;متاح · حالة تدريبية&lt;/span&gt;
  &lt;/section&gt;
  &lt;section id="changed" class="example revision" aria-labelledby="changed-title"&gt;
    &lt;h2 id="changed-title"&gt;العينة B · تعديل لون الإجراء&lt;/h2&gt;
    &lt;a class="action" href="#explanation"&gt;عرض التفاصيل&lt;/a&gt;
    &lt;span class="badge"&gt;متاح · حالة تدريبية&lt;/span&gt;
    &lt;p&gt;مقارنة خاطئة: رابط بلون ثابت من المرجع القديم.&lt;/p&gt;
    &lt;a class="literal" href="#explanation"&gt;عرض التفاصيل · لون ثابت&lt;/a&gt;
    &lt;p class="unknown"&gt;لون حالة الفحص غير محسوم (UNKNOWN). لا نعرض لونًا مقترحًا باعتباره معتمدًا.&lt;/p&gt;
  &lt;/section&gt;
  &lt;section id="explanation" aria-labelledby="explanation-title"&gt;
    &lt;h2 id="explanation-title"&gt;نهاية الرابط التدريبي&lt;/h2&gt;
    &lt;p&gt;هذا رابط داخل الملف نفسه للتوضيح، وليس صفحة معدات أو رحلة حجز حقيقية.&lt;/p&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> في B تتغيّر خلفية رابط التفاصيل المبني على <code dir="ltr">--action-primary</code> إلى البنفسجي، بينما تبقى شارة التوفر على رمزها المستقل. الرابط ذو القيمة الثابتة لا يلتقط التغيير. حالة الفحص مجهولة اللون؛ نصها واضح ولا نختار قيمة نيابة عن صاحب التصميم.</p>
    <p class="mt-2 leading-7">في نسخة التدريب غيّر <code dir="ltr">.badge</code> ليأخذ <code dir="ltr">var(--action-primary)</code> بدل رمز التوفر؛ لاحظ تغيير لون الشارة رغم أن معناها لم يتغيّر. ثم أعده واجعل الرابط ذا اللون الثابت يستخدم رمز الإجراء بدل القيمة المكررة. راجع اللون المحسوب في أدوات المتصفح، ولا تكتفِ بتشابه الصورة. افحص مسار Tab والوجهة المحلية، ولا تدّعِ اجتياز معايير التباين أو سلوك قارئ الشاشة من هذه التجربة وحدها.</p>
    <p class="mt-2 leading-7">في قواعد تصميم مشروعك اكتب اسم الرمز، معناه، قيمته ومصدرها وحالة اعتمادها، ثم اربطه بكل مكوّن يحتاج المعنى نفسه. إذا تساوت قيمتان حاليًا لا توحّدهما لمجرد التشابه؛ قرار الفصل يعتمد على وظيفتيهما وإمكانية تغيير إحداهما باستقلال. القيمة غير المرصودة تبقى UNKNOWN.</p>
    <!-- reader-example-return:design-token-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="design-text-resize-proof">
    <h4 id="design-text-resize-proof" class="text-lg font-black">مختبر التايبوجرافي: نفس رسالة الخطأ عند تكبير النص</h4>
    <p class="mt-2 leading-7">قد تكون الرسالة واضحة في صورة التصميم على حجم 16 بكسل، ثم يختفي جزء منها عندما يكبر النص. في هذه العينة نثبّت عرض الحاوية ونقارن النص نفسه بحجمَي <bdi dir="ltr">16px</bdi> و<bdi dir="ltr">32px</bdi>، بالعربية والإنجليزية. قيمة 72 بكسل هنا مثال تدريبي، وليست ارتفاعًا مطلوبًا لكل رسالة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>ارتفاع ثابت</strong><p class="mt-1 text-sm leading-7">خاصية <bdi dir="ltr"><code>block-size: 72px</code></bdi> مع <bdi dir="ltr"><code>overflow: hidden</code></bdi> يمكن أن تخفي السطر التالي؛ النص لا يزال موجودًا في DOM.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>حد أدنى قابل للتمدد</strong><p class="mt-1 text-sm leading-7">خاصية <bdi dir="ltr"><code>min-block-size: 72px</code></bdi> تسمح للحاوية أن تكبر حسب المحتوى، مع التفاف النص.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ المقطع باسم <bdi dir="ltr"><code>design_text_resize_lab.html</code></bdi> وافتحه محليًا دون JavaScript. توقّع أي نسخة ستحافظ على الرسالة كاملة عند مضاعفة حجمها. افحص العرض عند 320 و1280 بكسل، وسجّل حجم الخط المحسوب وارتفاع الحاوية وحالة القص في كل مثال. هذه مضاعفة مضبوطة لحجم الخط في العينة، وليست اختبار زوم المتصفح أو إعدادات المستخدم الفعلية.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + CSS · design_text_resize_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تكبير النص">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مختبر تكبير نص رسالة الخطأ&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { margin: 12px; font: 1rem/1.6 system-ui, sans-serif; }
  main { max-inline-size: 580px; margin: auto; }
  .samples {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr));
    gap: 12px;
  }
  figure { margin: 0; max-inline-size: 280px; min-inline-size: 0; }
  figcaption { margin-block: 4px; font-weight: bold; }
  .message {
    padding: 8px; border: 1px solid #963629; border-radius: 8px;
    color: #782a21; background: #fff2ed;
    font-size: 16px; line-height: 1.5; overflow-wrap: anywhere;
  }
  .large { font-size: 32px; }
  .fixed { block-size: 72px; overflow: hidden; }
  .fluid { min-block-size: 72px; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;نفس النص، حجم مختلف&lt;/h1&gt;
  &lt;p&gt;هذه مقارنة محلية لمضاعفة حجم النص عند نفس عرض الحاوية، وليست تغيير زوم المتصفح أو تنفيذ حفظ.&lt;/p&gt;
  &lt;section aria-labelledby="ar-title"&gt;
    &lt;h2 id="ar-title"&gt;رسالة عربية&lt;/h2&gt;
    &lt;div class="samples"&gt;
      &lt;figure&gt;
        &lt;figcaption&gt;ثابت · 16px&lt;/figcaption&gt;
        &lt;div id="ar-fixed-100" class="message fixed" lang="ar" dir="rtl"&gt;&lt;span&gt;تعذّر حفظ الطلب. راجع القيم ثم أعد المحاولة.&lt;/span&gt;&lt;/div&gt;
      &lt;/figure&gt;
      &lt;figure&gt;
        &lt;figcaption&gt;مرن · 16px&lt;/figcaption&gt;
        &lt;div id="ar-fluid-100" class="message fluid" lang="ar" dir="rtl"&gt;&lt;span&gt;تعذّر حفظ الطلب. راجع القيم ثم أعد المحاولة.&lt;/span&gt;&lt;/div&gt;
      &lt;/figure&gt;
      &lt;figure&gt;
        &lt;figcaption&gt;ثابت · 32px&lt;/figcaption&gt;
        &lt;div id="ar-fixed-200" class="message fixed large" lang="ar" dir="rtl"&gt;&lt;span&gt;تعذّر حفظ الطلب. راجع القيم ثم أعد المحاولة.&lt;/span&gt;&lt;/div&gt;
      &lt;/figure&gt;
      &lt;figure&gt;
        &lt;figcaption&gt;مرن · 32px&lt;/figcaption&gt;
        &lt;div id="ar-fluid-200" class="message fluid large" lang="ar" dir="rtl"&gt;&lt;span&gt;تعذّر حفظ الطلب. راجع القيم ثم أعد المحاولة.&lt;/span&gt;&lt;/div&gt;
      &lt;/figure&gt;
    &lt;/div&gt;
  &lt;/section&gt;
  &lt;section aria-labelledby="en-title"&gt;
    &lt;h2 id="en-title"&gt;رسالة إنجليزية&lt;/h2&gt;
    &lt;div class="samples"&gt;
      &lt;figure&gt;
        &lt;figcaption&gt;ثابت · 16px&lt;/figcaption&gt;
        &lt;div id="en-fixed-100" class="message fixed" lang="en" dir="ltr"&gt;&lt;span&gt;Save failed. Review the fields and try again.&lt;/span&gt;&lt;/div&gt;
      &lt;/figure&gt;
      &lt;figure&gt;
        &lt;figcaption&gt;مرن · 16px&lt;/figcaption&gt;
        &lt;div id="en-fluid-100" class="message fluid" lang="en" dir="ltr"&gt;&lt;span&gt;Save failed. Review the fields and try again.&lt;/span&gt;&lt;/div&gt;
      &lt;/figure&gt;
      &lt;figure&gt;
        &lt;figcaption&gt;ثابت · 32px&lt;/figcaption&gt;
        &lt;div id="en-fixed-200" class="message fixed large" lang="en" dir="ltr"&gt;&lt;span&gt;Save failed. Review the fields and try again.&lt;/span&gt;&lt;/div&gt;
      &lt;/figure&gt;
      &lt;figure&gt;
        &lt;figcaption&gt;مرن · 32px&lt;/figcaption&gt;
        &lt;div id="en-fluid-200" class="message fluid large" lang="en" dir="ltr"&gt;&lt;span&gt;Save failed. Review the fields and try again.&lt;/span&gt;&lt;/div&gt;
      &lt;/figure&gt;
    &lt;/div&gt;
  &lt;/section&gt;
  &lt;p&gt;الرسائل كلها اصطناعية؛ لم يحدث حفظ أو إرسال.&lt;/p&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن النتيجة المتوقعة وحدود القياس</summary>
      <p class="mt-2 leading-7">في الحجم العادي يفترض أن تظهر الرسالة كاملة في النسختين. عند الحجم المضاعف، يزداد عدد الأسطر؛ الحاوية الثابتة تقص جزءًا منها رغم أن النص الكامل موجود في HTML، أما المرنة فتزيد ارتفاعها. افحص أن النص لا يتجاوز حافة الحاوية ولا يتداخل مع المحتوى التالي. قارن <bdi dir="ltr"><code>scrollHeight</code></bdi> و<bdi dir="ltr"><code>clientHeight</code></bdi> مع شكل النص الحقيقي؛ وجود النص في DOM أو غياب شريط تمرير وحده لا يثبت أنه ظاهر.</p>
      <p class="mt-2 leading-7">غيّر مؤقتًا النسخة المرنة إلى ارتفاع ثابت مع إخفاء الفائض لترى الفشل. ثم أعدها. لو أبقيت الخط 16px في العينة المكتوب عليها 32px، فالمقارنة مضللة حتى لو بدت كل الرسائل سليمة.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/DESIGN_SYSTEM_EVIDENCE.md</code></bdi> وثّق رمز حجم النص وارتفاع السطر وقاعدة التمدد، مع لقطة أو قياس فعلي في أكثر من لغة وعرض عند انطباقها. معيار <a href="https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html" class="inline-flex min-h-[44px] items-center font-bold underline">WCAG 2.2 · 1.4.4 Resize Text</a> يطلب عدم فقدان المحتوى أو الوظيفة عند تكبير النص حتى 200% ضمن نطاقه، و<a href="https://www.w3.org/WAI/WCAG22/Understanding/reflow.html" class="inline-flex min-h-[44px] items-center font-bold underline">1.4.10 Reflow</a> يراجع إعادة تدفق المحتوى دون تمرير في اتجاهين عند انطباقه. افحص إعدادات التكبير الفعلية في مشروعك أيضًا، وكل عناصر التحكم والوظائف. تجربة HTML المحلية لا تثبت اجتياز أي معيار على مستوى المشروع، ولا تختبر قارئ الشاشة أو تحفظ طلبًا حقيقيًا.</p>
    <p class="mt-2"><a href="#design-token-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لمختبر فصل الرموز الدلالية</a> · <a href="/learn/tailwind-css-responsive#tailwind-intrinsic-width-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع التفاف النص والعرض الضيق</a></p>
    <!-- reader-example-return:design-text-resize-proof -->
  </section>

  <!-- 2. Stitch Design System Prompt (PROMPT 17) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. برومبت استخراج نظام التصميم (PROMPT 17)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نستخدم برومبت نظام التصميم (PROMPT 17) لتوثيق لغة التصميم والرموز (Tokens) استناداً إلى الشاشة المرجعية المتاحة وهوية المنتج ذات المصدر، دون ابتداع هوية متخيلة تخالف متطلبات PRD:
    </p>

    <!-- Copyable PROMPT 17 Container -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 17 — Stitch Design System</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ برومبت 17">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Design System Architect.
Using my approved brand and the representative Stitch screen,
define colors, type scale, spacing, radii, shadows, grids, icons,
buttons, inputs, cards, tables, dialogs, navigation, semantic states,
breakpoints, keyboard/focus/contrast rules and RTL guidance if applicable.
Do not invent a different brand. Preserve requirements.
Use only values supported by the approved reference; write UNKNOWN when
the reference does not establish a value. Treat 60-30-10 color allocation
and an 8px spacing grid as optional proposals, not universal rules.
Check contrast against the applicable WCAG criterion and do not claim a pass
without a measurement. Do not invent a different brand. Preserve requirements.
Apply the reviewed shared rules consistently to subsequent Stitch screens.</code></pre>
    </div>
  </div>

  <!-- 3. One Prompt Per Screen Architecture & PROMPT 18 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. فلسفة «برومبت منفصل لكل شاشة» (One Prompt Per Screen)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      السر في نجاح النظم البصرية المتسقة هو <strong>عدم خلط الشاشات في برومبت واحد</strong>. لكل شاشة من شاشات جرد الـ MVP في <code>SCREEN_INVENTORY.md</code>، نكتب برومبت كاملاً، مستقلاً، وقابلاً للنسخ المنفصل. هذا الانفصال يضمن:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>حماية ميزانية السياق (Context Window):</strong> تركيز نموذج الذكاء الاصطناعي على متطلبات وتفاعلات شاشة واحدة بكل حالاتها.</li>
      <li><strong>حالات الواجهة:</strong> حدد الحالات الملائمة للمصدر مثل Default وLoading وEmpty وError وDisabled؛ اطلب Permission Denied فقط إذا كان PRD يحدد قاعدة صلاحية. الاستجابة وإمكانية الوصول فحوص عابرة للحالات.</li>
      <li><strong>تسهيل المراجعة والتعديل:</strong> إذا احتاجت نافذة تأكيد الحجز (Modal) إلى تحسين، نعدل برومبتها فقط دون التأثير على بقية الشاشات.</li>
    </ul>

    <!-- Copyable PROMPT 18 Container -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 18 — Generate One Prompt per Screen</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ برومبت 18">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Google Stitch Prompt Engineer.
Read approved PRD, SCREEN_INVENTORY.md and the approved Design System.
Create a COMPLETE, individually copyable Stitch prompt for EVERY MVP screen.
For each include ID, title, role, purpose, hierarchy, content, data,
components, CTA, validation, navigation, default/loading/empty/error/disabled
states as relevant. Include a permission-denied state only when the PRD defines
the rule; otherwise preserve it as an open question. Add success feedback when
a source requirement defines it. Check responsive behavior, keyboard/focus,
contrast and RTL across states; these are review dimensions, not UI-state
variants. Use source-backed values and write UNKNOWN for unobserved tokens.
Preserve the reviewed shared visual rules.
Sort screens in user-flow order. Do not omit any or add new MVP features.
Save docs/STITCH_SCREEN_PROMPTS.md.
Do not generate frontend code.</code></pre>
    </div>

    <!-- Explicit Warning: No Code Yet -->
    <div class="callout warning my-6">
      <div class="callout-header">
        <span class="callout-icon">🛑</span>
        <span>خط أحمر هندسي: منع كتابة أو توليد الكود في هذه المرحلة</span>
      </div>
      <p class="leading-7">
        لاحظ الجملة الحاسمة في ختام البرومبت: <code>Do not generate frontend code</code>. نحن لا نطلب من النموذج كتابة كود Next.js أو React أو Tailwind في هذا الموضوع! الهدف هو حسم التوجه البصري، وإنشاء ملف <code>docs/STITCH_SCREEN_PROMPTS.md</code> وتوليد كافة شاشات MVP في أداة التصميم لتكون جاهزة لاختبار النموذج التفاعلي في الموضوع القادم.
      </p>
    </div>
  </div>

  <!-- 4. Practical Screen Breakdown in BorrowHub -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. تطبيق عملي: تفكيك برومبتات شاشات BorrowHub</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في ملف <code>docs/STITCH_SCREEN_PROMPTS.md</code> لمشروع BorrowHub (كدراسة حالة تطبيقية استرشادية واختيارية؛ تطبق نفس الهيكلية المنفصلة على شاشات مشروعك الخاص دون التقيد ببيانات هذا المثال)، نحافظ على معرّفات شاشات الجرد الست ومساراتها كما هي؛ نموذج الطلب داخل SCR-03 وتأكيد التسليم داخل SCR-05 إجراءان لا شاشتان جديدتان. الترتيب يبدأ بالمسارات العامة ثم الطالب ثم المشرف، دون أن نفرض المرور بكل الشاشات في رحلة واحدة:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>معرف الشاشة</th>
            <th>اسم الشاشة ومسارها</th>
            <th>الدور والمستخدم</th>
            <th>الحالات الحرجة المطلوب تمثيلها في البرومبت</th>
            <th>التسلسل في التدفق</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>SCR-01</code></td>
            <td>الرئيسية والتعريف<br/><code>${screenRoute['SCR-01']}</code></td>
            <td>الجميع</td>
            <td>المحتوى التعريفي وإجراء التسجيل</td>
            <td>نقطة الدخول العامة</td>
          </tr>
          <tr>
            <td><code>SCR-02</code></td>
            <td>تصفح المعدات (Browse Equipment)<br/><code>${screenRoute['SCR-02']}</code></td>
            <td>الزائر، الطالب، المشرف</td>
            <td>الحالة الممتلئة، نتيجة بحث فارغة، والتصفية</td>
            <td>الكتالوج ثم التفاصيل</td>
          </tr>
          <tr>
            <td><code>SCR-03</code></td>
            <td>تفاصيل المعدة ونموذج الطلب<br/><code>${screenRoute['SCR-03']}</code></td>
            <td>طالب معتمد</td>
            <td>المواصفات والرصيد والحد الأقصى، والخطأ وإرسال الطلب للمراجعة</td>
            <td>فتح التفاصيل وإجراء الطلب داخل الشاشة</td>
          </tr>
          <tr>
            <td><code>SCR-04</code></td>
            <td>لوحة إعارات الطالب<br/><code>${screenRoute['SCR-04']}</code></td>
            <td>طالب مسجل</td>
            <td>حالة الطلب وتواريخ الإرجاع والفراغ</td>
            <td>متابعة الطلبات</td>
          </tr>
          <tr>
            <td><code>SCR-05</code></td>
            <td>لوحة مراجعة وتسليم المشرف<br/><code>${screenRoute['SCR-05']}</code></td>
            <td>مشرف المستودع</td>
            <td>قبول أو رفض الطلب وتأكيد التسليم الفعلي ضمن المهلة</td>
            <td>مسار مراجعة وتسليم</td>
          </tr>
          <tr>
            <td><code>SCR-06</code></td>
            <td>فحص الاسترجاع وتوثيق الأضرار<br/><code>${screenRoute['SCR-06']}</code></td>
            <td>مشرف المستودع</td>
            <td>الفحص وتسجيل التلف؛ إلزام الصور قرار مفتوح</td>
            <td>مسار الإرجاع والفحص</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 23: PROTOTYPE & JOURNEY VALIDATION (النموذج التفاعلي وفحص الرحلات)
 * Sequence Position: 23
 * ========================================================================= */
export const topic23PrototypeHtml = `
<section id="topic-23-prototype" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 23 · المحطة الأساسية</span>
    <span class="step-pill">فحص النماذج والتحقق التفاعلي</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">النموذج التفاعلي (Prototype) والتحقق من رحلات وحالات النظام</h2>
      <div class="step-subtitle">ربط الشاشات المعتمدة واختبار مسارات النجاح والفشل والتراجع دون الاكتفاء بأزرار تجربة شكلية وهمية</div>
    </div>
  </div>

  <!-- 1. The Core Philosophy: Real Journey Validation vs Fake Demo Button -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. فلسفة النموذج التفاعلي: فحص سلوكي صارم بدل «زر التجربة الوهمي»</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في مشاريع الهواة، يُعرض النموذج الأولي كصفحة ثابتة تحتوي على زر برّاق يحمل نص "جرب النموذج الآن" (Fake Demo Button)؛ وعند النقر عليه، إما ألا يحدث شيء على الإطلاق (رابط فارغ <code>href="#"</code>)، أو ينتقل المستخدم إلى شاشة وهمية لا تختبر أي مسار حقيقي!
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      في هندسة البرمجيات الاحترافية، <strong>النموذج التفاعلي (Interactive Prototype) هو أداة فحص واختبار قبل كتابة سطر كود واحد</strong>. وظيفته التحقق من صحة الرحلات الكاملة للمستخدم (User Journeys)، والتأكد من انعدام الشاشات المعزولة (Dead Ends)، ومطابقة السلوك لقواعد العمل الموثقة في وثيقة PRD.
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">⚡</span>
        <span>معادلة الانتقال التفاعلي المنضبط</span>
      </div>
      <p class="leading-7">
        كل انتقال بين شاشات النموذج يجب أن يُعرّف بصيغة رباعية واضحة:<br/>
        <strong>الشاشة المصدر (Origin)</strong> ← <strong>مشغل الإجراء (Trigger: نقرة، تقديم نموذج، تبديل تبويب)</strong> ← <strong>الشاشة الوجهة (Destination)</strong> ← <strong>سلوك الإلغاء والرجوع (Back / Cancel Behavior)</strong>.
      </p>
    </div>
  </div>

  <!-- 2. Transition Matrix & Journey Verification -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. مصفوفة فحص الرحلات والحالات التفاعلية (Journey Verification Matrix)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا يقتصر فحص النموذج على مسار النجاح السهل (Happy Path)؛ بل يجب إخضاع النموذج لاختبارات الحالات الحدية والاعتذار. يوضح الجدول التالي مصفوفة فحص توضيحية لمشروع BorrowHub. استخدمها مثالًا لطريقة توثيق الانتقالات، وارجع إلى قواعد مشروعك لتحديد النتيجة المتوقعة:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>مسار الرحلة</th>
            <th>الشاشة المصدر والمشغل</th>
            <th>الشاشة الوجهة والنتيجة</th>
            <th>سلوك التراجع (Back / Cancel)</th>
            <th>القاعدة المرتبطة في PRD</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>إرسال الطلب للمراجعة</strong></td>
            <td>طالب معتمد يفتح معدّة متاحة ويُرسل طلبًا مستوفيًا للشروط.</td>
            <td>تظهر حالة «قيد المراجعة». الإرسال ليس موافقة ولا تسليمًا.</td>
            <td>الرجوع للتصفح لا يعيد الإرسال. إلغاء طلب مرسل إجراء منفصل بشروطه.</td>
            <td>الأهلية والطلب: القواعد ١–٥.</td>
          </tr>
          <tr>
            <td><strong>الموافقة وانتظار الاستلام</strong></td>
            <td>المسؤول يوافق على الطلب من شاشة المراجعة.</td>
            <td>تظهر حالة «بانتظار الاستلام». المهلة ٤٨ ساعة من تاريخ بداية الطلب حسب التعريف الموثق. لا تعتبر الإرسال أو الموافقة نقطة البداية من دون توثيق.</td>
            <td>العودة لتفاصيل الطلب لا تغيّر حالته.</td>
            <td>مهلة الاستلام: القاعدة ٦.</td>
          </tr>
          <tr>
            <td><strong>تأكيد التسليم الفعلي</strong></td>
            <td>مسؤول المعمل يؤكّد التسليم بعد تسليم المعدّة، لا بمجرد فتح الطالب للطلب.</td>
            <td>تظهر حالة «تم التسليم» في النموذج. ظهور الحالة في النموذج لا يثبت أن نظامًا سجّل الحدث فعليًا.</td>
            <td>العودة للقائمة لا تُلغي تأكيد التسليم.</td>
            <td>تأكيد المسؤول بعد الإجراء الفعلي: القاعدة ٧.</td>
          </tr>
          <tr>
            <td><strong>حظر تجاوز الحد الأقصى (Limit Exceeded)</strong></td>
            <td>طالب لديه طلبان نشطان ← النقر على "طلب استعارة" على معدة جديدة</td>
            <td>ظهور إشعار خطأ صريح وحظر زر التأكيد: «بلغت الحد الأقصى لجهازين نشطين»</td>
            <td>إغلاق النافذة المنبثقة والعودة لشاشة تفاصيل المعدة دون إنشاء طلب معلق</td>
            <td>الحد الأقصى طلبان نشطان للطالب: القاعدة ٣.</td>
          </tr>
          <tr>
            <td><strong>المعدة غير متوفرة (Out of Stock)</strong></td>
            <td>تصفح المعدات ← معدة رصيدها 0 وحدات</td>
            <td>زر طلب الاستعارة معطل مع رسالة نفاد المخزون؛ لا نضيف إشعارات خارج نطاق MVP المعتمد</td>
            <td>لا يوجد انتقال معطل، يظل الطالب في صفحة التصفح</td>
            <td>إدارة رصيد الوحدات المتاحة وحظر الطلب السلبي</td>
          </tr>
          <tr>
            <td><strong>الحالة الفارغة للبحث (Empty Search)</strong></td>
            <td>كتابة اسم معدة غير موجودة في صندوق البحث</td>
            <td>عرض شاشة فارغة مع رسم هادف وزر: «مسح الفلاتر والبحث مجدداً»</td>
            <td>النقر على زر مسح الفلاتر يعيد قائمة المعدات كاملة فورياً</td>
            <td>منع الشاشات المعزولة وتمكين التعافي السريع</td>
          </tr>
          <tr>
            <td><strong>صلاحيات الأدوار (Role Permission)</strong></td>
            <td>طالب يحاول الوصول إلى لوحة اعتماد الطلبات الخاصة بالمسؤولين</td>
            <td>شاشة حظر الوصول (Permission Denied) مع توجيه صريح للرئيسية</td>
            <td>زر "العودة للرئيسية" يعيد الطالب فورياً لشاشة تصفح المعدات</td>
            <td>فصل صلاحيات الطلاب عن مسؤولي المعمل</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <p class="leading-7 text-[var(--text-muted)]">إذا قارنت النموذج مع قواعد BorrowHub، <a href="/borrowhub#borrowhub-case-confirmed-handover" class="underline">افتح تمرين فصل الموافقة عن التسليم</a>. لا تفترض وجود رمز استلام ما لم يوثّقه مصدر معتمد.</p>
  <p class="leading-7 text-[var(--text-muted)]"><a href="/borrowhub#borrowhub-case-pickup-start-unknown" class="inline-flex min-h-[44px] items-center underline">افتح تمرين تحديد بداية مهلة الاستلام</a> وقارن بين وقت الإرسال ووقت الموافقة قبل الحكم بانتهاء المهلة.</p>

  <section class="content-block mt-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-6" aria-labelledby="prototype-user-test">
    <h3 id="prototype-user-test" class="mb-3 text-lg font-black text-[var(--text-main)]">تمرين إرشادي: هل يجد المستخدم طريقه بعد بحث بلا نتائج؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في نموذج BorrowHub، جهّز شاشة «لا توجد نتائج» على الهاتف. قبل الجلسة، حدّد ما ستراقبه: هل يستطيع المشارك العودة إلى قائمة المعدات وتصفّح الخيارات من دون تلميح؟
    </p>
    <ul class="mt-3 list-disc space-y-2 ps-5 leading-7 text-[var(--text-muted)]">
      <li><strong class="text-[var(--text-main)]">أعطِ الهدف، لا خطوات الحل:</strong> قل «لم تجد المعدّة التي تبحث عنها. شوف شو في خيارات ثانية للاستعارة». لا تقل «اضغط على مسح الفلاتر»؛ عندها تكون قد دللته على مكان الحل.</li>
      <li><strong class="text-[var(--text-main)]">سجّل ما رأيت وما قلته:</strong> مثال افتراضي: «فتح المشارك القائمة مرتين، وعاد لقائمة المعدات بعدما أشرتُ إلى زر مسح الفلاتر». سجّل «أكمل بمساعدة»، لا «أكمل وحده». وإذا تعذّر إجراء الجلسة، سجّل <bdi>Not Run</bdi> مع السبب.</li>
      <li><strong class="text-[var(--text-main)]">افصل الملاحظة عن التفسير:</strong> فتح القائمة مرتين ملاحظة؛ «قد يكون زر العودة للنتائج غير واضح» فرضية. جرّب نصًا أوضح قرب رسالة النتائج الفارغة، ثم أعد المهمة نفسها مع مشارك جديد من دون تلميح.</li>
    </ul>
    <p class="mt-3 leading-7 text-[var(--text-muted)]">
      سجّل نسخة النموذج والمهمة والنتيجة والمساعدة في <code dir="ltr">docs/PROTOTYPE_JOURNEYS_AUDIT.md</code>. هذه التجربة تقيس وضوح المسار في النموذج؛ لا تثبت أن البحث الفعلي يعمل ولا تعمّم نتيجة مشارك واحد على الجميع.
    </p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="prototype-return-local-lab">
    <h4 id="prototype-return-local-lab" class="text-lg font-black">مختبر محلي: الإلغاء والرجوع إلى نفس سياق الرحلة</h4>
    <p class="mt-2 leading-7">في نموذج تدريبي صغير لمسار BorrowHub اختر الكاميرات في الكتالوج، وافتح تفاصيل الكاميرا، ثم افتح نافذة التأكيد داخل شاشة التفاصيل. نقترح في هذا التدريب أن الإلغاء قبل الإرسال يغلق النافذة ويعيد التركيز لزر فتحها، والرجوع من التفاصيل يعيد نفس الفلتر ونفس زر المعدة. لا تفترض أن كل منتج اعتمد هذا السلوك؛ وثّقه في مصفوفة الانتقالات الخاصة به.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>prototype_return_lab.html</code></bdi> وافتحه في متصفح يدعم JavaScript ونافذة <code dir="ltr">dialog</code>. هو نموذج محلي مستقل للتجربة، لا يربط مشروع Stitch أو API أو قاعدة بيانات ولا يختبر شروط الأهلية الفعلية.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + JavaScript · prototype_return_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الإلغاء والرجوع">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مختبر الرجوع والإلغاء&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem/1.6 system-ui, sans-serif; margin: 1rem; background: #f5f7fb; color: #172033; }
  main { max-width: 38rem; margin: auto; }
  section, dialog { background: white; border: 1px solid #a5afbf; border-radius: 12px; padding: 1rem; }
  dialog { max-width: calc(100% - 2rem); width: 30rem; }
  dialog::backdrop { background: #17203388; }
  button, select { font: inherit; padding: .5rem .75rem; min-height: 44px; max-width: 100%; }
  button { background: #17427c; color: white; border: 0; border-radius: 8px; margin-block: .25rem; }
  button:disabled { background: #d4dae2; color: #394154; }
  [hidden] { display: none !important; }
  :focus-visible { outline: 3px solid #a34a00; outline-offset: 2px; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;رحلة تدريبية · لا يوجد طلب حقيقي&lt;/h1&gt;
  &lt;p id="status" role="status"&gt;لم يبدأ النموذج؛ فعّل JavaScript.&lt;/p&gt;
  &lt;p&gt;تأكيدات المحاكاة: &lt;output id="count"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;section id="catalog" aria-labelledby="catalog-title"&gt;
    &lt;h2 id="catalog-title" tabindex="-1"&gt;كتالوج التدريب&lt;/h2&gt;
    &lt;label for="filter"&gt;التصنيف&lt;/label&gt;
    &lt;select id="filter" disabled&gt;
      &lt;option value="all"&gt;الكل&lt;/option&gt;
      &lt;option value="camera"&gt;كاميرات&lt;/option&gt;
      &lt;option value="laptop"&gt;حواسيب&lt;/option&gt;
    &lt;/select&gt;
    &lt;div&gt;
      &lt;button id="camera" data-kind="camera" data-item-id="CAM-01" disabled&gt;تفاصيل كاميرا التدريب&lt;/button&gt;
      &lt;button id="laptop" data-kind="laptop" data-item-id="LAP-02" disabled&gt;تفاصيل حاسوب التدريب&lt;/button&gt;
    &lt;/div&gt;
  &lt;/section&gt;
  &lt;section id="detail" aria-labelledby="detail-title" hidden&gt;
    &lt;h2 id="detail-title" tabindex="-1"&gt;&lt;/h2&gt;
    &lt;p&gt;معرّف المعدة: &lt;bdi dir="ltr" id="detail-id"&gt;&lt;/bdi&gt;&lt;/p&gt;
    &lt;button id="open" type="button"&gt;فتح تأكيد الطلب التدريبي&lt;/button&gt;
    &lt;button id="back" type="button"&gt;الرجوع للكتالوج&lt;/button&gt;
  &lt;/section&gt;
  &lt;dialog id="confirm-dialog" aria-labelledby="dialog-title"&gt;
    &lt;h2 id="dialog-title"&gt;تأكيد الطلب التدريبي&lt;/h2&gt;
    &lt;p id="item"&gt;&lt;/p&gt;
    &lt;p&gt;معرّف المعدة: &lt;bdi dir="ltr" id="dialog-item-id"&gt;&lt;/bdi&gt;&lt;/p&gt;
    &lt;form method="dialog"&gt;
      &lt;button value="cancel" autofocus&gt;إلغاء قبل الإرسال&lt;/button&gt;
      &lt;button value="confirm"&gt;تأكيد المحاكاة&lt;/button&gt;
    &lt;/form&gt;
  &lt;/dialog&gt;
  &lt;section id="result" aria-labelledby="result-title" hidden&gt;
    &lt;h2 id="result-title" tabindex="-1"&gt;قيد المراجعة · محاكاة&lt;/h2&gt;
    &lt;p&gt;آخر عنصر مؤكّد في المحاكاة: &lt;span id="confirmed-label"&gt;&lt;/span&gt; · &lt;bdi dir="ltr" id="confirmed-id"&gt;&lt;/bdi&gt;&lt;/p&gt;
    &lt;p&gt;ليست موافقة أو تسليمًا فعليًا.&lt;/p&gt;
    &lt;button id="browse" type="button"&gt;العودة للتصفح دون إلغاء&lt;/button&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  const catalog = byId("catalog");
  const detail = byId("detail");
  const result = byId("result");
  const filter = byId("filter");
  const dialog = byId("confirm-dialog");
  const status = byId("status");
  let opener = null;
  let dialogSelection = null;
  let count = 0;
  function applyFilter() {
    for (const button of catalog.querySelectorAll("[data-kind]")) {
      button.hidden = filter.value !== "all" &amp;&amp; button.dataset.kind !== filter.value;
    }
  }
  filter.addEventListener("change", applyFilter);
  for (const button of catalog.querySelectorAll("[data-kind]")) {
    button.disabled = false;
    button.addEventListener("click", () =&gt; {
      opener = button;
      byId("detail-title").textContent = button.textContent;
      byId("detail-id").textContent = button.dataset.itemId;
      catalog.hidden = true;
      detail.hidden = false;
      byId("detail-title").focus();
    });
  }
  function returnToCatalog() {
    detail.hidden = true;
    result.hidden = true;
    catalog.hidden = false;
    applyFilter();
    if (opener &amp;&amp; !opener.hidden) opener.focus();
    else byId("catalog-title").focus();
  }
  byId("back").addEventListener("click", returnToCatalog);
  byId("browse").addEventListener("click", returnToCatalog);
  byId("open").addEventListener("click", () =&gt; {
    if (!opener || dialog.open) return;
    dialogSelection = { id: opener.dataset.itemId, label: opener.textContent };
    dialog.returnValue = "";
    byId("item").textContent = dialogSelection.label;
    byId("dialog-item-id").textContent = dialogSelection.id;
    dialog.showModal();
  });
  dialog.addEventListener("cancel", event =&gt; {
    event.preventDefault();
    dialog.close("cancel");
  });
  dialog.addEventListener("close", () =&gt; {
    const selection = dialogSelection;
    dialogSelection = null;
    if (dialog.returnValue === "confirm" &amp;&amp; selection) {
      byId("count").value = String(++count);
      byId("confirmed-label").textContent = selection.label;
      byId("confirmed-id").textContent = selection.id;
      detail.hidden = true;
      result.hidden = false;
      status.textContent = "تم تأكيد المحاكاة فقط.";
      byId("result-title").focus();
    } else {
      status.textContent = "أُغلق التأكيد قبل الإرسال.";
      byId("open").focus();
    }
  });
  filter.disabled = false;
  status.textContent = "جاهز للتجربة المحلية.";
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 mt-3">
      <h5 class="font-black mb-2">افحص الوجهة والأثر، مش مجرد اسم الزر</h5>
      <ol class="list-decimal ps-5 space-y-2 leading-7">
        <li>اختر الكاميرات وافتح التفاصيل، ثم افحص انتقال التركيز إلى عنوانها. افتح التأكيد وألغِه بزر الإلغاء، ثم جرّب Escape: تبقى التفاصيل والعداد صفر، ويعود التركيز لزر فتح التأكيد.</li>
        <li>ارجع للكتالوج: بقي فلتر الكاميرات وزر تفاصيل الكاميرا هو موضع التركيز. جرّب الحاسوب أيضاً لتتأكد أن المسار ليس مثبتًا على الكاميرا.</li>
        <li>أكّد في المحاكاة فقط؛ تظهر «قيد المراجعة» ويرتفع العداد مرة واحدة. افحص أيضًا معرّف المعدة: <bdi dir="ltr">CAM-01</bdi> للكاميرا، و<bdi dir="ltr">LAP-02</bdi> للحاسوب. يجب أن يطابق معرّف التفاصيل ونافذة التأكيد. العودة للتصفح لا تلغي التأكيد ولا تزيد العداد. افتح تأكيد معدة مختلفة ثم ألغِه: يبقى العداد وآخر عنصر مؤكّد كما هما. ثم أكّد المعدة المختلفة وافحص معرّف النتيجة الجديد. العداد الصحيح وحده لا يثبت أنك أكّدت العنصر الصحيح.</li>
      </ol>
    </div>
    <p class="mt-2 leading-7">في نسخة التدريب جرّب تصفير قيمة الفلتر داخل <code dir="ltr">returnToCatalog()</code> قبل <code dir="ltr">applyFilter()</code>؛ سترجع إلى الكتالوج الصحيح لكن بسياق بحث خاطئ. أو جرّب معاملة إغلاق النافذة كأنه تأكيد دائمًا؛ سترى أثرًا لم يطلبه المستخدم. جرّب كذلك تثبيت معرّف النتيجة على CAM-01: عند تأكيد الحاسوب، قد يظل العداد صحيحًا رغم خطأ هوية العنصر. أعد النسخة الأصلية بعد المقارنة.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/PROTOTYPE_JOURNEYS_AUDIT.md</code></bdi> سجّل إصدار النموذج والمصدر والمشغل والوجهة، وماذا بقي من سياق المستخدم وحالة التركيز والأثر قبل وبعد. العداد وآخر عنصر هنا محاكاة في الذاكرة، لا عدد طلبات مخزنة أو معرّف طلب أو سجل تاريخي. عند تأكيد النافذة ننسخ اختيارها المحدد؛ لا نحدّث آخر نتيجة عند إلغاء اختيار جديد. إلغاء طلب مرسل إجراء آخر، وليس زر إغلاق نافذة. تشغيل Stitch وفحص التطبيق الحقيقي والجلسة مع مستخدم لم يُنفّذوا في هذا المختبر.</p>
    <!-- reader-example-return:prototype-return-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="prototype-disabled-action-proof">
    <h4 id="prototype-disabled-action-proof" class="text-lg font-black">مختبر واجهة: زر غير متاح، هل يمنع التنفيذ فعلًا؟</h4>
    <p class="mt-2 leading-7">في النموذج التفاعلي يمكن أن يبدو الزر رماديًا ولا يستجيب للمؤشر، لكنه ينفّذ الإجراء من الكيبورد. ابدأ بعنصر <code dir="ltr">button</code> الأصلي و<code dir="ltr">disabled</code> عندما يلزم تعطيله بالكامل. إذا اخترت عمدًا أن يبقى الزر قابلًا للتركيز لإظهار سبب عدم توفره، فـ <code dir="ltr">aria-disabled="true"</code> يصف الحالة لأدوات المساعدة، ولا يمنع تنفيذ الحدث برمجيًا وحده. يحتاج حارسًا مشتركًا يحمي الأثر من تفعيل الزر بأي طريقة.</p>
    <p class="mt-2 leading-7">انسخ الملف إلى <code dir="ltr">prototype_disabled_lab.html</code> وافتحه محليًا في متصفح يدعم JavaScript. هذه تجربة مستقلة بأربعة نماذج وأعداد تبدأ من صفر؛ النموذجان الثاني والثالث خطآن مقصودان لتوضيح الفرق. لا توجد طلبات حقيقية أو اتصال شبكة. بدون JavaScript تبقى الأزرار غير متاحة وتظهر حالة «لم يُنفّذ».</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · prototype_disabled_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الزر غير المتاح">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width,initial-scale=1"&gt;
&lt;title&gt;تدريب: الزر غير المتاح&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem/1.6 system-ui,sans-serif; margin: 0; padding: 12px; }
  main { max-width: 560px; margin: auto; }
  section { border: 1px solid #52647a; border-radius: 8px; padding: 10px; margin: 9px 0; }
  button, a { min-height: 44px; max-width: 100%; padding: 8px 12px; font: inherit; }
  button { color: #14283e; background: #fff; border: 1px solid #52647a; border-radius: 6px; }
  button[aria-disabled="true"], button:disabled { color: #394858; background: #e3e9ef; }
  #pointer-only { pointer-events: none; }
  :focus-visible { outline: 3px solid #704000; outline-offset: 2px; }
  output { font-weight: 700; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1 id="intro"&gt;اختبار زر الطلب التدريبي&lt;/h1&gt;
  &lt;p&gt;العدادات أثر محلي فقط. النماذج الخاطئة للتعلّم.&lt;/p&gt;
  &lt;p id="ready" role="status"&gt;لم يُنفّذ: تحتاج JavaScript.&lt;/p&gt;
  &lt;a href="#intro" id="start"&gt;ابدأ التنقل بالكيبورد&lt;/a&gt;
  &lt;section&gt;
    &lt;h2&gt;1. تعطيل HTML الأصلي&lt;/h2&gt;
    &lt;button type="button" id="native" disabled&gt;زر أصلي غير متاح&lt;/button&gt;
    &lt;p&gt;الأثر: &lt;output id="native-count"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;2. وصف ARIA فقط (خطأ)&lt;/h2&gt;
    &lt;button type="button" id="label-only" aria-disabled="true" disabled&gt;زر وصف فقط&lt;/button&gt;
    &lt;p&gt;الأثر: &lt;output id="label-only-count"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;3. منع المؤشر فقط (خطأ)&lt;/h2&gt;
    &lt;button type="button" id="pointer-only" aria-disabled="true" disabled&gt;زر منع المؤشر&lt;/button&gt;
    &lt;p&gt;الأثر: &lt;output id="pointer-only-count"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;4. وصف وحارس تنفيذ&lt;/h2&gt;
    &lt;button type="button" id="guarded" aria-disabled="true" aria-describedby="reason" disabled&gt;زر محمي&lt;/button&gt;
    &lt;p id="reason"&gt;غير متاح: التجهيز غير مكتمل.&lt;/p&gt;
    &lt;p&gt;الأثر: &lt;output id="guarded-count"&gt;0&lt;/output&gt;&lt;/p&gt;
    &lt;button type="button" id="toggle" disabled&gt;فعّل الزر المحمي&lt;/button&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  function record(id) {
    const count = byId(id + "-count");
    count.value = String(Number(count.value) + 1);
  }
  byId("native").addEventListener("click", () =&gt; record("native"));
  byId("label-only").addEventListener("click", () =&gt; record("label-only"));
  byId("pointer-only").addEventListener("click", () =&gt; record("pointer-only"));
  const guarded = byId("guarded");
  guarded.addEventListener("click", event =&gt; {
    if (guarded.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
      return;
    }
    record("guarded");
  });
  byId("toggle").addEventListener("click", () =&gt; {
    const currentlyDisabled = guarded.getAttribute("aria-disabled") === "true";
    guarded.setAttribute("aria-disabled", String(!currentlyDisabled));
    byId("reason").textContent = currentlyDisabled
      ? "متاح في المحاكاة." : "غير متاح: التجهيز غير مكتمل.";
    byId("toggle").textContent = currentlyDisabled
      ? "عطّل الزر المحمي" : "فعّل الزر المحمي";
  });
  for (const id of ["label-only", "pointer-only", "guarded", "toggle"]) {
    byId(id).disabled = false;
  }
  byId("ready").textContent = "المختبر جاهز. جرّب النقر وEnter وSpace.";
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">توقّع ثم افحص أثر النقر والكيبورد</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>الزر الأصلي غير المتاح: اضغط Tab من رابط البداية، يتخطّاه التركيز. النقر عليه بالمؤشر لا يزيد العداد.</li>
        <li>زر وصف ARIA وحده: يظل قابلًا للتركيز، والنقر وEnter وSpace يزيد كل منها العداد. اللون أو وصف الحالة وحده ليس منعًا للعمل.</li>
        <li>زر <code dir="ltr">pointer-events: none</code>: لا يصل النقر للزر، لكن التفعيل بالكيبورد يزيد العداد. منع المؤشر غير منع الإجراء.</li>
        <li>الزر المحمي يبقى في ترتيب Tab ويشرح سبب تعطيله، دون زيادة العداد بالنقر أو Enter أو Space. بعد التفعيل الصريح تتغير الحالة والسبب وتعمل الطرق الثلاث، وبعد التعطيل مرة أخرى تتوقف الزيادات مع بقاء العدد السابق. استخدم حدث click للزر الأصلي بدل تكرار تنفيذ الأثر في keydown أيضًا.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">سجّل في <code dir="ltr">docs/PROTOTYPE_JOURNEYS_AUDIT.md</code> وسيلة الإدخال، موضع التركيز، الحالة وسببها، والأثر قبل وبعد كل فعل. هذا مثال على سلوك HTML في متصفح، لا فحص قارئ شاشة أو لمس فعلي أو تشغيل Stitch أو صلاحية الخادم. لا تعتمد على تعطيل زر لحماية API. مراجع: <a href="https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#enabling-and-disabling-form-controls:-the-disabled-attribute" class="underline">HTML: تعطيل عناصر النموذج</a> · <a href="https://www.w3.org/TR/wai-aria-1.2/#aria-disabled" class="underline">WAI-ARIA: aria-disabled</a>.</p>
    <!-- reader-example-return:prototype-disabled-action-proof -->
  </section>

  <!-- 3. Prototype Prompt (PROMPT 20) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. برومبت بناء النموذج التفاعلي في Stitch (PROMPT 20)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      استخدم برومبت بناء النموذج التفاعلي (PROMPT 20) لربط كافة الشاشات المعتمدة وفق مصفوفة التدفق، واكتشاف أي شاشات مفقودة أو مسارات منقطعة قبل الانتقال إلى مرحلة التنفيذ البرمجي:
    </p>

    <!-- Copyable PROMPT 20 Container -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 20 — Stitch Prototype</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ برومبت 20">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Review the approved screens and UX Blueprint.
Create or refine the interactive prototype by connecting existing screens.
For each transition define origin, trigger, destination, back/cancel behavior,
success and failure outcomes, and role restrictions.
Test main user journeys. Report missing or disconnected screens.
Do not invent new flows or features.</code></pre>
    </div>
  </div>

  <!-- 4. Visual UX Audit (PROMPT 21) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. التدقيق البصري الشامل للنموذج الأولي (PROMPT 21)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      قبل إغلاق مرحلة التصميم واعتمادها، نُخضع النموذج لاختبار تدقيق بصري شامل (Visual UX Audit) باستخدام برومبت 21 لمراجعة التناسق الهرمي، تباين الألوان، التجاوب عبر الشاشات المختلفة، وسهولة الوصول، وتصنيف المشكلات المرصودة حسب خطورتها:
    </p>

    <!-- Copyable PROMPT 21 Container -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 21 — Visual UX Audit</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ برومبت 21">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior UX Auditor.
Review all Stitch screens and the prototype against the PRD and design system.
Check hierarchy, forms, CTA visibility, mobile/desktop responsiveness,
contrast, keyboard accessibility, RTL, visual consistency, empty/loading/error
states and complete navigation flows. Rank issues Critical/Major/Minor.</code></pre>
    </div>

    <p class="leading-8 text-[var(--text-muted)]">
      وثّق نتائج هذا الفحص في ملف <code>docs/PROTOTYPE_JOURNEYS_AUDIT.md</code>. إذا كانت هناك ملاحظات حرجة (Critical)، يجب تصحيحها في الشاشات ونظام التصميم قبل الشروع في إعداد أدوات كود الفرونت إند في الموضوع القادم.
    </p>
  </div>

  <!-- 5. Status & Reference Notice -->
  <div class="content-block mt-8">
    <div class="callout tip">
      <div class="callout-header">
        <span class="callout-icon">📌</span>
        <span>حالة الميزات والمراجع التفاعلية</span>
      </div>
      <p class="leading-7">
        - <strong>رابط المنصة:</strong> يتم تجربة النموذج التفاعلي مباشرة داخل مشروعك على <a href="https://stitch.withgoogle.com/" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">Google Stitch</a>.<br/>
        - <strong>في حال عدم تفعيل الربط التفاعلي بحسابك:</strong> يمكنك ربط الشاشات في أداة أخرى مثل Figma. إذا لم يتوفر نموذج فعلي، وثّق مصفوفة الانتقالات للتحضير وسجّل الفحص التفاعلي كـ <bdi>Not Run</bdi>.<br/>
        - <strong>لا توجد ملفات تنزيل صورية:</strong> يعتمد التوثيق على مصفوفة الانتقالات المكتوبة وتقرير التدقيق <code>docs/PROTOTYPE_JOURNEYS_AUDIT.md</code>.
      </p>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * WAVE 2 TOPIC ENTRIES EXPORT (TICKETS 21, 22, 23)
 * ========================================================================= */
export const t08Entries: TopicItem[] = [
  {
    id: 'stitch-reference-screen',
    number: '21',
    slug: 'stitch-reference-screen',
    title: 'تصميم الشاشة المرجعية في Google Stitch',
    subtitle: 'ابدأ بشاشة تمثيلية واحدة لحسم الهوية واللغة البصرية قبل توليد بقية الشاشات',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'تصميم الواجهات والشاشة المرجعية',
    summary: 'استخدام Google Stitch أو أداة بديلة متاحة لصياغة ومراجعة شاشة مرجعية واحدة لنطاق MVP استناداً إلى PRD وUX Blueprint وجرد الشاشات. يركز الموضوع على منع توليد الشاشات دفعة واحدة، وتوثيق البرومبت والنتيجة وحالة المراجعة الفعلية؛ تعذر الوصول إلى الأداة يسجل كـ Not Run.',
    tags: ['Google Stitch', 'Reference Screen', 'MVP', 'PROMPT 16', 'PROMPT 19', 'RTL', 'UI/UX', 'BorrowHub'],
    contentTypes: ['prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 3,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic21StitchHtml),
    htmlContent: topic21StitchHtml,

    goal: 'إنشاء شاشة مرجعية فعلية في Google Stitch ثم توثيق البرومبت والرابط/المعرف ومصدر القرار في docs/STITCH_SCREEN_REFERENCES.md. أداة بديلة مسار احتياطي؛ لا توصف الشاشة بأنها معتمدة قبل قرار فعلي، وتعذر إنشاء الشاشة يسجل Not Run وغير مكتمل.',
    prerequisites: [
      'وثيقة متطلبات المنتج docs/PRD.md',
      'مخطط تجربة المستخدم docs/UX_BLUEPRINT.md',
      'جرد الشاشات المعتمد docs/SCREEN_INVENTORY.md',
      'Google Stitch أو أداة تصميم بديلة إذا كانت متاحة؛ يمكن إكمال صياغة البرومبت والتوثيق محلياً وتسجيل إنشاء الشاشة Not Run'
    ],
    steps: [
      '1. اختر الشاشة الأكثر تمثيلاً لجوهر المنتج ونطاق الـ MVP (مثل شاشة Browse Equipment في مشروع BorrowHub الاسترشادي الاختياري، أو شاشة مكافئة في مشروعك الخاص).',
      '2. استخدم Google Stitch إذا كان متاحاً، أو أداة تصميم بديلة؛ إذا تعذر الوصول إلى أداة، أكمل مراجعة البرومبت وخطة الشاشة وسجل إنشاء النموذج الفعلي كـ Not Run.',
      '3. اقرأ وثائق PRD.md وUX_BLUEPRINT.md وSCREEN_INVENTORY.md لاستخراج سياق المشروع والأدوار والشاشة المرجعية فقط.',
      '4. استخدم برومبت مولّد البرومبت الرئيسي (PROMPT 16) لصياغة برومبت مخصص لمشروعك، واطلب توليد شاشة مرجعية واحدة أولاً، وامتنع صراحةً عن توليد جميع الشاشات معاً.',
      '5. احفظ البرومبت المخصص في مستودع مشروعك داخل docs/STITCH_MASTER_PROMPT.md.',
      '6. إذا أنشأت الشاشة في أداة متاحة، افحص التخطيط والتسلسل الهرمي وقابلية القراءة واتجاه RTL وحجم العناصر؛ وإلا سجّل إنشاء الشاشة وفحصها Not Run.',
      '7. استخدم برومبت التنقيح الفردي (PROMPT 19) لمعالجة أي مشكلات بصرية محددة (مثل الهوامش، RTL، أو زر الإجراء الرئيسي) دون إضافة ميزات خارج MVP.',
      '8. سجل لقطات الشاشة ومعرفاتها ومصدر القرار وحالة المراجعة في docs/STITCH_SCREEN_REFERENCES.md؛ استخدم حالة مقترح حتى يصدر اعتماد فعلي.'
    ],
    promptRefs: [
      'prompt-16-project-specific-stitch-master-prompt-generator',
      'prompt-19-single-screen-refinement-in-stitch'
    ],
    outputs: [
      'docs/STITCH_MASTER_PROMPT.md',
      'docs/STITCH_SCREEN_REFERENCES.md بحالة الشاشة ورابطها/معرفها أو سبب Not Run'
    ],
    checklist: [
      'البدء بشاشة تمثيلية واحدة فقط (مثل تصفح المعدات) وعدم توليد شاشات متعددة في وقت واحد.',
      'صياغة وحفظ docs/STITCH_MASTER_PROMPT.md وفق معطيات PRD وUX Blueprint الحقيقية دون تخمين.',
      'التحقق من دعم اتجاه RTL وملاءمة النصوص العربية والأزرار والأيقونات.',
      'تنقيح الشاشة المرجعية عبر PROMPT 19 ومعالجة الملاحظات المحددة بدقة.',
      'اعتماد الشاشة كمرجع وحيد قبل الانتقال لبناء نظام التصميم أو بقية الشاشات.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 21,
  },
  {
    id: 'design-system-rules',
    number: '22',
    slug: 'design-system-rules',
    title: 'قواعد نظام التصميم وبرومبتات الشاشات المنفصلة',
    subtitle: 'استخراج قواعد النظام البصري من الشاشة المرجعية وتطبيقها على برومبت مستقل لكل شاشة',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'النظم البصرية وتوليد الشاشات',
    summary: 'صياغة وتوثيق قواعد نظام التصميم من قيم الشاشة المرجعية التي يمكن فحصها في docs/DESIGN_SYSTEM_EVIDENCE.md، مع إبقاء 60-30-10 وشبكة 8px أمثلة اختيارية لا متطلبات عامة. يتضمن العمل حالات المكونات وإرشادات إمكانية الوصول وRTL، ثم يكتب برومبتاً مستقلاً لكل شاشة في docs/STITCH_SCREEN_PROMPTS.md دون كود.',
    tags: ['Design System', 'Color Tokens', 'Typography', '8px Grid', 'UI States', 'PROMPT 17', 'PROMPT 18', 'A11y'],
    contentTypes: ['prompt', 'code', 'checklist'],
    diagramCount: 0,
    promptCount: 2,
    codeSnippetCount: 3,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic22DesignSystemHtml),
    htmlContent: topic22DesignSystemHtml,

    goal: 'توثيق قواعد نظام التصميم من شاشة مرجعية ومصادر يمكن فحصها، أو تسجيل القيم المجهولة والمقترحة بوضوح، ثم إعداد برومبتات مستقلة لشاشات النطاق في docs/STITCH_SCREEN_PROMPTS.md دون كتابة كود.',
    prerequisites: [
      'مراجع الشاشة وحالة مراجعتها في docs/STITCH_SCREEN_REFERENCES.md (الموضوع 21)',
      'docs/STITCH_MASTER_PROMPT.md',
      'جرد الشاشات docs/SCREEN_INVENTORY.md',
      'وثيقة PRD.md'
    ],
    steps: [
      '1. حلّل عناصر الشاشة المرجعية المتاحة ومراجعها وحالة مراجعتها لاستخراج قيم يمكن فحصها؛ إذا لم تتوفر شاشة أو قيمة، سجل المصدر الناقص أو UNKNOWN في docs/DESIGN_SYSTEM_EVIDENCE.md.',
      '2. استخدم برومبت نظام التصميم (PROMPT 17: Stitch Design System) لتحديد قواعد النظام البصري دون اختراع هوية متخيلة أو تغيير متطلبات PRD.',
      '3. وثّق قيم الألوان ومصادرها، وافحص التباين مقابل معيار WCAG المناسب لحجم النص ووزنه؛ يمكن تجربة 60-30-10 أو شبكة 8px كاتفاق اختياري، ولا تسجلها كقاعدة للمشروع قبل قبولها.',
      '4. حدّد الحالات التفاعلية القياسية لكل مكون: (الحالة الافتراضية Default، التحميل Skeleton/Loading، الحالة الفارغة Empty State، وحالة الخطأ والرفض Error/Denied).',
      '5. استخدم برومبت توليد برومبت منفصل لكل شاشة (PROMPT 18: Generate One Prompt per Screen) لقراءة SCREEN_INVENTORY.md وصياغة برومبت مستقل كامل لكل شاشة من شاشات MVP.',
      '6. تأكد أن كل برومبت شاشة يتضمن: المعرف الرقمي، العنوان، الدور المستهدف، التسلسل الهرمي، المكونات، حالات الواجهة المطلوبة، والالتزام بالقواعد التي لها مصدر فقط؛ أبق القيم المجهولة واضحة.',
      '7. احفظ جميع برومبتات الشاشات مرتبة حسب تدفق المستخدم (User Flow Order) في ملف docs/STITCH_SCREEN_PROMPTS.md.',
      '8. قف هنا وتأكد من عدم توليد أي كود برمجي (Frontend/React/Next.js) في هذه المرحلة؛ العمل ينحصر في تجهيز الشاشات في أداة التصميم.'
    ],
    promptRefs: [
      'prompt-17-stitch-design-system',
      'prompt-18-generate-one-prompt-per-screen'
    ],
    outputs: [
      'docs/STITCH_SCREEN_PROMPTS.md',
      'docs/DESIGN_SYSTEM_EVIDENCE.md',
      'قائمة مراجع الشاشات وحالة كل مخرج؛ تسجل الشاشات أو الفحوص غير المنفذة Not Run'
    ],
    checklist: [
      'استخراج وتوثيق رموز التصميم التي يدعمها دليل الشاشة ومصدرها؛ اترك القيم غير القابلة للفحص UNKNOWN أو مقترحة.',
      'مراجعة التباين وفق معيار WCAG المناسب؛ نسبة 4.5:1 تنطبق على النص العادي، وتحتاج الأحجام أو الأوزان الأخرى إلى معيارها المناسب. لا تسجل نجاحاً قبل القياس.',
      'صياغة برومبت مستقل ومنفصل لكل شاشة من شاشات جرد MVP دون تجميع عشوائي.',
      'تحديد حالات الواجهة التي يقتضيها كل تدفق؛ لا تضف Permission Denied إلا إذا عرّفت المتطلبات صلاحية وسلوكاً لها، وسجّل الاستجابة وإمكانية الوصول كفحوص عابرة.',
      'حفظ جميع البرومبتات في docs/STITCH_SCREEN_PROMPTS.md مرتبة بمسار تدفق المستخدم.',
      'الالتزام التام بعدم كتابة أو توليد كود برمجي في هذه المرحلة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 22,
  },
  {
    id: 'interactive-prototype',
    number: '23',
    slug: 'interactive-prototype',
    title: 'النموذج التفاعلي (Prototype) والتحقق من الرحلات',
    subtitle: 'ربط الشاشات وفحص مسارات المستخدم وحالات النظام بدل عرض أزرار تجربة وهمية',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'فحص النماذج والتحقق التفاعلي',
    summary: 'إنشاء نموذج تفاعلي لشاشات MVP وفحص رحلات النجاح والفشل والتراجع والصلاحيات الموثقة. يمكن إعداد جدول انتقالات محلياً دون أداة، لكنه تحضير لا يحقق مخرج النموذج؛ سجّل التفاعل أو التدقيق الذي لم ينفذ Not Run وغير مكتمل.',
    tags: ['Prototype', 'User Journeys', 'Happy Path', 'Failure Path', 'No Fake Demo Button', 'PROMPT 20', 'PROMPT 21', 'UX Audit'],
    contentTypes: ['prompt', 'code', 'checklist'],
    diagramCount: 0,
    promptCount: 2,
    codeSnippetCount: 3,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic23PrototypeHtml),
    htmlContent: topic23PrototypeHtml,

    goal: 'إنشاء نموذج تفاعلي فعلي لمسارات النجاح والفشل والتراجع والصلاحيات الموثقة، وتوثيق الأدلة وحدود الفحص في docs/PROTOTYPE_JOURNEYS_AUDIT.md. جدول الانتقالات تحضيري فقط؛ إذا لم يتوفر النموذج، سجّل مخرجه وفحوصه Not Run وغير مكتملة.',
    prerequisites: [
      'مراجع الشاشات وحالتها كما وثقت في الموضوعين 21 و22؛ لا يشترط اعتمادها أو وجود أداة تصميم لإعداد جدول الانتقالات',
      'مسارات تدفق المستخدم docs/user-flow.md',
      'وثيقة متطلبات المنتج docs/PRD.md',
      'جرد الشاشات docs/SCREEN_INVENTORY.md'
    ],
    steps: [
      '1. راجع جرد الشاشات ومراجعها أو حالات UNKNOWN، وتأكد أن جدول الانتقالات يغطي نطاقاً ومصدراً محددين من نقطة الدخول إلى الخروج.',
      '2. افتح مشروع التصميم في Google Stitch أو أداة بديلة متاحة وفعّل نمط النموذج التفاعلي؛ إذا لم يتوفر وصول، ارسم جدول انتقالات تحضيرياً وسجّل إنشاء النموذج Not Run وغير مكتمل.',
      '3. استخدم برومبت النموذج التفاعلي (PROMPT 20: Stitch Prototype) لتعريف انتقالات كل شاشة بدقة متناهية: الشاشة المصدر (Origin)، المشغل (Trigger: نقرة، إرسال، تبديل)، والشاشة الوجهة (Destination).',
      '4. امتنع تماماً عن الاكتفاء بـ "زر تجربة وهمي" (Fake Demo Button) أو روابط فارغة؛ يجب أن يؤدي كل زر إجراء (Action Button) إلى وجهة حقيقية أو استجابة واضحة لحالة النظام.',
      '5. وثّق سلوك الرجوع والإلغاء (Back / Cancel / Close) المتوقع في جدول الانتقالات، وسمِّ الاختبار التفاعلي Not Run إذا لم يتوفر نموذج.',
      '6. تتبع مسار النجاح في الجدول أو النموذج المتاح؛ سجّل الأثر المرئي الفعلي، ولا تسمِ المسار المختطط اختباراً منفذاً.',
      '7. أضف مسارات الاعتذار والحالات الحدية من مصدر موثق؛ سجّل اختبار الحدود والصلاحيات Not Run حتى يُفحص نموذج حقيقي.',
      '8. افحص الترتيب والتباين وRTL والاستجابة وإمكانية الوصول من نموذج متاح، أو سجّل التدقيق البصري Not Run مع سبب واضح في docs/PROTOTYPE_JOURNEYS_AUDIT.md.'
    ],
    promptRefs: [
      'prompt-20-stitch-prototype',
      'prompt-21-visual-ux-audit'
    ],
    outputs: [
      'نموذج تفاعلي فعلي برابط/معرف ونتائج؛ أو `Not Run` وسبب تعذر الوصول مع بقاء المخرج غير مكتمل',
      'docs/PROTOTYPE_JOURNEYS_AUDIT.md'
    ],
    checklist: [
      'ربط الشاشات بانتقالات حقيقية محددة المشغل والوجهة (Origin -> Trigger -> Destination).',
      'التخلص التام من أزرار التجربة الوهمية (Fake Demo Buttons) أو الروابط الصورية غير المربوطة.',
      'فحص وتأكيد سلوك زر الإغلاق والرجوع (Back / Cancel) في كافة النوافذ والمسارات.',
      'التحقق التفاعلي من مسار النجاح ومسارات الفشل والرفض وحدود الصلاحيات الموثقة.',
      'فحص الحالات الفارغة (Empty) وحالات التحميل (Loading) والتأكد من انعدام الشاشات المعزولة (Dead Ends).',
      'إجراء الفحص البصري عبر PROMPT 21 وتوثيق docs/PROTOTYPE_JOURNEYS_AUDIT.md قبل الانتقال لأدوات الكود.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 23,
  },
];
