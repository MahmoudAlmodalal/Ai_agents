import { PLANTUML_TRAINING_SOURCES, plantUmlSourceHtml, plantUmlSourceDataUrl } from '@/src/data/plantumlTrainingSources';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 10: PlantUML Tool & Live Editors
 * Sequence Position: 10
 * ========================================================================= */
export const topic10Html = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-10-plantuml" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 10 · المحطة الأساسية</span>
    <span class="step-pill">أدوات النمذجة السلوكية ككود</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">أداة ومحرر PlantUML للنمذجة الهندسية ككود</h2>
      <div class="step-subtitle">فهم بيئة PlantUML والفرق بينها وبين Mermaid ومحررات التصيير المباشر وقوالب الكود القابلة للنسخ</div>
    </div>
  </div>

  <!-- 1. Philosophy of PlantUML -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. فلسفة أداة PlantUML في مسار هندسة البرمجيات</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تُعد <strong>PlantUML</strong> أداة مفتوحة المصدر لكتابة أنواع متعددة من المخططات بصيغة نصية ضمن منهجية <em>Diagrams as Code</em>. وهي توفر صياغة شائعة لمفاهيم UML مثل الفواعل وحالات الاستخدام وحدود النظام، لكن قبول الشيفرة من المصيّر لا يثبت التوافق مع كل أجزاء معيار UML أو صحة النموذج بالنسبة إلى المتطلبات.
      بينما يمكن استخدام Mermaid لبعض الرسوم السريعة التي يدعمها المضيف، تتيح PlantUML صياغة مخططات UML-style وحفظ مصدرها النصي. راجع مرجع الأداة للأنواع والعلاقات المدعومة، ثم راجع معنى المخطط مقابل متطلبات المشروع.
    </p>

    <!-- Distinction from Mermaid Table -->
    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>وجه المقارنة</th>
            <th>أداة PlantUML</th>
            <th>أداة Mermaid.js</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المعيار الهندسي</strong></td>
            <td>صياغة نصية لمجموعة من عناصر UML-style مثل Actors وUse Cases وBoundaries؛ قبول المصيّر لا يثبت التوافق الكامل أو المعنى الصحيح</td>
            <td>مكتبة JavaScript تصيّر أنواعاً مدعومة من الرسوم، مثل Flowcharts وSequences وState؛ يختلف الدعم باختلاف المضيف والنسخة</td>
          </tr>
          <tr>
            <td><strong>محرك التصيير (Rendering)</strong></td>
            <td>يعالج مصدر PlantUML؛ وقد تعتمد بعض المخططات أو إعدادات الخادم على Graphviz</td>
            <td>يعمل عبر JavaScript في المضيفات التي تدمج Mermaid، مع اختلاف الأنواع المدعومة حسب النسخة والمضيف</td>
          </tr>
          <tr>
            <td><strong>التوافق مع المحررات الحية</strong></td>
            <td>يحتاج محرراً أو مصيّراً يدعم صياغة PlantUML؛ Mermaid Live لا يفسرها</td>
            <td>تدعمه أسطح GitHub Markdown المحددة، مع اختلاف الدعم حسب النسخة والمضيف</td>
          </tr>
          <tr>
            <td><strong>محررات الويب المعتمدة</strong></td>
            <td>محرر <a href="https://www.planttext.com/" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 underline">PlantText</a> وخادم <a href="https://www.plantuml.com/plantuml/uml/" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 underline">PlantUML Server</a> الرسمي</td>
            <td>محرر Mermaid Live Editor عبر المتصفح</td>
          </tr>
          <tr>
            <td><strong>الاستخدام المعتمد في المسار</strong></td>
            <td>مخطط حالات الاستخدام (Use Case Diagram) وصلاحيات الأدوار</td>
            <td>تدفق المستخدم (User Flow)، مخطط النشاط (Activity)، ومخطط الحالات (State)</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 2. Supported Editors and Live Links -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. محررات وبيئات تشغيل PlantUML المعتمدة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لإنشاء ومعاينة مخططات PlantUML الخاصة بمشروعك، نعتمد أداتين رسميتين مثبتتين في مرجع المسار، إلى جانب بيئة التطوير المحلية:
    </p>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
      <div class="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-5">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-bold text-[var(--text-main)] text-base">محرر PlantText التفاعلي</h4>
          <span class="rounded bg-emerald-100 dark:bg-emerald-950/60 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">موصى به للتجربة السريعة</span>
        </div>
        <p class="text-sm leading-6 text-[var(--text-muted)] mb-3">
          محرر ويب سريع وخفيف يسمح بلصق الكود ومعاينته فورياً وتصدير النتائج كصور PNG أو متجهات SVG أو روابط مباشرة للمشاركة.
        </p>
        <a href="https://www.planttext.com/" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline" dir="ltr">
          https://www.planttext.com/ ↗
        </a>
      </div>

      <div class="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-5">
        <div class="flex items-center justify-between mb-2">
          <h4 class="font-bold text-[var(--text-main)] text-base">خادم PlantUML الرسمي المرجعي</h4>
          <span class="rounded bg-blue-100 dark:bg-blue-950/60 px-2 py-0.5 text-xs font-bold text-blue-800 dark:text-blue-300">خدمة تصيير ويب</span>
        </div>
        <p class="text-sm leading-6 text-[var(--text-muted)] mb-3">
          خدمة ويب لتصيير صياغة PlantUML. نجاحها يؤكد أن النسخة الحالية قبلت المصدر ورسمته؛ ولا يثبت مطابقة كل عنصر لمعيار UML أو صحة قرارات المنتج.
        </p>
        <a href="https://www.plantuml.com/plantuml/uml/" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-blue-400 hover:underline" dir="ltr">
          https://www.plantuml.com/plantuml/uml/ ↗
        </a>
      </div>
    </div>

    <!-- Common Mistake Warning -->
    <div class="callout mistake">
      <div class="callout-header">⚠️ خطأ شائع يجب الحذر منه</div>
      <p>
        <strong>محرر Mermaid Live لا يفسر صياغة PlantUML، ومصيّر PlantUML لا يفسر صياغة Mermaid.</strong>
        تختلف اللغتان في قواعد الصياغة والمصيّر. ملف PlantUML يبدأ عادةً بالوسم <code>@startuml</code> وينتهي بـ <code>@enduml</code>، بينما يبدأ Mermaid بتعريف النوع مثل <code>flowchart TD</code> أو <code>stateDiagram-v2</code>.
      </p>
    </div>
  </div>

  <!-- 3. Core PlantUML Syntax -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. قواعد الصياغة الأساسية في PlantUML</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تعتمد PlantUML على مفردات نصية صريحة لنمذجة العناصر والعلاقات. فيما يلي القواعد الأساسية التي ستحتاجها لنمذجة حالات الاستخدام:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>العنصر الهندسي</th>
            <th>صيغة كود PlantUML</th>
            <th>الدلالة والاستخدام</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>حدود المخطط</strong></td>
            <td><code>@startuml ... @enduml</code></td>
            <td>وسما البداية والنهاية الإلزاميان في أي ملف PlantUML</td>
          </tr>
          <tr>
            <td><strong>اتجاه العرض</strong></td>
            <td><code>left to right direction</code></td>
            <td>توجيه الرسم أفقياً من اليسار لليمين ليناسب الفواعل وحالات الاستخدام</td>
          </tr>
          <tr>
            <td><strong>الفاعل (Actor)</strong></td>
            <td><code>actor "طالب معتمد" as Student</code></td>
            <td>شخصية أو نظام خارجي يتفاعل مع النظام وله صلاحيات محددة</td>
          </tr>
          <tr>
            <td><strong>حدود النظام (System Boundary)</strong></td>
            <td><code>rectangle "نظام BorrowHub" { ... }</code></td>
            <td>إطار يعزل الوظائف الداخلية للنظام عن الفواعل الخارجية</td>
          </tr>
          <tr>
            <td><strong>حالة الاستخدام (Use Case)</strong></td>
            <td><code>usecase "تقديم طلب استعارة" as UC_Apply</code></td>
            <td>وظيفة مكتملة يقدمها النظام لتحقيق هدف ملموس للفاعل</td>
          </tr>
          <tr>
            <td><strong>الربط الأساسي</strong></td>
            <td><code>Student --&gt; UC_Apply</code></td>
            <td>ربط الفاعل بحالة الاستخدام التي يملك صلاحية تشغيلها</td>
          </tr>
          <tr>
            <td><strong>علاقة التضمين الإلزامي</strong></td>
            <td><code>UC_Apply ..&gt; UC_Check : &lt;&lt;include&gt;&gt;</code></td>
            <td>سلوك مشترك وإلزامي ينفذ دائماً كجزء من الحالة الأصلية</td>
          </tr>
          <tr>
            <td><strong>علاقة التمديد الشرطي</strong></td>
            <td><code>UC_Damage ..&gt; UC_Return : &lt;&lt;extend&gt;&gt;</code></td>
            <td>سلوك استثنائي أو اختياري ينفذ فقط عند تحقق شرط محدد</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 4. Copyable Live Example -->
  <div class="content-block mt-8" aria-labelledby="plantuml-intro-source">
    <h3 id="plantuml-intro-source" class="text-xl font-black text-[var(--text-main)] mb-3">4. مثال حي قياسي قابل للنسخ والتجربة المباشرة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يمكنك نسخ الكود التالي ولصقه مباشرة في <a href="https://www.planttext.com/" target="_blank" rel="noopener noreferrer" class="text-blue-600 dark:text-blue-400 underline">PlantText</a> لمعاينته فورياً والتحقق من آلية عمل الأداة:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PlantUML — كود نموذجي أساسي قابل للنسخ والتجربة</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود PlantUML">نسخ</button>
      </div>
      <pre class="code-content"><code>${plantUmlSourceHtml(PLANTUML_TRAINING_SOURCES[0])}</code></pre>
    </div>
    <p class="mt-3 no-print"><a href="${plantUmlSourceDataUrl(PLANTUML_TRAINING_SOURCES[0])}" download="${PLANTUML_TRAINING_SOURCES[0].filename}" aria-label="تنزيل مصدر PlantUML: ${PLANTUML_TRAINING_SOURCES[0].filename}" class="inline-flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-md border border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">نزّل مصدر PlantUML <bdi dir="ltr">${PLANTUML_TRAINING_SOURCES[0].filename}</bdi></a></p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="plantuml-role-review-example">
    <h4 id="plantuml-role-review-example" class="text-lg font-black">تجربة مراجعة: السهم يحدد الدور المقصود، مش الصلاحية الفعلية</h4>
    <p class="mt-2 leading-7"><a href="#plantuml-intro-source" class="inline-flex min-h-[44px] items-center px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لمصدر العينة النصية</a> ونزّلها أو انسخها إلى ملف تدريبي مستقل. اقرأ ثلاثة أسطر: <bdi dir="ltr">Student --&gt; UC_Request</bdi>، <bdi dir="ltr">Staff --&gt; UC_Approve</bdi>، و<bdi dir="ltr">UC_Request ..&gt; UC_Verify</bdi>. الطالب يقدّم الطلب، المسؤول يراجع ويعتمد، وفحص الأهلية سلوك ضمن التقديم لا فعل اعتماد بيد الطالب.</p>
    <p class="mt-2 leading-7">في نسخة تدريبية، لو بدّلت Staff إلى Student على سهم الاعتماد، قد يقبل المصيّر التعديل من ناحية الصياغة. لكنه يخالف الدور في المثال. راجع السهم مع جدول الأدوار في PRD، واكتب من ينفّذ القرار، لا ترتيب الاستدعاءات التقنية. مخطط حالات الاستخدام لا يثبت منع الطالب فعليًا من استدعاء نقطة اعتماد في الخادم.</p>
    <div class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <h5 class="font-bold">إذا عندك PlantUML مثبت محليًا مسبقًا</h5>
      <p class="mt-2 text-sm leading-7">في مجلد تدريب منفصل يحتوي ملف العينة ونسخة <bdi dir="ltr">plantuml.jar</bdi> موثوقة، افحص Java وإصدار الأداة ثم جرّب تصيير الملف المحدد. قد تحتاج Graphviz لبعض المخططات حسب النسخة والإعداد، ولا يلزم رفع الملفات إلى خادم خارجي.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Terminal · أوامر محلية إذا كانت الاعتماديات موجودة</span><button class="copy-btn" type="button" aria-label="نسخ أوامر معاينة PlantUML محليًا">نسخ</button></div>
        <pre class="code-content"><code>java -version
