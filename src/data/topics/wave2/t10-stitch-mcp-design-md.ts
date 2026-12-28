import { BORROWHUB_SCREEN_ROUTES as screenRoute } from '@/src/data/borrowHubScreenRoutes';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 28: STITCH MCP & DESIGN RETRIEVAL (ربط Stitch MCP واسترجاع مراجع التصميم)
 * Sequence Position: 28
 * ========================================================================= */
export const topic28StitchMcpHtml = `
<section id="topic-28-stitch-mcp" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 28 · أدوات التنفيذ والتصميم</span>
    <span class="step-pill">تكامل Stitch MCP وحوكمة الأسرار والبديل اليدوي</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">ربط Stitch MCP واسترجاع مراجع التصميم البصري</h2>
      <div class="step-subtitle">قراءة بيانات الشاشات المعتمدة بأمان دون تسريب المفاتيح وتوفير البديل اليدوي الكامل عند تعذر الاتصال</div>
    </div>
  </div>

  <!-- 1. The Right Place in the Learning Sequence -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. التموضع الهندسي الصحيح: لماذا يأتي ربط Stitch MCP هنا تحديداً؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في مسارنا الهندسي، لا نربط الأدوات اعتباطياً أو قبل أوانها. ربط <strong>خادم Stitch MCP (Model Context Protocol)</strong> يأتي في هذه المحطة فقط بعد اكتمال ركنين أساسيين:
    </p>
    <ol class="list-decimal list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-2">
      <li><strong>التصميم المعتمد في Google Stitch (المواضيع 21 و22 و23):</strong> حيث صممنا الشاشة المرجعية، واستخرجنا قواعد نظام التصميم، واختبرنا النموذج التفاعلي (Interactive Prototype). هدف هذا التمرين هو <em>قراءة واسترجاع</em> أصول معتمدة بالفعل. هذا قيد للتمرين وليس ضماناً بأن الخادم نفسه لا يملك أدوات تعديل.</li>
      <li><strong>أسس بروتوكول MCP وبيئة وكيل البرمجة (المواضيع 24 و27):</strong> حيث جهّزنا وكيل البرمجة المستقل وفهمنا معمارية MCP (المضيف، العميل، الخادم) وحوكمة الصلاحيات وإدارة الأسرار المحلية.</li>
    </ol>
    <p class="leading-8 text-[var(--text-muted)] mt-3">
      بهذا الترتيب المحكم، ينتقل الطالب من مرحلة «التصميم في بيئة المتصفح» إلى مرحلة «استرجاع بيانات التصميم الهندسية (Design Metadata) إلى بيئة التطوير المحلية» تمهيداً لصياغة وثيقة <code>DESIGN.md</code> والبدء في برمجة واجهة المستخدم بالـ Next.js.
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">🎯</span>
        <span>وظيفة Stitch MCP في مسار الطالب</span>
      </div>
      <p class="leading-7">
        قد يوفّر الخادم معرّفات الشاشات وبعض بيانات التصميم في المشروع المصرّح به. لا تفترض أن كل لون أو خط أو مسافة ستظهر؛ طابق القيم مع المصدر وسجّل <code>UNKNOWN</code> لما لا تستطيع التحقق منه.
      </p>
    </div>
  </div>

  <!-- 2. Secrets Management & Key Isolation -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. إدارة أسرار الاتصال بأمان وحظر تسريب المفاتيح</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يتطلب الاتصال بخدمات السحابة ومشاريع Stitch في بعض البيئات مفتاح وصول برمجياً (API Key / Auth Token). تفرض معايير هندسة البرمجيات الآمنة قاعدة قطعية: <strong>حظر تسريب أو كتابة المفاتيح السرية في ملفات المستودع أو ملفات التوثيق</strong>.
    </p>
    
    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">🛑</span>
        <span>خط أحمر أمني: لا تضع المفاتيح الحقيقية مطلقاً</span>
      </div>
      <p class="leading-7">
        لا تضع مفتاح Stitch API أو أي سر برمجي داخل ملفات <code>PRD.md</code> أو <code>README.md</code> أو أمثلة التكوين، وتجنب تماماً طباعتها في سجلات الطرفية أو محادثات الوكيل. نستخدم حصراً علامات حجز عامة مثل <code>&lt;YOUR_STITCH_API_KEY&gt;</code> في كافة الأمثلة التعليمية.
      </p>
    </div>

    <p class="leading-8 text-[var(--text-muted)] mt-3">
      هذا مثال توضيحي لمضيف Antigravity فقط، مبني على <a class="font-semibold underline" href="https://github.com/google-labs-code/stitch-skills/blob/main/README.md#prerequisites">دليل Google Labs</a>. شكل الإعداد وطريقة المصادقة يعتمدان على المضيف؛ استخدم طريقة المصادقة أو تخزين الأسرار التي يدعمها. ملف <code>.env.local</code> لا يُقرأ تلقائياً لمجرد وجوده. لا تضع أي سر في Git أو السجلات. النموذج أدناه مفتاحه وهمي، وليس دليلًا على نجاح الاتصال.
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">json</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ نموذج الإعداد';},2000);})" aria-label="نسخ نموذج إعداد خادم Stitch MCP">نسخ نموذج الإعداد</button>
      </div>
      <pre class="code-content"><code>{
  "mcpServers": {
    "stitch": {
      "serverUrl": "https://stitch.googleapis.com/mcp",
      "headers": {
        "X-Goog-Api-Key": "&lt;YOUR_STITCH_API_KEY&gt;"
      }
    }
  }
}</code></pre>
    </div>
  </div>

  <!-- 3. Connection Verification Prompt (PROMPT 22) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. برومبت التحقق من الاتصال وقراءة الشاشات (PROMPT 22)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      قبل استخراج أي توكنز أو تعديل ملفات، نختبر خادم Stitch MCP ببرومبت فحص مخصص ومقيد الصلاحيات. الهدف هو قراءة الشاشات التي حدّدتها في مشروع مصرح به. إذا لم تحددها، يتوقف الوكيل ليسألك عنها بدل استعراض جميع المشاريع. اطلب أدوات القراءة فقط ولا توافق على أي إجراء كتابة أو كشف أسرار:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">text</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 22">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Use the connected Stitch MCP server for this check only.
Ask for the exact authorized project ID and approved screen IDs if missing.
Read only those screens in that project. Do not enumerate other projects.
Report which requested screens were actually read and which could not be verified.
Do not create, update or delete anything.
If access is unavailable, report the missing connection or permissions.
Never output or expose API keys.</code></pre>
    </div>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>ضابط الأمان في البرومبت</th>
            <th>الشرط الإلزامي</th>
            <th>الهدف الهندسي</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>قراءة فقط (Read-only)</strong></td>
            <td><code>Do not create, update or delete anything</code></td>
            <td>يحدد المطلوب من الوكيل؛ طبّق الحد نفسه في صلاحيات المضيف حيث أمكن</td>
          </tr>
          <tr>
            <td><strong>حظر تسريب المفاتيح</strong></td>
            <td><code>Never output or expose API keys</code></td>
            <td>لا تطلب المفتاح في المحادثة ولا تضفه إلى وثائق المراجعة</td>
          </tr>
          <tr>
            <td><strong>الإبلاغ الصريح عن الأخطاء</strong></td>
            <td><code>If access is unavailable, report missing connection</code></td>
            <td>تجنب السقوط الصامت وتفعيل المسار البديل اليدوي فوراً عند تعذر الاتصال</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 4. Complete Manual Fallback Path -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. المسار البديل اليدوي الكامل: عندما يتعذر الاتصال بـ Stitch MCP</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      من أهم مبادئ مسارنا التعليمي: <strong>لا شيء يوقف تقدم الطالب</strong>. إذا تعذر ربط خادم Stitch MCP بسبب قيود في الشبكة، أو عدم توفر مفتاح API، أو انتهاء الحصص، أو استخدام بيئة عمل لا تدعم بروتوكول MCP، فإن الطالب يمتلك مساراً بديلاً يدوياً (Manual Fallback Path) موثقاً وواضحاً بالكامل:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الخطوة اليدوية</th>
            <th>الإجراء في واجهة Google Stitch</th>
            <th>الملف والموضع في مشروع الطالب</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. تصدير لقطات الشاشات</strong></td>
            <td>استخدم تصديراً معتمداً لديك، أو احصل عليه من الشاشة المصرح لك بفتحها إذا كان التصدير متاحاً</td>
            <td>احفظها في <code>docs/assets/screens/screen-XX.png</code></td>
          </tr>
          <tr>
            <td><strong>2. استخراج أكواد الألوان</strong></td>
            <td>دوّن قيم Hex المتاحة من مصدر التصميم؛ لونٌ التقطته من صورة ليس إثباتاً لقيمة التوكن الأصلي</td>
            <td>دوّنها في جدول المراجع بملف <code>docs/STITCH_SCREEN_REFERENCES.md</code></td>
          </tr>
          <tr>
            <td><strong>3. استخراج أحجام الخطوط والمسافات</strong></td>
            <td>سجّل أحجام النصوص الرئيسية (Heading, Body) والمسافات البينية (Padding/Gap)</td>
            <td>دوّنها كقيم مرجعية تمهيداً لنقلها إلى <code>DESIGN.md</code></td>
          </tr>
          <tr>
            <td><strong>4. تسجيل روابط ومعرفات الشاشات</strong></td>
            <td>انسخ رابط مشاركة الشاشة (Share Link) أو معرّف الشاشة من شريط العنوان في Stitch</td>
            <td>وثقها مع حالة الاعتماد في <code>docs/STITCH_SCREEN_REFERENCES.md</code></td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="callout tip my-4">
      <div class="callout-header">
        <span class="callout-icon">💡</span>
        <span>النتيجة التعليمية واحدة في المسارين</span>
      </div>
      <p class="leading-7">
        سواء تم استرجاع مراجع التصميم آلياً عبر خادم Stitch MCP أو يدوياً عبر التصدير وفحص الواجهة، فإن شكل التسليم واحد، لكن البيانات المتاحة قد تختلف: ملف <code>docs/STITCH_SCREEN_REFERENCES.md</code> يسجل ما أمكن التحقق منه ومصدره. إذا لم يتوفر التصدير أو تعذر فحص قيمة، سجّل السبب ووسم <code>UNKNOWN</code> بدل التخمين.
      </p>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="stitch-handoff-local-lab">
    <h4 id="stitch-handoff-local-lab" class="text-lg font-black">مختبر محلي: هل الملف المسترجع هو مرجع التصميم المعتمد؟</h4>
    <p class="mt-2 leading-7">في الموضوع 27 فحصنا نتيجة أداة القراءة. الآن افترض وجود مرجع تعليمي ثابت لشاشة الكتالوج <bdi dir="ltr">SCR-02</bdi> من BorrowHub، إصدار تدريبي r2، طالب، RTL، عرض 390px. كلٌّ من MCP والتصدير اليدوي قد يعطي ملفًا اسمه catalog-export.txt، لكن الاسم لا يثبت أن محتواه مطابق للنسخة المعتمدة.</p>
    <p class="mt-2 leading-7">نقارن بصمة SHA-256 للبايتات الفعلية مع بصمة ملف مرجعي معروف ومصرّح بمراجعته. إذا لم يوجد مرجع معتمد أو لم تُقرأ النسخة، لا يوجد أساس للمطابقة. البصمة تثبت تطابق البايتات مع المرجع المحدد في هذا الفحص، لا هوية صاحب التصميم أو صحة الصلاحيات أو جودة الواجهة.</p>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 my-4">
      <h5 class="font-black mb-2">خطوات التشغيل</h5>
      <p class="leading-7">استخدم Python 3.11+، واحفظ الكود باسم <bdi dir="ltr"><code>stitch_handoff_lab.py</code></bdi> في مجلد تدريب مستقل، ثم شغّل <bdi dir="ltr"><code>python stitch_handoff_lab.py</code></bdi> (أو python3). البيانات نصوص وبايتات تدريبية في الذاكرة، لا رد MCP حقيقي ولا صور مصممة في Stitch. معرفات المشروع والإصدار والموافقة واسم نوع المصدر وهمية؛ ليست حقول API أو آلية صلاحيات للخادم. لا تحتاج مفتاحًا أو اتصالًا أو قراءة ملفات مشروعك. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    </div>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python · stitch_handoff_lab.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ مختبر مطابقة مرجع Stitch">نسخ</button>
      </div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from dataclasses import replace, dataclass
from hashlib import sha256

# Fictional exported design metadata, not a Stitch API response.
APPROVED_BYTES = b"screen=SCR-02\\nprimary=#1D4ED8\\ngap=16px\\n"
OLD_BYTES = b"screen=SCR-02\\nprimary=#1D4ED8\\ngap=12px\\n"

def digest(data):
    return sha256(data).hexdigest()

APPROVED = {
    "project": "training-borrowhub",
    "screen": "SCR-02",
    "revision": "training-r2",
    "context": ("student", "catalog", "rtl", 390),
    "digest": digest(APPROVED_BYTES),
    "gap": "16px"
}

@dataclass(frozen=True)
class Handoff:
    method: str = "mock-mcp"
    scope_confirmed: bool = True
    project: str = "training-borrowhub"
    screen: str = "SCR-02"
    revision: str | None = "training-r2"
    context: tuple = ("student", "catalog", "rtl", 390)
    asset_name: str = "catalog-export.txt"
    asset: bytes | None = APPROVED_BYTES
    gap: str | None = "16px"
    gap_source: str = "token-export"

def review(record):
    if not record.scope_confirmed:
        return "scope-unconfirmed"
    if (record.project, record.screen) != (APPROVED["project"], APPROVED["screen"]):
        return "wrong-identity"
    if record.revision is None:
        return "revision-unknown"
    if record.revision != APPROVED["revision"]:
        return "stale-or-different-revision"
    if record.context != APPROVED["context"]:
        return "wrong-context"
    if record.asset is None:
        return "asset-not-observed"
    if digest(record.asset) != APPROVED["digest"]:
        return "asset-bytes-mismatch"
    if record.gap is None or record.gap_source != "token-export":
        return "token-unknown"
    if record.gap != APPROVED["gap"]:
        return "token-conflict"
    return "matches-training-reference"

baseline = Handoff()
cases = [
    ("mcp-record", baseline, "matches-training-reference"),
    ("manual-record", replace(baseline, method="manual"), "matches-training-reference"),
    ("unconfirmed-scope", replace(baseline, scope_confirmed=False), "scope-unconfirmed"),
    ("other-project", replace(baseline, project="other-training-project"), "wrong-identity"),
    ("other-screen", replace(baseline, screen="SCR-03"), "wrong-identity"),
    ("missing-revision", replace(baseline, revision=None), "revision-unknown"),
    ("old-revision", replace(baseline, revision="training-r1"), "stale-or-different-revision"),
    ("wrong-width", replace(baseline, context=("student", "catalog", "rtl", 320)), "wrong-context"),
    ("missing-file", replace(baseline, asset=None), "asset-not-observed"),
    ("same-name-old-file", replace(baseline, asset=OLD_BYTES), "asset-bytes-mismatch"),
    ("screenshot-estimate", replace(baseline, gap_source="screenshot-estimate"), "token-unknown"),
    ("missing-token", replace(baseline, gap=None), "token-unknown"),
    ("value-conflict", replace(baseline, gap="12px"), "token-conflict"),
]
for name, record, expected in cases:
    result = review(record)
    assert result == expected, (name, result, expected)
    print(name, result, "provider-run=not-run")</code></pre>
    </div>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 my-4">
      <h5 class="font-black mb-2">كيف تقرأ 13 نتيجة؟</h5>
      <ul class="list-disc ps-5 space-y-2 leading-7">
        <li>سجلا MCP واليدوي الاصطناعيان يطابقان المرجع. هذا ليس دليلًا على اتصال MCP؛ كلاهما provider-run=not-run.</li>
        <li>نطاق غير مؤكد أو مشروع/شاشة مختلفان يوقف المراجعة. النسخة المجهولة ليست نفس النسخة القديمة، وتطابق معرّف الشاشة لا يثبت تطابق العرض.</li>
        <li>الملف غير المقروء ليس الملف المخالف. same-name-old-file له الاسم نفسه لكن SHA-256 مختلف؛ لا تستبدل المرجع تلقائيًا.</li>
        <li>تقدير 16px من لقطة لا يثبت قيمة التوكن 16px من المصدر، ولو وجدت البصمة. قيمة مفقودة أو تقدير مرئي يبقي التوكن UNKNOWN؛ قيمة مصدرية مختلفة تحتاج مراجعة، وليس اختيار الأقرب.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب تعطيل فحص البصمة في نسخة التدريب، أو تخطي تمييز مصدر التوكن. يجب أن تفشل الحالات المعدة لذلك. أعد الكود الأصلي بعد المقارنة.</p>
    </div>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/STITCH_SCREEN_REFERENCES.md</code></bdi> سجّل معرّف الشاشة المحلي ومعرّف Stitch الفعلي إن كان متاحًا، الإصدار/مرجع اللقطة المعتمدة، السياق، مصدر الملف وبصمته بعد قراءته، وقيمة التوكن ومصدرها أو UNKNOWN. في <bdi dir="ltr"><code>docs/mcp/stitch-connection.md</code></bdi> اكتب حالة الاتصال الفعلية وحدود الطلب؛ لا تستبدل Not Run بسجل المحاكاة أو نجاح التصدير اليدوي. لا تحفظ أسرارًا أو رابطًا يتجاوز النطاق المصرّح.</p>
    <!-- reader-example-return:stitch-handoff-local-lab -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="stitch-screenshot-scale-proof">
    <h4 id="stitch-screenshot-scale-proof" class="text-lg font-black">مختبر لقطة التصميم: عرض الصورة مش دائمًا عرض الواجهة</h4>
    <p class="mt-2 leading-7">لما تستلم PNG مرجعية من التصميم، عدد البكسلات في الصورة لا يكفي لمعرفة عرض CSS أو المسافة المعتمدة في <bdi dir="ltr">DESIGN.md</bdi>. قد تكون لقطة لعرض 390 CSS px بدقة جهاز 2×، أو لعرض 780 CSS px بدقة 1×؛ الصورتان ممكن تكونا 780 بكسل عرضًا مع تخطيط مختلف. نسبة كثافة الجهاز (<bdi dir="ltr">devicePixelRatio</bdi>) ليست وحدها دليلًا على طريقة تصدير أو تحجيم أو قصّ صورة خارجية.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-3">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">390 @ 1×</bdi></strong><p class="text-sm">لقطة الجهاز 390px؛ عمود واحد.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">390 @ 2×</bdi></strong><p class="text-sm">لقطة الجهاز 780px؛ عمود واحد.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">780 @ 1×</bdi></strong><p class="text-sm">لقطة الجهاز 780px؛ عمودان.</p></div>
    </div>
    <p class="leading-7">هاي عينة HTML مستقلة ببطاقتين RTL، ومسافة طرفية 16px ونقطة انتقال 600px. الأرقام تعليمية وليست توكنات BorrowHub. في الحالات الثلاث، نفس ملف CSS. انسخ إلى <bdi dir="ltr"><code>stitch_screenshot_scale_lab.html</code></bdi> وافتحه محليًا دون JavaScript. في أداة محاكاة الشاشة إن كانت تدعمها، اضبط العرض 390 وكثافة الجهاز 1 ثم 2، ثم العرض 780 وكثافة 1. التقط لقطة للعرض الكامل دون قص أو تحجيم وبمقياس الجهاز. إذا أداة الالتقاط لا تتيح هذه الإعدادات، سجّلها غير معروفة بدل تخمينها.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + CSS · stitch_screenshot_scale_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مقياس لقطة التصميم">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;تجربة مقياس لقطة الشاشة&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { margin: 0; background: #dbeafe; color: #172554;
    font: 16px/1.5 system-ui, sans-serif; }
  main {
    display: grid;
    grid-template-columns: 1fr;
    padding: 16px;
    gap: 16px;
  }
  article { min-width: 0; min-height: 100px; background: #ffffff;
    padding: 16px; }
  h2, p { margin: 0; }
  @media (min-width: 600px) {
    main { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
&lt;/style&gt;
&lt;main aria-label="بطاقتان تدريبيتان"&gt;
  &lt;article&gt;&lt;h2&gt;الكتالوج&lt;/h2&gt;&lt;p&gt;محتوى تدريبي ثابت.&lt;/p&gt;&lt;/article&gt;
  &lt;article&gt;&lt;h2&gt;التفاصيل&lt;/h2&gt;&lt;p&gt;محتوى تدريبي ثابت.&lt;/p&gt;&lt;/article&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن عرض اللقطة والتخطيط والمسافة</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>عند 390 CSS px يبقى التخطيط عمودًا واحدًا في الحالتين؛ العرض بالبكسلات في لقطة الجهاز يتضاعف عند 2×، وتظهر مسافة CSS الـ 16px كـ 32 بكسل في اللقطة غير المحجّمة.</li>
        <li>عند 780 CSS px تصبح البطاقتان في عمودين لأن العرض تجاوز 600px. لقطة الجهاز 780px أيضًا لكن المسافة الطرفية 16 بكسل عند 1×.</li>
        <li>لقطة بمقياس CSS بدل مقياس الجهاز قد تبقى بعرض 390 حتى عند 2×. لا تُحوّل قياس الصورة إلى توكن قبل معرفة سياق الالتقاط وطريقة التصدير. افحص قيمة <bdi dir="ltr"><code>padding</code></bdi> المحسوبة من المصدر إذا توفر.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب تغيير المسافة الطرفية في <bdi dir="ltr"><code>main</code></bdi> إلى 32px، ثم تغيير نقطة الانتقال إلى 900px. الفرق الأول يغيّر المسافة المحسوبة، والثاني يغيّر عدد الأعمدة عند 780، حتى لو ظل عرض ملف الصورة نفسه. أعد القيم الأصلية قبل المقارنة.</p>
    </details>
    <p class="mt-3 leading-7">سجّل في <bdi dir="ltr"><code>docs/STITCH_SCREEN_REFERENCES.md</code></bdi> معرّف الشاشة ونسخة المرجع وعرض CSS، وأبعاد الصورة الفعلية وكثافة الجهاز ومقياس الالتقاط إن كانت معروفة، ومرجع قيمة المسافة. إذا معك صورة فقط، اكتب UNKNOWN للحقول غير المثبتة. هذه تجربة متصفح محلية، لا تصديرًا من Stitch أو اعتمادًا لتصميم أو اختبارًا لكل الأجهزة.</p>
    <p class="mt-2"><a href="#stitch-capture-record-template" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">افتح قالب سجل اللقطة لمشروعك</a></p>
    <p class="mt-2"><a href="#stitch-handoff-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع مطابقة مرجع التصميم المعتمد</a></p>
    <!-- reader-example-return:stitch-screenshot-scale-proof -->
  </section>

  <!-- 5. Architecture SVG Diagram -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. المخطط المعماري لسير عمل Stitch MCP وعزل الأسرار</h3>
    <p class="leading-8 text-[var(--text-muted)] mb-4">
      يوضح المخطط التالي تدفق الطلب من وكيل البرمجة عبر العميل المحلي إلى خادم Stitch البعيد، إلى جانب المسار البديل اليدوي المستقل:
    </p>

    <p id="stitch-mcp-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">على الشاشة الضيقة استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصّي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط الربط بالحجم الكامل" aria-describedby="stitch-mcp-diagram-scroll-help">
      <svg viewBox="0 0 800 370" width="800" height="370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="مخطط معمارية ربط Stitch MCP وإدارة الأسرار والبديل اليدوي">
        <desc>مخطط يوضح تدفق قراءة مراجع التصميم من خادم Stitch MCP البعيد أو من تصدير معتمد</desc>
        <defs>
          <linearGradient id="mcpGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#0284c7" />
            <stop offset="100%" stop-color="#0369a1" />
          </linearGradient>
          <linearGradient id="cloudGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#059669" />
            <stop offset="100%" stop-color="#047857" />
          </linearGradient>
          <linearGradient id="fallbackGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#d97706" />
            <stop offset="100%" stop-color="#b45309" />
          </linearGradient>
        </defs>

        <!-- Background Container -->
        <rect x="10" y="10" width="780" height="350" rx="16" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />

        <!-- Security Boundary (Local Machine) -->
        <rect x="30" y="30" width="460" height="200" rx="12" fill="var(--bg-card-subtle)" stroke="#0284c7" stroke-width="1.5" stroke-dasharray="6,4" />
        <text x="260" y="55" text-anchor="middle" fill="#0284c7" font-size="12" font-weight="bold" font-family="sans-serif">الجهاز المحلي: المضيف وإعداداته</text>

        <!-- Coding Agent Box -->
        <rect x="50" y="80" width="160" height="120" rx="8" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="1.5" />
        <text x="130" y="115" fill="var(--text-main)" font-size="14" font-weight="bold" text-anchor="middle" font-family="sans-serif">وكيل البرمجة</text>
        <text x="130" y="135" fill="var(--text-muted)" font-size="11" text-anchor="middle" font-family="sans-serif">(Coding Agent)</text>
        <rect x="65" y="150" width="130" height="30" rx="4" fill="var(--bg-card-subtle)" stroke="var(--border-color)" />
        <text x="130" y="170" fill="var(--text-main)" font-size="10" text-anchor="middle" font-family="sans-serif">PROMPT 22 (Read-only)</text>

        <!-- Local MCP Client Box -->
        <rect x="290" y="80" width="180" height="120" rx="8" fill="url(#mcpGrad)" stroke="#0284c7" stroke-width="1.5" />
        <text x="380" y="115" fill="#ffffff" font-size="14" font-weight="bold" text-anchor="middle" font-family="sans-serif">عميل MCP في المضيف</text>
        <text x="380" y="135" fill="#e0f2fe" font-size="11" text-anchor="middle" font-family="sans-serif">Host configuration</text>
        <rect x="305" y="150" width="150" height="32" rx="4" fill="#0c4a6e" />
        <text x="380" y="170" fill="#38bdf8" font-size="10" text-anchor="middle" font-family="monospace">🔒 &lt;YOUR_API_KEY&gt;</text>

        <!-- Google Stitch Cloud API Box -->
        <rect x="570" y="80" width="190" height="120" rx="8" fill="url(#cloudGrad)" stroke="#059669" stroke-width="1.5" />
        <text x="665" y="115" fill="#ffffff" font-size="14" font-weight="bold" text-anchor="middle" font-family="sans-serif">Stitch MCP (Remote)</text>
        <text x="665" y="135" fill="#d1fae5" font-size="11" text-anchor="middle" font-family="sans-serif">المشروع والشاشات المعتمدة</text>
        <text x="665" y="165" fill="#a7f3d0" font-size="10" text-anchor="middle" font-family="sans-serif">Design Metadata &amp; Screen IDs</text>

        <!-- Connections (Automated Path) -->
        <line x1="210" y1="140" x2="290" y2="140" stroke="#0284c7" stroke-width="2" />
        <text x="250" y="130" fill="var(--text-muted)" font-size="9" text-anchor="middle">طلب آمن</text>

        <line x1="470" y1="140" x2="570" y2="140" stroke="#059669" stroke-width="2" />
        <text x="520" y="130" fill="var(--text-muted)" font-size="9" text-anchor="middle">استرجاع Metadata</text>

        <!-- Output Deliverable File Box -->
        <rect x="230" y="260" width="340" height="75" rx="8" fill="var(--bg-surface)" stroke="#059669" stroke-width="2" />
        <text x="400" y="290" fill="#059669" font-size="14" font-weight="bold" text-anchor="middle" font-family="monospace">docs/STITCH_SCREEN_REFERENCES.md</text>
        <text x="400" y="315" fill="var(--text-muted)" font-size="11" text-anchor="middle" font-family="sans-serif">المخرج المعتمد: جرد المراجع المتاحة والمجهول منها</text>

        <!-- Downward line to deliverable -->
        <line x1="380" y1="200" x2="380" y2="260" stroke="#0284c7" stroke-width="2" stroke-dasharray="4,4" />

        <!-- Manual Fallback Box & Path -->
        <rect x="50" y="260" width="160" height="75" rx="8" fill="url(#fallbackGrad)" stroke="#d97706" stroke-width="1.5" />
        <text x="130" y="285" fill="#ffffff" font-size="12" font-weight="bold" text-anchor="middle" font-family="sans-serif">البديل اليدوي</text>
        <text x="130" y="305" fill="#fef3c7" font-size="10" text-anchor="middle" font-family="sans-serif">تصدير يدوي للشاشات</text>
        <text x="130" y="322" fill="#fef3c7" font-size="9" text-anchor="middle" font-family="sans-serif">في حال تعذر خادم MCP</text>

        <!-- Line from Fallback to Deliverable -->
        <line x1="210" y1="298" x2="230" y2="298" stroke="#d97706" stroke-width="2" />
      </svg>
    </div>
    <section aria-label="شرح مسار ربط Stitch MCP" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>وكيل البرمجة يطلب قراءة مراجع الشاشات المحددة عبر عميل MCP في المضيف المحلي؛ إعداد المفتاح يبقى في بيئته ولا يُطبع.</li><li>العميل يتصل بخادم Stitch البعيد ضمن النطاق المعتمد فقط. إذا تعذّر الاتصال، استخدم تصدير الشاشات المصرّح به بدل ادعاء النجاح.</li><li>اجمع المراجع المتاحة والمجهول منها في <bdi dir="ltr"><code>docs/STITCH_SCREEN_REFERENCES.md</code></bdi> قبل المراجعة؛ الرسم مسار توضيحي وليس دليل اتصال فعلي.</li></ol></section>
  </div>

  <!-- 6. Tool Reference & Availability Table -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">6. مراجع الأدوات الرسمية وحالة التوفر الفعلية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نلتزم بالشفافية المطلقة في توثيق حالة كل أداة ومسار بديل، دون اختراع روابط أو ادعاء توفر خدمات غير مؤكدة:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الأداة / المرجع</th>
            <th>الوظيفة والربط</th>
            <th>الرابط الرسمي المعتمد</th>
            <th>حالة التوفر الفعلي والتوجيه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Google Stitch</strong></td>
            <td>بيئة تصميم الواجهات والشاشات المعتمدة</td>
            <td><a href="https://stitch.withgoogle.com/" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">stitch.withgoogle.com</a></td>
            <td><span class="badge-available">متاح رسميًا من Google</span> (بحساب Google شخصي أو مؤسسي)</td>
          </tr>
          <tr>
            <td><strong>Google Codelab: Design to Code</strong></td>
            <td>دليل Google الإرشادي لربط Antigravity وStitch MCP</td>
            <td><a href="https://codelabs.developers.google.com/design-to-code-with-antigravity-stitch?hl=ar" target="_blank" rel="noreferrer" class="text-emerald-600 dark:text-emerald-400 font-bold underline">codelabs.developers.google.com</a></td>
            <td><span class="badge-available">توثيق مرجعي متاح</span> (دليل رسمي بالعربية لشرح خطوات التكامل)</td>
          </tr>
          <tr>
            <td><strong>خادم Stitch MCP Server</strong></td>
            <td>بروتوكول سياق النموذج لقراءة الشاشات برمجياً</td>
            <td><span class="text-[var(--text-muted)]">خادم HTTPS بعيد؛ صيغة الإعداد حسب المضيف</span></td>
            <td><span class="badge-available">خيار مدعوم</span> (يعتمد على دعم بيئة الطالب للملحق؛ وإلا يُعتمد البديل اليدوي)</td>
          </tr>
          <tr>
            <td><strong>المسار البديل اليدوي</strong></td>
            <td>تصدير الصور وقيم الألوان والخطوط يدوياً</td>
            <td><span class="text-[var(--text-muted)]">مسار محلي كامل</span></td>
            <td><span class="badge-conditional">مسار بديل عند وجود مرجع معتمد</span> (لا يحتاج مفتاح MCP؛ قد يحتاج فتح واجهة Stitch للحصول على تصدير)</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 7. Deliverable Output Template -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">7. المخرج العملي: ملف وثيقة مراجع الشاشات (STITCH_SCREEN_REFERENCES.md)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      الهدف العملي من هذا الموضوع هو إنتاج ملف <code>docs/STITCH_SCREEN_REFERENCES.md</code> في مستودع مشروعك، ليصبح الجسر الحقيقي الذي يربط التصميم بكود الواجهة:
    </p>

    <section class="my-4 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="stitch-capture-record-template">
      <h4 id="stitch-capture-record-template" class="scroll-mt-28 text-lg font-black">قالب سجل اللقطة ضمن وثيقة مراجع الشاشات</h4>
      <p class="mt-2 leading-7">انسخ الوثيقة التالية كما هي لمشروعك. أضف سجلًا اختياريًا لكل لقطة مأذون بمراجعتها؛ الحقول فيه تبدأ UNKNOWN وحالة الفحص Not Run. املأ كل حقل من مصدره الفعلي بدل استنتاج قيم مجهولة. لو المعلومة الوحيدة عرض صورة 780 بكسل، سجّل عرض الصورة فقط؛ ارتفاعها وعرض CSS وكثافة الجهاز وطريقة الالتقاط والتوكن المعتمد تبقى UNKNOWN حتى تجد دليلًا. لا تنقل أرقام مختبر المتصفح إلى سجل مشروعك.</p>
      <p class="mt-2"><a href="#stitch-screenshot-scale-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لمختبر عرض اللقطة</a></p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">markdown</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ النموذج';},2000);})" aria-label="نسخ نموذج STITCH_SCREEN_REFERENCES.md">نسخ النموذج</button>
      </div>
      <pre class="code-content"><code># Stitch Screen References &amp; Design Assets

## Project Overview
- **Project Name:** BorrowHub Equipment Share (أو مشروع الطالب الخاص)
- **Stitch Project ID:** [ضع المعرّف الحقيقي من حسابك؛ غير متاح في هذا المثال]
- **Connection Mode:** [MCP أو تصدير يدوي حسب ما اختبرته فعليًا]
- **Last Verification Date:** Not Run — اكتب تاريخ فحصك الفعلي
- **Scope Reviewed:** Not Run — سجل المشروع والشاشات والإجراءات التي راجعتها فعلياً، لا صلاحيات الخادم كاملة

## Screen Inventory — BorrowHub local teaching IDs, not remote IDs
| Local ID | Screen Name (AR) | Role / Route | Stitch ID / Asset Path | Approved Revision / Context / SHA-256 | Status |
|----------|------------------|--------------|------------------------|--------------------------------------|--------|
| SCR-01 | الرئيسية | public / ${screenRoute['SCR-01']} | UNKNOWN | UNKNOWN | Not Run |
| SCR-02 | تصفح المعدات | guest/student/staff / ${screenRoute['SCR-02']} | UNKNOWN | UNKNOWN | Not Run |
| SCR-03 | تفاصيل المعدة ونموذج الطلب | approved student / ${screenRoute['SCR-03']} | UNKNOWN | UNKNOWN | Not Run |
| SCR-04 | طلباتي وإعاراتي | student / ${screenRoute['SCR-04']} | UNKNOWN | UNKNOWN | Not Run |
| SCR-05 | مراجعة الطلب والتسليم | staff / ${screenRoute['SCR-05']} | UNKNOWN | UNKNOWN | Not Run |
| SCR-06 | فحص الإرجاع والتلف | staff / ${screenRoute['SCR-06']} | UNKNOWN | UNKNOWN | Not Run |
- Record role, state, direction and viewport; omit unapproved sources.

## Optional Screenshot Capture Record — one actual capture per record
- Local screen ID: UNKNOWN
- Approved revision / reference: UNKNOWN
- Visible role / state / direction: UNKNOWN
- Image path / source: UNKNOWN
- CSS viewport (width x height, CSS px) / evidence: UNKNOWN
- Image dimensions (width x height, image px): UNKNOWN
- Device pixel ratio (DPR) / evidence: UNKNOWN
- Capture scale / method / evidence: UNKNOWN
- Cropping / resizing: UNKNOWN
- Observed spacing (value, unit, source): UNKNOWN
- Approved spacing token / approval source: UNKNOWN
- Unresolved fields / reason: UNKNOWN
- Review status: Not Run
- Duplicate this blank record for each actual capture. Record separately from Stitch connection status.

## Illustrative Palette — Replace From Your Approved Design
- **Primary Brand:** #059669 (Emerald 600)
- **Surface Background:** #f8fafc (Slate 50)
- **Text Main:** #0f172a (Slate 900)
- **Status Warning:** #d97706 (Amber 600)

## Security &amp; Keys Declaration
- Never store API keys or authorization tokens here. Repository exclusion/track-history verification: Not Run.
- Stitch MCP connection: Not Run in this example; record the observed result separately.</code></pre>
    </div>
    </section>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 29: DESIGN.MD SPECIFICATION (وثيقة التصميم DESIGN.md)
 * Sequence Position: 29
 * ========================================================================= */
export const topic29DesignMdHtml = `
<section id="topic-29-design-md" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 29 · أنظمة وقواعد التصميم</span>
    <span class="step-pill">صياغة وثيقة DESIGN.md المقترحة واستخراج التوكنز</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">وثيقة التصميم DESIGN.md واستخراج القيم المعتمدة</h2>
      <div class="step-subtitle">توثيق رموز وهوية التصميم الحقيقية من مراجع الشاشات دون اختراع هوية جديدة أو استبدال المتطلبات</div>
    </div>
  </div>

  <!-- 1. The Core Principle: Real Confirmed Values Only -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. المبدأ الهندسي الصارم: توثيق القيم المعتمدة فعلياً لا هوية متخيلة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تُعد وثيقة <strong>DESIGN.md</strong> «العقد البصري الإلزامي» الحاكم لتنفيذ كود الفرونت إند في المواضيع اللاحقة (Next.js وTailwind CSS وReact). القاعدة الجوهرية التي لا تقبل المساومة في هذا المسار هي: <strong>تعكس وثيقة التصميم القيم البصرية المعتمدة فعلياً من نموذج الطالب وشاشات Stitch، ولا تخترع هوية بصرية جديدة من العدم أو تستبدل متطلبات PRD المعتمدة</strong>.
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      إن محاولة كتابة قيم ألوان عشوائية أو اقتراح خطوط بديلة في هذه المحطة يُعد هدماً لكافة جهود التحليل والتصميم التي بذلها الطالب في المواضيع السابقة (الموضوع 21 الشاشة المرجعية، والموضوع 22 نظام التصميم، والموضوع 23 النموذج التفاعلي). وثيقة <code>DESIGN.md</code> وظيفتها <em>استخراج وتثبيت وتأطير</em> تلك القرارات الواقعية في صياغة هندسية قياسية يسهل على وكيل البرمجة والمطور الالتزام بها حرفياً أثناء البرمجة.
    </p>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">🎯</span>
        <span>ما هي وثيقة DESIGN.md؟</span>
      </div>
      <p class="leading-7">
      يستخدم تمرين الدورة بنية من قسمين: <strong>توكنز YAML Frontmatter</strong> لتسجيل القيم المنظمة، و<strong>شرح Markdown</strong> لمصادر القرار والتسلسل الهرمي والحالات وRTL. هذه صيغة تسليم تعليمية مقترحة، وليست ادعاءً بأن كل ملف <code>DESIGN.md</code> أو كل أداة يتطلب YAML أو يتعامل معه تلقائياً؛ تحقق من صيغة الأداة المستهدفة قبل ربطه بالكود. <a class="font-semibold underline" href="https://github.com/google-labs-code/design.md/blob/main/docs/spec.md#schema">مسوّدة Google Labs</a> توثّق مثلاً <code>rounded</code> لحواف المكوّنات، بينما نموذج الدورة يسمّي المجموعة <code>radii</code>. التشابه في المعنى لا يعني أن المحلّل يقبل الاسمَين.
      </p>
    </div>
  </div>

  <!-- 2. Suggested DESIGN.md exercise structure -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. بنية تمرين DESIGN.md (توكنز YAML + شرح Markdown)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في هذا التمرين، افصل القيم المقروءة آلياً عن شرح القرار. يمكن أن تختلف صيغة الملف بين الأدوات والمشاريع؛ تحقق من متطلبات الأداة، ولا تصف هذا المثال بأنه معيار عام:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>القسم في الوثيقة</th>
            <th>الصيغة التقنية</th>
            <th>المحتويات والقيم الموثقة</th>
            <th>المستفيد في مرحلة الكود</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>1. رموز التصميم (Tokens)</strong></td>
            <td><code>YAML Frontmatter</code> (في أعلى الملف)</td>
            <td>رموز الألوان الدقيقة بصيغة Hex، مقياس الخطوط (Font Sizes)، مقياس المسافات (Spacing)، أنصاف أقطار الحواف (Radii)، والظلال (Elevation)</td>
            <td><code>@theme</code> في CSS لـ Tailwind v4، أو إعداد الإصدار المثبت في مشروع قائم</td>
          </tr>
          <tr>
            <td><strong>2. فلسفة التصميم (Rationale)</strong></td>
            <td><code>Markdown Text</code></td>
            <td>التسلسل الهرمي البصري، بنية الشبكة، التباعد بين الأقسام، واتجاه القراءة الطبيعي RTL</td>
            <td>مطورو الواجهة ووكيل البرمجة عند بناء الـ Layout</td>
          </tr>
          <tr>
            <td><strong>3. مواصفات المكونات (Components)</strong></td>
            <td><code>Markdown Specs</code></td>
            <td>مواصفات الأزرار (Primary, Secondary, Ghost)، والبطاقات، وحقول الإدخال، والنوافذ المنبثقة</td>
            <td>بناء مكونات React في المواضيع 31 و32</td>
          </tr>
          <tr>
            <td><strong>4. حالات الواجهة المناسبة للمهمة (UI States)</strong></td>
            <td><code>State Matrix</code></td>
            <td>وثّق الحالات ذات الصلة مثل الافتراضية أو التحميل أو الفراغ أو الخطأ أو التعطيل؛ حالة رفض الصلاحية لا تضاف إلا إذا عرّفت المتطلبات قاعدة الوصول والسلوك</td>
            <td>منع نسيان شاشات التحميل والحالات الفارغة</td>
          </tr>
          <tr>
            <td><strong>5. إمكانية الوصول وRTL (A11y)</strong></td>
            <td><code>WCAG &amp; BiDi Rules</code></td>
            <td>فحص التباين وفق معيار WCAG المناسب لكل نص أو عنصر غير نصي، مع اتجاه الأيقونات والتركيز بلوحة المفاتيح</td>
            <td>مراجعة UI/UX Pro Max واختبارات الجودة</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 3. Extract DESIGN.md Prompt (PROMPT 23) -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. برومبت استخراج DESIGN.md من Stitch (PROMPT 23)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نستخدم برومبت استخراج وثيقة التصميم (PROMPT 23) المعتمد في المسار لتوجيه وكيل البرمجة أو مهندس نظام التصميم. يقرأ البرومبت مراجع الشاشات المسترجعة عبر Stitch MCP أو المصدّرة يدوياً، ويستخرج القيم الحقيقية المؤكدة فقط، مع حظر اختراع أي قيم وهمية:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">text</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ PROMPT 23">نسخ البرومبت</button>
      </div>
      <pre class="code-content"><code>Act as a Design System Engineer.
