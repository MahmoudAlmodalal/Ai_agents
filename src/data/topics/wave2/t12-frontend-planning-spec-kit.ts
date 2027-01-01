import { BORROWHUB_SCREEN_ROUTES as screenRoute } from '@/src/data/borrowHubScreenRoutes';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 34: FRONTEND PLANNING (تخطيط واجهة المستخدم وهندسة الفرونت إند)
 * Sequence Position: 34
 * ========================================================================= */
export const topic34FrontendPlanningHtml = `
<section id="topic-34-frontend-planning" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 34 · تخطيط الفرونت إند</span>
    <span class="step-pill">المسارات والمكونات وعقود البيانات والمهام الذرية</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">تخطيط واجهة المستخدم وهندسة الفرونت إند (Frontend Planning)</h2>
      <div class="step-subtitle">تفكيك الواجهة إلى مسارات ومكونات وعقود بيانات ومهام ذرية صغيرة قابلة للتحقق قبل كتابة الكود</div>
    </div>
  </div>

  <!-- 1. Architecture Before Code -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. لماذا يسبق التخطيط المعماري أي كتابة للكود البرمجي؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      أكبر فخ يقع فيه مطورو تطبيقات الذكاء الاصطناعي هو «البرمجة الاندفاعية» (Impulsive Vibe Coding): فتح محرر الكود وتوجيه أمر عام للوكيل مثل <em>«ابنِ لي صفحات التطبيق كاملة مع لوحة التحكم وتسجيل الدخول!»</em>. النتيجة الحتمية لهذا النهج هي انهيار نافذة السياق، وتشوه هيكل المشروع، وإنتاج كود متنافر وغير مترابط يعجز حتى أمهر المطورين عن صيانته.
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      في منهجيتنا الهندسية، يدخل الطالب مرحلة الفرونت إند مسلحاً بجميع المخرجات التحليلية والبصرية المعتمدة من المحطات السابقة:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>وثيقة متطلبات المنتج (docs/PRD.md):</strong> المرجع التشريعي للوظائف، وقواعد العمل، وصلاحيات الأدوار.</li>
      <li><strong>جرد الشاشات (docs/SCREEN_INVENTORY.md):</strong> القائمة الحصرية لكافة الشاشات وحالاتها المستهدفة في النسخة التجريبية الأولى (MVP).</li>
      <li><strong>نظام التصميم (DESIGN.md ومراجع Stitch):</strong> المرجع البصري المعتمد لتوكنز الألوان والخطوط ومقاسات التباعد.</li>
      <li><strong>مخطط الكيانات (docs/ERD.md):</strong> الهيكل المفاهيمي للبيانات الذي ستشتق منه عقود الواجهة.</li>
    </ul>

    <div class="callout warning my-6">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>حدود النطاق الصارمة: الواجهة الأمامية فقط (Frontend-Only Boundary)</span>
      </div>
      <p class="leading-7">
        تخطيط هذه المرحلة ينصب <strong>حصرياً على الواجهة الأمامية (Frontend Only)</strong>. يُحظر تماماً كتابة كود الخادم (Backend)، أو إنشاء قواعد البيانات والـ Migrations، أو ادعاء وجود تكامل حي أو مصادقة حقيقية (Authentication) في هذه المرحلة. يتم التعامل مع كافة البيانات عبر <strong>بيانات تمثيلية صريحة (Mock Data) وعقود مكتوبة الأنواع (Typed Contracts)</strong> حتى يحين موعد بناء الخادم والربط في المحطات اللاحقة.
      </p>
    </div>
  </div>

  <!-- 2. Routes Map (Next.js App Router) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. شجرة المسارات وهيكلية Next.js App Router</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في خريطة الواجهة، افصل عنوان الشاشة عن مكان ملفها. المجلد العادي قد يضيف جزءًا إلى الرابط، لكن الصفحة تحتاج <code>page.tsx</code>، ومجموعات الأقواس مثل <code dir="ltr">(dashboard)</code> لا تظهر في الرابط. <a href="/learn/nextjs-app-router#next-route-group-url">راجع مثال رابط الطلبات وتعارض مجموعتين</a> قبل كتابة خريطة المسارات.
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الملف المعياري</th>
            <th>الوظيفة الهندسية</th>
            <th>الاستخدام في مشروع الطالب</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>page.tsx</code></td>
            <td>الواجهة الفريدة للمسار</td>
            <td>عرض محتوى الشاشة المحددة من جرد الشاشات</td>
          </tr>
          <tr>
            <td><code>layout.tsx</code></td>
            <td>الغلاف المشترك المحفوظ</td>
            <td>شريط التنقل (Navbar) والقائمة الجانبية (Sidebar) المشتركة</td>
          </tr>
          <tr>
            <td><code>loading.tsx</code></td>
            <td>واجهة التحميل الفورية (Suspense Boundary)</td>
            <td>عرض شاشات الهيكل العظمي (Skeleton Screens) أثناء جلب البيانات</td>
          </tr>
          <tr>
            <td><code>error.tsx</code></td>
            <td>معالجة الأخطاء المعزولة (Error Boundary)</td>
            <td>التقاط الأخطاء وعرض زر إعادة المحاولة دون إسقاط كامل التطبيق</td>
          </tr>
          <tr>
            <td><code>not-found.tsx</code></td>
            <td>واجهة الصفحة غير الموجودة (404)</td>
            <td>توجيه المستخدم بشكل ودود عند طلب مورد أو slug غير موجود</td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="table-container my-4">
      <h4 class="font-bold text-[var(--text-main)] mb-2">خريطة مسارات مشروع BorrowHub (docs/ROUTES_MAP.md)</h4>
      <p class="mb-2 text-sm">خريطة تعليمية من <a href="/learn/screen-inventory">جرد الشاشات</a> نفسه. أرقام الشاشات ثابتة بين الوثيقتين؛ دور العرض التمثيلي لا يثبت صلاحيات خادم حقيقية.</p>
      <table class="data-table">
        <thead>
          <tr>
            <th>المسار (Route)</th>
            <th>نوع الوصول</th>
            <th>الوظيفة والهدف</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><bdi dir="ltr">SCR-01</bdi><br /><code dir="ltr">${screenRoute['SCR-01']}</code></td>
            <td>عام (Public)</td>
            <td>الصفحة الرئيسية واستكشاف أقسام المعدات الأكثر طلباً</td>
          </tr>
          <tr>
            <td><bdi dir="ltr">SCR-02</bdi><br /><code dir="ltr">${screenRoute['SCR-02']}</code></td>
            <td>عام (Public)</td>
            <td>كتالوج المعدات الشامل مع البحث والتصفية حسب الأقسام وحالة التوفر</td>
          </tr>
          <tr>
            <td><bdi dir="ltr">SCR-03</bdi><br /><code dir="ltr">${screenRoute['SCR-03']}</code></td>
            <td>الطالب المعتمد لتقديم الطلب</td>
            <td>تفاصيل المعدة الكاملة والمواصفات الفنية وزر تقديم طلب الاستعارة</td>
          </tr>
          <tr>
            <td><bdi dir="ltr">SCR-04</bdi><br /><code dir="ltr">${screenRoute['SCR-04']}</code></td>
            <td>محمي شكلياً (Student Role)</td>
            <td>متابعة طلبات الاستعارة الحالية والسابقة وسجل الحالات للطالب</td>
          </tr>
          <tr>
            <td><bdi dir="ltr">SCR-05</bdi><br /><code dir="ltr">${screenRoute['SCR-05']}</code></td>
            <td>محمي شكلياً (Staff Role)</td>
            <td>مراجعة الطلبات وقبولها أو رفضها وتأكيد التسليم الفعلي</td>
          </tr>
          <tr>
            <td><bdi dir="ltr">SCR-06</bdi><br /><code dir="ltr">${screenRoute['SCR-06']}</code></td>
            <td>محمي شكلياً (Staff Role)</td>
            <td>فحص المعدة بعد الإرجاع وتوثيق التلف إن وجد</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. Component Architecture -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. هرمية المكونات وفصل المسؤوليات (Component Architecture)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تنظم المكونات في ثلاث طبقات معمارية واضحة المعالم، مع الحفاظ على قاعدة ذهبية: <strong>المكونات خادمة (Server Components) افتراضياً، وتتحول إلى عميلة (Client Components) فقط عند الحاجة للتفاعل المباشر</strong>:
    </p>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 my-4">
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
        <h4 class="font-bold text-[var(--text-main)] mb-2">1. المكونات القاعدية (UI Primitives)</h4>
        <p class="text-xs text-[var(--text-muted)] leading-6">
          مكونات ذرية مستقلة تماماً عن مجال المشروع توضع في <code>src/components/ui/</code>، مثل <code>Button</code>، و<code>Badge</code>، و<code>Card</code>، و<code>Modal</code>، و<code>Input</code>، تُبنى وفق توكنز <code>DESIGN.md</code>.
        </p>
      </div>
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
        <h4 class="font-bold text-[var(--text-main)] mb-2">2. مكونات الهيكل (Layout Components)</h4>
        <p class="text-xs text-[var(--text-muted)] leading-6">
          المكونات الهيكلية المشتركة في <code>src/components/layout/</code>، مثل <code>Navbar</code>، و<code>Sidebar</code>، و<code>Footer</code>، و<code>RoleSwitcher</code> للتبديل السريع بين أدوار المستخدمين التمثيلية.
        </p>
      </div>
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
        <h4 class="font-bold text-[var(--text-main)] mb-2">3. مكونات الميزات (Feature Modules)</h4>
        <p class="text-xs text-[var(--text-muted)] leading-6">
          مكونات متخصصة بكيانات المشروع توضع في <code>src/components/equipment/</code> و<code>src/components/loans/</code>، مثل <code>EquipmentCard</code> و<code>LoanRequestModal</code>، وترتبط مباشرة بعقود البيانات.
        </p>
      </div>
    </div>
  </div>

  <!-- 4. Frontend Data Contracts -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. عقود بيانات الفرونت إند والأنواع الصارمة (TypeScript Data Contracts)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      استخدم عقود الموضوع 30 في <code>src/types/project.ts</code> كمصدر موحد للأنواع. المثال المختصر أدناه يشرح View Model توضيحيًا خاصًا بالواجهة، وليس بديلًا لتلك العقود أو لمخطط ERD المعتمد.
    </p>

    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>تنبيه اتساق المصدر وقواعد BorrowHub التسع</span>
      </div>
      <p class="leading-7 text-xs sm:text-sm">
        قواعد العمل المعتمدة في BorrowHub محددة بدقة: <strong>عشرة أيام تقويمية</strong> كحد أقصى للمدة، <strong>طلبان نشطان</strong> كحد أقصى للطالب، <strong>وحدة واحدة</strong> لكل طلب، <strong>سبب الاستعارة إلزامي</strong>، <strong>اعتماد يدوي</strong> لحساب الطالب، <strong>تأكيد مادي للاستلام والإرجاع بواسطة مسؤول المعمل (Staff)</strong>، <strong>مهلة استلام 48 ساعة</strong> تبدأ من تاريخ بداية الطلب خاضعة لتعريف PRD، و<strong>انعدام الغرامات المالية أو الحظر التلقائي</strong>.
      </p>
      <p class="leading-7 text-xs sm:text-sm mt-2">
        عقود الموضوع 30 الأساسية تعتمد المعرّف <code>userId</code> وحالة <code>active</code>؛ بينما يستخدم نموذج العرض التوضيحي أدناه <code>studentId</code> وحالة <code>collected</code> كعينة لمتطلبات الواجهة المحلية، مما يتطلب مواءمتها عبر Adapter بدلاً من التعديل الصامت أو افتراض مدد متغيرة (مثل 7 أو 14 يوماً) غير معتمدة.
      </p>
    </div>

    <!-- Code Snippet: Frontend Data Contracts -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">src/types/equipment.ts (Illustrative UI View Models)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ الكود">نسخ الكود</button>
      </div>
      <pre class="code-content"><code>// Illustrative view models only; canonical domain types remain in topic 30 (src/types/project.ts).
// Note field naming difference: UI model uses studentId/collected; canonical domain uses userId/active.
// BorrowHub loan duration rule is fixed at 10 calendar days max; do not invent arbitrary 7/14 day rules.
export type EquipmentStatus = 'available' | 'reserved' | 'borrowed' | 'damaged' | 'maintenance';

export interface Category {
  id: string;
  name: string;
  slug: string;
  iconName?: string;
}

export interface EquipmentViewModel {
  id: string;
  name: string;
  serialNumber: string;
  categoryId: string;
  category?: Category;
  status: EquipmentStatus;
  description: string;
  specifications: Record&lt;string, string&gt;;
  imageUrl: string;
  location: string;
  requiresSupervisorApproval: boolean;
  maxBorrowDays: number;
}

export interface LoanRequestViewModel {
  id: string;
  equipmentId: string;
  equipment?: EquipmentViewModel;
  studentId: string;
  studentName: string;
  studentEmail: string;
  status: 'pending' | 'approved' | 'rejected' | 'collected' | 'returned' | 'overdue';
  startDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  purpose: string;
  supervisorNotes?: string;
  createdAt: string;
}</code></pre>
    </div>
  </div>

  <!-- 5. Small Verifiable Tasks Strategy -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. استراتيجية التفكيك إلى مهام ذرية صغيرة قابلة للتحقق (Small Verifiable Tasks)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      الركيزة الجوهرية لمنهجية سلاح العصر هي <strong>«المهام الذرية الصغيرة القابلة للتحقق الفوري»</strong>. لا يُكلف الوكيل ببناء صفحات كثيرة دفعة واحدة، بل يتم تقسيم خطة التنفيذ إلى مهام صغيرة ذات سلوك واحد قابل للمراجعة. ملف أو ملفان هدف مفيد لتقليل النطاق، وليس شرط قبول بحد ذاته؛ فقد تحتاج المهمة مكونًا وبيانات اختبار واختبارًا واحدًا. حدد الملفات المسموح بتعديلها صراحةً قبل التنفيذ، مع الشروط التالية:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>عنصر المهمة</th>
            <th>المقصود به</th>
            <th>مثال من مهمة بناء بطاقة المعدة (TASK-FE-03)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المعرّف (Task ID)</strong></td>
            <td>رمز فريد يحدد ترتيب المهمة</td>
            <td><code>TASK-FE-03</code></td>
          </tr>
          <tr>
            <td><strong>النطاق المحدد (Scope)</strong></td>
            <td>الملفات التي سيتم إنشاؤها أو تعديلها حصراً</td>
            <td>إنشاء <code>src/components/equipment/EquipmentCard.tsx</code> فقط</td>
          </tr>
          <tr>
            <td><strong>المدخلات المرجعية (Inputs)</strong></td>
            <td>المستندات والتصميمات التي يقرأ منها الوكيل</td>
            <td><code>DESIGN.md</code>، ومرجع Stitch لشاشة الكتالوج، و<code>src/types/equipment.ts</code></td>
          </tr>
          <tr>
            <td><strong>المخرج المتوقع (Output)</strong></td>
            <td>المكون أو الواجهة المنتجة</td>
            <td>مكون بطاقة المعدة التفاعلي يدعم كافة حالات التوفر</td>
          </tr>
          <tr>
            <td><strong>الاعتماديات السابقة (Dependencies)</strong></td>
            <td>المهام التي يجب اكتمالها قبل بدء هذه المهمة</td>
            <td><code>TASK-FE-01</code> (المكونات القاعدية) و<code>TASK-FE-02</code> (عقود البيانات)</td>
          </tr>
          <tr>
            <td><strong>معايير القبول (Acceptance Criteria)</strong></td>
            <td>شروط إغلاق المهمة وقبول العمل</td>
            <td>تطبيق شارات التوفر، دعم زر الحجز للمعدات المتاحة، ودعم التجاوب &ge; 44px لمس</td>
          </tr>
          <tr>
            <td><strong>أمر التحقق الفوري (Verification)</strong></td>
            <td>أوامر وفحوص سلوكية ترتبط بمعايير القبول</td>
            <td><code>npx tsc --noEmit && npm run build</code> ثم فحص حالات البطاقة ببيانات تمثيلية وعلى الهاتف؛ البناء وحده لا يتحقق من هذا السلوك.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="frontend-task-readiness-example">
      <h4 id="frontend-task-readiness-example" class="text-lg font-black">مثال: هل المهمة الثالثة جاهزة لمجرد أن البناء نجح؟</h4>
      <p class="mt-2 leading-7">في سيناريو تدريبي قبل التنفيذ، الطالب يريد رؤية توفر المعدة من فهرس BorrowHub. في الخطة نربط <bdi dir="ltr">SCR-02</bdi> من جرد الشاشات بمسار <code dir="ltr">/equipment</code>، ثم بمكون <code dir="ltr">EquipmentCard</code>، ثم بحقلَي <code dir="ltr">status</code> و<code dir="ltr">availableQuantity</code> في عقد البيانات. الثلاث مهام التالية تستخدم أرقام الجدول السابق، لا أرقامًا جديدة لمتطلبات المشروع.</p>
      <ol class="mt-3 space-y-2 list-none p-0">
        <li class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 leading-7"><strong><bdi dir="ltr">TASK-FE-01</bdi> · المكونات القاعدية</strong><br/>في السيناريو: تمت مراجعة Button وBadge واعتمادهما.</li>
        <li class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 leading-7"><strong><bdi dir="ltr">TASK-FE-02</bdi> · عقد البيانات</strong><br/>تم وضع علامة مكتمل لأن البناء نجح، لكن مسودة العقد لا تتضمن <code dir="ltr">status</code>، ولم تُقارن بحالات التوفر في المرجع المعتمد.</li>
        <li class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 leading-7"><strong><bdi dir="ltr">TASK-FE-03</bdi> · بطاقة المعدة</strong><br/>تنتظر اعتماد المهمتين السابقتين. اقترح الوكيل البدء بها وعرض كل معدة على أنها متاحة ما دام الحقل ناقصًا.</li>
      </ol>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القرار وخطة الاختبار</summary>
        <p class="leading-7"><strong>المهمة 03 غير جاهزة.</strong> أعد فتح 02 لمواءمة العقد مع <a href="/learn/typescript-types" class="underline">الموضوع 30</a> ومرجع الشاشة. لا تخترع قيمة توفر لمجرد أن البناء يقبل الكود. بعد مراجعة العقد واعتماده، أنجز البطاقة كخطوة واحدة بسلوك قابل للفحص.</p>
        <ul class="mt-2 list-disc ps-6 space-y-2 leading-7">
          <li>معطى تمثيلي لوحدة واحدة <bdi dir="ltr">BH-01 / available</bdi> والكمية المتاحة 1: المتوقع شارة «متاحة» وإجراء فتح التفاصيل.</li>
          <li>معطى تمثيلي لوحدة واحدة <bdi dir="ltr">BH-02 / borrowed</bdi> والكمية المتاحة 0: المتوقع شارة «مستعارة»، وعدم إظهار إجراء يوحي بأنها قابلة للاستعارة الآن. لا تخلط عرض التفاصيل بصلاحية تقديم طلب.</li>
          <li>افحص القيمتين في الواجهة نفسها، ثم افحص التنقل باللوحة وعرض 320px وحجم هدف اللمس. اكتب النتيجة المشاهدة منفصلة عن المتوقع.</li>
          <li>في هذا السيناريو لم تُنفّذ اختبارات البطاقة: سجلها «لم يُشغّل». هذه خطة قبول للواجهة التمثيلية، وليست إثبات حجز أو صلاحيات أو قاعدة بيانات حقيقية.</li>
        </ul>
      </details>
      <p class="mt-3 text-sm leading-7">على مشروعك: اختر شاشة واحدة، واذكر مصدرها ومسارها ومكونها وحقل البيانات المطلوب وأرقام الاعتماديات. إذا اكتشفت أن مدخلًا ناقص، سجّل المهمة كغير جاهزة بدل تعديل النطاق بصمت. <a href="/learn/spec-kit-workflow#spec-kit-analysis-example-title" class="underline">في الموضوع 36 ستراجع اتساق المواصفة والخطة والمهام قبل التنفيذ.</a></p>
      <h5 class="mt-4 font-bold">مختبر محلي: هل اعتماديات TASK-FE-03 جاهزة؟</h5>
      <p class="mt-2 leading-7">نفترض في الحالات السبع أن بناء المسودة نجح وأن علامة المهمة 02 «مكتمل» موجودة. لكن الجاهزية هنا تحتاج أيضًا اعتماد 01، وجود الحقلين المطلوبين، ومراجعة عقد 02 واعتماده على النسخة نفسها. نميّز الحقول الناقصة عن حالة عدم القدرة على قراءة الحقول أصلًا، ومراجعة نسخة قديمة عن مراجعة غير مؤكّدة. <code dir="ltr">accepted_revision</code> سجل اعتماد تدريبي مُعطى في المثال، وليس فحصًا تلقائيًا لمحتوى العقد.</p>
      <p class="mt-2 leading-7">انسخ الكود الكامل إلى ملف تدريبي جديد <bdi dir="ltr"><code>task_readiness_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python task_readiness_lab.py</code></bdi> (Python 3.11+، أو python3، بدون <code dir="ltr">-O</code>). لا تحتاج حزمًا أو اتصالًا أو مشروع Frontend مهيأ؛ الكود يقرأ القيم الاصطناعية أعلاه في الذاكرة فقط، ولا يقرأ المستودع أو يشغّل بناءً أو وكيلًا فعليًا. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · task_readiness_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر جاهزية المهمة">نسخ</button></div>
        <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Synthetic review records only. No actual build, agent or repository.
REQUIRED = {"status", "availableQuantity"}

def assess(record):
    reasons = []
    if record["task01_accepted"] is not True:
        reasons.append("TASK-FE-01-not-confirmed")

    fields = record["fields"]
    if fields is None:
        reasons.append("contract-fields-unknown")
    else:
        for field in sorted(REQUIRED - fields):
            reasons.append("missing:" + field)

    revision = record["revision"]
    reviewed = record["accepted_revision"]
    if revision is None:
        reasons.append("contract-revision-unknown")
    elif reviewed is None:
        reasons.append("contract-review-unconfirmed")
    elif reviewed != revision:
        reasons.append("contract-review-stale")

    # Readiness to start is not acceptance of TASK-FE-03.
    return ("blocked", reasons) if reasons else ("ready-to-start", [])

base = {
    "build_ok": True, "marked_done": True,
    "task01_accepted": True,
    "fields": REQUIRED, "revision": "draft-B",
    "accepted_revision": "draft-B",
}
cases = [
    ("Missing field", {"fields": {"availableQuantity"},
                       "accepted_revision": None},
     ["missing:status", "contract-review-unconfirmed"]),
    ("Fields only", {"accepted_revision": None},
     ["contract-review-unconfirmed"]),
    ("Old review", {"accepted_revision": "draft-A"},
     ["contract-review-stale"]),
    ("Prerequisite pending", {"task01_accepted": False},
     ["TASK-FE-01-not-confirmed"]),
    ("Unknown fields", {"fields": None},
     ["contract-fields-unknown"]),
    ("Unknown revision", {"revision": None},
     ["contract-revision-unknown"]),
    ("Current accepted inputs", {}, []),
]

for name, change, expected_reasons in cases:
    record = {**base, **change}
    assert record["build_ok"] and record["marked_done"]
    state, reasons = assess(record)
    assert reasons == expected_reasons
    assert state == ("blocked" if expected_reasons else "ready-to-start")
    print(name, state, ",".join(reasons) or "-", "card-tests=not-run")


# Extend the training contract: declare both type and meaning.
# These are normalized metadata labels, not a TypeScript parser.
EXPECTED = {
    "availableQuantity": ("integer", "items"),
    "status": ("enum", ("available", "borrowed")),
}

def assess_contract(record):
    state, reasons = assess(record)
    if reasons:
        return state, reasons
    declared = record.get("declarations")
    if declared is None:
        return "blocked", ["contract-declarations-unknown"]
    for field, expected in sorted(EXPECTED.items()):
        actual = declared.get(field)
        if actual is None:
            reasons.append("declaration-unknown:" + field)
        elif actual != expected:
            reasons.append("declaration-mismatch:" + field)
    return ("blocked", reasons) if reasons else ("ready-to-start", [])


contract_cases = [
    ("No declarations", None, {}, ["contract-declarations-unknown"]),
    ("Unknown quantity declaration", {"status": EXPECTED["status"]}, {},
     ["declaration-unknown:availableQuantity"]),
    ("Quantity text", {**EXPECTED, "availableQuantity": ("text", "items")}, {},
     ["declaration-mismatch:availableQuantity"]),
    ("Quantity boxes", {**EXPECTED, "availableQuantity": ("integer", "boxes")}, {},
     ["declaration-mismatch:availableQuantity"]),
    ("Different status vocabulary", {**EXPECTED, "status": ("enum", ("available", "busy"))}, {},
     ["declaration-mismatch:status"]),
    ("Matching but old review", EXPECTED, {"accepted_revision": "draft-A"},
     ["contract-review-stale"]),
    ("Matching declarations", {**EXPECTED, "description": ("text", "label")}, {}, []),
]
for label, declarations, change, expected_reasons in contract_cases:
    record = {**base, **change, "declarations": declarations}
    result = assess_contract(record)
    expected = ("blocked" if expected_reasons else "ready-to-start", expected_reasons)
    assert result == expected, (label, result, expected)
    print(label, result[0], ",".join(result[1]) or "-", "card-tests=not-run")</code></pre>
      </div>
      <p class="mt-2 leading-7"><strong>قارن المتوقع بالمشاهد:</strong> ست حالات تعطي <bdi dir="ltr">blocked</bdi> مع سبب محدد، واعتماد المدخلات الحالية فقط يعطي <bdi dir="ltr">ready-to-start</bdi> رغم أن علامة البناء نفسها في الحالات كلها. كل حالة تبقى <bdi dir="ltr">card-tests=not-run</bdi>؛ الجاهزية تسمح بالبدء، لا تعتبر تنفيذ البطاقة ناجحًا.</p>
      <p class="mt-2 text-sm leading-7"><strong>خطوة ثانية بعد فحص الأسماء:</strong> حتى لو كانت الحقول موجودة والنسخة تحمل علامة اعتماد، افترض أن عقد البطاقة التدريبي يتوقع عدد القطع الصحيح، بينما عقد البيانات يعلن عدد الصناديق الصحيح. النوع نفسه والاسم نفسه، لكن الوحدة مختلفة. في الحالات السبع الجديدة يراجع <bdi dir="ltr"><code>assess_contract</code></bdi> التصريحات الاصطناعية المطبّعة: عدد القطع لا الصناديق، ومفردات الحالة المحددة لهذه العينة. الغائب مجهول، والمختلف تعارض؛ الحقل الإضافي الوصفي ليس مانعًا في هذا العقد الذي يشترط مطابقة الحقول المطلوبة فقط. لا تغيّر الوحدة أو القيم بافتراض من عندك. حتى التطابق لا يعوّض اعتماد نسخة قديمة. هذا فحص نصوص تعريفية محددة مسبقًا، لا محلّل TypeScript أو فحص قيم وقت التشغيل، ولا يتحقق من قواعد التوفر أو موافقة المراجع الحقيقية. في مشروعك سجّل في <bdi dir="ltr"><code>docs/FRONTEND_TASKS.md</code></bdi> مصدر المدخل، نسخة العقد، نتيجة مراجعته وهوية المهمة التي تنتظره، ثم نفّذ اختبارات البطاقة مستقلة. إذا قرأت الكود فقط أو لم تتوفر الأدلة، اكتب «لم يُنفّذ» أو «غير مؤكّد» حسب الحالة، ولا تخترع اعتمادًا.</p>
      <!-- reader-example-return:frontend-task-readiness-example -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="frontend-task-dependency-proof">
      <h4 id="frontend-task-dependency-proof" class="text-lg font-black">مختبر التخطيط: كل مهمة تنتظر الثانية، من وين نبدأ؟</h4>
      <p class="mt-2 leading-7">نفترض خطة تدريبية منفصلة عن أرقام مهام BorrowHub: A عقد البيانات، B مكونات الواجهة الأساسية، C بطاقة المعدة، D فحص رحلة العرض. بطاقة المعدة تحتاج A وB، والفحص يحتاج C. هذه اعتماديات اكتمال قبل البدء، مش علاقات استدعاء بين مكونات الكود.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ترتيب قابل للتخطيط</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">A + B → C → D</pre><p>نفترض اكتمال كل مرحلة كي نعرف ترتيب المراحل التالية؛ لا يعني أنها نفذت فعليًا.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>دورة اعتماد</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">A → C → A
C → D</pre><p>إذا A تنتظر C وC تنتظر A، لا يمكن البدء بأحدهما وفق القاعدة. D متوقفة خلفهما، لكنها ليست بالضرورة جزءًا من الدورة.</p></div>
      </div>
      <p class="mt-2 leading-7">الكود يفحص المعرّفات قبل ترتيب المهام، ثم يحاكي ترتيبًا عبر مجموعات افتراضية. انسخه إلى <bdi dir="ltr"><code>task_dependency_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python task_dependency_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). لا يقرأ مشروعك أو يشغّل المهام أو يغيّر ملفًا.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · task_dependency_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ترتيب اعتماديات المهام">نسخ الكود</button></div>
        <pre class="code-content"><code># Synthetic plan metadata only. No tasks are executed.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

def inspect_plan(rows):
    graph = {}
    for task, dependencies in rows:
        if task in graph:
            return "DUPLICATE_ID", [], [task]
        graph[task] = set(dependencies)

    all_ids = set(graph)
    missing = sorted({dep for deps in graph.values() for dep in deps} - all_ids)
    if missing:
        return "UNKNOWN_DEPENDENCY", [], missing

    planned = set()
    batches = []
    while planned != all_ids:
        ready = sorted(
            task for task in all_ids - planned
            if graph[task] &lt;= planned
        )
        if not ready:
            # This set includes downstream tasks, not only cycle members.
            return "CYCLE_OR_BLOCKED", batches, sorted(all_ids - planned)
        batches.append(ready)
        # Hypothetical completion for ordering only, not acceptance evidence.
        planned.update(ready)
    return "ORDERABLE", batches, []


def cycle_details(rows):
    state, _, remaining = inspect_plan(rows)
    if state != "CYCLE_OR_BLOCKED":
        return "NOT_NEEDED" if state == "ORDERABLE" else "NOT_REVIEWED", [], []
    graph = {task: set(dependencies) for task, dependencies in rows}

    def waits_for_itself(start):
        waiting = list(graph[start])
        seen = set()
        while waiting:
            dep = waiting.pop()
            if dep == start:
                return True
            if dep in seen:
                continue
            seen.add(dep)
            waiting.extend(graph[dep])
        return False

    members = sorted(task for task in remaining if waits_for_itself(task))
    downstream = sorted(set(remaining) - set(members))
    return "CLASSIFIED", members, downstream


cases = [
    ("normal", [("A", []), ("B", []), ("C", ["A", "B"]), ("D", ["C"])],
     ("ORDERABLE", [["A", "B"], ["C"], ["D"]], [])),
    ("missing", [("A", []), ("B", ["Z"])],
     ("UNKNOWN_DEPENDENCY", [], ["Z"])),
    ("duplicate", [("A", []), ("A", ["B"]), ("B", [])],
     ("DUPLICATE_ID", [], ["A"])),
    ("cycle", [("A", ["C"]), ("B", []), ("C", ["A", "B"]), ("D", ["C"])],
     ("CYCLE_OR_BLOCKED", [["B"]], ["A", "C", "D"])),
    ("self", [("A", ["A"])],
     ("CYCLE_OR_BLOCKED", [], ["A"])),
]
for label, rows, expected in cases:
    result = inspect_plan(rows)
    assert result == expected, label
    print(label, *result, "executed=0")

for label, rows, expected in [
    ("normal-detail", cases[0][1], ("NOT_NEEDED", [], [])),
    ("invalid-detail", cases[1][1], ("NOT_REVIEWED", [], [])),
    ("cycle-detail", cases[3][1], ("CLASSIFIED", ["A", "C"], ["D"])),
    ("self-detail", cases[4][1], ("CLASSIFIED", ["A"], [])),
    ("two-cycles", [("A", ["C"]), ("B", []), ("C", ["A"]),
                    ("D", ["C"]), ("X", ["Y"]), ("Y", ["X"]),
                    ("Z", ["D", "X"]), ("E", ["Z"])],
     ("CLASSIFIED", ["A", "C", "X", "Y"], ["D", "E", "Z"])),
]:
    detail = cycle_details(rows)
    assert detail == expected, (label, detail)
    print(label, *detail, "executed=0")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ترتيب المهام وأعضاء دورات الاعتماد</summary>
        <ul class="mt-2 space-y-2 text-sm leading-7">
          <li><bdi dir="ltr"><code>ORDERABLE</code></bdi> · ترتيب افتراضي: A وB ثم C ثم D.</li>
          <li><bdi dir="ltr"><code>UNKNOWN_DEPENDENCY · Z</code></bdi> · المرجع Z غير موجود بقائمة المهام؛ لا نخترع مهمة أو نفترض اكتمالها.</li>
          <li><bdi dir="ltr"><code>DUPLICATE_ID · A</code></bdi> · نرفض المعرّف المكرر قبل أن يستبدل القاموس تعريف المهمة الأول.</li>
          <li><bdi dir="ltr"><code>CYCLE_OR_BLOCKED · A, C, D</code></bdi> · B وحدها قابلة للترتيب افتراضيًا قبل توقف الخطة؛ A وC في الدورة بهذه العينة، D تعتمد على C. قائمة المتوقفين ليست قائمة أعضاء الدورة.</li>
          <li><bdi dir="ltr"><code>CYCLE_OR_BLOCKED · A</code></bdi> · المهمة التي تنتظر نفسها أيضًا لا تملك ترتيبًا كاملاً.</li>
          <li><strong>فحص مستقل لأعضاء الدورة:</strong> من كل مهمة متوقفة اتبع اعتمادياتها واسأل هل يوجد مسار يرجع لنفس المهمة؟ في العينة الأولى A وC فقط أعضاء دورة، وD متوقفة خلفهما. لا يكفي أن تصل D إلى الدورة؛ لازم المسار يرجع إلى D لتكون عضوًا.</li>
          <li><strong>دورتان منفصلتان:</strong> A وC، وX وY أعضاء دورات؛ D وZ وE تنتظر مخرجاتها مباشرة أو عبر اعتماديات أخرى. وجود B المستقلة لا يصلح الدورتين. النتيجة تحدد الأعضاء والمتوقفين خلفهم، ولا تقسم الأعضاء إلى مجموعات دورات منفصلة أو تختار الاعتماد الذي يجب حذفه.</li>
        </ul>
        <p class="mt-2 leading-7">لا تحذف اعتمادًا بس عشان يظهر ترتيب قابل للتنفيذ. راجع مخرج كل مهمة وسبب انتظارها، ثم اطلب قرارًا لتقسيم المدخلات أو تعديلها. حتى في ترتيب سليم، A وB لا تعنيان إذنًا بالتنفيذ المتزامن؛ راجع تعارض الملفات والموارد والأدلة واعتماد صاحب المشروع.</p>
      </details>
      <p class="mt-3 leading-7">سجّل في <bdi dir="ltr"><code>docs/FRONTEND_TASKS.md</code></bdi> معرّف كل مهمة واعتمادياتها وسببها والمخرجات المراجعة، وأعضاء الدورة والمهام المتوقفة خلفها إن وُجدت. كل الحالات تطبع <bdi dir="ltr"><code>executed=0</code></bdi>؛ هذا فحص بنية خطة فقط وليس دليلًا على اعتماد المدخلات أو تشغيل بناء أو قبول مهمة. <a href="#frontend-task-readiness-example" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص جاهزية المدخلات بعد ترتيب الخطة</a>.</p>
      <!-- reader-example-return:frontend-task-dependency-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="frontend-parallel-scope-proof">
      <h4 id="frontend-parallel-scope-proof" class="text-lg font-black">مختبر المهام: جاهزتين للبدء، هل نقدر نشتغل عليهما بالتوازي؟</h4>
      <p class="mt-2 leading-7">نفترض مهمتين تدريبيتين بلا اعتماد ترتيب مباشر. وكيل A يعدّل عقد البيانات، ووكيل B يقرأه لبناء المكوّن. في مخطط الاعتماد السابق قد تكون المهام في المجموعة نفسها لو لم تُسجّل العلاقة، لكن هذا لا يثبت أن المدخلات والمخرجات مستقلة. قبل تحديد التنفيذ المتوازي دوّن نطاق القراءة والكتابة لكل مهمة.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>قراءة مشتركة</strong><p class="mt-1 text-sm leading-7">قراءة نفس <bdi dir="ltr">DESIGN.md</bdi> في جذر المشروع مع كتابة مكوّنين مختلفين لا تكشف تقاطع كتابة في النطاق المعلن.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>كتابة مشتركة أو كتابة/قراءة</strong><p class="mt-1 text-sm leading-7">لو المهمة تكتب <bdi dir="ltr">src/types/project.ts</bdi> والأخرى تكتبه أو تقرأه، راجع سبب الاعتماد وحدود المراجعة قبل البدء؛ اختلاف اسم المهمة لا يكفي.</p></div>
      </div>
      <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>frontend_parallel_scope_lab.py</code></bdi> وشغّله باستخدام <bdi dir="ltr"><code>python frontend_parallel_scope_lab.py</code></bdi> (Python 3.11+، دون <code dir="ltr">-O</code>). المسارات اصطناعية ولا يقرأ النظام ملفات المشروع أو يشغّل وكيلًا. في هذا العقد التدريبي يُعلن كل نطاق بصيغة set من مسارات ملفات نسبية إلى جذر المشروع، بفاصل /، دون أجزاء . أو .. أو مسارات مطلقة أو wildcard أو فواصل Windows. لا نخمن الملف وراء اسم ملتبس؛ نرفض صيغة الإعلان ونطلب المسار المعتمد. <bdi dir="ltr">None</bdi> أو غياب الحقل يعني نطاقًا غير معلوم وليس مجموعة فارغة.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · frontend_parallel_scope_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تقاطع نطاق المهام">نسخ الكود</button></div>
        <pre class="code-content"><code># Declared synthetic paths only; no filesystem, agents or concurrent writes.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

def canonical_path(path):
    # A deliberately limited syntax for explicit repo-relative file names.
    # Do not resolve "..", case, symlinks, globs or a real filesystem here.
    if not isinstance(path, str) or not path:
        return False
    if any(char in path for char in (chr(92), ":", "*", "?")):
        return False
    if any(ord(char) &lt; 32 or ord(char) == 127 for char in path):
        return False
    return all(part not in ("", ".", "..") and part == part.strip()
               for part in path.split("/"))

def inspect(a, b):
    invalid, unknown = [], []
    for name, scope in (("A", a), ("B", b)):
        if not isinstance(scope, dict):
            invalid.append(name + ":task")
            continue
        for field in ("reads", "writes"):
            paths = scope.get(field)
            if paths is None:
                unknown.append(name + ":" + field)
            elif not isinstance(paths, set) or any(
                not canonical_path(path) for path in paths
            ):
                invalid.append(name + ":" + field)
    if invalid:
        return "SCOPE_INVALID", sorted(invalid)
    if unknown:
        return "SCOPE_UNKNOWN", sorted(unknown)

    ar, aw = a["reads"] or set(), a["writes"] or set()
    br, bw = b["reads"] or set(), b["writes"] or set()
    conflicts = []
    for kind, paths in (
        ("WW", aw &amp; bw),
        ("A-W/B-R", aw &amp; br),
        ("B-W/A-R", bw &amp; ar),
    ):
        conflicts.extend(kind + ":" + path for path in sorted(paths))
    return ("REVIEW_REQUIRED", conflicts) if conflicts else (
        "NO_DECLARED_OVERLAP", [])


DESIGN = "DESIGN.md"
TYPES = "src/types/project.ts"
CARD = "src/components/Card.tsx"
BADGE = "src/components/Badge.tsx"


def task(reads, writes):
    return {"reads": reads, "writes": writes}


cases = [
    ("read-read", task({DESIGN}, {CARD}), task({DESIGN}, {BADGE}),
     ("NO_DECLARED_OVERLAP", [])),
    ("write-write", task(set(), {TYPES}), task(set(), {TYPES}),
     ("REVIEW_REQUIRED", ["WW:" + TYPES])),
    ("reader-needs-input", task(set(), {TYPES}), task({TYPES}, {CARD}),
     ("REVIEW_REQUIRED", ["A-W/B-R:" + TYPES])),
    ("reverse-reader", task({TYPES}, {CARD}), task(set(), {TYPES}),
     ("REVIEW_REQUIRED", ["B-W/A-R:" + TYPES])),
    ("both-kinds", task({TYPES}, {CARD}), task(set(), {TYPES, CARD}),
     ("REVIEW_REQUIRED", ["WW:" + CARD, "B-W/A-R:" + TYPES])),
    ("unknown", task(None, {CARD}), task({DESIGN}, None),
     ("SCOPE_UNKNOWN", ["A:reads", "B:writes"])),
    ("same-basename", task(set(), {"src/ui/Button.tsx"}),
     task(set(), {"src/features/Button.tsx"}), ("NO_DECLARED_OVERLAP", [])),
    ("dot-alias", task(set(), {"./" + TYPES}), task(set(), {TYPES}),
     ("SCOPE_INVALID", ["A:writes"])),
    ("parent-alias", task(set(), {"src/types/../types/project.ts"}), task({TYPES}, set()),
     ("SCOPE_INVALID", ["A:writes"])),
    ("double-slash", task(set(), {"src//types/project.ts"}), task(set(), {TYPES}),
     ("SCOPE_INVALID", ["A:writes"])),
    ("absolute", task(set(), {"/workspace/" + TYPES}), task(set(), {TYPES}),
     ("SCOPE_INVALID", ["A:writes"])),
    ("windows-path", task(set(), {TYPES}), task({TYPES.replace("/", chr(92))}, set()),
     ("SCOPE_INVALID", ["B:reads"])),
    ("wildcard", task(set(), {"src/types/*"}), task({TYPES}, set()),
     ("SCOPE_INVALID", ["A:writes"])),
    ("directory-suffix", task(set(), {"src/types/"}), task(set(), {TYPES}),
     ("SCOPE_INVALID", ["A:writes"])),
    ("missing-field", {"reads": set()}, task(set(), {TYPES}),
     ("SCOPE_UNKNOWN", ["A:writes"])),
    ("string-scope", task(set(), ""), task(set(), {TYPES}),
     ("SCOPE_INVALID", ["A:writes"])),
    ("list-scope", task(set(), [TYPES]), task(set(), {TYPES}),
     ("SCOPE_INVALID", ["A:writes"])),
    ("non-string-path", task(set(), {1}), task(set(), {TYPES}),
     ("SCOPE_INVALID", ["A:writes"])),
    ("invalid-task", [], task(set(), {TYPES}), ("SCOPE_INVALID", ["A:task"])),
    ("mixed-invalid-unknown", task(None, {" "}), task(None, set()),
     ("SCOPE_INVALID", ["A:writes"])),
    ("known-empty", task(set(), set()), task(set(), set()),
     ("NO_DECLARED_OVERLAP", [])),
    ("literal-route", task(set(), {"src/app/[id]/page.tsx"}),
     task({"src/app/[id]/page.tsx"}, set()),
     ("REVIEW_REQUIRED", ["A-W/B-R:src/app/[id]/page.tsx"])),
]
for name, a, b, expected in cases:
    result = inspect(a, b)
    assert result == expected, (name, result)
    status, reasons = result
    print(name, status, ",".join(reasons) or "-", "executed=0")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن التقاطعات وأسباب المراجعة</summary>
        <p class="mt-2 leading-7"><bdi dir="ltr">WW</bdi>: كتابتان لنفس الملف. <bdi dir="ltr">A-W/B-R</bdi> أو <bdi dir="ltr">B-W/A-R</bdi>: أحدهما يكتب مدخل الآخر. الحالات التي فيها تقاطع تحتاج مراجعة، وقد يكون الملف نفسه سببًا لتعديل الخطة أو تجميع مهمة واحدة بدل تعارض التنفيذ. وجود اسم ملف متطابق في مجلّدين مختلفين لا يكفي لإثبات تقاطع.</p>
        <p class="mt-2 leading-7"><bdi dir="ltr">SCOPE_UNKNOWN</bdi>: لم تُعرف قائمة القراءة أو الكتابة؛ لا تتعامل معها كقائمة فارغة. <bdi dir="ltr">SCOPE_INVALID</bdi>: إعلان غير صالح، مثل <bdi dir="ltr">./src/types/project.ts</bdi> مقابل <bdi dir="ltr">src/types/project.ts</bdi>، أو مسار يحتوي .. أو wildcard. قد تشير الأسماء لملف واحد؛ لا تعلن عدم التقاطع قبل توحيد المسار فعليًا. نستخدم الأقواس [id] كاسم مجلد حرفي، لا كنمط بحث. إذا اجتمع إعلان خاطئ مع مجهول، نراجع الخاطئ أولًا ثم نعيد الفحص. <bdi dir="ltr">NO_DECLARED_OVERLAP</bdi> تعني فقط عدم وجود تقاطع بين المسارات المعلنة. سجّل سبب القرار. جرّب تجاهل أحد اتجاهي كتابة/قراءة أو تجاهل النطاق المجهول؛ يفشل فحص الحالة المقابلة.</p>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/FRONTEND_TASKS.md</code></bdi> ضع قائمة المدخلات التي تُقرأ والمخرجات التي تتغير ومعرّفات الاعتماديات. راجع مع الفريق/المستخدم المسارات الفعلية والملفات المولّدة والموارد المشتركة، وحدد من يعتمد العقد وأي نسخة. الفحص المحلي لا يحل روابط الملفات أو اختلاف حساسية الأحرف أو تعارض عمليات البناء أو الفروع؛ كل نتيجة <bdi dir="ltr">executed=0</bdi> ولا تمنح إذنًا بالتنفيذ المتوازي أو قبول الكود.</p>
      <p class="mt-2"><a href="#frontend-task-dependency-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لترتيب اعتماديات المهام</a> · <a href="#frontend-task-readiness-example" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع جاهزية المدخلات واعتماد نسختها</a></p>
      <!-- reader-example-return:frontend-parallel-scope-proof -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="frontend-change-impact-proof">
      <h4 id="frontend-change-impact-proof" class="text-lg font-black">مختبر أثر التغيير: عدّلنا العقد، مين لازم يرجع للمراجعة؟</h4>
      <p class="mt-2 leading-7">بعد اعتماد خطة مهام، قد يتغير مدخل مثل عقد البيانات أو توكن تصميم. مش كفاية تعيد فحص المهمة التي تعدلت وحدها إذا مهام ثانية تعتمد على مخرجها. وبالمقابل، ما بنقرر إعادة بناء كل المشروع لمجرد تغيير ملف. نريد قائمة مراجعة من الاعتماديات المعلنة، ثم نحدد الفحوص الفعلية المطلوبة.</p>
      <div class="my-3 grid gap-2 sm:grid-cols-2">
        <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>سلسلة العقد</strong><pre dir="ltr" class="text-left whitespace-pre-wrap">A → B → C → D</pre><p class="mt-1 text-sm leading-7">A عقد، B بطاقة، C كتالوج، D مراجعة التكامل. تغيير A يؤثر مباشرة على B، وبشكل متعدٍ على C وD.</p></div>
        <div class="rounded-xl border border-[var(--border-color)] p-3"><strong>سلسلة التصميم</strong><pre dir="ltr" class="text-left whitespace-pre-wrap">E → F → D
G (independent)</pre><p class="mt-1 text-sm leading-7">E توكن، F شارة، D المراجعة نفسها. G دليل مستقل في الخريطة المعطاة. السهم من المخرج إلى مستهلكه.</p></div>
      </div>
      <p class="leading-7">هذه سبع مهام مستقلة عن أرقام BorrowHub المعتمدة. القاموس يسجّل المدخلات التي تعتمد عليها كل مهمة، والكود يبدأ من معرّف المخرج الذي تغيّر ويجمع المستهلكين المباشرين ثم يتابع اعتمادياتهم. <bdi dir="ltr">None</bdi> تعني أن قائمة الاعتماديات غير متاحة، وليس عدم وجودها؛ لا تعلن أن بقية المهام خارج الأثر إذا لم تعرف الخريطة.</p>
      <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>frontend_change_impact_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python frontend_change_impact_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). توقّع النتائج الثماني. المصدر اصطناعي في الذاكرة؛ لا يقرأ Git أو كود المشروع، ولا ينفّذ المهام أو الاختبارات أو يعدل حالة الاعتماد.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · frontend_change_impact_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر أثر تغيير المهام">نسخ الكود</button></div>
        <pre class="code-content"><code># Declared output dependencies in an independent synthetic plan.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

DEPS = {
    "A": set(),            # data contract
    "B": {"A"},            # card
    "C": {"B"},            # catalog
    "D": {"C", "F"},       # integration review
    "E": set(),            # design token
    "F": {"E"},            # badge
    "G": set(),            # independent guide
}


def report(state, direct=(), indirect=(), outside=(), issues=()):
    return (state, *(tuple(sorted(group))
                     for group in (direct, indirect, outside, issues)))


def impact(deps, changed):
    known = set(deps)
    if changed - known:
        return report("UNKNOWN_CHANGE", issues=changed - known)
    unknown = {task for task, inputs in deps.items() if inputs is None}
    if unknown:
        return report("MAP_UNKNOWN", issues=unknown)
    missing = {source for inputs in deps.values()
               for source in (inputs or set())} - known
    if missing:
        return report("UNKNOWN_DEPENDENCY", issues=missing)

    direct = {task for task, inputs in deps.items()
              if task not in changed and (inputs or set()) &amp; changed}
    affected = set(direct)
    while True:
        added = {task for task, inputs in deps.items()
                 if task not in changed | affected
                 and (inputs or set()) &amp; (changed | affected)}
        if not added:
            break
        affected.update(added)
    return report("REVIEW_PLAN", direct, affected - direct,
                  known - changed - affected)


cases = [
    ("contract", DEPS, {"A"}, report("REVIEW_PLAN", {"B"}, {"C", "D"}, {"E", "F", "G"})),
    ("token", DEPS, {"E"}, report("REVIEW_PLAN", {"F"}, {"D"}, {"A", "B", "C", "G"})),
    ("both", DEPS, {"A", "E"}, report("REVIEW_PLAN", {"B", "F"}, {"C", "D"}, {"G"})),
    ("catalog", DEPS, {"C"}, report("REVIEW_PLAN", {"D"}, (), {"A", "B", "E", "F", "G"})),
    ("leaf", DEPS, {"D"}, report("REVIEW_PLAN", (), (), {"A", "B", "C", "E", "F", "G"})),
    ("unknown-change", DEPS, {"Z"}, report("UNKNOWN_CHANGE", issues={"Z"})),
    ("unknown-map", {**DEPS, "F": None}, {"A"}, report("MAP_UNKNOWN", issues={"F"})),
    ("unknown-dependency", {**DEPS, "D": {"C", "X"}}, {"A"},
     report("UNKNOWN_DEPENDENCY", issues={"X"})),
]
for name, deps, changed, expected in cases:
    result = impact(deps, changed)
    assert result == expected, (name, result, expected)
    state, direct, indirect, outside, issues = result
    print(name, state, "direct=" + (",".join(direct) or "-"),
          "indirect=" + (",".join(indirect) or "-"),
          "outside=" + (",".join(outside) or "-"),
          "issues=" + (",".join(issues) or "-"), "tests-not-run")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن أثر التغيير المباشر والمتعدي</summary>
        <ul class="space-y-2 text-sm leading-7">
          <li><bdi dir="ltr">contract</bdi>: مباشرة B، ثم C وD. <bdi dir="ltr">token</bdi>: مباشرة F ثم D؛ لا نخلط السلسلتين.</li>
          <li><bdi dir="ltr">both</bdi>: عند تغيير A وE معًا، B وF مباشرة، وC وD بشكل متعدٍ؛ D تظهر مرة واحدة حتى لو يوجد أكثر من طريق للوصول إليها.</li>
          <li><bdi dir="ltr">catalog</bdi>: مراجعة D فقط من المستهلكين. <bdi dir="ltr">leaf</bdi>: لا مستهلك معلن لـ D؛ ما زال تغيير D نفسه يحتاج مراجعة. المهام المتغيرة ليست ضمن عدّاد المستهلكين.</li>
          <li>تغيير غير معروف، أو قائمة اعتماديات غير معروفة، أو مرجع لمهمة غير مدرجة: أوقف إعداد قائمة الأثر وراجع الخريطة. لا تحولها إلى قائمة ضمنية فارغة.</li>
          <li><bdi dir="ltr">outside</bdi> تعني فقط عدم الوصول إليها عبر المسارات المعلنة من التغييرات المحددة. لا تعني أن الاختبارات نجحت أو أن هذه المهام آمنة دون مراجعة النطاق الحقيقي.</li>
        </ul>
        <p class="mt-2 leading-7">جرّب إيقاف المتابعة عند المجموعة المباشرة؛ تخسر C وD في حالة تغيير A. وجرّب اعتبار نطاق الاعتماد المجهول فارغًا؛ يفشل الفحص المعدّ لهذه الحالة. أعد الشفرة الأصلية.</p>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/FRONTEND_TASKS.md</code></bdi> اربط كل تغيير بنسخة المدخل، احتفظ بدليل المراجعة السابق منفصلًا، وحدد المهام والفحوص التي يلزم إعادة النظر فيها. لا تمسح قبولًا أو تعيد تشغيل مهام تلقائيًا لمجرد ظهورها في القائمة؛ تحقّق من التأثير الفعلي. كل سطر هنا <bdi dir="ltr">tests-not-run</bdi>، وتظل معرفة ترتيب التنفيذ مسألة منفصلة.</p>
      <p class="mt-2"><a href="#frontend-task-dependency-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لفحص ترتيب الاعتماديات</a></p>
      <!-- reader-example-return:frontend-change-impact-proof -->
    </section>

    <!-- Visual Diagram: Frontend Planning Flow -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (14): دورة التخطيط المعماري للفرونت إند من المتطلبات إلى المهام الذرية</h4>
    <p id="frontend-architecture-planning-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط تخطيط الفرونت إند بالحجم الكامل" aria-describedby="frontend-architecture-planning-diagram-scroll-help">
      <svg viewBox="0 0 800 320" width="800" height="320" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط التخطيط المعماري للفرونت إند">
          <rect data-diagram-ground x="0" y="0" width="800" height="320" rx="8" fill="#0f172a"/>
          <defs><marker id="frontend-plan-input-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#3b82f6"/></marker></defs>
          <!-- Inputs Block -->
          <rect x="20" y="40" width="160" height="240" rx="8" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
          <text x="100" y="70" fill="#60a5fa" font-size="13" font-weight="bold" text-anchor="middle">المراجع المعتمدة</text>
          <text x="100" y="110" fill="#94a3b8" font-size="11" text-anchor="middle">docs/PRD.md</text>
          <text x="100" y="145" fill="#94a3b8" font-size="11" text-anchor="middle">docs/SCREEN_INVENTORY.md</text>
          <text x="100" y="180" fill="#94a3b8" font-size="11" text-anchor="middle">DESIGN.md</text>
          <text x="100" y="215" fill="#94a3b8" font-size="11" text-anchor="middle">مراجع Stitch</text>
          <text x="100" y="250" fill="#94a3b8" font-size="11" text-anchor="middle">docs/ERD.md</text>

          <!-- Arrow 1 -->
          <line x1="180" y1="160" x2="220" y2="160" stroke="#3b82f6" stroke-width="2" marker-end="url(#frontend-plan-input-arrow)"/>

          <!-- Routes & Components -->
          <rect x="220" y="40" width="170" height="240" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
          <text x="305" y="70" fill="#34d399" font-size="13" font-weight="bold" text-anchor="middle">المسارات والمكونات</text>
          <text x="305" y="110" fill="#cbd5e1" font-size="11" text-anchor="middle">Next.js App Router</text>
          <text x="305" y="145" fill="#94a3b8" font-size="11" text-anchor="middle">docs/ROUTES_MAP.md</text>
          <text x="305" y="180" fill="#cbd5e1" font-size="11" text-anchor="middle">هرمية المكونات</text>
          <text x="305" y="215" fill="#94a3b8" font-size="11" text-anchor="middle">UI Primitives vs Features</text>
          <text x="305" y="250" fill="#94a3b8" font-size="11" text-anchor="middle">Server vs Client</text>

          <!-- Arrow 2 -->
          <line x1="390" y1="160" x2="430" y2="160" stroke="#10b981" stroke-width="2"/>

          <!-- Data Contracts -->
          <rect x="430" y="40" width="160" height="240" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
          <text x="510" y="70" fill="#fbbf24" font-size="13" font-weight="bold" text-anchor="middle">عقود البيانات والأنواع</text>
          <text x="510" y="115" fill="#cbd5e1" font-size="11" text-anchor="middle">TypeScript Interfaces</text>
          <text x="510" y="150" fill="#94a3b8" font-size="11" text-anchor="middle">مطابقة لـ ERD</text>
          <text x="510" y="185" fill="#cbd5e1" font-size="11" text-anchor="middle">Mock Data Schemas</text>
          <text x="510" y="220" fill="#94a3b8" font-size="11" text-anchor="middle">خطّة للربط لاحقاً</text>
          <text x="510" y="255" fill="#ef4444" font-size="10" font-weight="bold" text-anchor="middle">لا خادم ولا قاعدة حالياً</text>

          <!-- Arrow 3 -->
          <line x1="590" y1="160" x2="630" y2="160" stroke="#f59e0b" stroke-width="2"/>

          <!-- Tasks Block -->
          <rect x="630" y="40" width="150" height="240" rx="8" fill="#1e293b" stroke="#8b5cf6" stroke-width="2"/>
          <text x="705" y="70" fill="#a78bfa" font-size="13" font-weight="bold" text-anchor="middle">المهام الذرية</text>
          <text x="705" y="110" fill="#cbd5e1" font-size="11" text-anchor="middle">docs/FRONTEND_TASKS.md</text>
          <text x="705" y="145" fill="#94a3b8" font-size="11" text-anchor="middle">Task ID + Inputs</text>
          <text x="705" y="180" fill="#94a3b8" font-size="11" text-anchor="middle">Acceptance Criteria</text>
          <text x="705" y="215" fill="#94a3b8" font-size="11" text-anchor="middle">أمر الفحص الفوري</text>
          <text x="705" y="250" fill="#34d399" font-size="10" font-weight="bold" text-anchor="middle">مهمة واحدة في كل مرة</text>
        </svg>
    </div>
    <section aria-label="شرح مخطط تخطيط الفرونت إند" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>ابدأ من PRD وSCREEN_INVENTORY وDESIGN.md ومراجع الشاشات وERD المعتمدة. إذا مرجع ناقص أو متعارض، سجّله كسؤال قبل التخمين.</li><li>حدّد مسارات الواجهة وملكية المكونات وحدود البيانات وعقود mock. لا تعتبر توافق الأنواع أو استخدام بيانات تجريبية دليل ربط بالخادم.</li><li>حوّل الخطة إلى تذاكر محددة بمدخلات ونتيجة متوقعة ومعايير قبول واعتماديات. وجود الخطة لا يثبت تنفيذها ولا نجاح الاختبار.</li></ol></section>
  </div>

  <!-- 6. Prompts Section -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">6. برومبتات التخطيط المعماري المعتمدة</h3>

    <!-- PROMPT 24 -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 24 — Frontend-Only Next.js Plan</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Next.js Frontend Architect.
Read PRD, SCREEN_INVENTORY, UX_BLUEPRINT, DESIGN.md and Stitch references.
Plan only the frontend: Next.js App Router, React, TypeScript, Tailwind CSS.
Create route hierarchy, layouts, shared components, feature modules,
typed mock data, data contracts, user interactions and UI states.
Divide implementation into small dependency-ordered PHASES and TASKS.
For every task define ID, exact scope, inputs, expected output, dependencies,
acceptance criteria and verification method. Map every MVP screen to a phase.
Do not code yet, and do not implement backend, database or real authentication.
Create docs/FRONTEND_PLAN.md, docs/FRONTEND_TASKS.md,
docs/ROUTES_MAP.md, docs/COMPONENT_ARCHITECTURE.md,
docs/FRONTEND_DATA_CONTRACTS.md.</code></pre>
    </div>

    <!-- PROMPT 26 -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 26 — Select Next Implementation Phase</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Frontend Tech Lead.
Read FRONTEND_PLAN.md, FRONTEND_TASKS.md and actual repository state.
Choose the next uncompleted phase whose dependencies are satisfied.
Create a FEATURE_BRIEF with exact scope, screens, inputs, dependencies,
deliverables and acceptance criteria. Do not implement anything yet.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 35: UI/UX PRO MAX (مراجعة معايير التجربة والواجهة بـ UI/UX Pro Max)
 * Sequence Position: 35
 * ========================================================================= */
export const topic35UiUxProMaxHtml = `
<section id="topic-35-ui-ux-pro-max" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 35 · مراجعة الواجهة والتجربة</span>
    <span class="step-pill">تدقيق معايير التصميم والوصول والتجاوب</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مراجعة معايير التجربة والواجهة بـ UI/UX Pro Max</h2>
      <div class="step-subtitle">تدقيق خطة وتصميم المكونات بمعايير الجودة البصرية وإمكانية الوصول وتجاوب الشاشات قبل وبعد التنفيذ</div>
    </div>
  </div>

  <!-- 1. Proper Placement in the Workflow -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. التموضع الهندسي لأداة UI/UX Pro Max في مسار التطوير</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تأتي أداة ومهارة <strong>UI/UX Pro Max</strong> في موضع استخدامها الطبيعي الدقيق: <strong>بعد إعداد خطة الفرونت إند وهرمية المكونات، وقبل وأثناء تنفيذ الكود البرمجي</strong>. دورها الهندسي ليس مجرد إبداء آراء جمالية عابرة، بل العمل كـ «مدقق جودة بصرية واختصاصي وصول رقمي» (Accessibility & UX Auditor)، يفحص خطة الشاشات والمكونات المنفذة بعين ناقدة وصارمة تمنع التنافر البصري وتلزم الكود بتوكنز التصميم المعتمدة في <code>DESIGN.md</code>.
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">🎯</span>
        <span>القاعدة الذهبية لمراجعة UI/UX Pro Max</span>
      </div>
      <p class="leading-7">
        <strong>UI/UX Pro Max لا تستبدل الهوية البصرية المعتمدة في DESIGN.md ولا تغير ألوان المشروع!</strong> وظيفتها هي ضبط اتساق الكود مع تلك الهوية، والتأكد من تطبيق التباين الكافي، وأبعاد اللمس السليمة، وسلاسة الحالات التفاعلية في كافة الشاشات.
      </p>
    </div>
  </div>

  <!-- 2. Verified vs Official Sources -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. مراجعة الأوامر والاعتماد مقابل المصادر الرسمية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      التزاماً بقاعدة التذكرة الصارمة (<em>«تُراجع أوامرها مقابل المصادر الرسمية قبل اعتمادها»</em>)، تم تدقيق الأداة مقابل مستودعها الرسمي المعتمد:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>المصدر الرسمي المعتمد:</strong> <a href="https://github.com/nextlevelbuilder/ui-ux-pro-max-skill" target="_blank" rel="noopener noreferrer" class="text-blue-500 underline font-mono">https://github.com/nextlevelbuilder/ui-ux-pro-max-skill</a></li>
      <li><strong>حالة التحقق:</strong> <span class="rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 text-xs font-bold">رُوجعت الوثائق الرسمية؛ لم نُشغّل التثبيت في هذا الدرس</span></li>
      <li><strong>طرق التثبيت والتشغيل الرسمية:</strong></li>
    </ul>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">أوامر التثبيت والتهيئة الرسمية (Official CLI Commands)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الأوامر';},2000);})" aria-label="نسخ الأوامر">نسخ الأوامر</button>
      </div>
      <pre class="code-content"><code># الخيار الأول: التثبيت العام (Global Install)