java -jar plantuml.jar -version
java -jar plantuml.jar -charset UTF-8 plantuml-intro.puml</code></pre>
      </div>
      <p class="text-sm leading-7">افحص الرسم الناتج (PNG افتراضيًا)، والرسائل والإصدار الفعلي. إذا الأداة مش متوفرة، اكتب «التصيير لم يُشغّل» وافحص النص يدويًا؛ الموقع لا يرفق محرك PlantUML أو Java بهذه العينة. <a href="https://plantuml.com/command-line" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[44px] items-center px-1 font-bold underline">مرجع أوامر PlantUML الرسمي</a>.</p>
    </div>
    <p class="mt-2 leading-7">للمخططات الحساسة استخدم بيئة محلية موثوقة ومصرح بها. لا تلصق مصادر مشروع خاص في خادم ويب دون إذن؛ الروابط والصور المصدّرة قد تحمل مصدر المخطط في بياناتها. راجع <a href="https://plantuml.com/faq" target="_blank" rel="noopener noreferrer" class="inline-flex min-h-[44px] items-center px-1 font-bold underline">توضيح الخصوصية في PlantUML</a> قبل المشاركة.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/diagrams/README-plantuml.md</code></bdi> سجّل إصدار المصيّر ونتيجة المعاينة إن شغّلتها، ومصدر قرار الدور، وأي سؤال مفتوح. لا تعتبر وجود ملف .puml أو صورة دليلًا أن الصلاحيات تعمل.</p>
    <!-- reader-example-return:plantuml-role-review-example -->
  </section>

  <!-- 5. Project Integration and File Placement -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. توثيق وحفظ ملفات PlantUML في مستودع مشروعك</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      وفقاً لمعايير المسار الهندسي المنضبط، تُحفظ مصادر PlantUML النصية كملفات مستقلة بامتداد <code>.puml</code> داخل مجلد التوثيق المعماري:
    </p>
    <ul class="list-disc list-inside space-y-2 text-[var(--text-muted)] mt-2">
      <li><code>docs/diagrams/use-case.puml</code>: ملف كود المصدر الخالص القابل لإعادة التصيير والتعديل.</li>
      <li><code>docs/diagrams/use-case.md</code>: ملف توثيق بصيغة Markdown يحتوي على الشرح بالعربية، وقائمة الفواعل والصلاحيات، ورابط المخطط أو صورته المصيرة.</li>
    </ul>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 11: Use Case Diagram
 * Sequence Position: 11
 * ========================================================================= */
export const topic11Html = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-11-use-case" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 11 · المحطة الأساسية</span>
    <span class="step-pill">صلاحيات الأدوار والحدود الهندسية</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مخطط حالات الاستخدام (Use Case Diagram)</h2>
      <div class="step-subtitle">تحديد فواعل النظام وصلاحيات الأدوار وحدود النظام واستخدام include وextend بمسوغ موثق</div>
    </div>
  </div>

  <!-- 1. Architectural Purpose -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. الغرض المعماري من مخطط حالات الاستخدام</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يجيب مخطط حالات الاستخدام (Use Case Diagram) عن سؤال جوهري واحد: <strong>من يستخدم النظام، وما الذي يحق له فعله بالتحديد؟</strong>
      لا يهدف هذا المخطط إلى شرح خوارزميات العمل أو تصميم واجهات المستخدم، بل يحدد <strong>حدود النظام (System Boundary)</strong>، والأدوار الخارجية المتفاعلة معه (Actors)، والصلاحيات الوظيفية الصريحة المستمدة مباشرة من وثيقة <code>docs/PRD.md</code>.
    </p>
  </div>

  <!-- 2. Actors & Permissions in BorrowHub -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. فواعل النظام وصلاحيات الأدوار الموثقة في BorrowHub</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      انطلاقاً من دراسة حالة BorrowHub المعتمدة، نحدد بدقة الفواعل المستقلة ونطاق صلاحيات كل دور دون خلط أو تداخل:
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>الفاعل (Actor)</th>
            <th>نوع الدور في النظام</th>
            <th>حالات الاستخدام والصلاحيات المعتمدة (MVP)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>الطالب الجامعي (Student)</strong></td>
            <td>فاعل أولي (Primary Actor) يستفيد من خدمات النظام</td>
            <td>
              • تصفح كتالوج المعدات والأجهزة المتاحة.<br/>
              • تقديم طلب استعارة معدة معملية.<br/>
              • إلغاء طلب الاستعارة المعلق قبل مراجعته.<br/>
              • متابعة سجل العهد الشخصية وحالة الطلبات النشطة.
            </td>
          </tr>
          <tr>
            <td><strong>مسؤول المعمل (Staff / Lab Supervisor)</strong></td>
            <td>فاعل إداري وتشغيلي (Secondary Actor) يدير العهدة</td>
            <td>
              • مراجعة طلبات الاستعارة واعتمادها أو رفضها بمسوغ.<br/>
              • تسجيل التسليم المادي الفعلي للأصل (Handover).<br/>
              • تسجيل الاستلام وفحص سلامة المعدة المرتجعة (Inspect Return).<br/>
              • متابعة جرد المخزون وحالات الأجهزة المعطلة.
            </td>
          </tr>
          <tr>
            <td><strong>مجدول النظام الآلي (System Scheduler)</strong></td>
            <td>فاعل تقني مؤتمت (Automated System Actor)</td>
            <td>
              • فحص مهلة الاستلام (48 ساعة من تاريخ بداية الطلب وفق التعريف الموثق - قاعدة 6) وإلغاء الطلبات غير المستلمة.<br/>
              • رصد الإعارات المتأخرة وتعديل حالة الطلب إلى متأخر (Overdue).
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. include vs extend: Justified Rules -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. الضوابط الصارمة لاستخدام علاقتي include وextend</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      من أكثر الأخطاء شيوعاً في نمذجة الأنظمة هو الاستخدام العشوائي لعلاقتي <code>&lt;&lt;include&gt;&gt;</code> و<code>&lt;&lt;extend&gt;&gt;</code>؛ مما يحول المخطط إلى خريطة تدفق برمجي مشوهة (Functional Decomposition Anti-pattern). في مسارنا، نلتزم بالقواعد الهندسية التالية:
    </p>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
      <div class="rounded-2xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20 p-5">
        <h4 class="font-bold text-blue-900 dark:text-blue-300 text-base mb-2">علاقة التضمين الإلزامي &lt;&lt;include&gt;&gt;</h4>
        <p class="text-xs sm:text-sm leading-6 text-slate-700 dark:text-slate-300 mb-2">
          <strong>التعريف:</strong> سلوك فرعي مشترك وإلزامي <em>ينفذ دائماً وبشكل حتمي</em> في كل مرة تُنفذ فيها حالة الاستخدام الأساسية.
        </p>
        <p class="text-xs sm:text-sm leading-6 text-slate-700 dark:text-slate-300">
          <strong>مسوغ BorrowHub:</strong> تقديم طلب الاستعارة (Submit Loan Request) يتضمن دائماً وبشكل إلزامي فحص أهلية حساب الطالب وسقف الإعارات النشطة (Check Eligibility & Limit: Rule 3). بدون هذا الفحص لا يمكن إنشاء الطلب.
        </p>
      </div>

      <div class="rounded-2xl border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20 p-5">
        <h4 class="font-bold text-amber-900 dark:text-amber-300 text-base mb-2">علاقة التمديد الشرطي &lt;&lt;extend&gt;&gt;</h4>
        <p class="text-xs sm:text-sm leading-6 text-slate-700 dark:text-slate-300 mb-2">
          <strong>التعريف:</strong> سلوك فرعي استثنائي أو اختياري <em>لا ينفذ إلا عند تحقق شرط أو نقطة تمديد (Extension Point)</em> محددة.
        </p>
        <p class="text-xs sm:text-sm leading-6 text-slate-700 dark:text-slate-300">
          <strong>مسوغ BorrowHub:</strong> تسجيل استرجاع المعدة (Record Return) يمتد إلى تسجيل تقرير التلف (Record Damage Report) <em>فقط وحصرياً إذا أسفر الفحص المادي عن وجود ضرر بالأصل</em> (Rule 8). في الحالات الطبيعية السليمة لا يُنفذ هذا السلوك.
        </p>
      </div>
    </div>

    <div class="callout warning">
      <div class="callout-header">⚖️ قاعدة التحكيم الهندسي</div>
      <p>
        إذا لم يكن السلوك مشتركاً بين حالتي استخدام على الأقل، أو لم يكن معزولاً بسبب شرط حرج يبرره PRD، <strong>فلا تفصل حالة استخدام جديدة بـ include أو extend</strong>؛ أبقِ السلوك ضمن الوصف الداخلي للحالة الأساسية لتجنب تشتيت النطاق.
      </p>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="use-case-relations-local-lab">
    <h4 id="use-case-relations-local-lab" class="text-lg font-black">مختبر محلي: الإلزامي والمشروط حتى عند الرفض</h4>
    <p class="mt-2 leading-7">راجع العلاقتين في BorrowHub التعليمي. في محاولة تقديم الطلب، فحص الأهلية إلزامي حتى لو انتهت المحاولة بالرفض. نجاح الفحص نفسه لا يعني موافقة المسؤول على الطلب. وفي تسجيل الإرجاع، تقرير التلف مطلوب عند وجود ضرر اكتشفه الفحص؛ أما الإرجاع السليم فلا يحتاج تقرير تلف.</p>
    <ul class="mt-3 list-disc space-y-2 ps-5 text-sm leading-7">
      <li><bdi dir="ltr">UC_Apply ..&gt; UC_Eligibility : &lt;&lt;include&gt;&gt;</bdi> اتجاه السهم من الحالة الأساسية إلى السلوك المضمّن.</li>
      <li><bdi dir="ltr">UC_DamageReport ..&gt; UC_Return : &lt;&lt;extend&gt;&gt;</bdi> اتجاه السهم من التمديد إلى الحالة الأساسية، مع شرط اكتشاف الضرر.</li>
    </ul>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي جديد <bdi dir="ltr"><code>use_case_relations_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python use_case_relations_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). المدخلات سجلات أحداث اصطناعية مصنفة، وليست استدعاءات للنظام. <bdi dir="ltr">complete</bdi> علامة مفترضة على أن سجل المحاولة كامل ضمن حدود الفحص المحددة. إذا السجل ناقص، لا نستنتج أن الحدث لم يحصل. ولا نعتبر نتيجة فحص غير معروفة إرجاعًا سليمًا. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · use_case_relations_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر include وextend">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Review only the two documented relationships in a toy trace.
def review(kind, condition, events, complete):
    if kind == "include":
        event = "eligibility-checked"
        required = True
    elif kind == "extend":
        event = "damage-report"
        if condition is None:
            return "condition-unknown"
        required = condition
    else:
        return "unknown-relation"
    present = event in events
    if not required and present:
        return "unexpected-extension"
    if not complete:
        return "incomplete-trace"
    if required and not present:
        return "missing-include" if kind == "include" else "missing-extension"
    return "trace-consistent"

cases = [
    ("submit-eligible", "include", True,
     ["eligibility-checked", "submitted"], True, "trace-consistent"),
    ("submit-ineligible", "include", False,
     ["eligibility-checked", "rejected"], True, "trace-consistent"),
    ("skipped-check", "include", True,
     ["submitted"], True, "missing-include"),
    ("partial-submission", "include", False,
     ["rejected"], False, "incomplete-trace"),
    ("sound-return", "extend", False,
     ["return-inspected"], True, "trace-consistent"),
    ("damaged-return", "extend", True,
     ["return-inspected", "damage-report"], True, "trace-consistent"),
    ("missing-report", "extend", True,
     ["return-inspected"], True, "missing-extension"),
    ("unnecessary-report", "extend", False,
     ["return-inspected", "damage-report"], True, "unexpected-extension"),
    ("unknown-inspection", "extend", None,
     ["return-received"], True, "condition-unknown"),
    ("partial-return", "extend", True,
     ["return-inspected"], False, "incomplete-trace"),
]
for name, kind, condition, events, complete, expected in cases:
    result = review(kind, condition, events, complete)
    assert result == expected, (name, result)
    print(name, result, "product-test=not-run")

# New independent fixture: a mixed log, one review per attempt.
def review_attempt(target, kind, condition, records, complete_ids):
    relevant = {"include": "eligibility-checked", "extend": "damage-report"}[kind]
    if any(attempt is None and event == relevant for attempt, event in records):
        return "unattributed-event"
    events = [event for attempt, event in records if attempt == target]
    return review(kind, condition, events, target in complete_ids)

mixed = [("A", "eligibility-checked"), ("A", "rejected"),
         ("B", "submitted")]