Use only the approved project and screen IDs explicitly provided by the user,
or the design exports they provided. If no approved source is available, ask.
Do not enumerate other projects or modify anything in Stitch.
For each proposed token, record the screen and source. A sampled pixel is only
a visual observation; do not promote it to a confirmed token. Mark its source
value UNKNOWN unless you have approved design data that confirms it.
A static export cannot verify keyboard, hover, or responsive behavior; record
what you did not test. Do not invent values or claim checks that did not run.
Create DESIGN.md in the target tool's documented format. The course YAML is
a teaching example, not guaranteed compatible or automatically imported.
Create docs/STITCH_SCREEN_REFERENCES.md with known identifiers, sources, and gaps.</code></pre>
    </div>

    <div class="callout warning my-4">
      <div class="callout-header">
        <span class="callout-icon">🔍</span>
        <span>تحليل تعليمات البرومبت الحاسمة</span>
      </div>
      <ul class="list-disc list-inside space-y-1 text-sm sm:text-base leading-7 pr-2">
        <li><strong>الدور المحدد:</strong> يتصرف الوكيل كمهندس نظام تصميم (Design System Engineer) منضبط، لا كمسوق أو مصمم يبتكر هوية جديدة.</li>
        <li><strong>المرونة ومراعاة البديل:</strong> يعمل البرومبت سواء كان خادم MCP متصلاً أو تم تقديم المراجع المصدرة يدوياً.</li>
        <li><strong>أمر صريح بمنع التخمين:</strong> <code>Do not invent values</code> — إذا كان هناك قرار بصري غير واضح، يطلبه الوكيل أو يوثق قيمته المجهولة بدل اختلاقها.</li>
        <li><strong>نطاق محدد:</strong> لا تفتح إلا مراجع الشاشات المحددة، ولا تعدّل أي شيء في Stitch.</li>
      </ul>
    </div>
  </div>

  <section aria-labelledby="design-md-evidence-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="design-md-evidence-title" class="text-lg font-black">معك لقطة للزر، شو بتقدر تثبت منها؟</h4>
    <p class="mt-2 leading-7">بمثال BorrowHub التعليمي، وصلتك لقطة لشاشة «تصفّح المعدات». قطّارة الألوان قرأت <bdi dir="ltr">#047857</bdi> من نقطة على زر «اطلب إعارة». ما عندك ملف التصميم ولا واجهة شغّالة.</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">راجع شو بتكتب في جدول الدليل</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
        <li><strong>ملاحظة من اللقطة:</strong> هاد لون نقطة في الصورة. ممكن يكون ناتج عن طبقة شفافة أو ضغط الصورة، مش قيمة التوكن الأصلية.</li>
        <li><strong>قيمة التوكن:</strong> <code>UNKNOWN</code> لحد ما تقرأ القيمة من مصدر التصميم المعتمد وتربطها بالشاشة.</li>
        <li><strong>التنقّل بزر <bdi dir="ltr">Tab</bdi>:</strong> لم يُختبر. الصورة الثابتة ما بتبين ترتيب التركيز أو حركة المؤشر.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">بملف <code dir="ltr">docs/DESIGN_TOKENS.md</code>، سجّل المصدر وحالة الدليل مع كل قيمة؛ لا تضف ملاحظة من لقطة إلى التوكنز المعتمدة.</p>
  </section>

  <!-- 4. Workflow SVG Diagram -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. المخطط الهندسي لدورة استخراج وثيقة DESIGN.md ومطابقتها</h3>
    <p class="leading-8 text-[var(--text-muted)] mb-4">
      يوضح المخطط التالي كيفية تحويل مراجع الشاشات إلى وثيقة DESIGN.md المقترحة في هذا التمرين ومراجعتها قبل الانتقال لكود الفرونت:
    </p>

    <p id="design-md-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">على الشاشة الضيقة استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصّي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-6" data-authored-diagram-scroll dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط وثيقة التصميم بالحجم الكامل" aria-describedby="design-md-diagram-scroll-help">
      <svg viewBox="0 0 800 370" width="800" height="370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="مخطط استخراج وثيقة DESIGN.md والمراجعة التعليمية للمطابقة">
        <desc>مخطط يوضح تدفق استخراج التوكنز والشرح المنطقي إلى وثيقة DESIGN.md والتحقق البشري من مطابقة النموذج البصري</desc>
        <defs>
          <linearGradient id="tokenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#4f46e5" />
            <stop offset="100%" stop-color="#4338ca" />
          </linearGradient>
          <linearGradient id="docGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#059669" />
            <stop offset="100%" stop-color="#047857" />
          </linearGradient>
        </defs>

        <!-- Container -->
        <rect x="10" y="10" width="780" height="350" rx="16" fill="var(--bg-surface)" stroke="var(--border-color)" stroke-width="2" />

        <!-- Source 1: Approved Screens -->
        <rect x="35" y="40" width="200" height="100" rx="10" fill="var(--bg-card-subtle)" stroke="var(--border-color)" stroke-width="1.5" />
        <text x="135" y="70" fill="var(--text-main)" font-size="13" font-weight="bold" text-anchor="middle" font-family="sans-serif">الشاشات المعتمدة</text>
        <text x="135" y="90" fill="var(--text-muted)" font-size="11" text-anchor="middle" font-family="sans-serif">Google Stitch / Prototype</text>
        <text x="135" y="115" fill="#0284c7" font-size="10" font-weight="bold" text-anchor="middle" font-family="monospace">المواضيع 21 و22 و23</text>

        <!-- Source 2: References Document -->
        <rect x="35" y="170" width="200" height="100" rx="10" fill="var(--bg-card-subtle)" stroke="var(--border-color)" stroke-width="1.5" />
        <text x="135" y="200" fill="var(--text-main)" font-size="13" font-weight="bold" text-anchor="middle" font-family="sans-serif">مراجع الشاشات</text>
        <text x="135" y="220" fill="var(--text-muted)" font-size="11" text-anchor="middle" font-family="sans-serif">Stitch MCP أو البديل اليدوي</text>
        <text x="135" y="245" fill="#059669" font-size="10" font-weight="bold" text-anchor="middle" font-family="monospace">docs/STITCH_SCREEN_REFERENCES.md</text>

        <!-- Center: Extraction Engine PROMPT 23 -->
        <rect x="290" y="95" width="220" height="120" rx="12" fill="url(#tokenGrad)" stroke="#4f46e5" stroke-width="1.5" />
        <text x="400" y="130" fill="#ffffff" font-size="14" font-weight="bold" text-anchor="middle" font-family="sans-serif">استخراج التوكنز والأسس</text>
        <text x="400" y="150" fill="#e0e7ff" font-size="12" text-anchor="middle" font-family="sans-serif">PROMPT 23 (Design System Engineer)</text>
        <rect x="310" y="165" width="180" height="30" rx="6" fill="#312e81" />
        <text x="400" y="185" fill="#a5b4fc" font-size="10" text-anchor="middle" font-family="sans-serif">لا قيم مخترعة · Real Values Only</text>

        <!-- Lines from sources to Center -->
        <line x1="235" y1="90" x2="290" y2="135" stroke="#4f46e5" stroke-width="2" />
        <line x1="235" y1="220" x2="290" y2="175" stroke="#4f46e5" stroke-width="2" />

        <!-- Output: DESIGN.md Document -->
        <rect x="560" y="40" width="205" height="175" rx="10" fill="url(#docGrad)" stroke="#059669" stroke-width="2" />
        <text x="662" y="75" fill="#ffffff" font-size="16" font-weight="bold" text-anchor="middle" font-family="monospace">DESIGN.md</text>
        <rect x="575" y="90" width="175" height="40" rx="6" fill="#064e3b" />
        <text x="662" y="108" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="middle" font-family="monospace">YAML Tokens (Colors, Scale)</text>
        <text x="662" y="122" fill="#a7f3d0" font-size="9" text-anchor="middle" font-family="sans-serif">قيم Hex، مقاسات، حواف، مسافات</text>
        <rect x="575" y="140" width="175" height="60" rx="6" fill="#064e3b" />
        <text x="662" y="158" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="middle" font-family="monospace">Markdown Rationale</text>
        <text x="662" y="174" fill="#a7f3d0" font-size="9" text-anchor="middle" font-family="sans-serif">الهرم البصري وحالات الواجهة</text>
        <text x="662" y="190" fill="#a7f3d0" font-size="9" text-anchor="middle" font-family="sans-serif">دعم RTL وقواعد التباين</text>

        <!-- Line from Center to Output -->
        <line x1="510" y1="155" x2="560" y2="130" stroke="#059669" stroke-width="2" />

        <!-- Bottom: Human Educational Review & Verification -->
        <rect x="150" y="290" width="500" height="55" rx="8" fill="var(--bg-surface)" stroke="#d97706" stroke-width="1.5" stroke-dasharray="4,4" />
        <text x="400" y="315" fill="#d97706" font-size="12" font-weight="bold" text-anchor="middle" font-family="sans-serif">المراجعة التعليمية الصارمة: مطابقة المرجع البصري والوثيقة</text>
        <text x="400" y="333" fill="var(--text-muted)" font-size="10" text-anchor="middle" font-family="sans-serif">التأكد من تطابق كل قيمة Hex وحجم خط مع النموذج قبل الانتقال لكود الفرونت (الموضوع 30 فصاعداً)</text>

        <line x1="662" y1="215" x2="662" y2="290" stroke="#d97706" stroke-width="1.5" stroke-dasharray="3,3" />
      </svg>
    </div>
    <section aria-label="شرح مسار استخراج وثيقة التصميم" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>ابدأ من الشاشات المعتمدة ومراجعها الفعلية، سواء عبر MCP أو تصدير يدوي مأذون.</li><li>استخرج القيم الموثقة مثل الألوان والمقاسات والمسافات إلى <bdi dir="ltr"><code>DESIGN.md</code></bdi> مع سببها وحالات الواجهة. لا تخترع قيمة مفقودة.</li><li>راجع الوثيقة والمصدر البصري والتباين واتجاه RTL قبل الانتقال للكود. الرسم لا يثبت استخراجًا أو مراجعة أو اعتمادًا فعليًا.</li></ol></section>
  </div>

  <!-- 5. Concrete DESIGN.md Template -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">5. نموذج تعليمي لملف DESIGN.md — يحتاج قيم مشروعك ومراجعتها</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      فيما يلي مثال توضيحي لملف <code>DESIGN.md</code>، وليس تصديرًا حقيقيًا أو تصميمًا معتمدًا لمشروعك. استبدل القيم والخطوط من شاشتك المعتمدة وافحص التباين. YAML هنا اختيار تعليمي لا شرط لكل صيغة DESIGN.md؛ راجع المعيار الرسمي قبل وصف نتيجة lint بأنها ناجحة.
    </p>

    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">yaml</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ وثيقة DESIGN.md';},2000);})" aria-label="نسخ نموذج DESIGN.md">نسخ وثيقة DESIGN.md</button>
      </div>
      <pre class="code-content"><code>---