npm install -g ui-ux-pro-max-cli
uipro init --ai antigravity

# الخيار الثاني: تشغيل فوري دون تثبيت عام (npx on-demand)
npx ui-ux-pro-max-cli init --ai antigravity</code></pre>
    </div>

    <p class="leading-7 text-xs sm:text-sm text-[var(--text-muted)] mt-2">
      ملاحظة للمحررات الأخرى: تدعم الأداة التهيئة لبيئات متعددة مثل Cursor وClaude Code عبر تمرير الوسم المناسب (مثل <code>--ai cursor</code> أو <code>--ai claude</code>). في حال العمل داخل بيئة لا تدعم الـ CLI، تُستخدم تعليمات المهارة مباشرة كملف سياق في <code>docs/skills/ui-ux-pro-max.md</code>.
    </p>
  </div>

  <!-- 3. Five Core Audit Dimensions -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. أبعاد المراجعة الخمسة الأساسية في تدقيق الواجهات</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      عند مراجعة أي مكون أو شاشة، يطبق الطالب الفحص مقابل خمسة معايير هندسية ملزمة:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>البعد الهندسي</th>
            <th>المعيار الرقمي المطلوب</th>
            <th>الهدف والأثر على تجربة المستخدم</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. الدقة البصرية وتوكنز التصميم (Visual Fidelity)</strong></td>
            <td>مطابقة 100% لألوان وهوامش <code>DESIGN.md</code> دون أي ألوان سداسية كودية عشوائية (Arbitrary Hex).</td>
            <td>منع التلوث البصري، وضمان اتساق المظهر، ودعم الوضعين الليلي والنهاري بسلاسة.</td>
          </tr>
          <tr>
            <td><strong>2. تكامل الحالات التفاعلية (Interactive States)</strong></td>
            <td>تغطية حالات <code>hover</code>، و<code>focus-visible</code>، و<code>active</code>، و<code>disabled</code> لكافة الأزرار والروابط.</td>
            <td>إشعار المستخدم الفوري بتفاعله ومنع إحساس التجمد في الواجهة.</td>
          </tr>
          <tr>
            <td><strong>3. إمكانية الوصول وتباين الألوان (WCAG AA)</strong></td>
            <td>نسبة تباين النص مع الخلفية لا تقل عن <strong>4.5:1</strong> للنصوص العادية، و<strong>3:1</strong> للنص الكبير (18pt عادي أو 14pt عريض على الأقل، لا مجرد كونه عنوانًا).</td>
            <td>تمكين ضعاف البصر والقراءة في ظروف الإضاءة القوية ومطابقة معايير الويب العالمية.</td>
          </tr>
          <tr>
            <td><strong>4. أهداف اللمس على الهواتف (Touch Targets)</strong></td>
            <td>هدف المشروع التدريبي: مساحة النقر لا تقل عن <strong>44×44 بكسل</strong> (مثل <code>min-h-[44px] min-w-[44px]</code> في Tailwind). هذا الفحص وحده لا يثبت امتثال WCAG AA.</td>
            <td>منع أخطاء النقر المزعجة عند تصفح التطبيق من الهواتف الذكية والشاشات اللمسية.</td>
          </tr>
          <tr>
            <td><strong>5. مرونة التجاوب وانعدام التمرير الأفقي (Responsive)</strong></td>
            <td>فحص الواجهة عند 320px، و390px، و768px، و1024px، و1440px دون تمرير أفقي للصفحة. إذا كان الجدول يحتاج تمريرًا محليًا، تحقق من إتاحته باللوحة واللمس.</td>
            <td>عرض مرتب على كافة الأجهزة المحمولة والشاشات الكبيرة دون خروج أي عنصر خارج الشاشة.</td>
          </tr>
        </tbody>
      </table>
    </div>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="ux-contrast-rounding-proof">
      <h4 id="ux-contrast-rounding-proof" class="text-lg font-black">تجربة: النتيجتان 4.5 في التقرير، هل نجح الاثنان؟</h4>
      <p class="mt-2 leading-7">مراجع الواجهة اختبر وصف بطاقة BorrowHub كنص عادي 16px. هذه أربع عينات تدريبية ثابتة وغير شفافة (sRGB)، لا ألوان مقترحة لهوية المشروع. قارن العينتين A وB في الوضع الفاتح، ثم شوف ماذا يحصل عند نقل لون B إلى الخلفية الداكنة C. العينة D تستخدم توكنًا آخر للداكن. كل مربع مجرد عينة مرئية زخرفية؛ المعلومات المهمة مكتوبة تحته.</p>
      <dl class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold"><bdi dir="ltr">A</bdi> · فاتح قبل التصحيح</dt>
          <dd class="mt-2 leading-7"><span data-ux-contrast-sample="A" style="display:block;color:#777777;background-color:#FFFFFF;font-size:16px;font-weight:400;padding:12px;border:1px solid #64748b;border-radius:6px" aria-hidden="true">Aa · وصف</span><span class="block mt-2">النص <bdi dir="ltr">#777777</bdi> · الخلفية <bdi dir="ltr">#FFFFFF</bdi></span></dd>
        </div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold"><bdi dir="ltr">B</bdi> · فاتح بعد تعديل النص</dt>
          <dd class="mt-2 leading-7"><span data-ux-contrast-sample="B" style="display:block;color:#767676;background-color:#FFFFFF;font-size:16px;font-weight:400;padding:12px;border:1px solid #64748b;border-radius:6px" aria-hidden="true">Aa · وصف</span><span class="block mt-2">النص <bdi dir="ltr">#767676</bdi> · الخلفية <bdi dir="ltr">#FFFFFF</bdi></span></dd>
        </div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold"><bdi dir="ltr">C</bdi> · نقل نفس اللون للداكن</dt>
          <dd class="mt-2 leading-7"><span data-ux-contrast-sample="C" style="display:block;color:#767676;background-color:#0F172A;font-size:16px;font-weight:400;padding:12px;border:1px solid #64748b;border-radius:6px" aria-hidden="true">Aa · وصف</span><span class="block mt-2">النص <bdi dir="ltr">#767676</bdi> · الخلفية <bdi dir="ltr">#0F172A</bdi></span></dd>
        </div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold"><bdi dir="ltr">D</bdi> · داكن بتوكن مختلف</dt>
          <dd class="mt-2 leading-7"><span data-ux-contrast-sample="D" style="display:block;color:#CBD5E1;background-color:#0F172A;font-size:16px;font-weight:400;padding:12px;border:1px solid #64748b;border-radius:6px" aria-hidden="true">Aa · وصف</span><span class="block mt-2">النص <bdi dir="ltr">#CBD5E1</bdi> · الخلفية <bdi dir="ltr">#0F172A</bdi></span></dd>
        </div>
      </dl>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القياس والحكم الصحيح</summary>
        <ul class="list-disc ps-6 space-y-2 leading-7">
          <li><bdi dir="ltr">A: 4.4781:1</bdi> · تحت الحد (FAIL)، رغم أن العرض بمنزلة واحدة يظهر <bdi dir="ltr">4.5</bdi>.</li>
          <li><bdi dir="ltr">B: 4.5422:1</bdi> · يحقق حد النص العادي (PASS)، وهو يظهر أيضًا <bdi dir="ltr">4.5</bdi> بعد التقريب.</li>
          <li><bdi dir="ltr">C: 3.9304:1</bdi> · تحت الحد في الوضع الداكن رغم أن لون النص نفسه حقق الحد مع الأبيض.</li>
          <li><bdi dir="ltr">D: 12.0243:1</bdi> · يحقق حد هذا الزوج الداكن.</li>
        </ul>
        <p class="mt-2 leading-7">لا تقرّب قبل اتخاذ القرار؛ قارن النسبة غير المقرّبة مع 4.5. لا تعمّم نجاح الوضع الفاتح على الداكن. تقارن النتائج هنا حد النص العادي فقط، لا وصولية الصفحة كلها أو توصية مهارة UI/UX.</p>
      </details>
      <p class="mt-3 leading-7">إذا حابب تعيد الحساب: انسخ المثال إلى ملف جديد <code dir="ltr">contrast-check.mjs</code> وشغّل <code dir="ltr">node contrast-check.mjs</code>. يستخدم أربع قيم ثابتة كما في العينات، ولا يحتاج حزمًا أو إنترنت أو تشغيل أداة UI/UX. لا يستخدمه مع صور أو خلفيات متدرجة أو شفافية دون معرفة الخلفية الفعلية.</p>
      <div class="code-container my-4" dir="ltr">
        <div class="code-header"><span class="code-lang">contrast-check.mjs</span><button type="button" class="copy-btn" aria-label="نسخ كود حساب التباين">نسخ الكود</button></div>
        <pre class="code-content"><code>// contrast-check.mjs — opaque, fixed sRGB values only