returns = [("A", "damage-report"), ("B", "return-inspected")]
scoped = [
    ("A-only", "A", "include", False, mixed, {"A", "B"}, "trace-consistent"),
    ("B-no-check", "B", "include", True, mixed, {"A", "B"}, "missing-include"),
    ("B-incomplete", "B", "include", True, mixed, {"A"}, "incomplete-trace"),
    ("B-unattributed", "B", "include", True,
     mixed + [(None, "eligibility-checked")], {"A", "B"}, "unattributed-event"),
    ("B-own-check", "B", "include", True,
     mixed + [("B", "eligibility-checked")], {"A", "B"}, "trace-consistent"),
    ("B-no-report", "B", "extend", True, returns, {"A", "B"}, "missing-extension"),
    ("B-sound-return", "B", "extend", False, returns, {"A", "B"}, "trace-consistent"),
]
for name, target, kind, condition, records, complete_ids, expected in scoped:
    result = review_attempt(target, kind, condition, records, complete_ids)
    assert result == expected, (name, result)
    print(name, result, "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> الرفض بعد الفحص متوافق مع <bdi dir="ltr">include</bdi> لأن الفحص حصل، أما تخطي الفحص في سجل كامل فمخالفة للمعيار. تقرير تلف لا يُفهم بمعزل عن نتيجة الفحص؛ تقرير مع إرجاع سليم يتعارض مع قاعدة المثال، وتقرير مفقود مع تلف مؤكد يحتاج مراجعة. نتيجة فحص مجهولة أو سجل ناقص يترك نتيجة المراجعة دون حسم.</p>
    <p class="mt-2 leading-7">في نسختك التدريبية، بدّل <code dir="ltr">required = True</code> إلى <code dir="ltr">required = condition</code>: يجب أن يفشل اختبار الطلب غير المؤهل رغم أنه رُفض بعد الفحص. أعد الشرط ثم اجعل التمديد مطلوبًا دائمًا؛ يجب أن يفشل اختبار الإرجاع السليم. هذه المقارنة تفحص وجود حدث محدد فحسب، لا صحة الرد أو صلاحية المسؤول أو ترتيب الاستدعاءات أو كتابة قاعدة البيانات.</p>
    <p class="mt-2 leading-7"><strong>تجربة ثانية: لأي محاولة يتبع الحدث؟</strong> نجمع في سجل اصطناعي محاولتين A وB؛ فحص A لا يثبت فحص B حتى لو كان اسم الحدث مطابقًا. عند اكتمال سجل B وغياب فحصه تظهر <bdi dir="ltr">missing-include</bdi>؛ اكتمال A وحده لا يكفي فنحصل على <bdi dir="ltr">incomplete-trace</bdi>. إذا وجد حدث الفحص دون معرّف، نوقف الحكم في هذا النموذج المحافظ (<bdi dir="ltr">unattributed-event</bdi>) بدل إسناده عشوائيًا. تقرير تلف A لا يعوض تقرير B المطلوب ولا يجعل إرجاع B السليم مخالفًا. بعد إسناد فحص إلى B صراحة تتغير النتيجة إلى <bdi dir="ltr">trace-consistent</bdi> ضمن معيار وجود الحدث فقط؛ لا نفحص ترتيب الأحداث، تفرّد المعرّفات الحقيقي أو اكتمال سجلات النظام بذاتها.</p>
    <p class="mt-2 leading-7">جرّب إزالة شرط <code dir="ltr">if attempt == target</code> من قائمة الأحداث المحلية: يفشل فحص B لأن حدث A سيُحسب له. حدّد كيف تربط كل حدث بمحاولة واحدة وكيف تعرف اكتمال سجل تلك المحاولة في مشروعك قبل الاعتماد على الدليل.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/diagrams/use-case.md</code></bdi> سجّل لكل علاقة: الحالة الأساسية، السلوك المضاف، شرطه ومصدره، وحالتين متقابلتين للفحص. إذا السلوك غير مبرر بمصدر معتمد، ابقه في الوصف أو سؤال مفتوح. كل النتائج <bdi dir="ltr">product-test=not-run</bdi>؛ لا تثبت تنفيذ نظامك ولا تغني عن اختبارات الصلاحيات والبيانات.</p>
    <!-- reader-example-return:use-case-relations-local-lab -->
  </section>

  <!-- 4. Complete BorrowHub PlantUML Code -->
  <div class="content-block mt-8" aria-labelledby="borrowhub-use-case-source">
    <h3 id="borrowhub-use-case-source" class="text-xl font-black text-[var(--text-main)] mb-3">4. كود PlantUML المعتمد لمشروع BorrowHub</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      فيما يلي كود PlantUML القياسي الكامل لمخطط حالات استخدام BorrowHub. يمكنك نسخه وتجربته فورياً عبر زر النسخ:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PlantUML (use-case.puml) — كود حالات الاستخدام الكامل في BorrowHub</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود حالات الاستخدام">نسخ</button>
      </div>
      <pre class="code-content"><code>${plantUmlSourceHtml(PLANTUML_TRAINING_SOURCES[1])}</code></pre>
    </div>
    <p class="mt-3 no-print"><a href="${plantUmlSourceDataUrl(PLANTUML_TRAINING_SOURCES[1])}" download="${PLANTUML_TRAINING_SOURCES[1].filename}" aria-label="تنزيل مصدر PlantUML: ${PLANTUML_TRAINING_SOURCES[1].filename}" class="inline-flex min-h-[44px] flex-wrap items-center gap-x-2 rounded-md border border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">نزّل مصدر PlantUML <bdi dir="ltr">${PLANTUML_TRAINING_SOURCES[1].filename}</bdi></a></p>
  </div>

  <!-- 5. Approved Prompt 07 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. البرومبت المعتمد لتوليد حالات الاستخدام (PROMPT 07)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      استخدم هذا البرومبت المعتمد من مكتبة Ai_agents لتوجيه وكيل الذكاء الاصطناعي إلى استخراج حالات الاستخدام وضبط علاقات include وextend وفق PRD:
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 07 — Use Case Diagram</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 07">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior UML Use Case Analyst.
Read docs/PRD.md and docs/user-flow.md.
Identify confirmed MVP actors, permissions, use cases and system boundary.
Use &lt;&lt;include&gt;&gt; only for truly mandatory shared behavior and
&lt;&lt;extend&gt;&gt; only for justified conditional behavior.
Generate valid PlantUML with actors and use case ovals.
Save docs/diagrams/use-case.puml and use-case.md with Arabic explanation.
Flag conflicts and missing rules. Do not create other diagrams or code.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 12: Activity Diagram
 * Sequence Position: 12
 * ========================================================================= */
export const topic12Html = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-12-activity" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 12 · المحطة الأساسية</span>
    <span class="step-pill">مسارات وقرارات العمليات التشغيلية</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مخطط النشاط وسير العمليات (Activity Diagram)</h2>
      <div class="step-subtitle">نمذجة مسارات العمليات وقرارات التشغيل والتفرعات البديلة بصيغة Mermaid flowchart TD</div>
    </div>
  </div>

  <!-- 1. Purpose & Contrast with User Flow -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. الغرض المعماري من مخطط النشاط والفارق بينه وبين User Flow</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      بينما ركز مسار تدفق المستخدم (User Flow في الموضوع 08) على تجربة المستخدم وتسلسل الشاشات من منظوره الخارجي، يغوص <strong>مخطط النشاط (Activity Diagram)</strong> في <strong>منطق العمليات التشغيلي (Operational Business Logic)</strong>.
      يوضح هذا المخطط تسلسل الإجراءات التي يتشارك فيها الفاعل مع خدمات النظام وقواعد البيانات، ويُبرز بدقة <strong>نقاط اتخاذ القرار (Decision Nodes)</strong>، والشروط المنطقية، ومسارات الرفض والاعتذار، والتعافي من الأخطاء.
    </p>

    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>المعيار</th>
            <th>مخطط تدفق المستخدم (User Flow)</th>
            <th>مخطط النشاط الإجرائي (Activity Diagram)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المنظور الأساسي</strong></td>
            <td>منظور المستخدم الخارجي وتنقله بين الشاشات والواجهات</td>
            <td>منظور المعالجة الداخلية للنظام وتكامل الأدوار مع الشروط</td>
          </tr>
          <tr>
            <td><strong>نقاط القرار</strong></td>
            <td>خيارات المستخدم على الواجهة (مثل: تأكيد أو إلغاء)</td>
            <td>بوابات فحص منطق الأعمال (مثل: الرصيد، سقف الإعارة، توفر المخزون)</td>
          </tr>
          <tr>
            <td><strong>مسارات الفشل</strong></td>
            <td>رسائل خطأ مرئية على شاشة التطبيق</td>
            <td>إجراءات تعامل مع الاستثناءات وإلغاء وتعديل سجلات البيانات</td>
          </tr>
          <tr>
            <td><strong>صيغة الرسم المعتمدة</strong></td>
            <td>Mermaid <code>flowchart TD</code> على مستوى الشاشات</td>
            <td>Mermaid <code>flowchart TD</code> بأسلوب إجرائي يبرز العقد المنطقية والفواعل</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 2. Decision Points in BorrowHub -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. بوابات اتخاذ القرار المنطقية في عملية استعارة BorrowHub</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا يقتصر سير العمل على المسار السعيد (Happy Path)؛ بل يخضع لسلسلة من بوابات القرار المستندة لقواعد العمل الموثقة:
    </p>

    <ol class="space-y-3 text-[var(--text-muted)] my-4 leading-7">
      <li><strong>بوابة فحص اعتماد الحساب (Account Verification):</strong> هل الطالب مسجل وحسابه معتمد؟ إذا لا، يتم رفض الطلب وتوجيهه للتفعيل.</li>
      <li><strong>بوابة سقف الإعارة النشطة (Active Loans Limit - Rule 3):</strong> هل يمتلك الطالب أقل من إعارتين نشطتين؟ إذا كان لديه جهازان، يُرفض الطلب فوراً.</li>
      <li><strong>بوابة توفر الأصل في المستودع (Stock Check):</strong> هل المعدة متوفرة في المخزون الفعلي؟ إذا نفدت، يُعتذر للطالب ويُرفض الطلب دون إضافة ميزات غير معتمدة.</li>
      <li><strong>بوابة مراجعة وتأكيد المسؤول (Staff Confirmation - Rule 7):</strong> يؤكد مسؤول المعمل التسليم المادي والإرجاع بعد الإجراء الواقعي؛ ولا يُعتبر إجراء الطالب بديلاً عن تأكيد المسؤول.</li>
      <li><strong>بوابة مهلة الاستلام (48-Hour Deadline - Rule 6):</strong> هل استلم الطالب المعدة فعليًا خلال 48 ساعة من تاريخ بداية الطلب وفق التعريف الموثق؟ قد تنتهي المهلة آليًا ويُحرر الحجز وفق PRD؛ لا نفترض بدءها عند الموافقة.</li>
      <li><strong>بوابة فحص السلامة عند الإرجاع (Return Inspection - Rule 8):</strong> هل المعدة سليمة؟ يسجل المسؤول التلف ولا يعيد الوحدة التالفة إلى الكمية المتاحة. لا تفرض قواعد المصدر غرامة؛ توثق أي سياسة إضافية كسؤال PRD.</li>
    </ol>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="activity-alternative-or-parallel">
    <h4 id="activity-alternative-or-parallel" class="mb-2 text-lg font-black text-[var(--text-main)]">مثال: هل ينتظر المخطط مسارًا واحدًا أم المسارين؟</h4>
    <p class="leading-7 text-[var(--text-muted)]">تدرّب على المعنيين بهذا المثال من معمل افتراضي. هذه ليست سياسة إضافية لـ BorrowHub.</p>
    <div class="my-4 grid gap-3 sm:grid-cols-2">
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
        <h5 class="mb-2 font-black text-[var(--text-main)]">قرار ثم دمج: واحد من اثنين</h5>
        <p class="text-sm leading-7 text-[var(--text-muted)]">هل الترميز مقروء؟ إذا نعم، اقرأه بالماسح. إذا لا، أدخله يدويًا. بعد <strong>أي مسار منهما</strong> اعرض المعرّف. الدمج يجمع طرق الوصول إلى الخطوة نفسها، ولا ينتظر المسار الذي لم يُنفّذ.</p>
      </div>
      <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
        <h5 class="mb-2 font-black text-[var(--text-main)]">تفريع متوازٍ ثم مزامنة: كلاهما مطلوب</h5>
        <p class="text-sm leading-7 text-[var(--text-muted)]">إذا نص الإجراء على أن فحص الجهاز وتجهيز بطاقة التسليم يمكن أن يتمّا دون ترتيب بينهما، فابدأ الفرعين. سلّم الجهاز <strong>بعد اكتمال العملين</strong>. المزامنة تنتظر الفرعين المطلوبين.</p>
      </div>
    </div>
    <p class="leading-7 text-[var(--text-muted)]"><strong class="text-[var(--text-main)]">قبل اعتماد الرسم:</strong> اسأل «هل تستمر العملية لو اكتمل واحد فقط؟». لا تجعل مسارين بديلين ينتظر أحدهما الآخر، ولا تفترض التوازي إذا كان العمل الثاني يحتاج نتيجة الأول. الرسم يوضح اعتماد خطوات العمل، ولا يفرض أن البرنامج ينفذها على خيطين برمجيين.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="activity-join-local-lab">
    <h4 id="activity-join-local-lab" class="text-lg font-black">مختبر محلي: متى تستمر بعد دمج أو مزامنة؟</h4>
    <p class="mt-2 leading-7">طبّق المثال الافتراضي أعلاه: عند قرار إدخال المعرّف، تُختار طريقة واحدة (مسح أو إدخال يدوي) في المحاولة التدريبية. وفي التفريع المتوازي، نفترض أن فحص الجهاز وتجهيز البطاقة مطلوبان ويمكن اكتمالهما بأي ترتيب. لا ننقل هذه الإجراءات إلى BorrowHub كقواعد إضافية.</p>
    <p class="mt-2 leading-7">تعامل مع كل حدث اكتمال باسم الفرع ومعرّف المحاولة، لا بالكميات فقط. لو وصلك حدث الفحص مرتين، ما يعني أن تجهيز البطاقة تم. ولو حدث تجهيز البطاقة في محاولة ثانية، لا يجوز ضمّه للمحاولة الأولى لتبدو مكتملة.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>activity_join_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python activity_join_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). السجل والقرارات افتراضية في الذاكرة؛ <code dir="ltr">snapshot_complete</code> تعني أن قراءة أحداث المحاولة كاملة حتى لحظة الفحص، لا أن جميع الأعمال انتهت. لا يشغّل الكود خيوطًا متوازية أو خدمات أو عتادًا. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · activity_join_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الدمج والمزامنة">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Synthetic observations for one declared training run.