# DESIGN.md - Project Design System Tokens &amp; Specifications
# Illustrative example only. Replace from your actual approved prototype.
# External extraction, approval and lint: Not Run in this example.

name: "BorrowHub Design System"
version: "1.0.0"
direction: "rtl"
base_font: "Tajawal, sans-serif"
code_font: "JetBrains Mono, monospace"

tokens:
  colors:
    primary:
      default: "#059669"      # Emerald 600 - Main CTA &amp; Brand Accent
      hover: "#047857"        # Emerald 700 - Interactive Hover State
      subtle: "#ecfdf5"       # Emerald 50 - Badge &amp; Highlight Background
      contrast: "#ffffff"     # Illustrative: measure actual contrast before approval
    surface:
      page: "#f8fafc"         # Slate 50 - Background
      card: "#ffffff"         # Pure White - Card &amp; Modal Background
      subtle: "#f1f5f9"       # Slate 100 - Table Headers &amp; Skeletons
      border: "#e2e8f0"       # Slate 200 - Borders &amp; Dividers
    text:
      main: "#0f172a"         # Measure against the actual background
      muted: "#475569"        # Contrast review required before use
      faint: "#94a3b8"        # Slate 400 - Placeholders &amp; Captions
    status:
      available: "#059669"    # Green - Equipment Ready for Loan
      on_loan: "#d97706"      # Amber - Active Loan
      maintenance: "#dc2626"  # Red - Out of Service
      info: "#0284c7"         # Blue - System Notice

  typography:
    scale:
      xs: "0.75rem"   # 12px - Badges, Table Meta
      sm: "0.875rem"  # 14px - Form Labels, Inputs
      base: "1rem"    # 16px - Body Text, Standard Buttons
      lg: "1.125rem"  # 18px - Subheadings, Card Titles
      xl: "1.25rem"   # 20px - Section Headers
      "2xl": "1.5rem" # 24px - Page Headers
      "3xl": "1.875rem" # 30px - Hero Titles

  spacing:
    unit: 4           # 4px base increment
    scale:
      xs: "0.25rem"   # 4px
      sm: "0.5rem"    # 8px
      md: "1rem"      # 16px
      lg: "1.5rem"    # 24px
      xl: "2rem"      # 32px
      "2xl": "3rem"   # 48px

  radii:
    sm: "0.375rem"    # 6px - Badges, Micro-chips
    md: "0.5rem"      # 8px - Form Inputs, Small Cards
    lg: "0.75rem"     # 12px - Main Item Cards, Modals
    full: "9999px"    # Pill Buttons, Avatars

  breakpoints:
    mobile: "390px"
    tablet: "768px"
    desktop: "1024px"
    wide: "1440px"
