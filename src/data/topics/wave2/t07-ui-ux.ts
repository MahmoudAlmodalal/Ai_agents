import { BORROWHUB_SCREEN_ROUTES as screenRoute } from '@/src/data/borrowHubScreenRoutes';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 18: UI/UX Foundations, Roles & Navigation Architecture
 * Sequence Position: 18
 * ========================================================================= */
export const topic18UiUxHtml = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-18-ui-ux" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 18 · المحطة الأساسية</span>
    <span class="step-pill">هندسة تجربة المستخدم وتوزيع الأدوار</span>
    <span class="status-pill verified">مرجع معتمد: المحاضرة 05</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">تصميم تجربة وواجهة المستخدم (UI/UX): الأدوار وهيكلية التنقل</h2>
      <div class="step-subtitle">تحويل متطلبات المنتج إلى هندسة معلومات، توزيع الأدوار، وهياكل تنقل واضحة قبل التصميم المرئي</div>
    </div>
  </div>

  <!-- 1. Architectural Distinction: UI vs UX vs IA -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. التمييز المعماري: ما الفرق بين UI و UX وهندسة المعلومات (IA)؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      الخطأ الأكثر شيوعاً بين المبتدئين هو القفز الفوري إلى أدوات الرسم وتلوين الواجهات بمجرد الانتهاء من وثيقة المتطلبات.
      في مسار هندسة البرمجيات المنضبطة، <strong>التصميم ليس مجرد ألوان وأزرار جذابة</strong>، بل هو ترجمة عملية لسلوك المستخدم ومساراته:
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>المفهوم التصميمي</th>
            <th>التعريف والدور في المشروع</th>
            <th>المخرج الهندسي الملموس</th>
            <th>حدود المرحلة الحالية</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>هندسة المعلومات (IA)</strong></td>
            <td>تنظيم المحتوى وتحديد مستويات الصفحات، والتصنيفات، وهيكلية العناوين لتسهيل الوصول للمعلومة.</td>
            <td>شجرة المحتوى ومخطط مسارات الصفحات ومستوياتها.</td>
            <td>تسبق الواجهة المرئية وتحدد أماكن البيانات.</td>
          </tr>
          <tr>
            <td><strong>تجربة المستخدم (UX)</strong></td>
            <td>وضوح الإجراءات، سهولة إتمام المهام، تقليل العبء الذهني، ومعالجة حالات الخطأ والتعافي.</td>
            <td>وثيقة <code>UI_UX_REQUIREMENTS.md</code> ومخطط <code>UX_BLUEPRINT.md</code>.</td>
            <td>تحدد <em>كيف يعمل</em> المنتج ويسلك قبل رسمه.</td>
          </tr>
          <tr>
            <td><strong>واجهة المستخدم (UI)</strong></td>
            <td>المظهر البصري: اختيار الخطوط، لوحة الألوان (60-30-10)، تباين العناصر، والمسافات المتسقة.</td>
            <td>شاشات Google Stitch ونظام التصميم <code>Design System</code>.</td>
            <td>تأتي بعد تثبيت الاحتياجات والجرد، وليس قبلهما.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="callout tip">
      <div class="callout-header">
        <span class="callout-icon">💡</span>
        <span>القاعدة الذهبية لمرحلة الاستكشاف</span>
      </div>
      <p>
        <strong>خطّط الشاشات وUX قبل فتح أداة التصميم:</strong> لا تبدأ في توليد الشاشات عبر Stitch أو كتابة كود Next.js حتى تحسم أسئلة الأدوار والتنقل والحالات. التصميم الذي يُبنى على افتراضات مجهولة سينهار عند أول مراجعة برمجية.
      </p>
    </div>
  </div>

  <!-- 2. Role-Based UI Architecture -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. معمارية الواجهة القائمة على الأدوار (Role-Based UI Matrix)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في التطبيقات الحقيقية، لا يرى كل مستخدم نفس الواجهة. يجب أن تعكس واجهة المستخدم صلاحيات الأدوار المحددة في وثيقة PRD وقواعد العمل:
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>الدور (User Role)</th>
            <th>الهدف الأساسي على الواجهة</th>
            <th>الشاشات وعناصر التنقل المرئية</th>
            <th>الإجراءات المحظورة والمخفية</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>الزائر العام (Guest)</strong></td>
            <td>التعرف على الخدمة والمعدات المتوفرة وبدء تسجيل الدخول.</td>
            <td>الصفحة التعريفية (Landing)، كتالوج المعدات المتاح، زر تسجيل الدخول.</td>
            <td>حظر تقديم طلب إعارة، حظر لوحات التحكم، إخفاء أدوات الإدارة.</td>
          </tr>
          <tr>
            <td><strong>الطالب المستعير (Student)</strong></td>
            <td>البحث عن المعدات وطلب إعارتها ومتابعة تواريخ الإرجاع وتنبيهاتها.</td>
            <td>كتالوج المعدات الشامل، صفحة تفاصيل المعدة والطلب، لوحة تحكم الإعارات الشخصية.</td>
            <td>حظر مراجعة طلبات الطلاب الآخرين، حظر تسجيل استلام المعدات بالمخزن.</td>
          </tr>
          <tr>
            <td><strong>مشرف المستودع (Staff)</strong></td>
            <td>مراجعة طلبات الإعارة، التحقق من الأصول، تأكيد التسليم والفحص، ورصد الأضرار.</td>
            <td>لوحة طلبات المستودع المعلقة، نموذج الفحص والتسليم، سجل الأضرار وحالة الأصول.</td>
            <td>حظر تعديل السياسات العامة للنظام أو حذف سجلات الحسابات.</td>
          </tr>
          <tr>
            <td><strong>مدير النظام (Admin)</strong></td>
            <td>مراقبة الامتثال، إدارة فئات الأجهزة، مراجعة التقارير التشغيلية والإحصاءات.</td>
            <td>لوحة التقارير المركزية، إدارة الكتالوج والمستخدمين، سجل التدقيق (Audit Log).</td>
            <td>منفصلة تماماً عن مسارات الاستعارة الطلابية اليومية لتفادي الارتباك.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. Navigation Hierarchy & Arabic RTL -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. هيكلية التنقل وأنماط التصفح العربية (RTL Navigation Patterns)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يتطلب بناء واجهة باللغة العربية مراعاة صارمة لاتجاه القراءة من اليمين إلى اليسار (RTL)؛ حيث تختلف نقاط البداية البصرية وحركات اليد وعناصر التصفح:
    </p>

    <ul class="list-disc list-inside space-y-3 leading-8 text-[var(--text-muted)] my-4">
      <li><strong>المحاذاة في RTL:</strong> ابدأ من تدفق المحتوى والمهام المعتمدة لتقرر موضع الشعار والروابط وأدوات المستخدم. استخدم خصائص الاتجاه المنطقية، ولا تحول مواضع عناصر بعينها إلى قاعدة ثابتة لكل منتج.</li>
      <li><strong>القائمة الجانبية (Sidebar):</strong> يمكن وضعها عند بداية التدفق المنطقي في واجهة RTL، لكن تحقق من تسلسل الاستخدام وحالة العنصر النشط وملاءمة الجهاز بدلاً من افتراض مكوّن واحد لكل شاشة.</li>
      <li><strong>أيقونات التراجع والتقدم (Directional Icons):</strong> لا تقلب رمزاً اعتماداً على RTL وحده؛ اتبع معنى الإجراء واتفاقات المنصة، وادعم الرمز باسم مفهوم واختبره في اتجاه العرض الفعلي.</li>
      <li><strong>التنقل في شاشات الجوال:</strong> اختر شريطاً سفلياً أو قائمة أو رابطاً حسب عدد الوجهات وتكرارها ومهام الدور؛ لا تفرض عدداً ثابتاً من العناصر. راعِ معيار حجم الهدف المستهدف، ويمكن استخدام 44×44 بكسل كهدف مريح لا كحد WCAG عام.</li>
    </ul>

    <!-- Mermaid Diagram: Navigation Flow -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">MERMAID (flowchart TD) — هيكلية التنقل القائمة على الأدوار في BorrowHub</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ المخطط';},2000);})" aria-label="نسخ مخطط التنقل">نسخ المخطط</button>
      </div>
      <pre class="code-content"><code>flowchart TD
    AppRoot["بوابة النظام: BorrowHub"] --&gt; AuthCheck{"فحص حالة الدخول والدور"}
    
    AuthCheck -- زائر غير مسجل --&gt; PublicNav["التنقل العام: الرئيسية + استعراض الكتالوج"]
    PublicNav -- تسجيل الدخول --&gt; LoginView["نموذج الدخول الجامعي الموحد"]
    
    AuthCheck -- طالب معتمد --&gt; StudentNav["واجهة الطالب (Student Layout)"]
    StudentNav --&gt; S1["كتالوج المعدات والتصفية"]
    StudentNav --&gt; S2["تفاصيل المعدة وطلب الإعارة"]
    StudentNav --&gt; S3["لوحة إعاراتي وتنبيهات الإرجاع"]
    
    AuthCheck -- مشرف المعمل --&gt; StaffNav["واجهة المشرف (Staff Layout)"]
    StaffNav --&gt; St1["قائمة طلبات الإعارة الواردة"]
    StaffNav --&gt; St2["محطة تسليم العتاد (خلال 48 ساعة)"]
    StaffNav --&gt; St3["فحص الاسترجاع وتوثيق الأضرار"]</code></pre>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="role-navigation-local-lab">
    <h4 id="role-navigation-local-lab" class="text-lg font-black">مختبر محلي: بدّل الدور وتحقّق من وجهة التنقل</h4>
    <p class="mt-2 leading-7">راجع الرسم ومصفوفة الأدوار أعلاه معًا: المدير مذكور في المصفوفة، لكن مساره غير مرسوم في هذا الجزء من المخطط. ومسار الطالب قبل اعتماد الحساب يحتاج قرارًا. لا تخفِ هذه الفجوات ولا تستعمل قائمة الطالب المعتمد تلقائيًا. في نموذج مصغّر اخترنا للزائر والطالب الكتالوج كبداية، وللمشرف طلبات المراجعة، وهذه اختيارات تدريبية لا قرار منتج جديد.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>role_navigation_lab.html</code></bdi> وافتحه بمتصفح يدعم JavaScript. الأزرار تغيّر اسم وجهة منطقية داخل نفس الصفحة، وليست روابط تطبيق حقيقية. بدّل الدور وأنت في إعاراتي: يفترض أن تختفي وجهة الطالب وتبدأ تجربة المشرف من قائمة المراجعة. تبقى لوحة اختيار الدور قابلة للوصول وتنتقل بؤرة التركيز إلى العنوان عند اختيار وجهة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + JavaScript · role_navigation_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر قائمة الأدوار">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مختبر قائمة الأدوار&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem/1.6 system-ui, sans-serif; margin: 1rem; color: #172033; background: #f5f7fb; }
  main { max-width: 42rem; margin: auto; }
  section { background: white; padding: 1rem; border: 1px solid #bcc5d1; border-radius: 12px; }
  select, button { font: inherit; min-height: 44px; max-width: 100%; padding: .5rem; }
  nav { display: grid; gap: .5rem; margin-block: 1rem; }
  button { background: #fff; color: #172033; border: 1px solid #69758a; border-radius: 8px; text-align: start; }
  button[aria-current="true"] { background: #17427c; color: white; font-weight: bold; }
  :focus-visible { outline: 3px solid #a34a00; outline-offset: 2px; }
  code { overflow-wrap: anywhere; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;قائمة الأدوار · نموذج تدريبي&lt;/h1&gt;
  &lt;p&gt;الاختيار ليس تسجيل دخول أو صلاحية خادم.&lt;/p&gt;
  &lt;label for="role"&gt;الدور التدريبي&lt;/label&gt;
  &lt;select id="role" disabled&gt;
    &lt;option value="guest"&gt;زائر&lt;/option&gt;
    &lt;option value="student"&gt;طالب معتمد&lt;/option&gt;
    &lt;option value="staff"&gt;مشرف المعمل&lt;/option&gt;
    &lt;option value="admin"&gt;مدير النظام — مسار غير محدد&lt;/option&gt;
    &lt;option value="pending"&gt;طالب بانتظار الاعتماد — مسار غير محدد&lt;/option&gt;
  &lt;/select&gt;
  &lt;nav id="menu" aria-label="وجهات الدور التدريبي"&gt;&lt;/nav&gt;
  &lt;section aria-labelledby="screen"&gt;
    &lt;h2 id="screen" tabindex="-1"&gt;لم يبدأ النموذج&lt;/h2&gt;
    &lt;p&gt;معرّف الوجهة: &lt;code id="destination" dir="ltr"&gt;not-run&lt;/code&gt;&lt;/p&gt;
    &lt;p id="feedback" role="status"&gt;فعّل JavaScript في النسخة التدريبية المحلية لتبديل القوائم. لم يُنفّذ الاختبار.&lt;/p&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;script&gt;
  // Logical destinations, NOT real routes or privileges.
  const menus = {
    guest: [["catalog", "الكتالوج"], ["login", "تسجيل الدخول"]],
    student: [["catalog", "الكتالوج"], ["my-loans", "إعاراتي"]],
    staff: [["staff-requests", "طلبات المراجعة"], ["inspections", "الفحص والإرجاع"]]
  };
  const role = document.querySelector("#role");
  const menu = document.querySelector("#menu");
  const screen = document.querySelector("#screen");
  const dest = document.querySelector("#destination");
  const feedback = document.querySelector("#feedback");
  function show(id, title, focus) {
    screen.textContent = title;
    dest.textContent = id;
    for (const item of menu.children) {
      if (item.dataset.id === id) item.setAttribute("aria-current", "true");
      else item.removeAttribute("aria-current");
    }
    if (focus) screen.focus();
  }
  function render() {
    menu.replaceChildren();
    const choices = menus[role.value];
    if (!choices) {
      show("unresolved", "مسار غير محسوم", false);
      feedback.textContent = "سجّل سؤالًا؛ لا تختر دورًا بديلًا.";
      return;
    }
    for (const [id, title] of choices) {
      const item = document.createElement("button");
      item.type = "button";
      item.dataset.id = id;
      item.textContent = title;
      item.addEventListener("click", () =&gt; show(id, title, true));
      menu.append(item);
    }
    show(...choices[0], false);
    feedback.textContent = "تم تحديث القائمة والوجهة لهذا الدور.";
  }
  role.addEventListener("change", render);
  render();
  role.disabled = false;
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 mt-3">
      <h5 class="font-black mb-2">جربها بالماوس ثم بلوحة المفاتيح</h5>
      <ol class="list-decimal ps-5 space-y-2 leading-7">
        <li>الزائر يبدأ بالكتالوج، وله تسجيل الدخول لا إعاراتي.</li>
        <li>اختر الطالب المعتمد ثم إعاراتي. تأكد أن عنوان الوجهة ومعرّفها والعنصر الحالي متطابقون.</li>
        <li>بدّل للمشرف، ثم اختر الفحص والإرجاع؛ لا يبقى زر إعاراتي أو أي تحديد من الدور السابق.</li>
        <li>اختر مدير النظام أو الطالب بانتظار الاعتماد: يظهر «مسار غير محسوم» دون إبقاء قائمة دور آخر.</li>
      </ol>
    </div>
    <p class="mt-2 leading-7">احذف <code dir="ltr">menu.replaceChildren()</code> في نسخة التدريب لترى كيف تبقى وجهات دور سابق. ثم أعد السطر وجرب حذف تحديث الوجهة عند تبديل الدور؛ قد تبدو القائمة صحيحة لكن العنوان لا يطابقها. الصفحات المخفية ليست محمية تلقائيًا: لا توجد في هذا الملف جلسة أو API أو تسجيل دخول؛ فحص صلاحية الخادم منفصل ولم يُنفّذ.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/UI_UX_REQUIREMENTS.md</code></bdi> اكتب دورًا ومهمته والوجهة الابتدائية والوجهات المطلوبة وما المتوقع عند تغيير الدور أو حالة الحساب. اربط كل قرار بالمصدر، وثّق غير المحسوم، ثم اختبر التنقل الفعلي وصلاحيات الخادم بشكل مستقل في بيئة اختبار معزولة.</p>
    <!-- reader-example-return:role-navigation-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="role-panel-visibility-proof">
    <h4 id="role-panel-visibility-proof" class="text-lg font-black">مختبر واجهة: إخفاء اللوحة أو منع التفاعل معها؟</h4>
    <p class="mt-2 leading-7">إذا تغيّر سياق التنقل أو توقّف جزء من الواجهة مؤقتًا، لا يكفي أن تبدو الشاشة صحيحة. افصل ثلاثة قرارات: هل اللوحة مرئية؟ هل يستطيع المستخدم التنقل داخلها وتنفيذ عناصرها؟ وهل هي معروضة لأدوات المساعدة؟ <code dir="ltr">aria-hidden="true"</code> يصف الإخفاء عن أدوات المساعدة، لكنه لا يخفي المحتوى بصريًا ولا يزيل عناصره القابلة للتركيز. لا تضعه على محتوى تفاعلي ما زال متاحًا للمستخدم.</p>
    <p class="mt-2 leading-7"><code dir="ltr">inert</code> يوقف التفاعل والتركيز على الشجرة الفرعية ويستبعدها من العرض لأدوات المساعدة، لكن اللوحة قد تظل مرئية؛ وضّح سبب التوقف خارج الشجرة المتوقفة. <code dir="ltr">hidden</code> يخفي اللوحة من العرض في هذا المثال دون إزالة عنصرها من DOM. لا تستخدم أيًا منها لإخفاء بيانات سرية أو لتنفيذ تفويض الأدوار على الخادم.</p>
    <p class="mt-2 leading-7">انسخ إلى ملف جديد <code dir="ltr">nav_panel_visibility_lab.html</code> وافتحه محليًا في متصفح يدعم JavaScript وinert. اللوحة الأولى خطأ مقصود للفحص، والعدادات أثر تدريبي فقط. لا يوجد اتصال API أو بيانات مستخدم. بدون JavaScript تبقى وسائل التفعيل غير متاحة وتظهر حالة عدم التنفيذ.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · nav_panel_visibility_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر إخفاء اللوحات والتفاعل">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width,initial-scale=1"&gt;
&lt;title&gt;تدريب: ظهور اللوحة والتفاعل&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem/1.7 system-ui,sans-serif; margin: 0; padding: 12px; }
  main { max-width: 560px; margin: auto; }
  article { border: 1px solid #52647a; border-radius: 8px; padding: 10px; margin: 9px 0; }
  button, a { min-height: 44px; max-width: 100%; padding: 8px 12px; font: inherit; }
  button { color: #14283e; background: #fff; border: 1px solid #52647a; border-radius: 6px; }
  div[inert] { background: #e3e9ef; padding: 8px; border-radius: 6px; }
  :focus-visible { outline: 3px solid #704000; outline-offset: 2px; }
  output { font-weight: 700; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1 id="intro"&gt;تدريب اللوحات&lt;/h1&gt;
  &lt;p id="ready" role="status"&gt;لم يُنفّذ: تحتاج JavaScript.&lt;/p&gt;
  &lt;a id="start" href="#intro"&gt;ابدأ التنقل بالكيبورد&lt;/a&gt;
  &lt;article&gt;
    &lt;h2&gt;1. إخفاء عن أدوات المساعدة فقط (خطأ مقصود)&lt;/h2&gt;
    &lt;div id="aria-panel" aria-hidden="true"&gt;
      &lt;button type="button" id="aria-action" disabled&gt;إجراء اللوحة الأولى&lt;/button&gt;
    &lt;/div&gt;
    &lt;p&gt;الأثر: &lt;output id="aria-action-count"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;/article&gt;
  &lt;article&gt;
    &lt;h2&gt;2. لوحة مرئية متوقفة مؤقتًا&lt;/h2&gt;
    &lt;p id="reason" role="status"&gt;اللوحة متوقفة للتجهيز.&lt;/p&gt;
    &lt;div id="paused-panel" inert&gt;
      &lt;button type="button" id="paused-action" disabled&gt;إجراء اللوحة الثانية&lt;/button&gt;
    &lt;/div&gt;
    &lt;p&gt;الأثر: &lt;output id="paused-action-count"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;/article&gt;
  &lt;article&gt;
    &lt;h2&gt;3. لوحة لا نعرضها الآن&lt;/h2&gt;
    &lt;div id="hidden-panel" hidden&gt;
      &lt;button type="button" id="hidden-action" disabled&gt;إجراء اللوحة الثالثة&lt;/button&gt;
    &lt;/div&gt;
    &lt;p&gt;الأثر: &lt;output id="hidden-action-count"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;/article&gt;
  &lt;button type="button" id="toggle" disabled&gt;استأنف اللوحة الثانية&lt;/button&gt;
  &lt;button type="button" id="ordinary" disabled&gt;إجراء آخر متاح&lt;/button&gt;
  &lt;p&gt;الأثر: &lt;output id="ordinary-count"&gt;0&lt;/output&gt;&lt;/p&gt;
&lt;/main&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  for (const id of ["aria-action", "paused-action", "hidden-action", "ordinary"]) {
    const button = byId(id);
    button.addEventListener("click", () =&gt; {
      const count = byId(id + "-count");
      count.value = String(Number(count.value) + 1);
    });
    button.disabled = false;
  }
  const panel = byId("paused-panel");
  const toggle = byId("toggle");
  toggle.addEventListener("click", () =&gt; {
    panel.inert = !panel.inert;
    byId("reason").textContent = panel.inert
      ? "اللوحة متوقفة للتجهيز." : "اللوحة متاحة للتجربة.";
    toggle.textContent = panel.inert
      ? "استأنف اللوحة الثانية" : "أوقف اللوحة الثانية";
  });
  toggle.disabled = false;
  byId("ready").textContent = "المختبر جاهز للنقر والكيبورد.";
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الظهور وترتيب التركيز والأثر</summary>
      <ol class="list-decimal ps-6 space-y-2 leading-7">
        <li>قبل انتقال التركيز، اللوحة الأولى مرئية لكن عنصرها مستبعد من استعلام الدور القابل للوصول. عند الضغط على Tab من رابط البداية يصل التركيز إلى زرها ويعمل بـEnter؛ النقر يعمل كذلك. هذا تناقض خاطئ، وقد يغيّر المتصفح تعامله مع الإخفاء عند انتقال التركيز إليها.</li>
        <li>اللوحة الثانية مرئية لكن inert يمنع التركيز والتفعيل من المستخدم. Tab يتخطّاها، والنقر لا يزيد العداد. اللوحة الثالثة hidden غير مرئية ولا يوجد زرها ضمن مسار Tab، لكنها لا تزال في DOM.</li>
        <li>استأنف اللوحة الثانية: يعود الزر إلى التفاعل وترتيب Tab والعرض لأدوات المساعدة. تختبر النقر والكيبورد، ثم توقّفها مرة أخرى من الزر خارجها؛ يبقى العداد السابق ولا يحدث تفعيل إضافي من المستخدم.</li>
        <li>هذه سمات واجهة، لا حراس صلاحية. تغيير السمة من أدوات التطوير أو تشغيل الكود مباشرة لا يُمنع بهذه الخصائص؛ لا ترسل إلى المتصفح بيانات غير مخوّلة أصلًا.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7">في <code dir="ltr">docs/UI_UX_REQUIREMENTS.md</code> وثّق سبب إخفاء أو إيقاف كل لوحة، وما يظهر للمستخدم، وإلى أين ينتقل التركيز عند تغيير السياق. قارن أيضًا <a href="/learn/interactive-prototype#prototype-disabled-action-proof" class="underline">مختبر تعطيل زر واحد</a>. الفحص هنا لسلوك متصفح Chromium واستعلامات الأدوار والتركيز، لا تجربة قارئ شاشة فعلي أو لمس أو صلاحيات الخادم. مراجع: <a href="https://html.spec.whatwg.org/multipage/interaction.html#the-inert-attribute" class="underline">HTML: inert</a> · <a href="https://www.w3.org/TR/using-aria/" class="underline">W3C: استخدام ARIA</a>.</p>
    <!-- reader-example-return:role-panel-visibility-proof -->
  </section>

  <!-- 4. UI/UX Grill Me Methodology & PROMPT 14 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. منهجية استكشاف التجربة: برومبت UI/UX Grill Me (PROMPT 14)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا نستنبط متطلبات الواجهة بالتخمين، بل نخوض مقابلة تدريجية عميقة مع الذكاء الاصطناعي تحاكي عمل كبير مهندسي تجربة المستخدم (Senior UX Researcher).
      يطرح الوكيل <strong>سؤالاً واحداً فقط في كل مرة</strong>، ويتحدى القرارات غير المفسرة حتى يتم حسم شكل الصفحات والتفاعلات:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 14 — UI/UX Grill Me</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 14">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>/grill-me
Act as a Senior UX Researcher and Product Designer.
Read the approved PRD and available User Flows/Diagrams.
Interview me in Arabic, ONE question at a time, about information
architecture, required pages for each role, navigation, layout,
content hierarchy, forms, interactions, empty/loading/error/success states,
responsive behavior, accessibility, language and existing brand identity.
Challenge unclear decisions and suggest alternatives with trade-offs.
Do not invent features or generate code/screens during the interview.
After all questions are resolved, create docs/UI_UX_REQUIREMENTS.md.
Start with the first question only.</code></pre>
    </div>

    <div class="callout warning">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>حدود صارمة لمقابلة UI/UX Grill Me</span>
      </div>
      <ul class="list-disc list-inside space-y-2 mt-2 leading-7 text-sm">
        <li><strong>ممنوع اختراع ميزات:</strong> إذا اقترح الذكاء الاصطناعي ميزة ليست في PRD (مثل محادثة فورية شات أو دفع إلكتروني)، ارفضها فوراً وانقلها إلى الميزات المؤجلة.</li>
        <li><strong>ممنوع كتابة كود أو رسم شاشات أثناء المقابلة:</strong> الهدف هو حسم القرارات المنطقية وتوثيقها وليس التشتت في تفاصيل CSS.</li>
        <li><strong>سؤال واحد في كل مرة:</strong> ركّز على الإجابة بتعمق في سياق مشروعك الحقيقي دون إجابات عمومية.</li>
      </ul>
    </div>
  </div>

  <!-- 5. Target Deliverable Structure -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. هيكل وثيقة متطلبات التجربة: docs/UI_UX_REQUIREMENTS.md</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      المخرج المعتمد من هذا الموضوع هو ملف <code>docs/UI_UX_REQUIREMENTS.md</code> المحفوظ داخل مستودع المشروع. يجب أن يحتوي الملف على الأقسام الهندسية التالية:
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">MARKDOWN — هيكل وثيقة UI_UX_REQUIREMENTS.md المعتمدة</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ الهيكل';},2000);})" aria-label="نسخ هيكل الوثيقة">نسخ الهيكل</button>
      </div>
      <pre class="code-content"><code># وثيقة متطلبات واجهة وتجربة المستخدم (UI/UX Requirements)

## 1. ملخص المنتج ونطاق التجربة
- اسم المشروع وبيان المشكلة
- نطاق MVP المؤكد (بدون ميزات مؤجلة)

## 2. مصفوفة الأدوار والصلاحيات المرئية
- جدول الأدوار (Guest, Student, Staff, Admin)
- الصفحات المسموحة والمحظورة لكل دور

## 3. معمارية المعلومات وهيكل التنقل (Information Architecture & Navigation)
- التنقل الرئيسي (Header / Sidebar / Bottom Nav)
- مسارات الانتقال والتراجع مع مراعاة اتجاه RTL
- مستويات الصفحات ومواقع النماذج (Modals vs Dedicated Pages)

## 4. المبادئ التوجيهية للهوية البصرية واللغة
- لغة الواجهة الأساسية (العربية RTL أولاً)
- نبرة الخطاب في الرسائل (مهنية، مشجعة، وواضحة)
- توزيع الألوان الأساسي وفق قاعدة (60-30-10)

## 5. الأسئلة المحسومة والقرارات المعتمدة
- سجل القرارات التي تم تثبيتها خلال جلسة Grill Me</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 19: UX Blueprint, Complete Journeys & Cross-cutting Checks
 * Sequence Position: 19
 * ========================================================================= */
export const topic19UxBlueprintHtml = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-19-ux-blueprint" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 19 · المحطة الأساسية</span>
    <span class="step-pill">مخطط التجربة وهندسة الحالات</span>
    <span class="status-pill verified">مرجع معتمد: المحاضرة 05</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مخطط تجربة المستخدم (UX Blueprint): الرحلات وحالات الواجهة الشاملة</h2>
      <div class="step-subtitle">تخطيط رحلات المستخدم وخريطة الموقع (Sitemap)، وتوثيق حالات الواجهة مع مراجعة الاستجابة وإمكانية الوصول كفحوص عابرة</div>
    </div>
  </div>

  <!-- 1. What is UX Blueprint -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ما هو مخطط تجربة المستخدم (UX Blueprint) ولماذا نحتاجه؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      الـ <strong>UX Blueprint</strong> هو المخطط الذي يربط خريطة الموقع (Sitemap) برحلات المستخدم وحالات الواجهة المناسبة لكل شاشة، ثم يراجع الاستجابة وإمكانية الوصول عبر الرحلة.
      إذا كان الـ PRD يحدد <em>ماذا نريد أن نبني</em>، فإن الـ UX Blueprint يحدد <em>كيف تتصرف الواجهة في كافة الظروف الواقعية</em> قبل كتابة أي كود أو توليد تصميمات نهائية.
    </p>

    <div class="callout tip">
      <div class="callout-header">
        <span class="callout-icon">📌</span>
        <span>مبدأ النطاق الصارم</span>
      </div>
      <p>
        يغطي الـ UX Blueprint رحلات ومسارات <strong>النسخة الأولى (MVP) فقط</strong>. لا يتم إدخال أي مسار لميزة مستقبلية (مثل نظام الدفع أو المراسلة الحية) داخل المخطط حتى لا تتعقد الشاشات وتتشتت جهود التطوير.
      </p>
    </div>
  </div>

  <!-- 2. Sitemap Architecture -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. خريطة الموقع وهيكل المسارات (Sitemap Architecture)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      توضح خريطة الموقع التسلسل الهرمي للمسارات وتوزيع الشاشات بحسب طبيعة الوصول (عام للجميع مقابل محمي بصلاحية معينة).
      هذه خريطة شاشات <strong>BorrowHub</strong> الست من <a href="/learn/screen-inventory">جرد الشاشات</a>. تسجيل الدخول خطوة مشتركة، وتأكيد التسليم وإرسال الطلب إجراءات داخل الشاشات المعنية وليست روابط إضافية في هذا المثال.
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">MERMAID (flowchart TD) — خريطة موقع BorrowHub لنطاق MVP</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ خريطة الموقع';},2000);})" aria-label="نسخ خريطة الموقع">نسخ خريطة الموقع</button>
      </div>
      <pre class="code-content"><code>flowchart TD
    Root["${screenRoute['SCR-01']} (البوابة الرئيسية والتعريف)"] --&gt; Catalog["${screenRoute['SCR-02']} (كتالوج المعدات والتصفية)"]
    Root --&gt; Login["تسجيل الدخول (إجراء مشترك)"]
    
    Catalog --&gt; Detail["${screenRoute['SCR-03']} (تفاصيل المعدة وطلب الإعارة)"]
    
    Login -- مسار الطالب --&gt; StudentPortal["منطقة الطالب المحمية"]
    StudentPortal --&gt; MyLoans["${screenRoute['SCR-04']} (إعاراتي النشطة وسجل الطلبات)"]
    Detail --&gt; LoanRequest["تأكيد طلب الاستعارة داخل شاشة التفاصيل"]
    
    Login -- مسار المشرف --&gt; StaffPortal["منطقة مشرف المستودع المحمية"]
    StaffPortal --&gt; StaffQueue["${screenRoute['SCR-05']} (طلبات الإعارة قيد المراجعة)"]
    StaffQueue --&gt; Handover["تأكيد التسليم داخل شاشة مراجعة الطلبات"]
    StaffPortal --&gt; Inspection["${screenRoute['SCR-06']} (فحص الاسترجاع وتوثيق الأضرار)"]</code></pre>
    </div>
  </div>

  <!-- 3. UI states and cross-cutting checks -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. حالات الواجهة وفحوص الجودة العابرة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      معظم التطبيقات الفاشلة تبدو رائعة في التصميم عندما تكون البيانات مكتملة والإنترنت سريعاً، لكنها تنهار عندما تواجه الواقع: بطء الشبكة، غياب البيانات، أو أخطاء المستخدم.
      وثّق حالات التحميل والفراغ والخطأ والنجاح ذات الصلة بكل تدفق. الاستجابة وإمكانية الوصول بُعدان للمراجعة عبر الحالات وليستا حالتين مرئيتين للواجهة؛ لا تضف حالة أو سلوكاً لا تدعمه متطلبات المشروع.
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>الحالة أو بُعد المراجعة</th>
            <th>التحدي الإنساني والتقني</th>
            <th>إرشاد قابل للتكييف</th>
            <th>تطبيق حي من واقع BorrowHub</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. التحميل (Loading)</strong></td>
            <td>الانتظار والقلق من تجمد التطبيق وتغير أماكن العناصر المفاجئ (CLS).</td>
            <td>استخدام الهياكل العظمية (Skeleton Screens) للبطاقات، ومؤشرات التقدم الموضعية للأزرار مع تعطيل النقر المزدوج.</td>
            <td>عرض 6 بطاقات رمادية متدرجة تحاكي بطاقات المعدات أثناء جلب بيانات الكتالوج.</td>
          </tr>
          <tr>
            <td><strong>2. الفراغ (Empty)</strong></td>
            <td>شعور المستخدم بالضياع عند عدم وجود نتائج أو عند أول استخدام للنظام.</td>
            <td>أيقونة معبرة، عنوان توضيحي إيجابي، ونص يوضح سبب الفراغ، مع زر إجراء مباشر (Actionable CTA).</td>
            <td>شاشة "لا توجد إعارات نشطة حالياً" مع زر بارز: "تصفح كتالوج المعدات واطلب جهازك الأول".</td>
          </tr>
          <tr>
            <td><strong>3. الخطأ والتعافي (Error)</strong></td>
            <td>الإحباط عند فشل الطلب أو إدخال بيانات خاطئة أو تعطل الخادم.</td>
            <td>رسائل واضحة بلغة بشرية (دون كشف تفاصيل تقنية غامضة)، تحديد الحقل المسبب للخطأ، وتقديم مسار تعافٍ صريح.</td>
            <td>عند محاولة استعارة جهاز ثالث: "عذراً، لقد بلغت الحد الأقصى (جهازان نشطان وفق القاعدة 3). يُرجى إرجاع عتاد سابق أولاً".</td>
          </tr>
          <tr>
            <td><strong>4. النجاح (Success)</strong></td>
            <td>الحاجة للتأكيد التام على اكتمال الإجراء ومعرفة الخطوة التالية.</td>
            <td>إشعار تأكيد عائم (Toast)، شاشة تأكيد تحتوي رقم الطلب، مع خطوات الاستلام التالية بوضوح.</td>
            <td>عند إرسال الطلب: "تم تسجيل طلبك بنجاح! رقم الطلب #1042. مهلة الاستلام من المعمل 48 ساعة من تاريخ بداية الطلب وفق التعريف الموثق؛ لا يبدأ عدّها عند إرسال الطلب أو اعتماده".</td>
          </tr>
          <tr>
            <td><strong>فحص عابر: الاستجابة (Responsive)</strong></td>
            <td>اختلاف أحجام الشاشات وتغير بيئة التصفح بين المكتب والميدان.</td>
            <td>افحص أحجام العرض المناسبة للجمهور والمنصة. 390px و1440px مثالان للاختبار، و44 CSS px قيمة راحة اختيارية وليست شرطاً عاماً لكل عنصر.</td>
            <td>تحول جدول طلبات المستودع في الديسكتوب إلى بطاقات عمودية قابلة للسحب على أجهزة المشرف اللوحية.</td>
          </tr>
          <tr>
            <td><strong>فحص عابر: إمكانية الوصول (Accessibility)</strong></td>
            <td>صعوبة القراءة لضعاف البصر أو عدم القدرة على استخدام الفأرة.</td>
            <td>افحص التباين وفق المعيار المناسب (4.5:1 للنص العادي و3:1 للنص الكبير)، مع أسماء قابلة للإدراك وتركيز ولوحة مفاتيح؛ لا تدّعِ المطابقة قبل القياس.</td>
            <td>ظهور حلقة تركيز بارزة (Focus Ring) حول زر "تأكيد الاستعارة" عند التنقل عبر لوحة المفاتيح لتمكين ذوي الإعاقة.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <section class="callout note" aria-labelledby="ux-form-recovery-example">
    <h4 id="ux-form-recovery-example">مثال: بيّن الخطأ من غير ما تضيّع اللي كتبه المستخدم</h4>
    <p>في طلب استعارة BorrowHub التدريبي، الطالب كتب سبب الاستعارة واختار مدة ١٢ يومًا، بينما الحد في هذا المثال ١٠ أيام. بعد الإرسال، عبارة «حدث خطأ» أو تلوين الحقل وحده ما بتقول له شو يصلّح.</p>
    <ol class="list-decimal space-y-3 ps-5">
      <li><strong>خطأ في حقل معيّن:</strong> إذا رفض النظام المدة وأكد أن الطلب لم يُسجّل، اعرض بجانب الحقل «اختَر مدة من يوم واحد إلى ١٠ أيام». خلّي سبب الاستعارة والمدة اللي جرّبها ظاهرين حتى يصلحها دون إعادة كتابة السبب. في هذا النموذج القصير، انقل التركيز إلى حقل المدة بعد محاولة الإرسال المرفوضة.</li>
      <li><strong>خطأ ما سببه المدخل:</strong> إذا أكدت الخدمة أنها رفضت الطلب لأنها غير متاحة، اعرض رسالة على مستوى النموذج، واحتفظ بالقيم. لا تعلّم المدة بأنها خاطئة، ولا تعرض تأكيدًا أو رقم طلب. إذا انقطع الاتصال والنتيجة غير معروفة، قل إنك لم تستطع التأكد من التسجيل؛ لا تعرض «لم يُحفظ» كحقيقة.</li>
    </ol>
    <p><strong>كيف تربط الحقل برسالة الخطأ؟</strong> المقطع يعرض الحالة بعد الرفض فقط. اربط التسمية بالحقل، واستخدم <code dir="ltr">aria-describedby</code> للإشارة إلى نص الخطأ الظاهر و<code dir="ltr">aria-invalid</code> ما دام الإدخال غير صالح. عند التصحيح، أزل حالة الخطأ والمرجع إلى رسالته، واحتفظ بأي تلميح مفيد.</p>
    <div class="code-container" dir="ltr">
      <div class="code-header">
        <span class="code-lang">HTML — حالة حقل مدة الاستعارة بعد الرفض</span>
        <button class="copy-btn" type="button" aria-label="نسخ مثال ربط رسالة الخطأ بالحقل">نسخ</button>
      </div>
      <pre class="code-content"><code>&lt;label for="loan-days"&gt;مدة الاستعارة (أيام)&lt;/label&gt;
&lt;input id="loan-days" name="loanDays" type="number" value="12"
       aria-invalid="true" aria-describedby="loan-days-error"&gt;
&lt;p id="loan-days-error"&gt;اختَر مدة من يوم واحد إلى ١٠ أيام.&lt;/p&gt;</code></pre>
    </div>
    <p><strong>دليل التطبيق:</strong> في نموذجك، جرّب من لوحة المفاتيح إرسال مدة ١٢، ثم تغييرها إلى ٨. سجّل في <code dir="ltr">docs/UX_BLUEPRINT.md</code> أين انتقل التركيز، أي نص ظهر، وهل بقي السبب كما كتبته. أعد المحاولة مع رفض على مستوى الخدمة وقارن ما ظهر. هذا الفحص لا يثبت وحده سلوك قارئ الشاشة أو الحفظ في قاعدة البيانات.</p>
    <a href="https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21.html" target="_blank" rel="noopener noreferrer">مرجع W3C لربط خطأ الحقل</a>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="ux-recovery-local-lab">
    <h4 id="ux-recovery-local-lab" class="text-lg font-black">مختبر محلي: صحّح الخطأ واحتفظ بالمسودة</h4>
    <p class="mt-2 leading-7">نكمل المثال أعلاه بملف HTML كامل. انسخه إلى ملف تدريبي جديد <bdi dir="ltr"><code>ux_recovery_lab.html</code></bdi> وافتحه بمتصفح يدعم JavaScript. لا توجد فيه شبكة أو حفظ دائم؛ خانة نتيجة الخدمة تحدد ما نحاكيه فقط. استخدم سببًا وهميًا. نراجع مدة من ١ إلى ١٠ أيام صحيحة في هذه التجربة، ولا نختبر بقية متطلبات الطلب.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + JavaScript · ux_recovery_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تعافي النموذج">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مختبر تعافي النموذج&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem/1.6 system-ui, sans-serif; margin: 1rem; background: #f5f7fb; color: #172033; }
  main { max-width: 38rem; margin: auto; }
  fieldset { min-width: 0; background: white; border: 1px solid #a5afbf; border-radius: 12px; padding: 1rem; }
  label { display: block; font-weight: bold; margin-top: .75rem; }
  textarea, input, select, button { font: inherit; padding: .5rem; min-height: 44px; max-width: 100%; }
  textarea, input, select { display: block; width: 100%; border: 1px solid #6b7280; border-radius: 6px; }
  button { background: #17427c; color: white; border: 0; border-radius: 8px; margin-top: .75rem; }
  button:disabled { background: #d4dae2; color: #394154; }
  [aria-invalid="true"] { border: 2px solid #a32121; }
  .error { color: #a32121; font-weight: bold; }
  :focus-visible { outline: 3px solid #a34a00; outline-offset: 2px; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;تعافي نموذج الطلب · تدريب فقط&lt;/h1&gt;
  &lt;p&gt;لا توجد شبكة أو حفظ. اختر نتيجة الخدمة الوهمية للتجربة؛ استخدم بيانات تدريبية فقط.&lt;/p&gt;
  &lt;form id="form" novalidate&gt;
    &lt;fieldset id="controls" disabled&gt;
      &lt;legend&gt;مسودة تدريبية&lt;/legend&gt;
      &lt;label for="reason"&gt;سبب الاستعارة&lt;/label&gt;
      &lt;textarea id="reason" required aria-describedby="reason-hint"&gt;&lt;/textarea&gt;
      &lt;p id="reason-hint"&gt;اكتب سببًا تدريبيًا قصيرًا.&lt;/p&gt;
      &lt;p id="reason-error" class="error" hidden&gt;اكتب سبب الاستعارة.&lt;/p&gt;
      &lt;label for="days"&gt;مدة الاستعارة (أيام)&lt;/label&gt;
      &lt;input id="days" type="number" min="1" max="10" step="1" required value="12" aria-describedby="days-hint"&gt;
      &lt;p id="days-hint"&gt;من ١ إلى ١٠ أيام صحيحة.&lt;/p&gt;
      &lt;p id="days-error" class="error" hidden&gt;اختَر مدة صحيحة من يوم إلى ١٠ أيام.&lt;/p&gt;
      &lt;label for="scenario"&gt;نتيجة الخدمة التدريبية&lt;/label&gt;
      &lt;select id="scenario"&gt;
        &lt;option value="rejected"&gt;رفض مؤكد: المعدة غير متاحة&lt;/option&gt;
        &lt;option value="unknown"&gt;انقطاع: التسجيل غير مؤكد&lt;/option&gt;
        &lt;option value="accepted"&gt;قبول مؤكد في المحاكاة&lt;/option&gt;
      &lt;/select&gt;
      &lt;button id="send" type="submit"&gt;أرسل للتجربة&lt;/button&gt;
      &lt;button id="check" type="button" hidden&gt;مثّل التحقق من النتيجة&lt;/button&gt;
    &lt;/fieldset&gt;
  &lt;/form&gt;
  &lt;p id="status" role="status" tabindex="-1"&gt;لم يبدأ النموذج؛ فعّل JavaScript.&lt;/p&gt;
  &lt;p&gt;عدد المحاولات الوهمية بعد تحقق الحقول: &lt;output id="count"&gt;0&lt;/output&gt;&lt;/p&gt;
&lt;/main&gt;
&lt;script&gt;
  const form = document.querySelector("#form");
  const reason = document.querySelector("#reason");
  const days = document.querySelector("#days");
  const scenario = document.querySelector("#scenario");
  const send = document.querySelector("#send");
  const check = document.querySelector("#check");
  const status = document.querySelector("#status");
  const count = document.querySelector("#count");
  let attempts = 0;
  let locked = false;
  function validDays() {
    const n = days.valueAsNumber;
    return Number.isInteger(n) &amp;&amp; n &gt;= 1 &amp;&amp; n &lt;= 10;
  }
  function mark(field, invalid) {
    const error = document.querySelector("#" + field.id + "-error");
    error.hidden = !invalid;
    if (invalid) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
    field.setAttribute("aria-describedby", field.id + "-hint" +
      (invalid ? " " + field.id + "-error" : ""));
  }
  for (const field of [reason, days]) {
    field.addEventListener("input", () =&gt; {
      if (!field.hasAttribute("aria-invalid")) return;
      mark(field, field === reason ? !reason.value.trim() : !validDays());
    });
  }
  function freeze() {
    locked = true;
    send.disabled = true;
    reason.readOnly = true;
    days.readOnly = true;
    scenario.disabled = true;
  }
  form.addEventListener("submit", event =&gt; {
    event.preventDefault();
    if (locked) return;
    const badReason = !reason.value.trim();
    const badDays = !validDays();
    mark(reason, badReason);
    mark(days, badDays);
    if (badReason || badDays) {
      status.textContent = "راجع الحقول المحددة؛ لم تُحاكَ محاولة خدمة.";
      (badReason ? reason : days).focus();
      return;
    }
    count.value = String(++attempts);
    if (scenario.value === "rejected") {
      status.textContent = "رفض مؤكد في التدريب: المعدة غير متاحة. المدخلات باقية.";
    } else if (scenario.value === "unknown") {
      freeze();
      status.textContent = "التسجيل غير مؤكد. تحقّق قبل إعادة الإرسال.";
      check.hidden = false;
      check.focus();
    } else {
      freeze();
      status.textContent = "قبول مؤكد في المحاكاة: TRAIN-1042. لا يوجد طلب حقيقي.";
      status.focus();
    }
  });
  check.addEventListener("click", () =&gt; {
    status.textContent = "نتيجة التحقق التدريبية ما زالت مجهولة؛ لا تعِد الإرسال.";
  });
  document.querySelector("#controls").disabled = false;
  status.textContent = "جاهز للتجربة المحلية؛ لا توجد خدمة حقيقية.";
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 mt-3">
      <h5 class="font-black mb-2">جرب أربعة مسارات في نفس الملف</h5>
      <ol class="list-decimal ps-5 space-y-2 leading-7">
        <li>اكتب سببًا وهميًا واترك المدة ١٢، ثم أرسل. يعود التركيز للمدة، يظهر خطؤها وترتبط الرسالة بها، ويبقى السبب؛ عدّاد المحاولات الوهمية صفر.</li>
        <li>صحّح المدة إلى ٨. يزول الخطأ من وصف الحقل ويبقى تلميح المدة. اختر رفضًا مؤكدًا، ثم أرسل: تظهر رسالة النموذج والسبب والمدة باقيان دون خطأ على حقل صحيح.</li>
        <li>اختر قبولًا مؤكدًا في المحاكاة وأرسل. يظهر معرّف تدريبي فقط. لا يسمح النموذج بإرسال آخر بعد القبول.</li>
        <li>أعد فتح الملف لبدء تجربة محلية جديدة، واكتب سببًا وهميًا ومدة صحيحة واختر انقطاعًا. لا يظهر رقم طلب أو نجاح أو رفض مؤكد، وتتعطل الإرساليات. زر التحقق يحاكي نتيجة ما زالت مجهولة، ولا يعيد إرسال الطلب. إعادة فتح الملف تبدأ تدريبًا منفصلًا؛ ليست طريقة لإعادة إرسال عملية حقيقية.</li>
      </ol>
    </div>
    <p class="mt-2 leading-7">في نسخة التدريب فقط، جرّب مسح السبب عند الرفض المؤكد، أو تجاهل حالة القفل عند انقطاع الرد. راقب ليش بتضيع المسودة أو بتزيد المحاولات دون دليل. النموذج يميّز فشل إدخال من رفض معروف ومن نتيجة غير محسومة. العدّاد هنا يحصي المحاولات الوهمية التي تجاوزت فحص الحقول، لا سجلات مخزنة أو مستخدمين.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/UX_BLUEPRINT.md</code></bdi> اكتب لكل فرع الرسالة والحقل المرتبط بها وأين ينتقل التركيز والقيم التي يجب حفظها والخطوة التالية. عند عدم تأكد النتيجة، اتفق على آلية تحقق مأذونة قبل إعادة تنفيذ كتابة. فحص API وحفظ قاعدة البيانات وسلوك قارئ الشاشة الحقيقي لم يُنفّذ هنا.</p>
    <p class="mt-2"><a href="#ux-form-recovery-example" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى شرح ربط الخطأ بالحقل</a></p>
    <!-- reader-example-return:ux-recovery-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ux-error-summary-proof">
    <h4 id="ux-error-summary-proof" class="text-lg font-black">مختبر: ملخّص خطأين، هل كل رابط بوصل للحقل الصح؟</h4>
    <p class="mt-2 leading-7">في نموذج قصير ممكن ننقل التركيز مباشرة للحقل الأول. لما تتوزع الأخطاء على عدة حقول، نقدر نعرض ملخّصًا فوق النموذج فيه روابط واضحة لكل خطأ، بالإضافة إلى الرسالة بجانب الحقل نفسه. في هذا النموذج التدريبي السبب فارغ والمدة ١٢، وفي ملاحظة اختيارية تبقى كما كتبها الطالب.</p>
    <p class="mt-2 leading-7">انسخ المثال الإضافي باسم <bdi dir="ltr">error_summary_lab.html</bdi> وافتحه بمتصفح يدعم JavaScript. استخدم بيانات اصطناعية؛ لا توجد شبكة، تخزين أو تسجيل طلب. بدون JavaScript تبقى عناصر النموذج معطّلة مع رسالة واضحة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + JS · error_summary_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ملخص الأخطاء">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;ملخص أخطاء النموذج · تدريب&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 1rem/1.6 system-ui, sans-serif; margin: 1rem;
         background: #f5f7fb; color: #172033; }
  main { max-width: 38rem; margin: auto; }
  fieldset, section { min-width: 0; padding: 1rem; background: white;
                      border: 1px solid #a5afbf; border-radius: 12px; }
  label { display: block; font-weight: bold; margin-top: 1rem; }
  input, button { font: inherit; min-height: 44px; padding: .5rem; }
  input { width: 100%; border: 1px solid #6b7280; border-radius: 6px; }
  button { background: #17427c; color: white; border: 0; border-radius: 8px;
           margin-top: 1rem; }
  button:disabled { background: #d4dae2; color: #394154; }
  [aria-invalid="true"] { border: 2px solid #a32121; }
  .error { color: #a32121; font-weight: bold; }
  a { color: #17427c; display: inline-flex; align-items: center;
      min-height: 44px; }
  :focus { outline: 3px solid #a34a00; outline-offset: 2px; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;فحص ملخص الأخطاء · تدريب فقط&lt;/h1&gt;
  &lt;p&gt;هذا نموذج محلي؛ لا توجد خدمة أو حفظ.&lt;/p&gt;
  &lt;section id="errors" aria-labelledby="error-heading" hidden&gt;
    &lt;h2 id="error-heading" tabindex="-1"&gt;&lt;/h2&gt;
    &lt;ul id="error-list"&gt;&lt;/ul&gt;
  &lt;/section&gt;
  &lt;form novalidate&gt;
    &lt;fieldset id="controls" disabled&gt;
      &lt;legend&gt;مسودة طلب افتراضي&lt;/legend&gt;
      &lt;label for="reason"&gt;سبب الاستعارة&lt;/label&gt;
      &lt;input id="reason" required aria-describedby="reason-hint"&gt;
      &lt;p id="reason-hint"&gt;اكتب سببًا تدريبيًا.&lt;/p&gt;
      &lt;p id="reason-error" class="error" hidden&gt;اكتب سبب الاستعارة.&lt;/p&gt;
      &lt;label for="days"&gt;المدة (أيام)&lt;/label&gt;
      &lt;input id="days" type="number" required min="1" max="10" step="1"
             value="12" aria-describedby="days-hint"&gt;
      &lt;p id="days-hint"&gt;اختر عددًا صحيحًا بين ١ و١٠.&lt;/p&gt;
      &lt;p id="days-error" class="error" hidden&gt;صحّح المدة إلى عدد من ١ إلى ١٠.&lt;/p&gt;
      &lt;label for="note"&gt;ملاحظة اختيارية&lt;/label&gt;
      &lt;input id="note" value="مسودة تدريبية"&gt;
      &lt;button type="submit"&gt;افحص الحقول&lt;/button&gt;
    &lt;/fieldset&gt;
  &lt;/form&gt;
  &lt;p id="status" role="status"&gt;فعّل JavaScript للتدريب.&lt;/p&gt;
  &lt;p&gt;مرات اجتياز الفحص المحلي: &lt;output id="count"&gt;0&lt;/output&gt;&lt;/p&gt;
&lt;/main&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  const reason = byId("reason");
  const days = byId("days");
  const fields = [reason, days];
  const errors = byId("errors");
  const heading = byId("error-heading");
  const list = byId("error-list");
  const status = byId("status");
  let reviewing = false;
  let passes = 0;
  function renderErrors() {
    const invalid = fields.filter(field =&gt;
      field === reason ? !reason.value.trim() : !days.validity.valid);
    list.replaceChildren();
    for (const field of fields) {
      const bad = invalid.includes(field);
      const error = byId(field.id + "-error");
      error.hidden = !bad;
      field.setAttribute("aria-describedby",
        field.id + "-hint" + (bad ? " " + error.id : ""));
      if (bad) {
        field.setAttribute("aria-invalid", "true");
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = "#" + field.id;
        link.textContent = error.textContent;
        link.addEventListener("click", event =&gt; {
          event.preventDefault();
          field.focus();
        });
        item.append(link);
        list.append(item);
      } else {
        field.removeAttribute("aria-invalid");
      }
    }
    heading.textContent = "عدد الحقول التي تحتاج تصحيحًا: " + invalid.length;
    errors.hidden = invalid.length === 0;
    return invalid.length;
  }
  for (const field of [...fields, byId("note")]) {
    field.addEventListener("input", () =&gt; {
      if (!reviewing) {
        status.textContent = "المسودة تغيّرت؛ أعد الفحص.";
        return;
      }
      const remaining = renderErrors();
      status.textContent = remaining
        ? "باقي أخطاء؛ راجع الملخص."
        : "صحّحت الأخطاء الظاهرة؛ أعد الفحص.";
    });
  }
  document.querySelector("form").addEventListener("submit", event =&gt; {
    event.preventDefault();
    reviewing = true;
    if (renderErrors()) {
      status.textContent = "";
      heading.focus();
      return;
    }
    reviewing = false;
    byId("count").value = String(++passes);
    status.textContent = "اجتازت القيم الفحص المحلي؛ لم يُرسل أو يُحفظ طلب.";
  });
  byId("controls").disabled = false;
  status.textContent = "جاهز للفحص المحلي.";
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">جرّب المسار من لوحة المفاتيح</summary>
      <ol class="mt-2 list-decimal list-inside space-y-2 text-sm leading-7">
        <li>أرسل القيم الأولى: ينتقل التركيز إلى عنوان الملخّص، يظهر رابطان مختلفان وعدّاد الاجتياز صفر. اضغط Tab ثم Enter على رابط السبب: اختبر التركيز الفعلي، لا حركة الصفحة فقط.</li>
        <li>أعد الفحص واضغط Tab مرتين ثم Enter على رابط المدة. يجب أن ينتقل التركيز إلى المدة وليس السبب. كل حقل غير صالح يحتفظ بتلميحه ويُضاف نص خطئه إلى وصفه.</li>
        <li>صحّح المدة إلى ٨. يختفي رابط المدة وخطؤها ويبقى رابط السبب وتلميح المدة. لا ينتقل التركيز عند التصحيح؛ الملاحظة تبقى.</li>
        <li>صحّح السبب. يختفي الملخّص لما ما يبقى أخطاء؛ العدّاد يظل صفرًا إلى أن تعيد الفحص صراحةً. بعد الفحص يظهر اجتياز محلي واحد، لا رقم طلب ولا ادعاء حفظ. غيّر قيمة بعده وتأكد أن الرسالة لا تظل تؤكد فحص المسودة القديمة.</li>
      </ol>
    </details>
    <p class="mt-2 leading-7">في <bdi dir="ltr">docs/UX_BLUEPRINT.md</bdi> سجّل الحالة الابتدائية، رابط الخطأ، الحقل المتوقع والفعلي، الوصف قبل وبعد التصحيح، وهل بقيت القيم. وجود النص ونجاح التركيز والوصف البرمجي لا يثبتان ما نطق به قارئ شاشة فعلي ولا تطابق كل المتصفحات أو الحفظ. الاختبار الحقيقي في مشروعك يحتاج رحلة مستقلة.</p>
    <div class="mt-2 flex flex-wrap gap-3">
      <a href="#ux-recovery-local-lab" class="inline-flex min-h-11 items-center underline">راجع تعافي النموذج القصير</a>
      <a href="/learn/production/15#qa-proof-error-summary-destination" class="inline-flex min-h-11 items-center underline">اربط المثال بفحص QA لوجهة روابط الأخطاء</a>
    </div>
    <!-- reader-example-return:ux-error-summary-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ux-form-snapshot-proof">
    <h4 id="ux-form-snapshot-proof" class="text-lg font-black">الحقل ظاهر، بس هل قيمته موجودة في بيانات النموذج؟</h4>
    <p class="mt-2 leading-7">في نموذج تدريبي لتعديل عنوان سجل، نحتاج عرض معرّف السجل والمالك بدون السماح بتعديلهما في الواجهة. افترض أن عقد المثال يسمح بتعديل <code dir="ltr">title</code> فقط. عند الانتظار قد نجمّد حقول النموذج لمنع التحرير. إذا أخذنا <code dir="ltr">FormData</code> بعد تعطيلها فقد تختفي القيم من البيانات، رغم أنها ما زالت ظاهرة على الشاشة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">readonly</strong><p class="mt-1 text-sm leading-7">حقل نصي غير قابل للتحرير مباشرة، لكنه يبقى ضمن FormData إذا له اسم وغير معطّل. يمكن الوصول إليه بالكيبورد في المثال.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong dir="ltr">disabled</strong><p class="mt-1 text-sm leading-7">الحقل المعطّل هنا لا يظهر ضمن FormData ولا يدخل ترتيب Tab المعتاد؛ عدم وجوده لا يعني أن القيمة فارغة أو حُذفت من السجل.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ الملف <code dir="ltr">form_snapshot.html</code> وافتحه بمتصفح يدعم JavaScript. اضغط المقارنة ثم غيّر العنوان؛ تختفي اللقطة السابقة وتظهر Not measured حتى تعيد المقارنة. النموذج يلتقط القيم الفعلية قبل القفل، يقصر حمولة المعاينة على حقل العنوان، يجمّد مجموعة الحقول لحظيًا ثم يعيد تمكينها. لا توجد خدمة أو كتابة. ثم جرّب إعادة القيم الافتراضية في النموذج الأول: هل يرجع العنوان فارغًا أم Draft، وهل تظل المعاينة القديمة؟ بعد تحرير العنوان جرّب تغيير القيمة الافتراضية التدريبية وحدها، ثم أعد القيم الافتراضية. هذا تغيير مقصود في نموذج اصطناعي، ليس قراءة خادم. وفي نموذج ثانٍ مقفول، ميّز الحقول التابعة للمجموعة من الحقول التي تبقى فعّالة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · form_snapshot.html</span><button class="copy-btn" type="button" aria-label="نسخ مثال لقطة الحقول">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width"&gt;
&lt;title&gt;Form field snapshot&lt;/title&gt;
&lt;style&gt;
  body { font-family: system-ui; line-height: 1.5; }
  fieldset { min-width: 0; margin-bottom: 12px; }
  label { display: block; }
  legend label { display: flex; align-items: center; gap: .5rem; min-height: 44px; }
  input:not([type=checkbox]), button { box-sizing: border-box; font: inherit; min-height: 44px; max-width: 100%; }
  input:not([type=checkbox]) { display: block; width: 100%; }
  output { overflow-wrap: anywhere; }
&lt;/style&gt;
&lt;form id="form"&gt;
  &lt;button type="submit" hidden disabled&gt;No submission&lt;/button&gt;
  &lt;fieldset id="fields"&gt;
    &lt;legend&gt;Training draft&lt;/legend&gt;
    &lt;label for="title"&gt;Title&lt;/label&gt;
    &lt;input id="title" name="title" value="Draft" required&gt;
    &lt;label for="record"&gt;Record ID (read only)&lt;/label&gt;
    &lt;input id="record" name="recordId" value="R-1" readonly&gt;
    &lt;label for="owner"&gt;Owner ID (disabled)&lt;/label&gt;
    &lt;input id="owner" name="ownerId" value="O-1" disabled&gt;
  &lt;/fieldset&gt;
  &lt;button type="button" id="compare" disabled&gt;Compare snapshots&lt;/button&gt;
  &lt;button type="reset" id="restore-default" disabled&gt;Restore form defaults&lt;/button&gt;
  &lt;button type="button" id="change-default" disabled&gt;Change synthetic default&lt;/button&gt;
&lt;/form&gt;
&lt;p&gt;Current default title: &lt;output id="default-title" aria-label="Default title" aria-live="off"&gt;Draft&lt;/output&gt;&lt;/p&gt;
&lt;p&gt;Before lock:&lt;/p&gt;&lt;output id="before" aria-label="Before lock" aria-live="off"&gt;Not measured&lt;/output&gt;
&lt;p&gt;While locked:&lt;/p&gt;&lt;output id="locked" aria-label="While locked" aria-live="off"&gt;Not measured&lt;/output&gt;
&lt;p&gt;Allowed local preview:&lt;/p&gt;&lt;output id="allowed" aria-label="Allowed preview" aria-live="off"&gt;Not measured&lt;/output&gt;
&lt;p role="status" id="status"&gt;No submission.&lt;/p&gt;
&lt;h2&gt;Locked fieldset exceptions&lt;/h2&gt;
&lt;form id="exceptions"&gt;
  &lt;button type="submit" hidden disabled&gt;No submission&lt;/button&gt;
  &lt;fieldset disabled&gt;
    &lt;legend&gt;&lt;label&gt;&lt;input type="checkbox" name="keep" value="yes" checked&gt; Keep view&lt;/label&gt;&lt;/legend&gt;
    &lt;label for="note"&gt;Note (locked)&lt;/label&gt;
    &lt;input id="note" name="note" value="Draft"&gt;
  &lt;/fieldset&gt;
&lt;/form&gt;
&lt;p&gt;&lt;label for="view"&gt;View (outside form)&lt;/label&gt;
&lt;input id="view" name="view" form="exceptions" value="compact"&gt;&lt;/p&gt;
&lt;button type="button" id="compare-exceptions" disabled&gt;Compare locked group&lt;/button&gt;
&lt;p&gt;Native entries only:&lt;/p&gt;
&lt;output id="exceptions-output" aria-label="Locked group entries"&gt;Not measured&lt;/output&gt;
&lt;p role="status" id="exceptions-status"&gt;No submission.&lt;/p&gt;
&lt;p id="measurement-help"&gt;JavaScript needed to measure snapshots. No submission.&lt;/p&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  const form = byId("form");
  const fields = byId("fields");
  form.addEventListener("submit", event =&gt; event.preventDefault());
  function snapshot() {
    return Object.fromEntries(new FormData(form));
  }
  function invalidateSnapshot() {
    for (const id of ["before", "locked", "allowed"]) byId(id).textContent = "Not measured";
    byId("status").textContent = "Title changed. Compare again. No submission.";
  }
  byId("title").addEventListener("input", invalidateSnapshot);
  // Reset fires before the browser restores the default values.
  // It does not emit an input event for each restored control.
  form.addEventListener("reset", () =&gt; {
    invalidateSnapshot();
    byId("status").textContent = "Reset requested. Compare again. No submission.";
  });
  byId("restore-default").disabled = false;
  byId("change-default").disabled = false;
  byId("change-default").addEventListener("click", () =&gt; {
    // Synthetic default for the same fixture, not a server response.
    byId("title").defaultValue = "Baseline B";
    byId("default-title").textContent = byId("title").defaultValue;
    invalidateSnapshot();
    byId("status").textContent = "Default changed. Compare again. No submission.";
  });
  byId("compare").disabled = false;
  byId("compare").addEventListener("click", () =&gt; {
    const before = snapshot();
    byId("before").textContent = JSON.stringify(before);
    if (!byId("title").checkValidity()) {
      byId("locked").textContent = "";
      byId("allowed").textContent = "";
      byId("status").textContent = "Title required. No submission.";
      return;
    }
    // Example contract: title is the only writable field.
    const allowed = { title: before.title };
    fields.disabled = true;
    byId("locked").textContent = JSON.stringify(snapshot());
    fields.disabled = false;
    byId("allowed").textContent = JSON.stringify(allowed);
    byId("status").textContent = "Previewed, not submitted.";
  });
  const exceptions = byId("exceptions");
  const exceptionsCompare = byId("compare-exceptions");
  exceptions.addEventListener("submit", event =&gt; event.preventDefault());
  function invalidateExceptions() {
    byId("exceptions-output").textContent = "Not measured";
    byId("exceptions-status").textContent = "No submission.";
  }
  exceptions.addEventListener("change", invalidateExceptions);
  byId("view").addEventListener("input", invalidateExceptions);
  exceptionsCompare.disabled = false;
  exceptionsCompare.addEventListener("click", () =&gt; {
    const entries = Array.from(new FormData(exceptions).entries());
    byId("exceptions-output").textContent = JSON.stringify(entries);
    byId("exceptions-status").textContent = "Measured, not submitted.";
  });
  byId("measurement-help").hidden = true;
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة اللقطة قبل القفل وبعده</summary>
      <div class="mt-3 grid gap-2">
        <div><strong>قبل القفل: المعرّف للقراءة موجود (تنسيق للعرض)</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="بيانات النموذج قبل القفل">{
  "title": "Draft",
  "recordId": "R-1"
}</pre></div>
        <div><strong>أثناء تعطيل المجموعة: القيم غائبة</strong><pre dir="ltr" class="whitespace-pre-wrap text-left text-sm leading-6" aria-label="بيانات النموذج أثناء القفل">{}</pre></div>
        <div><strong>معاينة العقد: الحقل المسموح فقط</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="معاينة الحقل المسموح">{"title":"Draft"}</pre></div>
      </div>
      <p class="mt-2 leading-7">بعد إعادة تمكين المجموعة، يبقى العنوان المكتوب كما هو ويظل المالك معطّلًا. إذا غيّرت العنوان بعد المقارنة، لا تترك معاينة Draft وكأنها تخص النص الجديد. حدث input يزيل مخرجات اللقطة الثلاث ويطلب إعادة القياس برسالة واحدة. إذا مسحت العنوان المطلوب لا تتكوّن معاينة مسموحة عند المقارنة، ويُسجّل سبب الرفض. عند إصلاحه يبقى القياس غير منفّذ حتى تقارن مجددًا. لا يعني المسح أن طلبًا أُرسل أو سجلًا حُذف. هذا قرار تدريبي لثلاثة حقول نصية بأسماء فريدة؛ لا يعمّم تحويل FormData إلى كائن على كل النماذج.</p>
      <p class="mt-2 leading-7"><strong>إعادة الافتراضي ليست مسحًا أو حفظًا:</strong> اكتب Recovered وقارن؛ ثم اضغط Restore form defaults. يرجع العنوان Draft، وليس نصًا فارغًا. يظل recordId للقراءة فقط والمالك معطّلًا. الحدث <bdi dir="ltr"><code>reset</code></bdi> يقع قبل استعادة المتصفح للقيم، ولا يطلق input جديدًا لكل حقل؛ لذلك مستمع input وحده لا يكفي لإبطال المعاينة السابقة. نبطل مخرجات اللقطة عند reset ولا نلتقط قيمة جديدة داخل ذلك الحدث؛ اضغط Compare مرة أخرى. لا نرسل طلبًا ولا نغيّر سجلًا محفوظًا.</p>
      <p class="mt-2 leading-7"><strong>القيمة الافتراضية منفصلة عن المسودة:</strong> بعد تحرير العنوان إلى Local draft، اضغط Change synthetic default. تتغير <bdi dir="ltr"><code>defaultValue</code></bdi> لنفس الحقل إلى Baseline B، لكن القيمة التي حرّرها المستخدم تبقى Local draft في هذه الحالة. نبطل المعاينة السابقة صراحةً لأن هذا تغيير برمجي لا حدث input من المستخدم. بعد المقارنة تظهر Local draft، وبعد استعادة الافتراضي تظهر Baseline B ولا تبقى معاينة سابقة حتى تقيسها. في التطبيق راجع هوية السجل والنسخة قبل تغيير المسودة أو أساسها؛ لا تستبدل مسودة المستخدم صامتًا ولا تسمِّ هذا تحديث خادم.</p>
      <p class="mt-2 leading-7"><strong>استثناءان من قفل المجموعة:</strong> في النموذج الثاني، عنصر checkbox داخل <bdi dir="ltr"><code>legend</code></bdi> الأول لا يتعطّل بتعطيل fieldset؛ يبقى قابلًا للتغيير. وحقل view خارج النموذج مرتبط به صراحةً بواسطة <bdi dir="ltr"><code>form="exceptions"</code></bdi>؛ يبقى فعّالًا لأنه ليس داخل المجموعة المعطلة. الملاحظة داخل fieldset مقفولة. بيانات المجموعة لا تساوي بالضرورة {} حتى لو بقي fieldset معطّلًا.</p>
      <div class="mt-2 grid gap-2 sm:grid-cols-2">
        <div><strong>قبل تغيير الاختيار</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="بيانات المجموعة مع الاختيار">[["keep","yes"],["view","compact"]]</pre></div>
        <div><strong>بعد إلغاء الاختيار وتعديل view</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="بيانات المجموعة بعد التعديل">[["view","wide"]]</pre></div>
      </div>
      <p class="mt-2 leading-7">اضغط Tab من Keep view: يتجاوز الملاحظة المقفولة إلى View، ثم زر المقارنة. غيّر القيم وأعد أخذ اللقطة؛ لا تعتبر المعاينة السابقة قياسًا جديدًا. النموذج الثاني يعرض مدخلات FormData الفعلية فقط، وليس حمولة مسموحة للكتابة أو فحص صلاحيات. بدون JavaScript تبقى أزرار القياس معطّلة.</p>
    </details>
    <p class="mt-3 text-sm leading-7">وثّق في <code dir="ltr">docs/UX_BLUEPRINT.md</code> سبب القفل ومتى يحدث وماذا يبقى قابلًا للقراءة. في العقد حدّد الحقول القابلة للكتابة ومعنى الغياب مقابل النص الفارغ قبل بناء الطلب، وافحص جسمه الفعلي. لا تستخدم readonly أو disabled كحماية صلاحيات: الخادم يحتاج تحققًا مستقلاً من الحقول والهوية والمورد. مثال المتصفح لا يثبت API أو حفظًا أو فحص صلاحيات. <a href="/learn/backend-architecture-api-contracts#api-request-contract-proof" class="underline">راجع عقد الحقول المسموحة في الموضوع 40</a> · <a href="https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-entry-list" class="underline">مرجع HTML لتكوين بيانات النموذج</a> · <a href="https://html.spec.whatwg.org/multipage/input.html#the-readonly-attribute" class="underline">مرجع القراءة فقط</a>.</p>
    <!-- reader-example-return:ux-form-snapshot-proof -->
  </section>


  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ux-form-multivalue-proof">
    <h4 id="ux-form-multivalue-proof" class="text-lg font-black">مختبر النموذج: اخترت فئتين، ليش جسم المعاينة فيه فئة واحدة؟</h4>
    <p class="mt-2 leading-7">في نموذج تدريبي مستقل لتعديل تفضيلات الفئات، عندنا أكثر من checkbox بنفس الاسم <bdi dir="ltr">category</bdi>. اخترنا A وB، والخيار C ظاهر كمحدد لكنه معطّل لأنه غير متاح. عقد المعاينة يسمح بتغيير قائمة الفئات فقط، حتى لو كانت فارغة عن قصد؛ معرّف السجل R-1 ليس حقلًا مسموحًا للكتابة.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> شو بتكون عناصر FormData الأصلية؟ هل <bdi dir="ltr">Object.fromEntries</bdi> بيحتفظ بالقيمتين تحت الاسم نفسه؟ ولو عطّلنا مجموعة الخيارات مؤقتًا، هل غياب category يعني أن المستخدم أزال كل اختياراته؟</p>
    <p class="mt-2 leading-7">انسخ الملف <bdi dir="ltr"><code>form_multivalue.html</code></bdi> وافتحه محليًا. اضغط Compare values، ثم عطّل المجموعة وأعد المقارنة، وأعد تمكينها وجرّب إزالة الاختيارين. كل تغيير يُبطل نتيجة المعاينة القديمة حتى تعيد المقارنة. التجربة تقرأ DOM الحقيقي فقط، بلا خدمة أو إرسال أو حفظ.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · form_multivalue.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر خيارات النموذج المتعددة">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width,initial-scale=1"&gt;
&lt;title&gt;Multiple choices: local preview&lt;/title&gt;
&lt;style&gt;
  body{font:16px/1.5 system-ui;margin:12px}
  fieldset{min-width:0;padding:8px}
  label,button{min-height:44px;box-sizing:border-box}
  label{display:flex;align-items:center;gap:8px}
  button{margin:4px;max-width:100%}
  output{display:block;white-space:pre-wrap;overflow-wrap:anywhere}
  :focus-visible{outline:2px solid #1d4ed8;outline-offset:2px}
&lt;/style&gt;
&lt;p&gt;Training record R-1&lt;/p&gt;
&lt;form id="form"&gt;
  &lt;input type="hidden" name="recordId" value="R-1"&gt;
  &lt;fieldset id="choices"&gt;
    &lt;legend&gt;Equipment categories&lt;/legend&gt;
    &lt;label&gt;&lt;input type="checkbox" name="category" value="A" checked&gt; Camera&lt;/label&gt;
    &lt;label&gt;&lt;input type="checkbox" name="category" value="B" checked&gt; Audio&lt;/label&gt;
    &lt;label&gt;&lt;input type="checkbox" name="category" value="C" checked disabled&gt; Lighting (unavailable)&lt;/label&gt;
  &lt;/fieldset&gt;
  &lt;button type="button" id="compare" disabled&gt;Compare values&lt;/button&gt;
  &lt;button type="button" id="lock" disabled&gt;Toggle group lock&lt;/button&gt;
&lt;/form&gt;
&lt;p&gt;Native entries:&lt;/p&gt;
&lt;output id="entries" aria-label="Native entries" aria-live="off"&gt;Not measured&lt;/output&gt;
&lt;p&gt;Flattened object:&lt;/p&gt;
&lt;output id="flat" aria-label="Flattened object" aria-live="off"&gt;Not measured&lt;/output&gt;
&lt;p&gt;Allowed local preview:&lt;/p&gt;
&lt;output id="allowed" aria-label="Allowed preview" aria-live="off"&gt;Not measured&lt;/output&gt;
&lt;p role="status" id="status"&gt;JavaScript needed to compare values. No measurement.&lt;/p&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  const form = byId("form"), group = byId("choices");
  const compare = byId("compare"), lock = byId("lock");
  form.addEventListener("submit", event =&gt; event.preventDefault());

  function invalidate(message) {
    for (const id of ["entries", "flat", "allowed"]) byId(id).textContent = "Not measured";
    byId("status").textContent = message;
  }
  form.addEventListener("change", () =&gt; invalidate("Selection changed. Compare again."));
  lock.addEventListener("click", () =&gt; {
    group.disabled = !group.disabled;
    invalidate("Group state changed. Compare again.");
  });
  compare.addEventListener("click", () =&gt; {
    const data = new FormData(form);
    byId("entries").textContent = JSON.stringify([...data.entries()]);
    byId("flat").textContent = JSON.stringify(Object.fromEntries(data));
    // Contract: only editable category selections may be previewed.
    const allowed = group.disabled ? null : { categoryIds: data.getAll("category") };
    byId("allowed").textContent = JSON.stringify(allowed);
    byId("status").textContent = allowed === null
      ? "Group locked. No preview."
      : "Previewed, not submitted.";
  });
  compare.disabled = false;
  lock.disabled = false;
  byId("status").textContent = "Ready. No submission.";
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة الخيارات المتعددة والقفل والفراغ</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
        <li>عناصر النموذج الأصلية تحتوي recordId ثم category بقيمة A وcategory بقيمة B؛ الخيار C غائب رغم علامة الاختيار. التحويل إلى كائن عادي يبقي B فقط، آخر قيمة لنفس المفتاح؛ <bdi dir="ltr">getAll("category")</bdi> يعطي A وB بترتيب عناصر النموذج، لا ترتيب نقر المستخدم.</li>
        <li>المعاينة المسموحة عند الاختيارين: <bdi dir="ltr"><code>{"categoryIds":["A","B"]}</code></bdi>. لا يدخل recordId ولا الخيار المعطّل في جسم المعاينة.</li>
        <li>أثناء تعطيل المجموعة: تغيب category من البيانات رغم بقاء علامات الاختيار، لكن المعاينة تصبح <bdi dir="ltr">null</bdi> في هذا العقد، أي لا توجد معاينة مسموحة، لا أمرًا بمسح قائمة الفئات.</li>
        <li>بعد إعادة التمكين تبقى الخيارات كما كانت. وإذا أزال المستخدم A وB عمدًا والمجموعة مفعّلة، تعود قائمة معرّفات فارغة <bdi dir="ltr"><code>{"categoryIds":[]}</code></bdi>. هذه حالة مختلفة عن القفل، حتى إذا تشابهت عناصر FormData الخام.</li>
      </ul>
      <p class="mt-2 leading-7">هذا المثال لحقول checkbox نصية محددة؛ لا يحوّل كل قيمة FormData إلى JSON بنفس الطريقة. إذا كان عقدك لا يسمح بترك الفئات فارغة أو يطلب ترتيبًا مختلفًا، وثّق ذلك واختبره بدل اعتماد قاعدة العينة.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr">docs/UX_BLUEPRINT.md</bdi> وعقد الطلب سجّل الشكل الفعلي للقائمة ومعنى عدم وجود الحقل والقائمة الفارغة، واختبر التحديد من الكيبورد، والقفل، وإعادة التمكين، والقيمة التي غيّرها المستخدم. الخادم يراجع المعرّفات والحقول والصلاحيات بشكل مستقل. لا نتعامل مع معرّف مخفي أو خيار معطّل كضمان صلاحية. المثال لا يثبت API أو حفظًا أو فحص صلاحيات. <a href="#ux-form-snapshot-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مثال لقطة الحقول قبل القفل</a>.</p>
    <p class="mt-3 leading-7"><strong>من الواجهة إلى عقد API:</strong> في هذه المعاينة تكرار category مقصود، لكن حقل هوية المعدّة في مختبر نقل الملفات اللاحق مطلوب مرة واحدة. لا تجعل كل الحقول تقبل التكرار ولا ترفضه للجميع. سجّل نتيجتين مستقلتين: عناصر FormData الأصلية في المتصفح، وحالة HTTP والحقول التي حللها الخادم في عقد النقل. نجاح المعاينة هنا لا يثبت أن طلبًا وصل أو أن الخادم قبله. <a href="/learn/backend-architecture-api-contracts#api-multipart-proof" class="inline-flex min-h-[44px] items-center font-bold underline">تابع مختبر نقل FormData وعقد الحقول</a>.</p>
    <!-- reader-example-return:ux-form-multivalue-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ux-form-button-type-proof">
    <h4 id="ux-form-button-type-proof" class="text-lg font-black">تمرين: ضغطت معاينة أو Enter، ليش النموذج حاول الإرسال؟</h4>
    <p class="mt-2 leading-7">في نموذج فيه زر للمعاينة وزر للحفظ، التصميم ممكن يكون متطابقًا لكن سلوك HTML مختلف. زر <code dir="ltr">button</code> عادي داخل النموذج بلا تحديد نوعه يكون زر إرسال في هذه العينة. إذا كان زر المعاينة أول زر إرسال، قد يصبح هو الزر الذي يفعّله Enter من حقل نصي.</p>
    <p class="mt-2 leading-7">قبل التشغيل، توقّع عداد المعاينات وعداد أحداث الإرسال بعد الضغط على Preview ثم Enter داخل حقل العنوان، مرة لكل نموذج. العينة الثانية تحدد <bdi dir="ltr"><code>type="button"</code></bdi> للمعاينة و<bdi dir="ltr"><code>type="submit"</code></bdi> للحفظ. عداد الإرسال يرصد حدثًا محليًا فقط؛ معالج submit يمنع الإرسال الفعلي.</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>form_button_type.html</code></bdi> وافتحه في متصفح يدعم JavaScript. اضغط Preview، ثم ركّز حقل العنوان واضغط Enter. جرّب بعدها تفريغ العنوان المطلوب ثم الضغط على Save. هذه مسودة اصطناعية لا تتصل بخادم ولا تخزّن شيئًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · form_button_type.html</span><button class="copy-btn" type="button" aria-label="نسخ مثال نوع أزرار النموذج">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width"&gt;
&lt;title&gt;Form button behavior&lt;/title&gt;
&lt;form id="bad" aria-label="Implicit button type"&gt;
  &lt;label for="badTitle"&gt;Title (implicit)&lt;/label&gt;
  &lt;input id="badTitle" required value="Draft"&gt;
  &lt;button id="badPreview"&gt;Preview&lt;/button&gt;
  &lt;button type="submit"&gt;Save&lt;/button&gt;
  &lt;output aria-label="Implicit result"&gt;preview=0; submit=0; last=-&lt;/output&gt;
&lt;/form&gt;
&lt;hr&gt;
&lt;form id="good" aria-label="Explicit button type"&gt;
  &lt;label for="goodTitle"&gt;Title (explicit)&lt;/label&gt;
  &lt;input id="goodTitle" required value="Draft"&gt;
  &lt;button type="button" id="goodPreview"&gt;Preview&lt;/button&gt;
  &lt;button type="submit"&gt;Save&lt;/button&gt;
  &lt;output aria-label="Explicit result"&gt;preview=0; submit=0; last=-&lt;/output&gt;
&lt;/form&gt;
&lt;script&gt;
  for (const id of ["bad", "good"]) {
    const form = document.getElementById(id);
    const preview = form.querySelector("button");
    const output = form.querySelector("output");
    let previews = 0;
    let submissions = 0;
    let last = "-";
    function show() {
      output.textContent = "preview=" + previews +
        "; submit=" + submissions + "; last=" + last;
    }
    preview.addEventListener("click", () =&gt; {
      previews++;
      show();
    });
    form.addEventListener("submit", event =&gt; {
      event.preventDefault(); // Observe only; no network or save.
      submissions++;
      last = event.submitter?.textContent.trim() || "none";
      show();
    });
  }
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف العدّادات واسم زر الإرسال</summary>
      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7"><strong>زر معاينة بلا نوع</strong><p>بعد Preview:</p><pre dir="ltr" class="whitespace-pre-wrap break-words text-left" aria-label="معاينة بنوع ضمني">preview=1; submit=1; last=Preview</pre><p>بعد Enter في الحقل:</p><pre dir="ltr" class="whitespace-pre-wrap break-words text-left" aria-label="إدخال بنوع ضمني">preview=2; submit=2; last=Preview</pre></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7"><strong>زر معاينة بنوع صريح</strong><p>بعد Preview:</p><pre dir="ltr" class="whitespace-pre-wrap break-words text-left" aria-label="معاينة بنوع صريح">preview=1; submit=0; last=-</pre><p>بعد Enter في الحقل:</p><pre dir="ltr" class="whitespace-pre-wrap break-words text-left" aria-label="إدخال بنوع صريح">preview=1; submit=1; last=Save</pre></div>
      </div>
      <p class="mt-3 leading-7">إذا كان العنوان فارغًا، يمنع تحقق required الأصلي حدث submit عند محاولة الحفظ في النموذجين. زر المعاينة الصريح لا يشغّل التحقق تلقائيًا؛ حدّد ما إذا كانت المعاينة تسمح بحقول غير مكتملة وفق التصميم. لا تعطل Enter لمجرد إخفاء مشكلة النوع.</p>
    </details>
    <p class="mt-3 text-sm leading-7">في <bdi dir="ltr"><code>docs/UX_BLUEPRINT.md</code></bdi> ميّز إجراءات المعاينة والحفظ والإلغاء حسب المتطلب. افحص النقر وEnter، واسم <bdi dir="ltr"><code>event.submitter</code></bdi>، وعند الحقول غير الصالحة، ثم افحص طلب API الحقيقي وأثره في بيئة اختبار مستقلة. هذه التجربة تثبت سلوك DOM وتحقق المتصفح على النموذجين فقط؛ لا تثبت حفظًا أو صلاحيات أو جميع المتصفحات.</p>
    <!-- reader-example-return:ux-form-button-type-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ux-form-submitter-proof">
    <h4 id="ux-form-submitter-proof" class="text-lg font-black">مختبر النموذج: حفظ مسودة ولا إرسال طلب؟ أي زر وصل مع البيانات؟</h4>
    <p class="mt-2 leading-7">في مثال تدريبي فيه زر حفظ المسودة وزر إرسال الطلب، الاثنين يطلقان حدث submit. لكن اسم الإجراء مهم حتى ما يتحول حفظ المسودة إلى إجراء نهائي. <bdi dir="ltr"><code>new FormData(form)</code></bdi> يقرأ الحقول الناجحة بدون قيمة زر الإرسال. في متصفح يدعم الوسيط الثاني، <bdi dir="ltr"><code>new FormData(form, event.submitter)</code></bdi> يضم قيمة زر الإرسال المسمّى الذي فعّل الحدث.</p>
    <p class="mt-2 leading-7">توقّع قبل التشغيل: هل يختلف <bdi dir="ltr">intent</bdi> عند ضغط Save draft وSubmit request؟ ماذا يحدث عند Enter في حقل العنوان؟ ولو لم يُحدّد زر الإرسال أصلًا؟ في عقد هذه العينة المسودة قد تكون ناقصة العنوان، وهي أول زر إرسال، بينما العنوان مطلوب عند إرسال الطلب النهائي. إذا لم يظهر إجراء معروف نرجع <bdi dir="ltr">needs-choice</bdi> ولا نفترض إرسالًا نهائيًا. لازم تتفق على سلوك Enter في متطلبات مشروعك بدل الاعتماد على شكل الأزرار.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>form_submitter_lab.html</code></bdi> وافتحه محليًا بمتصفح حديث يدعم FormData مع submitter وrequestSubmit. إذا كانت JavaScript معطّلة تبقى الحقول والأزرار غير متاحة وتظهر رسالة أن المعاينة لم تُنفّذ. جرّب كل زر، ثم Enter من حقل العنوان، ثم زر محاكاة عدم تحديد زر. قارن أيضًا النقر وEnter وrequestSubmit مع زر المسودة عند إفراغ العنوان. ثم اختَر محاكاة حقل intent إضافي من Hidden intent fixture، وجرّب قيمة متعارضة مع زر الإرسال، وقيمة مطابقة له، وحالة غياب الزر مع وجود الحقل. راقب JSON وقائمة القيم وعدد أحداث submit؛ كل الأحداث تمنع الإرسال، ولا يجري حفظ أو طلب شبكة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · form_submitter_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر زر الإرسال المختار">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width"&gt;
&lt;title&gt;Form action preview&lt;/title&gt;
&lt;form id="draft" aria-label="Draft actions"&gt;
  &lt;label for="title"&gt;Title&lt;/label&gt;
  &lt;input id="title" name="title" required value="Camera" disabled&gt;
  &lt;label for="collisionMode"&gt;Hidden intent fixture&lt;/label&gt;
  &lt;select id="collisionMode" disabled&gt;
    &lt;option value=""&gt;No extra intent&lt;/option&gt;
    &lt;option value="draft"&gt;Extra draft&lt;/option&gt;
    &lt;option value="submit"&gt;Extra submit&lt;/option&gt;
  &lt;/select&gt;
  &lt;input id="collision" type="hidden" name="intent" disabled&gt;
  &lt;button id="saveDraft" type="submit" name="intent" value="draft" formnovalidate disabled&gt;Save draft&lt;/button&gt;
  &lt;button type="submit" name="intent" value="submit" disabled&gt;Submit request&lt;/button&gt;
  &lt;button type="button" id="noAction" disabled&gt;Simulate no submitter&lt;/button&gt;
  &lt;button type="button" id="draftAction" disabled&gt;Simulate draft submitter&lt;/button&gt;
  &lt;p&gt;Preview events: &lt;span id="eventCount" aria-label="Preview events"&gt;0&lt;/span&gt;&lt;/p&gt;
  &lt;output id="preview" aria-label="Action preview"&gt;Not run&lt;/output&gt;
  &lt;output id="candidates" aria-label="Intent candidates"&gt;Not run&lt;/output&gt;
&lt;/form&gt;
&lt;p id="needsScript"&gt;JavaScript needed; preview not run.&lt;/p&gt;
&lt;style&gt;
  form { display: grid; gap: 8px; }
  button, input, select { min-height: 44px; box-sizing: border-box; max-width: 100%; }
  output { overflow-wrap: anywhere; }
&lt;/style&gt;
&lt;script&gt;
  const form = document.getElementById("draft");
  const preview = document.getElementById("preview");
  const candidates = document.getElementById("candidates");
  const mode = document.getElementById("collisionMode");
  const collision = document.getElementById("collision");
  let events = 0;
  mode.addEventListener("change", () =&gt; {
    collision.value = mode.value;
    collision.disabled = mode.value === "";
    preview.textContent = "Not run for edited fixture";
    candidates.textContent = "Not run for edited fixture";
  });
  document.getElementById("draftAction").addEventListener("click", () =&gt; {
    form.requestSubmit(document.getElementById("saveDraft"));
  });
  document.getElementById("noAction").addEventListener("click", () =&gt; {
    form.requestSubmit(); // No button supplied.
  });
  form.addEventListener("submit", event =&gt; {
    event.preventDefault(); // Local preview only.
    document.getElementById("eventCount").textContent = String(++events);
    const plain = new FormData(form);
    const chosen = event.submitter
      ? new FormData(form, event.submitter)
      : new FormData(form);
    const values = chosen.getAll("intent");
    candidates.textContent = JSON.stringify(values);
    const intent = event.submitter &amp;&amp; values.length === 1 &amp;&amp;
      event.submitter.name === "intent" &amp;&amp; event.submitter.value === values[0]
      ? values[0] : null;
    const decision = intent === "draft" || intent === "submit"
      ? intent : "needs-choice";
    preview.textContent = JSON.stringify({
      title: chosen.get("title"),
      plainIntent: plain.get("intent"),
      selectedIntent: intent,
      decision
    });
  });
  form.querySelectorAll("input:not([type=hidden]), button, select").forEach(control =&gt; {
    control.disabled = false;
  });
  document.getElementById("needsScript").hidden = true;
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الإجراء في بيانات النموذج</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>Save draft: plainIntent = null، selectedIntent = draft، decision = draft.</li>
        <li>Submit request: plainIntent = null، selectedIntent = submit، decision = submit.</li>
        <li>Enter داخل حقل العنوان: في Chromium في هذه العينة يُفعَّل أول زر إرسال، فتظهر draft. هذا ليس تعميمًا على كل نماذج HTML أو متصفحات أخرى.</li>
        <li>Simulate no submitter: requestSubmit بلا زر، selectedIntent = null وdecision = needs-choice. عدم وجود الزر ليس موافقة على إرسال الطلب.</li>
      </ul>
      <p class="mt-2 leading-7">فرّغ العنوان: required يمنع الإرسال النهائي وrequestSubmit بلا زر، فيبقى عداد أحداث submit والمعاينة كما هما. لا تعتبرها نتيجة محاولة جديدة. زر المسودة وحده يحمل formnovalidate وفق العقد التدريبي؛ مع أن validity.valueMissing يبقى true، النقر أو Enter هنا أو requestSubmit مع زر المسودة يطلق حدثًا بقيمة draft وعنوان فارغ. تغيير هذا الخيار لا يزيل required من الحقل ولا يعطل تحقق النموذج كله؛ تحقق من السماح بالمسودة الناقصة على الخادم بشكل مستقل. جرّب إزالة الوسيط الثاني من FormData في نسخة مستقلة: يصبح الإجراء مفقودًا حتى عند ضغط الزر النهائي. أعد الكود الأصلي.</p>
      <p class="mt-2 leading-7"><strong>تكرار الإجراء:</strong> مع عنوان صالح اختَر Extra draft ثم Submit request؛ قائمة intent في Chromium هنا هي ["draft","submit"]. قراءة get وحدها تعيد draft رغم زر submit. في عقد العينة getAll يكشف قيمتين فنرجع needs-choice، حتى إذا اخترنا Extra submit وضغطنا Submit request فتصبح القيمتان متطابقتين. وإذا فعّلنا Extra draft مع Simulate no submitter، نجد قيمة واحدة draft من الحقل وحده لكن لا زر اختارها؛ القرار يحتاج اختيارًا. بعد إزالة الحقل الإضافي يفيد زر الإرسال المسمّى مرة أخرى. هذه محاكاة خطأ تصميم في نموذج محلي وليست حماية الخادم من طلبات معدّلة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> سجّل في <bdi dir="ltr"><code>docs/UX_BLUEPRINT.md</code></bdi> الزر والإجراء وقيمة الطلب المتوقعة لكل مسار، بما فيها Enter وغياب الإجراء والحقول غير الصالحة. بيانات الواجهة ليست تصريحًا للتنفيذ؛ الخادم يتحقق من الإجراء المسموح وهوية المستخدم ومتطلبات الانتقال بشكل مستقل. لا يشغّل هذا المثال API أو حفظًا حقيقيًا أو صلاحيات.</p>
    <a href="#ux-form-button-type-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع الفرق بين زر المعاينة وزر الإرسال</a>
    <!-- reader-example-return:ux-form-submitter-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ux-number-input-proof">
    <h4 id="ux-number-input-proof" class="text-lg font-black">مختبر حقل الرقم: القيمة فاضية، ليش التحويل رجّع صفرًا؟</h4>
    <p class="mt-2 leading-7">في مثال BorrowHub التدريبي، نريد معاينة كمية معدّة من 0 إلى 10 قطع كاملة، والكمية مطلوبة. الصفر يعني كمية معلومة، أما الحقل الفارغ فلا يعطي كمية. تعريف <bdi dir="ltr"><code>type="number"</code></bdi> لا يحوّل <bdi dir="ltr"><code>input.value</code></bdi> تلقائيًا إلى رقم؛ هو نص، و<bdi dir="ltr"><code>Number("")</code></bdi> يعطي 0. هذا ليس قرارًا بأن الكمية المجهولة تساوي صفرًا.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> ما نتيجة الفراغ و0 و2 و1.5 و-1 و11؟ هل <bdi dir="ltr"><code>valueAsNumber</code></bdi> وحده يضمن أن العدد صحيح ومسموح؟ وماذا ينتج <bdi dir="ltr"><code>JSON.stringify</code></bdi> عند قيمة NaN؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>number_input_lab.html</code></bdi> وافتحه محليًا في متصفح حديث. اكتب القيمة واضغط Inspect value؛ عند تحريرها تُلغى المعاينة السابقة حتى تفحص القيمة الجديدة. إذا JavaScript معطّلة، يبقى الحقل والزر معطّلين وتظهر رسالة لم يُنفّذ. لا نموذج إرسال أو شبكة أو حفظ حقيقي.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · number_input_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر قيمة حقل الرقم">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="en"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width"&gt;
&lt;title&gt;Number input preview&lt;/title&gt;
&lt;main&gt;
  &lt;h1&gt;Quantity preview&lt;/h1&gt;
  &lt;label for="qty"&gt;Quantity (0–10 whole units)&lt;/label&gt;
  &lt;input id="qty" type="number" min="0" max="10" step="1"
         required aria-describedby="hint" disabled&gt;
  &lt;p id="hint"&gt;Zero is a known quantity; empty is not.&lt;/p&gt;
  &lt;button type="button" id="inspect" disabled&gt;Inspect value&lt;/button&gt;
  &lt;p id="needsScript"&gt;JavaScript needed; preview not run.&lt;/p&gt;
  &lt;p id="status" role="status"&gt;Not run&lt;/p&gt;
  &lt;pre id="preview" aria-label="Quantity preview"&gt;Not run&lt;/pre&gt;
&lt;/main&gt;
&lt;style&gt;
  main { display: grid; gap: 8px; }
  input, button { min-height: 44px; width: 100%; box-sizing: border-box; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; }
&lt;/style&gt;
&lt;script&gt;
  const input = document.getElementById("qty");
  const button = document.getElementById("inspect");
  const preview = document.getElementById("preview");
  const status = document.getElementById("status");

  input.addEventListener("input", () =&gt; {
    preview.textContent = "Not run for edited value";
    status.textContent = "Inspect the new value";
  });
  button.addEventListener("click", () =&gt; {
    const raw = input.value;
    const n = input.valueAsNumber;
    const v = input.validity;
    const reason = v.badInput ? "BAD_INPUT"
      : v.valueMissing ? "REQUIRED"
      : v.rangeUnderflow ? "TOO_SMALL"
      : v.rangeOverflow ? "TOO_LARGE"
      : v.stepMismatch ? "NOT_WHOLE"
      : v.valid &amp;&amp; Number.isSafeInteger(n) ? "READY" : "INVALID";

    preview.textContent = JSON.stringify({
      raw,
      naive: Number(raw),
      typed: Number.isNaN(n) ? "NaN" : n,
      naiveTypedJson: JSON.stringify({qty: n}),
      valid: v.valid,
      reason,
      payload: reason === "READY" ? {qty: n} : null
    }, null, 2);
    status.textContent = reason === "READY"
      ? "Valid local preview; nothing saved"
      : "Invalid local preview; no payload";
  });
  input.disabled = false;
  button.disabled = false;
  document.getElementById("needsScript").hidden = true;
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القيمة والتحقق المتوقعين</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li><strong>فارغ:</strong> raw نص فارغ، naive = 0، وvalueAsNumber = NaN. عند تحويل NaN داخل JSON يصبح qty: null. الحقل مطلوب، لذلك السبب REQUIRED ولا جسم طلب صالح.</li>
        <li><strong>0 و2:</strong> قيمة نصية "0" أو "2" في value وقيمة رقمية 0 أو 2 في valueAsNumber. تحقق المتصفح صالح، فتظهر معاينة جسم رقم صحيح؛ لا حفظ.</li>
        <li><strong>1.5:</strong> valueAsNumber يعرض 1.5، لكنه يخالف step=1 في هذه العينة؛ NOT_WHOLE. لا نقرّبه حتى يبدو صالحًا.</li>
        <li><strong>-1 و11:</strong> عددان صالحان للتحويل لكن خارج المجال المتفق عليه؛ TOO_SMALL وTOO_LARGE. كل حالة رفض تعطي payload: null بدل إرسال كمية مخترعة. قد يمنع المتصفح بعض الأحرف أو يسجل badInput عند الكتابة؛ اختبر الحقل بالطريقة الفعلية ولا تفترض سلوكًا موحدًا بين المتصفحات.</li>
      </ul>
      <p class="mt-2 leading-7">في هذه المعاينة نحتفظ بقيمة NaN ككلمة لحفظ معناها عند عرض JSON. السطر naiveTypedJson يبيّن عمدًا التحويل الفعلي إلى null؛ ليس جسم إرسال صالحًا. جرّب في نسخة مستقلة استبدال فحص READY بمنح القبول دائمًا؛ يظهر جسم qty: null للفراغ، أو رقم خارج المجال للمدخل المخالف. هذا ليس نجاحًا.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> في <bdi dir="ltr"><code>docs/UX_BLUEPRINT.md</code></bdi> وعقد API سجّل معنى الفراغ والصفر وقيود المجال والخطوة، وافحص السلوك الفعلي للمدخل ثم تحقق الخادم والقيود في بيئة اختبار معزولة. لا تستنتج أمان الخادم من validity في المتصفح. <a href="/learn/relational-erd-design#erd-quantity-storage-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 underline">راجع فحص نوع الكمية المخزّنة في ERD</a>. هذا مثال للنسخ، لا تنزيل مستقل، ولا يثبت صلاحيات أو جميع المتصفحات أو API.</p>
    <!-- reader-example-return:ux-number-input-proof -->
  </section>

  <!-- 4. Official PROMPT 15 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. برومبت توليد مخطط التجربة وجرد الشاشات (PROMPT 15 المعتمد)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نستخدم هذا البرومبت المعتمد من المرجع الرسمي للمسار لتكليف الذكاء الاصطناعي بدور مهندس تجربة مستخدم خبير (Senior UX Architect) لتحويل الوثائق السابقة إلى مخطط تجربة مكتمل:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 15 — UX Blueprint + Screen Inventory</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 15">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior UX Architect.
Read docs/PRD.md and docs/UI_UX_REQUIREMENTS.md.
Create complete MVP user journeys, Mermaid flows, a Sitemap and Screen Inventory.
For EACH screen specify ID, purpose, roles, route, components, data,
actions, navigation, validation and relevant UI states (loading, empty, error,
success). Review responsive behavior and accessibility across states; they are
cross-cutting checks, not additional UI states. Keep unresolved behavior open.
Prioritize core/supporting/future, without bringing future features into MVP.
Save docs/UX_BLUEPRINT.md and docs/SCREEN_INVENTORY.md.
Do not design screens yet or write code.</code></pre>
    </div>
  </div>

  <!-- 5. Target UX_BLUEPRINT.md File Structure -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. هيكل وثيقة docs/UX_BLUEPRINT.md المعتمدة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تُحفظ مخرجات هذا الموضوع داخل ملف <code>docs/UX_BLUEPRINT.md</code> وفق الهيكل المعياري المنضبط:
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">MARKDOWN — نموذج هيكل ملف docs/UX_BLUEPRINT.md</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ النموذج';},2000);})" aria-label="نسخ نموذج Blueprint">نسخ النموذج</button>
      </div>
      <pre class="code-content"><code># وثيقة مخطط تجربة المستخدم (UX Blueprint)

## 1. خريطة الموقع ومسارات MVP (Sitemap)
- هيكلية الروابط والصفحات العامة والمحمية
- مخطط Mermaid لخريطة الموقع

## 2. رحلات المستخدم المكتملة (End-to-End User Journeys)
- رحلة تصفح وطلب استعارة معدة (الطالب)
- رحلة مراجعة وتسليم العتاد وفحص المرتجع (مشرف المستودع)

## 3. حالات الواجهة وفحوص الجودة العابرة
- حالات التحميل (Skeleton Patterns)
- حالات الفراغ (Empty Messages & CTAs)
- حالات الخطأ واستراتيجيات التعافي (Error Handling & Recovery)
- حالات النجاح والإشعارات (Success Feedback)
- مراجعة الاستجابة على أحجام مناسبة للجمهور والمنصة (تُذكر قيم الاختبار)
- مراجعة إمكانية الوصول والتباين وفق المعيار المناسب ودليل القياس
- الاستجابة وإمكانية الوصول فحوص عابرة، وليستا حالتين للواجهة

## 4. ضوابط اللغة والاتجاه (RTL Guidelines)
- محاذاة العناوين والأيقونات التوجيهية
- صياغة الرسائل الميدانية بالنبرة المعتمدة</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 20: Screen Inventory, Purpose, Actions, Data & States
 * Sequence Position: 20
 * ========================================================================= */
export const topic20ScreenInventoryHtml = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-20-screen-inventory" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 20 · المحطة الأساسية</span>
    <span class="step-pill">جرد الشاشات وهندسة النطاق</span>
    <span class="status-pill verified">مرجع معتمد: المحاضرة 05</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">جرد الشاشات (Screen Inventory): حصر الشاشات وربط الأهداف والبيانات والحالات</h2>
      <div class="step-subtitle">توثيق كل شاشة بهدفها، أدوارها، مكوناتها، بياناتها، إجراءاتها، وحالاتها دون اختراع شاشات زائدة</div>
    </div>
  </div>

  <!-- 1. The Golden Rule of Screen Inventory -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. القاعدة الذهبية: حظر اختراع شاشات وهمية أو زائدة عن نطاق MVP</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      <strong>جرد الشاشات (Screen Inventory)</strong> ليس مجرد قائمة عشوائية لأسماء الصفحات، بل هو <strong>عقد هندسي ملزم</strong> يحدد بالضبط ما سيتم تصميمه وبرمجته لاحقاً.
      أي شاشة تضاف إلى هذا الجرد تحتاج وقتًا في صياغة المتطلبات والتصميم والتنفيذ والتحقق.
    </p>

    <div class="callout warning">
      <div class="callout-header">
        <span class="callout-icon">🚫</span>
        <span>قاعدة المنع الصارم (No Invented Screens)</span>
      </div>
      <p>
        <strong>لا تخترع شاشات غير مطلوبة في متطلبات PRD:</strong> إذا لم يكن للمنتج ميزة دردشة حية أو نظام دفع أو إعدادات متقدمة في الـ MVP، فمن المحظور تماماً تخصيص شاشات لها. كل شاشة يجب أن تبرر وجودها بربط مباشر بقاعدة عمل أو رحلة مستخدم أساسية.
      </p>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="screen-reference-scope">
    <h4 id="screen-reference-scope" class="scroll-mt-28 text-lg font-black text-[var(--text-main)]">باللقطة في قلب. هل اعتمدنا ميزة المفضّلة؟</h4>
    <p>مثال تخيّلي من BorrowHub: وصلتك لقطة للكتالوج مأخوذة من قالب تصميم. فوق بطاقة الكاميرا في رمز قلب. جرد الشاشات وملف المتطلبات يذكران البحث وفتح تفاصيل المعدّة، لكن ما فيه قرار عن حفظها للمفضّلة.</p>
    <div class="my-3 grid gap-3 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h5>اللي بنشوفه في اللقطة</h5><p><span aria-hidden="true">♡</span> رمز قلب ظاهر على البطاقة. اللقطة ما بتبيّن شو بيصير عند الضغط عليه.</p>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h5>اللي بنعرفه من المتطلبات</h5><p>الكتالوج للبحث والوصول إلى التفاصيل. طريقة حفظ المعدّة، أو وجود شاشة مفضّلة، غير محسومين.</p>
      </div>
    </div>
    <details class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer font-bold leading-7 focus-visible:outline-2 focus-visible:outline-offset-2">شو بكتب في الجرد قبل ما أطلب التنفيذ؟</summary>
      <p><strong>دوّن ملاحظة، مش ميزة معتمدة:</strong> «القلب ظاهر بالتصميم؛ هل المقصود إجراء مفضّلة ضمن النسخة الأولى، أم عنصر من القالب؟» اربط السؤال باللقطة وبند المتطلبات في <code dir="ltr" class="[overflow-wrap:anywhere]">docs/SCREEN_INVENTORY.md</code>.</p>
      <p><strong>لحد ما ينحسم:</strong> خلّي البحث وفتح التفاصيل ضمن المهمة. لا تضف صفحة مفضّلة ولا زرًا يوهم المستخدم إن الحفظ شغّال. إذا اعتُمد الإجراء لاحقًا، وثّق نتيجته وحالاته، وحدّد هل يحتاج شاشة جديدة أصلًا.</p>
      <p><a href="#screen-inventory-template">افتح قالب الجرد وسجّل سؤال التصميم</a>.</p>
    </details>
  </section>

  <!-- 2. Screen Prioritization Matrix -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. تصنيف أولويات الشاشات (Core vs Supporting vs Future)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      قبل إدراج الشاشات في الجرد التفصيلي، نقوم بتصنيفها هندسياً لتركيز الجهود على ما يحقق قيمة المنتج الأساسية:
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>مستوى الأولوية</th>
            <th>المعنى الهندسي</th>
            <th>التعامل معها في المرحلة الحالية</th>
            <th>أمثلة من مشروع BorrowHub</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>الجوهرية (Core)</strong></td>
            <td>شاشات أساسية لا يمكن للنظام أن يؤدي غرضه التجاري الأول بدونها على الإطلاق.</td>
            <td>تُجرد بالكامل، وتُصمم أولاً في Stitch كمرجع رئيسي، وتُنفذ في المرحلة الأولى.</td>
            <td>كتالوج المعدات (SCR-02)، نموذج طلب الاستعارة (SCR-03)، لوحة تسليم المشرف (SCR-05).</td>
          </tr>
          <tr>
            <td><strong>المساندة (Supporting)</strong></td>
            <td>شاشات تكمل تجربة المستخدم وتمنحه إمكانية المتابعة والتحقق والوصول للنتائج.</td>
            <td>تُجرد وتُصمم باتساق مع نظام التصميم المعتمد للشاشات الجوهرية.</td>
            <td>الصفحة الرئيسية (SCR-01)، لوحة إعارات الطالب (SCR-04)، شاشة فحص الأضرار (SCR-06).</td>
          </tr>
          <tr>
            <td><strong>المستقبلية (Future / Out of Scope)</strong></td>
            <td>شاشات تخدم ميزات مؤجلة تقرر عزلها في وثيقة PRD (مثل تقارير الذكاء الاصطناعي والتكامل مع جهات خارجية).</td>
            <td><strong>تُعزل تماماً خارج الجرد الحالي</strong> وتُسجل في قائمة الميزات المؤجلة دون إضاعة الوقت فيها.</td>
            <td>شاشة الدفع المالي، شاشة المحادثة الفورية، شاشة مزامنة المستودعات الخارجية.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. BorrowHub Complete Reference Screen Inventory -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. الجرد المرجعي الكامل لشاشات النسخة الأولى (BorrowHub Case Study)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يوضح الجدول التالي الجرد الهندسي المنضبط لنطاق MVP في دراسة حالة <strong>BorrowHub</strong>، مبيناً ربط كل شاشة بالمعرف، الهدف، المسار، الأدوار، البيانات، الإجراءات، والحالات:
    </p>

    <div class="table-container my-6">
      <table class="data-table text-sm">
        <thead>
          <tr>
            <th>معرف الشاشة والاسم</th>
            <th>المسار (Route) والأدوار</th>
            <th>الهدف الرئيسي من الشاشة</th>
            <th>المكونات والبيانات المطلوبة</th>
            <th>إجراءات المستخدم وقواعد التحقق</th>
            <th>تخصيص الحالات الخاصة</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>SCR-01</strong><br />الرئيسية والتعريف<br /><code>Home / Landing</code></td>
            <td><code>${screenRoute['SCR-01']}</code><br />الجميع (Public)</td>
            <td>التعريف بخدمة إعارة المعدات المعملية، إبراز الأجهزة الأكثر طلباً، وتوجيه المستخدم لتسجيل الدخول.</td>
            <td>شريط علوي، بطاقة الترحيب (Hero Section)، عينات أجهزة مميزة، روابط سريعة للكتالوج.</td>
            <td>النقر على "ابدأ التصفح"، النقر على "تسجيل الدخول". لا تتطلب نماذج إدخال.</td>
            <td>تحميل خفيف، لا توجد حالة فراغ (محتوى ترويجي ثابت)، متجاوبة بالكامل على الهواتف (390px).</td>
          </tr>
          <tr>
            <td><strong>SCR-02</strong><br />كتالوج المعدات والبحث<br /><code>Equipment Catalog</code></td>
            <td><code>${screenRoute['SCR-02']}</code><br />الزائر، الطالب، المشرف</td>
            <td>استعراض كافة الأصول المعملية المتاحة، البحث بالاسم والنوع، والتصفية حسب حالة التوفر والتصنيف.</td>
            <td>حقل البحث المباشر، شرائح التصنيف (Pills)، شبكة بطاقات الأجهزة، ترقيم الصفحات.</td>
            <td>البحث الفوري، تبديل الفئات، اختيار معدة للانتقال للتفاصيل. التصفية لا تتطلب إعادة تحميل الصفحة.</td>
            <td><strong>فراغ:</strong> "لا توجد معدات تطابق معايير بحثك".<br /><strong>تحميل:</strong> 6 هياكل عظمية متدرجة.</td>
          </tr>
          <tr>
            <td><strong>SCR-03</strong><br />تفاصيل المعدة ونموذج الطلب<br /><code>Equipment Detail & Modal</code></td>
            <td><code>${screenRoute['SCR-03']}</code><br />الطالب المعتمد</td>
            <td>عرض المواصفات الفنية للعتاد، حالة التوفر الفوري، وتقديم طلب استعارة محدد التاريخ والغرض.</td>
            <td>معرض صور العتاد، جدول المواصفات، نموذج حجز التاريخ والغرض، شارة حالة المخزون.</td>
            <td>إدخال تاريخ البدء والنهاية، كتابة الغرض، تقديم الطلب.<br /><strong>تحقق:</strong> فحص القاعدة 3 (الحد الأقصى طلبان نشطان للطالب).</td>
            <td><strong>خطأ:</strong> تنبيه "لقد تجاوزت حد الاستعارة المسموح".<br /><strong>نجاح:</strong> إشعار بأن الطلب أُرسل للمراجعة، وليس أنه اعتُمد. مهلة الاستلام تخص الطلب المعتمد فقط.</td>
          </tr>
          <tr>
            <td><strong>SCR-04</strong><br />لوحة إعارات الطالب<br /><code>Student Loans Dashboard</code></td>
            <td><code>${screenRoute['SCR-04']}</code><br />الطالب المسجل</td>
            <td>متابعة الأجهزة المستعارة حالياً، تواريخ الإرجاع الإلزامية، وسجل الطلبات السابقة وتفاصيلها.</td>
            <td>بطاقات الإعارات النشطة، تاريخ الإرجاع، جدول الأرشيف وحالة كل طلب.</td>
            <td>عرض حالة الطلب وتعليمات الاستلام والإرجاع. الطالب لا يؤكد التسليم أو الإرجاع بدل المسؤول.</td>
            <td><strong>فراغ:</strong> "ليس لديك أي إعارات نشطة اليوم، ابدأ بطلب جهاز من الكتالوج".</td>
          </tr>
          <tr>
            <td><strong>SCR-05</strong><br />لوحة مراجعة وتسليم المشرف<br /><code>Staff Request Queue</code></td>
            <td><code>${screenRoute['SCR-05']}</code><br />مشرف المستودع</td>
            <td>مراجعة طلبات الطلاب المعلقة، التحقق من أهلية الحساب وتوفر الأصل، وتأكيد التسليم اليدوي (Handover).</td>
            <td>جدول الطلبات الواردة، تفاصيل الطلب، ونافذة تأكيد التسليم الفعلي للمسؤول.</td>
            <td>قبول الطلب، رفض الطلب مع كتابة السبب، تأكيد تسليم الجهاز وتفعيل الإعارة (القاعدة 7).</td>
            <td><strong>تحقق:</strong> تأكيد المسؤول بعد التسليم الفعلي ضمن المهلة الموثقة. إلزام رمز تسلسلي أو توقيع يحتاج قرارًا منفصلًا.</td>
          </tr>
          <tr>
            <td><strong>SCR-06</strong><br />فحص الاسترجاع ورصد الأضرار<br /><code>Inspection & Damage Log</code></td>
            <td><code>${screenRoute['SCR-06']}</code><br />مشرف المستودع</td>
            <td>توثيق حالة المعدة عند إرجاعها إلى المعمل، التأكد من سلامتها الفنية، أو تسجيل الأضرار والملاحظات.</td>
            <td>بيانات الإعارة، نتيجة الفحص، وحقل تسجيل التلف عند وجوده.</td>
            <td>يؤكد المسؤول الإرجاع بعد الاستلام والفحص. إذا ظهر تلف يُسجَّل ولا تعود الوحدة التالفة للكمية المتاحة (القاعدة 8).</td>
            <td><strong>قرار مفتوح:</strong> هل نطلب صورًا أو تقريرًا مفصلًا؟ لا تجعلها شرطًا إلزاميًا دون اعتماد.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 4. Traceability Matrix -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. مصفوفة تدقيق التغطية الهندسية (Requirements Traceability Matrix)</h3>
    <section aria-labelledby="screen-inventory-rule-or-ui" class="my-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
      <h4 id="screen-inventory-rule-or-ui" class="font-black">جرّب التتبّع: هل حقل الصور قاعدة عمل؟</h4>
      <p class="mt-2 leading-7">في <bdi dir="ltr">SCR-06</bdi> لازم نسجّل التلف وما نرجّع القطعة للمتاح. المصمم اقترح إرفاق صورة. هل وجود الحقل في التصميم بيخلّي الصورة شرطًا لإتمام الإرجاع؟</p>
      <details class="mt-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف الفرق بين القاعدة وقرار الواجهة</summary>
        <p class="leading-7">لا. امشِ من الشاشة للقاعدة: تسجيل التلف وأثره على الكمية موثّقان، لكن إلزام الصورة قرار مفتوح. اكتب في جرد الشاشات سؤالًا للمالك: هل الصور اختيارية، إلزامية، أو خارج النطاق؟ لا توقف الإرجاع على شرط غير معتمد.</p>
      </details>
    </section>
    <p class="leading-8 text-[var(--text-muted)]">
      لضمان عدم سقوط أي قاعدة عمل أو مسار معتمد، نقوم بإجراء تدقيق تغطية شامل بين متطلبات PRD ومسارات تدفق المستخدم وشاشات الجرد:
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>قاعدة PRD المعتمدة</th>
            <th>مسار التدفق المرتبط (User Flow)</th>
            <th>الشاشة المسؤولة في الجرد</th>
            <th>آلية التطبيق على الواجهة والتحقق</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>القاعدة 3:</strong> الحد الأقصى طلبان نشطان للطالب</td>
            <td>نقطة القرار <code>CheckActiveLoans</code></td>
            <td><code>SCR-03</code> تفاصيل المعدة والطلب</td>
            <td>اعرض تنبيه الحد عند عدم الأهلية. فحص الواجهة يساعد الطالب؛ لا يحل محل التحقق المعتمد من القاعدة.</td>
          </tr>
          <tr>
            <td><strong>القاعدة 6:</strong> استلام الجهاز خلال 48 ساعة من تاريخ بداية الطلب وفق التعريف الموثق</td>
            <td>عقدة التسليم <code>ApprovedReady &rarr; Handover</code></td>
            <td><code>SCR-04</code> للوحة الطالب و <code>SCR-05</code> للمشرف</td>
            <td>اعرض مهلة الطلب المعتمد من تاريخ بداية الطلب. إذا لم يتأكد الاستلام في المهلة، يُحرر الحجز حسب التعريف الموثق. ظهور مؤقت في الواجهة ليس هو تنفيذ الإلغاء.</td>
          </tr>
          <tr>
            <td><strong>القاعدة 8:</strong> توثيق الأضرار والأعطال عند الإرجاع</td>
            <td>عقدة الفحص <code>Inspection &rarr; LogDamage</code></td>
            <td><code>SCR-06</code> فحص الاسترجاع والأضرار</td>
            <td>المسؤول يسجّل التلف، والوحدة التالفة لا تزيد الكمية المتاحة. نوع التقرير ودرجة الضرر قرارات منفصلة.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="screen-inventory-local-lab">
    <h4 id="screen-inventory-local-lab" class="text-lg font-black">مختبر محلي: هل جرد الشاشة يغطي الإجراء دون شروط مخترعة؟</h4>
    <p class="mt-2 leading-7">خذ إجراء تأكيد الإرجاع داخل <bdi dir="ltr">SCR-06</bdi>، لا شاشة جديدة لتسجيل الصورة. من جدول الجرد أعلاه وقاعدة 8 نعرف أن المسؤول يؤكد الإرجاع بعد الفحص، ويوثّق التلف إن وُجد، والقطعة التالفة لا تزيد المتاح. في المراجعة نقارن صفًا للحالة السليمة وصفًا للتالفة؛ أسماء الحقول <bdi dir="ltr">loanId</bdi> و<bdi dir="ltr">inspectionResult</bdi> و<bdi dir="ltr">damageNote</bdi> اختصارات تعليمية للبيانات اللازمة وليست أسماء API أو قاعدة بيانات معتمدة.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>screen_inventory_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python screen_inventory_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). نراجع مجموعة البيانات المطلوبة لكل فرع في العقد المصغّر فقط. إلزام الصور قرار مفتوح، لذلك يظهر كسؤال منفصل لا كبيان مطلوب. إذا تغير القرار فعلاً حدّث العقد ومصدره قبل إعادة المراجعة. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · screen_inventory_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد الشاشة">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# One training inventory contract, not an implemented screen.
BASE = {
    "screen": "SCR-06", "route": "/staff/inspections",
    "role": "staff", "action": "confirm-return",
    "source": "rule-8", "result": "returned",
    "photoDecision": "open",
}
DATA = {"loanId", "inspectionResult"}

def review(row, inspection):
    if not isinstance(row, dict):
        return "invalid-row"
    for key in ("screen", "route", "role", "action"):
        if row.get(key) != BASE[key]:
            return key + "-mismatch"
    source = row.get("source")
    if source is None or (isinstance(source, str) and not source.strip()):
        return "source-unconfirmed"
    if not isinstance(source, str) or source != source.strip():
        return "source-invalid"
    if source != BASE["source"]:
        return "source-mismatch"
    if inspection not in ("sound", "damaged"):
        return "inspection-unconfirmed"
    required = DATA | ({"damageNote"} if inspection == "damaged" else set())
    # Distinguish an unreviewed field list from a reviewed empty list.
    data = row.get("requiredData")
    if data is None:
        return "data-unconfirmed"
    if not isinstance(data, list) or any(
        not isinstance(field, str) or not field.strip() or field != field.strip()
        for field in data
    ):
        return "invalid-data-list"
    if len(data) != len(set(data)):
        return "duplicate-data"
    fields = set(data)
    if required - fields:
        return "missing-data"
    if fields - required:
        return "unapproved-required-data"
    if row.get("photoDecision") != "open":
        return "photo-decision-unconfirmed"
    if row.get("result") != "returned":
        return "result-mismatch"
    stock = "no-increase" if inspection == "damaged" else "increase"
    if row.get("stockEffect") != stock:
        return "stock-effect-mismatch"
    return "draft-aligned"

SOUND = dict(BASE, requiredData=sorted(DATA), stockEffect="increase")
DAMAGED = dict(BASE, requiredData=sorted(DATA | {"damageNote"}), stockEffect="no-increase")
cases = [
    ("sound", SOUND, "sound", "draft-aligned"),
    ("damaged", DAMAGED, "damaged", "draft-aligned"),
    ("missing-damage", dict(DAMAGED, requiredData=sorted(DATA)), "damaged", "missing-data"),
    ("required-photo", dict(DAMAGED, requiredData=DAMAGED["requiredData"] + ["photo"]), "damaged", "unapproved-required-data"),
    ("photo-assumed", dict(DAMAGED, photoDecision="required"), "damaged", "photo-decision-unconfirmed"),
    ("invented-route", dict(DAMAGED, route="/staff/photos"), "damaged", "route-mismatch"),
    ("wrong-role", dict(DAMAGED, role="student"), "damaged", "role-mismatch"),
    ("wrong-action", dict(DAMAGED, action="confirm-handover"), "damaged", "action-mismatch"),
    ("no-source", dict(DAMAGED, source=None), "damaged", "source-unconfirmed"),
    ("wrong-source", dict(DAMAGED, source="rule-3"), "damaged", "source-mismatch"),
    ("unknown-inspection", DAMAGED, None, "inspection-unconfirmed"),
    ("wrong-result", dict(DAMAGED, result="active"), "damaged", "result-mismatch"),
    ("wrong-stock", dict(DAMAGED, stockEffect="increase"), "damaged", "stock-effect-mismatch"),
    ("missing-row", None, "damaged", "invalid-row"),
    ("absent-data", {key: value for key, value in DAMAGED.items() if key != "requiredData"},
     "damaged", "data-unconfirmed"),
    ("null-data", dict(DAMAGED, requiredData=None), "damaged", "data-unconfirmed"),
    ("empty-data", dict(DAMAGED, requiredData=[]), "damaged", "missing-data"),
    ("map-data", dict(DAMAGED, requiredData=dict.fromkeys(DAMAGED["requiredData"])),
     "damaged", "invalid-data-list"),
    ("text-data", dict(DAMAGED, requiredData="loanId"), "damaged", "invalid-data-list"),
    ("nested-data", dict(DAMAGED, requiredData=[["loanId"]]), "damaged", "invalid-data-list"),
    ("blank-field", dict(DAMAGED, requiredData=DAMAGED["requiredData"] + [" "]),
     "damaged", "invalid-data-list"),
    ("padded-field", dict(DAMAGED, requiredData=DAMAGED["requiredData"] + [" loanId"]),
     "damaged", "invalid-data-list"),
    ("duplicate-field", dict(DAMAGED, requiredData=DAMAGED["requiredData"] + ["damageNote"]),
     "damaged", "duplicate-data"),
    ("blank-source", dict(DAMAGED, source=" "), "damaged", "source-unconfirmed"),
    ("invalid-source", dict(DAMAGED, source=8), "damaged", "source-invalid"),
]
for name, row, inspection, expected in cases:
    result = review(row, inspection)
    assert result == expected, (name, result)
    print(name, result, "implementation-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> العقد الذي يطلب نفس الحقول للحالتين قد يفوّت تسجيل التلف. والعقد الذي يضيف صورة إلزامية يحوّل سؤالًا مفتوحًا إلى شرط. الإجراء داخل شاشة الفحص لا يتحول لمسار جديد فقط لتصوّره في التصميم. عند غياب نتيجة الفحص لا نفترض أن القطعة سليمة؛ وعند غياب رابط القاعدة لا ندّعي أنها معتمدة.</p>
    <p class="mt-2 leading-7"><strong>راجع شكل الجرد قبل مقارنة الحقول:</strong> القائمة الغائبة أو <bdi dir="ltr"><code>None</code></bdi> تعني أن المطلوب لم يُحسم (<bdi dir="ltr">data-unconfirmed</bdi>). أما قائمة فارغة نعرف محتواها في المسودة فتعني عدم تغطية البيانات اللازمة (<bdi dir="ltr">missing-data</bdi>). في هذا العقد التدريبي نتوقع قائمة من أسماء حقل غير فارغة ومطبّعة؛ القاموس أو النص أو القائمة المتداخلة ليست بديلًا عنها. مجموعة <bdi dir="ltr"><code>set</code></bdi> مفيدة لمقارنة أسماء الحقول، لكنها تُخفي التكرار؛ لذلك افحصه أولًا (<bdi dir="ltr">duplicate-data</bdi>). رقم المصدر أو نص فارغ لا يثبت اعتماد القاعدة. الحالات الـ12 الإضافية تراجع هذه الفروق، لا قيم الحقول في واجهة حقيقية ولا صحة وثيقة المصدر نفسها.</p>
    <p class="mt-2 leading-7">في نسختك التدريبية، بدّل <code dir="ltr">if fields - required:</code> إلى <code dir="ltr">if False:</code>؛ يفشل اختبار الصورة الإلزامية. ثم أعده واحذف الفرق المشروط بين بيانات السليم والتالف؛ يفشل أحد اختبارات البيانات. هذه مراجعة صفوف جرد مصغّرة، لا اختبار تنفيذ الإرجاع أو المخزون الفعلي أو صلاحيات المستخدم.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/SCREEN_INVENTORY.md</code></bdi> اربط إجراءً بشاشته ودوره ومصدره، وحدّد البيانات المطلوبة حسب الفرع والنتيجة المرئية والأثر المتوقع منفصلًا. اترك حقلًا أو مسارًا غير معتمد كسؤال. لا تنقل نتيجة هذا المختبر إلى تقرير اختبار مشروعك؛ الحالات جميعها <bdi dir="ltr">implementation-test=not-run</bdi>.</p>
    <p class="mt-2"><a href="#screen-inventory-template" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">افتح قالب جرد الشاشات</a></p>
    <!-- reader-example-return:screen-inventory-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="screen-case-trace-proof">
    <h4 id="screen-case-trace-proof" class="text-lg font-black">مختبر التتبع: كل معرّفات المتطلبات موجودة، بس هل كل الحالات مغطاة؟</h4>
    <p class="mt-2 leading-7">وجود مرجع لكل متطلب في جرد الشاشات لا يثبت أن التصميم غطّى كل فروعه. في حالة تدريبية صغيرة مستوحاة من BorrowHub نستخدم معرّفين اصطناعيين REQ-A وREQ-B، وليس هذان معرّفين من وثيقة المشروع. نراجع أربع حالات مقررة للعينة فقط ثم نفحص جدول التصميم باتجاهين: ما الذي ينقصنا، وما الذي أضيف دون مصدر؟</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">REQ-A · SCR-03</bdi></strong><p>C1: الطالب المؤهل يقدّم؛ انتظار المراجعة.</p><p>C2: الحساب غير المعتمد يحاول؛ يظهر المنع.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">REQ-B · SCR-05</bdi></strong><p>C3: المسؤول يوافق؛ انتظار التسليم الفعلي.</p><p>C4: المسؤول يرفض؛ حالة رفض واضحة.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> لو صممنا حالتي النجاح C1 وC3 فقط، كم معرّف متطلب يظهر في الجدول؟ ماذا لو بقيت كل المعرفات، لكن جعلنا الموافقة تبدأ الإعارة مباشرة، أو أعطينا الموافقة للطالب بدل المسؤول؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي <bdi dir="ltr"><code>screen_trace_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python screen_trace_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). السطور عقود تصميم مصطنعة ثابتة الحقول وليست API أو شاشات منفّذة. قائمة التوقع مستقلة عن صفوف المسودة حتى لا نقيس التصميم بنفس الخطأ الذي ولّده.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · screen_trace_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تغطية حالات الشاشة">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from collections import Counter

# Fictional approved scenario list for this exercise only.
# case ID, requirement, screen, role, scenario, outcome
EXPECTED = [
    ("C1", "REQ-A", "SCR-03", "student", "eligible-submit", "pending-review"),
    ("C2", "REQ-A", "SCR-03", "student", "unapproved-submit", "blocked"),
    ("C3", "REQ-B", "SCR-05", "staff", "approve", "await-handover"),
    ("C4", "REQ-B", "SCR-05", "staff", "reject", "rejected"),
]
FIELDS = ("requirement", "screen", "role", "scenario", "outcome")
expected = {row[0]: row[1:] for row in EXPECTED}

def review(rows):
    assert all(len(row) == len(FIELDS) + 1 for row in rows), "row shape"
    # A weak check: all requirement IDs appear, regardless of coverage.
    ids_only = {row[1] for row in EXPECTED} &lt;= {row[1] for row in rows}
    counts = Counter(row[0] for row in rows)
    missing = sorted(expected.keys() - counts.keys())
    unexpected = sorted(counts.keys() - expected.keys())
    duplicate = sorted(key for key, count in counts.items() if count &gt; 1)
    changed = sorted(
        case_id + ":" + field
        for case_id, *values in rows
        if case_id in expected
        for field, actual, target in zip(FIELDS, values, expected[case_id])
        if actual != target
    )
    return ids_only, missing, unexpected, duplicate, changed

def change(case_id, field, value):
    position = FIELDS.index(field) + 1
    return [tuple(value if i == position else item
                  for i, item in enumerate(row))
            if row[0] == case_id else row for row in EXPECTED]

cases = [
    ("complete", EXPECTED, (True, [], [], [], [])),
    ("happy paths only", [EXPECTED[0], EXPECTED[2]],
     (True, ["C2", "C4"], [], [], [])),
    ("wrong role", change("C3", "role", "student"),
     (True, [], [], [], ["C3:role"])),
    ("premature active", change("C3", "outcome", "active"),
     (True, [], [], [], ["C3:outcome"])),
    ("wrong screen", change("C4", "screen", "SCR-03"),
     (True, [], [], [], ["C4:screen"])),
    ("wrong scenario", change("C2", "scenario", "eligible-submit"),
     (True, [], [], [], ["C2:scenario"])),
    ("unapproved action", EXPECTED + [
        ("C5", "REQ-B", "SCR-05", "staff", "auto-approve", "active")],
     (True, [], ["C5"], [], [])),
    ("duplicate case", EXPECTED + [EXPECTED[2]],
     (True, [], [], ["C3"], [])),
    ("empty", [], (False, ["C1", "C2", "C3", "C4"], [], [], [])),
]
for label, rows, expected_result in cases:
    actual = review(rows)
    assert actual == expected_result, (label, actual)
    ids_only, missing, extra, duplicates, changed = actual
    aligned = ids_only and not (missing or extra or duplicates or changed)
    print(label, "ids-only=" + str(ids_only),
          "missing=" + str(missing), "extra=" + str(extra),
          "duplicate=" + str(duplicates), "changed=" + str(changed),
          "draft=" + ("aligned" if aligned else "hold"))
print("Design review only; implementation-test=not-run")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفروق بين تغطية المعرفات وتغطية الحالات</summary>
      <ul class="mt-3 grid gap-2 text-sm leading-7 list-none">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>النجاحات فقط:</strong> معرّفا المتطلبين موجودان لكن C2 وC4 مفقودتان. ليست تغطية كاملة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>المعرف مطابق، والمضمون مختلف:</strong> مسؤولية C3 للموظف، ونتيجة الموافقة انتظار التسليم، لا إعارة نشطة. يحدد الفحص الحقل المختلف: الدور أو النتيجة أو الشاشة أو السيناريو.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>تتبع عكسي:</strong> C5 للموافقة التلقائية ليس ضمن الحالات المعتمدة للعينة. وجود REQ-B معه لا يجعله معتمدًا. لا تقرر إزالته أو اعتماده تلقائيًا؛ اطلب مراجعة المصدر.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>التكرار:</strong> ظهور C3 مرتين لا يضيف حالة جديدة، وقد يخفي تعارضًا. راجع صف التكرار ولا تستعمل عدد الصفوف بديلًا عن التغطية.</li>
      </ul>
      <p class="mt-3 leading-7">المصفوفة الكاملة في هذه العينة فقط تعطي <bdi dir="ltr"><code>draft=aligned</code></bdi>. هذا يعني أن المسودة مطابقة لصفوف التوقع المدرجة، وليس أن المتطلبات كلها اكتملت أو الواجهة تعمل أو أن الخادم يطبق الصلاحيات.</p>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> اكتب من PRD وUser Flow قائمة حالات مستقلة بمعرّفاتها، وأضف في <bdi dir="ltr"><code>docs/SCREEN_INVENTORY.md</code></bdi> معرّف الحالة والشاشة والدور والسلوك والنتيجة المتوقعة لكل صف. راجع الفراغ والتكرار والمراجع غير المعتمدة. سجّل ناتج فحص التصميم منفصلًا عن اختبار التنفيذ والقبول الفعلي؛ إذا لم يُنفّذ الفحص اكتب ذلك.</p>
    <a href="#screen-inventory-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">راجع مختبر البيانات المطلوبة حسب فرع الإرجاع</a>
    <!-- reader-example-return:screen-case-trace-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="screen-address-state-proof">
    <h4 id="screen-address-state-proof" class="text-lg font-black">مختبر: ستة عناوين، هل معناها ست شاشات؟</h4>
    <p class="mt-2 leading-7">عند جرد الشاشات، لا تخلط عنوانًا محددًا في المتصفح مع معرّف الشاشة أو حالة عرضها. هاي عينة مستقلة بقرار تدريبي واضح: شاشتان للكتالوج والتفاصيل، وحوار داخل التفاصيل يبقى في نفس العنوان. في مشروع آخر ممكن يكون الحوار صفحة مستقلة بقرار موثق؛ لا تفرض نمط العينة على BorrowHub أو مشروعك.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الكتالوج · <bdi dir="ltr">CATALOG</bdi></strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr">/catalog</bdi> قالب الطريق. التحميل والنتائج والفراغ والخطأ أربع حالات مطلوبة، وقد تتغير مع البحث بلا شاشة جديدة.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>التفاصيل · <bdi dir="ltr">DETAIL</bdi></strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr">/catalog/[id]</bdi> قالب واحد. كل معرّف تدريبي يطلب سجلًا مختلفًا، والحوار وحالة عدم العثور مذكوران كحالتي عرض في نفس الجرد.</p></div>
    </div>
    <p class="mt-2 leading-7">توقّع النتائج قبل التشغيل: إذا حذفنا صف الخطأ أو صف الحوار، هل يتغير عدد العناوين أو الشاشات؟ انسخ الكود إلى <bdi dir="ltr"><code>screen_inventory_states_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python screen_inventory_states_lab.py</code></bdi> (Python 3.11+، دون <code dir="ltr">-O</code>). الصفوف تمثّل ملاحظات موثّقة افتراضية، لا نتائج تصفح. مطابقة الطريق في Python محدودة بقالب العينة ومعرّفات <bdi dir="ltr">DEMO-</bdi>، وليست Next.js router أو تحقق صلاحيات أو وجود سجل.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · screen_inventory_states_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عناوين الشاشات وحالاتها">نسخ الكود</button></div>
      <pre class="code-content"><code># A small, approved *synthetic* inventory, not a real router.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import re
from urllib.parse import urlsplit

EXPECTED = {
    "CATALOG": {"loading", "ready", "empty", "error"},
    "DETAIL": {"ready", "dialog-open", "not-found"},
}


def screen_for(url):
    parts = urlsplit(url)
    if parts.scheme or parts.netloc:
        return None
    path = parts.path
    if path == "/catalog":
        return "CATALOG"
    if re.fullmatch(r"/catalog/DEMO-[0-9]+", path):
        return "DETAIL"
    return None


def review(rows):
    seen, covered, unknown = set(), set(), []
    for case, url, state in rows:
        screen = screen_for(url)
        if screen is None:
            unknown.append(case + ":route")
            continue
        seen.add(screen)
        if state not in EXPECTED[screen]:
            unknown.append(case + ":state")
            continue
        covered.add((screen, state))
    required = {(screen, state) for screen, states in EXPECTED.items()
                for state in states}
    missing = sorted(screen + ":" + state
                     for screen, state in required - covered)
    return len({url for case, url, state in rows}), len(seen), missing, unknown


ROWS = [
    ("C1", "/catalog", "loading"),
    ("C2", "/catalog?q=item", "ready"),
    ("C3", "/catalog?q=none", "empty"),
    ("C4", "/catalog", "error"),
    ("D1", "/catalog/DEMO-01", "ready"),
    ("D2", "/catalog/DEMO-02", "ready"),
    ("D3", "/catalog/DEMO-01", "dialog-open"),
    ("D4", "/catalog/DEMO-99", "not-found"),
]

cases = [
    ("complete", ROWS, (6, 2, [], [])),
    ("missing-error", [r for r in ROWS if r[0] != "C4"],
     (6, 2, ["CATALOG:error"], [])),
    ("missing-dialog", [r for r in ROWS if r[0] != "D3"],
     (6, 2, ["DETAIL:dialog-open"], [])),
    ("one-detail-instance", [r for r in ROWS if r[0] != "D2"],
     (5, 2, [], [])),
    ("extra-route", ROWS + [("X1", "/catalog/DEMO-01/history", "ready")],
     (7, 2, [], ["X1:route"])),
    ("extra-state", ROWS + [("X2", "/catalog/DEMO-01", "payment")],
     (6, 2, [], ["X2:state"])),
]
for name, rows, expected in cases:
    actual = review(rows)
    assert actual == expected, (name, actual)
    urls, screens, missing, unknown = actual
    print(name, f"urls={urls}", f"screens={screens}", f"missing={missing}",
          f"unknown={unknown}", "implementation-test=not-run")

# Independent fixture: a recognized route/state is not the record identity.
# observed=True and shown_id=None mean the record was checked and absent.
def review_detail(url, state, observed, shown_id):
    if screen_for(url) != "DETAIL":
        return "wrong-template"
    if state not in EXPECTED["DETAIL"]:
        return "unknown-state"
    if type(observed) is not bool:
        return "invalid-observation"
    if not observed:
        return "record-unconfirmed"
    if state == "not-found":
        return "absent-as-expected" if shown_id is None else "unexpected-record"
    if shown_id is None:
        return "required-record-missing"
    requested_id = urlsplit(url).path.rsplit("/", 1)[-1]
    return "identity-matched" if shown_id == requested_id else "identity-mismatch"

details = [
    ("ready-correct", "/catalog/DEMO-01?q=item", "ready", True, "DEMO-01", "identity-matched"),
    ("ready-old-record", "/catalog/DEMO-02", "ready", True, "DEMO-01", "identity-mismatch"),
    ("ready-not-read", "/catalog/DEMO-02", "ready", False, None, "record-unconfirmed"),
    ("ready-empty", "/catalog/DEMO-02", "ready", True, None, "required-record-missing"),
    ("dialog-old-record", "/catalog/DEMO-02", "dialog-open", True, "DEMO-01", "identity-mismatch"),
    ("not-found-absent", "/catalog/DEMO-99", "not-found", True, None, "absent-as-expected"),
    ("not-found-old-record", "/catalog/DEMO-99", "not-found", True, "DEMO-01", "unexpected-record"),
    ("not-found-not-read", "/catalog/DEMO-99", "not-found", False, None, "record-unconfirmed"),
    ("state-not-approved", "/catalog/DEMO-01", "payment", True, "DEMO-01", "unknown-state"),
    ("text-observation", "/catalog/DEMO-01", "ready", "false", "DEMO-01", "invalid-observation"),
    ("wrong-template", "/catalog", "ready", True, "DEMO-01", "wrong-template"),
]
for label, url, state, observed, shown_id, expected in details:
    result = review_detail(url, state, observed, shown_id)
    assert result == expected, (label, result)
    print(label, result, "implementation-test=not-run")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن عدد العناوين والشاشات والحالات الناقصة</summary>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><bdi dir="ltr">complete</bdi>: ستة عناوين محددة وشاشتان؛ سبعة أزواج شاشة/حالة بالتوقع التدريبي، وثمانية صفوف لأن هناك مثيلين للتفاصيل.</li>
        <li><bdi dir="ltr">missing-error</bdi> و<bdi dir="ltr">missing-dialog</bdi>: يحافظ كل منهما على العددين نفسيهما، لكن التغطية ناقصة. حذف مثيل ثانٍ لنفس الحالة يقلل عدد العناوين دون إسقاط زوج شاشة/حالة في هذه العينة.</li>
        <li><bdi dir="ltr">extra-route</bdi>: أضيف عنوان سجل/تاريخ، ولا يوجد قرار صفحة تاريخ في الجرد. <bdi dir="ltr">extra-state</bdi>: حالة دفع غير معتمدة داخل عنوان معروف. سجّل السؤالين، ولا تحول أيًا منهما إلى شاشة جديدة أو شرط مشروع تلقائيًا.</li>
      </ul>
      <p class="mt-2 leading-7">غيّر مؤقتًا مطابقة <bdi dir="ltr"><code>parts.path</code></bdi> إلى العنوان الكامل <bdi dir="ltr"><code>url</code></bdi>؛ يفشل فحص التصفية. وجرّب توسيع مطابقة التفاصيل لتقبل كل ما يبدأ بـ <bdi dir="ltr">/catalog/</bdi>؛ سيختفي تنبيه طريق التاريخ غير المعتمد ويُكشف الخلل. أعد الشفرة الأصلية بعد كل تجربة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>تجربة مستقلة: نفس الشاشة ونفس الحالة، لكن هل السجل الصحيح ظاهر؟</strong> عنوان <bdi dir="ltr">/catalog/DEMO-02</bdi> يتبع قالب DETAIL وحالة ready معتمدة في العينة. لو بقي محتوى DEMO-01 من تنقل سابق، تغطية زوج الشاشة/الحالة لا تكشف الخطأ. المراجعة الإضافية تقارن معرّف الطريق بمعرّف السجل المعروض، وتكشف التعارض أيضًا عند فتح الحوار لنفس العنوان. إذا لم تُقرأ هوية السجل فالنتيجة مجهولة، وليست غيابًا مؤكدًا.</p>
    <p class="mt-2 leading-7">في حالة not-found المفترضة، يجب ألا يظهر سجل التفاصيل المرتبط بالطلب السابق؛ نفصل <bdi dir="ltr">observed=True</bdi> مع <bdi dir="ltr">None</bdi> (تأكدنا من غياب السجل) عن عدم الملاحظة. لا تثبت هذه الصفوف الافتراضية أن السجل غير موجود في الخادم، أو أن الواجهة أخفت كل البيانات القديمة أو طبقت الصلاحيات. جرّب حذف مقارنة المعرّف أو فحص الملاحظة؛ يفشل اختبار بحالة مستقلة. اختبر التنقل بين معرّفين اصطناعيين في تطبيقك الحقيقي وسجّل النتيجة لكل منهما.</p>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/SCREEN_INVENTORY.md</code></bdi> وثّق معرّف الشاشة وقالب الطريق، وحالة العرض والحدث والدور المطلوب، ومثال عنوان محدد ببيانات تدريب. افصل الحالات المتوقعة عن التي فُحصت فعلًا؛ هذه المطابقة لا تثبت أن الواجهة تعرض الحالة أو أن الخادم يمنع الوصول أو أن المعرف موجود. كل سطر يصرّح <bdi dir="ltr">implementation-test=not-run</bdi>.</p>
    <p class="mt-2"><a href="#screen-case-trace-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع فحص حالات المتطلبات</a> · <a href="#screen-inventory-template" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">افتح قالب جرد الشاشات</a></p>
    <!-- reader-example-return:screen-address-state-proof -->
  </section>

  <!-- 5. Target docs/SCREEN_INVENTORY.md Structure -->
  <div class="content-block mt-8">
    <h3 id="screen-inventory-template" class="scroll-mt-28 text-xl font-black text-[var(--text-main)] mb-3">5. هيكل وثيقة docs/SCREEN_INVENTORY.md المعتمدة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      المخرج المعتمد من هذا الموضوع هو ملف <code>docs/SCREEN_INVENTORY.md</code>، والذي يمثل حجر الأساس لإنشاء برومبتات الشاشات في Google Stitch بالمرحلة التالية:
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">MARKDOWN — نموذج هيكل docs/SCREEN_INVENTORY.md</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ النموذج';},2000);})" aria-label="نسخ نموذج Screen Inventory">نسخ النموذج</button>
      </div>
      <pre class="code-content"><code># وثيقة جرد الشاشات (Screen Inventory)

## 1. ملخص نطاق الشاشات وقواعد الحصر
- حصر شاشات MVP المؤكدة (Core & Supporting)
- التعهد بعدم اختراع شاشات زائدة أو استباق ميزات مستقبلية

## 2. جدول جرد الشاشات المعتمد (Screen Inventory Table)
| المعرف | اسم الشاشة | المسار (Route) | الدور المسموح | الأولوية | المكونات الرئيسية |
|:------:|:-----------|:---------------|:--------------|:--------:|:------------------|
| SCR-01 | الرئيسية والتعريف | ${screenRoute['SCR-01']} | الجميع | Supporting | Hero, Featured Grid |
| SCR-02 | كتالوج المعدات والبحث | ${screenRoute['SCR-02']} | الجميع | Core | Search, Filter Pills, Grid |
| SCR-03 | تفاصيل المعدة والطلب | ${screenRoute['SCR-03']} | الطالب | Core | Specs, Booking Form, Stock |
| SCR-04 | لوحة تحكم إعارات الطالب | ${screenRoute['SCR-04']} | الطالب | Supporting | Active Loans, Due Timers |
| SCR-05 | لوحة مراجعة وتسليم المشرف | ${screenRoute['SCR-05']} | المشرف | Core | Requests Queue, Handover |
| SCR-06 | فحص الاسترجاع وتوثيق الأضرار | ${screenRoute['SCR-06']} | المشرف | Supporting | Inspection Checklist, Damage |

## 3. المواصفة الفنية لكل شاشة
(توثيق الهدف والبيانات والإجراءات والتحقق والحالات ذات الصلة؛ راجع الاستجابة وإمكانية الوصول عبر الحالات)

## 4. مصفوفة تتبع التغطية مع PRD (Traceability Matrix)
- ربط كل قاعدة عمل بالشاشة المعنية وضمان التغطية الكاملة

## 5. أسئلة التصميم المفتوحة قبل التنفيذ
| الشاشة | شو ظهر في التصميم؟ | مرجع اللقطة وبند المتطلبات | السؤال وصاحب القرار | القرار وحالته |
| --- | --- | --- | --- | --- |
| [SCR-…] | [الملاحظة، دون تخمين السلوك] | [المصدران أو الشيء الناقص] | [السؤال، مين بيحسمه؟] | [غير محسوم حتى يُعتمد] |

لا تضف مسارًا أو إجراءً من صفّ غير محسوم. إذا اعتُمد القرار، حدّث صف الشاشة وخطة عملها.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * ASSEMBLED WAVE 2 ENTRIES FOR TICKET 07
 * ========================================================================= */
export const t07Entries: TopicItem[] = [
  {
    id: 'ui-ux-roles-navigation',
    number: '18',
    slug: 'ui-ux-roles-navigation',
    title: 'تصميم تجربة وواجهة المستخدم (UI/UX): الأدوار وهيكلية التنقل',
    subtitle: 'تحويل متطلبات المنتج إلى هندسة معلومات، توزيع الأدوار، وهياكل تنقل واضحة قبل التصميم المرئي',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'تجربة المستخدم وهندسة المعلومات',
    summary: 'تفكيك متطلبات المنتج المعتمدة إلى معمارية معلومات واضحة، تحديد مصفوفة صلاحيات الأدوار على الواجهة، بناء نماذج التنقل المتجاوبة مع خصوصية اللغة العربية (RTL)، وإجراء مقابلة UI/UX Grill Me التفاعلية (PROMPT 14) لتوثيق ملف docs/UI_UX_REQUIREMENTS.md.',
    tags: ['UI/UX', 'Information Architecture', 'Roles Matrix', 'Navigation', 'RTL', 'Grill Me', 'UI Requirements'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 4,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic18UiUxHtml),
    htmlContent: topic18UiUxHtml,

    goal: 'تمكين الطالب من تفكيك متطلبات مشروعه إلى هيكلية معلومات منضبطة (Information Architecture)، وتحديد صلاحيات وأدوار المستخدمين على الواجهة، وبناء نموذج تنقل متكامل (Navigation Model)، وصياغة وثيقة docs/UI_UX_REQUIREMENTS.md باستخدام مقابلة UI/UX Grill Me التفاعلية دون اختراع أي ميزات خارج النطاق.',
    prerequisites: [
      'وثيقة متطلبات المنتج المعتمدة docs/PRD.md',
      'مخططات تدفق المستخدم docs/user-flow.md ومخططات التحليل الأولية',
      'سجل القرارات المعتمدة docs/DECISIONS_LOG.md وقاموس مصطلحات المشروع'
    ],
    steps: [
      '1. راجع وثيقة docs/PRD.md واستخرج كافة الأدوار المعتمدة (مثل: الطالب ومسؤول المعمل في BorrowHub) والصلاحيات الممنوحة لكل دور على الواجهة.',
      '2. أنشئ نموذج تنقل مرشحاً يربط كل وجهة بمهمة ودور ومتطلب مصدر، وسجل العناصر العامة أو الخاصة بكل دور كأسئلة مفتوحة عند غياب قرار.',
      '3. ابنِ هيكلية المعلومات (Information Architecture): صنف المحتوى إلى صفحات رئيسية وفرعية وشاشات منبثقة (Modals/Drawers) بحسب الأولوية البصرية.',
      '4. راعِ خصوصية اللغة العربية والتوجيه من اليمين لليسار (RTL): ترتيب العناصر من اليمين، اتجاه أيقونات التراجع، ومحاذاة النصوص ونقاط الجذب البصري.',
      '5. شغّل جلسة استكشاف الواجهة باستخدام برومبت UI/UX Grill Me المعتمد (PROMPT 14) للإجابة عن أسئلة تجربة المستخدم سؤالاً بسؤال.',
      '6. احفظ نموذج الأدوار والتنقل ومصادرهما والأسئلة المفتوحة في docs/UI_UX_REQUIREMENTS.md؛ اترك الاقتراحات مرشحة حتى يراجعها صاحب القرار.'
    ],
    promptRefs: ['prompt-14-ui-ux-grill-me'],
    outputs: [
      'docs/UI_UX_REQUIREMENTS.md مع نموذج التنقل المرتبط بالمهام والأدوار والمصادر',
      'مصفوفة صلاحيات الأدوار على الواجهة (Role-Based UI Matrix)'
    ],
    checklist: [
      'تحديد أدوار المستخدمين بوضوح وعزل ما يراه كل دور عن الآخر.',
      'تحديد نمط التنقل الرئيسي (Header/Sidebar/Bottom Nav) لكل جهاز.',
      'مراعاة اتجاه RTL في توزيع العناصر وحركات التصفح وأيقونات التراجع.',
      'تنفيذ مقابلة UI/UX Grill Me للإجابة عن الأسئلة المفتوحة دون استعجال.',
      'توثيق متطلبات الواجهة كاملة في docs/UI_UX_REQUIREMENTS.md.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 18,
  },
  {
    id: 'ux-blueprint',
    number: '19',
    slug: 'ux-blueprint',
    title: 'مخطط تجربة المستخدم (UX Blueprint): الرحلات وحالات الواجهة الشاملة',
    subtitle: 'تخطيط رحلات المستخدم المكتملة، خريطة الموقع (Sitemap)، وهندسة حالات التحميل والفراغ والخطأ والنجاح والتجاوب والوصول',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'مخطط التجربة وهندسة الحالات',
    summary: 'بناء مخطط تجربة مستخدم يضم خريطة الموقع ورحلات MVP، ويوثق حالات التحميل والفراغ والخطأ والنجاح ذات الصلة، مع مراجعة الاستجابة وإمكانية الوصول كفحوص عابرة للحالات في docs/UX_BLUEPRINT.md.',
    tags: ['UX Blueprint', 'Sitemap', 'User Journeys', 'Empty State', 'Loading State', 'Error Handling', 'Responsive', 'Accessibility'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 7,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic19UxBlueprintHtml),
    htmlContent: topic19UxBlueprintHtml,

    goal: 'تمكين الطالب من رسم مخطط تجربة المستخدم وخريطة الموقع ومسارات MVP، وتوثيق حالات الواجهة ذات الصلة ومراجعة الاستجابة وإمكانية الوصول كفحوص عابرة للحالات، وحفظ ذلك في docs/UX_BLUEPRINT.md.',
    prerequisites: [
      'وثيقة متطلبات الواجهة المعتمدة docs/UI_UX_REQUIREMENTS.md',
      'وثيقة متطلبات المنتج docs/PRD.md ومسارات التدفق docs/user-flow.md'
    ],
    steps: [
      '1. استخرج هيكل صفحات المنتج وأنشئ خريطة الموقع (Sitemap) التي توضح تسلسل المسارات والشاشات لجميع الأدوار.',
      '2. ارسم رحلات المستخدم المكتملة لنطاق MVP باستخدام مخطط Mermaid يوضح الانتقال بين الصفحات والإجراءات.',
      '3. فصّل حالات التحميل (Loading States): اختر الأنماط المناسبة (Skeleton Screens للبطاقات، Spinners للأزرار، التحديث المتفائل Optimistic UI).',
      '4. صمم حالات الفراغ (Empty States): حدد النصوص التوجيهية وأزرار الدعوة للإجراء (Actionable CTA) عند عدم وجود بيانات أو نتائج بحث.',
      '5. حدد حالات الخطأ والتعافي (Error & Recovery): أخطاء التحقق الميداني (Field Validation)، رسائل التنبيه العائمة (Toasts)، وأخطاء الاتصال والانقطاع.',
      '6. وثّق حالات النجاح (Success States): إشعارات التأكيد، التحديث الفوري، وتوجيه المستخدم للخطوة التالية بوضوح.',
      '7. راجع الاستجابة وإمكانية الوصول (Responsive & Accessibility): اختر أحجام الأهداف وفق المنصة والمعيار المستهدف، وقس التباين وفق معيار WCAG المناسب؛ 4.5:1 للنص العادي و3:1 للنص الكبير.',
      '8. استخدم برومبت UX Blueprint المعتمد (PROMPT 15) لإنشاء وثيقة docs/UX_BLUEPRINT.md المتكاملة.'
    ],
    promptRefs: ['prompt-15-ux-blueprint-screen-inventory'],
    outputs: [
      'docs/UX_BLUEPRINT.md',
      'مخطط Sitemap وهيكل الرحلات بصيغة Mermaid',
      'مصفوفة حالات الواجهة وفحوص الاستجابة وإمكانية الوصول العابرة'
    ],
    checklist: [
      'اكتمال خريطة الموقع (Sitemap) لجميع مسارات النسخة الأولى (MVP).',
      'توثيق حالات الواجهة ذات الصلة لكل شاشة، ثم مراجعة الاستجابة وإمكانية الوصول عبر هذه الحالات.',
      'تحديد نمط الهياكل العظمية (Skeleton Screens) لمنع القفزات البصرية (CLS).',
      'كتابة نصوص رسائل الفراغ والخطأ بلغة عربية واضحة تقترح حلاً أو إجراءً بديلاً.',
      'مراجعة معايير الوصول الرقمي (WCAG AA): التباين، التركيز، وتسميات ARIA.',
      'توليد وتوثيق ملف docs/UX_BLUEPRINT.md كاملاً.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 19,
  },
  {
    id: 'screen-inventory',
    number: '20',
    slug: 'screen-inventory',
    title: 'جرد الشاشات (Screen Inventory): حصر الشاشات وربط الأهداف والبيانات والحالات',
    subtitle: 'توثيق كل شاشة بهدفها، أدوارها، مكوناتها، بياناتها، إجراءاتها، وحالاتها دون اختراع شاشات زائدة',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'جرد الشاشات وهندسة النطاق',
    summary: 'إعداد جرد شاشات منضبط (Screen Inventory) يحصر شاشات MVP فقط ويربط كل شاشة بهدفها، أدوارها المصرحة، مسارها في Next.js، مكوناتها، بياناتها، إجراءاتها، وحالاتها التفصيلية، مع مصفوفة تدقيق التغطية الهندسية (Traceability Matrix) لضمان عدم اختراع شاشات زائدة وحفظ المخرج في docs/SCREEN_INVENTORY.md.',
    tags: ['Screen Inventory', 'MVP Scope', 'No Invented Screens', 'Components', 'Data Requirements', 'Traceability Matrix', 'BorrowHub'],
    contentTypes: ['prompt', 'code', 'checklist'],
    diagramCount: 0,
    promptCount: 1,
    codeSnippetCount: 4,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic20ScreenInventoryHtml),
    htmlContent: topic20ScreenInventoryHtml,

    goal: 'تمكين الطالب من إعداد جرد شاشات كامل ومنضبط (Screen Inventory) يربط كل شاشة بهدفها المباشر، الأدوار المصرح لها، المسار، المكونات، مصادر البيانات، الإجراءات، وقواعد التحقق، مع الالتزام الصارم بقاعدة عدم اختراع أي شاشات خارج نطاق الـ MVP وتوثيقه في docs/SCREEN_INVENTORY.md.',
    prerequisites: [
      'وثيقة متطلبات الواجهة docs/UI_UX_REQUIREMENTS.md',
      'مخطط تجربة المستخدم وخريطة الموقع docs/UX_BLUEPRINT.md',
      'وثيقة متطلبات المنتج docs/PRD.md وقواعد العمل'
    ],
    steps: [
      '1. احصر قائمة الشاشات الإلزامية لنطاق MVP فقط مستنداً إلى PRD وخريطة الموقع، وامتنع تماماً عن إضافة شاشات افتراضية غير مطلوبة.',
      '2. صنف الشاشات بحسب الأولوية: شاشات جوهرية (Core) لا يعمل المنتج بدونها، وشاشات مساندة (Supporting)، واعزل شاشات المستقبل (Future) خارج الجرد.',
      '3. امنح كل شاشة معرفاً ثابتاً وفريداً (مثل SCR-01 إلى SCR-06) واسماً واضحاً بالعربية والإنجليزية.',
      '4. لكل شاشة في الجرد، وثّق: الهدف، الأدوار المخولة، المسار في Next.js، المكونات الأساسية، البيانات المطلوبة، والإجراءات المتاحة.',
      '5. اربط كل شاشة بحالاتها الخاصة المشتقة من UX Blueprint: رسائل الفراغ المحددة، قواعد التحقق، ومعايير التجاوب الخاصة بها.',
      '6. راجع التغطية الكاملة (Coverage Audit) بين متطلبات PRD وجرد الشاشات للتأكد من عدم سقوط أي قاعدة عمل أو مسار تدفق.',
      '7. احفظ الجرد الكامل في docs/SCREEN_INVENTORY.md ليكون الأساس المعتمد لبناء برومبتات الشاشات في Google Stitch.'
    ],
    promptRefs: ['prompt-15-ux-blueprint-screen-inventory'],
    outputs: [
      'docs/SCREEN_INVENTORY.md',
      'جدول جرد الشاشات المعتمد (Screen Inventory Table)',
      'مصفوفة تدقيق التغطية (Requirements-to-Screens Traceability Matrix)'
    ],
    checklist: [
      'حصر جميع شاشات الـ MVP دون أي زيادة أو اختراع شاشات وهمية.',
      'ربط كل شاشة بهدفها وأدوارها ومسارها ومكوناتها وبياناتها وإجراءاتها.',
      'تحديد شاشات Core وSupporting بوضوح وعزل الشاشات المستقبلية.',
      'توثيق حالات الشاشة الميدانية (فراغ، خطأ، نجاح) لكل شاشة بشكل مخصص.',
      'التأكد من التغطية الكاملة لقواعد العمل (مثل قواعد BorrowHub 3 و7 و8).',
      'إنشاء واعتماد ملف docs/SCREEN_INVENTORY.md في المستودع.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 20,
  },
];