RUN = "run-1"
SCAN = (RUN, "scan")
MANUAL = (RUN, "manual")
INSPECT = (RUN, "inspect")
CARD = (RUN, "card")

def review(mode, selected, events, snapshot_complete):
    # A malformed observation is not evidence of completion.
    if type(snapshot_complete) is not bool:
        return "invalid-evidence"
    if not isinstance(events, list) or any(
        not isinstance(event, tuple) or len(event) != 2
        or any(not isinstance(value, str) or not value.strip()
               for value in event)
        for event in events
    ):
        return "invalid-evidence"
    if any(run != RUN for run, _ in events):
        return "mixed-runs"
    reached = {branch for _, branch in events}
    if not snapshot_complete:
        return "incomplete-evidence"
    if mode == "merge":
        if selected not in ("scan", "manual"):
            return "decision-unresolved"
        if reached - {selected}:
            return "unexpected-branch"
        return "ready" if selected in reached else "waiting"
    if mode == "join":
        if selected is not None:
            return "invalid-decision"
        required = {"inspect", "card"}
        if reached - required:
            return "unexpected-branch"
        return "ready" if required.issubset(reached) else "waiting"
    return "unknown-mode"

cases = [
    ("scan-selected", "merge", "scan", [SCAN], True, "ready"),
    ("manual-selected", "merge", "manual", [MANUAL], True, "ready"),
    ("selected-not-done", "merge", "scan", [], True, "waiting"),
    ("wrong-alternative", "merge", "scan", [MANUAL], True, "unexpected-branch"),
    ("both-alternatives", "merge", "scan", [SCAN, MANUAL], True, "unexpected-branch"),
    ("no-decision", "merge", None, [SCAN], True, "decision-unresolved"),
    ("inspect-only", "join", None, [INSPECT], True, "waiting"),
    ("duplicate-inspection", "join", None, [INSPECT, INSPECT], True, "waiting"),
    ("both-in-reverse-order", "join", None, [CARD, INSPECT], True, "ready"),
    ("different-runs", "join", None, [INSPECT, ("run-2", "card")], True, "mixed-runs"),
    ("partial-snapshot", "join", None, [INSPECT], False, "incomplete-evidence"),
    ("both-but-partial", "join", None, [INSPECT, CARD], False, "incomplete-evidence"),
    ("text-completeness", "join", None, [INSPECT, CARD], "false", "invalid-evidence"),
    ("numeric-completeness", "join", None, [INSPECT, CARD], 1, "invalid-evidence"),
    ("missing-completeness", "join", None, [INSPECT, CARD], None, "invalid-evidence"),
    ("missing-events", "join", None, None, True, "invalid-evidence"),
    ("short-event", "join", None, [("run-1",)], True, "invalid-evidence"),
    ("blank-branch", "join", None, [INSPECT, (RUN, " ")], True, "invalid-evidence"),
    ("missing-run", "join", None, [(None, "card")], True, "invalid-evidence"),
    ("list-selection", "merge", [], [SCAN], True, "decision-unresolved"),
    ("selection-at-join", "join", "scan", [INSPECT, CARD], True, "invalid-decision"),
    ("unknown-branch", "join", None, [INSPECT, CARD, (RUN, "other")], True, "unexpected-branch"),
]
for name, mode, selected, events, snapshot_complete, expected in cases:
    result = review(mode, selected, events, snapshot_complete)
    assert result == expected, (name, result)
    print(name, result, "product-test=not-run")

# Independent contract: a terminal outcome, no retry within this run.
def review_success(outcomes, complete):
    if any(outcome not in ("success", "failure", None)
           for _, _, outcome in outcomes):
        return "invalid-outcome"
    arrivals = [(run, branch) for run, branch, _ in outcomes]
    observed = review("join", None, arrivals, complete)
    if observed not in ("ready", "waiting"):
        return observed
    by_branch = {}
    for _, branch, outcome in outcomes:
        if branch in by_branch and by_branch[branch] != outcome:
            return "conflicting-outcome"
        by_branch[branch] = outcome
    if "failure" in by_branch.values():
        return "failed-branch"
    if None in by_branch.values():
        return "unknown-outcome"
    return "success-ready" if observed == "ready" else "waiting"