---

# Design Rationale &amp; Component Rules

## 1. Visual Hierarchy &amp; Layout Grid
- RTL First: All primary content, sidebar menus, and form labels align to the right (text-right).
- Icons &amp; Chevrons: Back and forward arrows are mirrored according to Arabic directionality.
- Card Spacing: Use gap-4 (16px) on mobile and gap-6 (24px) on desktop grid layouts.

## 2. Component Specifications
### Primary Action Button
- Background: var(--colors-primary-default)
- Touch target size: choose and verify against the target platform and applicable accessibility criterion; 44px is an optional comfort guideline, not a universal AA requirement.
- Border Radius: var(--radii-md) (8px).
- Focus State: Visible 2px outline with #059669 and 2px offset.

### Item Card
- Background: Pure White (#ffffff) with 1px border #e2e8f0.
- Hover Effect: Subtle elevation change (shadow-md) without abrupt layout shifts.
- Image Aspect Ratio: 16:9 with object-cover and fallback placeholder.

## 3. UI State Matrix (include applicable states)
1. Default: Normal interactive presentation with the available data.
2. Loading: Show progress appropriate to the operation; a skeleton is optional.
3. Empty: Explain the absence of results and provide a useful next step when supported.
4. Error: Explain the problem and recovery path; offer retry only when appropriate.
5. Disabled: Explain unavailable actions in a keyboard- and assistive-technology-accessible way.
6. Permission Denied: Include only when an approved requirement defines the access rule and response.

## 4. Accessibility Verification
- Measure text contrast against the applicable WCAG criterion: 4.5:1 for normal text and 3:1 for large text; assess non-text controls and boundaries under their applicable criterion.
- Do not claim conformance without recording the measurement and evaluation scope.
- Interactive elements support full keyboard tab navigation.</code></pre>
    </div>
  </div>

  <section aria-labelledby="design-md-contrast-state" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="design-md-contrast-state" class="text-lg font-black">مثال: لون الزر من الوثيقة، بس هل النص مقروء بالحالتين؟</h4>
    <p class="mt-2 leading-7">في المثال التعليمي أعلاه، زر «اطلب إعارة» فيه نص أبيض <bdi dir="ltr">#FFFFFF</bdi> بحجم عادي <bdi dir="ltr">16px</bdi>. اللون الخلفي بيتغيّر مع مرور المؤشر. افحص كل زوج على حدة؛ المطلوب لهذا النص حسب معيار <bdi dir="ltr">WCAG 2.2 · 1.4.3 AA</bdi> هو <bdi dir="ltr">4.5:1</bdi> على الأقل.</p>
    <dl class="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3" data-contrast-state="default">
        <dt class="font-bold">الحالة العادية</dt>
        <dd class="mt-1 leading-6"><span class="me-1 inline-block h-4 w-4 rounded border border-slate-400 align-middle" style="background-color:#059669" aria-hidden="true"></span><bdi dir="ltr">#059669</bdi> مع الأبيض ≈ <bdi dir="ltr">3.77:1</bdi>. تحت الحد.</dd>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3" data-contrast-state="hover">
        <dt class="font-bold">عند مرور المؤشر</dt>
        <dd class="mt-1 leading-6"><span class="me-1 inline-block h-4 w-4 rounded border border-slate-400 align-middle" style="background-color:#047857" aria-hidden="true"></span><bdi dir="ltr">#047857</bdi> مع الأبيض ≈ <bdi dir="ltr">5.48:1</bdi>. يحقق الحد لهذا الزوج.</dd>
      </div>
    </dl>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">شو نكتب في مراجعة التصميم؟</summary>
      <p class="leading-7">اكتب «النص على الخلفية العادية تحت الحد، وزوج المرور فوق الزر يحقق حد تباين النص». لا تعتمد اللون الأغمق تلقائيًا بدل اللون العادي: اقترح تصحيحًا، راجعه، وافحص اللونين المطبقين فعليًا على الزر بعد التعديل. الرقم المعروض مقرب للقراءة فقط؛ قارن الرقم غير المقرّب مع الحد.</p>
      <p class="mt-2 leading-7">هذا فحص تباين نص في حالتين من المثال، مش إثباتًا لظهور مؤشر التركيز أو لإتاحة الصفحة كلها.</p>
    </details>
    <p class="mt-3 leading-7">طبّقها في <code dir="ltr">docs/DESIGN_TOKENS.md</code>: سجّل الشاشة، والحالة، ولون النص والخلفية، والنسبة والحكم. <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" target="_blank" rel="noopener noreferrer" class="font-bold underline">مرجع W3C لحساب التباين وحدّه (يتطلب اتصالًا)</a>.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="design-contrast-local-lab">
    <h4 id="design-contrast-local-lab" class="text-lg font-black">مختبر محلي: قِس تباين الزر في حالته الفعلية</h4>
    <p class="mt-2 leading-7">حوّل المثال السابق إلى صفحة تدريبية مستقلة. المصدر A هو قيم المثال فقط، لا هوية مشروع معتمدة. B اقتراح ألوان يحتاج مراجعة. النص في الحالتين 16px بوزن عادي، لذلك نستخدم حد 4.5:1 الوارد في <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" target="_blank" rel="noopener noreferrer" class="font-bold underline">شرح W3C للمعيار 1.4.3</a>. نحسب النسبة من ألوان CSS المحسوبة لا من اسم التوكن أو صورة الزر.</p>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 my-4">
      <h5 class="font-black mb-2">شغّل الملف، لا تحتاج خادمًا</h5>
      <p class="leading-7">انسخ الكود كاملًا إلى ملف <bdi dir="ltr"><code>design_contrast_lab.html</code></bdi> جديد وافتحه في متصفح حديث مع JavaScript. لا تحتاج Node.js أو إنترنت. الأزرار لا ترسل أي طلب. مع تعطيل JavaScript تبقى العينات للتصفح لكن القياس يُعرض «لم يُقَس».</p>
    </div>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">HTML + CSS + JavaScript · design_contrast_lab.html</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.innerText='✓ تم النسخ!';setTimeout(()=>{this.innerText='نسخ';},2000);})" aria-label="نسخ مختبر قياس التباين">نسخ</button>
      </div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;تباين النص في حالات الزر&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { font: 16px/1.6 system-ui, sans-serif; color: #172033;
    background: #fff; margin: 16px; }
  main { max-width: 720px; margin: auto; }
  section { border: 1px solid #aab4c3; border-radius: 12px;
    padding: 16px; margin-block: 12px; }
  button { font: 400 16px system-ui, sans-serif; min-height: 44px;
    width: 100%; border: 0; border-radius: 8px; color: #fff; cursor: pointer; }
  .original { background: #059669; }
  .original:hover { background: #047857; }
  .proposal { background: #047857; }
  .proposal:hover { background: #065f46; }
  .complex { background: linear-gradient(90deg, #047857, #059669); }
  button:focus-visible { outline: 3px solid #172033; outline-offset: 4px; }
  output { display: block; margin-block-start: 12px; overflow-wrap: anywhere; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;تباين النص في حالات الزر&lt;/h1&gt;
  &lt;p&gt;مرّر المؤشر، ثم أبعده واستعمل Tab. الأزرار تدريبية لا ترسل طلبًا.&lt;/p&gt;
  &lt;section&gt;
    &lt;h2&gt;أ: القيم الأصلية&lt;/h2&gt;
    &lt;button id="original" class="original" type="button"&gt;اطلب إعارة (أ)&lt;/button&gt;
    &lt;output id="original-result" for="original"&gt;لم يُقَس — يحتاج JavaScript.&lt;/output&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;ب: اقتراح للتقييم فقط&lt;/h2&gt;
    &lt;button id="proposal" class="proposal" type="button"&gt;اطلب إعارة (ب)&lt;/button&gt;
    &lt;output id="proposal-result" for="proposal"&gt;لم يُقَس — يحتاج JavaScript.&lt;/output&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;ج: خلفية متدرجة&lt;/h2&gt;
    &lt;button id="complex" class="complex" type="button"&gt;اطلب إعارة (ج)&lt;/button&gt;
    &lt;output id="complex-result" for="complex"&gt;لم يُقَس — يحتاج JavaScript.&lt;/output&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;script&gt;
const LIMIT = 4.5;
function opaqueRgb(value) {
  const match = /^rgb\\((\\d+),\\s*(\\d+),\\s*(\\d+)\\)$/.exec(value);
  return match ? match.slice(1).map(Number) : null;
}
function luminance(rgb) {
  const linear = rgb.map(byte =&gt; {
    const n = byte / 255;
    return n &lt;= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}
function measure(button) {
  const css = getComputedStyle(button);
  const fg = opaqueRgb(css.color);
  const bg = opaqueRgb(css.backgroundColor);
  const states = [];
  if (button.matches(":hover")) states.push("hover");
  if (button.matches(":focus-visible")) states.push("focus-visible");
  if (!states.length) states.push("default");
  const state = states.join(" + ");
  const outline = css.outlineStyle !== "none" &amp;&amp; parseFloat(css.outlineWidth) &gt; 0
    ? "outline موجود في CSS" : "لا outline مقاس";
  const out = document.getElementById(button.id + "-result");
  if (!fg || !bg || css.backgroundImage !== "none" || css.opacity !== "1") {
    out.textContent = state + " | UNKNOWN: خلفية غير مدعومة في هذا الفحص | " + outline;
    return;
  }
  const l1 = luminance(fg), l2 = luminance(bg);
  const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  const result = ratio &gt;= LIMIT ? "يحقق حد النص هنا" : "تحت حد النص";
  out.textContent = state + " | " + css.color + " / " + css.backgroundColor
    + " | " + ratio.toFixed(2) + ":1 | " + result + " | " + outline;
}
const buttons = [...document.querySelectorAll("button")];
function measureAll() { buttons.forEach(measure); }
for (const button of buttons) {
  for (const event of ["pointerenter", "pointerleave", "focus", "blur", "keydown", "pointerdown"]) {
    button.addEventListener(event, () =&gt; requestAnimationFrame(measureAll));
  }
}
measureAll();
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <div class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] p-3 my-4">
      <h5 class="font-black mb-2">ماذا تتوقع أن تقيس؟</h5>
      <ol class="list-decimal ps-5 space-y-2 leading-7">
        <li>أبعد المؤشر عن A: النسبة نحو 3.77، ثم مرّره فوق الزر فعليًا: نحو 5.48. نجاح hover لا يصلح الحالة العادية.</li>
        <li>أبعد المؤشر ثم اضغط Tab حتى يصل التركيز إلى A أو B. راقب الحالة focus-visible وألوان النص والخلفية المقاسة، وافحص ظهور الإطار بعينك. وجود outline في CSS ليس دليلًا على عدم حجبه أو اجتياز معيار التركيز، ولا تغيّر حكم تباين النص بسببه.</li>
        <li>قارن B في الحالات نفسها؛ الاقتراح يحقق حد النص في هذا المثال، لكنه يحتاج قرار اعتماد. إذا اجتمع hover مع focus-visible يسجل الاختبار الحالتين.</li>
        <li>C خلفية متدرجة: هذا الفاحص محدود بألوان sRGB المعتمة المسطحة ويعيد UNKNOWN، لا صفرًا أو نجاحًا. يلزم فحص مواضع النص والخلفيات المتعددة بأداة مناسبة منفصلة.</li>
      </ol>
      <p class="mt-2 leading-7">جرّب استبدال لون B العادي بلون A أو إزالة outline في نسخة التدريب. قارن النتيجة المحسوبة ومؤشر التركيز؛ أعد النسخة الأصلية. المقارنة بالحد تتم قبل تقريب النسبة للعرض.</p>
    </div>
    <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/DESIGN_TOKENS.md</code></bdi> سجّل الشاشة والمكوّن ونسخة المرجع ومصدر التوكن والحالة وحجم النص والزوج الفعلي والنسبة والحكم والحدود. أي اقتراح لون يبقى غير معتمد حتى مراجعته. هذا مختبر تباين نص لعينات محددة، وليس فحصًا شاملًا لـWCAG أو اختبار مشروع الطالب الحقيقي أو إثباتًا لتشغيل Stitch.</p>
    <!-- reader-example-return:design-contrast-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="design-token-alias-proof">
    <h4 id="design-token-alias-proof" class="text-lg font-black">مختبر: لون الزر مطابق، بس هل اتبع التوكن الصحيح؟</h4>
    <p class="mt-2 leading-7">في وثيقة التصميم قد يرتبط لون المكوّن بتوكن دلالي بدل رقم HEX ثابت. اسم <bdi dir="ltr"><code>--button-bg</code></bdi> يمكن أن يشير إلى <bdi dir="ltr"><code>--brand</code></bdi>، بينما <bdi dir="ltr"><code>--danger</code></bdi> له وظيفة أخرى. لو اتفق اللونان مصادفة، فصورة الزر أو اللون المحسوب في لحظة واحدة لا تثبت أن الربط الدلالي صحيح. كذلك القيمة البديلة في <bdi dir="ltr"><code>var()</code></bdi> قد تخفي مرجعًا مفقودًا.</p>
    <p class="mt-2 leading-7">انسخ الصفحة إلى <bdi dir="ltr"><code>token_alias_lab.html</code></bdi> وافتحها محليًا في متصفح حديث مع JavaScript. لا تحتاج خادمًا أو أي ملفات مشروع. اخترنا عمدًا قيمتين تدريبيتين متساويتين للعلامة والخطر؛ ليست ألوان هوية معتمدة. غيّر مرجع العلامة وحده إلى اللون الثاني بالزر وشاهد قيمة التوكن وخلفية كل عينة كما يحسبها المتصفح. مع تعطيل JavaScript تبقى العينات ظاهرة لكن القياس «لم يُقَس» والأزرار معطّلة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML · CSS custom properties · token_alias_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ربط توكن التصميم">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;تتبّع توكن اللون&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  :root { --brand: #047857; --danger: #047857; }
  body { font: 16px/1.6 system-ui, sans-serif;
    color: #172033; background: #fff; margin: 16px; }
  main { max-width: 720px; margin: auto; }
  .case { border: 1px solid #aab4c3; border-radius: 8px;
    padding: 10px; margin-block: 8px; }
  .swatch { min-height: 32px; border: 1px solid #172033;
    background-color: var(--button-bg, #047857); }
  #bound { --button-bg: var(--brand); }
  #missing { --button-bg: var(--missing-token); }
  #cycle { --button-bg: var(--cycle); --cycle: var(--button-bg); }
  #wrong-role { --button-bg: var(--danger); }
  #wrong-type { --button-bg: 12px; }
  output { display: block; text-align: left; overflow-wrap: anywhere;
    font: 14px/1.6 monospace; }
  button { min-height: 44px; margin-block: 4px; font: inherit; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;تتبّع توكن اللون&lt;/h1&gt;
  &lt;p&gt;قيمة العلامة والخطر متساويتان أولًا. غيّر العلامة وحدها.&lt;/p&gt;
  &lt;button id="change" type="button" disabled&gt;غيّر لون العلامة في التدريب&lt;/button&gt;
  &lt;button id="reset" type="button" disabled&gt;أعد القيمة الأصلية&lt;/button&gt;
  &lt;div class="case"&gt;
    &lt;strong&gt;الربط المقصود&lt;/strong&gt;
    &lt;div id="bound" class="swatch" aria-hidden="true"&gt;&lt;/div&gt;
    &lt;output id="bound-result" dir="ltr"&gt;لم يُقَس&lt;/output&gt;
  &lt;/div&gt;
  &lt;div class="case"&gt;
    &lt;strong&gt;مرجع غائب&lt;/strong&gt;
    &lt;div id="missing" class="swatch" aria-hidden="true"&gt;&lt;/div&gt;
    &lt;output id="missing-result" dir="ltr"&gt;لم يُقَس&lt;/output&gt;
  &lt;/div&gt;
  &lt;div class="case"&gt;
    &lt;strong&gt;مراجع دائرية&lt;/strong&gt;
    &lt;div id="cycle" class="swatch" aria-hidden="true"&gt;&lt;/div&gt;
    &lt;output id="cycle-result" dir="ltr"&gt;لم يُقَس&lt;/output&gt;
  &lt;/div&gt;
  &lt;div class="case"&gt;
    &lt;strong&gt;توكن دلالي مختلف&lt;/strong&gt;
    &lt;div id="wrong-role" class="swatch" aria-hidden="true"&gt;&lt;/div&gt;
    &lt;output id="wrong-role-result" dir="ltr"&gt;لم يُقَس&lt;/output&gt;
  &lt;/div&gt;
  &lt;div class="case"&gt;
    &lt;strong&gt;قيمة ليست لونًا&lt;/strong&gt;
    &lt;div id="wrong-type" class="swatch" aria-hidden="true"&gt;&lt;/div&gt;
    &lt;output id="wrong-type-result" dir="ltr"&gt;لم يُقَس&lt;/output&gt;
  &lt;/div&gt;
&lt;/main&gt;
&lt;script&gt;
const samples = [...document.querySelectorAll(".swatch")];
function measure() {
  for (const sample of samples) {
    const css = getComputedStyle(sample);
    const token = css.getPropertyValue("--button-bg").trim();
    document.getElementById(sample.id + "-result").textContent =
      (token || "UNRESOLVED") + " | " + css.backgroundColor;
  }
}
const root = document.documentElement;
const change = document.getElementById("change");
const reset = document.getElementById("reset");
change.addEventListener("click", () =&gt; {
  root.style.setProperty("--brand", "#065f46");
  measure();
});
reset.addEventListener("click", () =&gt; {
  root.style.removeProperty("--brand");
  measure();
});
change.disabled = reset.disabled = false;
measure();
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتيجة بعد تغيير مرجع العلامة فقط</summary>
      <ul class="mt-3 grid gap-2 text-sm leading-7 sm:grid-cols-2">
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>الربط المقصود:</strong> أولًا <bdi dir="ltr">rgb(4, 120, 87)</bdi>، وبعد تغيير العلامة <bdi dir="ltr">rgb(6, 95, 70)</bdi>. التوكن يتبع مرجعه في الحالة المضبوطة.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>المرجع الغائب:</strong> التوكن غير محلول <bdi dir="ltr">UNRESOLVED</bdi>، لكن الخلفية تأخذ البديل الثابت. تبدو مطابقة أولًا وتظل على اللون القديم.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>المراجع الدائرية:</strong> دورة في العلاقات تجعل التوكن غير محلول، فيظهر نفس البديل الثابت. القراءة هنا لا تعرف سبب الغياب من اللون وحده؛ راجع تعريف العلاقة في المصدر.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>التوكن الدلالي المختلف:</strong> متساوٍ أولًا، وبعد تغيير العلامة يبقى <bdi dir="ltr">rgb(4, 120, 87)</bdi>. القيمة محلولة لكن الربط ليس المقصود.</li>
        <li class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>نوع غير صالح:</strong> قيمة التوكن <bdi dir="ltr">12px</bdi> موجودة؛ ليست لونًا. في هذه العينة تصبح خلفية العنصر شفافة، لا تأخذ البديل لمجرد أن القيمة لا تصلح للخاصية.</li>
      </ul>
      <p class="mt-3 leading-7">هذا تمرين CSS custom properties محلي؛ معنى UNRESOLVED هنا أن المتصفح لم يعط قيمة محسوبة لهذا التوكن، وليس تشخيصًا عامًا لكل أسباب تعذّر الحل. وجود قيمة صحيحة لا يثبت اختيار اسم التوكن أو مصدره. التغيير المضبوط لا يعتمد ألوانًا جديدة ولا يثبت تباين النص أو كل الحالات المرئية.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/DESIGN_TOKENS.md</code></bdi> دوّن اسم التوكن الدلالي ومرجعه والقيمة المحسوبة ووجود fallback من المصدر، ثم نتيجة اختبار تغيير مرجع واحد في نسخة تدريبية. راجع المجهول أو التعارض قبل التنفيذ؛ لا تفرض اللون البديل كقرار معتمد. لا تستخدم هذا المثال كدليل على اتصال Stitch أو سلوك واجهة مشروعك. <a href="#design-contrast-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لمختبر قياس التباين في الحالات الفعلية</a>.</p>
    <!-- reader-example-return:design-token-alias-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="design-box-model-proof">
    <h4 id="design-box-model-proof" class="text-lg font-black">مختبر مواصفات المكوّن: 240px للداخل ولا للخارج؟</h4>
    <p class="mt-2 leading-7">في عينة تصميم مستقلة، حدّد صاحب القرار المقاس الخارجي للمكوّن بـ 240 × 48 CSS px، مع padding أفقي 16px لكل طرف، ورأسي 8px لكل طرف، وحدّ 2px لكل طرف. لما نكتب <bdi dir="ltr"><code>width: 240px</code></bdi> أو <bdi dir="ltr"><code>inline-size: 240px</code></bdi> لازم نعرف الـ box model قبل ما نحكم أنه طابق المرجع. الأبعاد هنا قيم تدريبية ثابتة، مش مواصفات BorrowHub ولا ارتفاعًا إلزاميًا لكل نص.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">content-box</bdi></strong><p class="mt-1 text-sm leading-7">المقاس المكتوب للمحتوى. العرض الخارجي = 240 + 2×16 + 2×2 = 276px. الارتفاع = 48 + 2×8 + 2×2 = 68px.</p></div>
      <div class="rounded-xl border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">border-box</bdi></strong><p class="mt-1 text-sm leading-7">المقاس المكتوب يشمل المحتوى والحشو والحد. الخارجي 240×48، والمتاح للمحتوى 204×28. الـ margin مش جزءًا من أي واحد منهما.</p></div>
    </div>
    <p class="leading-7">انسخ إلى <bdi dir="ltr"><code>design_box_model_lab.html</code></bdi> وافتحه دون JavaScript. الخط المتقطع يرسم إطارًا تدريبيًا عرضه 240px؛ ليس حدًا إضافيًا داخل المعادلة. اللون الأبيض يمثل منطقة المحتوى. قارن A وB وC على عرض 320px ثم 1280px، وافحص المستطيل الخارجي و<code dir="ltr">padding</code> و<code dir="ltr">border</code> من القيم المحسوبة. توقّع لماذا <bdi dir="ltr"><code>inline-size: 100%</code></bdi> في C قد يبقى أكبر من الإطار.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + CSS · design_box_model_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مقاس صندوق التصميم">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مقاس المكوّن الخارجي والمحتوى&lt;/title&gt;
&lt;style&gt;
  :root { --outer-width: 240px; --outer-height: 48px;
    --pad-inline: 16px; --pad-block: 8px; --edge: 2px; }
  body { margin: 0; background: #f8fafc; color: #172033;
    font: 16px/1.25 system-ui, sans-serif; }
  .frame { inline-size: var(--outer-width); margin: 16px auto;
    outline: 1px dashed #475569; }
  .sample {
    inline-size: var(--outer-width);
    block-size: var(--outer-height);
    padding-inline: var(--pad-inline);
    padding-block: var(--pad-block);
    border: var(--edge) solid #1e40af;
    background: #dbeafe;
  }
  #content { box-sizing: content-box; }
  #border { box-sizing: border-box; }
  #percent { box-sizing: content-box; inline-size: 100%; }
  .inner { inline-size: 100%; block-size: 100%; background: #ffffff; }
  h2 { font-size: 16px; text-align: center; margin: 12px 4px 0; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h2&gt;A: المقاس الداخلي&lt;/h2&gt;
  &lt;div class="frame"&gt;&lt;div class="sample" id="content"&gt;&lt;div class="inner"&gt;محتوى تدريبي&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;
  &lt;h2&gt;B: المقاس الخارجي&lt;/h2&gt;
  &lt;div class="frame"&gt;&lt;div class="sample" id="border"&gt;&lt;div class="inner"&gt;محتوى تدريبي&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;
  &lt;h2&gt;C: العرض النسبي&lt;/h2&gt;
  &lt;div class="frame"&gt;&lt;div class="sample" id="percent"&gt;&lt;div class="inner"&gt;محتوى تدريبي&lt;/div&gt;&lt;/div&gt;&lt;/div&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن المقاس الخارجي والمحتوى</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>A: عرض خارجي 276 وارتفاع 68، مقابل محتوى 240×48؛ يتجاوز إطار العرض 36px.</li>
        <li>B: عرض خارجي 240 وارتفاع 48، مقابل محتوى 204×28. يطابق المقاس الخارجي المحدد في العينة.</li>
        <li>C: 100% من عرض الإطار تعني 240 للمحتوى في <bdi dir="ltr">content-box</bdi>، ثم تُضاف الحواف والحشو؛ لذلك يتجاوز الإطار مثل A.</li>
      </ul>
      <p class="mt-2 leading-7">غيّر الحشو الأفقي إلى 24px، أو الحد إلى صفر، أو بدّل B إلى content-box. قِس من جديد: مع border-box المقاس الخارجي ثابت في هذه العينة لكن مساحة المحتوى تتغير. لا تجعل المحتوى ينقص بصمت إذا كانت متطلبات الخط والتكبير تحتاج مساحة أكبر. أعد القيم الأصلية.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>DESIGN.md</code></bdi> حدد هل قيمة العرض والارتفاع تصف الصندوق الخارجي أم المحتوى، ومصدر قيم الحشو والحد، وكيف يتغير المكوّن عند نص أطول أو شاشة أضيق. قارن القيم المحسوبة بمرجعك الفعلي ولا تعتمد أرقام العينة. هذا قياس هندسة CSS محلي، وليس اختبار كل المحتويات أو تكبير النص أو اعتماد المكوّن الفعلي.</p>
    <p class="mt-2"><a href="/learn/stitch-mcp-integration#stitch-capture-record-template" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع سجل قياس مرجع التصميم</a></p>
    <!-- reader-example-return:design-box-model-proof -->
  </section>

  <!-- 6. Educational Verification Review -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">6. مراجعة المطابقة البصرية وتوثيق الجودة قبل بدء الكود</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      قبل الانتقال إلى الموضوع 30 للبدء في تعلّم TypeScript وكتابة كود Next.js، يُجري الطالب مراجعة مطابقة بصرية واضحة بين مخرجين:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>المرجع البصري:</strong> لقطات الشاشات المعتمدة في Google Stitch أو النموذج التفاعلي (الموضوع 23).</li>
      <li><strong>الوثيقة الهندسية:</strong> ملف <code>DESIGN.md</code> وملف <code>docs/STITCH_SCREEN_REFERENCES.md</code>.</li>
    </ul>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      تقلل هذه المراجعة التخمين قبل التنفيذ. ما لم يمكن تأكيده يظل قرارًا مفتوحًا أو قيمة UNKNOWN موثقة؛ مطابقة الوثيقة للشاشة لا تغني عن فحص الواجهة في المتصفح بعد التنفيذ.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * WAVE 2 TOPIC ENTRIES EXPORT: T10 (Stitch MCP & DESIGN.md)
 * ========================================================================= */
export const t10Entries: TopicItem[] = [
  {
    id: 'stitch-mcp-integration',
    number: '28',
    slug: 'stitch-mcp-integration',
    title: 'ربط Stitch MCP واسترجاع مراجع التصميم البصري',
    subtitle: 'قراءة بيانات الشاشات المعتمدة وحوكمة أسرار الاتصال مع توفير البديل اليدوي الكامل',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'أدوات التنفيذ والتصميم',
    summary: 'تكامل خادم Stitch MCP مع وكيل البرمجة لقراءة مراجع وبيانات التصميم (Design Metadata) والشاشات المعتمدة في Google Stitch بعد اكتمال مرحلة التصميم وإعداد أسس MCP. يشرح الموضوع إدارة أسرار الاتصال ومفاتيح API بأمان محلياً دون إظهارها في الأمثلة أو المستودع، واستخدام برومبت التحقق (PROMPT 22) لطلب قراءة شاشات محددة فقط، مع تقديم مسار بديل يدوي كامل وموثق لنقل الأصول والتصميمات عند تعذر تشغيل خادم MCP لضمان استمرارية تعلم الطالب دون عوائق.',
    tags: ['Stitch MCP', 'Google Stitch', 'MCP Tools', 'Design Metadata', 'Secrets Management', 'PROMPT 22', 'Manual Fallback', 'No Key Leaks'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 4,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic28StitchMcpHtml),
    htmlContent: topic28StitchMcpHtml,

    goal: 'ربط وكيل البرمجة بمشروع Google Stitch عبر خادم Stitch MCP بعد اكتمال التصميم وأسس MCP، لقراءة مراجع وبيانات التصميم والشاشات المعتمدة بأمان دون تسريب أي مفاتيح، مع توفير البديل اليدوي الكامل والموثق عند تعذر الاتصال.',
    prerequisites: [
      'الشاشة المرجعية ونظام التصميم والنموذج التفاعلي (المواضيع 21 و22 و23)',
      'وكيل البرمجة وإدارة الصلاحيات (الموضوع 24)',
      'بروتوكول سياق النموذج MCP وإدارة الخوادم (الموضوع 27)',
      'وجود شاشات معتمدة في مشروع Google Stitch',
      'إيضاح: يأتي ربط Stitch MCP هنا فقط بعد اعتماد التصميم؛ لم يُشترط وجوده في المراحل السابقة'
    ],
    steps: [
      '1. تحقق من جاهزية المدخلات: التصميم المعتمد من شاشات Google Stitch والنموذج التفاعلي (المواضيع 21-23) وخادم MCP الأساسي (الموضوع 27).',
      '2. جهّز خادم Stitch MCP في بيئة وكيل البرمجة المعتمدة أو المحرر الداعم للبروتوكول (مثل Antigravity IDE).',
      '3. اتبع طريقة المصادقة وتخزين الأسرار الموثقة للمضيف، ولا تضع المفتاح في المستودع أو ملفات PRD أو README أو الأمثلة.',
      '4. شغّل برومبت التحقق من الاتصال (PROMPT 22: Stitch MCP Connection Verification) لطلب قراءة شاشات محددة في مشروع مصرح به دون أي تعديل.',
      '5. طبّق المسار البديل اليدوي الكامل (Manual Fallback) في حال تعذر تشغيل خادم MCP أو عدم توفر المفتاح: تصدير لقطات الشاشات وأكواد الألوان والتوكنز يدوياً من واجهة Stitch وحفظها في docs/assets/screens/.',
      '6. وثّق مراجع الشاشات المسترجعة وروابطها وحالة اعتمادها في ملف docs/STITCH_SCREEN_REFERENCES.md تمهيداً لصياغة وثيقة DESIGN.md.'
    ],
    promptRefs: [
      'prompt-22-stitch-mcp-connection-verification'
    ],
    outputs: [
      'docs/STITCH_SCREEN_REFERENCES.md',
      'docs/mcp/stitch-connection.md'
    ],
    checklist: [
      'التأكد من أن ربط Stitch MCP يأتي بعد اعتماد التصميم وأسس MCP وليس قبلها.',
      'إدارة أسرار الاتصال محلياً دون إظهار أي مفاتيح API في الأمثلة أو الملفات المشتركة.',
      'تشغيل برومبت التحقق (PROMPT 22) لقراءة الشاشات المقصودة فقط دون تعديلها.',
      'توثيق المسار البديل اليدوي بالتفصيل لنقل مراجع التصميم عند تعذر الاتصال بـ MCP.',
      'إنشاء ملف docs/STITCH_SCREEN_REFERENCES.md يربط معرّفات الشاشات وروابطها بحالتها الواقعية.',
      'التحقق من تضمين ملفات إعدادات MCP المحلية والمتغيرات البيئية السرية داخل .gitignore.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 28,
  },
  {
    id: 'design-md-spec',
    number: '29',
    slug: 'design-md-spec',
    title: 'وثيقة التصميم DESIGN.md واستخراج القيم المعتمدة',
    subtitle: 'صياغة تسليم مقترح لوثيقة نظام التصميم واستخراج التوكنز الحقيقية دون اختراع هوية جديدة',
    category: 'frontend',
    categoryName: 'الواجهات وتطوير الفرونت إند',
    stageTag: 'أنظمة وقواعد التصميم',
    summary: 'صياغة ملف DESIGN.md وفق بنية التمرين (توكنز منظمة وشرح Markdown) واستخراج قيم التصميم ومصادرها من مراجع الشاشات. لا يفترض أن كل مشروع يحتاج YAML أو أن شبكة 8px ملزمة؛ يوثق القيم المؤكدة فقط، ويترك غير المتاح UNKNOWN، مع مراجعة التباين وRTL والحالات قبل التنفيذ.',
    tags: ['DESIGN.md', 'Design Tokens', 'Exercise Handoff Format', 'Color Palette', 'Typography', '8px Grid', 'PROMPT 23', 'WCAG AA', 'RTL Support'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 1,
    codeSnippetCount: 5,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic29DesignMdHtml),
    htmlContent: topic29DesignMdHtml,

    goal: 'صياغة DESIGN.md ببنية التمرين المقترحة، وتوثيق رموز التصميم ومصادرها من شاشات الطالب المعتمدة دون اختراع هوية أو استبدال متطلبات PRD؛ يتحقق الطالب من أن الأداة المستهدفة تقبل صيغة الملف.',
    prerequisites: [
      'الشاشات المعتمدة ونظام التصميم والنموذج التفاعلي (المواضيع 21 و22 و23)',
      'مراجع شاشات Stitch المسترجعة عبر MCP أو المصدّرة يدوياً (الموضوع 28)',
      'جرد الشاشات docs/SCREEN_INVENTORY.md ومتطلبات الواجهة docs/UI_UX_REQUIREMENTS.md',
      'إيضاح: تعكس وثيقة التصميم قرارات الطالب المعتمدة في مشروعه ولا تبتكر هوية جديدة أو تستبدل المتطلبات'
    ],
    steps: [
      '1. استعرض مراجع الشاشات المعتمدة في docs/STITCH_SCREEN_REFERENCES.md (المسترجعة عبر Stitch MCP أو المصدّرة يدوياً).',
      '2. استخدم برومبت استخراج وثيقة التصميم (PROMPT 23: Extract DESIGN.md from Stitch) لاستخراج رموز التصميم والأسس البصرية.',
      '3. استخرج قيم الألوان المؤكدة وافحص التباين وفق معيار WCAG المناسب؛ نسبة 4.5:1 تخص النص العادي، وتختلف المتطلبات حسب حجم النص ووزنه.',
      '4. وثّق مقاييس الخطوط وRTL والمسافات والحواف والظلال التي يدعمها المصدر. يمكن اقتراح شبكة 8px كاتفاق اختياري فقط بعد مراجعتها.',
      '5. في تمرين هذه الدورة، اكتب توكنز YAML Frontmatter وشرح Markdown؛ تحقّق من صيغة الأداة قبل وصف YAML بأنه قابل للاستهلاك آلياً.',
      '6. أجرِ مراجعة المطابقة البصرية بين النموذج التفاعلي المعتمد ووثيقة DESIGN.md؛ وثّق الحالات التي تدعمها المتطلبات ولا تضف قاعدة رفض صلاحية بلا مصدر.'
    ],
    promptRefs: [
      'prompt-23-extract-design-md-from-stitch'
    ],
    outputs: [
      'DESIGN.md',
      'docs/DESIGN_TOKENS.md'
    ],
    checklist: [
      'استخراج القيم المعتمدة فعلياً من شاشات التصميم دون ابتكار هوية بصرية جديدة.',
      'استخدام بنية التمرين (YAML + Markdown) مع توضيح أنها صيغة تسليم مقترحة، والتحقق من متطلبات الأداة المستهدفة.',
      'توثيق قيم الألوان الدقيقة بصيغة Hex مع فحص نسب التباين وإمكانية الوصول WCAG AA.',
      'توثيق الخطوط وRTL والمسافات التي يدعمها المصدر؛ شبكة 8px اختيار مشروع وليست قاعدة عامة.',
      'تحديد حالات المكونات ذات الصلة، مع مصدر لكل حالة رفض صلاحية؛ وراجع الاستجابة وإمكانية الوصول كفحوص عابرة.',
      'إجراء المطابقة البصرية البشرية لضمان تطابق الوثيقة مع النموذج المعتمد قبل مرحلة كود الفرونت.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 29,
  },
];