function luminance(hex) {
  const [r, g, b] = hex.match(/../g).map(part =&gt; {
    const c = parseInt(part, 16) / 255;
    return c &lt;= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const cases = [
  ['A', '777777', 'FFFFFF'],
  ['B', '767676', 'FFFFFF'],
  ['C', '767676', '0F172A'],
  ['D', 'CBD5E1', '0F172A'],
];
for (const [id, fg, bg] of cases) {
  const a = luminance(fg), b = luminance(bg);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  const verdict = ratio &gt;= 4.5 ? 'PASS' : 'FAIL';
  console.log(id, ratio.toFixed(1), ratio.toFixed(4), verdict);
}</code></pre>
      </div>
      <p class="mt-2 text-sm leading-7">على مشروعك: اكتب عنصر الشاشة، الوضع، قيم النص والخلفية المطبقة فعليًا من أدوات المتصفح، النسبة غير المقرّبة والحكم، ثم إعادة القياس بعد مراجعة التوكن المعتمد. إذا ما فحصت الوضع الداكن اكتب «لم يُشغّل» بدل PASS. <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" class="underline" target="_blank" rel="noopener noreferrer">مرجع W3C الرسمي لمعيار التباين 1.4.3 (يتطلب اتصالًا)</a>. <a href="/learn/design-md-spec#design-md-contrast-state" class="underline">راجع فحص التباين عند مرور المؤشر أيضًا.</a></p>
      <!-- reader-example-return:ux-contrast-rounding-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ux-focus-obscured-proof">
      <h4 id="ux-focus-obscured-proof" class="text-lg font-black">مختبر المراجعة: الرابط عليه تركيز، بس وينه على الشاشة؟</h4>
      <p class="mt-2 leading-7">اقتراح الأداة قال إن كل رابط يملك <bdi dir="ltr"><code>:focus-visible</code></bdi>، لكن بعد انتقال داخلي قد يكون الرابط نفسه وراء رأس ثابت. وجود التركيز في DOM أو مساحة هدف 44 بكسل لا يكفي لرؤية موضعه. هاي صفحة تدريبية مستقلة تقارن رابطين لهما نفس مؤشر التركيز.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>أ. انتقال بلا هامش</strong><p class="mt-1 text-sm leading-7">الرأس ثابت أعلى الصفحة. ينتقل التركيز إلى رابط A ويُحاذى بأعلى نافذة العرض؛ قد يغطيه الرأس.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>ب. مجال للرأس</strong><p class="mt-1 text-sm leading-7">الهامش <bdi dir="ltr"><code>scroll-margin-block-start</code></bdi> يتبع ارتفاع الرأس، ويترك مسافة للعنصر ومؤشره عند الانتقال الداخلي.</p></div>
      </div>
      <p class="mt-2 leading-7">انسخ الكود باسم <bdi dir="ltr"><code>ux_focus_obscured_lab.html</code></bdi> وافتحه محليًا دون JavaScript. انتقل بالكيبورد إلى رابط الرأس A واضغط Enter، ثم قارن مع B. جرّب عرض 320 و1280: ارتفاع الرأس التدريبي يتغير من 96 إلى 64 بكسل. افحص العنصر المركّز وموضعه الفعلي مقابل نهاية الرأس، مش لون الإطار وحده.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">HTML + CSS · ux_focus_obscured_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ظهور التركيز">نسخ الكود</button></div>
        <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مختبر ظهور التركيز بعد الانتقال&lt;/title&gt;
&lt;style&gt;
  :root { --bar-height: 64px; }
  @media (max-width: 400px) {
    :root { --bar-height: 96px; }
  }
  * { box-sizing: border-box; }
  body { margin: 0; font: 16px/1.5 system-ui, sans-serif; color: #142136; background: #fff; }
  header {
    position: fixed; inset-block-start: 0; inset-inline: 0; z-index: 10;
    block-size: var(--bar-height); padding: 8px;
    display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
    background: #182740; color: #fff;
  }
  header a { color: #fff; padding: 6px; }
  main { padding: calc(var(--bar-height) + 12px) 12px 12px; }
  a { display: inline-flex; min-block-size: 44px; align-items: center; }
  .target {
    display: flex; inline-size: min(240px, 100%); min-block-size: 44px;
    padding: 6px; border: 1px solid #274e89; border-radius: 6px;
    background: #e8f0ff; color: #173a78;
  }
  :focus-visible { outline: 3px solid #b54700; outline-offset: 2px; }
  header a:focus-visible { outline-color: #fff; }
  .spacer { min-block-size: 70vh; }
  #clear { scroll-margin-block-start: calc(var(--bar-height) + 12px); }
&lt;/style&gt;
&lt;header id="bar"&gt;
  &lt;a id="jump-covered" href="#covered"&gt;انتقل إلى A&lt;/a&gt;
  &lt;a id="jump-clear" href="#clear"&gt;انتقل إلى B&lt;/a&gt;
&lt;/header&gt;
&lt;main&gt;
  &lt;h1&gt;هل يظهر الرابط الذي عليه التركيز؟&lt;/h1&gt;
  &lt;p&gt;مثال محلي: استخدم Tab ثم Enter من الرأس. A معطوب عمدًا، B يترك مجالًا للرأس. يمكن التمرير يدويًا للعودة إلى موضع التركيز.&lt;/p&gt;
  &lt;div class="spacer" aria-hidden="true"&gt;&lt;/div&gt;
  &lt;a id="covered" class="target" href="#done"&gt;افتح دليل A&lt;/a&gt;
  &lt;p&gt;A: بلا هامش تمرير للهدف.&lt;/p&gt;
  &lt;div class="spacer" aria-hidden="true"&gt;&lt;/div&gt;
  &lt;a id="clear" class="target" href="#done"&gt;افتح دليل B&lt;/a&gt;
  &lt;p&gt;B: الهامش يتبع ارتفاع الرأس.&lt;/p&gt;
  &lt;div class="spacer" aria-hidden="true"&gt;&lt;/div&gt;
  &lt;p id="done" tabindex="-1"&gt;نهاية المثال المحلي، لا يحدث إرسال أو حفظ.&lt;/p&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن موضع التركيز وحدود القياس</summary>
        <p class="mt-2 leading-7">توقّع أن يبقى تركيز A على الرابط لكنه يقع خلف الرأس، بينما B يبقى ظاهرًا تحته. قارن <bdi dir="ltr"><code>document.activeElement</code></bdi> وحدود العنصر والرأس من أدوات المتصفح؛ يمكن فحص ما يغطي نقاط العنصر عبر <bdi dir="ltr"><code>elementFromPoint</code></bdi>. اختبر أيضًا ما يراه المستخدم بصريًا، لأن فحص نقطة واحدة لا يثبت رؤية العنصر كله.</p>
        <p class="mt-2 leading-7">جرّب إزالة هامش B ثم أعده. لو ثبّت الهامش على 72px، قد يكفي للرأس 64px لكنه يغطّي جزءًا من العنصر عند 96px. هذا فحص عدم التداخل بالكامل كهدف تصميم للعينة، لا حكم تلقائي على معيار WCAG لمجرد تغطية جزء من العنصر.</p>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/UI_UX_PRO_MAX_AUDIT.md</code></bdi> سجّل رابط الانتقال والخطوات بالكيبورد والعرض وارتفاع الرأس وحدود العنصر، وحدّد إن كان مغطّى كليًا أو جزئيًا أو ظاهرًا. معيار <a href="https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html" class="inline-flex min-h-[44px] items-center font-bold underline">WCAG 2.2 · 2.4.11</a> يعالج عدم إخفاء العنصر المركّز بالكامل بسبب محتوى الصفحة ضمن نطاقه. راجع طرق المعالجة وإمكانية كشفه، وافصل فحص الانتقال الداخلي عن باقي ترتيب Tab وShift+Tab ومناطق التمرير. التجربة ليست اختبار قارئ شاشة أو امتثالًا كاملًا أو تشغيلًا لمهارة UI/UX أو مشروع فعلي.</p>
      <p class="mt-2"><a href="#ux-contrast-rounding-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لفحص تباين الألوان الفعلي</a> · <a href="/learn/tailwind-css-responsive#tailwind-focus-order-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع ترتيب التركيز بالكيبورد</a></p>
      <!-- reader-example-return:ux-focus-obscured-proof -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ux-label-in-name-proof">
      <h4 id="ux-label-in-name-proof" class="text-lg font-black">مختبر المراجعة: النص المكتوب على الرابط، هل هو داخل اسم الوصول؟</h4>
      <p class="mt-2 leading-7">لما المستخدم يشوف «تفاصيل المعدة» على زر أو رابط لكنه يحمل اسم وصول مختلفًا بالكامل، قد يصعب استهدافه بعبارة يقرأها على الشاشة. في <a href="https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html" class="underline font-bold">WCAG 2.2، معيار 2.5.3 Label in Name</a> من المستوى A، يجب أن يتضمن الاسم المحسوب النص المرئي عندما يكون للمكوّن تسمية نصية. وضع النص المرئي في بداية الاسم ممارسة موصى بها. وجود اسم فريد وحده لا يثبت المطابقة مع النص الظاهر.</p>
      <div class="my-3 grid gap-2 sm:grid-cols-2">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الاسم يختلف</strong><p class="mt-1 text-sm leading-7">المستخدم يقرأ «تفاصيل المعدة»، بينما اسم الوصول «اقرأ الكاميرا». اسم موجود لكنه لا يتضمن التسمية.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الاسم يحمل النص والسياق</strong><p class="mt-1 text-sm leading-7">«تفاصيل المعدة CAM-01» يحتفظ بالتسمية المرئية ويضيف سياق الهوية. الوصف الإضافي له وظيفة أخرى غير الاسم.</p></div>
      </div>
      <p class="leading-7">انسخ إلى <bdi dir="ltr"><code>ux_label_in_name_lab.html</code></bdi> وافتح الملف محليًا دون JavaScript. الروابط الخمسة تقرأ نفس المرجع التدريبي فقط. افحص النص الظاهر واسم الوصول والوصف المحسوب في أدوات الوصول للمتصفح، وجرّب Tab وEnter. لا تكتفِ بفحص وجود aria-label في المصدر؛ قد تؤثر <bdi dir="ltr">aria-labelledby</bdi> على الاسم المحسوب بدلها.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">HTML + CSS · ux_label_in_name_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التسمية المرئية واسم الوصول">نسخ الكود</button></div>
        <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;التسمية المرئية واسم الوصول&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { margin: 12px; font: 16px/1.5 system-ui, sans-serif;
    color: #172033; background: #f8fafc; }
  main { max-inline-size: 560px; margin-inline: auto; }
  section { border: 1px solid #64748b; background: white;
    padding: 12px; margin-block: 12px; border-radius: 8px; }
  h2, p { margin: 0 0 8px; }
  a { display: inline-flex; min-block-size: 44px; min-inline-size: 44px;
    align-items: center; justify-content: center; padding: 6px 12px;
    color: #1d4ed8; border: 1px solid currentColor; }
  :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;أسماء روابط تدريبية&lt;/h1&gt;
  &lt;section&gt;
    &lt;h2&gt;A: اسم مختلف عن النص&lt;/h2&gt;
    &lt;a id="bad" href="#reference" aria-label="اقرأ الكاميرا"&gt;تفاصيل المعدة&lt;/a&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;B: الاسم يبدأ بالنص&lt;/h2&gt;
    &lt;a id="good" href="#reference" aria-label="تفاصيل المعدة CAM-01"&gt;تفاصيل المعدة&lt;/a&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;C: ترتيب مراجع الاسم&lt;/h2&gt;
    &lt;p id="context" dir="ltr"&gt;CAM-02&lt;/p&gt;
    &lt;a id="ordered" href="#reference" aria-labelledby="context visible-label"
      aria-label="تفاصيل المعدة"&gt;&lt;span id="visible-label"&gt;تفاصيل المعدة&lt;/span&gt;&lt;/a&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;D: وصف إضافي&lt;/h2&gt;
    &lt;a id="described" href="#reference" aria-describedby="detail"&gt;تفاصيل المعدة&lt;/a&gt;
    &lt;p id="detail"&gt;معرف المعدة &lt;bdi&gt;CAM-03&lt;/bdi&gt;&lt;/p&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;E: أيقونة بلا تسمية نصية&lt;/h2&gt;
    &lt;a id="icon" href="#reference" aria-label="تفاصيل المعدة CAM-04"&gt;
      &lt;svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false"&gt;
        &lt;circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/&gt;
        &lt;path d="M12 10v7M12 6v2" stroke="currentColor" stroke-width="2"/&gt;
      &lt;/svg&gt;
    &lt;/a&gt;
  &lt;/section&gt;
  &lt;h2 id="reference" tabindex="-1"&gt;مرجع تدريبي&lt;/h2&gt;
  &lt;p&gt;كل رابط يقرأ نفس المثال، لا يوجد حفظ أو طلب API.&lt;/p&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن الاسم والوصف في الحالات الخمس</summary>
        <ul class="space-y-2 text-sm leading-7">
          <li>A: الاسم «اقرأ الكاميرا»، لا يحتوي النص «تفاصيل المعدة». مشكلة في هذا الشرط رغم أن الرابط يعمل بالكيبورد.</li>
          <li>B: الاسم «تفاصيل المعدة CAM-01» يبدأ بالنص المرئي. يحقق علاقة التسمية بالاسم في هذا المثال فقط.</li>
          <li>C: الاسم «CAM-02 تفاصيل المعدة» حسب ترتيب مراجع aria-labelledby؛ يتضمن النص المرئي، لكن وضعه أولًا أفضل عادة. وجود aria-label آخر لا يجمع النصين معًا.</li>
          <li>D: الاسم «تفاصيل المعدة»، والوصف «معرف المعدة CAM-03». الوصف لا يضاف تلقائيًا إلى الاسم؛ إذا عندك أزرار متكررة وتحتاج تمييزها بالأسماء، افحص ذلك كمطلب مستقل.</li>
          <li>E: لا توجد تسمية نصية مرئية على الأيقونة، لذلك معيار Label in Name لا ينطبق عليها بنفس الحالة؛ لكن لا تزال بحاجة لاسم وصول مفهوم وفحص بقية المتطلبات.</li>
        </ul>
        <p class="mt-2 leading-7">جرّب تبديل ترتيب معرّفات aria-labelledby في C، وحذف aria-describedby من D أو تغيير aria-label في B إلى اسم آخر؛ راجع الاسم والوصف المحسوبين بعد كل تعديل. أعد النسخة الأصلية قبل المقارنة.</p>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/UI_UX_PRO_MAX_AUDIT.md</code></bdi> سجّل المرجع والعنصر والنص الظاهر والاسم والوصف المحسوبين، ثم الحكم على العلاقة فقط. إذا لم تختبر التعرف الصوتي أو قارئ الشاشة فلا تدّعِ تشغيلهما؛ هذه معاينة شجرة وصول في متصفح محلي مع تنقل لوحة المفاتيح، ليست شهادة امتثال WCAG أو فحصًا كاملًا لمنتجك.</p>
      <p class="mt-2"><a href="#ux-focus-obscured-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع ظهور مؤشر التركيز أيضًا</a></p>
      <!-- reader-example-return:ux-label-in-name-proof -->
    </section>

    <!-- Visual Diagram: UI/UX Pro Max Protocol Flow -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (15): مسار مراجعة الجودة البصرية بـ UI/UX Pro Max قبل الكود وبعده</h4>
    <p id="ui-ux-pro-max-review-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط مراجعة تجربة المستخدم بالحجم الكامل" aria-describedby="ui-ux-pro-max-review-diagram-scroll-help">
      <svg viewBox="0 0 800 280" width="800" height="280" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط مراجعة UI/UX Pro Max">
          <rect data-diagram-ground x="0" y="0" width="800" height="280" rx="8" fill="#0f172a"/>
          <!-- Step 1: Pre-Coding Review -->
          <rect x="30" y="40" width="210" height="200" rx="8" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
          <text x="135" y="70" fill="#60a5fa" font-size="13" font-weight="bold" text-anchor="middle">1. مراجعة ما قبل الكود</text>
          <text x="135" y="105" fill="#cbd5e1" font-size="11" text-anchor="middle">مطابقة FEATURE_BRIEF</text>
          <text x="135" y="135" fill="#94a3b8" font-size="11" text-anchor="middle">فحص DESIGN.md</text>
          <text x="135" y="165" fill="#94a3b8" font-size="11" text-anchor="middle">إعادة استخدام المكونات</text>
          <text x="135" y="200" fill="#34d399" font-size="10" font-weight="bold" text-anchor="middle">منع إعادة اختراع العجلة</text>

          <!-- Arrow 1 -->
          <line x1="240" y1="140" x2="280" y2="140" stroke="#3b82f6" stroke-width="2"/>

          <!-- Step 2: Implementation & Code -->
          <rect x="280" y="40" width="220" height="200" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
          <text x="390" y="70" fill="#fbbf24" font-size="13" font-weight="bold" text-anchor="middle">2. التدقيق الفني للمكون</text>
          <text x="390" y="105" fill="#cbd5e1" font-size="11" text-anchor="middle">فحص التباين WCAG AA</text>
          <text x="390" y="135" fill="#94a3b8" font-size="11" text-anchor="middle">هدف لمس تدريبي 44px</text>
          <text x="390" y="165" fill="#94a3b8" font-size="11" text-anchor="middle">الحالات: Hover, Active, Focus</text>
          <text x="390" y="200" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">دعم RTL والتجاوب</text>

          <!-- Arrow 2 -->
          <line x1="500" y1="140" x2="540" y2="140" stroke="#f59e0b" stroke-width="2"/>

          <!-- Step 3: Verified Component -->
          <rect x="540" y="40" width="230" height="200" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
          <text x="655" y="70" fill="#34d399" font-size="13" font-weight="bold" text-anchor="middle">3. تقرير للمراجعة</text>
          <text x="655" y="105" fill="#cbd5e1" font-size="11" text-anchor="middle">docs/UI_UX_PRO_MAX_AUDIT.md</text>
          <text x="655" y="135" fill="#94a3b8" font-size="11" text-anchor="middle">PASS / FAIL / NOT RUN</text>
          <text x="655" y="165" fill="#94a3b8" font-size="11" text-anchor="middle">تعديلات Tailwind الدقيقة</text>
          <text x="655" y="200" fill="#34d399" font-size="10" font-weight="bold" text-anchor="middle">الاعتماد بعد التحقق</text>
        </svg>
    </div>
    <section aria-label="شرح مخطط مراجعة تجربة المستخدم" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>قبل الكود راجع FEATURE_BRIEF وDESIGN.md والمكونات الموجودة، وسجّل ما تحتاجه بدل تغيير الهوية المعتمدة دون قرار.</li><li>بعد التنفيذ قِس التباين والحالات والاتجاه والتجاوب وأهداف اللمس وفق قواعد المشروع (44px هدف تدريبي هنا). افصل الفحص اليدوي عن الآلي وسجّل ما لم يُفحَص.</li><li>في تقرير UI/UX Pro Max دوّن المتوقع والمرصود والملاحظات وإعادة التحقق. لا تعتبر التقرير اعتمادًا أو إذنًا بالدمج؛ يلزم تحقق المعايير ومراجعة صاحب القرار.</li></ol></section>
  </div>

  <!-- 4. Prompts and Practical BorrowHub Example -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. برومبت المراجعة ومثال عملي من مشروع BorrowHub</h3>

    <!-- PROMPT 25 -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 25 — UI/UX Pro Max Review Before Coding</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Use the installed ui-ux-pro-max skill.
Review the approved FEATURE_BRIEF, DESIGN.md, relevant Stitch designs
and existing shared UI components. Recommend the best project-specific
layout, component reuse, typography, spacing, responsiveness,
accessibility and interaction patterns.
Do not replace approved identity or modify files yet.</code></pre>
    </div>

    <p class="leading-7 text-[var(--text-muted)]">الجدول التالي نموذج تعليمي لكتابة الملاحظات؛ حالات PASS وFIXED فيه أمثلة لا نتائج فحص فعلية لمشروع الطالب. ابدأ تقريرك بـ Not Run، ثم سجل دليل القياس ونتيجة فحصك. استعمال المهارة مشروط بتوفرها في وكيلك؛ يمكن إجراء المراجعة يدويًا بالقائمة نفسها.</p>
    <!-- Practical Audit Example -->
    <div class="table-container my-4">
      <h4 class="font-bold text-[var(--text-main)] mb-2">نموذج تقرير مراجعة مكون بطاقة المعدة (docs/UI_UX_PRO_MAX_AUDIT.md)</h4>
      <table class="data-table">
        <thead>
          <tr>
            <th>عنصر الفحص</th>
            <th>الحالة</th>
            <th>الملاحظة الهندسية</th>
            <th>الإجراء التصحيحي المعتمد</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>ألوان شارات التوفر</td>
            <td><span class="text-emerald-500 font-bold">PASS</span></td>
            <td>استخدام توكنز <code>DESIGN.md</code> المعتمدة للحالات</td>
            <td>لا يلزم تعديل</td>
          </tr>
          <tr>
            <td>زر طلب الاستعارة</td>
            <td><span class="text-amber-500 font-bold">FIXED</span></td>
            <td>الارتفاع الأولي كان 36px مما يخالف معيار اللمس للهواتف</td>
            <td>تعديل الكلاس إلى <code>min-h-[44px] px-4 py-2.5</code></td>
          </tr>
          <tr>
            <td>تباين نص الوصف</td>
            <td><span class="text-amber-500 font-bold">FIXED</span></td>
            <td>نص فاتح على خلفية بيضاء؛ يلزم تحديد زوج ألوان sRGB المطبق وقياسه.</td>
            <td>اقتراح توكن نص أغمق في الوضع الفاتح وآخر مناسب للداكن، ثم قياس كل زوج فعليًا؛ لا تعتمد رقمًا من اسم الكلاس.</td>
          </tr>
          <tr>
            <td>مؤشر التركيز للوحة المفاتيح</td>
            <td><span class="text-amber-500 font-bold">FIXED</span></td>
            <td>غياب مؤشر التركيز عند التنقل بزر Tab</td>
            <td>إضافة <code>focus-visible:ring-2 focus-visible:ring-emerald-500</code></td>
          </tr>
          <tr>
            <td>تجاوب الشبكة على الموبايل</td>
            <td><span class="text-emerald-500 font-bold">PASS</span></td>
            <td>عمود واحد على 390px، وعمودان على 768px، وثلاثة على 1024px</td>
            <td>انعدام أي تمرير أفقي</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 36: SPEC KIT (تنظيم المواصفات وتطوير الميزات بـ Spec Kit)
 * Sequence Position: 36
 * ========================================================================= */
export const topic36SpecKitHtml = `
<section id="topic-36-spec-kit" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 36 · منهجية المواصفات والتنفيذ</span>
    <span class="step-pill">التطوير القائم على المواصفات ودستور المشروع</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">تنظيم المواصفات وتطوير الميزات بـ Spec Kit</h2>
      <div class="step-subtitle">منهجية التطوير القائم على المواصفات: الدستور، التخصيص، التوضيح، التخطيط، والمهام</div>
    </div>
  </div>

  <!-- 1. Philosophy of Specification-Driven Development -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. فلسفة التطوير القائم على المواصفات (Specification-Driven Development)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      عندما يعمل المطور مع وكيل ذكاء اصطناعي، فإن أكبر خطر يهدد المشروع هو <strong>«الغموض الصامت»</strong>: حالات يواجه فيها الوكيل تفاصيل غير محسومة، فيقوم باختراع منطق عمل عشوائي من تلقاء نفسه ليمضي في البرمجة!
      أداة <strong>GitHub Spec Kit</strong> جاءت لحل هذه المعضلة جذرياً عبر فرض حلقة عمل منضبطة ترتكز على مبدأ صارم: <em>«لا كود قبل اكتمال المواصفة، وتوضيح الغموض، وفحص الاتساق»</em>.
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">📋</span>
        <span>ما هو دستور المشروع (Constitution)؟</span>
      </div>
      <p class="leading-7">
        دستور المشروع هو وثيقة قواعد هندسية صارمة يُنشئها أو يحدّثها أمر <code>/speckit-constitution</code> في مسار Spec Kit الافتراضي <code dir="ltr">.specify/memory/constitution.md</code>. ملف <code dir="ltr">docs/rules/frontend.md</code> مرجع خاص بالمشروع إن أنشأته، وليس مسار الدستور الافتراضي. يلزم هذا الدستور الوكيل البرمجي بعدم استخدام <code>any</code>، والالتزام الصارم بتوكنز <code>DESIGN.md</code>، وتغطية حالات التحميل والخطأ والفراغ في كل مكون، وعدم التطرق لأي كود خادم خارج النطاق.
      </p>
    </div>
  </div>

  <!-- 2. Verified vs Official Sources -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. مراجعة الأداة ومتطلباتها مقابل المصادر الرسمية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      التزاماً بمعايير القبول ومراجعة الأوامر مقابل المصادر الرسمية:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>المصدر الرسمي المعتمد:</strong> <a href="https://github.com/github/spec-kit" target="_blank" rel="noopener noreferrer" class="text-blue-500 underline font-mono">https://github.com/github/spec-kit</a></li>
      <li><strong>الأداة الرسمية:</strong> <code>specify-cli</code> المطورة من GitHub.</li>
      <li><strong>المتطلبات التقنية:</strong> Python وأداة <code>uv</code> في المثال. راجع الحد الأدنى للإصدار في <a href="https://github.github.io/spec-kit/installation.html" class="underline">دليل التثبيت الرسمي</a>.</li>
      <li><strong>حالة التحقق:</strong> <span class="rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 px-2 py-0.5 text-xs font-bold">رُوجعت الوثائق الرسمية؛ لم نُشغّل التثبيت في هذا الدرس</span></li>
    </ul>

    <!-- Warning about Pre-init commit -->
    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>تحذير إلزامي: احفظ عملك بنسخة Git Commit قبل التهيئة!</span>
      </div>
      <p class="leading-7">
        قبل التهيئة في مشروع قائم، راجع <code>git status</code> واحفظ الملفات المقصودة في <code>git commit</code> أو خذ نسخة احتياطية. الـ commit يمكّنك من مراجعة التغييرات بعد التهيئة، لكنه لا يمنع الاستبدال ولا يحفظ الملفات غير المتتبعة. أبقِ الأسرار خارج Git. إذا ظهرت رسالة دمج لملفات موجودة، اقرأها قبل الموافقة.
      </p>
    </div>

    <!-- Code Snippet: Spec Kit Installation & Setup -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">أوامر التثبيت والتهيئة الرسمية (Official Spec Kit CLI)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الأوامر';},2000);})" aria-label="نسخ الأوامر">نسخ الأوامر</button>
      </div>
      <pre class="code-content"><code># 1. تثبيت أداة specify-cli الرسمية عبر uv
uv tool install specify-cli

# 2. التأكد من إصدار الأداة وتثبيتها بنجاح
specify version

# 3. مثال تكامل Antigravity؛ تحقق من specify init --help ودليل الإصدار أولًا
specify init --here --integration agy

# لمستخدمي Windows PowerShell يمكن إضافة خيار السكربت:
# specify init --here --integration agy --script ps</code></pre>
    </div>
  </div>

  <!-- 3. Spec Kit Lifecycle & Slash Commands -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. دورة حياة تطوير الميزات بـ Slash Commands</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تُدار كل ميزة في مسار الفرونت إند عبر سلسلة أوامر <strong>Slash Commands</strong> متتالية داخل محادثة وكيل البرمجة.
      <strong class="text-red-500">تنبيه هام:</strong> شغّل كل أمر بشكل منفصل وتأكد من اكتمال مخرجه، ولا ترسل جميع الأوامر دفعة واحدة كأنها أمر طرفية مجمع!
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الأمر التدريجي</th>
            <th>المرحلة الهندسية</th>
            <th>ماذا يطلب من الوكيل؟</th>
            <th>المخرج التوثيقي الناتج</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>/speckit-constitution</code></td>
            <td>دستور المشروع</td>
            <td>تثبيت قواعد الفرونت إند الصارمة (TypeScript, Tailwind, A11y, Mock Data)</td>
            <td><code dir="ltr">.specify/memory/constitution.md</code></td>
          </tr>
          <tr>
            <td><code>/speckit-specify</code></td>
            <td>تخصيص الميزة</td>
            <td>تحديد أهداف وسلوكيات وحالات ميزة واحدة فقط، مع عزل أي عمل خارج النطاق</td>
            <td><code>specs/001-equipment-browsing/spec.md</code></td>
          </tr>
          <tr>
            <td><code>/speckit-clarify</code></td>
            <td>توضيح الغموض</td>
            <td>استخراج أي نقاط غامضة وحسمها بالرجوع لـ PRD وDESIGN.md دون تخمين</td>
            <td>تحديث <code>spec.md</code> وحسم الأسئلة</td>
          </tr>
          <tr>
            <td><code>/speckit-plan</code></td>
            <td>التخطيط الفني للميزة</td>
            <td>تخطيط المسارات، وهياكل المكونات، وعقود البيانات التمثيلية للميزة</td>
            <td><code>specs/001-equipment-browsing/plan.md</code></td>
          </tr>
          <tr>
            <td><code>/speckit-tasks</code></td>
            <td>تفكيك المهام</td>
            <td>تقسيم الميزة إلى مهام ذرية صغيرة مرتبة حسب الاعتماديات ومعايير القبول</td>
            <td><code>specs/001-equipment-browsing/tasks.md</code></td>
          </tr>
          <tr>
            <td><code>/speckit-analyze</code></td>
            <td>تحليل الاتساق</td>
            <td>قراءة المواصفة والخطة والمهام ورصد التعارضات دون تعديل الملفات</td>
            <td>تقرير اتساق واقتراحات تحتاج مراجعة قبل البدء</td>
          </tr>
          <tr>
            <td><code>/speckit-implement</code></td>
            <td>التنفيذ التدريجي</td>
            <td>تنفيذ مهمة واحدة فقط من tasks.md والتوقف الفوري لإجراء الفحص</td>
            <td>كود المكون واجتياز الفحص</td>
          </tr>
          <tr>
            <td><code>/speckit-converge</code></td>
            <td>مطابقة الإغلاق</td>
            <td>بعد التنفيذ: قارن الكود بالمواصفة والخطة والمهام، وأضف مهام للفجوات دون تعديل الكود</td>
            <td>تقرير الفحص، وإضافة مهام إلى tasks.md عند اكتشاف فجوات</td>
          </tr>
        </tbody>
      </table>
    </div>

    <section id="spec-kit-analysis-example" aria-labelledby="spec-kit-analysis-example-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
      <h4 id="spec-kit-analysis-example-title" class="text-lg font-black">مثال: المواصفة طلبت زر إعادة المحاولة، وين راح من المهام؟</h4>
      <p class="mt-2 leading-7">مثال افتراضي لفهرس BorrowHub: في <code dir="ltr">spec.md</code> لازم يظهر زر إعادة المحاولة إذا فشل تحميل المعدات. <code dir="ltr">plan.md</code> يصف واجهة الخطأ، لكن <code dir="ltr">tasks.md</code> يغطي التحميل والنجاح فقط.</p>
      <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7">
        <li><strong>قبل الكود:</strong> <code dir="ltr">Analyze</code> يبلغ عن المهمة المفقودة ولا يحرّر الملفات. راجع المتطلب المعتمد ثم حدّث المهام في خطوة منفصلة وأعد الفحص.</li>
        <li><strong>بعد الكود:</strong> إذا كُتبت المهمة ولم يظهر الزر، <code dir="ltr">Converge</code> قد يسجل مهمة متبقية في <code dir="ltr">tasks.md</code>، لكنه لا يضيف الزر للكود.</li>
      </ol>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold">متى نسجّل إن الشرط تحقق؟</summary>
        <p class="text-sm leading-7">جرّب حالة فشل التحميل، شغّل الزر بالكيبورد، وتحقق أن الواجهة تحاول التحميل مرة ثانية. تقرير الاتساق لا يُغني عن اختبار السلوك. وإذا استخدمت بيانات تمثيلية، سجّل أن الفحص واجهة فقط.</p>
      </details>
      <p class="mt-3 text-xs leading-6"><a href="https://github.github.io/spec-kit/reference/agentic-sdd.html" class="underline">مرجع مراحل Spec Kit الرسمي</a> · <a href="https://github.github.com/spec-kit/integrations/agy.html" class="underline">طريقة الاستدعاء مع Antigravity</a>. الشرطة في الأوامر المعروضة تناسب تركيب Antigravity الموثق؛ تحقق من الصيغة المدعومة في وكيلك.</p>
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="spec-change-impact-example">
      <h4 id="spec-change-impact-example" class="text-lg font-black">مثال: تغيّر شرط بعد اعتماد الخطة، هل نكمل المهام القديمة؟</h4>
      <p class="mt-2 leading-7">في سيناريو تدريبي مستقل، نخطط لبحث كتالوج BorrowHub على <code dir="ltr">/equipment</code>. الشرط التالي افتراضي لطريقة مسح فلتر التصنيف، وليس قرارًا جديدًا في PRD الحقيقي. افترض أن وثائق الميزة كانت متسقة في النسخة V1، والآن اقترح المراجع تغييرًا محددًا.</p>
      <div class="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 leading-7">
          <h5 class="font-bold">المواصفة V1 · المعتمدة سابقًا</h5>
          <p>مسح التصنيف يمسح التصنيف وكلمة البحث معًا. معيار القبول التدريبي <bdi dir="ltr">AC-01</bdi> يتوقع عودة كل المعدات.</p>
        </div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 leading-7">
          <h5 class="font-bold">المقترح V2 · تغيير واحد</h5>
          <p>مسح التصنيف يمسح التصنيف فقط، ويبقي كلمة البحث المكتوبة. يتغير المتوقع لنفس <bdi dir="ltr">AC-01</bdi> بعد اعتماد التغيير.</p>
        </div>
      </div>
      <p class="mt-3 leading-7">استخدم نفس البيانات التمثيلية في المقارنتين: <bdi dir="ltr">BH-01</bdi> كاميرا في تصنيف التصوير، <bdi dir="ltr">BH-02</bdi> كاميرا في تصنيف التدريب، <bdi dir="ltr">BH-03</bdi> حامل في تصنيف التصوير. ابدأ بكلمة «كاميرا» وتصنيف «التصوير». افترض أن سجل فحص V1 يبين ظهور المعدات الثلاث بعد مسح التصنيف. هل تكفي هذه النتيجة إذا وافق مالك الميزة على V2؟</p>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف أثر التغيير على المواصفة والخطة والاختبار</summary>
        <ul class="list-disc ps-6 space-y-2 leading-7">
          <li><strong>قبل الموافقة:</strong> V2 مقترح فقط. لا تغيّر سلوك الميزة ولا تحذف اختبار V1. سجل سؤال القرار وحدد من يعتمد التغيير.</li>
          <li><strong>بعد موافقة المالك المفترضة:</strong> حدّث <code dir="ltr">spec.md</code> ومعيار <bdi dir="ltr">AC-01</bdi> واربطهما بمرجع القرار؛ إذا بقيت <code dir="ltr">plan.md</code> و<code dir="ltr">tasks.md</code> على V1 فالخطة ليست جاهزة للتنفيذ.</li>
          <li><strong>راجع الأثر:</strong> حدّث وصف معالج مسح التصنيف في <code dir="ltr">plan.md</code> ومهمة <bdi dir="ltr">T-03</bdi> في <code dir="ltr">tasks.md</code> واختبار قبولها <bdi dir="ltr">TEST-01</bdi>. أعد تحليل الاتساق واعتماد النطاق قبل تنفيذ تلك المهمة. لا تعِد إنشاء كل المهام ولا تغيّر بيانات المشروع بلا سبب.</li>
          <li><strong>دليل V2 المطلوب:</strong> بعد نفس الخطوات، المتوقع بقاء «كاميرا» وإزالة التصنيف وظهور <bdi dir="ltr">BH-01</bdi> و<bdi dir="ltr">BH-02</bdi> فقط، لا <bdi dir="ltr">BH-03</bdi>. نتيجة V1 تبقى دليلًا تاريخيًا للنسخة السابقة وليست دليل نجاح V2.</li>
          <li>رابط تفاصيل المعدة لم يتغير في هذا المثال؛ راجع اعتماديته وحدد فحص الرجوع اللازم بدل اعتبار جميع الاختبارات قد نجحت للنسخة الجديدة. في هذا السيناريو <strong>V2 لم يُشغّل بعد</strong>، ولا يوجد ربط خادم أو قاعدة بيانات.</li>
        </ul>
      </details>
      <p class="mt-3 leading-7">جرّب نفس المراجعة على ميزة مشروعك. انسخ السجل الفارغ التالي إلى وثائقها، مثل <code dir="ltr">docs/SPEC_CHANGE_REVIEW.md</code> (اسم مقترح وليس ملفًا يولّده Spec Kit تلقائيًا). لا تملأه بنتائج المثال؛ اكتب الأدلة الحقيقية بعد كل خطوة.</p>
      <div class="code-container my-4" dir="ltr">
        <div class="code-header"><span class="code-lang">SPEC_CHANGE_REVIEW.md</span><button class="copy-btn" type="button" aria-label="نسخ سجل مراجعة تغيير المواصفة">نسخ القالب</button></div>
        <pre class="code-content"><code># Feature change review
- Feature / change ID:
- Proposal and reason:
- Approval status / decision reference:
- Previous spec revision / new spec revision:
- Changed acceptance criterion (old / new):
- Affected plan sections:
- Affected task IDs / dependencies:
- Historical evidence / revision:
- New test input / expected result:
- Regression checks and unaffected scope:
- Consistency review / approval:
- Observed result / tested build:
- Status: Not Run
- Remaining questions:</code></pre>
      </div>
      <p class="mt-2 text-sm leading-7">النسخة المنشورة من سجل الاختبار هي دليل ما شُغّل على نسخة محددة. لا يعتبر نسخ القالب أو تكرار أمر Analyze إثباتًا لسلوك الواجهة. <a href="/learn/frontend-architecture-planning#frontend-task-readiness-example" class="underline">راجع مثال جاهزية المهام في الموضوع 34</a> ثم <a href="/learn/frontend-incremental-implementation" class="underline">انتقل إلى التنفيذ التدريجي (37)</a>.</p>
      <!-- reader-example-return:spec-change-impact-example -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="spec-trace-local-lab">
      <h4 id="spec-trace-local-lab" class="text-lg font-black">مختبر محلي: تتبّع المعيار من المواصفة إلى دليل الفحص</h4>
      <p class="mt-2 leading-7">كمّل سيناريو البحث التدريبي السابق بعد اعتماد V2 افتراضيًا. كلا الميزتين <bdi dir="ltr">catalog</bdi> و<bdi dir="ltr">profile</bdi> قد تستخدمان الرقم <bdi dir="ltr">AC-01</bdi>؛ الرقم وحده ما بكفّي. نحتاج هوية الميزة والمعيار ونسخة المواصفة معًا، ثم نسخة البناء عند مراجعة دليل الاختبار.</p>
      <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>spec_trace_lab.py</code></bdi> في مجلد تدريب مستقل، وشغّل <bdi dir="ltr"><code>python spec_trace_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). كل القيم سجلات اصطناعية في الذاكرة؛ هذا نموذج تعليمي صغير وليس محلّل Spec Kit الحقيقي، ولا يقرأ المستودع أو يشغّل أداة أو يختبر كتالوجًا فعليًا. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · spec_trace_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تتبع المواصفة">نسخ</button></div>
        <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Synthetic trace records, not actual product tests.
current = ("catalog", "AC-01", "V2")
old = ("catalog", "AC-01", "V1")
other = ("profile", "AC-01", "V2")
build = "demo-B"

def review(plan, tasks, report):
    if current not in plan:
        return ("missing-current-plan", "not-evaluated")
    if current not in tasks:
        return ("missing-current-task", "not-evaluated")

    # Matching keys are only a structural trace, not approval.
    if report is None:
        result = "not-recorded"
    elif report["key"] != current:
        result = "different-criterion-or-revision"
    elif report["build"] != build:
        result = "different-build"
    elif report["observed"] == report["expected"]:
        result = "recorded-match"
    else:
        result = "recorded-mismatch"
    return ("trace-present", result)

matching = {
    "key": current, "build": build,
    "expected": ("BH-01", "BH-02"),
    "observed": ("BH-01", "BH-02"),
}
cases = [
    ("No plan", [], [current], None,
     ("missing-current-plan", "not-evaluated")),
    ("No task", [current], [], None,
     ("missing-current-task", "not-evaluated")),
    ("Other feature", [current], [other], None,
     ("missing-current-task", "not-evaluated")),
    ("Old task", [current], [old], None,
     ("missing-current-task", "not-evaluated")),
    ("No report", [current], [current], None,
     ("trace-present", "not-recorded")),
    ("Old report", [current], [current],
     {**matching, "key": old},
     ("trace-present", "different-criterion-or-revision")),
    ("Other build", [current], [current],
     {**matching, "build": "demo-A"},
     ("trace-present", "different-build")),
    ("Mismatch", [current], [current],
     {**matching, "observed": ("BH-01", "BH-02", "BH-03")},
     ("trace-present", "recorded-mismatch")),
    ("Match", [current], [current], matching,
     ("trace-present", "recorded-match")),
]
for name, plan, tasks, report, expected in cases:
    result = review(plan, tasks, report)
    assert result == expected
    print(name, *result, "product-test=not-run")</code></pre>
      </div>
      <p class="mt-2 leading-7"><strong>المتوقع:</strong> أربع حالات فيها رابط الخطة أو المهمة الحالية ناقص، وخمس حالات فيها <bdi dir="ltr">trace-present</bdi> لكن سجل الفحص مفقود أو متعلق بمعيار/نسخة أو بناء مختلف أو نتيجة لا تطابق المتوقع أو تطابقه. حتى <bdi dir="ltr">recorded-match</bdi> يصف مقارنة سجل اصطناعي، وليس نجاح كتالوجك. كل سطر ينتهي بـ <bdi dir="ltr">product-test=not-run</bdi>.</p>
      <p class="mt-2 leading-7">جرّب تغيير <bdi dir="ltr">observed</bdi> في الحالة الأخيرة إلى ثلاث معدات؛ سيفشل التحقق منها لأن المتوقع في قائمة الحالات ما زال «مطابق». لا تغيّر التوقع فقط حتى يمر الاختبار؛ اكتب لماذا اختلفت النتيجة. في مشروعك ارجع إلى <bdi dir="ltr"><code>spec.md</code></bdi> و<bdi dir="ltr"><code>plan.md</code></bdi> و<bdi dir="ltr"><code>tasks.md</code></bdi> وتحقق من معنى المعيار وموافقة المراجع ومصدر المدخلات والمشاهدة على البناء نفسه. وجود روابط متطابقة لا يثبت الاتساق الدلالي أو صحة تنفيذ السلوك.</p>
      <p class="mt-2 text-sm leading-7"><a href="#spec-change-impact-example" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لسجل مراجعة تغيير المواصفة الفارغ</a> وسجّل نتيجة فحصك الحقيقي أو «لم يُنفّذ».</p>
      <!-- reader-example-return:spec-trace-local-lab -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="spec-acceptance-matrix-proof">
      <h4 id="spec-acceptance-matrix-proof" class="text-lg font-black">مختبر Spec Kit: سجل الاختبار أخضر، بس هل المتوقع صحيح؟</h4>
      <p class="mt-2 leading-7">وجود معرّف معيار قبول في الخطة والمهمة والتقرير خطوة أولى؛ أحيانًا للمعيار الواحد عدة حالات أساسية وسالبة. لو كتبنا ثلاث نتائج لنفس الحالة أو عدّلنا المشاهدة والمتوقع معًا، قد يبدو التقرير متسقًا لكنه لا يغطي المعيار الأصلي. في هذا التمرين نفترض مصفوفة معتمدة من ثلاثة سيناريوهات لقراءة قائمة تدريبية، ليست قواعد API أو سياسة إعادة المحاولة في BorrowHub.</p>
      <div class="my-3 grid gap-2 sm:grid-cols-3">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">initial-ok</bdi></strong><p class="mt-1 text-sm">تحميل أول ناجح: محاولة 1، ready.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">retry-ok</bdi></strong><p class="mt-1 text-sm">بعد فشل الأول، محاولة يدوية ثانية ناجحة: 2، ready.</p></div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">retry-fails</bdi></strong><p class="mt-1 text-sm">المحاولة اليدوية الثانية تفشل: 2، error.</p></div>
      </div>
      <p class="leading-7">المصفوفة الأصلية مصدر المتوقع؛ سجل الاختبار لا يملك صلاحية تغييره. نفترض أن هوية الميزة والنسخة والبناء سبق التحقق منها وفق المختبر السابق، ونفحص هنا تغطية الحالات والقيم وحالة تنفيذ كل حالة في سجل تدريبي. اتفقنا على مراجعة تشغيل واحد RUN-07؛ يجب ربط كل مشاهدة بذلك التشغيل، لا يكفي عنوان التقرير أو تطابق القيمة. تجميع تشغيلات متعددة يحتاج سياسة ومراجع صريحة مختلفة. وجود قيمة تطابق المتوقع لا يكفي: لو كان سجل الحالة يقول Not Run أو Blocked، فالنسخة المنسوخة من النتيجة لا تتحول إلى دليل. في المثال نفترض أن حالة التنفيذ سُجلت من مصدر مراجَع، لا نحاول إثبات صحة ذلك المصدر آليًا. نضيف أيضًا ترتيب خطوات الحالة المرصودة: بدء القراءة، ثم فشل المحاولة الأولى، ثم اختيار إعادة المحاولة يدويًا. عدد المحاولات والنتيجة وحدهما لا يثبتان أن المستخدم هو الذي أعاد المحاولة أو أن الفشل سبقها. في هذا التمرين نقارن قائمة أحداث مختصرة مُعدّة يدويًا، لا نستنتج الأحداث من عدد المحاولات ولا نفحص سجلات مشروع أو أوقات تنفيذ فعلية. عدد المحاولات يتبع هذه العينة للقراءة اليدوية؛ لا يعني إعادة طلب كتابة تلقائيًا أو صلاحية استدعاء خدمة.</p>
      <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>spec_acceptance_matrix_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python spec_acceptance_matrix_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). توقّع الحالات العشرين. الملاحظات والنتائج مصطنعة في الذاكرة، لا محلل Spec Kit ولا تشغيل منتج فعلي.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · spec_acceptance_matrix_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مصفوفة شروط القبول">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from collections import Counter

EXPECTED_RUN = "RUN-07"

# Approved *for this fictional exercise*, not actual Spec Kit output.
APPROVED = {
    "initial-ok": (1, "ready"),
    "retry-ok": (2, "ready"),
    "retry-fails": (2, "error"),
}
APPROVED_STEPS = {
    "initial-ok": ("initial-read",),
    "retry-ok": ("initial-read", "first-error", "manual-retry"),
    "retry-fails": ("initial-read", "first-error", "manual-retry"),
}


def review(rows):
    counts = Counter(row["case"] for row in rows)
    issues = []
    for case in sorted(APPROVED.keys() - counts.keys()):
        issues.append("missing:" + case)
    for case in sorted(counts.keys() - APPROVED.keys()):
        issues.append("unexpected:" + case)
    for case, count in sorted(counts.items()):
        if count &gt; 1:
            issues.append("duplicate:" + case)
    for row in rows:
        case = row["case"]
        if case not in APPROVED or counts[case] != 1:
            continue
        want = APPROVED[case]
        if row["expected"] != want:
            issues.append("expectation-drift:" + case)
        execution = row.get("execution")
        if execution != "observed":
            # A value alone cannot establish a recorded run.
            reason = execution if execution in ("not-run", "blocked") else "execution-unconfirmed"
            issues.append(reason + ":" + case)
            if row["observed"] is not None:
                issues.append("unverified-observation:" + case)
            continue
        run_id = row.get("run_id")
        if run_id is None:
            issues.append("run-unconfirmed:" + case)
            continue
        if run_id != EXPECTED_RUN:
            issues.append("wrong-run:" + case)
            continue
        trace = row.get("trace")
        if trace is None:
            issues.append("steps-unconfirmed:" + case)
        elif trace != APPROVED_STEPS[case]:
            issues.append("steps-mismatch:" + case)
        if row["observed"] is None:
            issues.append("observation-missing:" + case)
        elif row["observed"] != want:
            issues.append("observed-mismatch:" + case)
    return ("NEEDS_REVIEW", issues) if issues else ("MATCHES_FIXTURE", [])


def record(case, expected, observed, execution="observed", run_id="RUN-07", trace=None):
    # Execution labels are synthetic input evidence, not proof of real runs.
    return {"case": case, "expected": expected, "observed": observed,
            "execution": execution, "run_id": run_id, "trace": trace}


# Hand-written synthetic observations; record() never infers trace from case.
initial_steps = ("initial-read",)
manual_steps = ("initial-read", "first-error", "manual-retry")
initial = record("initial-ok", (1, "ready"), (1, "ready"), trace=initial_steps)
ok = record("retry-ok", (2, "ready"), (2, "ready"), trace=manual_steps)
fails = record("retry-fails", (2, "error"), (2, "error"), trace=manual_steps)
cases = [
    ("complete", [initial, ok, fails], []),
    ("missing", [initial, ok], ["missing:retry-fails"]),
    ("same-count", [initial, initial, ok],
     ["missing:retry-fails", "duplicate:initial-ok"]),
    ("extra", [initial, ok, fails, record("extra", (1, "ready"), (1, "ready"))],
     ["unexpected:extra"]),
    ("self-consistent-wrong", [initial, record("retry-ok", (2, "error"), (2, "error"), trace=manual_steps), fails],
     ["expectation-drift:retry-ok", "observed-mismatch:retry-ok"]),
    ("wrong-expectation-only", [initial, record("retry-ok", (2, "error"), (2, "ready"), trace=manual_steps), fails],
     ["expectation-drift:retry-ok"]),
    ("wrong-attempt-count", [initial, ok, record("retry-fails", (2, "error"), (1, "error"), trace=manual_steps)],
     ["observed-mismatch:retry-fails"]),
    ("unobserved", [initial, record("retry-ok", (2, "ready"), None, "not-run"), fails],
     ["not-run:retry-ok"]),
    ("not-run-with-copied-value",
     [initial, record("retry-ok", (2, "ready"), (2, "ready"), "not-run", trace=manual_steps), fails],
     ["not-run:retry-ok", "unverified-observation:retry-ok"]),
    ("blocked", [initial, record("retry-ok", (2, "ready"), None, "blocked"), fails],
     ["blocked:retry-ok"]),
    ("execution-unknown", [initial, {k: v for k, v in ok.items() if k != "execution"}, fails],
     ["execution-unconfirmed:retry-ok", "unverified-observation:retry-ok"]),
    ("observed-without-value", [initial, record("retry-ok", (2, "ready"), None, trace=manual_steps), fails],
     ["observation-missing:retry-ok"]),
    ("prior-run-matching-value",
     [initial, record("retry-ok", (2, "ready"), (2, "ready"), run_id="RUN-06", trace=manual_steps), fails],
     ["wrong-run:retry-ok"]),
    ("prior-run-conflicting-value",
     [initial, record("retry-ok", (2, "ready"), (2, "error"), run_id="RUN-06", trace=manual_steps), fails],
     ["wrong-run:retry-ok"]),
    ("run-unconfirmed", [initial, {k: v for k, v in ok.items() if k != "run_id"}, fails],
     ["run-unconfirmed:retry-ok"]),
    ("automatic-instead-of-manual",
     [initial, record("retry-ok", (2, "ready"), (2, "ready"),
                      trace=("initial-read", "first-error", "auto-retry")), fails],
     ["steps-mismatch:retry-ok"]),
    ("first-error-not-observed",
     [initial, record("retry-ok", (2, "ready"), (2, "ready"),
                      trace=("initial-read", "manual-retry")), fails],
     ["steps-mismatch:retry-ok"]),
    ("wrong-step-order",
     [initial, record("retry-ok", (2, "ready"), (2, "ready"),
                      trace=("initial-read", "manual-retry", "first-error")), fails],
     ["steps-mismatch:retry-ok"]),
    ("trace-missing",
     [initial, record("retry-ok", (2, "ready"), (2, "ready")), fails],
     ["steps-unconfirmed:retry-ok"]),
    ("trace-empty",
     [initial, record("retry-ok", (2, "ready"), (2, "ready"), trace=()), fails],
     ["steps-mismatch:retry-ok"]),
]
for name, rows, reasons in cases:
    result = review(rows)
    expected = ("NEEDS_REVIEW", reasons) if reasons else ("MATCHES_FIXTURE", [])
    assert result == expected, (name, result, expected)
    print(name, result[0], ",".join(result[1]) or "-", "product-test=not-run")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن عدد الحالات ومصدر المتوقع</summary>
        <ul class="space-y-2 text-sm leading-7">
          <li><bdi dir="ltr">complete</bdi>: الحالات الثلاث متطابقة مع المرجع التدريبي فقط. <bdi dir="ltr">missing</bdi>: حالة مطلوبة غائبة. <bdi dir="ltr">same-count</bdi>: عدد الصفوف نفسه (ثلاثة) لكن حالة مكررة وأخرى غائبة؛ لا يكفي العدد.</li>
          <li><bdi dir="ltr">extra</bdi>: حالة إضافية غير معروفة في هذه المصفوفة. قد تكون اقتراحًا لفحص جديد، لا تعتمدها كبديل لحالة مطلوبة.</li>
          <li><bdi dir="ltr">self-consistent-wrong</bdi>: المتوقع المكتوب والمرصود كلاهما error، لكن المرجع المعتمد للحالة retry-ok يتوقع ready. يظهر انحراف المتوقع ومخالفة المشاهدة معًا رغم تطابق تقرير الاختبار مع نفسه.</li>
          <li><bdi dir="ltr">wrong-expectation-only</bdi>: المشاهدة تطابق المرجع لكن نص المتوقع في التقرير مخالف. أصلح الربط بعد المراجعة؛ لا تغيّر المشاهدة. <bdi dir="ltr">wrong-attempt-count</bdi>: حالة الخطأ متطابقة لكن عدد المحاولات غلط.</li>
          <li><bdi dir="ltr">unobserved</bdi>: الحالة مسجّلة لم تُنفّذ ولا توجد مشاهدة. ليست نجاحًا أو فشل سلوك مؤكدًا. <bdi dir="ltr">not-run-with-copied-value</bdi>: قيمة ready المنسوخة تطابق المرجع، لكن التنفيذ مسجّل Not Run؛ نحتفظ بالقيمة غير المتحققة منفصلة ولا نعتمدها.</li>
          <li><bdi dir="ltr">blocked</bdi>: عائق منع تنفيذ الحالة. وثّق العائق بدل وصف السلوك بأنه فشل. <bdi dir="ltr">execution-unknown</bdi>: حالة التنفيذ مفقودة؛ لا نفترض أنه نُفّذ أو لم يُنفّذ من وجود القيمة. <bdi dir="ltr">observed-without-value</bdi>: السجل يقول إن هناك تنفيذًا مرصودًا لكن المشاهدة غائبة؛ راجع الدليل بدل اعتماد النتيجة.</li>
          <li><bdi dir="ltr">prior-run-matching-value</bdi>: سجل retry-ok من RUN-06 يحمل ready مطابقًا، لكن التشغيل المطلوب RUN-07. <bdi dir="ltr">prior-run-conflicting-value</bdi>: حتى لو كانت نتيجة RUN-06 هي error، لا ننسب الفشل للتشغيل الحالي. <bdi dir="ltr">run-unconfirmed</bdi>: معرّف تشغيل المشاهدة غائب. نترك نتيجة RUN-07 غير محققة، ونرجع إلى الدليل المرتبط بكل حالة، لا نملأ المعرّف من عنوان التقرير.</li>
          <li>في الحالات الخمس الجديدة، النتيجة نفسها (2، ready) في RUN-07، لكن تسلسل الخطوات مختلف: المحاولة الثانية تلقائية بدل يدوية، أو الفشل الأول غير مرصود، أو إعادة المحاولة سبقت الفشل. لا تعتمدها كاختبار السيناريو اليدوي. إذا غاب حقل التتبّع، الخطوات غير متحققة؛ أما وجود قائمة فارغة في السجل فلا يطابق الخطوات المطلوبة. لا تستنتج من غياب خطوة في السجل أنها لم تحصل في المنتج. سجلنا الاصطناعي يكشف اختلاف الدليل فقط، ولا يثبت أن الأحداث حدثت فعلًا.</li>
        </ul>
        <p class="mt-2 leading-7">جرّب مقارنة المرصود مع المتوقع داخل السجل بدل المرجع المستقل، أو تجاهل المكرر أو الغائب أو حالة التنفيذ أو معرّف تشغيل المشاهدة أو ترتيب الخطوات. تكشف الفحوص الخطأ. أعد الشفرة الأصلية بعد كل تجربة.</p>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>spec.md</code></bdi> وثّق معيار القبول والحالات المتفق عليها، واربط الحالات في <bdi dir="ltr"><code>plan.md</code></bdi> و<bdi dir="ltr"><code>tasks.md</code></bdi> بمصدر متوقع ثابت ونسخة بناء محددة. وثّق حالة التنفيذ ومعرّف تشغيل المشاهدة ومرجعها لكل حالة؛ سجّل أيضًا الخطوات اللازمة والمرصودة بالترتيب، بما فيها التحقق من الفشل الأول وفعل المستخدم قبل اعتماد نتيجة إعادة المحاولة؛ احتفظ بالمشاهدات المرفوضة أو غير المتحققة منفصلة ولا تعيد كتابة التوقع دون قرار. التقرير المطابق لهذه السجلات لا يثبت تشغيل أداة Spec Kit أو اختبار المنتج؛ كل سطر <bdi dir="ltr">product-test=not-run</bdi>.</p>
      <p class="mt-2"><a href="#spec-trace-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع فحص هوية المعيار والنسخة والبناء</a></p>
      <!-- reader-example-return:spec-acceptance-matrix-proof -->
    </section>

    <!-- Visual Diagram: Spec Kit Lifecycle Flow -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (16): حلقة التطوير القائم على المواصفات بـ GitHub Spec Kit</h4>
    <p id="spec-kit-workflow-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض دورة عمل Spec Kit بالحجم الكامل" aria-describedby="spec-kit-workflow-diagram-scroll-help">
      <svg viewBox="0 0 800 240" width="800" height="240" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط دورة عمل Spec Kit">
          <rect data-diagram-ground x="0" y="0" width="800" height="240" rx="8" fill="#0f172a"/>
          <!-- Flow boxes -->
          <rect x="15" y="40" width="105" height="150" rx="6" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
          <text x="67" y="70" fill="#60a5fa" font-size="11" font-weight="bold" text-anchor="middle">Constitution</text>
          <text x="67" y="105" fill="#94a3b8" font-size="10" text-anchor="middle">قواعد الكود</text>
          <text x="67" y="135" fill="#94a3b8" font-size="10" text-anchor="middle">docs/rules/</text>
          <text x="67" y="165" fill="#34d399" font-size="9" text-anchor="middle">تثبيت الدستور</text>

          <line x1="120" y1="115" x2="135" y2="115" stroke="#3b82f6" stroke-width="2"/>

          <rect x="135" y="40" width="95" height="150" rx="6" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
          <text x="182" y="70" fill="#60a5fa" font-size="11" font-weight="bold" text-anchor="middle">Specify</text>
          <text x="182" y="105" fill="#94a3b8" font-size="10" text-anchor="middle">مواصفة الميزة</text>
          <text x="182" y="135" fill="#94a3b8" font-size="10" text-anchor="middle">نطاق معزول</text>
          <text x="182" y="165" fill="#34d399" font-size="9" text-anchor="middle">عزل النطاق</text>

          <line x1="230" y1="115" x2="245" y2="115" stroke="#3b82f6" stroke-width="2"/>

          <rect x="245" y="40" width="95" height="150" rx="6" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
          <text x="292" y="70" fill="#fbbf24" font-size="11" font-weight="bold" text-anchor="middle">Clarify</text>
          <text x="292" y="105" fill="#94a3b8" font-size="10" text-anchor="middle">حسم الغموض</text>
          <text x="292" y="135" fill="#94a3b8" font-size="10" text-anchor="middle">منع التخمين</text>
          <text x="292" y="165" fill="#34d399" font-size="9" text-anchor="middle">وثّق الباقي مفتوحًا</text>

          <line x1="340" y1="115" x2="355" y2="115" stroke="#f59e0b" stroke-width="2"/>

          <rect x="355" y="40" width="95" height="150" rx="6" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
          <text x="402" y="70" fill="#34d399" font-size="11" font-weight="bold" text-anchor="middle">Plan</text>
          <text x="402" y="105" fill="#94a3b8" font-size="10" text-anchor="middle">الخطة الفنية</text>
          <text x="402" y="135" fill="#94a3b8" font-size="10" text-anchor="middle">Next.js + UI</text>
          <text x="402" y="165" fill="#34d399" font-size="9" text-anchor="middle">هيكل المكونات</text>

          <line x1="450" y1="115" x2="465" y2="115" stroke="#10b981" stroke-width="2"/>

          <rect x="465" y="40" width="95" height="150" rx="6" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
          <text x="512" y="70" fill="#34d399" font-size="11" font-weight="bold" text-anchor="middle">Tasks</text>
          <text x="512" y="105" fill="#94a3b8" font-size="10" text-anchor="middle">المهام الذرية</text>
          <text x="512" y="135" fill="#94a3b8" font-size="10" text-anchor="middle">معايير القبول</text>
          <text x="512" y="165" fill="#34d399" font-size="9" text-anchor="middle">ترتيب الاعتماديات</text>

          <line x1="560" y1="115" x2="575" y2="115" stroke="#10b981" stroke-width="2"/>

          <rect x="575" y="40" width="95" height="150" rx="6" fill="#1e293b" stroke="#ec4899" stroke-width="2"/>
          <text x="622" y="70" fill="#f472b6" font-size="11" font-weight="bold" text-anchor="middle">Analyze</text>
          <text x="622" y="105" fill="#94a3b8" font-size="10" text-anchor="middle">فحص الاتساق</text>
          <text x="622" y="135" fill="#94a3b8" font-size="10" text-anchor="middle">كشف التعارض</text>
          <text x="622" y="165" fill="#34d399" font-size="9" text-anchor="middle">قبل التنفيذ</text>

          <line x1="670" y1="115" x2="685" y2="115" stroke="#ec4899" stroke-width="2"/>

          <rect x="685" y="40" width="100" height="150" rx="6" fill="#1e293b" stroke="#8b5cf6" stroke-width="2"/>
          <text x="735" y="70" fill="#a78bfa" font-size="11" font-weight="bold" text-anchor="middle">Implement</text>
          <text x="735" y="105" fill="#cbd5e1" font-size="10" text-anchor="middle">مهمة تلو مهمة</text>
          <text x="735" y="135" fill="#34d399" font-size="10" text-anchor="middle">فحص التغيير</text>
          <text x="735" y="165" fill="#fbbf24" font-size="9" text-anchor="middle">سجّل الدليل</text>
        </svg>
    </div>
    <section aria-label="شرح دورة عمل Spec Kit" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>ابدأ من قواعد المشروع ومواصفة الميزة، ثم حسم الأسئلة المؤثرة. إن بقي غموض فعلي فلا تختَر جوابًا بالنيابة عن صاحب القرار.</li><li>حوّل المواصفة إلى خطة فنية قابلة للتنفيذ، ثم تذاكر ذات معايير قبول واعتماديات. تحليل الاتساق لا يثبت نجاح الاختبار؛ قد يتطلب العودة إلى المواصفة قبل التنفيذ.</li><li>نفّذ ما أُذن به من تذكرة واحدة، ثم افحص النتيجة وسجّل الدليل. هذا ترتيب تعليمي للمراحل لا ضمان تشغيل الأداة أو أن أسماء الأوامر ثابتة في كل نسخة.</li></ol></section>
  </div>

  <!-- 4. Prompts and Templates -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. برومبتات دستور المشروع وإدارة الميزات بـ Spec Kit</h3>

    <!-- PROMPT 27 -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 27 — Spec Kit Constitution</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>/speckit-constitution
Establish project rules for FRONTEND ONLY:
follow approved PRD, Stitch references and DESIGN.md;
use Next.js App Router + TypeScript + Tailwind CSS;
reuse components, maintain responsiveness, accessibility and semantic HTML;
use typed mock data until APIs exist; avoid unnecessary dependencies;
never implement out-of-scope backend features; verify every change.
Use UI/UX Pro Max for relevant design work.</code></pre>
    </div>

    <!-- PROMPT 28 -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 28 — Spec Kit per Feature (Step-by-Step Commands)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code># الخطوة 1: تخصيص الميزة
/speckit-specify
Read the current FEATURE_BRIEF, PRD, screens and DESIGN.md.
Specify ONLY this frontend feature: user goals, UI behavior,
validation, navigation, states and testable acceptance criteria.
Explicitly exclude unrelated phases and backend work.

# الخطوة 2: حسم الغموض
/speckit-clarify
Identify genuine ambiguity in this feature specification.
Use approved documents to resolve known facts; ask about undecided ones.
Do not silently invent requirements.

# الخطوة 3: التخطيط الفني للميزة
/speckit-plan
Create the technical plan for the current frontend feature only.
Use Next.js App Router, TypeScript and Tailwind; reuse components and
DESIGN.md. Cover routes, component structure, mock data, states, tests,
responsiveness and accessibility. Do not implement code yet.

# الخطوة 4: تقسيم المهام
/speckit-tasks
Break the current feature into small dependency-ordered, verifiable tasks.
Reference acceptance criteria and existing shared components.

# الخطوة 5: تحليل الاتساق
/speckit-analyze
Check consistency between specification, implementation plan and tasks.
Report documentation conflicts and suggest fixes without editing files.
Wait for approval before making corrections in a separate step.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 37: FRONTEND IMPLEMENTATION (تنفيذ الواجهة الأمامية والبيانات التمثيلية)
 * Sequence Position: 37
 * ========================================================================= */
export const topic37FrontendImplementationHtml = `
<section id="topic-37-frontend-implementation" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 37 · تنفيذ الفرونت إند</span>
    <span class="step-pill">حلقة التنفيذ وفحص التغيير وحفظ العمل</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">التنفيذ التدريجي للفرونت إند وحالات الواجهة</h2>
      <div class="step-subtitle">بناء الواجهة مهمة تلو الأخرى، إدارة البيانات التمثيلية، وحلقة فحص التغيير وحفظ العمل</div>
    </div>
  </div>

  <!-- 1. Incremental Implementation & Stop-and-Verify -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. مبدأ التنفيذ التدريجي والتوقف الذكي (Stop & Verify)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      السر الفارق بين مهندس البرمجيات المحترف ومستخدم الذكاء الاصطناعي الهاوي هو <strong>«التنفيذ التدريجي المنضبط»</strong>. عند الوصول إلى مرحلة كتابة الكود، لا تطلب من الوكيل بناء تطبيق كامل، ولا حتى صفحة كاملة. بل تختار المهمة التالية الجاهزة في <code>FRONTEND_TASKS.md</code> أو <code>specs/.../tasks.md</code>، وتوجه الوكيل لتنفيذ تلك المهمة الذرية حصراً، وتلزمه بالتوقف الفوري بمجرد إنجازها.
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">🛑</span>
        <span>أمر التوقف الإلزامي (The STOP Directive)</span>
      </div>
      <p class="leading-7">
        تتضمن جميع برومبتات التنفيذ في مسارنا عبارة صريحة: <em>«After changes run checks, list changed files, verify acceptance criteria, and STOP.»</em> هذا التوقف الإلزامي يتيح لك مراجعة الكود، وتشغيل الفحص، والتأكد من مطابقة التصميم قبل أن يشرع الوكيل في الخطوة التالية.
      </p>
    </div>
  </div>

  <!-- 2. Representative Data & Frontend-Only Boundary -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. البيانات التمثيلية الصريحة وحدود الفرونت إند (Frontend-Only Boundary)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نؤكد مجدداً على القاعدة الهندسية الصارمة: <strong>الواجهة في هذه المرحلة تعمل ببيانات تمثيلية صريحة (Mock Data) دون ادعاء وجود خادم حقيقي أو ربط فعلي</strong>:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>عزل مجلد البيانات التمثيلية:</strong> توضع كافة ملفات الـ Mock Data في مجلد صريح مثل <code>src/data/mock/</code> ويسمى الملف بوضوح مثل <code>equipmentMock.ts</code> أو <code>mockLoans.ts</code>.</li>
      <li><strong>مطابقة العقود المكتوبة (Typed Contracts):</strong> تشتق البيانات التمثيلية من نفس الـ Interfaces المصاغة في <code>src/types/</code> والمطابقة لـ ERD، مما يتيح استبدالها بدوال جلب البيانات الحقيقية (fetch) في الموضوع 45 دون تعديل أي مكون.</li>
      <li><strong>حظر ادعاء وجود مصادقة حقيقية (No False Integration):</strong> يُحظر إنشاء جداول مستخدمين أو تشفير كلمات مرور أو حفظ جلسات في هذه المرحلة. يتم استخدام محوّل أدوار تمثيلي (Mock Role Switcher) في شريط التنقل للتبديل السريع بين تجربة "الطالب" وتجربة "مسؤول المعمل".</li>
    </ul>

    <!-- Code Snippet: Explicit Mock Data -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">src/data/mock/equipmentMock.ts (Explicit Typed Mock Data)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ الكود">نسخ الكود</button>
      </div>
       <pre class="code-content"><code>import { Equipment, Category } from '@/src/types/project';

export const MOCK_CATEGORIES: Category[] = [
  { id: 'cat-01', name: 'الكاميرات والتصوير', slug: 'cameras', description: 'بيانات عرض تجريبية', iconName: 'Camera' },
  { id: 'cat-02', name: 'أجهزة القياس والمعامل', slug: 'lab-tools', description: 'بيانات عرض تجريبية', iconName: 'Cpu' },
  { id: 'cat-03', name: 'الحواسيب المتخصصة', slug: 'workstations', description: 'بيانات عرض تجريبية', iconName: 'Laptop' },
];

/**
 * بيانات تمثيلية صريحة (Mock Data Placeholder)
 * عينة واجهة وفق Equipment من الموضوع 30؛ ليست سجلًا حقيقيًا أو ERD منفذًا
 * تُستخدم لاختبار الواجهة قبل بناء الخادم وقاعدة البيانات
 */
export const MOCK_EQUIPMENT: Equipment[] = [
  {
    id: 'eq-101',
    name: 'كاميرا سينمائية Sony FX3',
    serialNumber: 'SN-FX3-9941',
    categoryId: 'cat-01',
    status: 'available',
    description: 'كاميرا سينمائية كاملة الإطار مخصصة لمشاريع التخرج والإنتاج الإعلامي.',
    specifications: { 'الدقة': '4K 120fps', 'الحساس': 'Full Frame BSI-CMOS', 'الوزن': '715g' },
    imageUrl: '/images/mock/fx3.jpg',
    model: 'Sony FX3',
    totalQuantity: 1,
    availableQuantity: 1,
  },
  {
    id: 'eq-102',
    name: 'راسم إشارة رقمي Rigol DS1054Z',
    serialNumber: 'SN-RGL-4412',
    categoryId: 'cat-02',
    status: 'borrowed',
    description: 'جهاز راسم إشارة 4 قنوات لقياس وتصحيح الدوائر الإلكترونية المتقدمة.',
    specifications: { 'النطاق الترددي': '50 MHz', 'القنوات': '4 Channels', 'معدل العينة': '1 GSa/s' },
    imageUrl: '/images/mock/oscilloscope.jpg',
    model: 'Rigol DS1054Z',
    totalQuantity: 1,
    availableQuantity: 0,
  },
  {
    id: 'eq-103',
    name: 'محطة عمل متنقلة Dell Precision 7760',
    serialNumber: 'SN-DLL-8819',
    categoryId: 'cat-03',
    status: 'maintenance',
    description: 'حاسوب محمول بمعالج Xeon وذاكرة 64GB مخصص لمحاكاة الذكاء الاصطناعي.',
    specifications: { 'المعالج': 'Intel Xeon W-11955M', 'الرام': '64GB ECC', 'الكرت': 'RTX A5000' },
    imageUrl: '/images/mock/precision.jpg',
    model: 'Dell Precision 7760',
    totalQuantity: 1,
    availableQuantity: 0,
  },
];</code></pre>
    </div>
  </div>

    <p class="leading-7 text-[var(--text-muted)]">البيانات السابقة أمثلة عرض محلية وفق عقد Equipment في الموضوع 30 وليست قاعدة بيانات منفذة. الصور والمسارات مثال ويجب توفير ملفاتها الفعلية أو بديل ظاهر؛ لا تدّع توفرها. لم نضف موافقة مشرف أو مدة مختلفة لكل معدة. في BorrowHub مدة الاستعارة المعتمدة عشرة أيام؛ طابق أي سلوك مع PRD قبل التنفيذ.</p>
    <!-- 3. Four Mandatory UI States -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. حالات الواجهة الأربع الإلزامية (The Four Mandatory UI States)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      التطبيق الاحترافي لا يعرض فقط "حالة النجاح" (Success State)؛ بل يعالج بدقة متناهية الحالات الأربع الأساسية لأي شاشة:
    </p>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
        <div class="flex items-center gap-2 mb-2">
          <span class="h-3 w-3 rounded-full bg-blue-500"></span>
          <h4 class="font-bold text-[var(--text-main)]">1. حالة التحميل (Loading / Skeleton State)</h4>
        </div>
        <p class="text-xs text-[var(--text-muted)] leading-6">
          استخدام واجهات الهيكل العظمي (Skeleton Loaders) في <code>loading.tsx</code> بدل شاشات الدوران التقليدية (Spinners). قد تقلل هذه الواجهات القفزات البصرية إذا حجزت مساحة تناسب المحتوى؛ افحص الانتقال فعليًا ولا تعتبر وجود Skeleton وحده إثباتًا للسرعة.
        </p>
      </div>

      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
        <div class="flex items-center gap-2 mb-2">
          <span class="h-3 w-3 rounded-full bg-emerald-500"></span>
          <h4 class="font-bold text-[var(--text-main)]">2. حالة النجاح وتوفر البيانات (Success / Populated)</h4>
        </div>
        <p class="text-xs text-[var(--text-muted)] leading-6">
          عرض قائمة المعدات أو تفاصيل الطلب بشكل متكامل ومتسق مع توكنز <code>DESIGN.md</code>، مع دعم كافة شارات الحالة (متاح، محجوز، معار، تحت الصيانة) بوضوح بصري تام.
        </p>
      </div>

      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
        <div class="flex items-center gap-2 mb-2">
          <span class="h-3 w-3 rounded-full bg-amber-500"></span>
          <h4 class="font-bold text-[var(--text-main)]">3. حالة الفراغ (Empty State)</h4>
        </div>
        <p class="text-xs text-[var(--text-muted)] leading-6">
          عندما لا توجد بيانات (مثلاً: لا توجد نتائج تطابق بحث الطالب، أو لم يقدم الطالب أي طلبات بعد)، تُعرض واجهة ودودة توضح سبب الفراغ وتقدم إجراءً واضحاً (مثل زر "إعادة ضبط التصفية" أو "تصفح الكتالوج").
        </p>
      </div>

      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-4">
        <div class="flex items-center gap-2 mb-2">
          <span class="h-3 w-3 rounded-full bg-rose-500"></span>
          <h4 class="font-bold text-[var(--text-main)]">4. حالة الخطأ (Error Boundary State)</h4>
        </div>
        <p class="text-xs text-[var(--text-muted)] leading-6">
          اعرض رسالة مفهومة مع إجراء قابل لإعادة المحاولة؛ ميّز أخطاء العرض التي يعالجها <code>error.tsx</code> عن فشل جلب بيانات يعالَج في حالة المكون. افحص بقاء الإدخال والتنقل بدل افتراض نجاحهما.
        </p>
      </div>
    </div>
  </div>

  <section class="callout note" aria-labelledby="frontend-empty-vs-failure">
    <h4 id="frontend-empty-vs-failure">تمرين: القائمة فاضية، ولا التحميل فشل؟</h4>
    <p>في كتالوج BorrowHub التدريبي، الشاشة فاضية في الحالات الثلاث. قبل ما تفتح الإجابة، قرّر شو الرسالة المناسبة، وشو الإجراء اللي بتعطيه للطالب.</p>
    <ol class="list-decimal space-y-3 ps-5">
      <li><strong>فتح الكتالوج دون أي فلتر:</strong> الرد ناجح وفيه قائمة <code dir="ltr">[]</code>.
        <details class="mt-1 rounded-lg border border-[var(--border-color)] px-3"><summary class="min-h-[44px] cursor-pointer rounded-lg py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع الحالة الأولى</summary><p class="pb-3">«ما في معدات معروضة حاليًا». الرسالة تصف الكتالوج لهذا المستخدم، مش قاعدة البيانات كلها. لا تعرض زر مسح فلتر مش موجود.</p></details>
      </li>
      <li><strong>بحث عن «كاميرا»:</strong> الرد ناجح وفيه قائمة <code dir="ltr">[]</code> للبحث الحالي.
        <details class="mt-1 rounded-lg border border-[var(--border-color)] px-3"><summary class="min-h-[44px] cursor-pointer rounded-lg py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع الحالة الثانية</summary><p class="pb-3">«ما في نتائج تطابق بحثك». اترك كلمة البحث والفلاتر ظاهرة واعرض «مسح الفلاتر» حتى يرجع للكتالوج. عدم التطابق لا يعني أن الكتالوج فاضي.</p></details>
      </li>
      <li><strong>بحث عن «كاميرا» والخدمة لم تُجب:</strong> الطلب فشل قبل وصول قائمة صالحة.
        <details class="mt-1 rounded-lg border border-[var(--border-color)] px-3"><summary class="min-h-[44px] cursor-pointer rounded-lg py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">راجع الحالة الثالثة</summary><p class="pb-3">«ما قدرنا نحمّل النتائج». اعرض إعادة المحاولة على نفس البحث والفلاتر. لا تحوّل فشل الطلب إلى قائمة فارغة؛ حتى لو الشاشة ما فيها عناصر، ما عندك دليل أن نتائج البحث صفر.</p></details>
      </li>
    </ol>
    <p class="mt-3 leading-7"><strong>حالة إضافية:</strong> إذا اخترت مصدر العينة المعروف أنه فارغ أصلًا ثم بحثت، فالنجاح يؤكد فراغ المصدر التدريبي حتى قبل الفلترة. لا تعرض مسح البحث كحل يوحي بظهور معدات. أما القائمة الفارغة من طلب بحث فعلي وحده فلا تثبت فراغ الكتالوج كله؛ نحتاج دليلًا مستقلًا ضمن نفس نطاق المستخدم.</p>
    <p class="mt-3 leading-7"><strong>تغيير المدخلات بعد الرد:</strong> إذا فشل طلب «كاميرا» ثم غيّرت البحث إلى «ميكروفون»، النتيجة الحالية تخص الطلب السابق ولا تعني فشل البحث الجديد الذي لم ترسله. يتيح المختبر استرجاع كلمة البحث والتصنيف ومصدر الرد التمثيلي للطلب السابق، مع إبقاء نتيجته كما هي. الاسترجاع لا يرسل شيئًا ولا يُعيد المحاولة تلقائيًا؛ بعده قرّر إرسال طلب جديد أو إعادة المحاولة، إن كان السابق فاشلًا. وينطبق تمييز المسودة والنتيجة أيضًا على الرد الناجح.</p>
    <p><strong>دليل التطبيق:</strong> سجّل لكل حالة الاستجابة الممثّلة، النص الظاهر، والإجراء الذي يمكن للطالب استخدامه في <code dir="ltr">docs/FRONTEND_SLICE_REVIEW.md</code>. في حالة الفشل، تأكد أن «إعادة المحاولة» تحتفظ بالبحث السابق. فحص بيانات تمثيلية لا يثبت ربط API الحقيقي.</p>
    <a href="/learn/frontend-incremental-implementation#frontend-catalog-practice" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">جرّب الحالات التمثيلية في الموقع</a>
    <!-- reader-example-return:frontend-empty-vs-failure -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="frontend-catalog-local-lab">
    <h4 id="frontend-catalog-local-lab" class="text-lg font-black">مختبر محلي: خمس حالات للكتالوج من ملف HTML مستقل</h4>
    <p class="mt-2 leading-7">بعد تمرين الموقع، انسخ الملف الكامل <bdi dir="ltr"><code>catalog_states_lab.html</code></bdi> في مجلّد تدريب مستقل وافتحه بمتصفح مع JavaScript. لا تحتاج مشروع React أو Node.js أو شبكة. زرا الرد الناجح والفاشل يمثلان مصدرًا موثوقًا اصطناعيًا للتدريب فقط؛ لا يرسلان طلبًا. ما في قاعدة بيانات أو تخزين دائم، وقراءة الملف وحدها مش تشغيل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · catalog_states_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حالات الكتالوج">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;Catalog state lab&lt;/title&gt;
  &lt;style&gt;
    body { font: 1rem system-ui; margin: 12px auto; max-width: 36rem; padding: 0 12px; }
    fieldset { min-width: 0; margin: 0 0 12px; }
    label { display: block; margin: 8px 0; }
    button, input, select { min-height: 44px; min-width: 44px; max-width: 100%; font: inherit; box-sizing: border-box; }
    button { margin: 4px; }
    :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
    [hidden] { display: none !important; }
    #request { overflow-wrap: anywhere; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;مختبر حالات الكتالوج&lt;/h1&gt;
  &lt;p&gt;بيانات تمثيلية في الذاكرة فقط؛ لا خادم ولا طلبات HTTP.&lt;/p&gt;
  &lt;p id="script-note"&gt;التفاعل يحتاج JavaScript؛ التجربة لم تُشغّل.&lt;/p&gt;
  &lt;fieldset id="inputs" disabled&gt;
    &lt;legend&gt;مدخلات التجربة القادمة&lt;/legend&gt;
    &lt;label for="query"&gt;كلمة البحث&lt;/label&gt;
    &lt;input id="query" type="search"&gt;
    &lt;label for="fixture"&gt;بيانات التدريب&lt;/label&gt;
    &lt;select id="fixture"&gt;
      &lt;option value="present"&gt;معدتان تمثيليتان&lt;/option&gt;
      &lt;option value="empty"&gt;قائمة فارغة&lt;/option&gt;
    &lt;/select&gt;
    &lt;button id="start" type="button"&gt;ابدأ طلبًا جديدًا&lt;/button&gt;
  &lt;/fieldset&gt;
  &lt;button id="succeed" type="button" hidden&gt;رد ناجح تمثيلي&lt;/button&gt;
  &lt;button id="fail" type="button" hidden&gt;رد فاشل تمثيلي&lt;/button&gt;
  &lt;h2 id="result" tabindex="-1"&gt;نتيجة الطلب&lt;/h2&gt;
  &lt;p id="request" dir="auto"&gt;&lt;/p&gt;
  &lt;p id="state" role="status"&gt;لم تبدأ التجربة.&lt;/p&gt;
  &lt;ul id="rows" aria-label="المعدات المطابقة" hidden&gt;&lt;/ul&gt;
  &lt;button id="retry" type="button" hidden&gt;أعد نفس الطلب&lt;/button&gt;
  &lt;button id="clear" type="button" hidden&gt;امسح البحث وابدأ طلبًا جديدًا&lt;/button&gt;

  &lt;script&gt;
    const byId = id =&gt; document.getElementById(id);
    const items = [
      { id: "BH-01", name: "كاميرا" },
      { id: "BH-02", name: "ميكروفون" }
    ];
    let snapshot = null;
    let attempt = 0;
    let state = "idle";
    const query = byId("query");
    const fixture = byId("fixture");

    function render(message, rows = []) {
      byId("state").textContent = message;
      byId("rows").replaceChildren();
      for (const item of rows) {
        const li = document.createElement("li");
        li.textContent = item.name + " — " + item.id;
        byId("rows").append(li);
      }
      byId("rows").hidden = rows.length === 0;
      byId("inputs").disabled = state === "loading";
      byId("succeed").hidden = state !== "loading";
      byId("fail").hidden = state !== "loading";
      byId("retry").hidden = state !== "error";
      byId("clear").hidden = state !== "no-match";
    }
    function begin(request) {
      snapshot = { ...request };
      attempt += 1;
      state = "loading";
      byId("request").textContent = "محاولة " + attempt +
        " | البحث: " + (snapshot.query || "بدون بحث") +
        " | البيانات: " + snapshot.fixture;
      render("جارٍ التحميل؛ لم تصل قائمة صالحة بعد.");
      byId("result").focus();
    }
    function draft() {
      return { query: query.value.trim(), fixture: fixture.value };
    }
    function edited() {
      if (state === "loading") return;
      state = "idle";
      byId("request").textContent = "";
      render("مدخلات جديدة؛ لسه ما بدأ طلب لها.");
    }
    byId("start").onclick = () =&gt; begin(draft());
    query.oninput = edited;
    fixture.onchange = edited;
    byId("retry").onclick = () =&gt; {
      if (state === "error") begin(snapshot);
    };
    byId("clear").onclick = () =&gt; {
      if (state !== "no-match") return;
      query.value = "";
      begin(draft());
    };
    byId("fail").onclick = () =&gt; {
      if (state !== "loading") return;
      state = "error";
      render("فشل التحميل؛ عدد النتائج غير معروف.");
      byId("result").focus();
    };
    byId("succeed").onclick = () =&gt; {
      if (state !== "loading") return;
      const data = snapshot.fixture === "empty" ? [] : items;
      const matches = data.filter(item =&gt; item.name.includes(snapshot.query));
      state = matches.length ? "success" :
        data.length === 0 ? "empty" : "no-match";
      const message = state === "success" ? "نجاح: " + matches.length + " نتيجة" :
        state === "no-match" ? "لا نتائج تطابق البحث." :
        snapshot.query ? "مصدر العينة فارغ حتى قبل البحث." : "القائمة المعروضة فارغة.";
      render(message, matches);
      byId("result").focus();
    };
    render("لم تبدأ التجربة.");
    byId("script-note").hidden = true;
  &lt;/script&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>قبل التشغيل توقّع:</strong></p>
    <ol class="list-decimal ps-5 space-y-1 leading-7">
      <li>اختَر القائمة الفارغة بدون بحث، ابدأ ثم أرسل ردًا ناجحًا. تظهر «القائمة المعروضة فارغة»، ولا يظهر مسح البحث أو إعادة المحاولة. أعد المحاولة كتجربة جديدة مع كلمة «كاميرا» ومصدر العينة الفارغ نفسه: تظهر «مصدر العينة فارغ حتى قبل البحث» بلا زر مسح البحث؛ هذا معروف من مصدر العينة، وليس استنتاجًا من رد بحث فارغ مجهول.</li>
      <li>اختَر المعدتين وابحث عن «كاميرا». بعد بدء الطلب لا تظهر صفوف قبل الرد؛ النجاح يظهر <bdi dir="ltr">BH-01</bdi> فقط.</li>
      <li>ابدأ نفس الطلب ثم أرسل فشلًا. تختفي الصفوف السابقة، وعدد النتائج غير معروف. إعادة المحاولة تحفظ البحث ومصدر البيانات وترفع رقم المحاولة؛ بعد رد ناجح تظهر <bdi dir="ltr">BH-01</bdi> مجددًا.</li>
      <li>ابحث عن «غير موجود» وأرسل نجاحًا. تظهر رسالة عدم التطابق مع كلمة البحث، ومسح البحث يبدأ طلبًا جديدًا. بعد الرد الناجح تظهر المعدتان.</li>
      <li>بعد فشل آخر غيّر كلمة البحث؛ يختفي زر إعادة المحاولة لطلب قديم. المدخل الجديد يحتاج بداية جديدة. تحديث الصفحة يمسح حالة التدريب فقط.</li>
    </ol>
    <p class="mt-2 leading-7">افحص النص والإجراء ومعرّف الصف فعليًا، حتى بالكيبورد وعلى عرض ضيق، وسجّل النتائج في سجل مختبرك. انتبه: هذا تصميم مبسّط يتحكم في وصول الرد يدويًا؛ لا يحاكي سباق الردود أو مهلة الشبكة، ولا يثبت بناء React أو ربط API. سجّل فحص مشروعك في <bdi dir="ltr"><code>docs/FRONTEND_EXECUTION_LOG.md</code></bdi> بصورة منفصلة؛ لو لم تشغّله اكتب «لم يُنفّذ».</p>
    <!-- reader-example-return:frontend-catalog-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="frontend-card-action-proof">
    <h4 id="frontend-card-action-proof" class="text-lg font-black">مختبر البطاقة: ضغطت المفضلة، ليش فتحت التفاصيل كمان؟</h4>
    <p class="mt-2 leading-7">في كتالوج تدريبي، بطاقة المعدات فيها زران مستقلان: «تفاصيل الكاميرا» و«مفضلة الكاميرا». عقد العينة يقول إن فتح التفاصيل لا يغيّر المفضلة، وإن تغيير المفضلة لا يفتح التفاصيل. في النموذج الأول يوجد معالج فتح على البطاقة كلها؛ عندما تضغط زر المفضلة يصل حدث click إلى معالج الزر ثم إلى معالج العنصر الأب. هذا خلل مقصود في التدريب، لا قاعدة BorrowHub فعلية.</p>
    <p class="mt-2 leading-7">قبل التشغيل، توقّع عدّادي الإجراء إذا نقرت النص داخل زر المفضلة أو فعّلت الزر بلوحة المفاتيح. <bdi dir="ltr"><code>target</code></bdi> هو العنصر الذي استقبل الحدث، و<bdi dir="ltr"><code>currentTarget</code></bdi> العنصر المرتبط بمعالج الحدث الجاري. قد يكون النص داخل الزر هو الأول والزر نفسه هو الثاني. نفصل معالجي الزرين في النموذج الثاني دون جعل البطاقة كلها إجراءً إضافيًا.</p>
    <p class="mt-2 leading-7">انسخ الملف إلى <bdi dir="ltr"><code>card_action_events_lab.html</code></bdi> وافتحه محليًا بمتصفح مع JavaScript. عدّادان لكل نموذج، وأحداث متصفح فعلية، لا API أو بيانات مستخدمين أو صفحة تفاصيل فعلية. عند تعطيل JavaScript لا يبدأ التدريب.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · card_action_events_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر إجراءات البطاقة">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مختبر إجراءات البطاقة&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { margin: 12px; font: 1rem/1.6 system-ui, sans-serif; color: #16243a; }
  main { max-width: 38rem; margin: auto; }
  article { border: 1px solid #63748a; border-radius: 12px; padding: 12px; margin-block: 12px; }
  button { min-height: 44px; max-width: 100%; font: inherit; padding: .4rem .7rem; }
  :focus-visible { outline: 3px solid #944400; outline-offset: 2px; }
  code, output { overflow-wrap: anywhere; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;إجراءات وهمية محلية · لا طلب حقيقي&lt;/h1&gt;
  &lt;p id="ready"&gt;لم يُنفّذ: فعّل JavaScript.&lt;/p&gt;
  &lt;article id="bad" aria-labelledby="bad-title"&gt;
    &lt;h2 id="bad-title"&gt;معالج على البطاقة (خلل مقصود)&lt;/h2&gt;
    &lt;button type="button" data-detail disabled&gt;تفاصيل الكاميرا&lt;/button&gt;
    &lt;button type="button" data-favorite aria-pressed="false" disabled&gt;&lt;span&gt;مفضلة الكاميرا&lt;/span&gt;&lt;/button&gt;
    &lt;p&gt;فتح التفاصيل: &lt;output data-opens&gt;0&lt;/output&gt; · تغييرات المفضلة: &lt;output data-changes&gt;0&lt;/output&gt;&lt;/p&gt;
    &lt;p&gt;مسار الحدث: &lt;code dir="ltr" data-trace&gt;—&lt;/code&gt;&lt;/p&gt;
  &lt;/article&gt;
  &lt;article id="good" aria-labelledby="good-title"&gt;
    &lt;h2 id="good-title"&gt;إجراءات منفصلة لكل زر&lt;/h2&gt;
    &lt;button type="button" data-detail disabled&gt;تفاصيل الكاميرا&lt;/button&gt;
    &lt;button type="button" data-favorite aria-pressed="false" disabled&gt;&lt;span&gt;مفضلة الكاميرا&lt;/span&gt;&lt;/button&gt;
    &lt;p&gt;فتح التفاصيل: &lt;output data-opens&gt;0&lt;/output&gt; · تغييرات المفضلة: &lt;output data-changes&gt;0&lt;/output&gt;&lt;/p&gt;
    &lt;p&gt;مسار الحدث: &lt;code dir="ltr" data-trace&gt;—&lt;/code&gt;&lt;/p&gt;
  &lt;/article&gt;
&lt;/main&gt;
&lt;script&gt;
  function setup(card, broken) {
    const opens = card.querySelector("[data-opens]");
    const changes = card.querySelector("[data-changes]");
    const trace = card.querySelector("[data-trace]");
    const detail = card.querySelector("[data-detail]");
    const favorite = card.querySelector("[data-favorite]");
    function log(event) {
      const name = event.target.tagName + " → " + event.currentTarget.tagName;
      trace.textContent = trace.textContent === "—" ? name : trace.textContent + " | " + name;
    }
    function openDetails(event) {
      if (!broken) trace.textContent = "—";
      opens.value = String(Number(opens.value) + 1);
      log(event);
    }
    favorite.addEventListener("click", event =&gt; {
      trace.textContent = "—";
      const control = event.currentTarget;
      control.setAttribute("aria-pressed", String(control.getAttribute("aria-pressed") !== "true"));
      changes.value = String(Number(changes.value) + 1);
      log(event);
    });
    if (broken) card.addEventListener("click", openDetails);
    else detail.addEventListener("click", openDetails);
    detail.disabled = favorite.disabled = false;
  }
  setup(document.getElementById("bad"), true);
  setup(document.getElementById("good"), false);
  document.getElementById("ready").textContent = "جاهز لمحاكاة محلية فقط.";
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف الفرق بين الإجرائين</summary>
      <ul class="list-disc ps-5 space-y-2 leading-7 mt-2">
        <li>في البطاقة المعيبة، النقر على نص زر المفضلة يزيد كل عدّاد مرة. السجل يوضح <bdi dir="ltr">SPAN → BUTTON | SPAN → ARTICLE</bdi> عند النقر على العنصر الداخلي المحدد، وليس طلبين منفصلين من المستخدم.</li>
        <li>في البطاقة المصححة، نفس النقر يزيد تغييرات المفضلة فقط ويبقى عدّاد التفاصيل صفرًا. عند تفعيل زر المفضلة بـ Enter أو Space يظل الأثر منفصلًا، وتظهر حالته عبر <bdi dir="ltr"><code>aria-pressed</code></bdi>.</li>
        <li>جرّب زر التفاصيل في كل بطاقة، وتأكد أنه يحرك عدّاده وحده ويبقي حالة المفضلة كما كانت. لا يكفي أن تختبر الزر الثانوي وحده أو أن تمنع كل النقرات.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/FRONTEND_SLICE_REVIEW.md</code></bdi> وثّق الإجراء الذي قصده المستخدم والأثر المرصود لكل زر، بما فيه النقر على النص أو الأيقونة، والتفعيل بلوحة المفاتيح. لا تضع زرًا داخل زر أو رابطًا داخل رابط؛ افصل التحكمات الأصلية حسب الحاجة. التفويض لمعالج مشترك ممكن إذا تحقّق من الإجراء المحدد بوضوح. هذا فحص DOM وعدادات محلية فقط، لا يثبت الحفظ أو الانتقال بين صفحات حقيقية أو صلاحية الخادم أو قارئ شاشة فعلي. <a href="https://dom.spec.whatwg.org/#interface-event" class="underline">مرجع DOM للأحداث</a> · <a href="#frontend-catalog-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لمختبر حالات الكتالوج</a>. مثال للنسخ وليس ملف تنزيل مستقلًا.</p>
    <!-- reader-example-return:frontend-card-action-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="frontend-visible-selection-proof">
    <h4 id="frontend-visible-selection-proof" class="text-lg font-black">تمرين: حدّدت معدات، وبعد الفلتر اختفت بعضها. شو نطاق الإجراء؟</h4>
    <p class="mt-2 leading-7">في شاشة نتائج فيها تحديد متعدد، تبديل الفلتر لا يساوي بالضرورة إلغاء اختيار المستخدم. لكن زر «حدد الكل» أو إجراء جماعي قد يصبح غامضًا: هل يقصد كل السجلات المحددة أم الظاهرة فقط؟ هذا قرار UX وعقد يجب توثيقه، وليس قاعدة واحدة لكل مشروع.</p>
    <p class="mt-2 leading-7">في هذا النموذج التدريبي نحتفظ بالاختيارات عند تبديل الفئة، لكن نعرّف الزر صراحةً بأنه يحدد كل المعروض، والمعاينة تشمل المحدد المرئي فقط. نعرض عدد المرئي والمخفي، وحالة تحديد جزئي عندما بعض المعروض محدد. أي تغيير في النطاق يمسح المعاينة القديمة. لا يوجد إجراء جماعي حقيقي أو إرسال.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>visible_selection.html</code></bdi> وافتحه في متصفح يدعم JavaScript. قبل تشغيله توقّع المعرّفات بعد اختيار BH-01 وBH-02، وتصفية الكاميرات، وتحديد الكل المرئي، ثم إلغاء التحديد المرئي.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · visible_selection.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نطاق التحديد">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Visible selection lab&lt;/title&gt;
&lt;style&gt;
  body { font: 1rem system-ui; margin: 12px; max-width: 36rem; }
  fieldset { min-width: 0; margin: 0; }
  label { display: flex; align-items: center; gap: 8px; min-height: 44px; }
  select, button { min-height: 44px; max-width: 100%; font: inherit; }
  :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
  [hidden] { display: none !important; }
  output { display: block; overflow-wrap: anywhere; }
&lt;/style&gt;
&lt;h1&gt;تحديد النتائج المرئية&lt;/h1&gt;
&lt;p id="note"&gt;التفاعل يحتاج JavaScript. لا توجد عملية حفظ.&lt;/p&gt;
&lt;fieldset id="controls" disabled&gt;
  &lt;legend&gt;كتالوج تدريبي&lt;/legend&gt;
  &lt;label for="filter"&gt;الفئة&lt;/label&gt;
  &lt;select id="filter"&gt;
    &lt;option value="all"&gt;كل المعدات&lt;/option&gt;
    &lt;option value="camera"&gt;كاميرات&lt;/option&gt;
    &lt;option value="mic"&gt;ميكروفونات&lt;/option&gt;
    &lt;option value="none"&gt;لا نتائج&lt;/option&gt;
  &lt;/select&gt;
  &lt;label&gt;&lt;input type="checkbox" id="all"&gt;حدد كل المعروض&lt;/label&gt;
  &lt;div id="rows"&gt;
    &lt;label data-category="camera"&gt;&lt;input type="checkbox" value="BH-01"&gt;&lt;bdi&gt;BH-01&lt;/bdi&gt; كاميرا&lt;/label&gt;
    &lt;label data-category="mic"&gt;&lt;input type="checkbox" value="BH-02"&gt;&lt;bdi&gt;BH-02&lt;/bdi&gt; ميكروفون&lt;/label&gt;
    &lt;label data-category="camera"&gt;&lt;input type="checkbox" value="BH-03"&gt;&lt;bdi&gt;BH-03&lt;/bdi&gt; كاميرا&lt;/label&gt;
  &lt;/div&gt;
  &lt;p id="empty" hidden&gt;لا توجد نتائج مرئية.&lt;/p&gt;
  &lt;p id="counts" role="status"&gt;&lt;/p&gt;
  &lt;button id="preview" type="button" disabled&gt;عاين المحدد المرئي&lt;/button&gt;
  &lt;output id="result" aria-label="معرّفات المعاينة" dir="ltr"&gt;—&lt;/output&gt;
&lt;/fieldset&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  const rows = [...byId("rows").querySelectorAll("label")];
  const boxes = rows.map(row =&gt; row.querySelector("input"));
  const master = byId("all");
  const preview = byId("preview");
  function visible() {
    return boxes.filter((box, i) =&gt; !rows[i].hidden);
  }
  function visibleSelected() {
    return visible().filter(box =&gt; box.checked);
  }
  function update() {
    const shown = visible();
    const selected = visibleSelected();
    const hidden = boxes.filter(box =&gt; box.checked).length - selected.length;
    master.disabled = shown.length === 0;
    master.checked = shown.length &gt; 0 &amp;&amp; selected.length === shown.length;
    master.indeterminate = selected.length &gt; 0 &amp;&amp; selected.length &lt; shown.length;
    preview.disabled = selected.length === 0;
    byId("empty").hidden = shown.length !== 0;
    byId("counts").textContent = "محدد مرئي: " + selected.length + "/" +
      shown.length + "؛ محدد مخفي: " + hidden;
    // Clear the old preview whenever its scope changes.
    byId("result").textContent = "—";
  }
  byId("filter").onchange = event =&gt; {
    const category = event.target.value;
    for (const row of rows) {
      row.hidden = category !== "all" &amp;&amp; row.dataset.category !== category;
    }
    update();
  };
  for (const box of boxes) box.onchange = update;
  master.onchange = () =&gt; {
    for (const box of visible()) box.checked = master.checked;
    update();
  };
  preview.onclick = () =&gt; {
    const ids = visibleSelected().map(box =&gt; box.value);
    if (ids.length) byId("result").textContent = JSON.stringify(ids);
  };
  byId("controls").disabled = false;
  byId("note").textContent = "اختيارات محلية فقط؛ المعاينة ليست إرسالًا.";
  update();
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الحالات والمعرّفات المتوقعة</summary>
      <ol class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>كل المعدات، اختيار BH-01 وBH-02</strong><p>مرئي 2/3، مخفي 0. معاينة:</p><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">["BH-01","BH-02"]</pre></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فلتر الكاميرات</strong><p>مرئي 1/2، مخفي 1، تحديد جزئي. المعاينة السابقة ممسوحة؛ معاينة جديدة:</p><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">["BH-01"]</pre></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تحديد كل المعروض</strong><p>مرئي 2/2، مخفي 1. معاينة:</p><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">["BH-01","BH-03"]</pre></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>إلغاء تحديد المعروض</strong><p>مرئي 0/2، مخفي 1. زر المعاينة معطّل، وBH-02 ما زال محددًا. عند فلتر الميكروفونات، مرئي 1/1، مخفي 0.</p></li>
      </ol>
      <p class="mt-2 leading-7">عند فلتر «لا نتائج» تُعطّل أزرار تحديد المعروض والمعاينة، لكن لا تُحذف اختيارات مخفية. ارجع لكل المعدات وتأكد من معرّفات الاختيار. حالة indeterminate للعرض الجزئي وليست اختيارًا ثالثًا يُرسل للخادم.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/FRONTEND_EXECUTION_LOG.md</code></bdi> وثّق سياسة التحديد عند الفلترة والترقيم ومجموعة معرّفات الإجراء الفعلية، وكيف يراجعها المستخدم قبل إجراء له أثر. افحص لوحة المفاتيح وحالة القائمة عند عدم وجود نتائج. هذه العينة قائمة محلية صغيرة، لا تثبت تحديد جميع صفحات API أو صلاحيات الإجراء أو حفظه، ولا تفرض سياسة «المرئي فقط» إذا كان عقد مشروعك مختلفًا.</p>
    <!-- reader-example-return:frontend-visible-selection-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="frontend-draft-snapshot-proof">
    <h4 id="frontend-draft-snapshot-proof" class="text-lg font-black">تمرين: عدّلت المسودة أثناء انتظار الرد. أي نسخة نجحت؟</h4>
    <p class="mt-2 leading-7">في شاشة تعديل عنوان، المستخدم قد يكمل الكتابة بينما الطلب السابق ينتظر الرد. إذا قلنا «تم حفظ كل التعديلات» بعد نجاح الطلب السابق، أو استبدلنا الحقل بالرد، نخسر تعديلًا جديدًا أو نعطي تأكيدًا خاطئًا. نفصل هنا ثلاث قيم: آخر قيمة مؤكدة، لقطة الطلب الثابتة لحظة الضغط، والمسودة التي ما زال المستخدم يعدلها.</p>
    <p class="mt-2 leading-7">انسخ الملف الكامل <bdi dir="ltr"><code>draft_snapshot_lab.html</code></bdi> إلى مجلد تدريب مستقل وافتحه بمتصفح مع JavaScript. هذا نموذج ذاكرة لا يرسل شيئًا؛ يبدأ بقيمة A مؤكدة اصطناعيًا، يسمح بطلب واحد في الانتظار، ويترك الحقل قابلاً للتعديل أثناء الانتظار. زر الرفض يفترض صراحةً أن المصدر التمثيلي لم يكتب شيئًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · draft_snapshot_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر لقطة المسودة">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Draft snapshot lab&lt;/title&gt;
&lt;style&gt;
  body { font: 1rem system-ui; margin: 12px; max-width: 36rem; }
  fieldset { min-width: 0; margin: 0; }
  label, output { display: block; overflow-wrap: anywhere; }
  input, button { box-sizing: border-box; max-width: 100%; min-height: 44px; font: inherit; }
  button { margin: 4px 0; }
  :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
&lt;/style&gt;
&lt;h1&gt;مسودة ولقطة طلب&lt;/h1&gt;
&lt;p id="note"&gt;التفاعل يحتاج JavaScript. لا يوجد حفظ حقيقي.&lt;/p&gt;
&lt;fieldset id="controls" disabled&gt;
  &lt;legend&gt;تعديل عنوان تدريبي&lt;/legend&gt;
  &lt;label for="draft"&gt;المسودة الحالية&lt;/label&gt;
  &lt;input id="draft" value="A" maxlength="60"&gt;
  &lt;button id="send" type="button"&gt;ابدأ إرسال المسودة&lt;/button&gt;
  &lt;p&gt;لقطة الطلب الجاري: &lt;output id="pending" aria-label="اللقطة الجارية"&gt;—&lt;/output&gt;&lt;/p&gt;
  &lt;p&gt;آخر قيمة مؤكدة تمثيليًا: &lt;output id="confirmed" aria-label="القيمة المؤكدة"&gt;A&lt;/output&gt;&lt;/p&gt;
  &lt;button id="accept" type="button" disabled&gt;رد نجاح تمثيلي&lt;/button&gt;
  &lt;button id="reject" type="button" disabled&gt;رد رفض تمثيلي بلا كتابة&lt;/button&gt;
  &lt;p id="status" role="status"&gt;لم يبدأ التدريب.&lt;/p&gt;
&lt;/fieldset&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  const draft = byId("draft");
  let confirmed = "A";
  let pending = null;
  let result = "جاهز";
  function render() {
    const dirty = draft.value !== confirmed;
    byId("pending").textContent = pending === null ? "—" : pending;
    byId("confirmed").textContent = confirmed;
    byId("send").disabled = pending !== null || !dirty || !draft.value.trim();
    byId("accept").disabled = pending === null;
    byId("reject").disabled = pending === null;
    byId("status").textContent = result + "؛ " +
      (dirty ? "المسودة غير مؤكدة." : "المسودة تطابق القيمة المؤكدة.");
  }
  draft.oninput = render;
  byId("send").onclick = () =&gt; {
    if (pending !== null || draft.value === confirmed || !draft.value.trim()) return;
    pending = draft.value;
    result = "بانتظار رد اللقطة";
    render();
  };
  byId("accept").onclick = () =&gt; {
    if (pending === null) return;
    confirmed = pending;
    pending = null;
    result = "نجحت اللقطة تمثيليًا";
    render();
  };
  byId("reject").onclick = () =&gt; {
    if (pending === null) return;
    pending = null;
    result = "رُفضت اللقطة تمثيليًا بلا كتابة";
    render();
  };
  byId("controls").disabled = false;
  byId("note").textContent = "حالة في الذاكرة فقط؛ لا API ولا تخزين.";
  render();
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القيم الثلاث بعد كل رد</summary>
      <ol class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ابدأ B ثم اكتب C</strong><p>المؤكدة A، لقطة الطلب B، المسودة C. لا طلب ثانٍ في الانتظار؛ الحقل قابل للتعديل.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>رد نجاح B</strong><p>المؤكدة B، لا طلب جارٍ، المسودة C غير مؤكدة؛ لا تُستبدل C ولا تُعتبر محفوظة.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ابدأ C ثم اكتب D ورد بالرفض</strong><p>المؤكدة B، لا طلب جارٍ، المسودة D غير مؤكدة. الرفض هنا يعني بلا كتابة حسب عقد التدريب.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ابدأ D ثم رد بالنجاح</strong><p>المؤكدة D، المسودة D تطابقها؛ زر بدء الإرسال معطل. تغيير المسودة بعد ذلك لا يغير المؤكدة.</p></li>
      </ol>
    </details>
    <p class="mt-3 leading-7">جرّب كل مسار بالكيبورد، وسجّل القيم الثلاث والنص المرئي وحالة زر الإرسال في <bdi dir="ltr"><code>docs/FRONTEND_EXECUTION_LOG.md</code></bdi> قبل الانتقال للمهمة التالية. التطابق هنا مقارنة نصية للقيمة الواحدة، لا كشف شامل لتعديلات نموذج متعدد الحقول. لا يوجد اتصال API أو قاعدة بيانات أو حفظ بعد إعادة التحميل. عند فقدان رد شبكة حقيقي قد تكون الكتابة تمت؛ لا تفسّر انتهاء المهلة كرفض بلا كتابة. ارجع إلى <a href="/learn/frontend-backend-integration" class="inline-flex min-h-[44px] items-center underline">درس ربط الواجهة بالخلفية</a> لتصميم قراءة تحقق قبل إعادة إرسال مجهولة النتيجة.</p>
    <!-- reader-example-return:frontend-draft-snapshot-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="frontend-scoped-validation-proof">
    <h4 id="frontend-scoped-validation-proof" class="text-lg font-black">تمرين: ظلّ رمز المعدّة نفسه، ليش لازم أعيد فحصه؟</h4>
    <p class="mt-2 leading-7">في نموذج تدريبي نفترض أن صلاحية رمز المعدّة مرتبطة بالمخزن المختار، لا بنص الرمز وحده. طلب فحص <bdi dir="ltr">A / CAM-01</bdi> لا يثبت أن <bdi dir="ltr">B / CAM-01</bdi> مقبول. وإذا غيّر المستخدم المخزن ثم عاد إلى A قبل وصول الرد، تساوي النصوص الآن لا يثبت أن الرد القديم يخص دورة الفحص الحالية. هذه سياسة تحقق توضيحية وليست قاعدة منتج فعلي أو BorrowHub.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>scoped_validation_lab.html</code></bdi> وافتحه دون اتصال في متصفح مع JavaScript. نموذج محلي بردود يختارها المتعلم يدويًا، يحتفظ بمعرّف الطلب ورقم مراجعة السياق. لا يرسل طلبًا حقيقيًا ولا يحفظ شيئًا. عند تغيير حقل المخزن أو الرمز نعيد حالة «لم يُفحص» ونغلق معاينة المتابعة. وصول رد قديم لا يغير نتيجة الفحص الحالي. يسمح النموذج بفحصين معلقين كحد أقصى حتى تتحكم بترتيب الردود دون مؤقت أو شبكة. الرد الذي لا يحمل نتيجة صالحة (تعذّر الفحص تمثيليًا، كمهلة انتهت) ليس رفضًا للرمز ولا قبولًا؛ المعاينة تظل مغلقة وتقدر تعيد الفحص لنفس السياق بمعرّف جديد.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML / JavaScript · scoped_validation_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التحقق المرتبط بالسياق">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;Scoped validation lab&lt;/title&gt;
&lt;style&gt;
  body { font: 1rem system-ui; margin: 12px; max-width: 36rem; }
  fieldset { min-width: 0; margin: 0; }
  label, output { display: block; overflow-wrap: anywhere; }
  input, select, button { box-sizing: border-box; max-width: 100%;
    min-height: 44px; min-width: 44px; font: inherit; margin: 3px 0; }
  input { width: 100%; }
  :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
&lt;/style&gt;
&lt;h1&gt;فحص رمز ضمن مخزن تدريبي&lt;/h1&gt;
&lt;p id="note"&gt;التفاعل يحتاج JavaScript. لا فحص أو حفظ حقيقي.&lt;/p&gt;
&lt;fieldset id="controls" disabled&gt;
  &lt;legend&gt;سياق الفحص&lt;/legend&gt;
  &lt;label for="scope"&gt;المخزن&lt;/label&gt;
  &lt;select id="scope"&gt;&lt;option&gt;A&lt;/option&gt;&lt;option&gt;B&lt;/option&gt;&lt;/select&gt;
  &lt;label for="code"&gt;رمز المعدّة&lt;/label&gt;
  &lt;input id="code" value="CAM-01" maxlength="40"
    aria-describedby="status" aria-invalid="false"&gt;
  &lt;button id="check" type="button"&gt;ابدأ فحص السياق الحالي&lt;/button&gt;
  &lt;p id="status" role="status" data-state="unverified"&gt;لم يُفحص السياق.&lt;/p&gt;
  &lt;label for="pending"&gt;الفحوص المعلقة&lt;/label&gt;
  &lt;output id="pending"&gt;—&lt;/output&gt;
  &lt;label for="answer"&gt;الرد التمثيلي القادم&lt;/label&gt;
  &lt;select id="answer"&gt;
    &lt;option value="accepted"&gt;مقبول&lt;/option&gt;
    &lt;option value="rejected"&gt;مرفوض&lt;/option&gt;
    &lt;option value="unavailable"&gt;تعذّر الفحص (تمثيلي)&lt;/option&gt;
  &lt;/select&gt;
  &lt;button id="oldest" type="button" disabled&gt;حسم أقدم فحص&lt;/button&gt;
  &lt;button id="newest" type="button" disabled&gt;حسم أحدث فحص&lt;/button&gt;
  &lt;p id="event" aria-live="polite"&gt;لا رد بعد.&lt;/p&gt;
  &lt;button id="preview" type="button" disabled&gt;معاينة المتابعة محليًا&lt;/button&gt;
  &lt;output id="previewed" aria-label="المعاينة المحلية"&gt;—&lt;/output&gt;
&lt;/fieldset&gt;
&lt;script&gt;
  const byId = id =&gt; document.getElementById(id);
  const scope = byId("scope"), code = byId("code");
  const pending = [];
  let revision = 0, serial = 0, lastStarted = 0;
  let state = "unverified";
  const labels = {
    unverified: "لم يُفحص السياق الحالي.",
    checking: "بانتظار فحص السياق الحالي.",
    accepted: "السياق الحالي مقبول تمثيليًا.",
    rejected: "الرمز مرفوض في السياق الحالي تمثيليًا.",
    unavailable: "تعذّر فحص السياق الحالي؛ لم يصدر حكم على الرمز. حاول مرة ثانية."
  };
  function render() {
    byId("status").textContent = labels[state];
    byId("status").dataset.state = state;
    code.setAttribute("aria-invalid", String(state === "rejected"));
    byId("check").disabled = state === "checking" ||
      !code.value.trim() || pending.length &gt;= 2;
    byId("oldest").disabled = byId("newest").disabled = pending.length === 0;
    byId("preview").disabled = state !== "accepted";
    byId("pending").textContent = pending.map(r =&gt;
      "#" + r.id + " / " + r.scope + " / " + r.code
    ).join(" | ") || "—";
  }
  function invalidate() {
    revision += 1;
    state = "unverified";
    byId("previewed").textContent = "—";
    render();
  }
  scope.onchange = invalidate;
  code.oninput = invalidate;
  byId("check").onclick = () =&gt; {
    if (state === "checking" || !code.value.trim() || pending.length &gt;= 2) return;
    lastStarted = ++serial;
    pending.push({ id: lastStarted, revision,
      scope: scope.value, code: code.value });
    state = "checking";
    byId("previewed").textContent = "—";
    render();
  };
  function resolve(index) {
    if (index &lt; 0 || index &gt;= pending.length) return;
    const request = pending.splice(index, 1)[0];
    if (request.revision !== revision || request.id !== lastStarted) {
      byId("event").textContent = "تجاهلنا رد الفحص #" + request.id +
        "؛ لم يعد يخص السياق الحالي.";
      render();
      return;
    }
    const reply = byId("answer").value;
    state = ["accepted", "rejected"].includes(reply) ? reply : "unavailable";
    byId("event").textContent = state === "unavailable"
      ? "لا نتيجة قابلة للاستخدام للفحص #" + request.id + "."
      : "عالجنا رد الفحص #" + request.id + ".";
    render();
  }
  byId("oldest").onclick = () =&gt; resolve(0);
  byId("newest").onclick = () =&gt; resolve(pending.length - 1);
  byId("preview").onclick = () =&gt; {
    if (state !== "accepted") return;
    byId("previewed").textContent = scope.value + " / " + code.value;
  };
  byId("controls").disabled = false;
  byId("note").textContent = "ردود محلية مصطنعة فقط؛ لا API أو حفظ.";
  render();
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ترتيب الردود وحالة المتابعة</summary>
      <ol class="mt-2 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ابدأ A ثم غيّر المخزن إلى B</strong><p>الرمز CAM-01 نفسه، لكن B لم يُفحص. لا تظهر نتيجة A على B، ولا تُفتح المعاينة.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ابدأ B، احسم أحدث فحص بالقبول، ثم أقدم فحص بالرفض</strong><p>B يظل مقبولًا. لا يظهر خطأ A على حقل B؛ المعاينة تعرض B / CAM-01 فقط. سجل الرد القديم منفصل.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ارجع إلى A، ابدأ فحصًا، ثم B ثم A</strong><p>احسم الرد القديم بالقبول. A ما زال غير مفحوص في دورة السياق الحالية؛ تساوي النص لا يكفي، والمعاينة مغلقة.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>افحص A من جديد ورد بالرفض، ثم عدّل الرمز</strong><p>يظهر الرفض مع aria-invalid=true للرمز الحالي فقط. بعد التعديل يعود «لم يُفحص» مع aria-invalid=false، وليس «مقبولًا»، والمعاينة تبقى مغلقة.</p></li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تعذّر الفحص ثم أعد المحاولة</strong><p>اختَر رد «تعذّر الفحص»: حالة <bdi dir="ltr">unavailable</bdi> مستقلة، والمعاينة مغلقة دون إسناد خطأ للرمز (<bdi dir="ltr">aria-invalid=false</bdi>). أعد فحص السياق بنفس الرمز ومعرّف جديد؛ لو تأخر تعذّر فحص سابق لا يغيّر الحكم الحالي. لا نعدّ غياب خطأ الحقل نجاحًا.</p></li>
      </ol>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/FRONTEND_EXECUTION_LOG.md</code></bdi> وثّق الحقول التي يعتمد عليها التحقق، والطلب الذي ينتمي إليه الرد، وإعادة التحقق قبل المتابعة. جرّب تبديل السياق دون تغيير النص، وعودة السياق السابق، ورد قبول أو رفض أو تعذّر فحص متأخر. حتى قبول فحص حقيقي لا يثبت حق المستخدم في الحفظ أو استمرار التوفر؛ الخادم يحتاج إعادة تحقق عند الكتابة حسب عقده. لا API أو صلاحيات أو حفظ أو تجربة قارئ شاشة حقيقي هنا. مثال للنسخ وليس ملف تنزيل مستقلًا. <a href="#frontend-draft-snapshot-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق عن لقطة طلب الكتابة السابق</a>.</p>
    <!-- reader-example-return:frontend-scoped-validation-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="frontend-reset-baseline-proof">
    <h4 id="frontend-reset-baseline-proof" class="text-lg font-black">تمرين: ألغيت التعديل، ليش رجعت نسخة أقدم من آخر قيمة مؤكدة؟</h4>
    <p class="mt-2 leading-7">في نموذج HTML أصلي يبدأ بلقطة R-1 v1 (Title v1 والإشعار محدد)، ثم نحمّل لقطة v2 مؤكدة تمثيليًا (Title v2 والإشعار غير محدد). النموذجان يعرضان نفس القيم مباشرةً. لكن <bdi dir="ltr"><code>form.reset()</code></bdi> يعيد عناصر التحكم إلى قيمها الافتراضية الحالية، وليس إلى أحدث لقطة في ذاكرة التطبيق تلقائيًا. تغيير value وchecked وحدهما لا يكفي لتحديث مرجع الإلغاء.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>النموذج الأول</strong><p class="mt-1 text-sm leading-7">نعدّل value وchecked فقط عند تحميل v2، ونترك defaultValue وdefaultChecked كما كانت. بعد إلغاء تحرير لاحق افحص العنوان والاختيار معًا، لا رسالة الزر فقط.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>النموذج الثاني</strong><p class="mt-1 text-sm leading-7">نحدّث القيم ومرجع الإلغاء عند تحميل اللقطة المؤكدة فقط. لا نحدّث هذا المرجع مع كل كتابة في المسودة؛ وإلا لن يستطيع المستخدم الرجوع.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>reset_baseline_lab.html</code></bdi> وافتحه محليًا. لكل نموذج حمّل v2، عدّل العنوان واختر الإشعار، ثم اضغط إلغاء التحرير. كرر التعديل والإلغاء. يقرأ الحارس بعد انتهاء reset الأصلي، لأن حدث reset نفسه يسبق إعادة القيم. لا يوجد اتصال خادم أو تخزين؛ تعطّل عناصر التدريب قبل JavaScript.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · reset_baseline_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مرجع إلغاء التحرير">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width,initial-scale=1"&gt;
&lt;title&gt;مرجع إلغاء التحرير&lt;/title&gt;
&lt;style&gt;
  body{font:16px/1.6 system-ui;margin:12px}
  *{box-sizing:border-box}
  form{border:1px solid #8896a6;border-radius:12px;margin-block:12px;padding:10px;min-width:0}
  fieldset{min-width:0;padding:8px}
  label,button,input{font:inherit}
  label{display:block}
  input:not([type=checkbox]){width:100%;min-height:44px;direction:ltr}
  .choice{display:flex;align-items:center;gap:8px;min-height:44px}
  input[type=checkbox]{width:22px;height:22px}
  button{min-width:44px;min-height:44px;max-width:100%;margin-block:4px;padding:6px}
  output{overflow-wrap:anywhere}
  :focus-visible{outline:2px solid #1d4ed8;outline-offset:2px}
&lt;/style&gt;
&lt;h1&gt;نفس اللقطة، مرجع إلغاء مختلف&lt;/h1&gt;
&lt;p&gt;قيم تمثيلية في الذاكرة فقط. لا إرسال أو حفظ.&lt;/p&gt;
&lt;form id="old" aria-label="تغيير القيم فقط"&gt;
  &lt;h2&gt;تغيير القيم فقط&lt;/h2&gt;
  &lt;fieldset disabled&gt;
    &lt;legend&gt;مسودة تدريبية R-1&lt;/legend&gt;
    &lt;label for="old-title"&gt;العنوان&lt;/label&gt;
    &lt;input id="old-title" name="title" value="Title v1"&gt;
    &lt;label class="choice"&gt;&lt;input type="checkbox" name="notify" checked&gt; إرسال إشعار&lt;/label&gt;
    &lt;button type="button" class="load"&gt;تحميل لقطة v2 التمثيلية&lt;/button&gt;
    &lt;button type="reset"&gt;إلغاء التحرير محليًا&lt;/button&gt;
  &lt;/fieldset&gt;
  &lt;p&gt;مرجع الإلغاء المتوقع: &lt;output class="baseline" aria-label="مرجع الإلغاء المتوقع"&gt;v1&lt;/output&gt;&lt;/p&gt;
  &lt;p role="status" class="status"&gt;JavaScript مطلوب. لم يُنفّذ.&lt;/p&gt;
&lt;/form&gt;
&lt;form id="current" aria-label="تحديث القيم ومرجع الرجوع"&gt;
  &lt;h2&gt;تحديث القيم ومرجع الرجوع&lt;/h2&gt;
  &lt;fieldset disabled&gt;
    &lt;legend&gt;مسودة تدريبية R-1&lt;/legend&gt;
    &lt;label for="current-title"&gt;العنوان&lt;/label&gt;
    &lt;input id="current-title" name="title" value="Title v1"&gt;
    &lt;label class="choice"&gt;&lt;input type="checkbox" name="notify" checked&gt; إرسال إشعار&lt;/label&gt;
    &lt;button type="button" class="load"&gt;تحميل لقطة v2 التمثيلية&lt;/button&gt;
    &lt;button type="reset"&gt;إلغاء التحرير محليًا&lt;/button&gt;
  &lt;/fieldset&gt;
  &lt;p&gt;مرجع الإلغاء المتوقع: &lt;output class="baseline" aria-label="مرجع الإلغاء المتوقع"&gt;v1&lt;/output&gt;&lt;/p&gt;
  &lt;p role="status" class="status"&gt;JavaScript مطلوب. لم يُنفّذ.&lt;/p&gt;
&lt;/form&gt;
&lt;script&gt;
  for (const form of document.querySelectorAll("form")) {
    const title = form.elements.namedItem("title");
    const notify = form.elements.namedItem("notify");
    const baseline = form.querySelector(".baseline");
    const status = form.querySelector(".status");
    const load = form.querySelector(".load");

    // These fixed fixtures represent already confirmed values.
    let confirmed = {title:"Title v1", notify:true};
    function render() {
      const same = title.value === confirmed.title &amp;&amp;
        notify.checked === confirmed.notify;
      status.textContent = same
        ? "القيم تطابق اللقطة التمثيلية."
        : "القيم لا تطابق اللقطة التمثيلية.";
      status.dataset.match = String(same);
    }
    form.addEventListener("submit", event =&gt; event.preventDefault());
    form.addEventListener("input", render);
    form.addEventListener("reset", () =&gt; {
      // The reset event is dispatched before native controls reset.
      // Read in the next task, after the native reset completes.
      setTimeout(render, 0);
    });
    load.addEventListener("click", () =&gt; {
      confirmed = {title:"Title v2", notify:false};
      baseline.textContent = "v2: Title v2 / notify=false";
      if (form.id === "current") {
        title.defaultValue = confirmed.title;
        notify.defaultChecked = confirmed.notify;
      }
      title.value = confirmed.title;
      notify.checked = confirmed.notify;
      render();
    });
    form.querySelector("fieldset").disabled = false;
    render();
  }
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف القيم الفعلية بعد إلغاء التحرير</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>بعد تحميل v2، كلا النموذجين يظهران Title v2 وإشعارًا غير محدد. مقارنة الشاشة قبل التحرير وحدها لا تكشف المشكلة.</li>
        <li>بعد تعديل جديد ثم إلغاء، النموذج الأول يرجع Title v1 والإشعار محدد؛ لا يطابق المرجع v2. النموذج الثاني يرجع Title v2 والإشعار غير محدد؛ يطابق v2 في الحقلين حتى عند تكرار التحرير والإلغاء.</li>
        <li>تحديث defaultValue وdefaultChecked مع كل إدخال خطأ أيضًا؛ الإلغاء سيبقي آخر تحرير بدل آخر لقطة معتمدة. اختبر النص والاختيار والحالة بعد الإلغاء، لا النص الظاهر وحده.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">هذا مثال عناصر HTML أصلية غير متحكم بها من React؛ في النموذج المتحكم بالحالة نفّذ الإلغاء بإرجاع حالة المسودة إلى اللقطة المعتمدة وفق عقد التطبيق، لا تعتمد على reset وحده. عند الرد المتأخر أو المفقود لا تستبدل مرجع الإلغاء بقيمة غير مؤكدة؛ <a href="#frontend-draft-snapshot-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع مثال لقطة الطلب أثناء الانتظار</a>. سجّل في <bdi dir="ltr"><code>docs/FRONTEND_EXECUTION_LOG.md</code></bdi> الهوية والإصدار والحقول قبل/بعد الإلغاء، وافحص الرحلة الفعلية أو سجّل «لم يُنفّذ». لا API أو حفظ دائم أو فحص قارئ شاشة فعلي. هذا مثال للنسخ فقط، لا تنزيل مستقل.</p>
    <!-- reader-example-return:frontend-reset-baseline-proof -->
  </section>

  <!-- 4. The Strict Execution Loop -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. حلقة التنفيذ الهندسية الصارمة (The Execution Loop)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لكل مهمة ذرية ينجزها الوكيل، يتبع الطالب دورة العمل الهندسية الثلاثية دون استثناء:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>المرحلة</th>
            <th>الإجراء الهندسي الدقيق</th>
            <th>الأمر أو الأداة المستخدمة</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. فحص التغيير (Check Change)</strong></td>
            <td>تشغيل فحص الأنواع الثابت وبناء المشروع للتأكد من خلو الكود من الأخطاء، ثم فحص التجاوب على المتصفح</td>
            <td><code>npx tsc --noEmit && npm run build</code> وفحص عروض 390px و768px</td>
          </tr>
          <tr>
            <td><strong>2. الرجوع للمتطلبات والتصميم (Return to Specs)</strong></td>
            <td>مقارنة المخرج الناتج مع <code>docs/PRD.md</code> للتأكد من الوظيفة، ومع <code>DESIGN.md</code> ومراجع Stitch للتأكد من الهوية البصرية وعدم تجاوز النطاق</td>
            <td>مطابقة بصرية ووظيفية صارمة مع وثائق المشروع المعتمدة</td>
          </tr>
          <tr>
            <td><strong>3. حفظ العمل في Git (Save Work)</strong></td>
            <td>مراجعة الملفات المعدلة بدقة عبر <code>git status</code>، وإضافة الملفات المنجزة، وتسجيل Commit وصفي نظيف يوثق إنجاز المهمة</td>
            <td><code>git status</code> ثم <code>git add [files]</code> ثم <code>git commit -m "feat: ..."</code></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Visual Diagram: The Strict Execution Loop -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (17): حلقة التنفيذ البرمجية (فحص التغيير &larr; مراجعة المتطلبات والتصميم &larr; حفظ العمل)</h4>
    <p id="frontend-incremental-implementation-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض حلقة التنفيذ التدريجي بالحجم الكامل" aria-describedby="frontend-incremental-implementation-diagram-scroll-help">
      <svg viewBox="0 0 800 260" width="800" height="260" style="background: #0f172a; border-radius: 8px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط حلقة التنفيذ البرمجية">
          <rect data-diagram-ground x="0" y="0" width="800" height="260" rx="8" fill="#0f172a"/>
          <!-- Step 1: Implement Atomic Task -->
          <rect x="30" y="45" width="210" height="170" rx="8" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
          <text x="135" y="75" fill="#60a5fa" font-size="13" font-weight="bold" text-anchor="middle">1. تنفيذ المهمة وتوقف الوكيل</text>
          <text x="135" y="110" fill="#cbd5e1" font-size="11" text-anchor="middle">/speckit-implement</text>
          <text x="135" y="140" fill="#94a3b8" font-size="11" text-anchor="middle">تعديل نطاق التذكرة فقط</text>
          <text x="135" y="170" fill="#ef4444" font-size="10" font-weight="bold" text-anchor="middle">STOP Directive</text>

          <!-- Arrow 1 -->
          <line x1="240" y1="130" x2="280" y2="130" stroke="#3b82f6" stroke-width="2"/>

          <!-- Step 2: Check Change & Return to Specs -->
          <rect x="280" y="45" width="230" height="170" rx="8" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>
          <text x="395" y="75" fill="#fbbf24" font-size="13" font-weight="bold" text-anchor="middle">2. فحص التغيير والمراجعة</text>
          <text x="395" y="105" fill="#34d399" font-size="11" text-anchor="middle">tsc --noEmit && npm run build</text>
          <text x="395" y="135" fill="#cbd5e1" font-size="11" text-anchor="middle">مقارنة مع PRD وDESIGN.md</text>
          <text x="395" y="165" fill="#94a3b8" font-size="11" text-anchor="middle">فحص التجاوب (390, 768, 1440px)</text>
          <text x="395" y="195" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">UI/UX Pro Max Checklist</text>

          <!-- Arrow 2 -->
          <line x1="510" y1="130" x2="550" y2="130" stroke="#f59e0b" stroke-width="2"/>

          <!-- Step 3: Save Work in Git -->
          <rect x="550" y="45" width="220" height="170" rx="8" fill="#1e293b" stroke="#10b981" stroke-width="2"/>
          <text x="660" y="75" fill="#34d399" font-size="13" font-weight="bold" text-anchor="middle">3. حفظ العمل في Git</text>
          <text x="660" y="110" fill="#cbd5e1" font-size="11" text-anchor="middle">git status & diff</text>
          <text x="660" y="140" fill="#94a3b8" font-size="11" text-anchor="middle">git add [specific files]</text>
          <text x="660" y="170" fill="#34d399" font-size="10" font-weight="bold" text-anchor="middle">git commit -m "feat: ..."</text>
          <text x="660" y="195" fill="#a78bfa" font-size="9" text-anchor="middle">التالي بعد تحقق البوابة</text>
        </svg>
    </div>
    <section aria-label="شرح حلقة التنفيذ التدريجي" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>نفّذ التذكرة المحددة فقط ضمن الملفات والنطاق المصرّح بهما، وتوقف عند بوابة المراجعة بدل بدء مهمة أخرى تلقائيًا.</li><li>افحص الفرق ونفّذ الأوامر المتاحة واختبر الرحلة المطلوبة على النسخة نفسها. نجاح البناء لا يعني تحقق رحلة المستخدم؛ سجّل نتائج Passed وFailed وNot Run بصدق.</li><li>راجع الملفات والمرحلة في Git ثم احفظ التغيير عند توفر الإذن والدليل. تحقق من المرجع البعيد فقط إذا طُلب الرفع، ولا تساوِ commit أو push بالنشر. تقدّم للمهمة التالية بعد تحقق شروطها.</li></ol></section>
  </div>

  <!-- 5. Prompts and Commands Section -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. برومبتات التنفيذ والتدقيق النهائي وتسليم GitHub</h3>

    <!-- PROMPT 28 Implement -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 28 — speckit-implement (Execute One Task Only)</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>/speckit-implement
Implement ONLY the next pending task from tasks.md.
Read DESIGN.md and approved Stitch reference first. Use UI/UX Pro Max
for relevant layout/interaction work. Reuse code. After changes run checks,
list changed files, verify acceptance criteria, and STOP.</code></pre>
    </div>

    <!-- PROMPT 29 Final Frontend QA -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 29 — Final Frontend QA</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Frontend QA and Accessibility Auditor.
Verify all screens, routes, role-based navigation, forms, mock interactions,
loading/empty/error states, design fidelity and responsiveness at 390,
768, 1024, 1366 and 1440 px. Compare against PRD, UX Blueprint,
SCREEN_INVENTORY, DESIGN.md and Stitch references.
Run only available checks, e.g. TypeScript, lint, build, and browser tests.
Report actual Passed / Failed / Not Run results.
Save docs/FINAL_FRONTEND_QA.md. Do not claim tests passed unless executed.
Do not build backend.</code></pre>
    </div>

    <!-- PROMPT 30 GitHub Handoff -->
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 30 — GitHub Handoff</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Developer preparing a reviewable frontend delivery.
Check git status, changed files, secrets and the final QA report.
Propose a clear commit plan and Pull Request summary covering scope,
screens, tests, limitations, out-of-scope backend work and next steps.
Do not expose keys. Request approval before pushing or opening a PR.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * ASSEMBLED WAVE 2 ENTRIES FOR TICKET 12 (POSITIONS 34, 35, 36, 37)
 * ========================================================================= */
export const t12Entries: TopicItem[] = [
  {
    id: 'frontend-architecture-planning',
    number: '34',
    slug: 'frontend-architecture-planning',
    title: 'تخطيط واجهة المستخدم وهندسة الفرونت إند (Frontend Planning)',
    subtitle: 'تفكيك الواجهة إلى مسارات ومكونات وعقود بيانات ومهام ذرية صغيرة قابلة للتحقق',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'تخطيط الفرونت إند',
    summary: 'تحويل متطلبات PRD وتصميمات Stitch ومراجع الشاشات إلى خطة معمارية محكمة للفرونت إند قبل كتابة سطر كود واحد. تفكيك التطبيق إلى شجرة مسارات (Next.js App Router)، ومخطط هرمية المكونات (UI Primitives vs Feature Modules)، وعقود بيانات مكتوبة بدقة (TypeScript Data Contracts)، وجدولة المهام الذرية الصغيرة (Small Verifiable Tasks) مع تحديد المدخلات والمخرجات ومعايير القبول وأوامر التحقق لكل مهمة، مع عزل حدود الفرونت إند وتجنب التورط في كود الخادم.',
    tags: ['Frontend Planning', 'Next.js App Router', 'Routes Map', 'Component Hierarchy', 'Data Contracts', 'Atomic Tasks', 'Small Verifiable Tasks', 'Acceptance Criteria'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 7,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic34FrontendPlanningHtml),
    htmlContent: topic34FrontendPlanningHtml,

    goal: 'إعداد خطة معمارية شاملة للواجهة الأمامية لمشروع الطالب تحدد شجرة المسارات، وهرمية المكونات، وعقود البيانات، وتقسم العمل إلى مهام برمجية صغيرة ومستقلة قابلة للتحقق الفوري مع عزل نطاق الواجهة بالكامل.',
    prerequisites: [
      'وثيقة متطلبات المنتج المعتمدة docs/PRD.md (الموضوع 03)',
      'نظام التصميم DESIGN.md ومراجع شاشات Stitch (الموضوعان 22 و29)',
      'جرد الشاشات docs/SCREEN_INVENTORY.md والنموذج التفاعلي (الموضوعان 20 و23)',
      'أساسيات Next.js وTypeScript وTailwind CSS (المواضيع 30-33)'
    ],
    steps: [
      '1. اقرأ وثائق PRD وجرد الشاشات ونظام التصميم DESIGN.md لاستيعاب كافة رحلات المستخدم وحالات الواجهة المطلوبة دون تخمين.',
      '2. صمم شجرة المسارات (Routes Map) لمشروعك وفق Next.js App Router مع تحديد الصفحات العامة والمسارات المحمية وملفات layout وloading وerror.',
      '3. خطط هرمية المكونات (Component Architecture): افصل المكونات القاعدية (UI Primitives) عن المكونات المركبة (Feature Components) وحدد بوضوح Server Components مقابل Client Components.',
      '4. حدد عقود البيانات للواجهة (Frontend Data Contracts) واكتب الأنواع (TypeScript Interfaces) لكل نموذج بيانات دون انتظار اكتمال الخادم.',
      '5. فكك مراحل التنفيذ إلى مهام ذرية صغيرة قابلة للتحقق (Small Verifiable Tasks) وحدد لكل مهمة: المعرّف (ID)، المدخلات، المخرجات، ومعايير القبول (Acceptance Criteria).',
      '6. وثّق الخطة المعمارية في docs/FRONTEND_PLAN.md وجدول المهام في docs/FRONTEND_TASKS.md وخريطة المسارات في docs/ROUTES_MAP.md.'
    ],
    promptRefs: [
      'prompt-24-frontend-only-next-js-plan',
      'prompt-26-select-next-implementation-phase',
      'prompt-31-frontend-phased-implementation-plan'
    ],
    outputs: [
      'docs/FRONTEND_PLAN.md',
      'docs/FRONTEND_TASKS.md',
      'docs/ROUTES_MAP.md',
      'docs/COMPONENT_ARCHITECTURE.md',
      'docs/FRONTEND_DATA_CONTRACTS.md'
    ],
    checklist: [
      'تحديد شجرة مسارات التطبيق في docs/ROUTES_MAP.md وفق Next.js App Router.',
      'هرمية المكونات تفصل UI Primitives عن مكونات الميزات وتحدد Client vs Server.',
      'صياغة عقود بيانات واضحة ومكتوبة الأنواع (TypeScript) في docs/FRONTEND_DATA_CONTRACTS.md.',
      'تفكيك الواجهة إلى مهام ذرية صغيرة لا تتجاوز خطوة واحدة قابلة للفحص.',
      'تحديد المدخلات والاعتماديات ومعايير القبول وأمر الفحص لكل مهمة في docs/FRONTEND_TASKS.md.',
      'الالتزام الصارم بحدود الفرونت إند وعدم ادعاء تكامل مع خادم أو قاعدة بيانات حقيقية قبل ربطهما.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 34,
  },
  {
    id: 'ui-ux-pro-max-review',
    number: '35',
    slug: 'ui-ux-pro-max-review',
    title: 'مراجعة معايير التجربة والواجهة بـ UI/UX Pro Max',
    subtitle: 'تدقيق خطة وتصميم المكونات بمعايير الجودة البصرية وإمكانية الوصول وتجاوب الشاشات قبل وبعد التنفيذ',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'مراجعة الواجهة والتجربة',
    summary: 'توظيف أداة ومهارة UI/UX Pro Max في موضع استخدامها الطبيعي قبل بدء الكود وبعد بناء المكونات، لمراجعة خطة الواجهة وتدقيق المعايير البصرية وإمكانية الوصول (Accessibility: WCAG AA) وملاءمة اللمس وتجاوب الشاشات (320px, 390px, 768px, 1024px, 1440px). شرح التثبيت من المصدر الرسمي ومراجعة الأوامر مقابل المستودع المعتمد، وتطبيق بروتوكول المراجعة خطوة بخطوة لمنع التنافر البصري وتوليد توصيات تصحيحية دقيقة دون المساس بالهوية البصرية المعتمدة في DESIGN.md.',
    tags: ['UI/UX Pro Max', 'Design Audit', 'Accessibility', 'WCAG AA', 'Responsive Design', 'Touch Targets', 'Official Sources Verification', 'Visual Polish'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 5,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic35UiUxProMaxHtml),
    htmlContent: topic35UiUxProMaxHtml,

    goal: 'إجراء تدقيق احترافي شامل لخطة وتصميم مكونات الواجهة باستخدام UI/UX Pro Max من مصدرها الرسمي، وتوثيق ملاحظات التصميم وإمكانية الوصول والتجاوب في تقرير docs/UI_UX_PRO_MAX_AUDIT.md لتوجيه مرحلة التنفيذ.',
    prerequisites: [
      'خطة الفرونت إند وجدول المهام (الموضوع 34)',
      'نظام التصميم المعتمد DESIGN.md (الموضوع 29)',
      'مراجع شاشات Stitch المعتمدة (الموضوع 29)',
      'مهارات الوكيل وكيفية استدعاء المهارات (الموضوع 26)'
    ],
    steps: [
      '1. راجع الأوامر مقابل المصادر الرسمية: افحص مستودع github.com/nextlevelbuilder/ui-ux-pro-max-skill واطلع على صيغ التثبيت المعتمدة رسميًا.',
      '2. ثبّت الأداة أو استدعِ المهارة: اختر بين التثبيت المعتمد (npm i -g ui-ux-pro-max-cli ثم uipro init --ai antigravity) أو التشغيل المباشر دون تثبيت عام (npx ui-ux-pro-max-cli init --ai antigravity).',
      '3. شغل بروتوكول مراجعة ما قبل الكود (Pre-Coding Audit): قارن مواصفات الشاشة الحالية في FRONTEND_PLAN.md مع DESIGN.md لضبط التباين والمسافات وهرمية الخطوط.',
      '4. دقق معايير إمكانية الوصول (A11y): قس تباين النص في كل وضع (4.5:1 للنص العادي و3:1 للنص الكبير) دون تقريب قبل الحكم، وافحص الأسماء القابلة للإدراك ومؤشرات التركيز.',
      '5. افحص ملاءمة الهواتف والشاشات اللمسية: تأكد من أن جميع الأزرار وعناصر النقر تحقق الحجم الأدنى للأهداف اللمسية (44×44px على الأقل).',
      '6. وثّق نتائج المراجعة والتوصيات التصحيحية في docs/UI_UX_PRO_MAX_AUDIT.md مع وسم الأوامر والمصادر بوضوح.'
    ],
    promptRefs: [
      'prompt-25-ui-ux-pro-max-review-before-coding'
    ],
    outputs: [
      'docs/UI_UX_PRO_MAX_AUDIT.md',
      'تقرير مراجعة التجاوب وإمكانية الوصول لكل شاشة'
    ],
    checklist: [
      'مراجعة أوامر التثبيت والتشغيل مقابل المستودع الرسمي (github.com/nextlevelbuilder/ui-ux-pro-max-skill).',
      'تشغيل بروتوكول المراجعة الاستباقية للمكونات قبل كتابة الكود البرمجي.',
      'التحقق من تباين النص في كل وضع وفق معيار WCAG AA المناسب لحجمه ووزنه.',
      'فحص أهداف اللمس (Touch Targets >= 44x44px) وتجاوب المكونات على 320px و390px و768px.',
      'عدم تغيير الهوية البصرية المعتمدة في DESIGN.md بل ضبط الاتساق معها.',
      'توثيق مخرجات الفحص في docs/UI_UX_PRO_MAX_AUDIT.md مع تصنيف المشكلات وإجراءات التصحيح.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 35,
  },
  {
    id: 'spec-kit-workflow',
    number: '36',
    slug: 'spec-kit-workflow',
    title: 'تنظيم المواصفات وتطوير الميزات بـ Spec Kit',
    subtitle: 'منهجية التطوير القائم على المواصفات: الدستور، التخصيص، التوضيح، التخطيط، والمهام',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'منهجية المواصفات والتنفيذ',
    summary: 'اعتماد منهجية Spec Kit الرسمية (GitHub Spec Kit / specify-cli) لإدارة تطوير ميزات الفرونت إند ميزة بميزة انطلاقاً من المواصفات الصارمة. فحص الأداة من مصدرها الرسمي (github.com/github/spec-kit)، ومتطلبات Python/uv، وأوامر التهيئة (specify init --here --integration agy). تدريب الطالب على حلقة التطوير المنضبطة: الدستور الهندسي (Constitution) لمنع تجاوز الحدود، ثم التخصيص (Specify)، والتوضيح (Clarify) لمنع الهلوسة، ثم التخطيط الفني للميزة (Plan)، وتقسيم المهام (Tasks)، والتحليل الاتساقي (Analyze)، مع حفظ العمل بنسخة احتياطية أو Commit قبل التهيئة.',
    tags: ['Spec Kit', 'GitHub Spec Kit', 'specify-cli', 'Constitution', 'Specification-Driven Development', 'Slash Commands', 'Official Sources Verification', 'Feature Planning'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 4,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic36SpecKitHtml),
    htmlContent: topic36SpecKitHtml,

    goal: 'إعداد بيئة Spec Kit الرسمية وتأسيس دستور المشروع البرمجي للواجهة، وتوليد حزمة مواصفات وتخطيط ومهام تفصيلية متسقة لميزة واحدة من ميزات MVP (مثل تصفح المعدات في BorrowHub) دون كتابة كود عشوائي.',
    prerequisites: [
      'خطة الفرونت إند وهرمية المسارات (الموضوع 34)',
      'ملاحظات مراجعة UI/UX Pro Max (الموضوع 35)',
      'بيئة Python وأداة uv وفق الدليل الرسمي',
      'نسخة محفوظة (Git Commit) لمستودع المشروع قبل بدء التهيئة'
    ],
    steps: [
      '1. راجع الأداة مقابل المصدر الرسمي: تحقق من مستودع github.com/github/spec-kit وأدلة specify-cli ومتطلبات Python/uv.',
      '2. احفظ العمل الحالي: أنشئ Git commit نظيفاً للمستودع قبل تشغيل أي أمر تهيئة حتى تقدر تراجع التغييرات بعد التهيئة.',
      '3. ثبّت الأداة وهيئ المشروع: شغّل uv tool install specify-cli ثم specify version ثم specify init --here --integration agy (أو إضافة --script ps لـ PowerShell).',
      '4. أنشئ دستور الفرونت إند (Constitution): صغ دستور المشروع في مسار Spec Kit الافتراضي (.specify/memory/constitution.md) مانعاً استخدام any، وملزماً بتوكنز DESIGN.md، وموجهاً لمعالجة حالات Loading/Empty/Error.',
      '5. طبق دورة الميزة المحددة (Feature Loop): نفذ مرحلة التخصيص (/speckit-specify) لعزل ميزة واحدة، ثم التوضيح (/speckit-clarify) لإغلاق الفجوات دون هلوسة.',
      '6. فكك الميزة فنياً وحلل الاتساق: نفذ /speckit-plan و/speckit-tasks ثم /speckit-analyze لضمان تطابق المهام مع المواصفة قبل الانتقال للتنفيذ.'
    ],
    promptRefs: [
      'prompt-27-spec-kit-constitution',
      'prompt-28-spec-kit-per-feature'
    ],
    outputs: [
      '.specify/memory/constitution.md',
      'specs/001-equipment-browsing/spec.md',
      'specs/001-equipment-browsing/plan.md',
      'specs/001-equipment-browsing/tasks.md'
    ],
    checklist: [
      'مراجعة أوامر Spec Kit مقابل المستودع الرسمي (github.com/github/spec-kit) وتأكيد متطلبات uv/python.',
      'أخذ Commit نظيف قبل التهيئة لحماية ملفات المشروع من الكتابة غير المقصودة.',
      'صياغة دستور الفرونت إند في .specify/memory/constitution.md وفق قيود TypeScript ونظام التصميم.',
      'تشغيل خطوات Spec Kit منفصلة خطوة بخطوة وعدم دمج أوامر Slash في أمر طرفية واحد.',
      'تطبيق مرحلة Clarify لمنع التخمين وحسم الأسئلة المفتوحة بالمصادر المعتمدة.',
      'إجراء مرحلة Analyze لفحص اتساق المواصفة مع الخطة والمهام قبل بدء الكود، وإعادة المراجعة إذا اعتُمد تغيير لاحق.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 36,
  },
  {
    id: 'frontend-incremental-implementation',
    number: '37',
    slug: 'frontend-incremental-implementation',
    title: 'التنفيذ التدريجي للفرونت إند وحالات الواجهة',
    subtitle: 'بناء الواجهة مهمة تلو الأخرى، إدارة البيانات التمثيلية، وحلقة فحص التغيير وحفظ العمل',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'تنفيذ الواجهة الأمامية',
    summary: 'التنفيذ العملي التدريجي لواجهة المستخدم مهمة تلو الأخرى (Task by Task) وفق خطة Spec Kit ومهام FRONTEND_TASKS.md. تطبيق حلقة التنفيذ الهندسية الصارمة: فحص التغيير البرمجي (TypeScript tsc --noEmit, build, responsive checks) → الرجوع للمتطلبات والتصميم (PRD, DESIGN.md, Stitch) → حفظ العمل في Git (commit منظم لكل مهمة). استخدام بيانات تمثيلية صريحة (Mock Data) مكتوبة الأنواع (Typed Contracts) مع التوضيح البات لحدود الفرونت إند: لا خادم حقيقي، لا قاعدة بيانات فعلية، ولا ادعاء تكامل حتى مرحلة الربط.',
    tags: ['Frontend Implementation', 'Incremental Coding', 'Mock Data', 'UI States', 'Execution Loop', 'Verification Cycle', 'Git Commit Loop', 'Frontend-Only Boundary'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 3,
    codeSnippetCount: 6,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic37FrontendImplementationHtml),
    htmlContent: topic37FrontendImplementationHtml,

    goal: 'تنفيذ مهام الفرونت إند المجدولة تدريجياً وبناء مكونات الواجهة بحالاتها الكاملة (Loading, Empty, Error, Success) مع بيانات تمثيلية typed، واتباع حلقة التنفيذ الصارمة (فحص التغيير → مراجعة التصميم → حفظ العمل) لكل مهمة منجزة.',
    prerequisites: [
      'خطة ومسارات الفرونت إند (الموضوع 34)',
      'مراجعة UI/UX Pro Max (الموضوع 35)',
      'دستور ومواصفات ومهام Spec Kit (الموضوع 36)',
      'بيانات تمثيلية مطابقة لـ ERD ومكتوبة الأنواع (الموضوعان 25 و30)'
    ],
    steps: [
      '1. اختر المهمة التالية الجاهزة فقط من FRONTEND_TASKS.md التي تحققت كافة اعتمادياتها السابقة ولا تنفذ كوداً عشوائياً.',
      '2. ابنِ المكون بنظام البيانات التمثيلية (Mock Data): استهلك أنواع TypeScript المعتمدة وبيانات تمثيلية واضحة في src/data/mock/ دون ادعاء تكامل مع خادم.',
      '3. غطِّ حالات الواجهة الأربع في كل شاشة: الحالة العادية (Success)، وحالة التحميل (Loading / Skeleton)، وحالة الفراغ (Empty State)، وحالة الخطأ (Error State).',
      '4. شغّل حلقة فحص التغيير (Check Change): نفّذ npx tsc --noEmit وnpm run build وتأكد من خلو الشيفرة من أي أخطاء ومن التجاوب على كافة المقاسات.',
      '5. ارجع للمتطلبات والتصميم (Return to Specs): قارن النتيجة البصرية مع DESIGN.md ومراجع Stitch، وتأكد من عدم تجاوز نطاق المهمة المحدد في PRD.',
      '6. احفظ العمل في Git (Save Work): افحص git status، وأضف الملفات المعدلة تحديداً، وأنشئ commit وصفي للمهمة المكتملة، وكرر الدورة للمهمة التالية.'
    ],
    promptRefs: [
      'prompt-28-spec-kit-per-feature',
      'prompt-29-final-frontend-qa',
      'prompt-30-github-handoff'
    ],
    outputs: [
      'مكونات واجهة المستخدم التفاعلية (src/components/ وsrc/app/)',
      'ملف البيانات التمثيلية المكتوبة src/data/mock/ وsrc/types/',
      'docs/FRONTEND_EXECUTION_LOG.md (سجل دورة التنفيذ والتحقق)',
      'سجل Git commits منظم يوثق إنجاز كل مهمة بشكل مستقل'
    ],
    checklist: [
      'تنفيذ مهمة واحدة في كل مرة والتوقف الفوري عند اكتمال معايير قبولها.',
      'استخدام Mock Data مصرح بكونها تمثيلية مع منع ادعاء وجود API حقيقي في هذه المرحلة.',
      'تغطية الحالات الأربع للواجهة: التحميل، الفراغ، الخطأ، والنجاح لكل مكون رئيسي.',
      'فحص التغيير بأوامر الطرفية (tsc --noEmit && npm run build) وفحص Responsive.',
      'الرجوع للمتطلبات وتدقيق التطابق مع PRD وDESIGN.md ومراجع Stitch قبل الاعتماد.',
      'حفظ العمل بـ Git commit نظيف يصف المهمة بعد اجتياز الفحص وعدم مراكمة التغييرات.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 37,
  },
];