GOOD_I = (RUN, "inspect", "success")
GOOD_C = (RUN, "card", "success")
BAD_I = (RUN, "inspect", "failure")
UNKNOWN_I = (RUN, "inspect", None)
terminal = [
    ("both-success", [GOOD_I, GOOD_C], True, "success-ready"),
    ("one-success", [GOOD_I], True, "waiting"),
    ("both-finished-one-failed", [BAD_I, GOOD_C], True, "failed-branch"),
    ("failed-before-card", [BAD_I], True, "failed-branch"),
    ("both-finished-unknown", [UNKNOWN_I, GOOD_C], True, "unknown-outcome"),
    ("same-success-repeated", [GOOD_I, GOOD_I, GOOD_C], True, "success-ready"),
    ("conflicting-inspection", [GOOD_I, BAD_I, GOOD_C], True, "conflicting-outcome"),
    ("other-run-outcome", [GOOD_I, ("run-2", "card", "success")], True, "mixed-runs"),
    ("success-but-partial", [GOOD_I, GOOD_C], False, "incomplete-evidence"),
    ("invalid-outcome", [GOOD_I, (RUN, "card", "done")], True, "invalid-outcome"),
]
for name, outcomes, complete, expected in terminal:
    result = review_success(outcomes, complete)
    assert result == expected, (name, result)
    print(name, result, "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> الدمج يسمح بالاستمرار بعد المسار المختار فقط؛ لا ينتظر الفرع البديل غير المنفّذ. المزامنة تنتظر الفرعين المختلفين. وصول حدثين مكررين لا يكملها، ومجيء البطاقة قبل الفحص لا يمنعها إذا اكتمل الاثنان لنفس المحاولة. عند غياب القرار أو نقص قراءة السجل لا تحوّل المجهول إلى نجاح أو فشل. حتى رؤية الحدثين في قراءة ناقصة ليست تصريحًا بالاستمرار وفق هذا النموذج.</p>
    <p class="mt-2 leading-7"><strong>راجع الدليل نفسه:</strong> لا يكفي أن تكون قيمة <bdi dir="ltr"><code>snapshot_complete</code></bdi> موجودة؛ يجب أن تكون قيمة منطقية فعلية. النص <bdi dir="ltr"><code>"false"</code></bdi> والرقم 1 وقيمة مفقودة ليست دليل اكتمال. الحدث الذي ينقصه معرّف المحاولة أو اسم الفرع يعطينا <bdi dir="ltr">invalid-evidence</bdi>، لا نجاحًا ولا فشلًا للعمل. في هذا النموذج الحدث زوج نصوص غير فارغة داخل قائمة، واختيار بديل عند نقطة مزامنة تناقض في وصف القرار (<bdi dir="ltr">invalid-decision</bdi>). هذا عقد بيانات العينة المطبّع مسبقًا، ولا يعني أن كل أنظمة الأحداث تستخدم صيغة Python نفسها.</p>
    <p class="mt-2 leading-7">في نسختك التدريبية، بدّل <code dir="ltr">required.issubset(reached)</code> إلى <code dir="ltr">bool(reached)</code>؛ يفشل اختبار فحص واحد فقط. ثم أعد الشرط وجرّب اعتبار عدد مرات الوصول مساويًا لعدد الفروع المطلوبة؛ يفشل اختبار الفحص المكرر. هذه محاكاة اعتماد خطوات لا اختبار تزامن فعلي أو إثبات تسجيل تسليم.</p>
    <p class="mt-2 leading-7"><strong>تجربة مستقلة: انتهاء الفرعين لا يعني نجاحهما.</strong> في العقد التدريبي الثاني نضيف نتيجة نهائية لكل فرع قبل السماح بمسار النجاح. لو انتهى فحص الجهاز بفشل واكتمل تجهيز البطاقة بنجاح، وصل الفرعان لكن النتيجة <bdi dir="ltr">failed-branch</bdi>، لا <bdi dir="ltr">success-ready</bdi>. ولو نتيجة الفحص مجهولة تظهر <bdi dir="ltr">unknown-outcome</bdi>. حتى مع نتيجتين ناجحتين، قراءة ناقصة لا تكفي في هذا النموذج.</p>
    <p class="mt-2 leading-7">نفترض أن الفرع لا يعاد تشغيله داخل نفس المحاولة وأن الأحداث النهائية مطبّعة مسبقًا. تكرار نفس النجاح لا يصنع فرعًا جديدًا، ونتيجتا نجاح وفشل لنفس الفرع تتطلبان مراجعة الدليل (<bdi dir="ltr">conflicting-outcome</bdi>)، لا اختيار آخر رسالة. فشل فرع واحد في قراءة كاملة يكفي لمنع مسار النجاح حتى لو الفرع الآخر لم ينتهِ. لا تحدد العينة هل نلغي الفرع الآخر أو ننتظر تنظيفه أو نعيد المحاولة؛ تلك قرارات منفصلة تحتاج مصدرًا. جرّب إزالة فحص الفشل أو المجهول أو التعارض؛ يجب أن تفشل اختبارات مستقلة. لا توجد مزامنة فعلية أو تنفيذ لإجراءات التعافي.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/diagrams/activity-diagram.md</code></bdi> حدّد عند كل نقطة هل تنتظر مسارًا واحدًا مسمّى أم كل الفروع المطلوبة، وما مصدر القاعدة، وكيف تميّز محاولتين مختلفتين. مثال الإرجاع في BorrowHub يدمج فرعي السليم والتالف عند إغلاق الإرجاع، لكن أثر كل فرع على توفر المعدة مختلف؛ لا تعمم زيادة المخزون. سجّل نتائج التنفيذ الفعلي لاحقًا، وكل هذه الحالات <bdi dir="ltr">product-test=not-run</bdi>.</p>
    <p class="mt-2"><a href="#activity-alternative-or-parallel" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى شرح القرار والدمج والمزامنة</a></p>
    <!-- reader-example-return:activity-join-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="activity-guard-coverage-proof">
    <h4 id="activity-guard-coverage-proof" class="text-lg font-black">مختبر: رسمنا شروط القرار، بس هل كل حالة إلها نتيجة واحدة صحيحة؟</h4>
    <p class="mt-2 leading-7">نأخذ أول ثلاث بوابات من مخطط النشاط التدريبي أدناه فقط: حساب معتمد، أقل من حد الإعارات، توفر المعدّة. الرسم يفحصها بالترتيب قبل إنشاء طلب Submitted للمراجعة؛ هذا ليس اعتمادًا نهائيًا ولا تسليمًا. لو تحوّل الرسم إلى شروط مستقلة غير مرتّبة، قد تنطبق نتيجتان على نفس الحالة أو لا تنطبق أي نتيجة.</p>
    <p class="mt-2 leading-7">نفترض مسودة ناقصة: رفض الحساب إذا غير معتمد، رفض المخزون إذا غير متوفر، والسماح بالإرسال عند تحقق الشروط الثلاثة. قبل التشغيل، توقّع إذا الحساب غير معتمد والمعدّة غير متوفرة، أو إذا الحساب معتمد والمعدّة متوفرة لكن حد الإعارات مكتمل. وإذا انطبق سبب رفض واحد، هل بالضرورة هو السبب الصحيح وفق ترتيب الرسم؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>activity_guard_table.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python activity_guard_table.py</code></bdi> دون <bdi dir="ltr"><code>-O</code></bdi> (Python 3.11+). الكود يستخدم itertools لفحص كل 8 تركيبات للقيم المعروفة. ترتيب البتات <bdi dir="ltr"><code>a, l, s</code></bdi>، و1 تعني أن الشرط متحقق. لا توجد قاعدة بيانات أو سير عمل حقيقي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · activity_guard_table.py · exhaustive Boolean fixture</span><button class="copy-btn" type="button" aria-label="نسخ مختبر جدول القرار">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from itertools import product

# a = account approved, l = below active limit, s = available
def draft(a, l, s):
    return [name for name, match in [
        ("account", not a),
        ("stock", not s),
        ("submit", a and l and s),
    ] if match]

def revised(a, l, s):
    return [name for name, match in [
        ("account", not a),
        ("limit", a and not l),
        ("stock", a and l and not s),
        ("submit", a and l and s),
    ] if match]

# Expected from the training diagram's ordered three gates.
expected = {
    "000": "account", "001": "account",
    "010": "account", "011": "account",
    "100": "limit", "101": "limit",
    "110": "stock", "111": "submit",
}
counts = {"overlap": 0, "gap": 0, "wrong-single": 0, "match": 0}
for inputs in product((False, True), repeat=3):
    key = "".join("1" if value else "0" for value in inputs)
    old = draft(*inputs)
    new = revised(*inputs)
    kind = ("gap" if not old else "overlap" if len(old) &gt; 1
            else "match" if old == [expected[key]] else "wrong-single")
    counts[kind] += 1
    print(key, "draft:", old, "revised:", new, kind)
    assert new == [expected[key]]
print("draft findings:", counts)
assert counts == {"overlap": 2, "gap": 1, "wrong-single": 1, "match": 4}
print("revised: 8/8 match, product test not run")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف التداخل والفجوة وسبب الرفض الخاطئ</summary>
      <ul class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تداخل: حالتان</strong> <bdi dir="ltr">000، 010</bdi>. الحساب غير معتمد والمخزون غير متوفر؛ المسودة تعطي سببين، والرسم يتوقف عند الحساب.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فجوة: حالة واحدة</strong> <bdi dir="ltr">101</bdi>. لا توجد نتيجة في المسودة رغم اكتمال حد الإعارات.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>نتيجة وحيدة خاطئة: حالة واحدة</strong> <bdi dir="ltr">100</bdi>. المسودة ترفض بسبب المخزون رغم أن الرسم يتوقف قبل ذلك عند الحدّ.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>مطابقة: أربع حالات</strong> <bdi dir="ltr">001، 011، 110، 111</bdi>. المسودة توافق النتيجة المقصودة لهذه التركيبات فقط.</li>
      </ul>
      <p class="mt-3 leading-7">الشروط المعدّلة تتبع ترتيب الرسم الحالي وتعطي نتيجة واحدة مطابقة لكل 8 تركيبات. مثلاً شرط رفض المخزون يبقى بعد تحقق الحساب والحدّ. نجاح المقارنة يثبت جدول الشروط الثابت لهذه العينة، لا تنفيذ الرسم داخل تطبيق.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/diagrams/activity-diagram.md</code></bdi> وثّق مصدر ترتيب الفحص أو السؤال المفتوح، ثم احصر التركيبات المهمة وافحص التغطية والتداخل والنتيجة المتوقعة، لا عدد الفروع فقط. إذا قد تكون إجابة شرط مجهولة أو مصدر البيانات فشل، أضف سلوكًا معتمدًا لها؛ 8 حالات Boolean لا تغطيها. هذا لا يفرض أولوية جديدة لمشروعك أو يثبت معالجة تنافس/صلاحيات أو حفظ الطلب، واختبار المنتج لم يُنفّذ.</p>
    <!-- reader-example-return:activity-guard-coverage-proof -->
  </section>

  <!-- 3. Copyable Mermaid Activity Diagram Code -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. كود Mermaid الكامل لمخطط النشاط في BorrowHub</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      مخطط النشاط الإجرائي الكامل لعملية الاستعارة، متضمناً كافة بوابات القرار ومسارات النجاح والرفض:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Mermaid (flowchart TD) — كود مخطط النشاط التشغيلي الكامل</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود مخطط النشاط">نسخ</button>
      </div>
      <pre class="code-content"><code>flowchart TD
    Start(["بدء: طلب استعارة معدة معملية"]) --&gt; CheckAuth{"هل حساب الطالب معتمد؟"}

    CheckAuth -- لا --&gt; ErrAuth["إشعار: الحساب بانتظار اعتماد الإدارة"] --&gt; EndRejected(["نهاية: رفض الطلب"])
    CheckAuth -- نعم --&gt; CheckLimit{"هل الإعارات النشطة &lt; 2؟ (Rule 3)"}

    CheckLimit -- لا --&gt; ErrLimit["إشعار: تم بلوغ الحد الأقصى المسموح"] --&gt; EndRejected
    CheckLimit -- نعم --&gt; CheckStock{"هل المعدة متوفرة في المخزون؟"}

    CheckStock -- لا --&gt; ErrStock["إشعار: المعدة غير متوفرة حالياً"] --&gt; EndRejected
    CheckStock -- نعم --&gt; SubmitReq["إنشاء وحفظ الطلب بحالة Submitted"]

    SubmitReq --&gt; StaffReview{"قرار مسؤول المعمل"}
    StaffReview -- رفض --&gt; RecordRejection["تسجيل سبب الرفض وإشعار الطالب"] --&gt; EndRejected
    StaffReview -- اعتماد --&gt; SetApproved["Approved؛ المهلة 48 ساعة من تاريخ بداية الطلب وفق التعريف الموثق"]

    SetApproved --&gt; PickupCheck{"هل حصل التسليم الفعلي ضمن المهلة الموثقة من تاريخ بداية الطلب؟"}
    PickupCheck -- لا والمهلة مفتوحة --&gt; WaitPickup["يبقى الطلب Approved"] --&gt; PickupCheck
    PickupCheck -- انتهت المهلة دون تسليم --&gt; AutoCancel["تحرير الحجز وفق قاعدة الانتهاء الموثقة"] --&gt; EndCancelled(["نهاية: إلغاء لتجاوز المهلة"])
    PickupCheck -- نعم --&gt; Handover["تأكيد المسؤول التسليم المادي وتغيير الحالة إلى Active (Rule 7)"]

    Handover --&gt; ActiveUsage["استخدام الطالب للمعدة حتى تاريخ الاستحقاق"]
    ActiveUsage --&gt; ReturnPhysically["حضور الطالب لإرجاع المعدة وتأكيد المسؤول الاستلام (Rule 7)"]

    ReturnPhysically --&gt; InspectItem{"فحص المعدة: هل بها تلف أو كسر؟ (Rule 8)"}
    InspectItem -- نعم --&gt; RecordDamage["تسجيل المسؤول التلف دون زيادة الكمية المتاحة (Rule 8)"] --&gt; CloseReturn["تأكيد المسؤول الإرجاع بحالة Returned"]
    InspectItem -- لا --&gt; Restock["إعادة القطعة السليمة إلى الكمية المتاحة"] --&gt; CloseReturn
    CloseReturn --&gt; EndSuccess(["نهاية: إتمام الإرجاع"])</code></pre>
    </div>
  </div>

  <p class="my-3 rounded-xl border border-[var(--border-color)] p-3 leading-7"><strong>وين ندمج فرعي الفحص؟</strong> في هذا المثال ندمجهما عند تسجيل الطلب كمُرجع، مش عند زيادة الكمية المتاحة. الفرع السليم وحده يزيد المتاح، والفرع التالف يسجّل التلف. وجود خطوة مشتركة لاحقًا لا يعني أن أثر الفرعين صار نفسه.</p>

  <!-- 4. Approved Prompt 08 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. البرومبت المعتمد لتوليد مخطط النشاط (PROMPT 08)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      استخدم هذا البرومبت المعتمد من مكتبة Ai_agents لإنشاء مخطط النشاط وسير العمليات بصيغة Mermaid flowchart TD:
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 08 — Activity Diagram</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 08">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior Business Process Analyst.
Read the approved PRD and User Flow.
Create ONLY activity-style process diagrams for main MVP operations.
Include actor/system actions, decision points, success/failure and
alternative paths. Use Mermaid flowchart TD with labeled branches.
Create docs/diagrams/activity-diagram.md.
Explain in Arabic. Do not invent steps or build code.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 13: State Diagram
 * Sequence Position: 13
 * ========================================================================= */
export const topic13Html = `
<aside class="callout note"><p><strong>مراجعة BorrowHub:</strong> هذا نموذج تعليمي، وتُراجع أسماء الحالات وتوقيت انتهاء المهلة وتحديث المخزون مقابل PRD المعتمد. المصدر يحدد المهلة من تاريخ بداية الطلب وفق التعريف الموثق، وتأكيد التسليم والإرجاع للمسؤول، وتسجيل التلف دون إعادة الوحدة للمتاح، ومتابعة التأخر يدويًا دون حظر تلقائي. أي تعارض يوثق كسؤال قرار ولا يُحسم بصمت.</p></aside>
  <section id="topic-13-state" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 13 · المحطة الأساسية</span>
    <span class="step-pill">حالات الكائنات والانتقالات الموثقة</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مخطط الحالات ودورة حياة الكيانات (State Diagram)</h2>
      <div class="step-subtitle">نمذجة حالات الكائنات والانتقالات الموثقة وأحداث التبديل دون اختراع حالات وهمية</div>
    </div>
  </div>

  <!-- 1. Purpose of State Diagram -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. مفهوم آلة الحالات (State Machine) وأهميتها المعمارية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      الكيانات الحيوية في أي نظام برمجي (مثل طلب الاستعارة، تذكرة الدعم، الفاتورة المالية) ليست كيانات ساكنة، بل تمر بسلسلة من <strong>الحالات (States)</strong> المتتالية خلال دورة حياتها.
      يجيب مخطط الحالات (State Diagram) عن سؤال حاسم: <strong>ما هي الحالات الممكنة لهذا الكائن، وما الأحداث والشروط التي تنقله من حالة لأخرى؟</strong>
      يبيّن المخطّط العمليات غير المسموحة، مثل تسليم معدّة لطلب مرفوض. التحقّق داخل التطبيق هو اللي يمنع الانتقال فعليًا، والاختبار يثبت النتيجة.
    </p>
  </div>

  <!-- 2. No Invented States Rule -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. القاعدة المعمارية الصارمة: عدم اختراع حالات وهمية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      واحدة من أخطر ثغرات التصميم هي أن يقوم المهندس أو وكيل الذكاء الاصطناعي <strong>باختراع حالات افتراضية</strong> لم يرد لها ذكر في وثيقة المتطلبات (PRD) أو قواعد العمل (مثل: <code>UnderInspectionByDean</code> أو <code>SentToThirdPartyCleaning</code>).
      يجب أن تستند كل حالة في المخطط إلى متطلب أو قاعدة عمل موثقة. لا يفرض مخطط المجال كيف ستُخزّن الحالة؛ تمثيلها في قاعدة البيانات قرار تصميم لاحق، وقد لا يقابل كل عنصر في آلة الحالات قيمة مستقلة في حقل <code>status</code>. اختراع حالات بلا سند يؤدي إلى:
    </p>

    <ul class="list-disc list-inside space-y-2 text-[var(--text-muted)] my-3 leading-7">
      <li>تعقيد كود الـ Backend واشتراط تحققات إضافية لا وجود لها في منطق العمل الحقيقي.</li>
      <li>تعطيل تكامل واجهة المستخدم التي لن تجد نصوصاً أو أزراراً تدعم تلك الحالات الوهمية.</li>
      <li>تشوه بيانات الاختبار وقاعدة البيانات بحالات ميتة (Dead States) يستحيل الخروج منها.</li>
    </ul>

    <div class="callout note">
      <div class="callout-header">📌 ميثاق النمذجة المنضبطة</div>
      <p>
        كل حالة في مخطط <code>stateDiagram-v2</code> يجب أن تستند إلى متطلب صريح وموثق في PRD. إذا شعرت بحاجة لحالة جديدة، وثقها أولاً في وثيقة المتطلبات واعتمدها قبل إضافتها للمخطط.
      </p>
    </div>
  </div>

  <!-- 3. Documented States in BorrowHub LoanRequest -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. الحالات المعتمدة لدورة حياة طلب الاستعارة (LoanRequest)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في مشروع BorrowHub، يمر كيان طلب الاستعارة <code>LoanRequest</code> بالحالات الموثقة التالية:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>اسم الحالة (State)</th>
            <th>الوصف والمعنى التجاري</th>
            <th>الحالة السابقة المحتملة</th>
            <th>الحالة اللاحقة الممكنة</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>Draft</code></td>
            <td>مسودة أولية أنشأها الطالب ولم يُرسلها بعد للمراجعة</td>
            <td>البداية <code>[*]</code></td>
            <td><code>Submitted</code> أو الإلغاء</td>
          </tr>
          <tr>
            <td><code>Submitted</code></td>
            <td>تم إرسال الطلب وهو بانتظار مراجعة مسؤول المعمل</td>
            <td><code>Draft</code></td>
            <td><code>Approved</code>, <code>Rejected</code>, <code>Cancelled</code></td>
          </tr>
          <tr>
            <td><code>Approved</code></td>
            <td>وافق المشرف على الطلب؛ مهلة الاستلام 48 ساعة من تاريخ بداية الطلب وفق التعريف الموثق، لا من الموافقة</td>
            <td><code>Submitted</code></td>
            <td><code>Active</code>, <code>Cancelled</code> (انتهاء المهلة)</td>
          </tr>
          <tr>
            <td><code>Rejected</code></td>
            <td>رفض المشرف الطلب مع توثيق سبب الرفض (حالة نهائية)</td>
            <td><code>Submitted</code></td>
            <td>النهاية <code>[*]</code></td>
          </tr>
          <tr>
            <td><code>Cancelled</code></td>
            <td>ألغي الطلب بواسطة الطالب قبل المعالجة، أو انتهت مهلة الاستلام المحددة دون تسليم مؤكد</td>
            <td><code>Draft</code>, <code>Submitted</code>, <code>Approved</code></td>
            <td>النهاية <code>[*]</code></td>
          </tr>
          <tr>
            <td><code>Active</code></td>
            <td>استلم الطالب الأصل فعلياً وهو بعهدته لحين تاريخ الإرجاع</td>
            <td><code>Approved</code></td>
            <td><code>Returned</code>, <code>Overdue</code></td>
          </tr>
          <tr>
            <td><code>Overdue</code></td>
            <td>تجاوز الطالب موعد الإرجاع المعتمد دون تسليم المعدة</td>
            <td><code>Active</code></td>
            <td><code>Returned</code></td>
          </tr>
          <tr>
            <td><code>Returned</code></td>
            <td>سلّم الطالب المعدة، وفحصت وسُجل الاستلام بنجاح (حالة نهائية)</td>
            <td><code>Active</code>, <code>Overdue</code></td>
            <td>النهاية <code>[*]</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 4. State Transitions Table -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. جدول الانتقالات وشروط الحراسة (State Transition Table)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يوثق الجدول التالي الأحداث المحفزة (Triggers) والشروط الحارسة (Guards) لكل انتقال:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الحالة الابتدائية</th>
            <th>الحدث المحفز (Event / Trigger)</th>
            <th>الشرط الحارس [Guard]</th>
            <th>الحالة التالية</th>
            <th>الإجراء المصاحب</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>Draft</code></td>
            <td>النقر على «إرسال الطلب»</td>
            <td>[أهلية الطالب معتمدة وحصته &lt; 2]</td>
            <td><code>Submitted</code></td>
            <td>تسجيل الطلب بحالة مرسَل للمراجعة</td>
          </tr>
          <tr>
            <td><code>Submitted</code></td>
            <td>قرار المسؤول: موافقة</td>
            <td>[المعدة متوفرة بالمخزون]</td>
            <td><code>Approved</code></td>
            <td>حجز الأصل ومراجعة مهلة الاستلام من تاريخ بداية الطلب وفق التعريف الموثق</td>
          </tr>
          <tr>
            <td><code>Submitted</code></td>
            <td>قرار المسؤول: رفض</td>
            <td>[تم تدوين سبب الرفض]</td>
            <td><code>Rejected</code></td>
            <td>تسجيل سبب الرفض وإظهار القرار للطالب</td>
          </tr>
          <tr>
            <td><code>Submitted</code></td>
            <td>إلغاء من جانب الطالب</td>
            <td>[الطلب لم يدخل حيز المراجعة]</td>
            <td><code>Cancelled</code></td>
            <td>إلغاء الطلب وتحرير الحصة</td>
          </tr>
          <tr>
            <td><code>Approved</code></td>
            <td>تأكيد مسؤول المعمل التسليم الفعلي</td>
            <td>[تحققت الهوية والتسليم ضمن المهلة الموثقة]</td>
            <td><code>Active</code></td>
            <td>تسجيل التسليم وبدء فترة الإعارة</td>
          </tr>
          <tr>
            <td><code>Approved</code></td>
            <td>انقضاء مهلة الاستلام من تاريخ بداية الطلب</td>
            <td>[لم يتأكد التسليم الفعلي ضمن مهلة الاستلام]</td>
            <td><code>Cancelled</code></td>
            <td>إلغاء آلي وتحرير المعدة المحجوزة</td>
          </tr>
          <tr>
            <td><code>Active</code></td>
            <td>مرور تاريخ الاستحقاق دون تسليم</td>
            <td>[تاريخ اليوم &gt; تاريخ الإرجاع]</td>
            <td><code>Overdue</code></td>
            <td>تسجيل التأخّر للمتابعة اليدوية دون حظر تلقائي</td>
          </tr>
          <tr>
            <td><code>Active / Overdue</code></td>
            <td>إرجاع المعدة وفحصها من المشرف</td>
            <td>[تأكيد الفحص وتسجيل أي تلفيات]</td>
            <td><code>Returned</code></td>
            <td>توثيق الإرجاع والتلف؛ القطعة التالفة لا تزيد الكمية المتاحة</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <section id="state-guard-handover-example" aria-labelledby="state-guard-handover-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="state-guard-handover-title" class="text-lg font-black">جرّب المخطط: الطالب حضر، هل صار الطلب نشطًا؟</h4>
    <p class="mt-2 text-sm leading-7">الطلب <code dir="ltr">Approved</code> والمهلة لسه مفتوحة. حضر الطالب، لكن المسؤول ما تحقّق من الهوية وما سلّم المعدة. قارن مع طلب معتمد حصل له تسليم فعلي بعد التحقق، ضمن المهلة.</p>
    <div class="mt-3 grid gap-3 sm:grid-cols-2">
      <details class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-11 cursor-pointer py-2 font-bold">حضر الطالب بدون تسليم</summary>
        <p class="text-sm leading-7">لا تنتقل الحالة بمجرد الحضور. يبقى الطلب <code dir="ltr">Approved</code> في هذا المثال؛ لا تسجّل إعارة نشطة ولا إلغاءً لمجرد أن التحقق لم يكتمل.</p>
      </details>
      <details class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-11 cursor-pointer py-2 font-bold">المسؤول سجّل التسليم بعد التحقق</summary>
        <p class="text-sm leading-7">ينتقل الطلب إلى <code dir="ltr">Active</code> بعد التسليم الفعلي ضمن المهلة. الحدث يحدد متى نفحص الانتقال، والشرط الحارس يحدد إذا كان الانتقال مسموحًا.</p>
      </details>
    </div>
    <p class="mt-3 text-sm leading-7">في اختبارك سجّل الحالة قبل الإجراء وبعده. ارجع إلى <a href="/learn/diagram-lab#diagram-state" class="underline">بطاقة State في المختبر</a> عند الاتصال. المخطط يوضح السلوك المتوقع ولا يثبت أن التطبيق ينفّذه.</p>
  </section>

  <section aria-labelledby="state-return-inventory-proof" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="state-return-inventory-proof" class="text-lg font-black">تمرين: الطلب «مُرجع»، هل القطعة صارت متاحة؟</h4>
    <p class="mt-2 leading-7">في مثال BorrowHub منرجّع طلبين متأخّرين. المسؤول استلم القطعتين فعليًا وفحصهما. الأولى سليمة، والثانية معها تلف سجّله المسؤول. لأي طلب نكتب <bdi dir="ltr">Returned</bdi>؟ وأي قطعة بترجع للكمية المتاحة؟</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف حالة الطلب وأثر الفحص على المخزون</summary>
      <p class="leading-7"><strong>الطلبان:</strong> انتقلا من <bdi dir="ltr">Overdue</bdi> إلى <bdi dir="ltr">Returned</bdi> بعد تأكيد المسؤول للإرجاع والفحص. التأخّر متابعة يدوية، مش حظر إعارة تلقائي.</p>
      <p class="mt-2 leading-7"><strong>المخزون:</strong> القطعة السليمة هي التي تعود للمتاح وفق قاعدة المثال. القطعة التالفة يُسجَّل تلفها ولا تزيد المتاح. حالة الطلب لا تعني أن حالة القطعة نفسها صارت «متاحة».</p>
    </details>
    <p class="mt-3 leading-7"><strong>في الاختبار:</strong> سجّل نتيجة الطلب وفرق الكمية المتاحة كل واحدة لحالها. لحالة القطعة التالفة، المتوقع أن تتغيّر حالة الطلب إلى <bdi dir="ltr">Returned</bdi> وأن يبقى المتاح دون زيادة بسبب هذه القطعة. هذا مثال لتوقعات الاختبار، وليس نتيجة تشغيل.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="state-rejected-handover-proof">
    <h4 id="state-rejected-handover-proof" class="scroll-mt-28 text-lg font-black">ظهر رفض التسليم، هل ظلّ الطلب والمخزون زي ما كانوا؟</h4>
    <p class="mt-2 leading-7">هذا سيناريو اختبار تخيّلي من BorrowHub. جهّز طلبًا حالته <bdi dir="ltr">Rejected</bdi> وكمية متاحة ٣ في بيئة اختبار معزولة. جرّب إجراء التسليم من خلال اختبار الخدمة بحساب مسؤول مخوّل؛ المشكلة هنا في حالة الطلب، مش في صلاحية الحساب.</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer font-bold leading-7 focus-visible:outline-2 focus-visible:outline-offset-2">اكشف شو لازم نعيد قراءته بعد الرفض</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5">
        <li><strong>الرد:</strong> الخدمة ترفض التسليم بسبب حالة الطلب. ظهور رسالة الرفض وحدها ما يثبت بقاء البيانات كما كانت.</li>
        <li><strong>الطلب:</strong> أعد قراءة السجل من المصدر؛ المتوقع أن يبقى <bdi dir="ltr">Rejected</bdi>، وما يصير <bdi dir="ltr">Active</bdi>.</li>
        <li><strong>المخزون:</strong> أعد قراءة الكمية وسجل الحركات المرتبط؛ المتوقع أن تبقى ٣ وما تنضاف حركة تسليم. تدوين محاولة مرفوضة في سجل التدقيق مش حركة تسليم.</li>
      </ul>
      <p class="mt-2"><strong>النتيجة الفعلية:</strong> لم يُنفّذ. هاي توقعات المثال، مش نتيجة من خدمة حقيقية.</p>
    </details>
    <p class="mt-3"><a href="/learn/production/15#qa-evidence-worksheet" class="underline">وثّق المتوقع والمشاهد في قالب دليل الاختبار</a>.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="state-transition-local-lab">
    <h4 id="state-transition-local-lab" class="text-lg font-black">مختبر محلي: هل الحالة النهائية تثبت صحة الانتقالات؟</h4>
    <p class="mt-2 leading-7">تخيّل أن طلبين يظهران بحالة <bdi dir="ltr">Returned</bdi>. الأول انتقل من <bdi dir="ltr">Approved</bdi> إلى <bdi dir="ltr">Active</bdi> بعد التسليم المؤكد، ثم أُعيد وفُحص. في سجل الثاني قفز الطلب مباشرة من الموافقة إلى الإرجاع. النتيجة الظاهرة واحدة لكن التاريخ مختلف؛ صحة آخر حالة وحدها لا تثبت صحة المسار.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>state_transition_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python state_transition_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). نراجع جزءًا محددًا من المخطط: من نقطة بداية معروفة Approved، وحدثي التسليم والإرجاع المباشر فقط. كل صف يمثل تغييرًا مسجلًا، مش مجرد محاولة إجراء مرفوضة. نفترض ترتيب السجل كما قُرئ من المصدر، ونعرف هل القراءة كاملة منذ نقطة البداية. القراءة النهائية زوج من معرّف الطلب وحالته، وليست مجرد نص الحالة. هذا ليس سجل BorrowHub حقيقيًا.</p>
    <p class="mt-2 leading-7">لكل تغيير نراجع معرّف الطلب، الحالة السابقة، الحدث، الدور، نتيجة الشرط الحارس والحالة اللاحقة. القيمة <code dir="ltr">True</code> تعني افتراضيًا تحقق جميع شروط ذلك السهم (مثل الهوية والمهلة والتسليم، أو الفحص وتسجيل التلف عند الإرجاع). <code dir="ltr">False</code> شرط غير متحقق، و<code dir="ltr">None</code> دليل غير معلوم. لا نخترع قاعدة عند نقص الدليل. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · state_transition_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر سجل الانتقالات">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Review recorded changes from a known Approved checkpoint.
REQUEST = "training-1"
RULES = {
    ("Approved", "handover"): ("staff", "Active"),
    ("Active", "inspect-return"): ("staff", "Returned"),
}

def review(events, snapshot, complete):
    if not complete:
        return "incomplete-evidence"
    snapshot_request, snapshot_state = snapshot
    if snapshot_request is None:
        return "unknown-snapshot-request"
    if snapshot_request != REQUEST:
        return "wrong-snapshot-request"
    current = "Approved"
    for request, before, event, actor, guard, after in events:
        if request != REQUEST:
            return "wrong-request"
        if before != current:
            return "broken-chain"
        rule = RULES.get((current, event))
        if rule is None:
            return "invalid-transition"
        required_actor, target = rule
        if actor != required_actor:
            return "wrong-actor"
        if guard is None:
            return "unknown-guard"
        if guard is not True:
            return "failed-guard"
        if after != target:
            return "wrong-target"
        current = after
    return "consistent" if current == snapshot_state else "snapshot-mismatch"

HANDOVER = (REQUEST, "Approved", "handover", "staff", True, "Active")
RETURN = (REQUEST, "Active", "inspect-return", "staff", True, "Returned")
cases = [
    ("valid-history", [HANDOVER, RETURN], (REQUEST, "Returned"), True, "consistent"),
    ("skipped-handover", [(REQUEST, "Approved", "inspect-return", "staff", True, "Returned")], (REQUEST, "Returned"), True, "invalid-transition"),
    ("student-handover", [(REQUEST, "Approved", "handover", "student", True, "Active"), RETURN], (REQUEST, "Returned"), True, "wrong-actor"),
    ("failed-guard", [(REQUEST, "Approved", "handover", "staff", False, "Active"), RETURN], (REQUEST, "Returned"), True, "failed-guard"),
    ("unknown-guard", [(REQUEST, "Approved", "handover", "staff", None, "Active"), RETURN], (REQUEST, "Returned"), True, "unknown-guard"),
    ("wrong-target", [(REQUEST, "Approved", "handover", "staff", True, "Returned")], (REQUEST, "Returned"), True, "wrong-target"),
    ("broken-chain", [RETURN], (REQUEST, "Returned"), True, "broken-chain"),
    ("different-request", [HANDOVER, ("training-2", *RETURN[1:])], (REQUEST, "Returned"), True, "wrong-request"),
    ("missing-history", [RETURN], (REQUEST, "Returned"), False, "incomplete-evidence"),
    ("snapshot-mismatch", [HANDOVER], (REQUEST, "Returned"), True, "snapshot-mismatch"),
    ("other-snapshot", [HANDOVER, RETURN], ("training-2", "Returned"), True, "wrong-snapshot-request"),
    ("unidentified-snapshot", [HANDOVER, RETURN], (None, "Returned"), True, "unknown-snapshot-request"),
    ("other-approved", [], ("training-2", "Approved"), True, "wrong-snapshot-request"),
    ("still-approved", [], (REQUEST, "Approved"), True, "consistent"),
]
for name, events, snapshot, complete, expected in cases:
    result = review(events, snapshot, complete)
    assert result == expected, (name, result)
    print(name, result, "product-test=not-run")

# Independent toy contract: one contiguous revision per state change.
CHECKPOINT = 20

def review_revision(entries, snapshot, complete):
    request, state, revision = snapshot
    result = review([change for _, change in entries], (request, state), complete)
    if result != "consistent":
        return result
    expected = CHECKPOINT
    for number, _ in entries:
        expected += 1
        if type(number) is not int or number != expected:
            return "revision-gap-or-duplicate"
    if revision is None:
        return "unknown-snapshot-revision"
    if type(revision) is not int or revision != expected:
        return "wrong-snapshot-revision"
    return "consistent-at-revision"

history = [(21, HANDOVER), (22, RETURN)]
versioned = [
    ("matching-revision", history, (REQUEST, "Returned", 22), True, "consistent-at-revision"),
    ("older-read", history, (REQUEST, "Returned", 21), True, "wrong-snapshot-revision"),
    ("newer-read", history, (REQUEST, "Returned", 23), True, "wrong-snapshot-revision"),
    ("unknown-revision", history, (REQUEST, "Returned", None), True, "unknown-snapshot-revision"),
    ("gap", [(21, HANDOVER), (23, RETURN)], (REQUEST, "Returned", 23), True, "revision-gap-or-duplicate"),
    ("duplicate-revision", [(21, HANDOVER), (21, RETURN)], (REQUEST, "Returned", 21), True, "revision-gap-or-duplicate"),
    ("partial-revisions", history, (REQUEST, "Returned", 22), False, "incomplete-evidence"),
    ("no-change-checkpoint", [], (REQUEST, "Approved", 20), True, "consistent-at-revision"),
    ("no-change-newer", [], (REQUEST, "Approved", 21), True, "wrong-snapshot-revision"),
]
for name, entries, snapshot, complete, expected in versioned:
    result = review_revision(entries, snapshot, complete)
    assert result == expected, (name, result)
    print(name, result, "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> المسار الصحيح يطابق الحالة النهائية، بعكس القفز المباشر أو تغيير الطلب على يد دور غير مطلوب أو بشرط لم يتحقق. سجل ناقص لا يعني أن التسليم لم يحصل؛ نعيد النتيجة غير محسومة لهذا الفحص بدل إصدار حكم على المسار. حتى السجل المتسق لا يثبت حصول التسليم فعليًا أو صحة كل بيان في السجل.</p>
    <div class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <p class="font-bold">تطابق الحالة بس مش تطابق الطلب</p>
      <p class="mt-2 text-sm leading-7">سجل <bdi dir="ltr">training-1</bdi> مكوّن من تسليم ثم إرجاع صحيحين بحسب العينة. تقرأ بعدها <bdi dir="ltr">training-2: Returned</bdi> أو تقرأ Returned دون معرّف. هل صار سجل الطلب الأول متسقًا مع قراءته النهائية؟</p>
      <details class="mt-2">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف نتيجة التحقق من هوية القراءة</summary>
        <p class="mt-2 text-sm leading-7">لا: الطلب الثاني له حالة مطابقة لكن معرّف مختلف (<bdi dir="ltr">wrong-snapshot-request</bdi>)، والقراءة بلا معرّف لا يمكن ربطها بالطلب (<bdi dir="ltr">unknown-snapshot-request</bdi>). حتى عند عدم وجود انتقالات، قراءة Approved لطلب آخر لا تكفي. اقرأ الحالة والمعرّف من نفس السجل، ولا تلصق معرّف الطلب المقصود بقراءة غير معروفة المصدر.</p>
      </details>
    </div>
    <p class="mt-2 leading-7">بدّل في نسختك التدريبية شرط <code dir="ltr">actor != required_actor</code> إلى <code dir="ltr">False</code>؛ ينبغي أن يفشل اختبار تسليم الطالب. ثم أعده وجرّب قبول الشرط المجهول كأنه محقق؛ يفشل اختبار الدليل المفقود. جرّب أيضًا تعطيل فحص معرّف القراءة النهائية؛ يجب أن ترفض الفحوص هذا التغيير.</p>
    <p class="mt-2 leading-7"><strong>تجربة مستقلة: نفس الطلب ونفس الحالة، لكن أي إصدار؟</strong> نفترض عقدًا تدريبيًا ضيقًا: نقطة البداية Approved عند الإصدار 20؛ كل تغيير للحالة في سجل هذا الطلب يزيد الإصدار واحدًا دون فجوات. التسليم 21 والإرجاع 22؛ قراءة Returned للطلب نفسه عند 22 تتوافق مع التاريخ. قراءة 21 أو 23 تحمل نفس الكلمات افتراضيًا لكنها لا تطابق نهاية التاريخ الذي راجعناه. القراءة بلا إصدار لا تثبت التطابق، وفجوة أو تكرار في مراجعة أرقام الانتقالات يترك الدليل مخالفًا لعقد العينة، حتى لو تطابقت الحالة. عدم وجود تغييرات يعني بقاء رقم نقطة البداية 20 ضمن هذا العقد.</p>
    <p class="mt-2 leading-7">لا تستخدم هذا الفحص على نظام يتعمد تخطي أرقام أو يزيد الإصدار لأسباب أخرى؛ وثّق عقد مصدر السجل أولًا. هذه أرقام اصطناعية، وليست ساعة أو ضمانًا لحداثة القراءة أو لقطة ذرية. إذا لم يثبت مصدر السجل اكتماله، تبقى النتيجة غير محسومة حتى مع تطابق رقم النهاية. جرّب حذف مقارنة رقم القراءة النهائية، ثم فحص تتابع أرقام التغييرات؛ تفشل حالات مستقلة لكل حذف.</p>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/diagrams/state-diagrams.md</code></bdi> اربط كل سهم بحدث ودور وشرط موثق، وسجّل في اختبار مشروعك الحالة قبل وبعد، والتغييرات المرتبطة بالطلب نفسه، وحدود قراءة المصدر. هذا المختبر لا يفحص صلاحيات الخادم أو قاعدة البيانات أو المخزون أو التزامن؛ كل الحالات <bdi dir="ltr">product-test=not-run</bdi>. ارجع إلى مثال رفض التسليم أعلاه لتوثيق ما بقي دون تغيير عند رفض إجراء غير مسموح.</p>
    <p class="mt-2"><a href="#state-rejected-handover-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى اختبار رفض التسليم</a></p>
    <!-- reader-example-return:state-transition-local-lab -->
  </section>

  <!-- 5. Copyable Mermaid State Diagram Code -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. كود Mermaid الكامل لمخطط الحالات في BorrowHub</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      كود <code>stateDiagram-v2</code> القياسي الكامل لدورة حياة طلب الاستعارة، قابل للنسخ والتصيير المباشر:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Mermaid (stateDiagram-v2) — دورة حياة طلب الاستعارة LoanRequest</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ كود مخطط الحالات">نسخ</button>
      </div>
      <pre class="code-content"><code>stateDiagram-v2
    [*] --&gt; Draft : إنشاء الطلب من الطالب
    
    Draft --&gt; Submitted : إرسال الطلب [حساب معتمد وأقل من إعارتين]
    Draft --&gt; Cancelled : تراجع الطالب عن المسودة
    
    Submitted --&gt; Approved : موافقة مسؤول المعمل [المعدة متوفرة]
    Submitted --&gt; Rejected : رفض المسؤول [مع ذكر السبب]
    Submitted --&gt; Cancelled : إلغاء الطالب قبل المعالجة
    
    Approved --&gt; Active : تأكيد المسؤول التسليم المادي [ضمن المهلة من تاريخ بداية الطلب]
    Approved --&gt; Cancelled : انقضاء المهلة من تاريخ بداية الطلب [لا تسليم مؤكد ضمن المهلة] / تحرير الحجز
    
    Active --&gt; Returned : تأكيد المسؤول الإرجاع والفحص المادي وتسجيل التلف إن وجد
    Active --&gt; Overdue : تجاوز تاريخ الاستحقاق دون إرجاع
    
    Overdue --&gt; Returned : تأكيد المسؤول الإرجاع المتأخر والفحص وتسجيل التلف إن وجد
    
    Rejected --&gt; [*]
    Cancelled --&gt; [*]
    Returned --&gt; [*]</code></pre>
    </div>
  </div>

  <!-- 6. Approved Prompt 10 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">6. البرومبت المعتمد لتوليد مخطط الحالات (PROMPT 10)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      استخدم هذا البرومبت المعتمد من مكتبة Ai_agents لتحليل دورة حياة الكيانات وتوليد كود Mermaid stateDiagram-v2 سليم:
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">PROMPT 10 — State Diagram</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 10">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Senior State Machine Analyst.
Read the PRD and related User Flows.
Identify MVP entities with meaningful documented lifecycle states.
For each, generate valid Mermaid stateDiagram-v2 showing initial states,
allowed transitions, triggering events, guards and end states if applicable.
Do not invent statuses. Flag missing transition decisions.
Save docs/diagrams/state-diagrams.md with transition tables and Arabic explanation.</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * WAVE 2 TOPIC ENTRIES: Ticket 05 (Topics 10, 11, 12, 13)
 * ========================================================================= */
export const t05Entries: TopicItem[] = [
  {
    id: 'plantuml-tool',
    number: '10',
    slug: 'plantuml',
    title: 'أداة ومحرر PlantUML للنمذجة الهندسية ككود',
    subtitle: 'فهم بيئة PlantUML والفرق بينها وبين Mermaid ومحررات التصيير المباشر وقوالب الكود القابلة للنسخ',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'أدوات النمذجة السلوكية',
    summary: 'مقدمة معمارية لأداة PlantUML كأداة متخصصة في نمذجة سلوك الأنظمة (Use Case)، وبيان الفروق الجوهرية بينها وبين Mermaid ومحركات التصيير، واستخدام محررات PlantText وPlantUML الرسمية مع كود صالح وقابل للنسخ المباشر.',
    tags: ['PlantUML', 'UML', 'PlantText', 'Diagrams as Code', 'Mermaid vs PlantUML', 'Use Case Tool'],
    contentTypes: ['diagram', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 2,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic10Html),
    htmlContent: topic10Html,

    goal: 'إتقان صياغة كود PlantUML وفهم الفروق التقنية والمعمارية بينها وبين Mermaid، واستخدام المحررات الحية (PlantText وخادم PlantUML) لتوليد وفحص المخططات الهندسية قبل نمذجة حالات الاستخدام الفعلية للمشروع.',
    prerequisites: [
      'صيغة Mermaid الأساسية (موضوع 07)',
      'مفاهيم النمذجة الهندسية والتوثيق ككود'
    ],
    steps: [
      '1. افتح محرر PlantText (https://www.planttext.com/) أو خادم PlantUML الرسمي لتجربة البيئة المباشرة.',
      '2. افهم هيكل كود PlantUML المحاط بوسمي @startuml و@enduml واتجاه المخطط left to right direction.',
      '3. جرب كتابة فاعل actor ومستطيل حدود النظام rectangle وحالة استخدام usecase.',
      '4. تحقق من ظهور المخطط وتصييره اللحظي، واختبر استجابة المحرر لأخطاء الصياغة.',
      '5. أنشئ مجلداً مخصصاً لملفات المخططات في مستودع مشروعك docs/diagrams/ تمهيداً لحفظ ملفات .puml.'
    ],
    promptRefs: ['prompt-07-use-case-diagram'],
    outputs: [
      'docs/diagrams/README-plantuml.md',
      'عينة كود PlantUML صالحة للتصيير'
    ],
    checklist: [
      'فهم الفرق المعماري بين PlantUML وMermaid ومتى يُستخدم كل منهما.',
      'معرفة أن PlantUML لا يعمل داخل Mermaid Live ويتطلب محرره الخاص أو خادمه.',
      'تجربة محرر PlantText أو خادم PlantUML الرسمي والتأكد من تصيير المخطط بنجاح.',
      'استيعاب البنية الصورية لكود PlantUML (@startuml و@enduml والعلاقات الأساسية).',
      'تجهيز مسار docs/diagrams/ في مستودع المشروع لحفظ ملفات .puml القادمة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 10,
  },
  {
    id: 'use-case-diagram',
    number: '11',
    slug: 'use-case-diagram',
    title: 'مخطط حالات الاستخدام (Use Case Diagram)',
    subtitle: 'تحديد فواعل النظام وصلاحيات الأدوار وحدود النظام واستخدام include وextend بمسوغ موثق',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'صلاحيات الأدوار والحدود',
    summary: 'بناء مخطط حالات الاستخدام (Use Case Diagram) بصيغة PlantUML استناداً إلى PRD وUser Flow، لتحديد الفواعل (Actors) وصلاحيات كل دور وحدود النظام (System Boundary)، مع الالتزام التام بضوابط علاقتي include وextend وعدم استخدامهما إلا بمسوغ وظيفي صريح.',
    tags: ['Use Case', 'PlantUML', 'Actors', 'Permissions', 'System Boundary', 'include', 'extend', 'BorrowHub'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 2,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic11Html),
    htmlContent: topic11Html,

    goal: 'بناء وتوثيق مخطط حالات الاستخدام (Use Case Diagram) بصيغة PlantUML لنطاق MVP يحدد فواعل النظام، وصلاحيات كل دور، وحدود النظام، واستخدام include وextend بمسوغ هندسي مستند لـ PRD.',
    prerequisites: [
      'أداة ومحرر PlantUML (موضوع 10)',
      'وثيقة متطلبات المنتج docs/PRD.md',
      'مسارات تدفق المستخدم docs/user-flow.md'
    ],
    steps: [
      '1. استخرج الفواعل الأساسية والثانوية (Actors) من docs/PRD.md وحدد الصلاحيات الدقيقة لكل دور.',
      '2. ارسم حدود النظام (System Boundary) مستبعداً أي خدمات خارجية أو فواعل من داخل الصندوق.',
      '3. حدد حالات الاستخدام الرئيسية لنطاق MVP لكل دور دون تفتيتها إلى خطوات إجرائية صغيرة.',
      '4. قيّم الحاجة لعلاقات <<include>>: لا تضفها إلا إذا كان السلوك مشتركاً وإلزامياً في عدة حالات (مثل فحص الأهلية والحد الأقصى).',
      '5. قيّم الحاجة لعلاقات <<extend>>: لا تضفها إلا لسلوك شرطي استثنائي ناتج عن شرط محدد (مثل توثيق التلف عند الإرجاع).',
      '6. استخدم برومبت حالات الاستخدام المعتمد (PROMPT 07) لتوليد كود PlantUML منضبط.',
      '7. احفظ الكود والشرح في docs/diagrams/use-case.puml وdocs/diagrams/use-case.md وافحصه على PlantText.'
    ],
    promptRefs: ['prompt-07-use-case-diagram'],
    outputs: [
      'docs/diagrams/use-case.puml',
      'docs/diagrams/use-case.md'
    ],
    checklist: [
      'تحديد جميع فواعل النظام (Actors) وصلاحيات كل دور بدقة دون تداخل.',
      'رسم حدود النظام (System Boundary) بوضوح لتمييز داخل النظام عن خارجه.',
      'استخدام علاقة <<include>> فقط للسلوك المشترك الإلزامي المبرر بالمتطلبات.',
      'استخدام علاقة <<extend>> فقط للسلوك الشرطي الاستثنائي المبرر بنقطة تمديد.',
      'صلاحية كود PlantUML للتصيير على PlantText وحفظه في docs/diagrams/use-case.puml.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 11,
  },
  {
    id: 'activity-diagram',
    number: '12',
    slug: 'activity-diagram',
    title: 'مخطط النشاط وسير العمليات (Activity Diagram)',
    subtitle: 'نمذجة مسارات العمليات وقرارات التشغيل والتفرعات البديلة بصيغة Mermaid flowchart TD',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'مسارات وقرارات العمليات',
    summary: 'نمذجة العمليات التشغيلية التفاعلية لنطاق MVP عبر مخطط نشاط بصيغة Mermaid flowchart TD، لإبراز خطوات الفواعل والنظام، ونقاط القرار (Decision Nodes)، ومسارات النجاح والرفض والتعافي دون قفز على شروط التحقق أو منطق الأعمال.',
    tags: ['Activity Diagram', 'Mermaid', 'Process Flow', 'Decision Points', 'Business Logic', 'BorrowHub'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 3,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic12Html),
    htmlContent: topic12Html,

    goal: 'صياغة مخطط نشاط عملي (Activity Diagram) بصيغة Mermaid flowchart TD يعكس قرارات التشغيل المنطقية، ومسارات النجاح، وبوابات التحقق، ومسارات الفشل والتعافي لنطاق MVP.',
    prerequisites: [
      'مخطط حالات الاستخدام docs/diagrams/use-case.md',
      'مسارات تدفق المستخدم docs/user-flow.md',
      'قواعد الأعمال الموثقة في PRD'
    ],
    steps: [
      '1. اختر العملية الجوهرية لمشروعك (مثل دورة حياة استعارة المعدة من البداية للإرجاع).',
      '2. حدد نقطة البداية (Initial Node) ونقاط النهاية (Activity Final Nodes) لجميع المسارات.',
      '3. استخرج كافة نقاط اتخاذ القرار (Decision Nodes) والشروط الحاكمة لكل فرع (Guards).',
      '4. مثل مسار النجاح الأساسي وتأكد من مرور كل خطوة عبر شروط التحقق المسبقة.',
      '5. مثل مسارات الرفض والفشل لكل قرار (مثل نفاد المخزون أو تجاوز سقف الاستعارة أو عدم الحضور للاستلام).',
      '6. استخدم برومبت مخطط النشاط المعتمد (PROMPT 08) لتوليد كود Mermaid flowchart TD منضبط.',
      '7. احفظ المخطط في docs/diagrams/activity-diagram.md وactivity-diagram.mmd وتأكد من تصييره.'
    ],
    promptRefs: ['prompt-08-activity-diagram'],
    outputs: [
      'docs/diagrams/activity-diagram.md',
      'docs/diagrams/activity-diagram.mmd'
    ],
    checklist: [
      'عكس جميع نقاط القرار التشغيلية (Decision Points) بوضوح تام وتسمية فروعها.',
      'تغطية مسارات الفشل والرفض وعدم الاقتصار على مسار النجاح السعيد فقط.',
      'مطابقة قواعد العمل الموثقة في PRD دون اختراع شروط أو خطوات وهمية.',
      'استخدام صيغة Mermaid flowchart TD صالحة للتصيير المباشر دون أخطاء.',
      'حفظ وتوثيق المخطط في docs/diagrams/activity-diagram.md مع شرح تفصيلي بالعربية.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 12,
  },
  {
    id: 'state-diagram',
    number: '13',
    slug: 'state-diagram',
    title: 'مخطط الحالات ودورة حياة الكيانات (State Diagram)',
    subtitle: 'نمذجة حالات الكائنات والانتقالات الموثقة وأحداث التبديل دون اختراع حالات وهمية',
    category: 'architecture',
    categoryName: 'التحليل وهندسة النظم',
    stageTag: 'حالات الكائنات والانتقالات',
    summary: 'بناء آلة حالات (State Machine) لكيانات النظام الجوهرية (مثل طلب الاستعارة LoanRequest) بصيغة Mermaid stateDiagram-v2، مع الالتزام الصارم بالحالات الموثقة في PRD وقواعد العمل، وتوثيق أحداث التبديل وشروط الحراسة دون اختراع أي حالات غير موثقة.',
    tags: ['State Diagram', 'stateDiagram-v2', 'State Machine', 'Entity Lifecycle', 'LoanRequest', 'Mermaid', 'BorrowHub'],
    contentTypes: ['diagram', 'prompt', 'code', 'checklist'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 2,
    checklistCount: 5,
    readingTimeMinutes: calculateReadingTime(topic13Html),
    htmlContent: topic13Html,

    goal: 'بناء وتوثيق مخطط حالات كامل (State Diagram) بصيغة Mermaid stateDiagram-v2 لكيانات MVP الأساسية، يعكس حصراً الحالات والانتقالات الموثقة في PRD دون أي حالات وهمية.',
    prerequisites: [
      'مخطط النشاط docs/diagrams/activity-diagram.md',
      'وثيقة متطلبات المنتج docs/PRD.md',
      'قواعد مشروع الطالب المعتمدة؛ BorrowHub مثال اختياري'
    ],
    steps: [
      '1. حدد الكيان الجوهري صاحب دورة الحياة المتقلبة في مشروعك (مثل LoanRequest أو Order).',
      '2. احصر جميع الحالات الموثقة صراحة في docs/PRD.md ولا تضف أي حالة لم يرد لها نص صريح.',
      '3. حدد الحالة الابتدائية [*] --> InitialState والحالات النهائية FinalState --> [*].',
      '4. حدد الأحداث المنشئة لكل انتقال (Triggers) والشروط الحارسة (Guards) بين الأقواس المعقوفة [condition].',
      '5. نظّم الانتقالات في جدول انتقالات صريح يوضح الحالة الأصلية، الحدث، الشرط، والحالة التالية.',
      '6. استخدم برومبت مخطط الحالات المعتمد (PROMPT 10) لتوليد كود Mermaid stateDiagram-v2 صالح.',
      '7. احفظ المخطط وجدول الانتقالات في docs/diagrams/state-diagrams.md وstate-diagrams.mmd.'
    ],
    promptRefs: ['prompt-10-state-diagram'],
    outputs: [
      'docs/diagrams/state-diagrams.md',
      'docs/diagrams/state-diagrams.mmd'
    ],
    checklist: [
      'اقتصار الحالات على ما هو موثق في PRD دون اختراع أي حالات وهمية غير مبررة.',
      'تحديد نقطة البداية والحالات النهائية لدورة حياة الكيان بوضوح.',
      'توثيق شروط الحراسة والأحداث المؤدية لكل انتقال بين الحالات.',
      'إعداد جدول انتقالات الحالات (State Transition Table) بجانب المخطط.',
      'صلاحية كود Mermaid stateDiagram-v2 للتصيير المباشر وحفظه في docs/diagrams/.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 13,
  },
];
