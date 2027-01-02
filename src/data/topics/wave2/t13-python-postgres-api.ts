import { BACKEND_API_CONTRACT_STEPS } from '@/src/lib/backendApiContractPrompt';
import { BACKEND_GENERATOR_PATH } from '@/src/lib/promptLibrarySections';
import { BACKEND_PLAN_PHASE_LINES, BACKEND_PLAN_PHASES } from '@/src/lib/backendPlanPhases';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 38: PYTHON BACKEND FOUNDATION (أساسيات الخادم وتهيئة البيئة)
 * Sequence Position: 38
 * ========================================================================= */
// Both the configuration sketch and the runnable exercise use the same parser.
const runtimeModeParserHtml = `from collections.abc import Mapping

def read_runtime_mode(env: Mapping[str, str]) -&gt; tuple[str, bool]:
    mode = env.get("ENVIRONMENT", "").strip().lower()
    if mode not in ("development", "test", "production"):
        raise ValueError("ENVIRONMENT must be development, test or production")
    flag = env.get("DEBUG", "false").strip().lower()
    if flag in ("true", "1", "yes"):
        debug = True
    elif flag in ("false", "0", "no"):
        debug = False
    else:
        raise ValueError("DEBUG must be a recognized boolean")
    if mode == "production" and debug:
        raise ValueError("DEBUG must be disabled in production")
    return mode, debug`;

// The same URI selection policy appears in the settings and the parser exercise.
const databaseUriSelectorHtml = `import re
from collections.abc import Mapping
from urllib.parse import quote

def select_database_uri(env: Mapping[str, str]) -&gt; tuple[str, str]:
    if "DATABASE_URL" in env:
        uri = env["DATABASE_URL"]
        if not uri.strip():
            raise ValueError("DATABASE_URL is empty")
        return uri, "DATABASE_URL"

    # Simple TCP hostname / IPv4 fixture: no multi-host or Unix socket.
    host = env.get("DB_HOST", "localhost")
    port_text = env.get("DB_PORT", "5432")
    if not re.fullmatch(r"[A-Za-z0-9.-]+", host):
        raise ValueError("Use a simple hostname or an explicit DATABASE_URL")
    if not port_text.isascii() or not port_text.isdecimal() or len(port_text) &gt; 5:
        raise ValueError("Invalid DB_PORT")
    port = int(port_text)
    if not 1 &lt;= port &lt;= 65535:
        raise ValueError("Invalid DB_PORT")

    user = env.get("DB_USER", "borrowhub_user")
    password = env.get("DB_PASSWORD", "")
    database = env.get("DB_NAME", "borrowhub_db")
    if not user or not database:
        raise ValueError("DB_USER and DB_NAME must be present")
    uri = (
        f"postgresql://{quote(user, safe='')}:{quote(password, safe='')}"
        f"@{host}:{port}/{quote(database, safe='')}"
    )
    return uri, "DB_FIELDS"`;

export const topic38PythonHtml = `
<section id="topic-38-python" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 38 · تأسيس الخادم وقاعدة البيانات</span>
    <span class="step-pill">أساسيات Python وبيئة العمل والأسرار</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">Python: أساسيات الخادم وتهيئة البيئة لمشروع الطالب</h2>
      <div class="step-subtitle">المستوى اللازم للمشروع: بيئة التشغيل الافتراضية، إدارة الحزم والأسرار، وفصل إعدادات الخادم دون استطراد أكاديمي</div>
    </div>
  </div>

  <!-- Educational Boundary Notice -->
  <div class="callout warning my-6">
    <div class="callout-header">
      <span class="callout-icon">⚠️</span>
      <span>تنبيه هندسي للحدود التعليمية</span>
    </div>
    <p class="leading-7 font-semibold">
      هذا الموضوع مخصص لتأسيس بيئة خادم مشروعك التطبيقي الخاص (مثل مشروع دراسة الحالة BorrowHub). تنفيذ هذه التذكرة ومواضيع هذا المسار لا ينشئ ولا يتطلب أي Backend للموقع التعليمي نفسه، حيث يعمل الموقع التعليمي كواجهة تفاعلية مستقلة بالكامل.
    </p>
  </div>

  <!-- 1. The Project-Level Need for Python -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. المستوى اللازم للمشروع: لماذا Python وما الذي نحتاجه فعلاً؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في مسار هندسة البرمجيات بالذكاء الاصطناعي، لست بحاجة إلى دراسة دورة أكاديمية مطولة في علوم الحوسبة النظرية أو تفاصيل خوارزميات لغة Python المعقدة. ما يحتاجه مشروع الطالب لبناء خادم خلفي (Backend) قوي ومرن هو <strong>إتقان الأساسيات الهندسية الموجهة للإنتاج</strong>:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>لغة نظيفة وموجهة للذكاء الاصطناعي:</strong> تمتاز Python بوضوح تركيبها اللغوي وسهولة قراءتها، وتعد اللغة الأكثر دعماً من قبل وكلاء البرمجة (AI Coding Agents) ونماذج الذكاء الاصطناعي، مما يقلل احتمالية الأخطاء التركيبية.</li>
      <li><strong>الأنواع التوثيقية (Type Hints):</strong> استخدام التلميحات النوعية الصارمة (مثل <code>str</code>, <code>int</code>, <code>UUID</code>, <code>Optional[T]</code>) لتوثيق عقود البيانات الداخلية وتمكين أدوات الفحص الساكن من اكتشاف بعض الأخطاء. التلميحات وحدها لا ترفض القيم وقت التشغيل ولا تضمن صحة كود الوكيل.</li>
      <li><strong>هيكلة الكود النمطي (Modular Structure):</strong> فصل الوظائف إلى حزم (Packages) ووحدات (Modules) تفصل المنطق التجاري عن نقاط النهاية وإعدادات النظام.</li>
      <li><strong>التعامل الصارم مع الاستثناءات (Error Handling):</strong> اعتراض الأخطاء غير المتوقعة ومنع انهيار الخادم، وتحويلها إلى رسائل خطأ مهيكلة ومفهومة للمستخدم.</li>
    </ul>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">🎯</span>
        <span>القاعدة الذهبية لـ Python في الخادم</span>
      </div>
      <p class="leading-7">
        لا تكتب كوداً خادماً يعتمد على التخمين. اجعل كل دالة مصحوبة بنوع مدخلاتها ومخرجاتها (Type Annotations)، واستخدم بيئة افتراضية معزولة لتقليل تعارض الاعتماديات. افحص المدخلات وقت التشغيل واختبر الإصدارات والإعدادات الفعلية في كل بيئة.
      </p>
    </div>

    <!-- AI Agent Phased Plan Deep Section & Prompt 1 -->
    <div class="p-5 my-6 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-card)]">
      <div class="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold text-base">
        <span>🤖</span>
        <span>توجيه الوكيل: التخطيط المعماري وتقسيم فيزات الباك إند (Phased Plan)</span>
      </div>
      <p class="text-sm leading-7 text-[var(--text-main)] mb-3">
        بدل «ابنِ لي الواجهة الخلفية كاملة»، اطلب خريطة عمل قابلة للمراجعة أولًا. إذا اخترت Django لمشروعك، استخدم البرومبت أدناه. تقسيم المراحل لا يعني بدء التنفيذ أو اختيار Django نيابة عنك.
      </p>
      <ol aria-label="مراحل خطة الباك إند" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2 text-sm mb-4">
        ${BACKEND_PLAN_PHASES.map(({ label, goal }, index) => `<li class="p-3 rounded-lg bg-[var(--bg-card-subtle)] border border-[var(--border-color)]"><strong>${index + 1}. ${label}</strong><p class="mt-1 text-xs leading-6">${goal}</p></li>`).join('')}
      </ol>

      <!-- Copyable Prompt 1 Box -->
      <div class="code-container my-4" dir="ltr">
        <div class="code-header">
          <span class="code-lang">Prompt 1 · برومبت استكشاف الباك إند وتقسيم الفيزات</span>
          <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
        </div>
        <pre class="code-content"><code>أنت مهندس معماري أول للواجهة الخلفية (Senior Backend Architect).
أعمل على مشروع [اسم_مشروعك] في مجال [فكرة_المشروع] للمستخدمين [أدوار_المستخدمين].
اقرأ وثائق مشروعي المتاحة في المستودع (خاصة PRD.md وعقود الواجهة الأمامية إن وُجدت).

المطلوب:
1. اكتب خطة الباك إند backend_plan.md في ${BACKEND_PLAN_PHASES.length} مراحل:
${BACKEND_PLAN_PHASE_LINES}
2. الالتزام الصارم بمعمارية Django الطبقية:
   Models → Policies → Permissions → Selectors → Services → Views → Serializers → URLs
3. لكل مرحلة سجّل مدخلاتها ومخرجها ودليل قبولها. اذكر مكونات الخادم ذات الصلة فقط، وما تعتمد عليه المرحلة وما بقي سؤالًا مفتوحًا.
4. لا تكتب أي كود تنفيذي الآن؛ فقط وثق الخطة المعمارية وتوقف لانتظار مراجعتي واعتمادي.</code></pre>
      </div>
      <p class="text-xs text-[var(--text-muted)]">
        💡 <strong>نصيحة للطالب:</strong> استبدل الكلمات بين الأقواس المربعة <code>[اسم_مشروعك]</code> ببيانات مشروعك، ولا تدع الوكيل يكتب كوداً حتى تعتمد ملف <code>backend_plan.md</code>.
      </p>
      <p class="mt-3 text-sm leading-7">
        <a class="font-bold underline" href="${BACKEND_GENERATOR_PATH}">افتح مولّد برومبتات الباك إند</a> إذا أردت تعبئة حقول المشروع مرة واحدة وتطبيقها على الخطة.
      </p>
    </div>
  </div>

  <section class="callout note my-6" aria-labelledby="python-type-hints-lab">
    <h4 id="python-type-hints-lab" class="text-lg font-black">جرّب الفرق بين Type Hint وفحص المدخل فعليًا</h4>
    <p class="mt-2 leading-7">في BorrowHub التجريبي بدنا نعرض كمية مطلوبة. لنفترض أن عقد هالحقل هو <strong>عدد صحيح موجب بصيغة JSON</strong>، مش نصًا رقميًا ولا قيمة منطقية. هاي قاعدة تدريبية للحقل فقط، مش موافقة على طلب استعارة.</p>
    <p class="mt-2 leading-7">توقّع قبل التشغيل: هل التلميح <bdi dir="ltr"><code>quantity: int</code></bdi> لحاله رح يمنع تمرير النص <bdi dir="ltr"><code>"abc"</code></bdi>؟ وشو الفرق بين <bdi dir="ltr"><code>2</code></bdi> و<bdi dir="ltr"><code>"2"</code></bdi> و<bdi dir="ltr"><code>true</code></bdi> بعد قراءة JSON؟</p>
    <p class="mt-2 leading-7">انسخ المقطع كاملًا لملف تدريبي جديد اسمه <bdi dir="ltr"><code>quantity_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python quantity_lab.py</code></bdi> (Python 3.11 أو أحدث، بدون خيار <code dir="ltr">-O</code>). ما بده حزم إضافية أو اتصال أو قاعدة بيانات أو ملف أسرار. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python · quantity_lab.py · تمرين محلي</span>
        <button class="copy-btn" type="button" aria-label="نسخ تمرين فحص الكمية في Python">نسخ</button>
      </div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json

def quantity_label(quantity: int) -&gt; str:
    return f"Quantity: {quantity}"

# Deliberately wrong type: annotations alone do not reject it.
print("Hint only:", quantity_label("abc"))

def validate_quantity(raw: object) -&gt; int:
    if type(raw) is not int or raw &lt;= 0:
        raise ValueError("Expected a positive integer")
    return raw

cases = [
    ("2", True),
    ('"2"', False),
    ("true", False),
    ("0", False),
    ("-1", False),
    ("2.5", False),
    ("null", False),
]

for literal, expected in cases:
    try:
        quantity_label(validate_quantity(json.loads(literal)))
        accepted = True
    except ValueError:
        accepted = False

    assert accepted == expected, literal
    verdict = "accept" if accepted else "reject"
    print(f"{literal}: {verdict}")</code></pre>
    </div>
    <div class="grid gap-2 sm:grid-cols-2 my-3 text-sm leading-7">
      <div class="rounded-xl border border-[var(--border-color)] p-3">
        <p class="font-bold">النتيجة المتوقّعة من التلميح فقط</p>
        <p><bdi dir="ltr"><code>Hint only: Quantity: abc</code></bdi></p>
        <p class="mt-1">النص مرّ رغم النوع المعلن. أداة فحص الأنواع ممكن تكشف هالاستدعاء، لكن Python ما رفضته لحالها.</p>
      </div>
      <div class="rounded-xl border border-[var(--border-color)] p-3">
        <p class="font-bold">النتيجة المتوقّعة بعد الفحص</p>
        <p><bdi dir="ltr"><code>2: accept</code></bdi></p>
        <p class="mt-1">الست قيم الثانية مرفوضة. استخدمنا <bdi dir="ltr"><code>type(raw) is int</code></bdi> هنا لأن <code dir="ltr">bool</code> في Python نوع فرعي من <code dir="ltr">int</code>، لكن عقدنا لا يقبل <code dir="ltr">true</code> بدل العدد.</p>
      </div>
    </div>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> احفظ مخرجات تشغيلك الفعلية وأي اختلاف عن المتوقع. المقطع يفحص سبع قيم JSON سليمة نحويًا فقط؛ ما اختبرنا جسم طلب تالفًا أو توفر المخزون أو الصلاحيات أو نقطة API حقيقية. في مشروعك اتفق أولًا هل النص الرقمي مسموح، ثم طبّق نفس السياسة في تحقق إطار العمل واختبر عقد API.</p>
    <a href="/learn/backend-architecture-api-contracts" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">تابع لعقود الطلبات والأخطاء في الموضوع 40</a>
    <!-- reader-example-return:python-type-hints-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-decimal-policy-proof">
    <h4 id="python-decimal-policy-proof" class="text-lg font-black">مختبر: نفس القياسات، مجموع مختلف بعد التقريب</h4>
    <p class="mt-2 leading-7">في مشروع تدريبي افترض قياسات وزن بالكيلوغرام (kg)، محفوظة بدقة حتى ثلاث خانات عشرية، وعرض التقرير بخانتين. هذه ليست قاعدة BorrowHub أو قاعدة عامة لكل القياسات. الأعداد من نوع float ثنائية التقريب؛ أحيانًا يكون الفرق غير ظاهر في الشاشة لكنه يؤثر على المقارنة. استخدم Decimal من النص الأصلي عندما يتطلب العقد حسابًا عشريًا محددًا، واتفق على الوحدة والدقة والحدود وسياسة التقريب قبل كتابة الحساب.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تقريب كل سطر ثم جمعه</strong><p><bdi dir="ltr"><code>1.005 → 1.01</code></bdi> لكل قياس، فيظهر مجموع السطرين 2.02 kg.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>جمع المصدر ثم تقريب المجموع</strong><p><bdi dir="ltr"><code>1.005 + 1.005 = 2.010 → 2.01</code></bdi> kg. الصفوف المعروضة بخانتين وحدها قد لا تجمع لنفس الإجمالي؛ وضّح سياسة التقرير ولا تغيّر المصدر لتجبر التطابق.</p></div>
    </div>
    <p class="mt-3 leading-7">الحالتان تستخدمان هنا نفس طريقة التقريب ROUND_HALF_UP إلى 0.01، لكن توقيت التقريب هو المختلف. انسخ المثال إلى <bdi dir="ltr"><code>decimal_policy_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python decimal_policy_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). نختار عقدًا نصيًا محدودًا بحدود 0 إلى 999.999، ولا نقبل أعداد JSON أو قيمًا غير منتهية أو صيغًا أسية أو كسورًا بأكثر من ثلاث خانات في هذا العقد. هذا قرار المثال فقط، لا حظر عام على الأعداد الرقمية أو الصيغة الأسية.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · decimal_policy_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر سياسة التقريب">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from decimal import Decimal, Inexact, Rounded, ROUND_HALF_UP, localcontext
import re

# Fictional measurement contract: kg, text, 1-3 integer digits,
# optional 1-3 fractional digits; 0 through 999.999.
def read_kg(raw):
    if type(raw) is not str or len(raw) &gt; 7:
        raise ValueError("expected bounded decimal text")
    if re.fullmatch(r"[0-9]{1,3}([.][0-9]{1,3})?", raw) is None:
        raise ValueError("invalid decimal text")
    return Decimal(raw)

with localcontext() as ctx:
    ctx.prec = 28  # Enough for all small fixtures here.
    float_sum = 0.1 + 0.2
    exact_sum = read_kg("0.1") + read_kg("0.2")
    assert float_sum != 0.3
    assert exact_sum == Decimal("0.3")
    assert Decimal(0.1) != Decimal("0.1")
    print("float sum:", repr(float_sum))
    print("decimal sum:", exact_sum)
    print("Decimal from float matches text:", Decimal(0.1) == Decimal("0.1"))

    rows = [read_kg("1.005"), read_kg("1.005")]
    def display_kg(value):
        return value.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)

    # Same stored inputs, two different reporting policies.
    rounded_rows = [display_kg(row) for row in rows]
    sum_of_rounded = sum(rounded_rows, Decimal("0"))
    rounded_total = display_kg(sum(rows, Decimal("0")))
    assert rounded_rows == [Decimal("1.01"), Decimal("1.01")]
    assert sum_of_rounded == Decimal("2.02")
    assert rounded_total == Decimal("2.01")
    assert rows == [Decimal("1.005"), Decimal("1.005")]
    print("rounded rows:", *rounded_rows)
    print("round each then sum:", sum_of_rounded)
    print("sum originals then round:", rounded_total)
    print("originals unchanged:", *rows)

    cases = [
        ("zero", "0", Decimal("0")),
        ("max", "999.999", Decimal("999.999")),
        ("too large", "1000", None),
        ("too precise", "0.0001", None),
        ("negative", "-0.1", None),
        ("not finite", "NaN", None),
        ("exponent", "1e2", None),
        ("boolean", True, None),
        ("JSON number", 0.1, None),
    ]
    for label, raw, expected in cases:
        try:
            actual = read_kg(raw)
        except ValueError:
            actual = None
        assert actual == expected, label
        print(label + ":", "reject" if actual is None else "accept " + str(actual))

    # Valid individual inputs do not prove that the aggregation context
    # has enough precision. The display step is deliberately separate.
    more = [read_kg("999.999"), read_kg("0.006")]
    complete = sum(more, Decimal("0"))
    assert complete == Decimal("1000.005")
    print("exact aggregate:", complete, "display:", display_kg(complete))
    with localcontext() as narrow:
        narrow.prec = 4
        narrow.clear_flags()
        lost = sum(more, Decimal("0"))
        assert lost == Decimal("1000") and narrow.flags[Inexact]
        print("narrow aggregate:", lost, "inexact:", narrow.flags[Inexact])
    assert display_kg(lost) == Decimal("1000.00")
    print("later display of rounded aggregate:", display_kg(lost))

    # Trap unexpected loss only while aggregating; the display contract
    # deliberately rounds after the exact total is available.
    with localcontext() as guarded:
        guarded.prec = 4
        guarded.traps[Inexact] = True
        try:
            sum(more, Decimal("0"))
        except Inexact:
            print("guarded narrow aggregate: rejected before display")
        else:
            raise AssertionError("unexpected precision loss accepted")
    assert more == [Decimal("999.999"), Decimal("0.006")]
    assert display_kg(complete) == Decimal("1000.01")
    print("stored inputs unchanged; exact display:", display_kg(complete))

# Inspect flags separately for each operation; they persist until cleared.
with localcontext() as inspection:
    inspection.prec = 3
    inspection.traps[Inexact] = False
    inspection.traps[Rounded] = False
    inspection.clear_flags()
    lossy = read_kg("1.234") + Decimal("0")
    assert lossy == Decimal("1.23") and inspection.flags[Inexact]
    print("first operation:", lossy, "inexact:", inspection.flags[Inexact])
    exact = read_kg("0.2") + read_kg("0.3")
    assert exact == Decimal("0.5") and inspection.flags[Inexact]
    print("next exact value:", exact, "sticky inexact:", inspection.flags[Inexact])

    inspection.clear_flags()
    exact = read_kg("0.2") + read_kg("0.3")
    assert exact == Decimal("0.5")
    assert not inspection.flags[Inexact] and not inspection.flags[Rounded]
    print("cleared flags; exact:", exact, "inexact:", inspection.flags[Inexact])

    original = read_kg("1.200")
    inspection.clear_flags()
    inspection.traps[Inexact] = True
    trimmed = original + Decimal("0")
    assert trimmed == original
    assert str(trimmed) == "1.20" and str(original) == "1.200"
    assert inspection.flags[Rounded] and not inspection.flags[Inexact]
    print("trailing zero:", trimmed, "rounded:", inspection.flags[Rounded],
          "inexact:", inspection.flags[Inexact])
    inspection.clear_flags()
    inspection.traps[Rounded] = True
    try:
        original + Decimal("0")
    except Rounded:
        assert not inspection.flags[Inexact]
        print("Rounded trap rejected exact value with fewer trailing zeros")
    else:
        raise AssertionError("expected Rounded for scale change")</code></pre>
    </div>
    <details class="mt-3 -mx-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:mx-0 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الدقة والتقريب المتوقعة</summary>
      <pre dir="ltr" class="overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="مخرجات سياسة التقريب المتوقعة">float sum: 0.30000000000000004
decimal sum: 0.3
Decimal from float matches text: False
rounded rows: 1.01 1.01
round each then sum: 2.02
sum originals then round: 2.01
originals unchanged: 1.005 1.005
zero: accept 0
max: accept 999.999
too large: reject
too precise: reject
negative: reject
not finite: reject
exponent: reject
boolean: reject
JSON number: reject
exact aggregate: 1000.005 display: 1000.01
narrow aggregate: 1000 inexact: True
later display of rounded aggregate: 1000.00
guarded narrow aggregate: rejected before display
stored inputs unchanged; exact display: 1000.01
first operation: 1.23 inexact: True
next exact value: 0.5 sticky inexact: True
cleared flags; exact: 0.5 inexact: False
trailing zero: 1.20 rounded: True inexact: False
Rounded trap rejected exact value with fewer trailing zeros</pre>
      <p class="mt-2 leading-7">تحويل float إلى Decimal لاحقًا لا يستعيد بالضرورة القيمة العشرية المقصودة. هنا اختبرنا التحقق من قيمة النص وحدوده، واحتفظنا بالقياسين الأصليين عند التقريب. النتيجة 2.02 تختلف عن 2.01 لأن توقيت التقريب مختلف؛ لا تختَر السياسة فقط لأن رقمًا بدا مناسبًا في هذه العينة.</p>
      <p class="mt-2 leading-7"><strong>الدقة أثناء الحساب:</strong> في عينة إضافية، 999.999 و0.006 صالحان كمدخلين. دقة السياق 28 تعطي مجموعًا 1000.005 وعرضًا 1000.01، لكن دقة 4 تعطي 1000 وتضبط علامة Inexact. رفع الدقة لاحقًا قبل عرض الناتج لا يستعيد الأجزاء المفقودة، فيظهر 1000.00. نجرّب تفعيل trap لـ Inexact أثناء الجمع فقط، فيوقف الحساب قليل الدقة بدل تمرير مجموع غير دقيق؛ التقريب المقصود عند العرض يبقى منفصلًا. حد كل مدخل ليس حد إجمالي التقرير؛ حدد سعة الحساب حسب حجم الدفعة وعقدك.</p>
      <p class="mt-2 leading-7"><strong>علامات السياق تخص ما حدث منذ آخر تصفير:</strong> بدقة 3، جمع 1.234 وصفر يفقد جزءًا من القيمة، ثم 0.2 + 0.3 يعطي 0.5 بدقة لكن Inexact تبقى True من الحساب السابق. بعد <bdi dir="ltr"><code>clear_flags()</code></bdi> وإعادة الجمع نجد Inexact=False. أما 1.200 + صفر فتنتج 1.20؛ القيمتان العدديتان متساويتان لكن التمثيل مختلف. في هذه العملية Rounded=True وInexact=False، وtrap لـ Inexact لا يرفضها، بينما trap لـ Rounded يرفضها. حدّد هل العقد يشترط القيمة العددية فقط أم يحافظ على الخانات أيضًا، وافصل القياس لكل عملية عن إشارة مجمّعة لدفعة كاملة. لا تمحُ علامات الدفعة إذا كنت تحتاج ملخصًا عنها.</p>
    </details>
    <p class="mt-3 leading-7">في مشروعك وثّق نوع الحقل ووحدة القياس ودقة الإدخال والتخزين والعرض وحدوده وطريقة وموضع التقريب، واختبر حدود العقد ونتائج السير من الإدخال إلى التقرير. إذا احتجت عقدًا مختلفًا، اختبر محلل الإدخال المناسب بدل تحويله إلى float قبل Decimal. الدقة 28 تكفي لهذه العينات الصغيرة فقط؛ قِس الحد المطلوب للمجموع قبل اختيارها ولا تعتبر Decimal وحده ضمانًا لعدم التقريب. لم نختر مخططًا أو نختبر API أو PostgreSQL أو تقريرًا فعليًا، ولا يعني الحساب وحده دقة جهاز القياس. <a href="#python-type-hints-lab" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص نوع الإدخال وقت التشغيل</a>.</p>
    <!-- reader-example-return:python-decimal-policy-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-unicode-search-proof">
    <h4 id="python-unicode-search-proof" class="text-lg font-black">مختبر Python: الكلمتان تظهران بنفس الشكل، ليش البحث لقى نتيجة واحدة؟</h4>
    <p class="mt-2 leading-7">قد يظهر اسم <strong>أداة</strong> للمستخدم بالشكل نفسه تقريبًا، لكن تمثيل الهمزة قد يكون محرفًا واحدًا <bdi dir="ltr"><code>U+0623</code></bdi>، أو ألفًا <bdi dir="ltr"><code>U+0627</code></bdi> متبوعة بعلامة الهمزة <bdi dir="ltr"><code>U+0654</code></bdi>. المقارنة النصية الخام قد تعتبرهما مختلفين. نفترض عقد بحث تدريبيًا يطابق الاسم كاملًا بعد التطبيع القياسي <bdi dir="ltr">NFC</bdi>، مع الإبقاء على الاسم الأصلي والبحث عن المعرّف المطابق حرفيًا. ليس هذا قرارًا عامًا لكل بحث عربي أو حقل معرّف. وفي عينة أسماء متعددة اللغات مستقلة، نفرّق بين lower وcasefold عندما يطلب عقد البحث تجاهل حالة الأحرف.</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>unicode_search_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python unicode_search_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). نولّد التمثيلين باستخدام chr حتى لا يتبدّل الكود بسبب الخط أو المحرّر، ونقارن عدد نقاط Unicode والقيم، لا عرض الحروف أو عدد الأشكال المرئية. الأمثلة أسماء ومعرّفات اصطناعية في الذاكرة، لا ملفات أو بيانات مستخدمين أو قاعدة بيانات.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · unicode_search_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تطبيع النص العربي">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from unicodedata import normalize

# Two canonically equivalent spellings of the same displayed label.
composed = chr(0x0623) + "داة"
decomposed = chr(0x0627) + chr(0x0654) + "داة"
wide_id = chr(0xFF22) + chr(0xFF28) + "-01"

def nfc(text):
    return normalize("NFC", text)

assert composed != decomposed and nfc(composed) == nfc(decomposed), "canonical equality"
assert len(composed) == 4 and len(decomposed) == 5
print("raw equal=False NFC equal=True codepoints=4/5")

records = [
    ("E-01", composed), ("E-02", decomposed), ("E-03", "اداة"),
    ("E-04", "معدة"), ("E-05", "معده"),
    ("BH-01", "Meter"), (wide_id, "Other meter"),
]
before = tuple(records)

def by_name(query):
    return [item_id for item_id, name in records if nfc(name) == nfc(query)]

def by_id(raw):
    return [name for item_id, name in records if item_id == raw]

for label, query, expected in [
    ("composed", composed, ["E-01", "E-02"]),
    ("decomposed", decomposed, ["E-01", "E-02"]),
    ("plain alif", "اداة", ["E-03"]),
    ("taa marbuta", "معدة", ["E-04"]),
    ("heh", "معده", ["E-05"]),
    ("empty", "", []),
]:
    actual = by_name(query)
    assert actual == expected, (label, actual)
    print(label + ":", actual)

assert normalize("NFKC", wide_id) == "BH-01"
for label, query, expected in [
    ("ascii id", "BH-01", ["Meter"]),
    ("wide id", wide_id, ["Other meter"]),
    ("lowercase id", "bh-01", []),
]:
    actual = by_id(query)
    assert actual == expected, (label, actual)
    print(label + ":", actual)
assert tuple(records) == before
print("NFKC would merge the two ID spellings; original rows unchanged")

# Independent name policy: case-insensitive matching, not ID equality.
international = [
    ("CAM-A", "Stra" + chr(0x00DF) + "e"),
    ("cam-a", "STRASSE"),
    ("CAFE-1", "Caf" + chr(0x00E9)),
    ("CAFE-2", "CAFE" + chr(0x0301)),
    ("CAFE-3", "CAFE"),
]
originals = tuple(international)

def lower_key(text):
    return nfc(text).lower()

def folded_key(text):
    return nfc(nfc(text).casefold())

def names(query, key):
    return [item_id for item_id, name in international if key(name) == key(query)]

for label, query, key, expected in [
    ("lower strasse", "STRASSE", lower_key, ["cam-a"]),
    ("folded strasse", "STRASSE", folded_key, ["CAM-A", "cam-a"]),
    ("folded accented", "CAF" + chr(0x00C9), folded_key, ["CAFE-1", "CAFE-2"]),
    ("folded plain", "CAFE", folded_key, ["CAFE-3"]),
]:
    actual = names(query, key)
    assert actual == expected, (label, actual)
    print(label + ":", actual)

for raw, expected in [("CAM-A", international[0][1]), ("cam-a", international[1][1])]:
    found = [name for item_id, name in international if item_id == raw]
    assert found == [expected], ("exact international ID", raw, found)
assert folded_key("CAM-A") == folded_key("cam-a")
assert tuple(international) == originals
print("Casefold would merge two exact IDs; source labels preserved")
print("Synthetic strings only; database collation and API NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الاسم والمعرّف كلٌ على حدة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>تمثيلا كلمة أداة: غير متساويين خامًا، ومتساويان بعد NFC؛ البحث بأحدهما يرجع <bdi dir="ltr">E-01, E-02</bdi> بالترتيب. هذان سجلان مختلفان رغم تطابق الاسم بعد التطبيع؛ لا ندمجهما.</li>
        <li>«اداة» دون همزة ترجع <bdi dir="ltr">E-03</bdi> فقط وفق هذا العقد. «معدة» ترجع <bdi dir="ltr">E-04</bdi>، و«معده» ترجع <bdi dir="ltr">E-05</bdi>، والبحث الفارغ لا يرجع شيئًا. NFC ليس حذف همزات أو تحويل تاء مربوطة إلى هاء.</li>
        <li>المعرّف <bdi dir="ltr">BH-01</bdi> والمعرّف ذو الحرفين العريضين التوافقيين <bdi dir="ltr">ＢＨ-01</bdi> مختلفان خامًا في عينة التدريب؛ NFKC يجعلهما متساويين. البحث الحرفي بالمعرّف يرجع كل اسم على حدة، و<strong>bh-01</strong> لا يطابقهما. اختيار سياسة تطبيع المعرّفات يحتاج قرارًا مستقلًا قبل التخزين أو التحقق من الفردية.</li>
        <li>في عينة مستقلة لأسماء متعددة اللغات، البحث عن STRASSE بعد lower يرجع cam-a فقط، بينما casefold يرجع CAM-A وcam-a؛ لأن الحرف ß يُطابق ss في سياسة تجاهل حالة الأحرف هذه. وNFC مع casefold يطابق تمثيلي CAFÉ، لكنه لا يحذف العلامة لتطابق CAFE. المعرّفان CAM-A وcam-a يبقيان مختلفين حرفيًا في العقد؛ لا نطبّق مفتاح بحث الأسماء عليهما ولا نغيّر النص الأصلي. هذه ليست قاعدة ترتيب أو مطابقة خاصة بكل لغة.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب تغييرًا مقصودًا:</strong> اجعل nfc ترجع النص الخام؛ يفشل فحص التمثيلين المتكافئين. أعدها ثم طبّق NFKC على طرفي مقارنة المعرّف؛ يفشل فحص <bdi dir="ltr">ascii id</bdi> لأن المعرّفين يطابقان نفس المدخل. جرّب أيضًا تحويل ة إلى ه داخل nfc؛ تتغير نتائج الأسماء وفق سياسة لم نعتمدها.</p>
    <p class="mt-2 leading-7">في مشروعك وثّق في <bdi dir="ltr"><code>docs/BACKEND_SETUP.md</code></bdi> أو عقد البحث معنى المساواة، طريقة التطبيع والحقول التي تطبق عليها وكيف تحافظ على القيمة الأصلية، وافحص الحالات بالمعرّفات الفعلية لا العدد فقط. لا تعمم سياسة البحث على معرّفات أو رموز اعتماد أو كلمات مرور. المثال لا يفحص الأشكال المشابهة بصريًا أو الحروف الخفية أو الترتيب والمطابقة الخاصة باللغة أو collation في PostgreSQL أو Django أو API. <a href="/learn/database-performance-engineering#db-literal-like-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع معنى الرموز في البحث بقاعدة البيانات عند الاتصال</a>.</p>
    <!-- reader-example-return:python-unicode-search-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-key-identity-proof">
    <h4 id="python-key-identity-proof" class="text-lg font-black">مختبر Python: خمس قيم دخلت القاموس، ليش بقيت ثلاث؟</h4>
    <p class="mt-2 leading-7">لو حولت صفوف واردة إلى قاموس باستخدام المعرّف كمفتاح قبل فحص نوعه، قد تدمج صفوفًا مختلفة بلا خطأ. في Python القيم <bdi dir="ltr"><code>True</code></bdi> و<bdi dir="ltr"><code>1</code></bdi> و<bdi dir="ltr"><code>1.0</code></bdi> متساوية في المقارنة ولها نفس التجزئة، فيتعامل القاموس معها كمفتاح واحد، ويستبدل القيمة عند الإسناد اللاحق. لكن النصين "1" و"01" مختلفان، ولا يتحولان تلقائيًا إلى أعداد.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>قبل التحقق</strong><p class="mt-1 text-sm leading-7">خمسة أزواج مفاتيح وقيم: True، 1، 1.0، "1"، "01". بناء dict مباشرة يخفي ثلاثة مدخلات رقمية/منطقية خلف مفتاح واحد.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>عقد المثال</strong><p class="mt-1 text-sm leading-7">المعرّف نص غير فارغ، مميز بدون تحويل ولا تكرار. الكمية أو المعرف العددي الفعلي في مشروع آخر يحتاج عقده الخاص.</p></div>
    </div>
    <p class="mt-2 leading-7">توقّع قبل التشغيل: كم مفتاحًا يبقى؟ لأي قيمة يشير المفتاح True في القاموس؟ هل النص "01" يبقى مختلفًا عن "1"؟ في العينة نفصل فحص نوع المعرّف والتكرار قبل اعتماد الخريطة، ونرجع خريطة فارغة مع سبب رفض واضح إذا خالف أي زوج العقد.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>key_identity_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python key_identity_lab.py</code></bdi> (Python 3.11+). تستخدم التجربة بيانات اصطناعية في الذاكرة فقط؛ لا استيراد أو اتصال أو حفظ.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا عُطلت التأكيدات بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · key_identity_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تصادم مفاتيح Python">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

rows = [(True, "flag"), (1, "integer"), (1.0, "decimal"),
        ("1", "text"), ("01", "padded")]
naive = dict(rows)
assert True == 1 == 1.0
assert len(naive) == 3
assert naive[True] == naive[1] == naive[1.0] == "decimal"
assert naive["1"] == "text" and naive["01"] == "padded"
print("mixed keys: 5 input pairs, 3 dictionary entries")
print("True/1/1.0:", naive[1])
print("text IDs:", naive["1"], naive["01"])

def index_text_ids(pairs):
    # Small fixture; each pair already has exactly two fields.
    result = {}
    if not pairs:
        return "EMPTY", {}
    for key, value in pairs:
        if type(key) is not str or not key:
            return "INVALID_ID", {}
        if key in result:
            return "DUPLICATE_ID", {}
        result[key] = value
    return "READY", result

CASES = [
    ("two texts", rows[3:], ("READY", {"1": "text", "01": "padded"})),
    ("mixed", rows, ("INVALID_ID", {})),
    ("boolean", [(True, "flag")], ("INVALID_ID", {})),
    ("numeric", [(1, "integer")], ("INVALID_ID", {})),
    ("float", [(1.0, "decimal")], ("INVALID_ID", {})),
    ("blank", [("", "blank")], ("INVALID_ID", {})),
    ("duplicate", [("01", "first"), ("01", "second")], ("DUPLICATE_ID", {})),
    ("empty", [], ("EMPTY", {})),
]
for label, data, expected in CASES:
    answer = index_text_ids(data)
    assert answer == expected, (label, answer)
    print(label + ": " + answer[0] + ", returned=" + str(len(answer[1])))
print("Synthetic pairs only; API, authorization and storage NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف أثر التصادم وفحص المعرّف</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>dict الخام فيه 3 مفاتيح من 5 أزواج. البحث بـTrue أو 1 أو 1.0 يعطي decimal، وخسرنا القيمتين flag وinteger من الخريطة. هذا تشخيص خطأ الطريقة، وليس قاعدة لتسوية المعرّفات.</li>
        <li>النصان "1" و"01" يعطيان READY بقاموس فيه مفتاحان وقيمتان؛ لا ندمجهما بتحويلهما إلى عدد.</li>
        <li>المنطقي والعدد الصحيح والعشري والنص الفارغ والمدخل المختلط تُرفض حسب العقد. تكرار "01" يرجع DUPLICATE_ID، والقائمة الفارغة EMPTY. لا رجوع جزئي في هذه العينة.</li>
      </ul>
      <p class="mt-2 leading-7">غيّر الشرط بحيث يسمح بأنواع أعداد مفاتيح القاموس، أو احذف فحص التكرار في نسخة مستقلة. الحالات السلبية تكشف الخطأ حتى إذا اشتغل التحويل بلا استثناء. فحص النوع وحده لا يثبت أن المعرّف يخص الكيان الصحيح أو أنه مسموح للمستخدم.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> سجّل نوع المعرّف من العقد، وما إذا كان النص حافظًا على الأصفار، وكيف تتحقق من التكرار قبل تحويل الصفوف لخريطة. افصل نتيجة القراءة عن قرار الربط والكتابة. هذه عينة تفترض شكل الأزواج معروفًا وتفحص المعرّف فقط، لا تحقق صلاحيات أو قاعدة بيانات أو API. سجّل ما نفّذته فعلًا أو «لم يُنفّذ».</p>
    <a href="/learn/relational-erd-design" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع المعرّفات والعلاقات في ERD</a>
    <!-- reader-example-return:python-key-identity-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-csv-roundtrip-proof">
    <h4 id="python-csv-roundtrip-proof" class="text-lg font-black">مختبر Python: ملف CSV فيه أربعة أسطر، قديش فيه سجلات؟</h4>
    <p class="mt-2 leading-7">نفترض تصديرًا تدريبيًا لسجلّي ملاحظات من مشروع BorrowHub. المعرّف حقل نصي، والملاحظة تقبل الفاصلة وعلامة الاقتباس وكسر السطر والنص العربي أو النص الفارغ. حسب عقد هذه العينة الأعمدة <bdi dir="ltr"><code>id,note</code></bdi> بالترتيب، المعرّف غير فارغ وفريد، والترميز UTF-8. قيمة الملاحظة الفارغة نص فارغ وليست قيمة مجهولة أو حقلًا ناقصًا. لو مشروعك يميّز بينهما، لازم توثّق كيف يمثل الفرق.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> كم سجلًا يقرأ تقسيم الملف إلى أسطر ثم تقسيم كل سطر عند الفاصلة؟ وهل نجاح عدد السجلات والأعمدة يكفي للحكم إن الملاحظة بالمعرّف <bdi dir="ltr">00017</bdi> بقيت كما هي؟</p>
    <p class="mt-2 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>csv_roundtrip_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python csv_roundtrip_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi>). نولّد البايتات في الذاكرة باستخدام مكتبة Python القياسية csv، ونقرأها بالترميز المحدد مع <bdi dir="ltr"><code>newline=""</code></bdi> حتى يتولى القارئ معالجة نهايات الأسطر. لا نقرأ ملفات جهازك ولا نكتب قاعدة بيانات. القارئ يتحقق من قواعد CSV التي تستخدمها المكتبة، ثم من رأس/شكل/معرّف السجل وفق عقد التدريب.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · csv_roundtrip_lab.py · UTF-8 / CSV</span><button class="copy-btn" type="button" aria-label="نسخ مختبر قراءة CSV">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import csv
from codecs import BOM_UTF8
from io import StringIO

HEADER = ["id", "note"]
ROWS = [
    ["00017", 'راجع, "القيمة"\\nسطر ثانٍ'],
    ["17", ""],
]

def encode(rows):
    out = StringIO(newline="")
    writer = csv.writer(out, lineterminator="\\r\\n")
    writer.writerow(HEADER)
    writer.writerows(rows)
    return out.getvalue().encode("utf-8")

def decode(payload, allow_bom=False):
    codec = "utf-8-sig" if allow_bom else "utf-8"
    text = payload.decode(codec, errors="strict")
    reader = csv.reader(StringIO(text, newline=""), strict=True)
    if next(reader, None) != HEADER:
        raise ValueError("header")
    rows = list(reader)
    if any(len(row) != len(HEADER) for row in rows):
        raise ValueError("column count")
    ids = [row[0] for row in rows]
    if not all(ids) or len(set(ids)) != len(ids):
        raise ValueError("id")
    return rows

payload = encode(ROWS)
physical = payload.decode("utf-8").splitlines()
naive = [line.split(",") for line in physical[1:]]
assert len(physical) == 4 and len(naive) == 3
assert len(naive[0]) == 3
print("physical lines=4; naive records=3, first width=3")

parsed = decode(payload)
assert parsed == ROWS, "exact values"
assert len(parsed) == 2 and all(len(row) == 2 for row in parsed)
assert [row[0] for row in parsed] == ["00017", "17"]
assert int(parsed[0][0]) == int(parsed[1][0])
assert parsed[0][1].count("\\n") == 1 and parsed[1][1] == ""
print("CSV records=2, columns=2; exact Arabic/quote/newline/empty")
print("IDs: 00017 and 17 distinct as text")

# Shape alone cannot confirm the expected content.
truncated = [["00017", 'راجع, "القيمة"'], ["17", ""]]
same_shape = decode(encode(truncated))
assert len(same_shape) == len(parsed)
assert [len(row) for row in same_shape] == [2, 2]
assert same_shape != parsed, "content mismatch"
print("same record/column counts, truncated note: content mismatch")

for label, invalid in [
    ("duplicate header", b"id,id\\r\\n00017,x\\r\\n"),
    ("short row", b"id,note\\r\\n00017\\r\\n"),
    ("extra column", b"id,note\\r\\n00017,x,y\\r\\n"),
    ("duplicate id", b"id,note\\r\\n17,x\\r\\n17,y\\r\\n"),
    ("unclosed quote", b'id,note\\r\\n00017,"open\\r\\n'),
    ("invalid UTF-8", b"id,note\\r\\n17,\\xff\\r\\n"),
]:
    try:
        decode(invalid)
    except (ValueError, csv.Error):
        print(label + ": rejected")
    else:
        raise AssertionError("accepted invalid: " + label)

# DictReader maps columns; strict=True does not validate the schema.
def as_dict(payload):
    return list(csv.DictReader(StringIO(payload.decode("utf-8"),
                                        newline=""), strict=True))

duplicate_labels = b"id,id\\r\\n00017,x\\r\\n"
missing_note = b"id,note\\r\\n00017\\r\\n"
extra_note = b"id,note\\r\\n00017,x,y\\r\\n"
empty_note = b"id,note\\r\\n00017,\\r\\n"
assert as_dict(duplicate_labels) == [{"id": "x"}]
assert as_dict(missing_note) == [{"id": "00017", "note": None}]
assert as_dict(extra_note) == [{"id": "00017", "note": "x", None: ["y"]}]
assert as_dict(empty_note) == [{"id": "00017", "note": ""}]
assert decode(empty_note) == [["00017", ""]]
print("DictReader duplicate label: earlier cell lost")
print("DictReader short row: None, not empty text")
print("DictReader extra field: None key contains y")
print("Valid empty note: exact empty string")

# Two explicit format policies: strict header, or an optional initial BOM.
with_bom = BOM_UTF8 + payload
for label, candidate, allow in [
    ("BOM under strict header", with_bom, False),
    ("two initial BOMs", BOM_UTF8 + with_bom, True),
    ("BOM inside header", b"id," + BOM_UTF8 + b"note\\r\\n17,x\\r\\n", True),
]:
    try:
        decode(candidate, allow_bom=allow)
    except ValueError as error:
        assert str(error) == "header", (label, str(error))
        print(label + ": rejected")
    else:
        raise AssertionError("accepted invalid: " + label)

assert decode(with_bom, allow_bom=True) == ROWS
assert decode(payload, allow_bom=True) == ROWS
print("optional initial BOM: both encodings preserve exact rows")

marked = [["00017", "A" + chr(0xFEFF) + "B"], ["17", ""]]
marked_bytes = BOM_UTF8 + encode(marked)
assert decode(marked_bytes, allow_bom=True) == marked
assert marked_bytes.count(BOM_UTF8) == 2
assert with_bom == BOM_UTF8 + payload
print("interior U+FEFF preserved; no global character replacement")
assert decode(payload) == ROWS
print("Original bytes retained; spreadsheet, database and API NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف عدد السجلات ومعنى الحقول الأصلية</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>التقسيم الخام:</strong> 4 أسطر مرئية (منها الرأس)، فيحسب 3 سجلات بدل 2، ويقسم أول سطر بيانات إلى 3 أعمدة بدل 2. الملاحظة تمتد على سطرين لكن هي حقل واحد.</li>
        <li><strong>قارئ CSV:</strong> سجلان، عمودان لكل سجل، والمعرّفان <bdi dir="ltr">00017</bdi> و<bdi dir="ltr">17</bdi> يبقيان نصّين مختلفين. قيمة الملاحظة العربية وعلامتا الاقتباس والفاصلة والسطر الجديد والنص الفارغ تطابق الأصل. تحويل المعرّفين إلى int يزيل الفرق بينهما.</li>
        <li><strong>شكل صحيح، محتوى مختلف:</strong> نولّد عينة بنفس عدد السجلات والأعمدة لكن نحذف السطر الثاني من الملاحظة. القارئ يقبل الشكل، بينما مقارنة القيمة بالمعرّف تفشل؛ ما نعتبر التصدير مطابقًا من العدّ وحده.</li>
        <li><strong>مدخلات غير مقبولة:</strong> رأس مكرر، حقل ناقص، حقل إضافي، معرّف مكرر، اقتباس غير مغلق، أو UTF-8 غير صالح. يُرفض كل مدخل في هذا المختبر، ولا يُستبدل النص غير القابل للفك بعلامات استفهام. هذا عقد مصطنع محدود وليس محللًا أمنيًا لجميع ملفات CSV.</li>
        <li><strong>تحويل الأعمدة إلى قاموس ليس تحققًا من العقد:</strong> حتى مع <bdi dir="ltr"><code>strict=True</code></bdi>، أعاد DictReader من رأس id,id وسجل 00017,x قاموسًا فيه id=x فقط؛ فقدنا الخانة الأولى. السجل القصير يعطي note=None، والسجل ذو الحقل الزائد يضع y تحت مفتاح None. أما السجل الصحيح 00017, فيعطي note نصًا فارغًا. كل هذه المدخلات قبلها DictReader، لكن decode ترفض الثلاثة المخالفة وتقبل النص الفارغ الصحيح. افحص الرأس وعرض كل صف قبل اعتماد القاموس، ولا تعتبر None في صف قصير قيمة مجهولة من المصدر.</li>
        <li><strong>علامة الترميز في أول الملف (BOM):</strong> بايتات UTF-8 نفسها مع علامة بداية تجعل القارئ بالترميز utf-8 يستعيد محرف U+FEFF قبل id، فيفشل الرأس المطابق حرفيًا. إذا كان عقد المستلم يسمح صراحة بعلامة واحدة أول الملف، استخدم <bdi dir="ltr"><code>utf-8-sig</code></bdi> الذي يستعيد نفس السجلين مع العلامة أو بدونها. علامتان في البداية أو علامة داخل الرأس تظل مرفوضة. الملاحظة الاصطناعية A ثم U+FEFF ثم B بقيت مطابقة للأصل؛ حذف كل U+FEFF من النص يغيّر القيمة. لا تفترض أن كل مستهلك يقبل BOM أو أن هذه العلامة مسموحة في المعرّفات.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في مشروعك وثّق في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> أو وثيقة التصدير الرأس والترميز وهل يسمح بعلامة بداية BOM والفاصل ونوع المعرّف ومعنى النص الفارغ، ثم افحص بايتات التصدير الفعلي وقارئه المطلوب. حتى لو نجح قارئ Python، فتح الملف في برنامج جداول قد يغيّر عرض المعرّف أو يفسر الخلايا بطريقة مختلفة؛ لم نفحص برنامج جداول أو معادلات الخلايا أو كتابة ملف فعلي أو استيراد قاعدة بيانات أو عقد API. سجّل كل فحص منفصلًا أو «لم يُنفّذ». مثال قابل للنسخ، ليس ملف تنزيل مستقلًا. <a href="/learn/production/18#release-csv-id-preview" class="inline-flex min-h-[44px] items-center font-bold underline">راجع قرار الإصدار وفحص CSV في محاضرة 18 عند الاتصال</a>.</p>
    <!-- reader-example-return:python-csv-roundtrip-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-csv-literal-cells-proof">
    <h4 id="python-csv-literal-cells-proof" class="text-lg font-black">مختبر Python: الاقتباس حافظ على نص CSV، هل يحدّد نوع الخلية؟</h4>
    <p class="mt-2 leading-7">نفترض تصدير ملاحظات تدريبية. المعرّف <bdi dir="ltr"><code>00017</code></bdi> يجب أن يبقى نصًا، والملاحظة <bdi dir="ltr"><code>=1+1</code></bdi> نص حرفي بريء أراد الطالب الاحتفاظ به، وليس طلب حساب. علامات الاقتباس في CSV تضبط حدود الحقول؛ لا تعطي الخلية نوعًا نصيًا ملزمًا لكل برنامج جداول.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> هل يتغيّر النص الذي يستعيده قارئ Python إذا وضعنا اقتباسًا حول كل حقل؟ وهل فحص القارئ وحده يكشف إذا عرض برنامج الجداول الملاحظة كنص أو كصيغة؟</p>
    <p class="mt-2 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>csv_literal_cells_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python csv_literal_cells_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>). نولّد CSV في الذاكرة بطريقتين ثم نستعيد نفس الحقول بمكتبة csv. لا نفتح جدول بيانات ولا ننفّذ صيغًا ولا نكتب ملفًا حقيقيًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · csv_literal_cells_lab.py · CSV field values</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الخلايا النصية في CSV">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import csv
import io

rows = [("00017", "=1+1"), ("17", "note")]
formats = [("minimal", csv.QUOTE_MINIMAL), ("quote-all", csv.QUOTE_ALL)]
exports = {}
for name, mode in formats:
    stream = io.StringIO(newline="")
    writer = csv.writer(stream, quoting=mode)
    writer.writerows(rows)
    raw = stream.getvalue()
    exports[name] = raw
    parsed = [tuple(row) for row in csv.reader(io.StringIO(raw))]
    assert parsed == rows
    print(name, repr(parsed[0]))

assert exports["minimal"] != exports["quote-all"]
assert '"00017","=1+1"' in exports["quote-all"]
print("Both preserve IDs and formula-looking text as CSV values")
print("Spreadsheet display and formula handling NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">شوف شو ثبت وشو لسه ما فحصناه</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 leading-7">
        <li>التمثيلان النصّيان مختلفان، لكن القارئ يرجع نفس المعرّف والملاحظة بالحرف، حتى مع اقتباس جميع الحقول.</li>
        <li>هذا لا يثبت أن برنامج جداول سيعرض المعرّف مع الأصفار أو أن الملاحظة ستبقى نصًا بدل تفسيرها كصيغة. الاقتباس وحده لا يكفي لإثبات المعالجة الآمنة في برنامج الجداول.</li>
        <li>لو عقد الملف تبادل بيانات نصية، قارن الأصل بالحقول المقروءة. لو المطلوب عرض بشري في جدول، اختبر مسار الاستيراد/نوع الخلية في البرنامج المحدد بعينات تدريبية بريئة. لا تغيّر الحقول الأصلية أو تضيف بادئات بصمت لمجرد أن العرض تغيّر؛ وثّق أي تحويل مخصص للتصدير وحدوده.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7"><strong>دليل مشروعك:</strong> وثّق صيغة التصدير والقارئ المقصود وإصداره وإعداد الاستيراد، والمعرّف والملاحظة المتوقّعة كنص، وما ظهر ونوع الخلية إن كان مطلوبًا. إذا ما فحصت برنامج الجداول سجّل «لم يُنفّذ». استخدم بيانات اصطناعية فقط ولا تفعّل محتوى خارجيًا من ملفات غير موثوقة. هذه تجربة حقول CSV لا فحص أمان أو جدول بيانات أو استيراد قاعدة بيانات حقيقي. <a href="#python-csv-roundtrip-proof" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لفحص السجلات والحقول</a> · <a href="https://support.microsoft.com/en-us/excel/get-started/import-or-export-text-txt-or-csv-files" target="_blank" rel="noopener noreferrer" class="underline">مرجع إعداد استيراد CSV في Excel</a> · <a href="https://community.owasp.org/attacks/CSV_Injection" target="_blank" rel="noopener noreferrer" class="underline">مرجع OWASP لحدود معالجة صيغ CSV</a>. مثال قابل للنسخ وليس ملف تنزيل مستقلًا.</p>
    <!-- reader-example-return:python-csv-literal-cells-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-csv-null-contract-proof">
    <h4 id="python-csv-null-contract-proof" class="text-lg font-black">مختبر CSV: القيمة المجهولة والنص الفارغ صاروا نفس الخانة</h4>
    <p class="mt-2 leading-7">نفترض ملاحظات تدريبية فيها أربع حالات: قيمة مجهولة في المصدر (None)، نص فارغ مقصود، نص حرفي NULL، وملاحظة عربية. عقد هذه العينة يطلب استعادة الفرق بين القيمة المجهولة والنص الفارغ حرفيًا مع المعرّف. قارئ CSV يرجع حقولًا نصية؛ إذا طبعنا None بالطريقة الافتراضية في Python تصبح خانة فارغة مثل النص الفارغ. صحة عدد الأعمدة والصفوف لا تضمن استعادة المعنى.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تمثيل بلا حالة للحقل</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">id,note
E-01,
E-02,
E-03,NULL</pre><p>القيمتان الأوليان صارتا خانتين فارغتين، وما بنقدر نعرف الأصل منهما.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>عقد صريح بثلاثة أعمدة</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">id,note_present,note
E-01,0,
E-02,1,
E-03,1,NULL</pre><p>0 تعني مجهولة مع خانة نص فارغة، و1 تعني نصًا معلومًا حتى لو كان فارغًا. النص الحرفي NULL يبقى نصًا.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>csv_null_contract_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python csv_null_contract_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>). نولّد ونقرأ بايتات UTF-8 في الذاكرة. نختار في هذا العقد حقل حالة صريحًا حتى يستطيع القارئ استعادة النوع؛ ليست هذه قاعدة لكل CSV ولا نقول إن المصدر الحقيقي يحوي SQL NULL. الصف الغائب أو الناقص ليس قيمة مجهولة تلقائيًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · csv_null_contract_lab.py · nullable text</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد القيم المجهولة في CSV">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import csv
import io

rows = [("E-01", None), ("E-02", ""), ("E-03", "NULL"), ("E-04", "ملاحظة")]

def write(header, records):
    stream = io.StringIO(newline="")
    writer = csv.writer(stream)
    writer.writerow(header)
    writer.writerows(records)
    return stream.getvalue().encode("utf-8")

def read(raw):
    stream = io.StringIO(raw.decode("utf-8"), newline="")
    return list(csv.reader(stream, strict=True))

plain = read(write(["id", "note"], rows))
assert plain[1][1] == plain[2][1] == ""
assert plain[3][1] == "NULL"
print("plain:", repr(plain[1:4]))

def encode(records):
    return write(["id", "note_present", "note"], [
        (item, "0" if note is None else "1", "" if note is None else note)
        for item, note in records
    ])

def decode(raw):
    table = read(raw)
    if not table or table[0] != ["id", "note_present", "note"]:
        raise ValueError("HEADER")
    seen, decoded = set(), []
    for fields in table[1:]:
        if len(fields) != 3:
            raise ValueError("WIDTH")
        item, present, note = fields
        if not item or item in seen:
            raise ValueError("ID")
        if present not in ("0", "1"):
            raise ValueError("FLAG")
        if present == "0" and note != "":
            raise ValueError("CONTRADICTORY")
        seen.add(item)
        decoded.append((item, None if present == "0" else note))
    return decoded

raw = encode(rows)
restored = decode(raw)
assert restored == rows
print("restored:", repr(restored))

bad_cases = [
    ("unknown-flag", [["E-01", "2", ""]], "FLAG"),
    ("contradictory", [["E-01", "0", "text"]], "CONTRADICTORY"),
    ("missing-column", [["E-01", "1"]], "WIDTH"),
    ("duplicate-id", [["E-01", "1", ""], ["E-01", "0", ""]], "ID"),
]
for label, records, expected in bad_cases:
    try:
        decode(write(["id", "note_present", "note"], records))
    except ValueError as exc:
        assert str(exc) == expected, label
        print(label, expected)
    else:
        raise AssertionError(label + " unexpectedly accepted")
# Valid individual rows are not proof of a complete, correctly ordered file.
# Compare with an independently agreed reference for this synthetic exercise.
def compare_scope(decoded, reference):
    if reference is None:
        raise ValueError("REFERENCE_UNKNOWN")
    reference_keys = [item for item, _ in reference]
    if not all(reference_keys) or len(set(reference_keys)) != len(reference_keys):
        raise ValueError("REFERENCE_ID")
    actual, expected = dict(decoded), dict(reference)
    missing = sorted(set(expected) - set(actual))
    extra = sorted(set(actual) - set(expected))
    if missing or extra:
        order = "NOT_COMPARABLE"
    else:
        order = "MATCH" if [k for k, _ in decoded] == [k for k, _ in reference] else "MISMATCH"
    wrong = sorted(k for k in actual.keys() &amp; expected.keys() if actual[k] != expected[k])
    return missing, extra, order, wrong

scope_cases = [
    ("complete", rows, ([], [], "MATCH", [])),
    ("missing", [rows[0], *rows[2:]],
     (["E-02"], [], "NOT_COMPARABLE", [])),
    ("same count replacement", [rows[0], ("E-99", ""), *rows[2:]],
     (["E-02"], ["E-99"], "NOT_COMPARABLE", [])),
    ("extra", [*rows, ("E-99", None)],
     ([], ["E-99"], "NOT_COMPARABLE", [])),
    ("reordered", [rows[1], rows[0], *rows[2:]],
     ([], [], "MISMATCH", [])),
    ("swapped values", [("E-01", ""), ("E-02", None), *rows[2:]],
     ([], [], "MATCH", ["E-01", "E-02"])),
    ("header only", [], (["E-01", "E-02", "E-03", "E-04"], [], "NOT_COMPARABLE", [])),
]
for label, records, expected in scope_cases:
    decoded = decode(encode(records))  # All rows satisfy the field contract.
    actual = compare_scope(decoded, rows)
    assert actual == expected, (label, actual)
    missing, extra, order, wrong = actual
    print(f"{label}: missing={missing}; extra={extra}; order={order}; wrong-values={wrong}")

# The comparison itself needs a usable independent reference.
reference_cases = [
    ("unknown reference", None, "REFERENCE_UNKNOWN"),
    ("duplicate reference", [rows[0], rows[0]], "REFERENCE_ID"),
    ("conflicting reference", [rows[0], ("E-01", "")], "REFERENCE_ID"),
    ("blank reference id", [("", None)], "REFERENCE_ID"),
]
for label, reference, expected in reference_cases:
    try:
        compare_scope(restored, reference)
    except ValueError as exc:
        assert str(exc) == expected, (label, str(exc))
        print(label, expected)
    else:
        raise AssertionError(label + " unexpectedly comparable")
empty = decode(encode([]))
assert compare_scope(empty, []) == ([], [], "MATCH", [])
print("known empty reference: MATCH for empty file")
actual = compare_scope(restored, [])
assert actual == ([], ["E-01", "E-02", "E-03", "E-04"], "NOT_COMPARABLE", [])
print("known empty reference: extra four IDs for nonempty file")
print("Spreadsheet, actual import and database NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف القيم المستعادة والسبب في رفض العينة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 leading-7">
        <li>القارئ العادي استعاد النص الفارغ للمعرّفين E-01 وE-02 رغم أن الأول None والثاني فارغ مقصود. لا يمكن حل الالتباس من الخانة نفسها.</li>
        <li>العقد المضاف يعيد الأربع قيم كما كانت: None و"" و"NULL" والملاحظة العربية، مع نفس المعرفات والترتيب. لا يستخدم كلمة NULL كعلامة سرية قد تكون نصًا فعليًا.</li>
        <li>القيمة 2 في عمود الحالة تُرفض، و0 مع نص غير فارغ تُرفض بسبب التناقض. العمود الناقص أو المعرّف المتكرر يُرفض بدل افتراض قيمة. رفض هذه الحالات لا يعني أن كل ملف مستورد صحيح أو أن قائمة كاملة موجودة.
        <li><strong>فحص النطاق والقيم بعد قبول الصفوف:</strong> ملف بأربعة صفوف صالحة للعقد قد يحذف E-02 ويضيف E-99؛ العدد نفسه لا يثبت نفس المعرّفات. رأس فقط لا يعني أن المصدر فارغ: في المرجع المستقل أربع سجلات وكلها غائبة من التصدير. عند اختلاف المجموعة، مقارنة الترتيب NOT_COMPARABLE. حتى مع نفس المجموعة والترتيب قد نبدّل None والنص الفارغ بين E-01 وE-02؛ نكتشف القيم الخاطئة لكل معرّف بدل مقارنة مجموعة القيم وحدها. الترتيب مطلوب في عقد هذه العينة فقط.</li>
        <li><strong>قبل المقارنة:</strong> المرجع الغائب (None) ليس قائمة فارغة مؤكدة. والتكرار في المرجع، حتى لو تساوت القيم، أو وجود معرّف فارغ يجعله غير صالح لهذا العقد؛ تحويله إلى <bdi dir="ltr"><code>dict</code></bdi> أولًا قد يخفي التكرار ويختار آخر قيمة. نوقف المقارنة مع مرجع غائب أو غير صالح، ولا نحذف صفًا أو نخمّن القيمة. إذا كان المرجع معلومًا وفارغًا فعلًا، فالملف ذو الرأس فقط يطابقه، بينما أربعة معرّفات زائدة لا تطابقه.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> وثّق هل الحقل مجهول أو فارغ أو غير موجود في سجل أصلًا، وكيف يمثل ذلك في ملف التبادل وفق العقد المعتمد. اختبر بايتات المصدر والقارئ المقصود، ومعرّفات الصفوف والقيم والأنواع المتوقعة والمرصودة. استخرج قائمة المعرفات/القيم المتوقعة من مرجع مستقل موثوق، لا من الصفوف الواردة؛ إذا غاب المرجع فلا تعتبره قائمة فارغة ولا تعتبر قبول شكل الملف دليل اكتمال أو ترتيب؛ وثّق مصدر المرجع وصلاحيته قبل المقارنة؛ لو كان مستهلك قديم يعتمد رأسًا من عمودين، راجع التوافق قبل تغييره. المثال محلي في الذاكرة، لا ملف مشروع أو برنامج جداول أو استيراد قاعدة بيانات حقيقي أو فحص أمان شامل. سجّل «لم يُنفّذ» لما لم تختبره. <a href="#python-csv-roundtrip-proof" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لفحص السجلات والحقول</a> · <a href="https://docs.python.org/3.11/library/csv.html#csv.writer" class="underline">مرجع Python لكتابة CSV</a>. مثال للنسخ وليس ملف تنزيل مستقلًا.</p>
    <!-- reader-example-return:python-csv-null-contract-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-iterator-validation-proof">
    <h4 id="python-iterator-validation-proof" class="text-lg font-black">مختبر Python: التحقق نجح، ليش ما ظل ولا صف للعرض؟</h4>
    <p class="mt-2 leading-7">إذا كانت البيانات قائمة يمكن الرجوع إليها، لكن المولّد (generator) في Python مصدر أحادي المرور: كل قراءة تستهلك العنصر التالي. في مثال BorrowHub الاصطناعي نريد تجهيز دفعة صغيرة من معرّفات وكميات صحيحة قبل عرضها. إذا مرّرنا المولّد إلى <code dir="ltr">all()</code> ثم قرأناه مرة ثانية، لا نسترجع تلقائيًا نفس الصفوف. قد يفرغ كليًا عند النجاح، أو تبقى عناصر لم يتحقق منها أصلًا بعد أول مخالفة. كذلك <code dir="ltr">all([])</code> ترجع True؛ هذا لا يعني أن دفعة فارغة صالحة حسب عقدنا.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>iterator_validation_lab.py</code></bdi> إلى مجلد تدريب جديد وشغّل <code dir="ltr">python3 iterator_validation_lab.py</code> (Python 3، مكتبات قياسية فقط). افترض عقدًا محددًا: دفعة من 1 إلى 3 صفوف زوجية ثابتة الشكل في هذه العينة، كمية int موجبة لا تشمل bool. نحتفظ بلقطة محدودة من الصفوف غير القابلة للتغيير في التجربة الأولى؛ إذا ظهرت رابعة نرفض الدفعة بدل قصّها بصمت. في التجربة الثانية يعيد المصدر استخدام قائمة واحدة لكل صف: توقّع ماذا ستحتوي قائمة المراجع بعد آخر قراءة، وهل ستظل كمية الصفر مرئية. لا نقرأ المصدر كاملًا بلا حد، ولا نجري أي كتابة عند قبول الدفعة. في جزء مستقل نراقب حدث تنظيف في finally لمولّد يملكه المستدعي: توقّع هل يحدث عند اكتمال القراءة، وعند الوصول إلى الحد قبل نفاد المصدر، وعند خطأ القراءة أو المستدعي. أخيرًا نقارن سياقين من <bdi dir="ltr"><code>@contextmanager</code></bdi> يسجّلان الخطأ ويُنهيان التنظيف: هل الوصول للسطر التالي بعد with يعني أن الدفعة جاهزة؟</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · iterator_validation_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التحقق من المولّد">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from itertools import islice
from contextlib import closing

def source(rows, seen):
    for row in rows:
        seen.append(row[0])
        yield row

def valid(row):
    return type(row[1]) is int and row[1] &gt; 0

def two_pass(rows):
    seen = []
    stream = source(rows, seen)
    ok = all(valid(row) for row in stream)
    remainder = list(stream)
    return ok, remainder, seen

GOOD = [("BH-01", 2), ("BH-02", 1), ("BH-03", 4)]
BAD = [("BH-01", 2), ("BH-02", 0), ("BH-03", 4)]

assert two_pass(GOOD) == (True, [], ["BH-01", "BH-02", "BH-03"])
print("all valid: True, second pass=[]")
assert two_pass(BAD) == (False, [("BH-03", 4)], ["BH-01", "BH-02", "BH-03"])
print("invalid middle: False, remainder=BH-03 (not a validated batch)")
assert two_pass([]) == (True, [], [])
print("empty: all=True, no input rows")

LIMIT = 3
def prepare(stream):
    # Read at most LIMIT + 1 rows, not an unbounded list.
    rows = list(islice(stream, LIMIT + 1))
    if len(rows) &gt; LIMIT:
        return "TOO_MANY", []
    if not rows:
        return "EMPTY", []
    if not all(valid(row) for row in rows):
        return "INVALID", []
    return "READY", rows

CASES = [
    ("one", GOOD[:1], ("READY", GOOD[:1]), ["BH-01"]),
    ("exact limit", GOOD, ("READY", GOOD), ["BH-01", "BH-02", "BH-03"]),
    ("empty", [], ("EMPTY", []), []),
    ("bad middle", BAD, ("INVALID", []), ["BH-01", "BH-02", "BH-03"]),
    ("boolean", [("BH-01", True)], ("INVALID", []), ["BH-01"]),
    ("too many", GOOD + [("BH-04", 1), ("BH-05", 1)],
     ("TOO_MANY", []), ["BH-01", "BH-02", "BH-03", "BH-04"]),
]
for name, rows, expected, expected_reads in CASES:
    seen = []
    result = prepare(source(rows, seen))
    assert result == expected, (name, result)
    assert seen == expected_reads, (name, seen)
    print(name + ": " + result[0] + ", returned=" + str(len(result[1])) +
          ", read=" + str(len(seen)))
# Separate fixture: the producer reuses one mutable row buffer.
def reused_source(rows, seen):
    row = [None, None]
    for item_id, quantity in rows:
        row[:] = [item_id, quantity]
        seen.append(item_id)
        yield row

seen = []
status, retained = prepare(reused_source(BAD, seen))
assert seen == ["BH-01", "BH-02", "BH-03"]
assert status == "READY"  # Intended demonstration of a false acceptance.
assert retained == [["BH-03", 4]] * 3
assert retained[0] is retained[1] is retained[2]
print("reused buffer: READY but all three rows alias BH-03=4")
late = [tuple(row) for row in retained]
assert late == [("BH-03", 4)] * 3
print("copy after collection: BH-03=4 three times, zero lost")

def prepare_scalar_rows(stream):
    # Capture each known scalar pair before requesting the next row.
    return prepare(tuple(row) for row in stream)

for name, rows, expected, expected_reads in CASES:
    seen = []
    result = prepare_scalar_rows(reused_source(rows, seen))
    assert result == expected, ("snapshot " + name, result)
    assert seen == expected_reads, ("snapshot " + name, seen)
    print("snapshot " + name + ": " + result[0] +
          ", returned=" + str(len(result[1])) + ", read=" + str(len(seen)))

# Separate lifecycle fixture: events represent opening and cleanup,
# not an actual file or database connection.
def managed_source(rows, seen, events, fail_at=None):
    events.append("open")
    try:
        for row in rows:
            if len(seen) == fail_at:
                raise OSError("synthetic read failure")
            seen.append(row[0])
            yield row
    finally:
        events.append("release")

seen, events = [], []
with closing(managed_source(GOOD, seen, events)) as stream:
    complete = prepare(stream)
    assert complete == ("READY", GOOD)
    assert events == ["open", "release"]  # Read to exhaustion.
assert events == ["open", "release"] and seen == ["BH-01", "BH-02", "BH-03"]
print("exhausted: cleanup before leaving with, 3 rows read")

oversized = GOOD + [("BH-04", 1), ("BH-05", 1)]
seen, events = [], []
with closing(managed_source(oversized, seen, events)) as stream:
    rejected = prepare(stream)
    assert rejected == ("TOO_MANY", [])
    assert events == ["open"]  # Still suspended at BH-04.
assert events == ["open", "release"]
assert seen == ["BH-01", "BH-02", "BH-03", "BH-04"]
print("bounded reject: open inside with, released on exit; 4/5 rows read")

seen, events, outcome, error = [], [], None, None
try:
    with closing(managed_source(GOOD, seen, events, fail_at=1)) as stream:
        outcome = prepare(stream)
except OSError as exc:
    error = str(exc)
assert outcome is None and error == "synthetic read failure"
assert seen == ["BH-01"] and events == ["open", "release"]
print("producer failure: error propagated, 1 row read, released, no result")

seen, events, error = [], [], None
try:
    with closing(managed_source(GOOD, seen, events)) as stream:
        first = next(stream)
        assert first == ("BH-01", 2) and events == ["open"]
        raise RuntimeError("synthetic caller failure")
except RuntimeError as exc:
    error = str(exc)
assert error == "synthetic caller failure"
assert seen == ["BH-01"] and events == ["open", "release"]
print("caller failure: error propagated, suspended generator released")

# Separate context-manager fixture: logging an exception is not handling it.
from contextlib import contextmanager

@contextmanager
def reporting_scope(events, swallow=False):
    events.append("scope-open")
    try:
        yield
    except OSError as exc:
        events.append(("logged", str(exc)))
        if not swallow:
            raise
    finally:
        events.append("scope-release")

def scoped_read(swallow, fail_at):
    seen, events, result, error = [], [], None, None
    try:
        with reporting_scope(events, swallow):
            with closing(managed_source(GOOD, seen, events, fail_at)) as stream:
                result = prepare(stream)
        status = "WITH_RETURNED"
    except OSError as exc:
        status, error = "READ_ERROR", str(exc)
    return status, result, seen, events, error

failure_events = ["scope-open", "open", "release",
                  ("logged", "synthetic read failure"), "scope-release"]
# Deliberately broken: ending the generator normally after logging suppresses
# the exception thrown into yield. The next line runs, but no batch exists.
assert scoped_read(True, 1) == (
    "WITH_RETURNED", None, ["BH-01"], failure_events, None)
print("swallowed: with returned, error logged, both released, no result")
# Correct: re-raise, even though logging and cleanup already happened.
assert scoped_read(False, 1) == (
    "READ_ERROR", None, ["BH-01"], failure_events, "synthetic read failure")
print("propagated: READ_ERROR, same log and cleanup, no result")
assert scoped_read(False, None) == (
    "WITH_RETURNED", ("READY", GOOD), ["BH-01", "BH-02", "BH-03"],
    ["scope-open", "open", "release", "scope-release"], None)
print("normal: with returned, READY with 3 original rows, both released")

print("Memory fixture only; file, API and database NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين الصفوف المقروءة والمُعادة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>التحقق على مولّد مباشرةً:</strong> 3 صفوف صالحة، <code dir="ltr">all=True</code>، ثم القراءة الثانية فارغة. عند كمية صفر في الصف الثاني، <code dir="ltr">all=False</code> ويتوقف مبكرًا؛ القراءة الثانية ترجع BH-03 الذي لم يتحقق منه all. المصدر الفارغ يعطي all=True بلا صفوف.</li>
        <li><strong>الدالة المحدودة:</strong> صف واحد أو ثلاثة صالحة ترجع نفس الصفوف بقيمها وترتيبها. الفراغ أو الكمية غير الصالحة، بما فيها True، ترجع حالة رفض واضحة بلا صفوف جاهزة.</li>
        <li><strong>الدفعة الكبيرة:</strong> من خمسة صفوف تقرأ أربعة فقط وتعلن TOO_MANY، وترجع صفر صف جاهز. لا تعتبر أول ثلاثة دفعة كاملة، ولا تدّعي أنها تحققت من الصف الخامس.</li>
        <li><strong>قائمة المراجع ليست لقطة قيم:</strong> المصدر الثاني يمرّ على BH-01=2 ثم BH-02=0 ثم BH-03=4، لكنه يعيد نفس القائمة المتغيرة عند كل قراءة. بعد الجمع تبدو الصفوف الثلاثة BH-03=4؛ قبول READY هنا خطأ مقصود للتشخيص. النسخ إلى tuple بعد الجمع لا يستعيد الصفر المفقود.</li>
        <li><strong>نسخ القيم أثناء القراءة:</strong> نحول كل زوج نص/عدد إلى tuple قبل طلب الصف التالي، ثم نطبق نفس الحد والتحقق. الدفعة السليمة تحتفظ بالترتيب والقيم الأصلية، ودفعة الصفر ترجع INVALID بلا صفوف جاهزة. حتى مع مصدر الصف المتغير، الحد يقرأ أربعة من خمسة فقط. لو السجل يحتوي قوائم أو كائنات متداخلة متغيرة، tuple وحدها لا تعزلها؛ يلزم عقد لقطة مناسب لها.</li>
        <li><strong>حد القراءة ليس إغلاقًا:</strong> في المولّد المملوك للمستدعي، اكتمال 3 صفوف ينفّذ finally أثناء القراءة. عند رفض 5 صفوف بسبب الحد، داخل with يبقى المولّد معلّقًا بعد BH-04 ولا ينفّذ التنظيف بعد. عند مغادرة <bdi dir="ltr"><code>with closing(...)</code></bdi> يُستدعى close على المولّد، وينفّذ finally مرة واحدة دون قراءة BH-05.</li>
        <li><strong>خطأ القراءة مختلف عن رفض الدفعة:</strong> إذا أخفق المصدر بعد الصف الأول لا ترجع prepare نتيجة أصلًا؛ ينتقل الاستثناء ويُرصد حدث التنظيف. وإذا أخفق المستدعي بعد أول صف بينما المولّد معلّق، يغلقه closing أيضًا دون إخفاء الاستثناء. حدث release في الذاكرة ليس إثباتًا لتحرير ملف أو اتصال خارجي.</li>
        <li><strong>التنظيف وتسجيل الخطأ ليسا نجاحًا:</strong> في <bdi dir="ltr"><code>@contextmanager</code></bdi> يُرمى استثناء جسم with عند yield. إذا التقطناه لتسجيله ثم انتهت الدالة دون إعادة رفعه، يُبتلع الاستثناء ويصل المستدعي إلى السطر التالي: WITH_RETURNED، لكن النتيجة None بعد قراءة BH-01 فقط. مع <code dir="ltr">raise</code> ينتقل نفس خطأ القراءة وتظهر READ_ERROR. في الحالتين تتطابق أحداث التسجيل والتنظيف، ولا توجد دفعة جاهزة. وفي المسار السليم تظهر READY مع الصفوف الأصلية الثلاثة دون سجل خطأ. لا تعتمد على الخروج من with وحده، ولا تتعمد ابتلاع خطأ إلزامي؛ إما مرّر الخطأ أو عالجه وفق عقد صريح يميّز الفشل عن النجاح.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في مشروعك حدّد إن كان المصدر قابلًا لإعادة القراءة، وما الحد المسموح للدفعة، وما سياسة الرفض والفراغ قبل تجهيز التصدير أو الكتابة. طلب دفعة واحدة ليس حلًا عامًا لجميع البيانات الكبيرة؛ تدفق غير محدود أو ملفات ضخمة تحتاج تصميمًا مختلفًا وحدودًا للحجم والوقت ومعالجة أخطاء القراءة. المستدعي الذي أنشأ المصدر يحدد ملكيته ومسؤولية إغلاقه؛ الدالة التي تستعير مصدرًا مش لازم تغلقه بلا اتفاق. closing هنا لمولّد يملكه المستدعي وليس لأي iterator دون close. المثال يفترض شكل الصف والمعرّف النصي معروفين وقيمًا بسيطة غير قابلة للتغيير داخل الزوج؛ يفحص الكمية وعدد الصفوف والتقاط القيم عند القراءة فقط؛ لا يتحقق من تفرد المعرّف أو صلاحياته أو بايتات ملف أو API أو قاعدة بيانات. سجّل فحص المصدر الفعلي منفصلًا أو «لم يُنفّذ». هذا مثال كامل للنسخ، وليس ملف تنزيل مستقلًا.</p>
    <!-- reader-example-return:python-iterator-validation-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-async-task-scope-proof">
    <h4 id="python-async-task-scope-proof" class="text-lg font-black">مختبر Python: فشل مهمة، هل توقفت باقي المهام؟</h4>
    <p class="mt-2 leading-7">تخيّل أن خادم BorrowHub يقرأ نتيجتين مستقلتين في نفس الطلب، وفشلت قراءة A بينما B تنتظر. وصول الخطأ من دالة تجمع المهام لا يثبت أن B توقفت. وإذا كان هناك أثر اكتمل قبل الفشل، فإلغاء مهام أخرى لا يتراجع عنه. قارن سياسة انتظار <bdi dir="ltr"><code>asyncio.gather()</code></bdi> الافتراضية مع حيز المهام المرتبطة <bdi dir="ltr"><code>asyncio.TaskGroup()</code></bdi>.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>async_task_scope_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python async_task_scope_lab.py</code></bdi> باستخدام Python 3.11+، دون حزم إضافية أو -O. نستخدم Event للتحكم بالترتيب بدل التخمين بالزمن، وقائمة effects اصطناعية في الذاكرة فقط، وحدًا لفشل العينة إذا بقيت معلقة. لا يوجد اتصال أو ملف أو كتابة قاعدة بيانات. قبل التشغيل تنبأ: عند فشل A هل B معلقة أم ملغاة؟ هل حدث cleanup؟ وما مصير أثر C الذي اكتمل قبل الفشل؟</p>
    <p class="mt-2 text-sm leading-7">إذا ظهر Checks not run بسبب تعطيل التأكيدات مع -O أو PYTHONOPTIMIZE، سجّل «لم يُنفّذ»، لا نجاحًا. هذا مثال كامل للنسخ، لا ملف تنزيل مستقل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python 3.11+ · async_task_scope_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حدود المهام غير المتزامنة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import asyncio

async def worker(started, release, events, effects):
    events.append("worker-start")
    started.set()
    try:
        await release.wait()
        effects.append("B")
        events.append("worker-complete")
        return "B"
    except asyncio.CancelledError:
        events.append("worker-cancel")
        raise
    finally:
        events.append("worker-cleanup")

async def fail_after_start(started, events):
    await started.wait()
    events.append("failure")
    raise RuntimeError("synthetic failure A")

async def gather_case():
    started, release = asyncio.Event(), asyncio.Event()
    events, effects = [], []
    sibling = asyncio.create_task(worker(started, release, events, effects))
    failure = None
    try:
        await asyncio.gather(sibling, fail_after_start(started, events))
    except RuntimeError as exc:
        failure = str(exc)
    assert failure == "synthetic failure A"
    assert not sibling.done() and effects == []
    assert events == ["worker-start", "failure"]
    print("gather failed: B still pending, no effect yet")
    release.set()
    result = await sibling
    assert result == "B"
    assert effects == ["B"]
    assert events == ["worker-start", "failure", "worker-complete", "worker-cleanup"]
    print("gather sibling: B completed and cleanup observed")

async def group_case():
    started, release = asyncio.Event(), asyncio.Event()
    events, effects = [], []
    failures = []
    async def already_done():
        effects.append("C")
    try:
        async with asyncio.TaskGroup() as group:
            completed = group.create_task(already_done())
            await completed
            sibling = group.create_task(worker(started, release, events, effects))
            group.create_task(fail_after_start(started, events))
    except* RuntimeError as errors:
        failures = [str(exc) for exc in errors.exceptions]
    assert failures == ["synthetic failure A"]
    assert completed.done() and not completed.cancelled()
    assert sibling.done() and sibling.cancelled()
    assert effects == ["C"]
    assert events == ["worker-start", "failure", "worker-cancel", "worker-cleanup"]
    print("TaskGroup failed: B cancelled, cleanup observed, C still recorded")

async def main():
    await gather_case()
    await group_case()

# A guard for broken exercise variants, not a performance measurement.
asyncio.run(asyncio.wait_for(main(), timeout=3))
print("In-memory tasks only; HTTP, database and rollback NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة الفشل والإلغاء والتنظيف</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>gather:</strong> يصل RuntimeError للمستدعي بعد بدء B. عند تلك اللحظة B ما زالت معلقة، ولم يُنفّذ أثرها أو cleanup. أتحنا لها الإكمال صراحة وانتظرنا مرجع مهمتها؛ تظهر B ويُرصد cleanup. لم تبدأ مهمة جديدة.</li>
        <li><strong>TaskGroup:</strong> اكتملت C أولًا. عند فشل A تصل ExceptionGroup بعد إنهاء B بإلغاء تعاوني. نقرأ cancelled=True ونجد حدث worker-cancel ثم worker-cleanup مرة واحدة. لم يظهر أثر B، لكن أثر C السابق بقي. الإلغاء ليس تراجعًا عن الآثار المكتملة.</li>
        <li><strong>حدود الإلغاء:</strong> المثال يتعاون عند await ويعيد رفع CancelledError بدل ابتلاعه. لا نفترض أن عملًا خارجيًا أو دالة تحجب حلقة الأحداث ستتوقف فورًا، ولا أن finally يثبت إغلاق مورد حقيقيًا. حد الانتظار حماية من التعليق وليس قياس أداء.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في مشروعك وثّق أي عمليات مستقلة وأيها يجب أن تنجح معًا، واحتفظ بمعرّفات المهام أو نتائجها، وافحص حالات النجاح والفشل والإلغاء والتنظيف. لا تستخدم TaskGroup كبديل عن transaction لحفظ مترابط أو كدليل على إلغاء طلب HTTP وصل إلى الخادم. <a href="/learn/services-selectors#services-on-commit-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع حدود الالتزام بعد الكتابة</a>. سجّل النتائج المرصودة من العينة وإصدار Python، وما بقي Not Run في الخدمة والقاعدة.</p>
    <!-- reader-example-return:python-async-task-scope-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-task-context-proof">
    <h4 id="python-task-context-proof" class="text-lg font-black">مختبر Python: هل سياق المهمة يعزل معرّف التتبع والقيم المتغيرة؟</h4>
    <p class="mt-2 leading-7">في BorrowHub التدريبي نريد إرفاق معرّف تتبع اصطناعي بكل نشاط. إذا بدأ الأب مهمتين ثم غيّر معرّفه قبل أن تكملا، ما القيمة التي تقرؤها كل مهمة؟ <bdi dir="ltr"><code>ContextVar</code></bdi> يربط القيمة بسياق التنفيذ، لكن نسخ السياق لا يعني نسخ الكائنات المتغيرة داخله. معرّف التتبع ليس هوية مستخدم أو تصريح وصول.</p>
    <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>task_context_lab.py</code></bdi> وشغّله باستخدام Python 3.11+ دون حزم إضافية أو -O. توقّع القيم في A وB والأب بعد التغيير والتصفير، ثم توقّع أثر تعديل قائمة مشتركة مقابل استبدال tuple ثابتة. نستخدم Event لضبط ترتيب المهمتين لا لتقدير الأداء. ثم نقارن إنشاء coroutine فقط بـ create_task ونقرأ السياق من خيط عمل حقيقي محلي، دون عمليات إدخال أو إخراج.</p>
    <p class="mt-2 text-sm leading-7">إذا ظهرت Checks not run بسبب -O أو PYTHONOPTIMIZE سجّل «لم يُنفّذ»، لا نجاحًا. المثال كامل للنسخ وليس ملف تنزيل مستقلًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python 3.11+ · task_context_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر سياق المهام">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import asyncio
from concurrent.futures import ThreadPoolExecutor
from contextvars import ContextVar, copy_context
from threading import get_ident

trace = ContextVar("trace", default="outside")
notes = ContextVar("notes")

async def worker(gate):
    await gate.wait()
    before = trace.get()
    token = trace.set(before + "-child")
    try:
        assert trace.get() == before + "-child"
        raise ValueError("synthetic")
    except ValueError as exc:
        assert str(exc) == "synthetic"
    finally:
        trace.reset(token)
    return before, trace.get()

async def mutate(gate):
    await gate.wait()
    notes.get().append("child")

async def replace(gate):
    await gate.wait()
    notes.set(notes.get() + ("child",))
    return notes.get()

def thread_trace():
    return trace.get(), get_ident()

async def thread_context():
    loop_id = get_ident()
    token = trace.set("REQ-A")
    try:
        # A coroutine object is not yet a scheduled Task.
        delayed = asyncio.to_thread(thread_trace)
        trace.set("REQ-B")
        delayed_value, thread_id = await delayed
        assert thread_id != loop_id
        assert delayed_value == "REQ-B"
        print("to_thread coroutine made at A, awaited at B: REQ-B")

        trace.set("REQ-C")
        scheduled = asyncio.create_task(asyncio.to_thread(thread_trace))
        trace.set("REQ-D")
        scheduled_value, thread_id = await scheduled
        assert thread_id != loop_id
        assert scheduled_value == "REQ-C"
        assert trace.get() == "REQ-D"
        print("to_thread task scheduled at C, awaited at D: REQ-C")

        # A fresh dedicated executor: no pre-existing thread context.
        loop = asyncio.get_running_loop()
        with ThreadPoolExecutor(max_workers=1) as pool:
            direct_value, direct_thread = await loop.run_in_executor(pool, thread_trace)
            assert direct_thread != loop_id
            assert direct_value == "outside"
            ctx = copy_context()  # captures REQ-D now
            trace.set("REQ-E")
            explicit_value, explicit_thread = await loop.run_in_executor(
                pool, ctx.run, thread_trace)
            assert explicit_thread == direct_thread
            assert explicit_value == "REQ-D"
            assert trace.get() == "REQ-E"
            print("fresh executor: outside; explicit copy: REQ-D; parent: REQ-E")
    finally:
        trace.reset(token)
    assert trace.get() == "outside"

async def main():
    assert trace.get() == "outside"
    gate = asyncio.Event()
    outer = trace.set("REQ-A")
    try:
        a = asyncio.create_task(worker(gate))
        inner = trace.set("REQ-B")
        try:
            b = asyncio.create_task(worker(gate))
            trace.set("parent-later")
            gate.set()
            observed = await asyncio.gather(a, b)
            assert observed == [("REQ-A", "REQ-A"), ("REQ-B", "REQ-B")]
            assert trace.get() == "parent-later"
            print("task creation: A=REQ-A, B=REQ-B; child reset restores each")
        finally:
            trace.reset(inner)
        assert trace.get() == "REQ-A"
    finally:
        trace.reset(outer)
    assert trace.get() == "outside"
    print("parent resets: REQ-A then outside")

    gate = asyncio.Event()
    shared = []
    token = notes.set(shared)
    try:
        child = asyncio.create_task(mutate(gate))
        gate.set()
        await child
        assert notes.get() is shared
        assert shared == ["child"]
        print("copied context: mutable list still shared")
    finally:
        notes.reset(token)

    gate = asyncio.Event()
    token = notes.set(("root",))
    try:
        child = asyncio.create_task(replace(gate))
        gate.set()
        child_value = await child
        assert child_value == ("root", "child")
        assert notes.get() == ("root",)
        print("immutable replacement: child changed, parent unchanged")
    finally:
        notes.reset(token)
    assert notes.get(None) is None
    await thread_context()

asyncio.run(asyncio.wait_for(main(), timeout=3))
print("Synthetic task and thread context only; HTTP, authentication and database NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة السياق والقيم المشتركة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>وقت إنشاء المهمة:</strong> create_task يلتقط السياق الحالي افتراضيًا؛ A تقرأ REQ-A وB تقرأ REQ-B بعد فتح الحدث، رغم تغيير الأب إلى parent-later. كل مهمة تستبدل قيمتها مؤقتًا وتستعيدها بـ reset داخل finally بعد الخطأ المصطنع. تغيير الابن لا يغير قيمة الأب.</li>
        <li><strong>استعادة القيمة السابقة:</strong> reset بالرمز الداخلي يعيد REQ-A ثم الرمز الخارجي يعيد outside، لا قيمة ثابتة نفترضها. reset يحتاج الرمز الخاص بالمتغير والسياق نفسه؛ لا تمرره بين المهام.</li>
        <li><strong>حد النسخ:</strong> نسخ السياق لا ينسخ القائمة؛ الابن يضيف child للقائمة ذاتها التي يرى الأب. مقابل ذلك استبدال tuple ذات النصوص الثابتة بقيمة جديدة في الابن يبقي قيمة الأب كما هي. لا تجعل كائنًا متغيرًا مشتركًا افتراضًا للعزل.</li>
        <li><strong>وقت الانتقال إلى thread:</strong> عند صنع coroutine بـ <bdi dir="ltr"><code>asyncio.to_thread(thread_trace)</code></bdi> في REQ-A فقط، لا يبدأ العمل؛ حين ننتظرها في REQ-B تقرأ B. أما وضعها داخل create_task في REQ-C، ثم تغيير سياق الأب إلى REQ-D قبل انتظارها، فيعطي الخيط REQ-C. نتحقق أن الخيط مختلف فعلًا عن خيط حلقة الأحداث.</li>
        <li><strong>الانتقال ليس موحّدًا:</strong> في ThreadPoolExecutor جديد مخصص لهذه العينة، run_in_executor المباشر يقرأ outside، لا REQ-D. التقاط <bdi dir="ltr"><code>copy_context()</code></bdi> في D ثم تشغيل الوظيفة عبر <bdi dir="ltr"><code>ctx.run</code></bdi> بعد تغيير الأب إلى E يعطي D في الخيط نفسه؛ الأب يبقى E ثم يستعيد outside. لا تفترض أن كل واجهة تشغيل أو خيط مُعاد استخدامه يبدأ بحالة العينة، ولا تمرر معرّف التتبع بوصفه تفويضًا.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في مشروعك افصل معرّف التتبع عن المصادقة والصلاحيات، ووثّق أين يُضبط السياق وأين يُستعاد، وكيف تمرّر البيانات غير القابلة للتغيير. مهمة طويلة العمر قد تحتفظ بالسياق الذي التقطته عند إنشائها؛ قارنّا خيطًا محليًا فعليًا ومسارات محددة في Python، لا كل المكتبات أو إعدادات التنفيذ. لا اختبار لخادم HTTP أو middleware أو انتقال السياق إلى process أو صلاحيات أو قاعدة بيانات أو إلغاء الخيط أو سرعة. راجع <a href="https://docs.python.org/3.12/library/asyncio-task.html#asyncio.to_thread" class="underline">توثيق to_thread</a> و<a href="https://docs.python.org/3.12/library/asyncio-task.html#asyncio.create_task" class="underline">create_task</a> (تحتاج إنترنت). راجع <a href="/learn/python-backend-foundation#python-async-task-scope-proof" class="inline-flex min-h-[44px] items-center font-bold underline">حدود إلغاء المهام</a> أيضًا؛ سياق المهمة ليس حدًا للمعاملات.</p>
    <!-- reader-example-return:python-task-context-proof -->
  </section>


  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-zip-identity-proof">
    <h4 id="python-zip-identity-proof" class="text-lg font-black">مختبر Python: القائمتان بنفس الطول، ليش الكمية صارت للمعدّة الخطأ؟</h4>
    <p class="mt-2 leading-7">عندنا قائمة أسماء معدات وقائمة كميات مرصودة لنفس المعدات. كل قائمة مرتبة بطريقة مستقلة. عقد هذا المثال: كل معرّف موجود مرة واحدة في كل قائمة، والمخرجات بترتيب قائمة الأسماء وقيم الكميات المرتبطة بالمعرّف نفسه. نفترض أن القيم والمعرّفات النصية سبق التحقق من شكلها. العدد ليس دليلًا على هوية الصف.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>قائمة الأسماء</strong><pre dir="ltr" class="mt-2 whitespace-pre-wrap text-sm">BH-01 Camera
BH-02 Mic</pre></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>قائمة الكميات</strong><pre dir="ltr" class="mt-2 whitespace-pre-wrap text-sm">BH-02 7
BH-01 2</pre></div>
    </div>
    <p class="mt-3 leading-7"><strong>توقّع:</strong> لو استخدمنا <bdi dir="ltr"><code>zip</code></bdi> وربطنا القيم حسب الموقع، ماذا سيظهر للكاميرا؟ وهل <bdi dir="ltr"><code>zip(..., strict=True)</code></bdi> يكشف اختلاف ترتيب المعرّفات؟ جرّب أيضًا فقدان صف، واستبدال معرّف بآخر مع بقاء العدد، وتكرار معرّف.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>zip_identity_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python zip_identity_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi>). نقارن الربط حسب الموقع بالمطابقة حسب المفتاح؛ لا نكتب أي نتيجة خارج الذاكرة. كشف الخطأ المقصود في الطريقة الأولى نجاح تشخيص، لا قبول للنتيجة الخاطئة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · zip_identity_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مطابقة المعرّفات">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

CATALOG = [("BH-01", "Camera"), ("BH-02", "Mic")]
COUNTS = [("BH-02", 7), ("BH-01", 2)]

def by_position(catalog, counts, strict=False):
    return [(item_id, name, count)
            for (item_id, name), (_, count) in
            zip(catalog, counts, strict=strict)]

wrong = by_position(CATALOG, COUNTS, strict=True)
assert wrong == [("BH-01", "Camera", 7), ("BH-02", "Mic", 2)]
print("strict zip: same length, WRONG values", wrong)

short = by_position(CATALOG, COUNTS[:1])
assert short == [("BH-01", "Camera", 7)]
try:
    by_position(CATALOG, COUNTS[:1], strict=True)
except ValueError:
    print("short zip: silently truncated; strict zip rejects length")
else:
    raise AssertionError("strict length check absent")

def match(catalog, counts):
    # Fixed, small lists of already validated (id, value) pairs.
    if not catalog or not counts:
        return "EMPTY", []
    names = dict(catalog)
    quantities = dict(counts)
    if len(names) != len(catalog):
        return "DUPLICATE_CATALOG", []
    if len(quantities) != len(counts):
        return "DUPLICATE_COUNTS", []
    if names.keys() != quantities.keys():
        return "ID_MISMATCH", []
    return "READY", [(key, name, quantities[key])
                     for key, name in catalog]

GOOD = [("BH-01", "Camera", 2), ("BH-02", "Mic", 7)]
CASES = [
    ("reordered", CATALOG, COUNTS, ("READY", GOOD)),
    ("aligned", CATALOG, COUNTS[::-1], ("READY", GOOD)),
    ("missing", CATALOG, COUNTS[:1], ("ID_MISMATCH", [])),
    ("extra", CATALOG, COUNTS + [("BH-03", 5)], ("ID_MISMATCH", [])),
    ("same size, wrong ID", CATALOG, [("BH-01", 2), ("BH-03", 7)],
     ("ID_MISMATCH", [])),
    ("duplicate counts", CATALOG, COUNTS + [("BH-02", 9)],
     ("DUPLICATE_COUNTS", [])),
    ("duplicate catalog", CATALOG + [("BH-01", "Other")], COUNTS,
     ("DUPLICATE_CATALOG", [])),
    ("both empty", [], [], ("EMPTY", [])),
]
for label, catalog, counts, expected in CASES:
    before = (catalog[:], counts[:])
    result = match(catalog, counts)
    assert result == expected, (label, result)
    assert (catalog, counts) == before, label
    print(label + ": " + result[0] + ", rows=" + str(len(result[1])))
print("Memory fixture only; import, API and database NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج وكيف نحافظ على هوية كل صف</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>نفس الطول، نتيجة خاطئة:</strong> الربط حسب الموقع يضع 7 للكاميرا و2 للميكروفون، حتى مع strict=True. هذا الخيار يفحص اختلاف الطول عند استهلاك zip كاملًا، لا المفاتيح. بدون strict يقص القائمة الأطول بصمت.</li>
        <li><strong>المطابقة حسب المعرّف:</strong> سواء كان ترتيب الكميات معكوسًا أو مطابقًا، نعيد BH-01 بقيمة 2 ثم BH-02 بقيمة 7. نحافظ على ترتيب الأسماء دون تغيير المدخلات.</li>
        <li><strong>الرفض الصريح:</strong> فقدان أو زيادة أو استبدال معرّف يرفض الدفعة. تحويل القائمة إلى قاموس وحده قد يخفي التكرار؛ نقارن عدد المفاتيح بعدده الأصلي ثم نتحقق من تساوي مجموعتي المعرّفات. الفراغ مرفوض حسب عقد العينة، لا كقاعدة عامة.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7"><strong>جرّب تعطيل شرط:</strong> احذف فحص تكرار المعرّف في إحدى القائمتين أو استبدل مقارنة مجموعة المفاتيح بمقارنة طول القاموسين فقط، أو اربط حسب الموقع. لازم تكشف التأكيدات أن العقد انكسر. في مشروعك وثّق هل العلاقة واحد لواحد فعلًا وما سياسة المعرّفات الناقصة والتكرار وترتيب المخرجات. إذا كان لكل معدّة أكثر من قياس ستحتاج عقد تجميع أو مفتاحًا مركبًا، لا حذف القياسات. هذه عينة ثابتة صغيرة بقيم معروفة الشكل؛ لا استيراد CSV فعلي أو تحقق نوع/نطاق أو صلاحيات أو API/DB أو تزامن. سجل الفحص الفعلي منفصلًا أو «لم يُنفّذ». مثال للنسخ وليس ملف تنزيل مستقلًا. <a href="#python-iterator-validation-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع التحقق من المصدر قبل المطابقة</a>.</p>
    <!-- reader-example-return:python-zip-identity-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-mutable-default-proof">
    <h4 id="python-mutable-default-proof" class="text-lg font-black">مختبر Python: مسودتان منفصلتان، ليش ظهرت أغراض الطالب الأول عند الثاني؟</h4>
    <p class="mt-2 leading-7">تخيّل دالة تُجهّز مسودة استعارة في الذاكرة لكل طالب. لو عرّفنا وسيط القائمة الافتراضية <bdi dir="ltr"><code>items=[]</code></bdi>، Python ينشئ القائمة مرة عند تعريف الدالة، وليس مرة لكل استدعاء. استدعاء جديد بدون هذا الوسيط قد يعدّل القائمة نفسها التي استعملتها المسودة السابقة، حتى لو كان لكل مسودة قاموس مختلف.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>ثلاث خطوات تكشف المشكلة</strong><p class="mt-1 text-sm leading-7">مسودة A فيها CAMERA فقط، ثم نجهز مسودة B فيها MIC. افحص محتوى المسودتين بعد الاستدعاء الثاني، لا عدد المسودات أو معرّف الطالب وحده.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>حد واضح للملكية</strong><p class="mt-1 text-sm leading-7">القيمة الافتراضية None ثم قائمة جديدة لكل مسودة. إذا سُلّمت قائمة نصية من المستدعي، ننسخها حتى لا نغيّر قائمة المستدعي أو مسودته السابقة. القائمة المتداخلة تحتاج عقد نسخ مختلفًا.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>mutable_default_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python mutable_default_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi>). المعرّفات والأغراض تمثيلية. التجربة الأولى قوائم نصية مسطّحة، والثانية صفوف قواميس فيها قائمة tags نصية داخل كل صف. عقد الثانية يطلب استقلال تعديل وسوم كل صف. لا توثيق هوية أو API أو قاعدة بيانات أو حفظ حقيقي.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · mutable_default_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر القائمة الافتراضية">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

def unsafe_draft(owner, item, items=[]):
    items.append(item)
    return {"owner": owner, "items": items}

first = unsafe_draft("student-A", "CAMERA")
assert first["items"] == ["CAMERA"]
second = unsafe_draft("student-B", "MIC")
assert first is not second
assert first["items"] is second["items"]
assert first["items"] == second["items"] == ["CAMERA", "MIC"]
print("shared default: A and B now contain CAMERA, MIC")

def draft(owner, item, items=None):
    # This fixture accepts only a flat list of string IDs.
    own_items = [] if items is None else list(items)
    own_items.append(item)
    return {"owner": owner, "items": own_items}

first = draft("student-A", "CAMERA")
second = draft("student-B", "MIC")
assert first == {"owner": "student-A", "items": ["CAMERA"]}
assert second == {"owner": "student-B", "items": ["MIC"]}
assert first["items"] is not second["items"]
print("new defaults: A=CAMERA; B=MIC")

provided = ["TRIPOD"]
third = draft("student-A", "CAMERA", provided)
fourth = draft("student-B", "MIC", provided)
assert provided == ["TRIPOD"]
assert third["items"] == ["TRIPOD", "CAMERA"]
assert fourth["items"] == ["TRIPOD", "MIC"]
assert third["items"] is not provided
assert fourth["items"] is not third["items"]
print("provided list: unchanged; both drafts independent")

provided.append("LIGHT")
assert third["items"] == ["TRIPOD", "CAMERA"]
assert fourth["items"] == ["TRIPOD", "MIC"]
third["items"].append("BAG")
assert provided == ["TRIPOD", "LIGHT"]
assert third["items"] == ["TRIPOD", "CAMERA", "BAG"]
assert fourth["items"] == ["TRIPOD", "MIC"]
print("later edits: no cross-list change")

# A second contract: nested rows with id and a list of string tags.
# Each row's tags must be independently editable.
from copy import deepcopy

def nested_rows():
    return [{"id": "CAMERA", "tags": ["fragile"]},
            {"id": "MIC", "tags": ["audio"]}]

def copy_fields(rows):
    # This is an explicit copy of the fields in this fixture.
    # It is not a general-purpose copy of arbitrary objects.
    return [{"id": row["id"], "tags": list(row["tags"])}
            for row in rows]

for label, clone, row_shared, tags_shared in [
    ("outer copy", list, True, True),
    ("row copy", lambda rows: [dict(row) for row in rows], False, True),
    ("field copy", copy_fields, False, False),
]:
    original = nested_rows()
    a, b = clone(original), clone(original)
    assert a is not b and a is not original, label
    assert (a[0] is original[0]) == row_shared, label
    assert (a[0]["tags"] is original[0]["tags"]) == tags_shared, label
    a[0]["tags"].append("checked")
    original_tags = ["fragile", "checked"] if tags_shared else ["fragile"]
    assert original[0]["tags"] == b[0]["tags"] == original_tags, label
    assert a == [{"id": "CAMERA", "tags": ["fragile", "checked"]},
                 {"id": "MIC", "tags": ["audio"]}], label
    assert original[1] == b[1] == {"id": "MIC", "tags": ["audio"]}, label
    print(label, "row shared:", row_shared, "tags shared:", tags_shared,
          "other draft:", b[0]["tags"])

# deepcopy separates the graph from its source, but preserves a
# deliberately shared reference inside that copied graph.
shared_tags = ["new"]
source = [{"id": "CAMERA", "tags": shared_tags},
          {"id": "MIC", "tags": shared_tags}]
graph = deepcopy(source)
assert graph[0]["tags"] is graph[1]["tags"]
assert graph[0]["tags"] is not shared_tags
graph[0]["tags"].append("checked")
assert graph[1]["tags"] == ["new", "checked"]
assert source[0]["tags"] == source[1]["tags"] == ["new"]
print("deepcopy: source unchanged, internal tags still shared")

independent = copy_fields(source)
assert independent[0]["tags"] is not independent[1]["tags"]
assert independent[0]["tags"] is not shared_tags
independent[0]["tags"].append("checked")
assert independent == [{"id": "CAMERA", "tags": ["new", "checked"]},
                       {"id": "MIC", "tags": ["new"]}]
assert source[0]["tags"] == source[1]["tags"] == ["new"]
print("field copy: separate rows and source unchanged")
print("Memory fixture only; authentication, API and database NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين هوية القاموس وهوية القائمة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li>قاموسان مختلفان ومالكان مختلفان لا يعنيان أن كل محتوى القاموس مستقل. الاختبار الأول يفحص أن القائمة مشتركة باستخدام <code dir="ltr">is</code>، ثم يثبت تغيّر المسودة الأولى بعد تجهيز الثانية.</li>
        <li>في النسخة الثانية، فحص القيم بعد الاستدعاءين وبعد التعديل اللاحق يثبت استقلال القوائم لهذه المعرّفات النصية. حذف العنصر الافتراضي المشترك وحده لا يكفي لو بقيت قائمة المستدعي مشتركة.</li>
        <li><strong>تجربة الصفوف المتداخلة:</strong> نجهّز A وB من الأصل نفسه ونضيف checked لوسوم CAMERA في A فقط. نسخ القائمة بـ list يفصل القائمة الخارجية لكن القاموس والوسوم مشتركان. نسخ كل قاموس بـ dict يفصل الصف نفسه لكن قائمة tags تظل مشتركة؛ في الحالتين B والأصل يتغيّران. نسخ الحقل المتداخل صراحةً بقائمة جديدة لكل صف يحقق عقد العينة؛ يبقى MIC كما هو في الحالات الثلاث.</li>
        <li><strong>تجربة مستقلة لـ deepcopy:</strong> لو كان صفّا CAMERA وMIC يشيران لنفس قائمة tags في المصدر، نسخة deepcopy من الهيكل كاملًا مستقلة عن المصدر لكن التشارك الداخلي يبقى. إضافة checked للصف الأول تصل للثاني داخل النسخة. إذا العقد يطلب استقلال كل صف، ننسخ قائمة tags لكل صف مستقلًّا؛ يبقى الثاني والأصل عند new. هذه الدالة تنسخ الحقول المعروفة فقط؛ لا تعمّمها على كل بنية أو كائن.</li>
        <li>هذا فحص محلي للتشارك غير المقصود، لا اختبار صلاحيات بين حسابين. حتى نسخ القائمة لا يعطي المستخدم حق استعارة هذه العناصر. الهيكل المتداخل قابل للتعديل يحتاج فحص ملكية ونسخ مناسبًا لعقده.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">في مشروعك اطلب من الـ Agent تحديد ما إذا كانت الدالة تُعيد قائمة جديدة أو تعدّل مدخلًا بالاتفاق مع المستدعي. اختبر استدعاءين متتاليين في نفس العملية مع مدخلين مستقلين، ثم أعد فحص الناتج الأول. إذا أصلحت الكود، احتفظ بنتيجة الفشل قبل الإصلاح ونتيجة الإعادة؛ لا تدّعِ أن التطبيق الفعلي عزل البيانات بين الحسابات حتى تختبر مساراته وصلاحياته. المثال كامل للنسخ فقط، وليس ملف تنزيل مستقلًا.</p>
    <!-- reader-example-return:python-mutable-default-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="python-assert-optimization-proof">
    <h4 id="python-assert-optimization-proof" class="text-lg font-black">مختبر Python: هل بقي فحص الكمية فعالًا مع خيار -O؟</h4>
    <p class="mt-2 leading-7">تخيّل عقدًا تدريبيًا في BorrowHub يسمح بكمية صحيحة من 1 إلى 3 فقط، ولا يقبل True. نجرب دالتين تبدوان متكافئتين عند التشغيل العادي: واحدة تعتمد على <bdi dir="ltr"><code>assert</code></bdi> لرفض المدخل، والثانية تتحقق صراحةً وترفع <bdi dir="ltr"><code>ValueError</code></bdi>. عند تشغيل Python بخيار <bdi dir="ltr"><code>-O</code></bdi> لا تُنفَّذ عبارات assert؛ لهذا لا تجعل رفض مدخل خارجي أو تحقق صلاحية مطلوبًا يعتمد عليها.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>توقّع قبل التشغيل</strong><p class="mt-1 text-sm leading-7">هل ترفض الدالتان صفرًا و4 وTrue في الوضعين؟ وهل تكفي نجاة البرنامج من الاستثناء لمعرفة أن القيم صالحة؟</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>نفس المدخل، وضعان حقيقيان</strong><p class="mt-1 text-sm leading-7">نشغّل مفسر Python نفسه عمليتين فرعيتين مستقلتين باستخدام -I لعزل إعدادات Python و-B لمنع كتابة bytecode. إحداهما عادية والثانية مع -O. نسجل debug الفعلي وكل قيمة مقبولة أو استثناء رفض.</p></div>
    </div>
    <p class="mt-3 leading-7">انسخ المثال إلى <bdi dir="ltr"><code>assert_optimization_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python assert_optimization_lab.py</code></bdi> (Python 3.11+). لا تغير إعدادات تشغيل مشروعك لتجربة هذا المثال؛ العمليتان محليتان، والمدخلات مصطنعة في الذاكرة بلا حزم إضافية أو ملفات مشروع أو شبكة.</p>
    <p class="mt-2 text-sm leading-7">هذا المختبر استثناء تعليمي مقصود: يشغّل حالتي المفسّر ويقارن النتائج بفحص صريح لا يتعطّل إذا بدأ المراقب مع <bdi dir="ltr"><code>-O</code></bdi>. أمثلة التحقق الأخرى في هذا الدرس تتوقف عند تعطيل التأكيدات، بينما هذا المثال يختبر الاختلاف نفسه.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · assert_optimization_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر assert ووضع التشغيل">نسخ الكود</button></div>
      <pre class="code-content"><code>import json
import subprocess
import sys

# Each child runs the same synthetic quantity contract.
CHILD = """
import json

def unsafe_quantity(value):
    assert type(value) is int and 1 &lt;= value &lt;= 3
    return value

def checked_quantity(value):
    if type(value) is not int or not 1 &lt;= value &lt;= 3:
        raise ValueError("quantity must be an integer from 1 to 3")
    return value

def observe(function):
    outcomes = []
    for value in (1, 3, 0, 4, True):
        try:
            outcomes.append(["accepted", function(value)])
        except (AssertionError, ValueError) as error:
            outcomes.append(["rejected", type(error).__name__])
    return outcomes

print(json.dumps({
    "debug": __debug__,
    "assert": observe(unsafe_quantity),
    "explicit": observe(checked_quantity),
}))
"""

accepted = [["accepted", 1], ["accepted", 3]]
normal_rejections = [["rejected", "AssertionError"]] * 3
explicit_rejections = [["rejected", "ValueError"]] * 3

for label, flags, expected in [
    ("normal", [], {
        "debug": True,
        "assert": accepted + normal_rejections,
        "explicit": accepted + explicit_rejections,
    }),
    ("optimized", ["-O"], {
        "debug": False,
        "assert": accepted + [
            ["accepted", 0], ["accepted", 4], ["accepted", True]
        ],
        "explicit": accepted + explicit_rejections,
    }),
]:
    child = subprocess.run(
        [sys.executable, "-I", "-B", *flags, "-c", CHILD],
        capture_output=True, text=True, check=True, timeout=5,
    )
    actual = json.loads(child.stdout)
    # Keep the observer's own check active under -O as well.
    # Compare JSON to distinguish true from the integer 1.
    if json.dumps(actual, sort_keys=True) != json.dumps(expected, sort_keys=True):
        raise RuntimeError(f"{label}: unexpected outcomes: {actual}")
    print(label + ": " + json.dumps(actual, separators=(",", ":")))

print("Training cases verified; HTTP, authorization and database NOT RUN")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج التشغيل العادي والتشغيل مع -O</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
        <li><strong>عادي:</strong> debug=True؛ الدالتان تقبلان 1 و3 فقط وتردان المدخلات الثلاثة الأخرى، لكن الأولى ترفع AssertionError والثانية ValueError.</li>
        <li><strong>مع -O:</strong> debug=False؛ دالة assert تقبل 0 و4 وTrue أيضًا. الفحص الصريح ما زال يرفض القيم الثلاث بنفس الاستثناء، ويقبل 1 و3.</li>
        <li><strong>دليل مستقل:</strong> حارس مقارنة مخرجات التدريب نفسه يستخدم if وraise وليس assert، حتى لا تختفي المقارنة إن شغّلت الملف الخارجي مع -O. خروج التدريب بنجاح يعني أن الفرق المتوقع رُصد، وليس أن الدالة الأولى صالحة.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7">تظل assert أداة مفيدة للتأكد من افتراضات داخلية أو في الاختبارات ضمن وضع تشغيل معلوم؛ ليست بديلًا عن قاعدة إدخال أو تفويض أو قيد قاعدة بيانات مطلوب دائمًا. في مشروعك اسأل الـ Agent أين يرفض الخادم المدخل الخاطئ، وراجع التحقق الصريح ثم اختبر القيمة الحدية والخارجة عن الحد في بيئة تشغيل مماثلة للمستهدفة. سجّل إصدار Python وخيارات التشغيل والقيم والنتائج أو «لم يُنفّذ». هذه تجربة دوال محلية لا تثبت HTTP أو صلاحيات أو قاعدة بيانات. المثال للنسخ فقط، لا تنزيل مستقل.</p>
    <!-- reader-example-return:python-assert-optimization-proof -->
  </section>

  <!-- 2. Virtual Environments & Dependency Management -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. البيئة الافتراضية المعزولة وإدارة الاعتماديات</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      من أسوأ الأخطاء الهندسية للمطور المبتدئ تثبيت مكتبات المشروع على مستوى مفسر النظام العالمي (Global System Python). يؤدي ذلك إلى تعارض الإصدارات (Dependency Hell) وانهيار أدوات النظام التشغيلي. الحل الهندسي الإلزامي هو <strong>إنشاء بيئة افتراضية معزولة (Virtual Environment)</strong> داخل مجلد المشروع:
    </p>

    <div class="space-y-4 my-4">
      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-bold text-[var(--text-main)] mb-2">أ) إنشاء البيئة الافتراضية وتفعيلها</h4>
        <p class="text-sm text-[var(--text-muted)] mb-2">يمكنك استخدام وحدة Python المدمجة <code>venv</code> أو أداة <code>uv</code> فائقة السرعة المعتمدة في هذا المسار:</p>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header">
            <span class="code-lang">Bash · Terminal</span>
            <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ أوامر الطرفية">نسخ الكود</button>
          </div>
          <pre class="code-content"><code># إنشاء البيئة الافتراضية في مجلد .venv
python3 -m venv .venv

# تفعيل البيئة على أنظمة Linux / macOS
source .venv/bin/activate

# أو تفعيل البيئة على نظام Windows (PowerShell)
# .venv\\Scripts\\Activate.ps1

# التحقق من أن مسار Python يشير إلى البيئة المعزولة
which python || where python</code></pre>
        </div>
      </div>

      <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]">
        <h4 class="font-bold text-[var(--text-main)] mb-2">ب) إدارة الاعتماديات وتجميد الإصدارات</h4>
        <p class="text-sm text-[var(--text-muted)] mb-2">يجب تثبيت الحزم الأساسية وتوثيق إصداراتها بدقة لضمان تكرار التثبيت المتطابق:</p>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header">
            <span class="code-lang">Bash · Terminal</span>
            <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ أوامر التثبيت">نسخ الكود</button>
          </div>
          <pre class="code-content"><code># تثبيت مكتبات إدارة البيئة والاتصال الأساسية
pip install python-dotenv pydantic typing-extensions

# حفظ قائمة الاعتماديات في ملف requirements.txt
pip freeze > requirements.txt</code></pre>
        </div>
      </div>
    </div>
  </div>

  <!-- SVG Diagram: Python Environment & Secrets Architecture -->
  <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (38): معمارية بيئة تشغيل Python وإدارة الأسرار والاعتماديات لمشروع الخادم</h4>
  <p id="python-backend-foundation-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll style="--diagram-native-width:840px" dir="ltr" role="region" tabindex="0" aria-label="عرض بيئة تشغيل Python بالحجم الكامل" aria-describedby="python-backend-foundation-diagram-scroll-help">
    <svg viewBox="0 0 840 260" width="840" height="260" style="background: #0f172a; border-radius: 12px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط معمارية بيئة عمل Python">
        <rect data-diagram-ground x="0" y="0" width="840" height="260" rx="12" fill="#0f172a"/>
        <!-- System Level -->
        <rect x="20" y="30" width="180" height="200" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="110" y="65" fill="#f87171" font-size="14" font-weight="bold" text-anchor="middle">1. بيئة النظام (Global)</text>
        <rect x="35" y="85" width="150" height="35" rx="6" fill="#0f172a"/>
        <text x="110" y="107" fill="#94a3b8" font-size="12" text-anchor="middle">مفسر Python المعتمد</text>
        <rect x="35" y="130" width="150" height="85" rx="6" fill="#450a0a" stroke="#ef4444" stroke-dasharray="3 3"/>
        <text x="110" y="160" fill="#fca5a5" font-size="11" font-weight="bold" text-anchor="middle">تحذير هندسي:</text>
        <text x="110" y="180" fill="#fca5a5" font-size="11" text-anchor="middle">لا تثبت حزم المشروع هنا</text>
        <text x="110" y="200" fill="#fca5a5" font-size="10" text-anchor="middle">تجنباً لتعارض الإصدارات</text>

        <!-- Isolation Arrow -->
        <path d="M 200 130 L 250 130" stroke="#10b981" stroke-width="3" fill="none"/>

        <!-- Isolated Virtual Env -->
        <rect x="250" y="20" width="240" height="220" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
        <text x="370" y="55" fill="#6ee7b7" font-size="15" font-weight="bold" text-anchor="middle">2. البيئة الافتراضية (.venv)</text>
        <rect x="265" y="75" width="210" height="40" rx="6" fill="#022c22"/>
        <text x="370" y="100" fill="#f8fafc" font-size="12" font-family="monospace" text-anchor="middle">source .venv/bin/activate</text>
        <text x="370" y="138" fill="#a7f3d0" font-size="12" text-anchor="middle">• بيئة مستقلة للحزم</text>
        <text x="370" y="162" fill="#a7f3d0" font-size="12" text-anchor="middle">• تحقق من نسخة الأداة والتبعيات</text>
        <text x="370" y="186" fill="#a7f3d0" font-size="12" text-anchor="middle">• افحص استبعاد .venv من Git</text>
        <text x="370" y="215" fill="#fbbf24" font-size="11" text-anchor="middle">ليس عزل صلاحيات أو شبكة</text>

        <!-- Arrow to Secrets & Config -->
        <path d="M 490 130 L 540 130" stroke="#10b981" stroke-width="3" fill="none"/>

        <!-- Secrets & Config Loader -->
        <rect x="540" y="20" width="280" height="220" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="680" y="55" fill="#38bdf8" font-size="15" font-weight="bold" text-anchor="middle">3. عزل الأسرار والإعدادات</text>
        <rect x="555" y="75" width="250" height="42" rx="6" fill="#0f172a" stroke="#eab308"/>
        <text x="680" y="94" fill="#fef08a" font-size="11" font-weight="bold" text-anchor="middle">ملف الأسرار الحقيقي (.env)</text>
        <text x="680" y="110" fill="#94a3b8" font-size="10" text-anchor="middle">افحص عدم تتبع القيم في Git</text>
        
        <rect x="555" y="125" width="250" height="42" rx="6" fill="#0f172a" stroke="#0284c7"/>
        <text x="680" y="144" fill="#bae6fd" font-size="11" font-weight="bold" text-anchor="middle">ملف القالب (.env.example)</text>
        <text x="680" y="160" fill="#94a3b8" font-size="10" text-anchor="middle">قالب أسماء بلا قيم سرية</text>

        <rect x="555" y="175" width="250" height="48" rx="6" fill="#022c22" stroke="#10b981"/>
        <text x="680" y="195" fill="#6ee7b7" font-size="11" font-weight="bold" text-anchor="middle">مكتبة الإعدادات (Settings Loader)</text>
        <text x="680" y="212" fill="#cbd5e1" font-size="10" text-anchor="middle">تحويل الأنواع وفحص وجود الأسرار برمجياً</text>
      </svg>
  </div>
  <section aria-label="شرح بيئة تشغيل Python" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>حدّد نسخة Python المعتمدة للمشروع، وأنشئ بيئة مستقلة للحزم، ثم افحص المفسر والنسخ التي استخدمها الأمر فعلًا. لا تثبّت تبعيات المشروع في مفسر النظام بلا حاجة.</li><li>البيئة الافتراضية لا تعزل صلاحيات الملفات أو الشبكة، ولا تثبت توافق كل مكتبة. سجّل التبعيات والنسخة وأعد تجربة التثبيت في بيئة معزولة.</li><li>افصل إعدادات الخادم الحقيقية عن قالب .env.example الذي يذكر الأسماء فقط. تحقق من الاستبعاد الفعلي من Git ولا تطبع القيم؛ وجود .gitignore وحده ليس عزلًا للأسرار.</li></ol></section>

  <!-- 3. Secrets Management & Environment Variables -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. إدارة الأسرار والمتغيرات البيئية (.env مقابل .env.example)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      من القواعد الذهبية الصارمة في هندسة البرمجيات: <strong>حظر كتابة الأسرار أو كلمات المرور أو مفاتيح التشفير بشكل صلب داخل الشيفرة البرمجية (Zero Hardcoded Secrets)</strong>. إذا تم دفع كلمة مرور أو مفتاح تشفير إلى مستودع GitHub حتى لثوانٍ معدودة، فإن المفتاح يعتبر مخترقاً بالكامل ويجب إلغاؤه فوراً.
    </p>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
      <div class="p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20">
        <h4 class="font-bold text-red-900 dark:text-red-200 mb-2 flex items-center gap-2">
          <span>🔒</span> ملف الأسرار الحقيقي (.env)
        </h4>
        <ul class="text-xs sm:text-sm space-y-1.5 text-slate-700 dark:text-slate-300">
          <li>• يحتوي على القيم الحقيقية: كلمات مرور قاعدة البيانات، ومفاتيح التشفير، ومفاتيح الـ API.</li>
          <li>• <strong>إلزامي:</strong> يجب أن يدرج اسم <code>.env</code> ضمن ملف <code>.gitignore</code> قبل إنشاء أول Commit.</li>
          <li>• لا يُرفع إطلاقاً إلى المستودع السحابي أو يُشارك عبر قنوات عامة.</li>
        </ul>
      </div>

      <div class="p-4 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/50 dark:bg-blue-950/20">
        <h4 class="font-bold text-blue-900 dark:text-blue-200 mb-2 flex items-center gap-2">
          <span>📄</span> ملف القالب الإرشادي (.env.example)
        </h4>
        <ul class="text-xs sm:text-sm space-y-1.5 text-slate-700 dark:text-slate-300">
          <li>• يحتوي على أسماء المتغيرات فقط مع قيم توضيحية أو فارغة.</li>
          <li>• <strong>إلزامي:</strong> يُرفع إلى مستودع Git ليعرف أي مطور جديد ما هي المفاتيح المطلوبة لتشغيل الخادم.</li>
          <li>• لا يحتوي على أي قيمة سرية أو كلمة مرور حقيقية.</li>
        </ul>
      </div>
    </div>

    <!-- Code Block: .env.example and Settings Loader -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Env File · .env.example</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ ملف البيئة النموذجي">نسخ الكود</button>
      </div>
      <pre class="code-content"><code># =============================================================================
# BorrowHub Backend Environment Variables Template
# Copy this file to .env and fill in real values. NEVER commit .env to git!
# =============================================================================

# Server Settings
ENVIRONMENT=development
DEBUG=True
PORT=8000
HOST=127.0.0.1
SECRET_KEY=change-this-to-a-super-secret-random-key-at-least-32-chars

# Database Configuration (PostgreSQL)
DB_ENGINE=postgresql
DB_HOST=localhost
DB_PORT=5432
DB_NAME=borrowhub_db
DB_USER=borrowhub_user
DB_PASSWORD=your_secure_password_here
# Optional explicit URI (takes precedence over DB_* fields if enabled):
# DATABASE_URL=postgresql://borrowhub_user:your_secure_password_here@localhost:5432/borrowhub_db

# Security & Tokens
ACCESS_TOKEN_EXPIRE_MINUTES=60
ALGORITHM=HS256</code></pre>
    </div>

    <p class="leading-8 text-[var(--text-muted)] mt-4">
      ولقراءة هذه المتغيرات بطريقة آمنة برمجياً داخل كود Python دون أخطاء زمن التشغيل، نبني وحدة إعدادات موحدة <code>src/config/settings.py</code> تتحقق من المتغيرات وتحول الأنواع. في هذا المثال يجب تحديد وضع التشغيل صراحةً؛ لا يتحول خطأ إملائي في اسم البيئة إلى وضع تطوير، ولا يعمل DEBUG في الإنتاج. متغيرات العملية الموجودة مسبقًا لها الأولوية على ملف .env. إذا حددت DATABASE_URL صريحًا، لا تعيد بناءه من DB_HOST وبقية الحقول. في حالة الحقول المنفصلة البسيطة نُرمّز عناصر URI كلًا على حدة. هذا فحص أولي، وليس إعداد إنتاج مكتملًا أو إثبات اتصال قاعدة البيانات:
    </p>

    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python · src/config/settings.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود إعدادات بايثون">نسخ الكود</button>
      </div>
      <pre class="code-content"><code># =============================================================================
# Type-Safe Application Settings Loader
# Educational startup checks; local defaults are not production readiness
# =============================================================================

import os
from pathlib import Path
from dotenv import load_dotenv

${runtimeModeParserHtml}

${databaseUriSelectorHtml}

# تحديد المسار الجذري للمشروع وتحميل ملف .env
BASE_DIR = Path(__file__).resolve().parent.parent.parent
load_dotenv(dotenv_path=BASE_DIR / ".env", override=False)


class Settings:
    """كائن الإعدادات الموحد لمشروع خادم الطالب"""
    
    # بيئة التشغيل
    ENVIRONMENT, DEBUG = read_runtime_mode(os.environ)
    PORT: int = int(os.getenv("PORT", "8000"))
    HOST: str = os.getenv("HOST", "127.0.0.1")

    # مفتاح التشفير السري
    SECRET_KEY: str = os.getenv("SECRET_KEY", "")
    
    # اختيار مصدر واحد: URI صريح أو حقول محلية بسيطة، دون طباعة السر
    DATABASE_URL, DATABASE_URI_SOURCE = select_database_uri(os.environ)

    def validate(self) -> None:
        """فحص وجود الأسرار الإلزامية قبل بدء تشغيل الخادم"""
        if self.ENVIRONMENT == "production":
            if not self.SECRET_KEY.strip() or self.SECRET_KEY == "change-this-to-a-super-secret-random-key-at-least-32-chars":
                raise ValueError("SECRET_KEY must be configured for production")
            if self.DATABASE_URI_SOURCE != "DATABASE_URL":
                raise ValueError("Provide an explicit DATABASE_URL for production")
        elif self.DATABASE_URI_SOURCE == "DB_FIELDS" and not os.getenv("DB_PASSWORD"):
            print("Local database credentials are not configured; connection not checked.")


settings = Settings()
settings.validate()
</code></pre>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="python-runtime-mode-proof">
    <h4 id="python-runtime-mode-proof" class="text-lg font-black">تجربة: كلمة False كنص، هل تطفئ وضع DEBUG فعلًا؟</h4>
    <p class="mt-2 leading-7">متغيرات البيئة نصوص عند قراءتها. القيمة النصية <code dir="ltr">"False"</code> غير فارغة، لذلك <code dir="ltr">bool("False")</code> تعطي True. كمان فحص <code dir="ltr">ENVIRONMENT == "production"</code> وحده لا يكشف الخطأ الإملائي <code dir="ltr">producton</code>. في قاعدة المثال نطلب وضع التشغيل صراحةً ونقبل DEBUG من قيم معروفة فقط؛ إذا كانت القيمة غير صالحة نوقف التحضير قبل تشغيل الخادم.</p>
    <p class="mt-2 leading-7">انسخ المثال إلى ملف تدريبي جديد <code dir="ltr">runtime_mode_lab.py</code> وشغّله بـ <code dir="ltr">python runtime_mode_lab.py</code> باستخدام Python 3.11+ دون <code dir="ltr">-O</code>. نفس دالة إعدادات الخادم أعلاه هنا تختبر تسع خرائط نصية مصطنعة، ولا تقرأ ملف .env أو متغيرات جهازك ولا تتصل بقاعدة بيانات أو تحتاج حزمًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · runtime_mode_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ تجربة وضع التشغيل">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

${runtimeModeParserHtml}

print("bool('False'):", bool("False"))
cases = [
    ("missing-mode", {}, None),
    ("local-default-debug", {"ENVIRONMENT": "development"}, ("development", False)),
    ("local-debug", {"ENVIRONMENT": "development", "DEBUG": "yes"}, ("development", True)),
    ("prod-off", {"ENVIRONMENT": "production", "DEBUG": "False"}, ("production", False)),
    ("prod-on", {"ENVIRONMENT": "production", "DEBUG": "1"}, None),
    ("mode-typo", {"ENVIRONMENT": "producton"}, None),
    ("debug-typo", {"ENVIRONMENT": "production", "DEBUG": "ture"}, None),
    ("blank-debug", {"ENVIRONMENT": "test", "DEBUG": ""}, None),
    ("normalized", {"ENVIRONMENT": " TEST ", "DEBUG": " 0 "}, ("test", False)),
]
for label, env, expected in cases:
    try:
        actual = read_runtime_mode(env)
    except ValueError:
        actual = None
    assert actual == expected, label
    if actual is None:
        print(label, "reject")
    else:
        print(label, "accept", actual)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة ولماذا نرفض بعضها</summary>
      <ul class="list-disc ps-6 space-y-2 leading-7">
        <li>DEV بلا DEBUG يقبل ويستخدم False؛ DEV مع yes يقبل True؛ TEST مع مسافات وأحرف كبيرة وقيمة 0 يقبل False بعد التطبيع.</li>
        <li>Production مع False يقبل سياسة وضع التشغيل فقط؛ Production مع 1 يرفض. غياب الوضع، mode typo، debug typo وقيمة DEBUG الفارغة ترفض أيضًا. غياب DEBUG له افتراضي آمن False، أما إدخال نص غير معروف فخطأ إعداد.</li>
        <li>أولوية العملية: إذا .env كتب development لكن متغير العملية كتب production فإن <code dir="ltr">override=False</code> يبقي production. لا تستنتج الوضع الفعلي من قراءة الملف وحده، ولا تطبع جميع متغيرات البيئة للتحقق.</li>
      </ul>
    </details>
    <p class="mt-3 text-sm leading-7">سجّل في <code dir="ltr">docs/BACKEND_SETUP.md</code> مصدر قيم التشغيل غير السرية في بيئة اختبار، وسياسة القيم المفقودة وغير الصالحة، ونتيجة تشغيلك الفعلية. نجاح اختبار الوضع لا يثبت قوة المفتاح أو صلاحية عنوان الاتصال أو وصول الخادم. لا تبدأ ترحيلات على هدف غير مؤكد؛ <a href="/learn/postgresql-database-setup#postgres-target-check" class="underline">راجع طريقة التحقق من قاعدة البيانات المستهدفة في الموضوع 39.</a></p>
    <p class="mt-2 text-sm leading-7">مراجع: <a href="https://docs.python.org/3.12/reference/expressions.html#boolean-operations" class="underline">Python 3.12: تقييم القيم المنطقية</a> · <a href="https://saurabh-kumar.com/python-dotenv/index.html" class="underline">python-dotenv: أولوية متغيرات البيئة</a> (تحتاج اتصالًا).</p>
    <!-- reader-example-return:python-runtime-mode-proof -->
  </section>

  <!-- 4. Project Structure Preparation -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. هيكلة مشروع الخادم والتحضير لاختيار إطار العمل</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      للحفاظ على نظافة المشروع وسهولة صيانته، نؤسس هيكلية مجلدات نظيفة تستوعب لاحقاً <strong>بديل الإطار الذي تختاره</strong> (سواء وقع اختيارك على Django أو FastAPI في الموضوعين 41 و42):
    </p>

    <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] font-mono text-xs sm:text-sm text-slate-800 dark:text-slate-200 my-4" dir="ltr">
      <pre>backend/
├── .venv/                   # البيئة الافتراضية المعزولة (مستثناة في .gitignore)
├── .env                     # الأسرار وبيانات الاعتماد الحقيقية (مستثنى في .gitignore)
├── .env.example             # نموذج المتغيرات المرفوع في Git
├── requirements.txt         # وثيقة الاعتماديات المثبتة
├── docs/
│   └── BACKEND_SETUP.md     # دليل التثبيت والتهيئة المحلي
└── src/
    ├── __init__.py
    ├── config/
    │   ├── __init__.py
    │   └── settings.py      # وحدة تحميل الإعدادات وفحص الأسرار
    ├── database/            # إعدادات الاتصال وحوض الاتصالات (موضوع 39)
    ├── api/                 # مسارات وعقود الـ API ومحددات الطلبات (موضوع 40)
    └── services/            # منطق العمل التجاري وقواعد النظام</pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 39: POSTGRESQL DATABASE SETUP (إعداد قاعدة البيانات والاتصال والأسرار)
 * Sequence Position: 39
 * ========================================================================= */
export const topic39PostgreSqlHtml = `
<section id="topic-39-postgresql" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 39 · تأسيس الخادم وقاعدة البيانات</span>
    <span class="step-pill">PostgreSQL والاتصال وإدارة المخطط عبر Migrations</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">PostgreSQL: إعداد قاعدة البيانات والاتصال والأسرار</h2>
      <div class="step-subtitle">سلسلة الاتصال، عزل بيانات الاعتماد، وإدارة التغييرات عبر آلية ترحيل معتمدة في بديل الإطار الذي تختاره</div>
    </div>
  </div>

  <!-- Educational Boundary Notice -->
  <div class="callout warning my-6">
    <div class="callout-header">
      <span class="callout-icon">⚠️</span>
      <span>تنبيه هندسي للحدود التعليمية</span>
    </div>
    <p class="leading-7 font-semibold">
      هذا الموضوع مخصص لإعداد قاعدة بيانات PostgreSQL لمشروع الطالب الخاص. تنفيذ هذا الموضوع لا ينشئ قاعدة بيانات ولا يربط أي Backend بالموقع التعليمي نفسه، حيث يظل الموقع التعليمي بنية مستعرض ثابتة تفاعلية لا تحتاج خادماً خلفياً.
    </p>
  </div>

  <!-- 1. Why PostgreSQL for the Student's Project -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. لماذا PostgreSQL؟ ومطابقة نموذج بيانات المشروع (ERD)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تم اختيار <strong>PostgreSQL</strong> كنظام إدارة قواعد البيانات العلائقية المعتمد في المسار لبناء مشروع الطالب لعدة أسباب هندسية جوهرية:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>الصرامة في تطبيق قيود التكامل المرجعي (Referential Integrity):</strong> فرض قيود المفاتيح الأجنبية (Foreign Keys) وفحوص التحقق (Check Constraints) التي تمنع حالات الفساد في البيانات.</li>
      <li><strong>الامتثال التام لمعايير ACID:</strong> ضمان تنفيذ المعاملات الحرجة (مثل خصم رصيد المعدة وحجزها للطالب) إما بنجاح كامل أو التراجع التام (Atomic Transactions).</li>
      <li><strong>الأنواع المتقدمة:</strong> دعم حقول التوقيت الزمني الدقيقة مع المنطقة الزمنية (<code>TIMESTAMPTZ</code>)، وحقول المعرفات الفريدة عالمياً (<code>UUID</code>)، وحقول البيانات شبه المهيكلة (<code>JSONB</code>).</li>
    </ul>

    <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] mt-4">
      <h4 class="font-bold text-[var(--text-main)] mb-2">مطابقة الجداول الخمسة المعتمدة في مشروع BorrowHub</h4>
      <p class="text-sm text-[var(--text-muted)] mb-3">
        تستند قاعدة بيانات المشروع تماماً إلى ما تم تصميمه في وثيقة <code>docs/ERD.md</code> وملف <code>docs/database.dbml</code> في الموضوعين 14 و15:
      </p>
      <div class="overflow-x-auto">
        <table class="min-w-full text-xs sm:text-sm border-collapse text-right">
          <thead>
            <tr class="border-b border-[var(--border-color)] bg-[var(--bg-card-subtle)]">
              <th class="p-2.5 font-bold text-[var(--text-main)]">الجدول (Table)</th>
              <th class="p-2.5 font-bold text-[var(--text-main)]">الوظيفة في النظام</th>
              <th class="p-2.5 font-bold text-[var(--text-main)]">الحقول والقيود المحورية</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border-color)] text-[var(--text-muted)]">
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">users</td>
              <td class="p-2.5">سجل بيانات الطلاب والمشرفين والإداريين</td>
              <td class="p-2.5"><code>email (UNIQUE)</code>, <code>role (student/staff/admin)</code></td>
            </tr>
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">equipment_categories</td>
              <td class="p-2.5">فئات وتصنيفات الأجهزة والمعدات</td>
              <td class="p-2.5"><code>slug (UNIQUE)</code>, <code>name</code></td>
            </tr>
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">equipment</td>
              <td class="p-2.5">بيانات الأجهزة وحالة المخزون الفيزيائي</td>
              <td class="p-2.5"><code>category_id (FK)</code>, <code>status</code>, <code>total/available_quantity</code></td>
            </tr>
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">loan_requests</td>
              <td class="p-2.5">طلبات الاستعارة ومواعيد الحجز والقرارات</td>
              <td class="p-2.5"><code>user_id (FK)</code>, <code>equipment_id (FK)</code>, <code>status</code></td>
            </tr>
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">loan_action_logs</td>
              <td class="p-2.5">سجل التدقيق والمراجعة التاريخي للإجراءات</td>
              <td class="p-2.5"><code>loan_request_id (FK)</code>, <code>actor_id (FK)</code>, <code>action</code></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <!-- 2. Connection Setup & Secrets -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. إعداد الاتصال وسلسلة URI وحوض الاتصالات (Connection Pooling)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يتم الاتصال بقاعدة بيانات PostgreSQL عبر سلسلة اتصال موحدة ومعيارية (URI Format) تأخذ البنية التالية:
    </p>
    <div class="bg-[var(--bg-card-subtle)] p-3 rounded-lg border border-[var(--border-color)] text-xs sm:text-sm font-mono text-center my-3" dir="ltr">
      <code>postgresql://[user]:[password]@[host]:[port]/[database]?sslmode=[mode]</code>
    </div>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="postgres-uri-encoding-proof">
      <h4 id="postgres-uri-encoding-proof" class="text-lg font-black">تجربة: كلمة المرور فيها @ و /، لماذا يتغير معنى الرابط؟</h4>
      <p class="mt-2 leading-7">بعض الرموز مثل <code dir="ltr">@ / ? # % +</code> تفصل أجزاء URI أو لها معنى خاص. إذا كانت ضمن قيمة خام لاسم مستخدم أو كلمة مرور أو اسم قاعدة، فإدخالها مباشرة في نص الرابط قد يغيّر ما يفهمه المحلل. <strong>الترميز Percent-encoding ليس تشفيرًا أمنيًا؛ الرابط بعد الترميز ما زال سرًا.</strong></p>
      <p class="mt-2 leading-7">إذا أعطاك المزوّد <code dir="ltr">DATABASE_URL</code> جاهزًا، مرّره كما هو ولا ترمّز الرابط كاملًا أو تعيد ترميز أجزاءه. وإذا أعطاك حقولًا منفصلة خامًا، فاستخدم منشئ اتصال المشغّل أو ترميز كل جزء وحده. المثال نفسه في إعدادات الموضوع 38 يستعمل URI الصريح أولًا، وإلا يبني URI بسيطًا لعنوان TCP باسم مضيف أو IPv4؛ الاتصالات المتعددة أو IPv6 أو Unix socket تحتاج خيارًا موثقًا مستقلًا.</p>
      <p class="mt-2 leading-7">انسخ المثال إلى <code dir="ltr">uri_parts_lab.py</code> وشغّله بـ <code dir="ltr">python uri_parts_lab.py</code> (Python 3.11+ دون <code dir="ltr">-O</code>). القيم مصطنعة، لا يقرأ إعداداتك ولا يفتح شبكة؛ <code dir="ltr">urlsplit</code> و<code dir="ltr">unquote</code> يختبران حفظ الأجزاء في هذا المثال فقط، لا صلاحية عنوان اتصال PostgreSQL كاملًا.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · uri_parts_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ تجربة ترميز رابط القاعدة">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

${databaseUriSelectorHtml}

from urllib.parse import unquote, urlsplit

# Synthetic fixture only; no real environment or database.
fixture = {
    "DB_USER": "demo@user",
    "DB_PASSWORD": "fixture@x:/ ?#%+ café",
    "DB_NAME": "demo/records",
    "DB_HOST": "127.0.0.1",
    "DB_PORT": "5432",
}

def matches_fixture(uri: str) -&gt; bool:
    try:
        p = urlsplit(uri)
        return (
            p.scheme == "postgresql"
            and unquote(p.username or "") == fixture["DB_USER"]
            and unquote(p.password or "") == fixture["DB_PASSWORD"]
            and unquote(p.path[1:]) == fixture["DB_NAME"]
            and p.hostname == fixture["DB_HOST"]
            and p.port == int(fixture["DB_PORT"])
            and not p.query and not p.fragment
        )
    except ValueError:
        return False

raw = (
    f"postgresql://{fixture['DB_USER']}:{fixture['DB_PASSWORD']}"
    f"@{fixture['DB_HOST']}:{fixture['DB_PORT']}/{fixture['DB_NAME']}"
)
assert not matches_fixture(raw)
print("raw interpolation: mismatch")

uri, source = select_database_uri(fixture)
assert source == "DB_FIELDS" and matches_fixture(uri)
print("encoded fields: exact match")

supplied = uri + "?sslmode=verify-full"
chosen, source = select_database_uri({
    **fixture, "DATABASE_URL": supplied, "DB_PORT": "stale"
})
assert chosen == supplied and source == "DATABASE_URL"
print("explicit URI: unchanged")

for label, changes in [
    ("empty explicit URI", {"DATABASE_URL": ""}),
    ("invalid host", {"DB_HOST": "host/path"}),
    ("invalid port", {"DB_PORT": "65536"}),
]:
    try:
        select_database_uri({**fixture, **changes})
    except ValueError:
        print(label + ": rejected")
    else:
        raise AssertionError(label)</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة من المحلل</summary>
        <ul class="list-disc ps-6 space-y-2 leading-7">
          <li>الدمج الخام لا يعيد الأجزاء الأصلية؛ الترميز مرة واحدة لكل قيمة يعيدها مطابقة.</li>
          <li>URI الصريح يبقى كما هو بما في ذلك <code dir="ltr">sslmode</code>؛ حتى لو كان DB_PORT المنفصل قديمًا. URI فارغ موجود ليس دعوة للرجوع إلى قاعدة افتراضية؛ ارفضه وسجّل خطأ الإعداد.</li>
          <li>المضيف والمنفذ غير الصالحين في الحقول المنفصلة يرفضان. طباعة أحكام الاختبار فقط تكفي؛ لا تطبع الرابط الكامل أو كلمة المرور قبل الترميز أو بعده.</li>
        </ul>
      </details>
      <p class="mt-3 text-sm leading-7">سجّل مصدر الاتصال الذي اختاره التطبيق (URI أم حقول)، ثم افحصه بمحلل المشغّل وتحقّق من الهدف فعليًا في بيئة اختبار قبل أي ترحيل. هذا المثال لا يتصل بـ PostgreSQL ولا يثبت حسابًا أو TLS. <a class="underline" href="#postgres-target-check">افتح فحص هوية القاعدة المستهدفة</a>. مراجع: <a class="underline" href="https://www.postgresql.org/docs/15/libpq-connect.html#LIBPQ-CONNSTRING">طرق بناء اتصال PostgreSQL</a> · <a class="underline" href="https://docs.python.org/3.12/library/urllib.parse.html#urllib.parse.quote">ترميز أجزاء URI في Python</a>.</p>
      <!-- reader-example-return:postgres-uri-encoding-proof -->
    </section>

    <section class="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="postgres-tls-mode">
      <h4 id="postgres-tls-mode" class="scroll-mt-28 text-lg font-black">تشفير الاتصال غير التحقّق من هوية الخادم</h4>
      <p class="mt-2 leading-8 text-[var(--text-muted)]">بيئة <bdi dir="ltr">dev</bdi> ممكن تتّصل بقاعدة مستضافة عن بُعد. لا تطفئ التشفير لمجرد إن اسم البيئة تطوير. الخيارات أدناه تخص <bdi dir="ltr">sslmode</bdi> مع <bdi dir="ltr">libpq</bdi> على اتصال TCP؛ اتبع توثيق مشغّل الاتصال والمزوّد لو كانت الإعدادات مختلفة.</p>
      <dl class="mt-3 grid grid-cols-1 gap-2 md:grid-cols-3">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold"><bdi dir="ltr">require</bdi></dt><dd class="mt-1 text-sm leading-7">يفرض اتصالًا مشفّرًا؛ لا يفحص تطابق اسم الخادم كما يفعل <bdi dir="ltr">verify-full</bdi>.</dd>
        </div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold"><bdi dir="ltr">verify-full</bdi></dt><dd class="mt-1 text-sm leading-7">يتحقّق من الشهادة واسم الخادم. استخدم اسم المضيف والشهادة الموثوقة من المزوّد عند الاتصال البعيد إذا كان يدعم هذا الوضع.</dd>
        </div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold"><bdi dir="ltr">disable</bdi></dt><dd class="mt-1 text-sm leading-7">يعطّل TLS. لا تجعله افتراضيًا للتطوير؛ إن احتجته لمختبر محلي معزول فليكن اختيارًا مقصودًا ومحدودًا.</dd>
        </div>
      </dl>
      <p class="mt-2 text-sm leading-7 text-[var(--text-muted)]">إذا فشل فحص الشهادة، راجع اسم المضيف وشهادة المزوّد بدل تعطيل التحقّق. وحتى بعد نجاح TLS تأكّد من <a class="underline" href="#postgres-target-check">هوية قاعدة التطوير قبل الترحيل</a>. <a class="underline" href="https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNECT-SSLMODE">خيارات الاتصال في توثيق PostgreSQL</a>.</p>
    </section>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">💡</span>
        <span>مفهوم حوض الاتصالات (Connection Pooling)</span>
      </div>
      <p class="leading-7">
        إنشاء اتصال TCP جديد وتوثيقه مع قاعدة البيانات في كل طلب HTTP هو عملية مكلفة برمجياً تستهلك الذاكرة وزمن المعالج. لذلك يستخدم خادم الإنتاج <strong>حوض اتصالات (Connection Pool)</strong> يحتفظ بعدد محدد مسبقاً من القنوات المفتوحة الجاهزة للاستخدام الفوري وإعادتها للحوض فور انتهاء الاستعلام.
      </p>
    </div>

    <!-- Code Block: Database Connection and Pooling Configuration -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Python · src/database/connection.py</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود الاتصال بقاعدة البيانات">نسخ الكود</button>
      </div>
      <pre class="code-content"><code># =============================================================================
# PostgreSQL Database Connection & Pooling Specification
# Compatible with framework drivers (psycopg, asyncpg, or framework engine)
# =============================================================================

from src.config.settings import settings


class DatabaseConfig:
    """إعدادات موفر الاتصال وحوض الاتصالات لقاعدة بيانات PostgreSQL"""
    
    DATABASE_URL: str = settings.DATABASE_URL
    
    # معايير حوض الاتصالات (Connection Pool Tuning)
    POOL_MIN_SIZE: int = 5       # الحد الأدنى للقنوات المفتوحة الدائمة
    POOL_MAX_SIZE: int = 20      # الحد الأقصى للقنوات في فترات ذروة الاستخدام
    POOL_TIMEOUT_SECONDS: int = 30 # مهلة انتظار الحصول على قناة من الحوض
    
    # اضبط TLS في إعداد الاتصال حسب المشغّل والمزوّد، لا حسب اسم البيئة.
    # في اتصال libpq بعيد يدعمه المزوّد: sslmode=verify-full.

    @classmethod
    def get_connection_summary(cls) -> dict:
        """عرض مصدر الإعداد فقط؛ ليس إثباتًا لهوية اتصال فعلي"""
        return {
            "engine": "PostgreSQL",
            "source": settings.DATABASE_URI_SOURCE,
            "target": "Not checked",
            "planned_pool_size": f"{cls.POOL_MIN_SIZE}-{cls.POOL_MAX_SIZE}"
        }
</code></pre>
    </div>
  </div>

  <!-- 3. Crucial Separation: Schema Planning vs. Schema Migrations -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. الفصل الجذري بين تخطيط قاعدة البيانات وتطبيق مخططها (Planning vs. Applying Schema)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      من أهم المفاهيم الهندسية التي يختبرها هذا المسار: <strong>عدم الخلط بين مرحلة تخطيط قاعدة البيانات ومرحلة تطبيق مخططها الفعلي</strong>:
    </p>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
      <div class="p-4 rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/50 dark:bg-amber-950/20">
        <h4 class="font-bold text-amber-900 dark:text-amber-200 mb-2 flex items-center gap-2">
          <span>📐</span> أولاً: مرحلة تخطيط قاعدة البيانات (Planning)
        </h4>
        <ul class="text-xs sm:text-sm space-y-1.5 text-slate-700 dark:text-slate-300 leading-6">
          <li>• <strong>مكان الإنجاز:</strong> المواضيع السابقة (14: ERD و15: DBML).</li>
          <li>• <strong>الأدوات المستخدمة:</strong> وثائق التصميم ومخططات الكيانات وdbdiagram.io.</li>
          <li>• <strong>المخرج:</strong> مواصفة معمارية ورقية/نصية تحدد الجداول والعلاقات والقيود.</li>
          <li>• <strong>ملاحظة:</strong> لا ترتبط هذه المرحلة بأي كود برمجي تنفيذي ولا تعدل أي قاعدة بيانات حقيقية.</li>
        </ul>
      </div>

      <div class="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20">
        <h4 class="font-bold text-emerald-900 dark:text-emerald-200 mb-2 flex items-center gap-2">
          <span>⚙️</span> ثانياً: مرحلة تطبيق المخطط عبر الترحيل (Applying via Migrations)
        </h4>
        <ul class="text-xs sm:text-sm space-y-1.5 text-slate-700 dark:text-slate-300 leading-6">
          <li>• <strong>مكان الإنجاز:</strong> المواضيع اللاحقة (41: Django أو 42: FastAPI).</li>
          <li>• <strong>الآلية المعتمدة:</strong> نظام ترحيل البيانات البرمجي المعتمد في <strong>بديل الإطار الذي تختاره</strong>.</li>
          <li>• <strong>المخرج:</strong> ملفات ترحيل مهيكلة ومرقمة زمنيّاً داخل مستودع Git.</li>
          <li>• <strong>القاعدة الصارمة:</strong> يُحظر تنفيذ أوامر <code>CREATE TABLE</code> يدوياً في الإنتاج.</li>
        </ul>
      </div>
    </div>

    <!-- Deep Data Architecture, Supabase & Prompt 2 Section -->
    <div class="p-5 my-6 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-card)]">
      <div class="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold text-base">
        <span>🐘</span>
        <span>القرار الهندسي: حسم نوع قاعدة البيانات، استخدام Supabase، وتوليد ERD وآلة الحالات</span>
      </div>
      <p class="text-sm leading-7 text-[var(--text-main)] mb-3">
        قبل أن يبدأ الوكيل بكتابة أي نماذج (Models)، نحسم القرارات الهندسية لقاعدة البيانات وفق 3 ثوابت:
      </p>
      
      <div class="space-y-3 mb-4 text-xs sm:text-sm text-[var(--text-muted)] leading-6">
        <div class="p-3 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
          <strong class="text-[var(--text-main)]">1. لماذا PostgreSQL وليس NoSQL (مثل MongoDB)؟</strong>
          <br />
          الأنظمة التجارية والمالية وحجوزات المستخدمين تشترط خصائص <strong>ACID</strong> التامة، وقيود المفاتيح الأجنبية لمنع تيتّم السجلات (Orphaned Records)، والأقفال الذرية (Row-Level Locking عبر <code>select_for_update</code>) لمنع بيع نفس السلعة أو المقعد مرتين في نفس اللحظة.
        </div>
        <div class="p-3 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
          <strong class="text-[var(--text-main)]">2. لو اخترت Supabase كـ PostgreSQL مُدار:</strong>
          <br />
          في هذا المسار يتصل خادم مشروعك بالقاعدة، سواء اخترت Django أو FastAPI، من خلال إعداد اتصال محفوظ على الخادم مثل <code dir="ltr">DATABASE_URL</code>. قواعد الصلاحيات والترحيلات مسؤولية الخادم، ولا تُرسل كلمة مرور القاعدة إلى الواجهة. يمكن استخدام PostgreSQL محليًا أو عند مزوّد آخر؛ Supabase خيار وليس شرطًا.
        </div>
        <div class="p-3 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
          <strong class="text-[var(--text-main)]">3. المعرفات البادئة وآلة الحالات (State Machine):</strong>
          <br />
          نلزم الوكيل باستخدام معرفات واضحة ذات معنى (مثل <code>usr_*</code> للمستخدمين، <code>ord_*</code> للطلبات) بدلاً من الأرقام التسلسلية العشوائية، ونرسم آلة حالات الكيان الرئيسي وحالاته المغلقة نهائياً (مثل: <code>CANCELLED</code> أو <code>COMPLETED</code>).
        </div>
      </div>

      <!-- Copyable Prompt 2 Box -->
      <div class="code-container my-4" dir="ltr">
        <div class="code-header">
          <span class="code-lang">Prompt 2 · حسم نوع قاعدة البيانات وتوليد ERD وآلة الحالات</span>
          <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
        </div>
        <pre class="code-content"><code>بصفتك مهندس بيانات أول (Senior Data Engineer) لمشروع [اسم_مشروعك]:
1. حلل متطلبات البيانات لنظام [اسم_مشروعك]، وقارن باختصار بين قواعد البيانات العلائقية SQL (PostgreSQL) وقواعد المستندات NoSQL، واشرح سبب اختيار PostgreSQL لمشروعي من حيث المعاملات المالية/التشغيلية (ACID)، وسلامة العلاقات (Foreign Keys)، وقفل التزامن (select_for_update).
2. أنشئ وثيقة ERD.md متضمنة مخطط Mermaid كامل لكافة الجداول والعلاقات [الكيانات_الأساسية].
3. استخدم معرفات بادئة فريدة لكل جدول (مثل usr_*, item_*, req_*) لتسهيل التدقيق والربط.
4. حدد قيود السلامة (Unique, Check, Not Null) وسياسات الحذف المالي/التشغيلي الصارمة (RESTRICT مقابل Soft Delete).
5. ارسم مخطط آلة الحالات (State Machine) لدورة حياة الكيان الرئيسي [الكيان_صاحب_الحالات] موضحاً شروط كل انتقال والحالات المغلقة نهائياً.</code></pre>
      </div>
      <p class="text-xs text-[var(--text-muted)]">
        💡 <strong>نصيحة للطالب:</strong> راجع ملف <code>ERD.md</code> الناتج وتأكد من أن الكيان الرئيسي له حالات واضحة (مثال: طلب قيد الانتظار -> مدفوع -> مكتمل) قبل البدء ببرمجة أي تطبيق.
      </p>
    </div>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="postgres-provider-choice">
      <h4 id="postgres-provider-choice" class="scroll-mt-28 text-lg font-black">كيف تختار اتصال التشغيل أو الترحيل في Supabase؟</h4>
      <p class="mt-2 leading-8 text-[var(--text-muted)]">مثال توضيحي: عندك خادم BorrowHub شغال، وبدك لاحقًا تطبّق ترحيلًا بعد مراجعته. قبل النسخ من لوحة المزوّد، حدّد هدف الاتصال (تشغيل أم ترحيل)، وتأكد إنه لنفس قاعدة التطوير اللي راجعتها، لا قاعدة الإنتاج.</p>
      <dl class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold">الترحيل وأوامر الصيانة</dt>
          <dd class="mt-1 text-sm leading-7">في Supabase، الاتصال المباشر هو الخيار الموصى به للترحيل. إذا شبكتك لا توصل للعنوان المباشر، راجع خيار <bdi dir="ltr">Session pooler</bdi> وتوافقه مع أداة الترحيل قبل استخدامه؛ لا تستبدله تلقائيًا بعنوان <bdi dir="ltr">Transaction pooler</bdi>.</dd>
        </div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <dt class="font-bold">طلبات التطبيق</dt>
          <dd class="mt-1 text-sm leading-7">ملاءمة الاتصال تعتمد على نوع الخادم وشروط المشغّل. تجميع المعاملات قد يلائم الطلبات القصيرة والمتقطعة، لكنه لا يدعم العبارات المحضّرة في هذا الوضع عند Supabase. راجع الإعداد قبل اعتماده.</dd>
        </div>
      </dl>
      <p class="mt-3 text-sm leading-7 text-[var(--text-muted)]">الخطة المجانية لها حدود وقد يتوقّف مشروع غير نشط مؤقتًا؛ افحص حالة المشروع قبل ما تعتبر توقف الاتصال خطأ بالكود. لا تفترض أن الخطة مناسبة تلقائيًا لإنتاج يحتاج توفرًا دائمًا.</p>
      <p class="mt-1 text-sm leading-7 text-[var(--text-muted)]">مراجع المزوّد: <a class="underline" href="https://supabase.com/docs/guides/database/connecting-to-postgres">خيارات الاتصال بقاعدة PostgreSQL</a>، <a class="underline" href="https://supabase.com/docs/guides/platform/free-project-pausing">إيقاف المشاريع غير النشطة</a>.</p>
    </section>

    <!-- SVG Diagram: Schema Planning vs Schema Applying Workflow -->
    <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (39): دورة حياة مخطط البيانات: من التحليل الورقي (ERD) إلى ملفات الترحيل والتطبيق في قاعدة البيانات</h4>
    <p id="postgresql-database-setup-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
    <div class="diagram-box my-8" data-authored-diagram-scroll style="--diagram-native-width:840px" dir="ltr" role="region" tabindex="0" aria-label="عرض تخطيط وتطبيق PostgreSQL بالحجم الكامل" aria-describedby="postgresql-database-setup-diagram-scroll-help">
      <svg viewBox="0 0 840 260" width="840" height="260" style="background: #0f172a; border-radius: 12px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط الفصل بين تخطيط وتطبيق قاعدة البيانات">
        <rect data-diagram-ground x="0" y="0" width="840" height="260" rx="12" fill="#0f172a"/>
          <!-- Stage 1: Planning -->
          <rect x="20" y="30" width="220" height="200" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
          <text x="130" y="65" fill="#f59e0b" font-size="14" font-weight="bold" text-anchor="middle">1. مرحلة التخطيط (المواضيع 14-15)</text>
          <rect x="35" y="85" width="190" height="35" rx="6" fill="#0f172a"/>
          <text x="130" y="107" fill="#cbd5e1" font-size="12" text-anchor="middle">docs/ERD.md (مخطط العلاقات)</text>
          <rect x="35" y="130" width="190" height="35" rx="6" fill="#0f172a"/>
          <text x="130" y="152" fill="#cbd5e1" font-size="12" text-anchor="middle">docs/database.dbml</text>
          <rect x="35" y="175" width="190" height="35" rx="6" fill="#451a03" stroke="#f59e0b" stroke-dasharray="2 2"/>
          <text x="130" y="197" fill="#fde68a" font-size="11" text-anchor="middle">تصميم مفاهيمي بدون كود تنفيذي</text>

          <!-- Arrow 1 -> 2 -->
          <path d="M 240 130 L 290 130" stroke="#10b981" stroke-width="3" fill="none"/>

          <!-- Stage 2: Models & Migrations in Framework Choice -->
          <rect x="290" y="20" width="260" height="220" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
          <text x="420" y="55" fill="#6ee7b7" font-size="15" font-weight="bold" text-anchor="middle">2. بديل الإطار الذي تختاره</text>
          <rect x="305" y="75" width="230" height="40" rx="6" fill="#022c22"/>
          <text x="420" y="100" fill="#f8fafc" font-size="12" text-anchor="middle">نماذج الكود (ORM Models)</text>
          <text x="420" y="138" fill="#a7f3d0" font-size="12" text-anchor="middle">• توليد ملفات الترحيل (Migrations)</text>
          <text x="420" y="162" fill="#a7f3d0" font-size="12" text-anchor="middle">• تتبع التغييرات في مستودع Git</text>
          <text x="420" y="186" fill="#a7f3d0" font-size="12" text-anchor="middle">• افحص قابلية التراجع</text>
          <text x="420" y="215" fill="#fbbf24" font-size="11" text-anchor="middle">Django Migrations أو Alembic/FastAPI</text>

          <!-- Arrow 2 -> 3 -->
          <path d="M 550 130 L 600 130" stroke="#10b981" stroke-width="3" fill="none"/>

          <!-- Stage 3: Real Database -->
          <rect x="600" y="30" width="220" height="200" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
          <text x="710" y="65" fill="#38bdf8" font-size="14" font-weight="bold" text-anchor="middle">3. قاعدة البيانات (PostgreSQL)</text>
          <rect x="615" y="85" width="190" height="35" rx="6" fill="#0f172a"/>
          <text x="710" y="107" fill="#cbd5e1" font-size="12" text-anchor="middle">تطبيق DDL على هدف متحقق</text>
          <rect x="615" y="130" width="190" height="35" rx="6" fill="#0f172a"/>
          <text x="710" y="152" fill="#cbd5e1" font-size="12" text-anchor="middle">سجل الترحيلات حسب الإطار</text>
          <rect x="615" y="175" width="190" height="35" rx="6" fill="#022c22" stroke="#10b981"/>
          <text x="710" y="197" fill="#6ee7b7" font-size="11" text-anchor="middle">تحقق من المخطط والقيم</text>
        </svg>
    </div>
    <section aria-label="شرح تخطيط وتطبيق PostgreSQL" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>ابدأ من ERD وDBML المعتمدين بوصفهما تخطيطًا للعلاقات والقيود. وجودهما لا يثبت إنشاء جدول أو تطبيق قيد.</li><li>اختر إطار العمل وراجع نماذجه وملفات الترحيل. توليد ملف الترحيل لا يثبت تطبيقه؛ افحص التوافق وخطة التراجع بدل وعد باسترجاع كل البيانات.</li><li>قبل التطبيق تحقق من هوية الهدف المعزول والإذن، ثم افحص المخطط والقيم والقيود بعد التنفيذ. سجل التتبع أو نجاح أمر DDL وحده لا يثبت اتساق بيانات مشروعك.</li></ol></section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="postgres-target-check">
      <h4 id="postgres-target-check" class="scroll-mt-28 text-lg font-black">قبل أي ترحيل: تأكّد إنك على القاعدة الصح</h4>
      <p class="mt-2 leading-8 text-[var(--text-muted)]"><strong>المطلوب الآن: فحص اتصال التطوير فقط، دون تعديل المخطط.</strong> الاستعلام التالي يقرأ اسم القاعدة ودور الاتصال، لكنه ما بيثبت وحده إن القاعدة معزولة أو إنها التطوير.</p>
      <div class="code-container my-4" dir="ltr">
        <div class="code-header"><span class="code-lang">SQL · Read-only connection check</span><button class="copy-btn" type="button" aria-label="نسخ استعلام فحص الاتصال">نسخ الكود</button></div>
        <pre class="code-content"><code>SELECT
  1 AS reachable,
  current_database() AS database_name,
  current_user AS database_role;</code></pre>
      </div>
      <p class="leading-8 text-[var(--text-muted)]"><strong>مثال تمثيلي:</strong> في BorrowHub اسم القاعدة <bdi dir="ltr">borrowhub</bdi> والدور <bdi dir="ltr">borrowhub_migrator</bdi> متطابقان في الاختبار والإنتاج، لكن حساب الاستضافة أو معرّف مشروع قاعدة البيانات مختلف. رجع الاستعلام بالأسماء المتوقعة، ولسّه ما تحققت من المشروع الفعلي. هل تكمل؟</p>
      <details class="group mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
        <summary class="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اكشف القرار وسببَه <span aria-hidden="true" class="group-open:rotate-180">▾</span></summary>
        <p class="border-t border-[var(--border-color)] p-3 leading-8"><strong>لا تشغّل ترحيل.</strong> طابق هوية الهدف الفعلي في إعدادات الأمر مع خدمة التطوير المعتمدة: اسم الخدمة المحلية أو معرّف المشروع عند المزود، واسم القاعدة والدور. اسم ملف <bdi dir="ltr">.env</bdi> أو نجاح الاتصال مش دليل كافٍ. سجّل البيئة المتحقّقة والنتيجة في <bdi dir="ltr">docs/MIGRATION_STRATEGY.md</bdi> دون كلمات مرور أو رابط الاتصال الكامل. إن ما قدرت تتحقق، سجّل <bdi dir="ltr">Not Run</bdi> وتوقّف.</p>
      </details>
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="postgres-schema-resolution-proof">
      <h4 id="postgres-schema-resolution-proof" class="text-lg font-black">مختبر PostgreSQL: نفس القاعدة والدور، ليش قرأنا جدولًا مختلفًا؟</h4>
      <p class="mt-2 leading-7">حتى بعد التحقق من هوية خدمة التطوير، قد يتكرر اسم الجدول داخل أكثر من مخطط (schema) في القاعدة نفسها. <code dir="ltr">search_path</code> يحدد مسار البحث عن الاسم غير المؤهل. في عينة BorrowHub، المخططان training_a وtraining_b فيهما جدول items بنفس المعرّف 101 وعدد الصفوف، لكن الكمية 2 في A و9 في B. نجاح الاتصال والعدّ لا يثبتان أي جدول قرأناه. ثم نضيف جدول scratch مؤقت بنفس الاسم في نفس الاتصال، لنتحقق من هوية الجدول حتى إذا بقي current_schema كما هو.</p>
      <p class="mt-2 leading-7">المثال يستخدم PostgreSQL المضمّن عبر PGlite 0.6.4 في الذاكرة فقط. في مجلد تدريب مستقل مع Node.js 24 وnpm جهّز الاعتمادية بـ <code dir="ltr">npm init -y</code> ثم <code dir="ltr">npm install --save-exact @electric-sql/pglite@0.6.4</code> (يحتاج إنترنت أول مرة). انسخ الملف <bdi dir="ltr"><code>postgres_schema_resolution_lab.mjs</code></bdi> وشغّل <code dir="ltr">node postgres_schema_resolution_lab.mjs</code> هناك. لا عنوان اتصال أو كلمة مرور أو Docker؛ لا تطبّق هذه الأوامر على قاعدة مشروعك. الحزمة الدراسية لا ترفق اعتماديات npm.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_schema_resolution_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر اختيار مخطط PostgreSQL">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
const rows = async sql =&gt; (await db.query(sql)).rows;
const identity = () =&gt; rows(
  "SELECT current_database() AS db, current_user AS role"
);
const schema = async () =&gt;
  (await rows("SELECT current_schema() AS name"))[0].name;

// These names are fixed by the sample, never supplied by a user.
const read = table =&gt; rows(
  "SELECT n.nspname AS schema_name, i.id, i.available_count " +
  "FROM " + table + " AS i " +
  "JOIN pg_catalog.pg_class c ON c.oid = i.tableoid " +
  "JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace " +
  "ORDER BY i.id"
);

try {
  await db.exec(
    "CREATE SCHEMA training_a; CREATE SCHEMA training_b;" +
    "CREATE TABLE training_a.items (id INT PRIMARY KEY, available_count INT);" +
    "CREATE TABLE training_b.items (id INT PRIMARY KEY, available_count INT);" +
    "CREATE TABLE training_b.only_b (id INT PRIMARY KEY, available_count INT);" +
    "INSERT INTO training_a.items VALUES (101, 2);" +
    "INSERT INTO training_b.items VALUES (101, 9);" +
    "INSERT INTO training_b.only_b VALUES (102, 4);"
  );
  const A = [{ schema_name: "training_a", id: 101, available_count: 2 }];
  const B = [{ schema_name: "training_b", id: 101, available_count: 9 }];
  const initialIdentity = await identity();
  await db.exec("SET search_path TO training_a, training_b");
  assert.equal(await schema(), "training_a");
  assert.deepEqual(await read("items"), A);
  assert.deepEqual(await read("only_b"),
    [{ schema_name: "training_b", id: 102, available_count: 4 }]);
  console.log("A first: items=A:101:2; only_b=B:102:4");

  for (const end of ["COMMIT", "ROLLBACK"]) {
    await db.exec("BEGIN");
    await db.exec("SET LOCAL search_path TO training_b, training_a");
    assert.deepEqual(await identity(), initialIdentity);
    assert.equal(await schema(), "training_b");
    assert.deepEqual(await read("items"), B);
    assert.deepEqual(await read("training_a.items"), A);
    console.log(end + " pending: items=B:101:9; explicit A:101:2");
    await db.exec(end);
    assert.equal(await schema(), "training_a");
    assert.deepEqual(await read("items"), A);
    console.log(end + " ended: items=A:101:2");
  }

  await db.exec("BEGIN");
  await db.exec("SET search_path TO training_b, training_a");
  await db.exec("COMMIT");
  assert.deepEqual(await identity(), initialIdentity);
  assert.equal(await schema(), "training_b");
  assert.deepEqual(await read("items"), B);
  assert.deepEqual(await read("training_a.items"), A);
  assert.deepEqual(await read("training_b.items"), B);
  console.log("session SET + COMMIT: items=B:101:9; both exact tables intact");

  // Ordinary SET is itself transactional: rollback restores B.
  await db.exec("BEGIN");
  await db.exec("SET search_path TO training_a, training_b");
  assert.deepEqual(await read("items"), A);
  await db.exec("ROLLBACK");
  assert.equal(await schema(), "training_b");
  assert.deepEqual(await read("items"), B);
  console.log("session SET + ROLLBACK: pending A, ended B");

  // A scratch table in this isolated connection has the same name.
  await db.exec("SET search_path TO training_a, training_b");
  await db.exec("BEGIN");
  await db.exec("CREATE TEMP TABLE items (id INT PRIMARY KEY, available_count INT) ON COMMIT DROP");
  await db.exec("INSERT INTO pg_temp.items VALUES (101, 99)");
  const temporary = (await rows(
    "SELECT nspname FROM pg_catalog.pg_namespace WHERE oid=pg_my_temp_schema()"
  ))[0].nspname;
  assert.ok(temporary.startsWith("pg_temp_"));
  const T = [{schema_name:temporary,id:101,available_count:99}];
  assert.deepEqual(await identity(), initialIdentity);
  assert.equal(await schema(), "training_a");
  assert.deepEqual(await read("items"), T);
  assert.deepEqual(await read("pg_temp.items"), T);
  assert.deepEqual(await read("training_a.items"), A);
  assert.deepEqual(await read("training_b.items"), B);
  console.log("implicit temp: current_schema=A; items=TEMP:101:99; explicit A:101:2");

  await db.exec("SET LOCAL search_path TO training_a, training_b, pg_temp");
  assert.equal(await schema(), "training_a");
  assert.deepEqual(await read("items"), A);
  assert.deepEqual(await read("pg_temp.items"), T);
  console.log("explicit temp last: items=A:101:2; explicit TEMP:101:99");
  await db.exec("COMMIT");
  assert.deepEqual(await rows(
    "SELECT to_regclass('pg_temp.items') IS NULL AS dropped"
  ), [{dropped:true}]);
  assert.equal(await schema(), "training_a");
  assert.deepEqual(await read("items"), A);
  assert.deepEqual(await read("training_a.items"), A);
  assert.deepEqual(await read("training_b.items"), B);
  assert.deepEqual(await identity(), initialIdentity);
  console.log("ON COMMIT DROP: temp gone; A and B unchanged");
  console.log("same database and role; external PostgreSQL and pool NOT RUN");
} finally {
  await db.close();
}</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف المخطط الفعلي وقيمة الصف</summary>
        <ol class="list-decimal ps-6 space-y-2 leading-7">
          <li>عندما A أولًا نقرأ items من A: 101=2. لكن only_b موجود في B فقط، فيُقرأ منه 102=4 رغم أن <code dir="ltr">current_schema()</code> يرجع A. لهذا لا يكفي فحص أول مخطط لإثبات الجدول الفعلي؛ نستعمل OID الجدول للصف الموجود ونقرأ اسمه ومخططه من كتالوج PostgreSQL.</li>
          <li>داخل المعاملة، <code dir="ltr">SET LOCAL</code> يجعل B أولًا: items يقرأ 101=9، بينما الاسم المؤهل training_a.items يرجع 101=2. اسم القاعدة والدور لم يتغيرا.</li>
          <li>بعد COMMIT أو ROLLBACK يعود إعداد الجلسة A؛ تعود القراءة غير المؤهلة إلى 101=2. لم نغيّر صفوف الجداول.</li>
          <li>في معاملة منفصلة، <code dir="ltr">SET</code> بدون LOCAL ثم COMMIT يبقى في الجلسة؛ items يرجع 101=9. القراءتان المؤهلتان تؤكدان أن الجدولين ما زالا مستقلين.</li>
          <li>في معاملة ثانية، SET العادي يجعل القراءة A أثناء المعاملة، لكن ROLLBACK يعيد إعداد الجلسة B. لا تعمّم بقاء SET على معاملة تراجعت.</li>
          <li>بعد إعادة المسار A أولًا، ننشئ جدولًا مؤقتًا اسمه items داخل معاملة، بالمعرّف 101 والكمية 99. يبقى <bdi dir="ltr"><code>current_schema()</code></bdi> = A لكن الاسم غير المؤهل يحل إلى جدول TEMP في هذه العينة؛ القراءات المؤهلة A وB ما زالت 2 و9. نستخرج اسم المخطط المؤقت الفعلي من كتالوج الاتصال، لا نفترض رقم اللاحقة.</li>
          <li>حين نضع pg_temp صراحةً آخر مسار البحث داخل المعاملة، ترجع القراءة غير المؤهلة A=2 رغم بقاء المؤقت قابلًا للقراءة باسمه المؤهل. بعد COMMIT، <bdi dir="ltr"><code>ON COMMIT DROP</code></bdi> يزيل الجدول المؤقت، لا الجدولين الدائمين. افحص اختفاء المؤقت وقراءة القيم الدائمة وهوية الاتصال، لا الرمز 200 أو العدد وحده.</li>
        </ol>
      </details>
      <p class="mt-3 leading-7">سجّل في <bdi dir="ltr"><code>docs/MIGRATION_STRATEGY.md</code></bdi> هوية الخدمة أولًا، ثم المخطط المستهدف ومسار البحث ونتيجة قراءة الجدول المقصود من نفس سياق الاتصال. الاسم المؤهل يقلل التباس الجدول، لكنه لا يثبت أن الخدمة صحيحة أو أن الدور مخوّل؛ لا تغيّر مسار البحث أو الصلاحيات في بيئة غير معتمدة. هذه تجربة اتصال واحد داخل الذاكرة، لا تفحص connection pool أو صلاحيات أدوار أو تزامن أو ترحيل خادم خارجي. لا تفترض أن كل جدول مؤقت يُحذف عند COMMIT؛ عرّف سياسته صراحةً وافحص حالة الاتصال المعزول. لا تغيّر مسار البحث في خدمة فعلية دون فهم عمر الجلسة وتحديد الجدول من العقد. لا تمرّر أسماء جداول من مدخلات المستخدم إلى تجميع SQL. عند تعذر التشغيل سجّل «لم يُنفّذ». مراجع: <a href="https://www.postgresql.org/docs/19/ddl-schemas.html" class="underline">PostgreSQL: المخططات ومسار البحث</a> · <a href="https://www.postgresql.org/docs/19/sql-set.html" class="underline">SET وSET LOCAL</a>.</p>
      <!-- reader-example-return:postgres-schema-resolution-proof -->
    </section>

    <section class="callout note my-6" aria-labelledby="migration-unique-local-lab">
      <h4 id="migration-unique-local-lab" class="text-lg font-black">جرّب قيدًا فريدًا على بيانات قديمة قبل اعتماد الترحيل</h4>
      <p class="mt-2 leading-7">افترض في عينة تدريبية من BorrowHub أنّ سياسة المشروع المعتمدة تطلب رقمًا تسلسليًا فريدًا لكل معدّة. في البيانات القديمة، سجلّا 101 و102 يحملان نفس الرقم DEMO-A. نجاح توليد ملف الترحيل لا يعني أن البيانات الموجودة ستقبل القيد الجديد.</p>
      <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> إذا حاولنا إنشاء فهرس فريد على البيانات الموجودة، ماذا يحدث؟ هل اختفى أي سجل؟ وهل يمكن فرض القيد بعد تصحيح الرقم من مصدر موثوق؟</p>
      <p class="mt-2 leading-7">انسخ المقطع لملف تدريبي جديد <bdi dir="ltr"><code>unique_migration_lab.py</code></bdi> ثم شغّله بـ <bdi dir="ltr"><code>python unique_migration_lab.py</code></bdi> (Python 3.11 أو 3.12 دون <code dir="ltr">-O</code>). يستخدم SQLite في الذاكرة فقط؛ لا يقرأ قاعدة مشروعك ولا يحتاج كلمة مرور أو خادم PostgreSQL. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header">
          <span class="code-lang">Python / SQLite · unique_migration_lab.py · قاعدة في الذاكرة</span>
          <button class="copy-btn" type="button" aria-label="نسخ مختبر ترحيل القيد الفريد">نسخ</button>
        </div>
        <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    with db:
        db.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, serial TEXT NOT NULL)")
        db.executemany("INSERT INTO items VALUES (?, ?)", [
            (101, "DEMO-A"), (102, "DEMO-A"), (103, "DEMO-C")
        ])

    def rows():
        return db.execute("SELECT id, serial FROM items ORDER BY id").fetchall()

    def duplicates():
        return db.execute(
            "SELECT serial, COUNT(*) FROM items "
            "GROUP BY serial HAVING COUNT(*) &gt; 1 ORDER BY serial"
        ).fetchall()

    def unique_indexes():
        return [r[1] for r in db.execute("PRAGMA index_list(items)") if r[2]]

    before = rows()
    print("Before:", before)
    print("Duplicates:", duplicates())
    assert duplicates() == [("DEMO-A", 2)]

    try:
        with db:
            db.execute("CREATE UNIQUE INDEX serial_unique ON items(serial)")
    except sqlite3.IntegrityError:
        print("Unique index rejected")
    else:
        raise AssertionError("Expected existing duplicate rejection")
    print("After rejected migration:", rows(), unique_indexes())
    assert rows() == before and unique_indexes() == []

    # Fictional reviewed source confirms the serial for item 102 only.
    with db:
        db.execute("UPDATE items SET serial = ? WHERE id = ?", ("DEMO-B", 102))
        assert duplicates() == []
        db.execute("CREATE UNIQUE INDEX serial_unique ON items(serial)")
    corrected = [(101, "DEMO-A"), (102, "DEMO-B"), (103, "DEMO-C")]
    print("After reviewed correction:", rows(), unique_indexes())
    assert rows() == corrected and unique_indexes() == ["serial_unique"]

    try:
        with db:
            db.execute("INSERT INTO items VALUES (104, 'DEMO-A')")
    except sqlite3.IntegrityError:
        print("New duplicate rejected")
    else:
        raise AssertionError("Expected rejection")
    print("Final:", rows())
    assert rows() == corrected</code></pre>
      </div>
      <ol class="grid gap-2 sm:grid-cols-3 my-3 text-sm leading-7">
        <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">١. قبل القيد</strong> نقرأ الصفوف الثلاثة ونكتشف أن DEMO-A مكرر مرتين. محاولة الفهرس تفشل، وتبقى الصفوف والفهارس كما كانت.</li>
        <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">٢. تصحيح بمصدر معتمد</strong> في العينة فقط، مصدر تدريبي مراجع يؤكد أن السجل 102 رقمه DEMO-B. نغيّر القيمة المحددة، ونقرأ المكررات قبل الفهرس؛ لا نحذف أي سجل.</li>
        <li class="rounded-xl border border-[var(--border-color)] p-3"><strong class="block">٣. بعد القيد</strong> الفهرس موجود، ومحاولة إضافة رقم DEMO-A للسجل 104 ترفض. نعيد قراءة المعرفات والقيم، مش بس عدد الصفوف.</li>
      </ol>
      <p class="mt-2 leading-7"><strong>إذا المصدر مش معروف:</strong> لا تختَر رقمًا عشوائيًا، ولا تحذف أقدم سجل لتنجح العملية. اكتب المكررات المتأثرة وقرار التصحيح غير المحسوم، وأجّل القيد حتى يصير القرار معتمدًا.</p>
      <p class="mt-2 leading-7"><strong>حدّ الدليل:</strong> هذا مختبر قيد فريد في SQLite، لا يثبت ترحيل PostgreSQL أو Django أو Alembic أو سلوك الأقفال مع التزامن. في مشروعك اختبر مسار الترحيل الفعلي على قاعدة اختبار معزولة وبيانات اصطناعية تمثّل الحالات القديمة؛ سجّل الإصدار، والصفوف قبل وبعد، وفحص رفض التكرار، وخطة التعافي. لا تطبّق DDL يدويًا على الإنتاج.</p>
      <a href="/learn/production/18" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">تابع لمحاضرة 18: مراجعة الترحيل قبل الإصدار</a>
      <!-- reader-example-return:migration-unique-local-lab -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="postgres-normalized-unique-proof">
      <h4 id="postgres-normalized-unique-proof" class="text-lg font-black">مختبر PostgreSQL: القيد الفريد نجح، بس الأسماء متكررة بعد التطبيع؟</h4>
      <p class="mt-2 leading-7">نفترض أكوادًا تدريبية ضمن فريق، لا معرّفات مستخدمين أو كلمات مرور. العقد الجديد يعتبر الحروف الإنجليزية الكبيرة والصغيرة متساوية ويتجاهل المسافة ASCII عند الطرفين فقط. الكود <bdi dir="ltr">" AB-1 "</bdi> والكود <bdi dir="ltr">"ab-1"</bdi> يصيران نفس القيمة داخل الفريق A؛ الفريق B يحق له نفس الكود. لو فحصنا التفرد على النص الخام، قد لا نرى تكرارًا رغم مخالفة العقد الجديد.</p>
      <p class="mt-2 leading-7">نستخدم محرك PostgreSQL المضمّن عبر PGlite 0.6.4 في الذاكرة. جهّز مجلد تدريب مستقل مع Node.js 24 وnpm: <code dir="ltr">npm init -y</code> ثم <bdi dir="ltr"><code>npm install --save-exact @electric-sql/pglite@0.6.4</code></bdi>؛ أول تثبيت يحتاج إنترنت. انسخ <bdi dir="ltr"><code>postgres_normalized_unique_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node postgres_normalized_unique_lab.mjs</code></bdi>. لا عنوان اتصال أو كلمة مرور أو قاعدة مشروع. الحزمة لا ترفق اعتماديات npm.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_normalized_unique_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التفرد بعد التطبيع">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
const rows = async () =&gt; (await db.query(
  "SELECT id, team, label FROM aliases ORDER BY id"
)).rows;
const collisions = async () =&gt; (await db.query(
  "SELECT team, lower(btrim(label)) AS code, array_agg(id ORDER BY id) AS ids " +
  "FROM aliases GROUP BY team, lower(btrim(label)) HAVING count(*) &gt; 1 " +
  "ORDER BY team, code"
)).rows;
const indexNames = async () =&gt; (await db.query(
  "SELECT indexname FROM pg_indexes WHERE tablename='aliases' " +
  "AND indexname IN ('raw_unique','normalized_unique') ORDER BY indexname"
)).rows.map(row =&gt; row.indexname);
async function rejected(sql,label) {
  await assert.rejects(() =&gt; db.exec(sql),
    error =&gt; error.code === "23505", label);
}

try {
  // Fixture contract: ASCII labels, nonempty after trimming ASCII spaces.
  await db.exec([
    'CREATE TABLE aliases (id integer PRIMARY KEY, team text NOT NULL,',
    'label text COLLATE "C" NOT NULL,',
    "CHECK (label ~ '^[ A-Za-z0-9-]+$' AND btrim(label) &lt;&gt; ''));",
    "INSERT INTO aliases VALUES",
    "(101,'A',' AB-1 '),(102,'A','ab-1'),(103,'B','AB-1');",
    "CREATE UNIQUE INDEX raw_unique ON aliases(team,label);"
  ].join(" "));
  const original = [
    {id:101,team:"A",label:" AB-1 "},
    {id:102,team:"A",label:"ab-1"},
    {id:103,team:"B",label:"AB-1"},
  ];
  assert.deepEqual(await rows(), original);
  assert.deepEqual(await indexNames(), ["raw_unique"]);
  assert.deepEqual(await collisions(), [{team:"A",code:"ab-1",ids:[101,102]}]);
  console.log("raw unique accepted; normalized collision team A IDs 101,102");

  const ddl = "CREATE UNIQUE INDEX normalized_unique " +
    "ON aliases(team, lower(btrim(label)))";
  await rejected(ddl, "old normalized collision");
  assert.deepEqual(await rows(), original, "old rows unchanged");
  assert.deepEqual(await indexNames(), ["raw_unique"], "no new index");
  console.log("normalized index rejected 23505; old data/index unchanged");

  // Fictional reviewed source confirms label AB-2 for ID 102 only.
  await db.query("UPDATE aliases SET label=$1 WHERE id=$2", ["AB-2",102]);
  const corrected = [original[0], {id:102,team:"A",label:"AB-2"}, original[2]];
  assert.deepEqual(await rows(), corrected, "reviewed correction");
  assert.deepEqual(await collisions(), [], "no unresolved collision");
  await db.exec(ddl);
  assert.deepEqual(await indexNames(), ["normalized_unique","raw_unique"]);
  console.log("reviewed correction 102=AB-2; normalized index present");

  await rejected("INSERT INTO aliases VALUES (104,'A','aB-1')",
    "same team normalized duplicate");
  await rejected("UPDATE aliases SET team='A' WHERE id=103",
    "move into conflicting team");
  assert.deepEqual(await rows(), corrected, "failed writes unchanged");
  await db.exec("INSERT INTO aliases VALUES (104,'C','aB-1')");
  assert.deepEqual(await rows(), [...corrected,{id:104,team:"C",label:"aB-1"}]);
  assert.deepEqual(await collisions(), []);
  console.log("same team insert and move rejected; different team accepted");
  console.log("PGlite memory fixture only; server migration and concurrency NOT RUN");
} finally {
  await db.close();
}</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة فحص التكرار قبل وبعد القيد</summary>
        <ol class="list-decimal ps-5 space-y-2 mt-2 text-sm leading-7">
          <li>فهرس النص الخام داخل الفريق نجح، لكن تجميع نفس التعبير المطلوب للفهرس الجديد كشف 101 و102 في الفريق A فقط. تحديد المعرّفات أهم من عدّ المكررات وحده.</li>
          <li>محاولة الفهرس الجديد ترفض بـ <bdi dir="ltr">23505</bdi>، ولا تغيّر الصفوف أو الفهرس السابق. هذه تجربة DDL في الذاكرة وليست عملية ترحيل فعلية.</li>
          <li>في العينة، مصدر تدريبي مراجع يثبت الكود AB-2 للسجل 102 فقط. بعد التصحيح والتحقق من عدم وجود تعارضات، ينجح الفهرس المركب على <bdi dir="ltr"><code>team, lower(btrim(label))</code></bdi>؛ قيمة العرض الأصلية لبقية الصفوف محفوظة.</li>
          <li>إضافة صيغة مكافئة داخل A، أو نقل سجل الفريق B إلى A مع نفس الكود، يرفضان. نفس الكود ضمن فريق ثالث C يقبل. الفحص يقرأ الصفوف والفهارس الفعلية بعد الرفض والقبول.</li>
        </ol>
        <p class="mt-2 leading-7">قيد المثال على ASCII وعمود non-null ومقارنة C؛ لا تعمم lower وbtrim على العربية أو Unicode أو الفراغات المختلفة أو سياسة مساواة عامة. لا تحذف السجل المتعارض أو تدمج الهوية تلقائيًا لتنجح العملية. إذا لم يثبت التصحيح، يبقى قرار الترحيل معلقًا.</p>
      </details>
      <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> غيّر الاستعلام إلى التجميع على النص الخام، أو أزل الفريق من الفهرس المركب، أو غيّر المعرف المصحح. يجب أن تكشف التأكيدات الفرق بين التكرار الحقيقي والنطاق المعتمد. لا تغيّر سياسة مساواة رمز في مشروعك دون قرار متطلبات.</p>
      <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/POSTGRES_SETUP.md</code></bdi> وثّق التعبير والنطاق وقواعد اللغة والفراغات والـ NULL قبل توليد migration، وافحص بيانات اختبار تمثل المكررات القديمة. أعد الفحص عند اعتماد القيد: بين الفحص والإنشاء قد تصل كتابة جديدة. اختبار PostgreSQL الفعلي وحجم البيانات والأقفال والتزامن والترحيل وخطة الرجوع يحتاجون دليلًا مستقلًا. لم يُشغّل خادم خارجي أو ORM أو ترحيل مشروع.</p>
      <a href="#migration-unique-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص التكرار القديم قبل الترحيل</a>
      <!-- reader-example-return:postgres-normalized-unique-proof -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="postgres-active-unique-proof">
      <h4 id="postgres-active-unique-proof" class="text-lg font-black">مختبر PostgreSQL: عضوية نشطة واحدة، وتاريخ العضويات يبقى؟</h4>
      <p class="mt-2 leading-7">نفترض عقدًا تدريبيًا مستقلًا: لكل زوج (فريق، حساب) عضوية نشطة واحدة على الأكثر، لكن يمكن الاحتفاظ بأكثر من عضوية مؤرشفة. الفريق مختلف أو الحساب مختلف مسموح. القاعدة ليست شرطًا عامًا للمنتجات أو BorrowHub. قيد UNIQUE على الزوج وحده يمنع حفظ التاريخ أيضًا، وإضافة status للمفتاح الفريد لا تسمح بأكثر من صف مؤرشف للزوج.</p>
      <p class="mt-2 leading-7">الحل في العينة فهرس فريد جزئي (Partial Unique Index): <bdi dir="ltr"><code>ON memberships(team_id, account_id) WHERE status = 'active'</code></bdi>. يُطبّق التفرد على الصفوف التي تحقق الشرط. نقيّد status إلى active وarchived، ونمنع NULL حتى لا يصبح الغياب طريقة للتهرب من عقد الحالة.</p>
      <p class="mt-2 leading-7">نستخدم PostgreSQL المضمّن عبر PGlite 0.6.4 في الذاكرة، ولا نتصل بقاعدة مشروع. في مجلد تدريب مستقل مع Node.js 24 وnpm نفّذ <code dir="ltr">npm init -y</code> ثم <bdi dir="ltr"><code>npm install --save-exact @electric-sql/pglite@0.6.4</code></bdi> (أول تثبيت يحتاج إنترنت). انسخ <bdi dir="ltr"><code>postgres_active_unique_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node postgres_active_unique_lab.mjs</code></bdi>. لا توجد اعتمادية npm داخل الحزمة. بعد تجربة التفعيل والأرشفة، نقارن استعلامات ON CONFLICT على نفس الصفوف الستة مع فهرس جزئي: هل يكفي تحديد عمودي الفريق والحساب؟ وهل عدم حدوث استثناء يعني أن العضوية المطلوبة أصبحت موجودة؟ ثم نقارن استبدالًا يلتزم دون تحديث الهدف باستبدال يتحقق من هوية وحالة كل صف قبل الالتزام.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_active_unique_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التفرد الجزئي">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
const rows = async () =&gt; (await db.query(
  "SELECT id, team_id, account_id, status FROM memberships ORDER BY id"
)).rows;
const row = (id, team_id, account_id, status) =&gt;
  ({id, team_id, account_id, status});
async function rejected(sql, expectedCode, label) {
  await assert.rejects(() =&gt; db.exec(sql),
    error =&gt; error.code === expectedCode, label);
}

try {
  await db.exec([
    "CREATE TABLE memberships (",
    "id integer PRIMARY KEY, team_id text NOT NULL,",
    "account_id text NOT NULL, status text NOT NULL",
    "CHECK (status IN ('active','archived')));",
    "CREATE UNIQUE INDEX one_active_membership",
    "ON memberships(team_id, account_id) WHERE status = 'active';",
    "INSERT INTO memberships VALUES",
    "(101,'A','U1','archived'),(102,'A','U1','archived'),",
    "(103,'A','U1','active'),(104,'B','U1','active'),",
    "(105,'A','U2','active');"
  ].join(" "));
  const before = [
    row(101,"A","U1","archived"), row(102,"A","U1","archived"),
    row(103,"A","U1","active"), row(104,"B","U1","active"),
    row(105,"A","U2","active"),
  ];
  assert.deepEqual(await rows(), before, "archived history and scope");
  console.log("multiple archived; one active per team-account pair");

  await rejected("INSERT INTO memberships VALUES (106,'A','U1','active')",
    "23505", "duplicate active insert");
  await rejected("UPDATE memberships SET status='active' WHERE id=102",
    "23505", "duplicate active update");
  await rejected("INSERT INTO memberships VALUES (106,'A','U1','unknown')",
    "23514", "unrecognized status");
  await rejected("INSERT INTO memberships VALUES (106,'A','U1',NULL)",
    "23502", "missing status");
  assert.deepEqual(await rows(), before, "rejected writes leave exact rows");
  console.log("duplicate insert/update 23505; unknown 23514; null 23502");

  await db.exec("INSERT INTO memberships VALUES (106,'A','U1','archived')");
  const withHistory = [...before, row(106,"A","U1","archived")];
  assert.deepEqual(await rows(), withHistory, "additional archive kept");

  // Training contract permits an explicitly approved replacement.
  await db.exec("BEGIN; UPDATE memberships SET status='archived' WHERE id=103; " +
    "UPDATE memberships SET status='active' WHERE id=102; COMMIT;");
  const replaced = [
    before[0], row(102,"A","U1","active"), row(103,"A","U1","archived"),
    before[3], before[4], withHistory[5],
  ];
  assert.deepEqual(await rows(), replaced, "exact replaced membership");
  assert.deepEqual((await db.query(
    "SELECT id FROM memberships WHERE status='active' ORDER BY id"
  )).rows, [{id:102},{id:104},{id:105}]);
  console.log("active IDs 102,104,105; all six records kept");
  // Continue on the same six-row fixture, with explicit conflict targets.
  const duplicate = "INSERT INTO memberships VALUES (107,'A','U1','active')";
  const partialTarget = " ON CONFLICT(team_id,account_id) WHERE status='active'";
  const nothing = " DO NOTHING RETURNING id";
  await rejected(duplicate + " ON CONFLICT(team_id,account_id)" + nothing,
    "42P10", "partial index needs matching predicate");
  await rejected(duplicate + " ON CONFLICT ON CONSTRAINT one_active_membership" + nothing,
    "42704", "index name is not a constraint name");
  assert.deepEqual(await rows(), replaced, "invalid conflict targets leave rows");
  console.log("missing predicate 42P10; index as constraint 42704");

  const existing = await db.query(duplicate + partialTarget + nothing);
  assert.deepEqual(existing.rows, [], "targeted conflict inserts no row");
  assert.deepEqual(await rows(), replaced, "active membership unchanged");
  console.log("targeted duplicate: RETURNING []; active id 102 unchanged");

  const archive = await db.query(
    "INSERT INTO memberships VALUES (107,'A','U1','archived')" + partialTarget + nothing);
  assert.deepEqual(archive.rows, [{id:107}], "archived history inserted");
  const seven = [...replaced, row(107,"A","U1","archived")];
  assert.deepEqual(await rows(), seven);
  console.log("targeted archive: RETURNING [107]; seven records");

  // Unrelated primary key conflict: the desired team-account is absent.
  const wrongId = "INSERT INTO memberships VALUES (104,'C','U3','active')";
  const broad = await db.query(wrongId + " ON CONFLICT" + nothing);
  assert.deepEqual(broad.rows, [], "untargeted conflict returns no row");
  assert.deepEqual(await rows(), seven, "untargeted conflict not a membership");
  console.log("untargeted conflict: RETURNING []; C/U3 still absent");
  await rejected(wrongId + partialTarget + nothing, "23505", "unrelated primary key");
  assert.deepEqual(await rows(), seven, "targeted conflict leaves unrelated error visible");
  const created = await db.query(
    "INSERT INTO memberships VALUES (108,'C','U3','active')" + partialTarget + nothing);
  assert.deepEqual(created.rows, [{id:108}], "new membership inserted");
  assert.deepEqual(await rows(), [...seven, row(108,"C","U3","active")],
    "eight exact membership records");
  console.log("targeted primary key conflict 23505; new id 108 created, eight exact rows");
  // A partial unique index permits zero active rows. For this operation
  // only, our training contract requires replacing the reviewed member.
  await db.exec("INSERT INTO memberships VALUES (109,'D','U4','archived')");
  const baseline = [...seven, row(108,"C","U3","active"),
    row(109,"D","U4","archived")];
  assert.deepEqual(await rows(), baseline);
  const change = (tx, id, from, to) =&gt; tx.query(
    "UPDATE memberships SET status=$3 WHERE id=$1 " +
    "AND team_id='A' AND account_id='U1' AND status=$2 RETURNING id,status",
    [id, from, to]);
  await db.transaction(async tx =&gt; {
    assert.deepEqual((await change(tx,102,"active","archived")).rows,
      [{id:102,status:"archived"}]);
    // No matching row is a successful UPDATE, not a SQL exception.
    assert.deepEqual((await change(tx,999,"archived","active")).rows, []);
  });
  const zeroActive = baseline.map(r =&gt; r.id === 102 ? {...r,status:"archived"} : r);
  assert.deepEqual(await rows(), zeroActive, "naive commit leaves no active A/U1");
  console.log("naive commit: missing target RETURNING []; A/U1 has zero active");
  // Restore ONLY this isolated fixture for a fair comparison.
  await db.exec("UPDATE memberships SET status='active' WHERE id=102");
  assert.deepEqual(await rows(), baseline);

  async function replaceReviewed(fromId,toId) {
    await db.transaction(async tx =&gt; {
      const archived = (await change(tx,fromId,"active","archived")).rows;
      if (archived.length !== 1 || archived[0].id !== fromId ||
          archived[0].status !== "archived") throw Error("source not matched");
      const activated = (await change(tx,toId,"archived","active")).rows;
      if (activated.length !== 1 || activated[0].id !== toId ||
          activated[0].status !== "active") throw Error("target not matched");
    });
  }
  for (const [fromId,toId,reason] of [
    [102,999,"target not matched"],
    [102,109,"target not matched"],
    [103,101,"source not matched"],
  ]) {
    await assert.rejects(() =&gt; replaceReviewed(fromId,toId),
      error =&gt; error.message === reason);
    assert.deepEqual(await rows(), baseline, "rejected replacement preserves all rows");
    console.log("guarded " + fromId + " -&gt; " + toId + ": " + reason + "; rollback");
  }
  await replaceReviewed(102,101);
  const final = baseline.map(r =&gt; r.id === 102 ? {...r,status:"archived"} :
    r.id === 101 ? {...r,status:"active"} : r);
  assert.deepEqual(await rows(), final, "exact approved replacement");
  console.log("guarded 102 -&gt; 101: exact nine rows; A/U1 active 101");
  console.log("PGlite memory fixture only; server migration and concurrency NOT RUN");
} finally {
  await db.close();
}</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة فحص العضويات والتاريخ</summary>
        <ol class="list-decimal ps-5 space-y-2 mt-2 text-sm leading-7">
          <li>عضويتان مؤرشفتان 101 و102 وعضوية نشطة 103 للزوج A/U1 يقبلن. العضوية 104 في فريق آخر، و105 لحساب آخر في نفس الفريق، تقبلان كذلك.</li>
          <li>إدخال عضوية نشطة ثانية أو تفعيل 102 قبل أرشفة 103 يرفضان برمز <bdi dir="ltr">23505</bdi>. حالة unknown ترفض برمز <bdi dir="ltr">23514</bdi> وNULL برمز <bdi dir="ltr">23502</bdi>. نقرأ المعرّفات والحالات ولا نفترض أن الرفض لم يغيّر الصفوف.</li>
          <li>إضافة عضوية مؤرشفة 106 تقبل. وفق عقد العينة الذي يسمح بالاستبدال المؤكد، نؤرشف 103 ثم نفعّل 102 ضمن معاملة واحدة. الفهرس يمنع التفعيل المكرر في هذه العينة؛ ترتيب العمليتين مهم.</li>
          <li>النتيجة المتوقعة: العضويات النشطة بمعرّفات <bdi dir="ltr">102, 104, 105</bdi> مع بقاء السجلات الستة. نجاح عدد السجلات وحده لا يكفي دون فحص الهويات والحالات.</li>
          <li><strong>هدف التعارض:</strong> في العينة الفهرس الفريد على الزوج جزئي وليس قيدًا مسمّى على الجدول. <bdi dir="ltr"><code>ON CONFLICT(team_id,account_id)</code></bdi> دون شرط مطابق لا يجد فهرسًا مناسبًا (42P10)، ومحاولة استعمال اسم الفهرس كاسم قيد تعطي 42704؛ لم يتغيّر أي صف. مع إضافة <bdi dir="ltr"><code>WHERE status='active'</code></bdi> إلى هدف التعارض، <bdi dir="ltr"><code>DO NOTHING RETURNING id</code></bdi> يرجع قائمة فارغة عند تكرار العضوية النشطة؛ تبقى 102 هي النشطة، ولا تُنشأ 107. الصف المؤرشف بالمعرّف 107 يقبل، فيبقى التاريخ.</li>
          <li><strong>لا تبتلع تعارضًا آخر:</strong> نجرّب الآن المعرّف 104 المستخدم أصلًا لعضوية مختلفة، مع الزوج الجديد C/U3. <bdi dir="ltr"><code>ON CONFLICT DO NOTHING</code></bdi> العام يرجع قائمة فارغة أيضًا، لكن العضوية C/U3 غير موجودة. عند تحديد هدف الفهرس الجزئي، يظهر تعارض المفتاح الأساسي 23505 بدل إخفائه. في العينة فقط نستخدم معرّفًا جديدًا 108 مُقرّرًا صراحة لعضوية C/U3 فتنجح القراءة الدقيقة لثمانية صفوف. لا تعتبر قائمة فارغة دليلًا على وجود عضوية مطابقة، ولا تعالج تعارض الهوية بإعادة تلقائية دون عقد ومراجعة.</li>
          <li><strong>معاملة بلا استثناء ليست استبدالًا صحيحًا:</strong> نضيف 109 مؤرشفة في نطاق آخر. في المحاولة الساذجة، أرشفة 102 تنجح، وتفعيل 999 الغائب يرجع <bdi dir="ltr"><code>RETURNING []</code></bdi> دون خطأ SQL. ينجح COMMIT وتبقى A/U1 بلا عضوية نشطة؛ الفهرس يسمح بذلك. نعيد حالة العينة المعزولة فقط، ثم نجعل الاستبدال المشروط يتأكد من صف المصدر والهدف (المعرّف والحالة والنطاق) قبل الالتزام. الهدف 999 الغائب أو 109 من نطاق آخر، والمصدر 103 المؤرشف، تُرفض وتُلغى المعاملة مع بقاء الصفوف التسعة بالقيم نفسها. أخيرًا ينجح الاستبدال المصرّح به في العينة من 102 إلى 101، ونقرأ التسعة بالضبط. ليست هذه سياسة تفرض وجود عضوية نشطة دائمًا، بل شرط عملية الاستبدال فقط.</li>
        </ol>
        <p class="mt-2 leading-7">شرط الفهرس يضمن «على الأكثر واحدة» وليس «لابد من واحدة». لا يحدد مَن يحق له التفعيل أو الإلغاء، ولا يثبت سجل تدقيق كاملًا. لا تستخدم الأرشفة بوصفها حذفًا أو وسيلة لتجاوز العقد. راجع <a href="https://www.postgresql.org/docs/19/sql-update.html" class="underline">توثيق UPDATE وRETURNING</a> (صفر صف ليس خطأً) و<a href="https://www.postgresql.org/docs/19/tutorial-transactions.html" class="underline">المعاملات</a>؛ المصادر تحتاج إنترنت.</p>
      </details>
      <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> في نسخة ثانية من ملف التدريب فقط، أزل شرط الفهرس الجزئي ثم شغّل: ستُرفض الصفوف المؤرشفة المتكررة. أعد الشرط وأزل مستوى الفريق من المفتاح: ستتعارض العضويات في فريقين. هذان فشلان في النطاق المقصود، مش دليلًا لصلاحية نسخة معطوبة.</p>
      <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> وثّق قاعدة الحالة والنطاق والعمليات المرخصة في <bdi dir="ltr"><code>docs/POSTGRES_SETUP.md</code></bdi> قبل تصميم migration. اختبر الإدخال وتغيير الحالة، المعرّفات خارج النطاق، والصفوف القديمة؛ اختبر هدف ON CONFLICT وRETURNING والقراءة الفعلية عند كل نوع تعارض؛ افصل نتيجة هذا المحرك المحلي عن اختبار الخادم أو ORM، والأقفال والتزامن والانتقال الحقيقي للبيانات. إذا لم تنفّذها اكتب «لم يُفحص». <a href="#postgres-normalized-unique-proof" class="inline-flex min-h-[44px] items-center font-bold underline">قارن مع التفرد حسب التعبير والنطاق</a>.</p>
      <!-- reader-example-return:postgres-active-unique-proof -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="postgres-identity-gap-proof">
      <h4 id="postgres-identity-gap-proof" class="text-lg font-black">مختبر PostgreSQL: هل الفراغ بين المعرّفات دليل على حذف سجل؟</h4>
      <p class="mt-2 leading-7">في جدول طلبات تدريبي، المعرّف الداخلي هو مفتاح الهوية، وليس عدد الطلبات أو رقم مستند تجاري متصل بلا فجوات. نولّد المعرّف باستخدام <bdi dir="ltr"><code>GENERATED ALWAYS AS IDENTITY</code></bdi> ونمنع تكرار رمز الطلب بقيد UNIQUE مستقل. قبل التشغيل توقّع المعرّفات الموجودة بعد التراجع وبعد محاولة تكرار الرمز A. هل نجاح INSERT داخل المعاملة أو استهلاك رقم يعني أن صفًا التزم؟</p>
      <p class="mt-2 leading-7">في مجلد تدريب مستقل مع Node.js 24 وnpm جهّز PGlite 0.6.4 بذاكرة معزولة: <bdi dir="ltr"><code>npm init -y</code></bdi> ثم <bdi dir="ltr"><code>npm install --save-exact @electric-sql/pglite@0.6.4</code></bdi> (التثبيت الأول يحتاج إنترنت). انسخ الكود إلى <bdi dir="ltr"><code>postgres_identity_gap_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node postgres_identity_gap_lab.mjs</code></bdi>. الحزمة لا ترفق اعتماديات npm؛ لا نتصل بقاعدة مشروع ولا نستخدم بيانات حقيقية.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_identity_gap_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر فجوات المعرّف">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
const rows = async () =&gt; (await db.query(
  "SELECT id, code FROM requests ORDER BY id"
)).rows;
const insert = async code =&gt; (await db.query(
  "INSERT INTO requests(code) VALUES ($1) RETURNING id", [code]
)).rows;
try {
  await db.exec("CREATE TABLE requests (" +
    "id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY, " +
    "code text NOT NULL UNIQUE)");
  assert.deepEqual(await insert("A"), [{id:1}]);
  const first = [{id:1,code:"A"}];
  assert.deepEqual(await rows(), first);
  console.log("committed A: id 1");

  await db.exec("BEGIN");
  assert.deepEqual(await insert("B"), [{id:2}]);
  assert.deepEqual(await rows(), [...first,{id:2,code:"B"}]);
  await db.exec("ROLLBACK");
  assert.deepEqual(await rows(), first);
  console.log("allocated B: id 2; rollback: B absent");

  const duplicate = await db.query(
    "INSERT INTO requests(code) VALUES ($1) " +
    "ON CONFLICT(code) DO NOTHING RETURNING id", ["A"]);
  assert.deepEqual(duplicate.rows, []);
  assert.deepEqual(await rows(), first);
  console.log("duplicate A: RETURNING []; exact rows unchanged");

  assert.deepEqual(await insert("C"), [{id:4}]);
  const final = [...first,{id:4,code:"C"}];
  assert.deepEqual(await rows(), final);
  const stats = (await db.query(
    "SELECT count(*)::int AS total, max(id) AS maximum FROM requests"
  )).rows;
  assert.deepEqual(stats, [{total:2,maximum:4}]);
  console.log("committed IDs 1,4; COUNT 2; MAX 4; no DELETE");
  console.log("PGlite memory fixture only; business numbering and server NOT RUN");
} finally {
  await db.close();
}</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة فحص الصفوف والمعرّفات</summary>
        <ol class="list-decimal ps-5 space-y-2 mt-2 text-sm leading-7">
          <li>الطلب A يلتزم بالمعرّف 1. داخل المعاملة يرجع B المعرّف 2 في RETURNING وتظهر قراءته، لكن ROLLBACK يترك A فقط. التراجع عن الصف لا يعيد رقم التسلسل المستهلك.</li>
          <li>محاولة إنشاء A ثانية مع <bdi dir="ltr"><code>ON CONFLICT(code) DO NOTHING RETURNING id</code></bdi> لا ترجع صفًا ولا تغيّر A. في هذا المسار يُستهلك رقم آخر قبل فحص التعارض.</li>
          <li>فحص الطلب C يثبت أن المعرّف التالي 4 وأن الصفين الفعليين 1 و4 فقط؛ لا DELETE في العينة. <bdi dir="ltr"><code>COUNT(*) = 2</code></bdi> بينما <bdi dir="ltr"><code>MAX(id) = 4</code></bdi>. الفجوة وحدها لا تثبت حذفًا ولا عدد الطلبات الضائعة.</li>
        </ol>
        <p class="mt-2 leading-7">افصل هوية السجل الداخلية عن ترقيم وثائق الأعمال إذا تطلب عقد مشروعك ذلك. لا تعِد ضبط التسلسل أو تملأ الفجوات تلقائيًا؛ قد تتصادم الهويات أو سجلات المراجع. هذه العينة لا تقترح آلية ترقيم أعمال بلا فجوات.</p>
      </details>
      <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> في نسخة التدريب بدّل ROLLBACK إلى COMMIT، أو غيّر رمز المحاولة المتكررة من A إلى D، أو احذف تلك المحاولة كاملة. يجب أن تكشف التأكيدات تغيّر الصفوف أو رقم C.</p>
      <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/POSTGRES_SETUP.md</code></bdi> وثّق معنى كل معرّف ورقم الأعمال، وكيف تثبت العمليات الملتزمة أو الملغاة من السجلات المصرح بها بدل التخمين من الفجوات. لا تستنتج ترتيب الالتزام بين اتصالين من هذا المثال المتسلسل؛ التزامن، الفشل بعد الانقطاع، ترقيم الأعمال والترحيل على خادم مشروعك لم تُفحص. <a href="#postgres-active-unique-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع هدف التعارض وRETURNING</a>.</p>
      <!-- reader-example-return:postgres-identity-gap-proof -->
    </section>

    <section class="callout note my-6" aria-labelledby="migration-default-unknown-proof">
      <h4 id="migration-default-unknown-proof" class="text-lg font-black">ترحيل ناجح، لكن القيمة الافتراضية أخفت بيانات مجهولة</h4>
      <p class="mt-2 leading-7">مثال اصطناعي مستقل: سجلّا معدّتين قديمين 101 و102 بلا حقل للكمية المتاحة. المصدر التدريبي المراجع يثبت أن كمية 101 تساوي صفرًا، لكن كمية 102 غير معروفة. لو أضفنا الحقل إلزاميًا مع صفر افتراضي، هل ظهور الصفر عند السجلين يعني أننا عدّينا القطع فعلًا؟</p>
      <p class="mt-2 leading-7"><strong>توقّع ثم جرّب:</strong> قارن مسار إضافة العمود بالقيمة الافتراضية مع إضافة عمود يسمح بالمجهول، ثم تعبئة القيمة المؤكدة فقط. هذا تدريب SQLite داخل الذاكرة على جدولين اصطناعيين؛ لا تغيّر قاعدة مشروعك أو بيانات الإنتاج. انسخ الكود لملف مستقل وشغّله بـPython 3.11+ دون <bdi dir="ltr"><code>-O</code></bdi>. ما في تنزيل ملف مستقل لهذا المثال.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python / SQLite · migration default vs known data</span><button class="copy-btn" type="button" aria-label="نسخ مثال ترحيل القيم المجهولة">نسخ</button></div>
        <pre class="code-content"><code>import sqlite3
from contextlib import closing

# Only one count has independent evidence in this synthetic fixture.
verified_counts = {101: 0}

with closing(sqlite3.connect(":memory:")) as db:
    db.executescript("""
        CREATE TABLE direct_items (id INTEGER PRIMARY KEY);
        INSERT INTO direct_items VALUES (101), (102);
        CREATE TABLE staged_items (id INTEGER PRIMARY KEY);
        INSERT INTO staged_items VALUES (101), (102);
    """)

    db.execute("ALTER TABLE direct_items ADD COLUMN "
               "available_count INTEGER NOT NULL DEFAULT 0")
    direct = db.execute("SELECT id, available_count FROM direct_items "
                        "ORDER BY id").fetchall()
    assert direct == [(101, 0), (102, 0)]
    print("default:", direct)
    invented = [item_id for item_id, value in direct
                if item_id not in verified_counts and value is not None]
    assert invented == [102]
    print("values without evidence:", invented)

    db.execute("ALTER TABLE staged_items ADD COLUMN available_count INTEGER")
    with db:
        db.executemany("UPDATE staged_items SET available_count = ? WHERE id = ?",
                       [(count, item_id) for item_id, count in verified_counts.items()])
    staged = db.execute("SELECT id, available_count FROM staged_items "
                        "ORDER BY id").fetchall()
    assert staged == [(101, 0), (102, None)]
    print("staged:", staged)
    pending = [item_id for item_id, value in staged if value is None]
    assert pending == [102]
    print("unresolved IDs:", pending)
    print("required constraint: deferred")</code></pre>
      </div>
      <details class="mt-3 -mx-2 rounded-xl border border-[var(--border-color)] px-1 py-2 sm:mx-0 sm:p-3">
        <summary class="min-h-11 cursor-pointer py-2 font-bold">اعرض النتائج المتوقعة قبل ما تقارن تشغيلك</summary>
        <pre dir="ltr" class="max-w-full whitespace-pre-wrap text-left text-xs leading-6 [overflow-wrap:anywhere]" tabindex="0" aria-label="مخرجات ترحيل القيم المجهولة المتوقعة">default: [(101, 0), (102, 0)]
values without evidence: [102]
staged: [(101, 0), (102, None)]
unresolved IDs: [102]
required constraint: deferred</pre>
        <p class="mt-2 leading-7">الأمر الأول ينجح، وقراءة العمود ترجع صفرًا في السجلين، لكن ما في دليل كمية للسجل 102. هذا استنتاج من قراءة القيم، لا ادعاء بأن SQLite كتب كل سجل قديم ماديًا. المسار المرحلي يحفظ الصفر المؤكد والمجهول منفصلين. الحقل الثاني بقي يسمح بـNULL لأن الإلزام لم يُعتمد أو يُنفّذ بعد في هذه العينة.</p>
      </details>
      <p class="mt-2 leading-7"><strong>دليل الخطة:</strong> في <bdi dir="ltr"><code>docs/MIGRATION_STRATEGY.md</code></bdi> سجّل مصدر كل قيمة تُعبّأ، المعرّفات المجهولة، وطريقة التعامل مع القراءات خلال المرحلة الانتقالية: لا تعرض المجهول كأنه صفر. إذا كانت قاعدة العمل تتطلب كمية معلومة، لا تعتمد المرحلة النهائية حتى يُراجع المصدر وتُختبر القيود والرحلات بعد الترحيل على هدف معزول. القيمة الافتراضية للسجلات الجديدة تحتاج قرارًا منفصلًا؛ لا تجعلها دليلًا على بيانات قديمة. هذا المثال لا ينفذ ترحيل PostgreSQL أو ORM، ولا يحدد قيمة حقيقية لمشروع الطالب. <a href="https://www.sqlite.org/lang_altertable.html" target="_blank" rel="noopener noreferrer">مرجع SQLite لإضافة الأعمدة</a>.</p>
      <a href="#migration-unique-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لفحص تكرارات القيد الفريد قبل الترحيل</a>
      <!-- reader-example-return:migration-default-unknown-proof -->
    </section>

    <section class="callout note my-6" aria-labelledby="postgres-not-valid-proof">
      <h4 id="postgres-not-valid-proof" class="text-lg font-black">مختبر PostgreSQL: القيد موجود، هل تحقّق من الصفوف القديمة؟</h4>
      <p class="mt-2 leading-7">في مثال تدريبي، أضفنا قاعدة تمنع كمية سالبة موجودة في جدول قديم. في PostgreSQL يمكن إضافة قيد <code dir="ltr">CHECK ... NOT VALID</code> دون فحص الصفوف السابقة في لحظة الإضافة. القيد يمنع الكتابات الجديدة المخالفة، لكنه لا يجعل البيانات القديمة صحيحة تلقائيًا. جرّب أيضًا تعديل ملاحظة في صف قديم مخالف دون المساس بالكمية؛ هل يمر التعديل؟ وفي المرحلة التالية سنفصل التحقق من عدم السالب عن إلزام وجود قيمة، دون إعطاء المجهول كمية مختلقة. حالة التحقق تُقرأ من <code dir="ltr">pg_constraint.convalidated</code>. لا تخلط هذا الأسلوب مع قيد فريد أو وصفٍ لكل أنواع القيود.</p>
      <p class="mt-2 leading-7">المثال يستخدم <bdi dir="ltr">PGlite 0.6.4</bdi>، بناءً مضمّنًا من PostgreSQL عبر WebAssembly، وليس محاكاة SQLite. في تشغيل المرجع أبلغ المحرك عن <bdi dir="ltr">server_version=19.0</bdi> مع Node.js 24. اختبرنا أوامر SQL ومعنى القيد، لا خادم PostgreSQL خارجيًا أو نشرًا أو أداء الأقفال. استخدم قاعدة الذاكرة الجديدة فقط ولا تستبدل عنوانها بقاعدة مشروع.</p>
      <p class="mt-2 leading-7"><strong>التجهيز:</strong> في مجلد تدريب جديد مستقل، جهّز Node.js 24 وnpm. شغّل <code dir="ltr">npm init -y</code> ثم <code dir="ltr">npm install --save-exact @electric-sql/pglite@0.6.4</code> (التثبيت يحتاج إنترنت أول مرة). انسخ الكود الكامل إلى <code dir="ltr">postgres_not_valid_lab.mjs</code> وشغّل <code dir="ltr">node postgres_not_valid_lab.mjs</code> في نفس المجلد. لا تحتاج عنوان اتصال أو كلمة مرور أو Docker. الحزمة الدراسية لا ترفق اعتماديات npm.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Node.js / PostgreSQL WASM · postgres_not_valid_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر PostgreSQL للقيد غير المتحقق">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite("memory://");
async function rows(sql, params = []) {
  return (await db.query(sql, params)).rows;
}
async function validated(name = "nonnegative") {
  const result = await rows(
    "SELECT convalidated FROM pg_constraint " +
    "WHERE conrelid = 'training_items'::regclass AND conname = $1", [name]
  );
  assert.equal(result.length, 1);
  return result[0].convalidated;
}
async function rejected(sql, params = []) {
  await assert.rejects(() =&gt; db.query(sql, params), { code: "23514" });
}
const readAll = () =&gt; rows(
  "SELECT id, available_count FROM training_items ORDER BY id"
);

try {
  await db.exec(
    "CREATE TABLE training_items (id INTEGER PRIMARY KEY, available_count INTEGER, " +
    "note TEXT DEFAULT 'unchanged');" +
    "INSERT INTO training_items(id, available_count) VALUES (101, 2), (102, -2), (103, NULL);"
  );
  await db.exec(
    "ALTER TABLE training_items ADD CONSTRAINT nonnegative " +
    "CHECK (available_count &gt;= 0) NOT VALID"
  );
  assert.equal(await validated(), false);
  assert.deepEqual(await readAll(), [
    { id: 101, available_count: 2 },
    { id: 102, available_count: -2 },
    { id: 103, available_count: null },
  ]);
  console.log("constraint added: validated=false; old violation 102 remains");

  await rejected("UPDATE training_items SET note='reviewed' WHERE id=102");
  await db.exec("UPDATE training_items SET note='reviewed' WHERE id=101");
  assert.deepEqual(await rows("SELECT id,note FROM training_items ORDER BY id"), [
    { id: 101, note: "reviewed" },
    { id: 102, note: "unchanged" },
    { id: 103, note: "unchanged" },
  ]);
  console.log("old invalid row: note-only update rejected; valid row 101 updated");

  await rejected("INSERT INTO training_items(id, available_count) VALUES ($1, $2)", [104, -1]);
  await rejected("UPDATE training_items SET available_count = -3 WHERE id = 102");
  await db.query("INSERT INTO training_items(id, available_count) VALUES ($1, $2)", [104, 0]);
  assert.deepEqual(await rows("SELECT id FROM training_items WHERE available_count &lt; 0"), [{ id: 102 }]);
  console.log("new invalid insert/update rejected; valid zero accepted");

  await rejected("ALTER TABLE training_items VALIDATE CONSTRAINT nonnegative");
  assert.equal(await validated(), false);
  assert.deepEqual(await rows("SELECT id, available_count FROM training_items WHERE id=102"),
    [{ id: 102, available_count: -2 }]);
  console.log("validate before repair: 23514; validated=false");

  // The training source explicitly confirms 4 for this one record.
  const verifiedCount = 4;
  const repaired = await rows(
    "UPDATE training_items SET available_count=$1 WHERE id=102 AND available_count=-2 " +
    "RETURNING id, available_count", [verifiedCount]
  );
  assert.deepEqual(repaired, [{ id: 102, available_count: 4 }]);
  await db.exec("ALTER TABLE training_items VALIDATE CONSTRAINT nonnegative");
  assert.equal(await validated(), true);
  await rejected("INSERT INTO training_items(id, available_count) VALUES (105, -1)");
  assert.deepEqual(await readAll(), [
    { id: 101, available_count: 2 },
    { id: 102, available_count: 4 },
    { id: 103, available_count: null },
    { id: 104, available_count: 0 },
  ]);
  console.log("validated=true; corrected 102=4; 103 remains NULL");
  console.log("exact four rows; no invalid negative write");

  // A distinct candidate requirement: quantity must also be known.
  // Do not invent an answer for 103.
  const notNullColumn = async () =&gt; {
    const result = await rows(
      "SELECT attnotnull FROM pg_attribute " +
      "WHERE attrelid='training_items'::regclass AND attname='available_count'"
    );
    assert.equal(result.length, 1);
    return result[0].attnotnull;
  };
  assert.equal(await notNullColumn(), false);
  await assert.rejects(
    () =&gt; db.exec("ALTER TABLE training_items ALTER COLUMN available_count SET NOT NULL"),
    { code: "23502" }
  );
  assert.equal(await notNullColumn(), false);
  console.log("SET NOT NULL before resolving 103: 23502; column still nullable");

  await db.exec("ALTER TABLE training_items ADD CONSTRAINT required_count " +
    "CHECK (available_count IS NOT NULL) NOT VALID");
  assert.equal(await validated("nonnegative"), true);
  assert.equal(await validated("required_count"), false);
  console.log("nonnegative validated=true; required_count validated=false");

  await rejected("INSERT INTO training_items(id, available_count) VALUES (105, NULL)");
  await rejected("UPDATE training_items SET available_count=NULL WHERE id=104");
  await rejected("UPDATE training_items SET note='reviewed' WHERE id=103");
  console.log("required check rejects new NULL and note-only update of old NULL");

  await rejected("ALTER TABLE training_items VALIDATE CONSTRAINT required_count");
  assert.equal(await validated("required_count"), false);
  assert.equal(await validated("nonnegative"), true);
  assert.equal(await notNullColumn(), false);
  assert.deepEqual(await readAll(), [
    { id: 101, available_count: 2 },
    { id: 102, available_count: 4 },
    { id: 103, available_count: null },
    { id: 104, available_count: 0 },
  ]);
  assert.deepEqual(await rows("SELECT id,note FROM training_items ORDER BY id"), [
    { id: 101, note: "reviewed" }, { id: 102, note: "unchanged" },
    { id: 103, note: "unchanged" }, { id: 104, note: "unchanged" },
  ]);
  console.log("required count validation remains deferred; exact 103=NULL, 104=0");
} finally {
  await db.close();
}</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة كل مرحلة من التحقق</summary>
        <ol class="list-decimal ps-6 space-y-2 leading-7">
          <li>إضافة القيد تنجح وحالة <code dir="ltr">convalidated=false</code>، لكن الصف 102 السالب ما زال موجودًا.</li>
          <li>إدخال كمية سالبة جديدة أو تحديث الصف القديم إلى قيمة سالبة أخرى يُرفضان بالرمز <bdi dir="ltr">23514</bdi>، بينما إدخال الصفر الصالح ينجح. لم تُصلح الكتابات الجديدة الصف القديم. حتى تعديل الملاحظة وحدها للصف 102 يُرفض في هذه التجربة؛ تعديل نفس الحقل في الصف الصالح 101 ينجح، والقراءة تؤكد الملاحظتين.</li>
          <li><code dir="ltr">VALIDATE CONSTRAINT</code> يفشل قبل التصحيح، ويبقى القيد غير متحقق من الصفوف القديمة؛ لا نعلن اكتمال الترحيل.</li>
          <li>بعد التحقق المستقل من القيمة 4 للصف 102 في هذا التمرين، نصحّح هذا الصف فقط ثم نعيد التحقق فينجح. القراءة النهائية أربع سجلات محددة. الصف 103 ما زال NULL لأن CHECK بشرط المقارنة وحده لا يمنع NULL؛ إذا كان المجهول غير مسموح في عقدك تحتاج قاعدة إضافية ومصدر بيانات، لا تعبئة عشوائية. نجرب قرارًا مستقلًا لإلزام الكمية: SET NOT NULL يفشل برمز 23502 ويبقى العمود قابلًا لـNULL. يمكن مرحليًا إضافة CHECK (available_count IS NOT NULL) NOT VALID؛ قيد عدم السالب يبقى متحققًا والقيد الجديد غير متحقق. يرفض إدخال NULL جديدًا وتحويل الصفر إلى NULL وتعديل ملاحظة الصف 103 القديم. التحقق النهائي للقيد الثاني يفشل برمز 23514؛ الكمية 103 تبقى مجهولة و104 تبقى صفرًا معلومًا. لا نعلن نجاح مرحلة الإلزام ولا نوصي بتفعيلها تلقائيًا إذا كانت رحلة العمل تحتاج تعديل الصفوف القديمة.</li>
        </ol>
      </details>
      <p class="mt-3 text-sm leading-7">في خطة الترحيل سجّل القيد المرصود وحالة التحقق وصفوف المخالفة ومصدر إصلاحها. احتفظ بخطة رجوع وتحقق على قاعدة تطوير معزولة تطابق محرك مشروعك وإصداره. لم نختبر القفل أو التزامن أو عبء البيانات الكبيرة أو صلاحيات الخادم أو تشغيل ترحيلات Django/Alembic. يتطلب غياب الاعتمادية تسجيل «لم يُنفّذ»، لا استبدال النتيجة بافتراض. <a href="#migration-default-unknown-proof" class="underline">قارن مثال بقاء القيمة المجهولة</a>. مراجع: <a href="https://www.postgresql.org/docs/19/sql-altertable.html" class="underline">PostgreSQL: إضافة القيد والتحقق منه</a> · <a href="https://pglite.dev/docs/about" class="underline">PGlite: المحرك المضمّن</a>.</p>
      <!-- reader-example-return:postgres-not-valid-proof -->
    </section>

    <p class="leading-8 text-[var(--text-muted)]"><strong>لاحقًا فقط:</strong> بعد اختيار الإطار وتجهيز النماذج، افتح بديلًا واحدًا للرجوع لأوامره. توليد ملف ترحيل ليس تطبيقه؛ اقرأ الملف الناتج وتحقق من بيئة التطوير قبل أمر التطبيق. هذا ليس مسار نشر للإنتاج.</p>

    <div class="my-4 grid grid-cols-1 gap-3 md:grid-cols-2">
      <details class="group min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
        <summary class="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">لاحقًا: بديل Django (الموضوع 41) <span aria-hidden="true" class="group-open:rotate-180">▾</span></summary>
        <div class="code-container m-3" dir="ltr">
          <div class="code-header"><span class="code-lang">Bash · Django</span><button class="copy-btn" type="button" aria-label="نسخ أوامر Django فقط">نسخ الكود</button></div>
          <pre class="code-content"><code># Generate and review the migration before continuing.
python manage.py makemigrations
# Later: only on the verified development target.
python manage.py migrate</code></pre>
        </div>
      </details>
      <details class="group min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
        <summary class="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">لاحقًا: بديل FastAPI وAlembic (الموضوع 42) <span aria-hidden="true" class="group-open:rotate-180">▾</span></summary>
        <div class="code-container m-3" dir="ltr">
          <div class="code-header"><span class="code-lang">Bash · Alembic</span><button class="copy-btn" type="button" aria-label="نسخ أوامر Alembic فقط">نسخ الكود</button></div>
          <pre class="code-content"><code># Use the verified development database for comparison.
# Autogenerate proposes a file; review it before applying.
alembic revision --autogenerate -m "create borrowhub initial tables"
# Later: only on that verified development target.
alembic upgrade head</code></pre>
        </div>
      </details>
    </div>
    <p class="text-sm leading-7 text-[var(--text-muted)]">مراجع: <a class="underline" href="https://www.postgresql.org/docs/current/functions-info.html">دوال معلومات الاتصال في PostgreSQL</a>، <a class="underline" href="https://alembic.sqlalchemy.org/en/latest/autogenerate.html">مراجعة الترحيل المولّد في Alembic</a>.</p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 40: BACKEND ARCHITECTURE & API CONTRACTS (معمارية الخادم وعقود API)
 * Sequence Position: 40
 * ========================================================================= */
export const topic40ApiArchitectureHtml = `
<section id="topic-40-api-contracts" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 40 · تأسيس الخادم وقاعدة البيانات</span>
    <span class="step-pill">معمارية الخادم وعقود API ومصفوفة الصلاحيات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">معمارية Backend وعقود API لمشروع الطالب</h2>
      <div class="step-subtitle">اشتقاق مسارات RESTful من متطلبات PRD وجداول ERD، مع توحيد الطلبات والاستجابات والأخطاء ومصفوفة الصلاحيات</div>
    </div>
  </div>

  <!-- Educational Boundary Notice -->
  <div class="callout warning my-6">
    <div class="callout-header">
      <span class="callout-icon">⚠️</span>
      <span>تنبيه هندسي للحدود التعليمية</span>
    </div>
    <p class="leading-7 font-semibold">
      هذه المعمارية وعقود API موجهة لبناء وتوثيق نقاط الاتصال الخاصة بمشروع الطالب (مثل BorrowHub) لتمكين الربط المستقبلي. تنفيذ هذه التذكرة لا ينشئ أي Backend للموقع التعليمي نفسه، فالموقع التعليمي يعمل بواجهة تفاعلية كاملة مستقلة.
    </p>
  </div>

  <!-- 1. Grounding API Architecture in Requirements, ERD & Frontend Contracts -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. ارتكاز معمارية API على المتطلبات وERD وعقود الفرونت إند</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا تُصمم نقاط نهاية الـ API (Endpoints) بناءً على التخمين أو رغبة المطور المؤقتة، بل <strong>تُشتق هندسياً ومباشرة من مخرجات التحليل السابقة</strong>:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>متطلبات PRD وSRS (المواضيع 3 و4):</strong> تحدد العمليات المنطقية المسموحة وتدفقات المستخدمين (مثل قيود الحجز، والحد الأقصى لعدد الإعارات النشطة).</li>
      <li><strong>مخطط قاعدة البيانات ERD (الموضوع 14):</strong> يحدد الموارد الأساسية (Resources) وعلاقاتها التبعية (مثل تبعية سجلات الإجراءات <code>loan_action_logs</code> لطلبات الاستعارة <code>loan_requests</code>).</li>
      <li><strong>عقود الفرونت إند في TypeScript (الموضوع 30):</strong> تُطابق أسماء الحقول والأنواع تماماً (مثل <code>UserRole</code>, <code>LoanStatus</code>, <code>PaginatedResult&lt;T&gt;</code>) لضمان عدم حدوث أي انقطاع أو تفاوت بين لغة الواجهة ولغة الخادم.</li>
    </ul>

    <div class="p-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] mt-4">
      <h4 class="font-bold text-[var(--text-main)] mb-2">جدول اشتقاق الموارد الرئيسية لمشروع BorrowHub</h4>
      <div class="overflow-x-auto">
        <table class="min-w-full text-xs sm:text-sm border-collapse text-right">
          <thead>
            <tr class="border-b border-[var(--border-color)] bg-[var(--bg-card-subtle)]">
              <th class="p-2.5 font-bold text-[var(--text-main)]">المسار (Resource URI)</th>
              <th class="p-2.5 font-bold text-[var(--text-main)]">الأفعال المدعومة (Methods)</th>
              <th class="p-2.5 font-bold text-[var(--text-main)]">الجدول المصدر في ERD</th>
              <th class="p-2.5 font-bold text-[var(--text-main)]">نوع الفرونت المطابق (TS Interface)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-[var(--border-color)] text-[var(--text-muted)]">
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">/api/v1/equipment</td>
              <td class="p-2.5 font-mono" dir="ltr">GET, POST</td>
              <td class="p-2.5"><code>equipment</code></td>
              <td class="p-2.5 font-mono" dir="ltr">Equipment</td>
            </tr>
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">/api/v1/equipment/{id}</td>
              <td class="p-2.5 font-mono" dir="ltr">GET, PUT, DELETE</td>
              <td class="p-2.5"><code>equipment</code></td>
              <td class="p-2.5 font-mono" dir="ltr">Equipment</td>
            </tr>
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">/api/v1/categories</td>
              <td class="p-2.5 font-mono" dir="ltr">GET, POST</td>
              <td class="p-2.5"><code>equipment_categories</code></td>
              <td class="p-2.5 font-mono" dir="ltr">Category</td>
            </tr>
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">/api/v1/loans</td>
              <td class="p-2.5 font-mono" dir="ltr">GET, POST</td>
              <td class="p-2.5"><code>loan_requests</code></td>
              <td class="p-2.5 font-mono" dir="ltr">LoanRequest</td>
            </tr>
            <tr>
              <td class="p-2.5 font-mono text-[var(--brand-primary)]" dir="ltr">/api/v1/loans/{id}/actions</td>
              <td class="p-2.5 font-mono" dir="ltr">POST</td>
              <td class="p-2.5"><code>loan_action_logs</code></td>
              <td class="p-2.5 font-mono" dir="ltr">LoanActionLog</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>

  <section aria-labelledby="api-field-update-contract" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h3 id="api-field-update-contract" class="text-lg font-black">قرّر معنى تحديث الحقل قبل كتابة المسار</h3>
    <p class="mt-2 leading-7">إذا واجهة مشروعك بتسمح بتعديل سجل، وثّق في <code dir="ltr">docs/API_CONTRACTS.md</code> هل الطلب يستبدل السجل كاملًا أم يغيّر الحقول المحدّدة فقط. اسم الطريقة لحاله ما بيحدد كل قواعد العقد، ولا تضف مسارًا غير معتمد إلى BorrowHub.</p>
    <dl class="mt-3 space-y-2">
      <div class="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">الحقول غير المرسلة</dt><dd class="mt-1 leading-7">إذا العقد تعديل جزئي، حدّد هل غياب الحقل يعني إبقاء قيمته. القيمة الفارغة أو <bdi dir="ltr"><code>null</code></bdi> إلها معنى منفصل لازم يكون موثّقًا، خصوصًا للحقل الإلزامي.</dd></div>
      <div class="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">نسخة السجل</dt><dd class="mt-1 leading-7">حدّد سلوك الطلب المبني على إصدار قديم، حتى لو عدّل حقلًا مختلفًا. إذا قارنت إصدار السجل كاملًا، قد ترفضه وتطلب المراجعة؛ لا تلغِ التحقق لتجعل الطلب ينجح.</dd></div>
      <div class="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><dt class="font-bold">معيار قبول قابل للقراءة</dt><dd class="mt-1 leading-7">في سجل اصطناعي، ثبّت تعديل الحقل الأول ثم جرّب طلب الحقل الثاني واقرأ السجل نفسه بعد كل محاولة. قارن القيمتين، لا آخر حقل أو رمز النجاح وحده. اختبر تداخل الكتابات وتعديل الحقل نفسه بشكل مستقل.</dd></div>
    </dl>
    <p class="mt-2 text-sm leading-7">هذه خطة لتحديد العقد قبل تنفيذ الخادم، مش نتيجة اختبار. في الموضوع 45 راجع فحص الطلب والقراءة والعرض؛ ومحاضرة الإنتاج 14 فيها محاكاة محلية لاستبدال سجل قديم مقابل تعديل حقل واحد.</p>
    <div class="mt-2 flex flex-wrap gap-2">
      <a href="/learn/frontend-backend-integration#integration-field-update-check" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">انتقل لفحص تحديث حقلين في موضوع 45</a>
      <a href="/learn/production/14#integration-field-patch-sequence" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">جرّب مقارنة الحفظ في محاضرة 14 (على الموقع عند الاتصال)</a>
    </div>
    <!-- reader-example-return:api-field-update-contract -->
  </section>

  <!-- 2. Standardized Request & Response Specifications -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. معايير الطلبات والاستجابات الموحدة (Standardized Envelopes)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      إذا اختار مشروعك غلافًا موحّدًا لردود JSON، وثّق شكله لكل مسار واستعمله باتساق. بعض الردود الناجحة بلا محتوى حسب العقد، فلا تفرض عليها غلافًا أو تحليل JSON:
    </p>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
      <div class="p-4 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20">
        <h4 class="font-bold text-emerald-900 dark:text-emerald-200 mb-2">أ) غلاف الاستجابة الناجحة للقوائم (Paginated List)</h4>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header">
            <span class="code-lang">JSON · Success Envelope</span>
            <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ غلاف الاستجابة الناجحة">نسخ الكود</button>
          </div>
          <pre class="code-content"><code>{
  "success": true,
  "data": [
    {
      "id": "eq-101",
      "name": "كاميرا سوني سينمائية A7S III",
      "status": "available",
      "availableQuantity": 3,
      "totalQuantity": 5
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "total": 45,
    "totalPages": 5
  },
  "meta": {
    "requestId": "req-98765",
    "timestamp": "2026-10-18T13:00:00Z"
  }
}</code></pre>
        </div>
      </div>

      <div class="p-4 rounded-xl border border-red-200 dark:border-red-900 bg-red-50/50 dark:bg-red-950/20">
        <h4 class="font-bold text-red-900 dark:text-red-200 mb-2">ب) غلاف الأخطاء القياسي (Standardized Error Envelope)</h4>
        <div class="code-container my-2" dir="ltr">
          <div class="code-header">
            <span class="code-lang">JSON · Error Envelope</span>
            <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ غلاف الأخطاء القياسي">نسخ الكود</button>
          </div>
          <pre class="code-content"><code>{
  "success": false,
  "error": {
    "code": "ACTIVE_LOAN_LIMIT_EXCEEDED",
    "message": "لا يمكنك تقديم طلب جديد؛ تجاوزت الحد الأقصى للإعارات النشطة المسموحة (إعارتان).",
    "status": 409,
    "details": {
      "activeLoansCount": 2,
      "maxAllowed": 2
    }
  },
  "meta": {
    "requestId": "req-98766",
    "timestamp": "2026-10-18T13:00:01Z"
  }
}</code></pre>
        </div>
      </div>
    </div>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="api-request-contract-proof">
      <h4 id="api-request-contract-proof" class="text-lg font-black">تجربة: جسم JSON صالح، هل كل حقوله مسموحة للطالب؟</h4>
      <p class="mt-2 leading-7">خلّينا نختبر عقدًا تدريبيًا مصغّرًا لمعاينة مسودة استعارة (ليس مسار BorrowHub الحقيقي ولا تنفيذًا للحجز). افترض أن مرحلة التوثيق أعطت الخادم معرّف طالب تمثيليًا. في هذه المعاينة يرسل العميل حقلين فقط: <code dir="ltr">equipmentId</code> و<code dir="ltr">purpose</code>، كلاهما نص غير فارغ. لا يختار العميل <code dir="ltr">userId</code> أو <code dir="ltr">status</code>؛ المعاينة تستمد المالك من السياق الموثّق والحالة من منطق الخادم.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-3">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong><bdi dir="ltr">400</bdi> · جسم مرفوض</strong><p class="mt-1 text-sm leading-7">JSON تالف، أو سياسة هذا العقد تمنع مفاتيح مكررة وأعدادًا غير JSON مثل NaN.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong><bdi dir="ltr">422</bdi> · عقد الحقول</strong><p class="mt-1 text-sm leading-7">JSON قابل للقراءة، لكن الشكل أو الحقول أو القيم لا تحقق العقد.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong><bdi dir="ltr">200</bdi> · معاينة فقط</strong><p class="mt-1 text-sm leading-7">تم فحص المدخل وبناء مسودة محلية؛ لا سجل محفوظ أو طلب معتمد.</p></div>
      </div>
      <p class="mt-3 leading-7">انسخ الكود لملف جديد <code dir="ltr">request_contract_lab.py</code> وشغّله بـ <code dir="ltr">python request_contract_lab.py</code> (Python 3.11+ دون <code dir="ltr">-O</code>). يستخدم 12 حالة مصطنعة بلا أي HTTP أو ORM أو قاعدة بيانات أو بيانات شخصية، ويطبع أحكامًا فقط. العقد الافتراضي هنا اختار الرفض الصريح لأي حقل إضافي؛ لا تعمّم الرمز على كل إطار عمل.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-4" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · request_contract_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ تجربة عقد جسم الطلب">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json

class JsonPolicyError(ValueError):
    pass

def unique_members(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise JsonPolicyError("Duplicate member")
        result[key] = value
    return result

def reject_non_json_number(_value):
    raise JsonPolicyError("Non-JSON number")

def review_draft(raw: str, verified_actor_id: str):
    # Authenticated actor is a synthetic upstream fixture, not request data.
    try:
        body = json.loads(
            raw, object_pairs_hook=unique_members,
            parse_constant=reject_non_json_number,
        )
    except json.JSONDecodeError:
        return 400, "BAD_JSON", None
    except JsonPolicyError:
        return 400, "JSON_POLICY", None

    allowed = {"equipmentId", "purpose"}
    if type(body) is not dict:
        return 422, "EXPECTED_OBJECT", None
    if set(body) - allowed:
        return 422, "UNKNOWN_FIELD", None
    if allowed - set(body):
        return 422, "MISSING_FIELD", None
    if any(type(body[k]) is not str or not body[k].strip() for k in allowed):
        return 422, "INVALID_FIELD", None

    # Preview only: no ORM, database, or write.
    draft = {
        "equipmentId": body["equipmentId"].strip(),
        "purpose": body["purpose"].strip(),
        "userId": verified_actor_id,
        "status": "pending",
    }
    return 200, "DRAFT_VALIDATED", draft

actor = "student-fixture-01"
valid = {"equipmentId": "BH-01", "purpose": "Training"}
duplicate = '{"equipmentId":"BH-01","equipmentId":"BH-02","purpose":"Training"}'
assert json.loads(duplicate)["equipmentId"] == "BH-02"
print("default duplicate parser: last value")

cases = [
    ("valid", json.dumps(valid), 200, "DRAFT_VALIDATED"),
    ("extra", json.dumps({**valid, "notes": "x"}), 422, "UNKNOWN_FIELD"),
    ("owner", json.dumps({**valid, "userId": "student-fixture-02"}), 422, "UNKNOWN_FIELD"),
    ("status", json.dumps({**valid, "status": "approved"}), 422, "UNKNOWN_FIELD"),
    ("missing", '{"equipmentId":"BH-01"}', 422, "MISSING_FIELD"),
    ("null", json.dumps({**valid, "purpose": None}), 422, "INVALID_FIELD"),
    ("blank", json.dumps({**valid, "purpose": "  "}), 422, "INVALID_FIELD"),
    ("wrong-type", json.dumps({**valid, "purpose": 1}), 422, "INVALID_FIELD"),
    ("array", '[]', 422, "EXPECTED_OBJECT"),
    ("malformed", '{"equipmentId":', 400, "BAD_JSON"),
    ("duplicate", duplicate, 400, "JSON_POLICY"),
    ("nan", '{"equipmentId":"BH-01","purpose":NaN}', 400, "JSON_POLICY"),
]
for label, raw, expected_status, expected_code in cases:
    status, code, draft = review_draft(raw, actor)
    assert (status, code) == (expected_status, expected_code), label
    if status == 200:
        assert draft == {**valid, "userId": actor, "status": "pending"}
    else:
        assert draft is None
    print(label, status, code)</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفارق بين الصيغة والعقد والصلاحية</summary>
        <ul class="list-disc ps-6 space-y-2 leading-7">
          <li>في Python الافتراضي، المفتاح المكرر يحتفظ بآخر قيمة؛ لا تعتمد على اتفاق جميع المحللات. عقدنا يرفض التكرار قبل تحويله إلى قاموس، ويحدد 400 لهذا الرفض.</li>
          <li>القائمة، الحقل الغائب، <code dir="ltr">null</code> والنص الفارغ ليست نفس السبب. حتى حقل صحيح اسمه <code dir="ltr">status</code> لا يعني أن العميل مخوّل بإرساله. رفض الحقول غير المسموحة هنا 422.</li>
          <li>نتيجة المعاينة الصحيحة لها مالك السياق التمثيلي وحالة pending وحدهما، وكل رفض ينتج <code dir="ltr">None</code> بدل مسودة. لا تمرر جسم الطلب ككل إلى النموذج، ولا تعتبر فحص الحقول بديلًا عن صلاحية المورد أو شروط الاستعارة.</li>
        </ul>
      </details>
      <p class="mt-3 text-sm leading-7">في <code dir="ltr">docs/API_CONTRACTS.md</code> وثّق الحقول القابلة للكتابة والحقول التي يحسبها الخادم وسياسة الحقول الزائدة وأكواد الخطأ، ثم اختبر جسم الطلب الخام عبر إطار العمل بعد اختيار حد الحجم ونوع المحتوى وسياسة التوثيق. المثال اختبار منطق محلي فقط؛ لم يثبت HTTP أو تحقق الهوية أو منع تجاوز صلاحية مورد أو أي حفظ. <a href="https://www.rfc-editor.org/rfc/rfc8259.html#section-4" class="underline">RFC 8259: أسماء الحقول في JSON</a> · <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5.21" class="underline">RFC 9110: معنى 422</a> · <a href="https://cheatsheetseries.owasp.org/cheatsheets/Mass_Assignment_Cheat_Sheet.html" class="underline">OWASP: تحديد حقول الإدخال المسموحة</a>.</p>
      <!-- reader-example-return:api-request-contract-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-replay-body-meaning-proof">
      <h4 id="api-replay-body-meaning-proof" class="text-lg font-black">مختبر: نفس مفتاح إعادة المحاولة، لكن شكل JSON اختلف</h4>
      <p class="mt-2 leading-7">افترض عقد إنشاء طلب تدريبي: بعد التحقق من الهوية والصلاحية، سجل محفوظ يربط نطاقًا من هوية معتمدة ونوع إجراء ومفتاح عملية بمعنى الطلب المقبول ومعرّف النتيجة. تغيير ترتيب حقول JSON أو المسافات لا يغيّر معنى هذين الحقلين في هذا العقد؛ أما تغيير كمية أو معرّف معدّة فهو تعارض عند استعمال المفتاح نفسه. لا تعمّم السياسة على كل API.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>النص مختلف والمعنى نفسه</strong><p>الطلب الأول فيه BH-01 وكمية 1. الطلب الثاني يعكس ترتيب الحقول ويضيف مسافات. كلاهما يعود لنتيجة R-101 في المثال.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>المفتاح نفسه والمعنى مختلف</strong><p>كمية 2 أو BH-02 ليست نفس العملية. وPython قد يعتبر True مساوية لـ1 بعد التحليل؛ لذلك لا تقارن القواميس غير المتحقّق منها.</p></div>
      </div>
      <p class="mt-3 leading-7">انسخ <bdi dir="ltr"><code>replay_body_meaning_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python replay_body_meaning_lab.py</code></bdi> (Python 3.11+، دون <bdi dir="ltr">-O</bdi>). نقرأ نصوص JSON ثابتة ونرفض المفاتيح المكررة أو الحقول غير المعتمدة أو كمية ليست عددًا صحيحًا من 1 إلى 3 قبل مقارنة زوج القيم. بيانات النطاق اصطناعية من سياق موثوق مفترض، مش من جسم الطلب. لا يوجد إنشاء أو تعديل لسجل؛ القاموس يمثل إيصالًا محفوظًا سابقًا فقط.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr"><div class="code-header"><span class="code-lang">Python · replay_body_meaning_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر معنى طلب الإعادة">نسخ الكود</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json

ORIGINAL = '{"equipmentId":"BH-01","quantity":1}'
SCOPE = ("student-A", "create-loan", "K-01")


def unique_fields(pairs):
    fields = {}
    for key, value in pairs:
        if key in fields:
            raise ValueError("duplicate key")
        fields[key] = value
    return fields


def meaning(raw):
    body = json.loads(raw, object_pairs_hook=unique_fields)
    if type(body) is not dict or set(body) != {"equipmentId", "quantity"}:
        raise ValueError("unknown or missing field")
    item, qty = body["equipmentId"], body["quantity"]
    if item not in ("BH-01", "BH-02") or type(qty) is not int or not 1 &lt;= qty &lt;= 3:
        raise ValueError("invalid value")
    return item, qty


stored = {SCOPE: (meaning(ORIGINAL), "R-101")}


def classify(scope, raw):
    try:
        body = meaning(raw)
    except ValueError:
        return "INVALID", None
    previous = stored.get(scope)
    if previous is None:
        return "NEW_CANDIDATE", None
    if previous[0] == body:
        return "REPLAY", previous[1]
    return "CONFLICT", None


reordered = '{ "quantity": 1, "equipmentId": "BH-01" }'
boolean = '{"equipmentId":"BH-01","quantity":true}'
escaped_same = r'{"equipmentId":"\\u0042H-01","\\u0071uantity":1}'
escaped_duplicate = r'{"equipmentId":"BH-01","quantity":2,"\\u0071uantity":1}'
assert escaped_same != ORIGINAL
assert meaning(escaped_same) == meaning(ORIGINAL)
assert json.loads(escaped_duplicate) == json.loads(ORIGINAL)
print("decoded escape spellings equal; duplicate hidden by default parser")
assert reordered != ORIGINAL
assert meaning(reordered) == meaning(ORIGINAL)
assert json.loads(boolean) == json.loads(ORIGINAL)
print("raw text equal:", reordered == ORIGINAL)
print("unvalidated bool equals int:", json.loads(boolean) == json.loads(ORIGINAL))

cases = [
    ("same text", SCOPE, ORIGINAL, ("REPLAY", "R-101")),
    ("same meaning", SCOPE, reordered, ("REPLAY", "R-101")),
    ("same escapes", SCOPE, escaped_same, ("REPLAY", "R-101")),
    ("changed quantity", SCOPE, ORIGINAL.replace(":1", ":2"), ("CONFLICT", None)),
    ("changed item", SCOPE, ORIGINAL.replace("BH-01", "BH-02"), ("CONFLICT", None)),
    ("other key", ("student-A", "create-loan", "K-02"), ORIGINAL, ("NEW_CANDIDATE", None)),
    ("other actor", ("student-B", "create-loan", "K-01"), ORIGINAL, ("NEW_CANDIDATE", None)),
    ("other action", ("student-A", "preview-loan", "K-01"), ORIGINAL, ("NEW_CANDIDATE", None)),
    ("boolean", SCOPE, boolean, ("INVALID", None)),
    ("exponent", SCOPE, ORIGINAL.replace(":1", ":1e0"), ("INVALID", None)),
    ("float", SCOPE, ORIGINAL.replace(":1", ":1.0"), ("INVALID", None)),
    ("escaped duplicate", SCOPE, escaped_duplicate, ("INVALID", None)),
    ("changed key case", SCOPE, ORIGINAL.replace("quantity", "Quantity"), ("INVALID", None)),
    ("duplicate", SCOPE, '{"equipmentId":"BH-01","quantity":2,"quantity":1}', ("INVALID", None)),
    ("extra field", SCOPE, ORIGINAL[:-1] + ',"status":"approved"}', ("INVALID", None)),
    ("missing field", SCOPE, '{"equipmentId":"BH-01"}', ("INVALID", None)),
]
for name, scope, raw, expected in cases:
    actual = classify(scope, raw)
    print(f"{name}: {actual[0]} {actual[1] or '-'}")
    assert actual == expected, name

assert stored == {SCOPE: (("BH-01", 1), "R-101")}
print("stored entries: 1; writes: 0")</code></pre></div>
      <details class="mt-3 rounded-lg border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج 16 حالة متوقعة</summary>
        <pre dir="ltr" aria-label="مخرجات مقارنة معنى طلب الإعادة المتوقعة" class="overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6">decoded escape spellings equal; duplicate hidden by default parser
raw text equal: False
unvalidated bool equals int: True
same text: REPLAY R-101
same meaning: REPLAY R-101
same escapes: REPLAY R-101
changed quantity: CONFLICT -
changed item: CONFLICT -
other key: NEW_CANDIDATE -
other actor: NEW_CANDIDATE -
other action: NEW_CANDIDATE -
boolean: INVALID -
exponent: INVALID -
float: INVALID -
escaped duplicate: INVALID -
changed key case: INVALID -
duplicate: INVALID -
extra field: INVALID -
missing field: INVALID -
stored entries: 1; writes: 0</pre>
        <ul class="mt-2 list-disc space-y-1 ps-5 text-sm leading-7"><li>إعادة نفس القيم بنص مختلف تعيد R-101؛ تغيير قيمة يعطي CONFLICT بلا نتيجة جديدة.</li><li>اختلاف الهوية أو الإجراء أو المفتاح يعطي NEW_CANDIDATE وليس إذنًا بالحفظ أو نجاحًا.</li><li>الحقل المكرر مرفوض ولو كانت قيمته الأخيرة تطابق السجل. تمثيل B أو q بتسلسل Unicode escape يعطي نفس المحرف بعد التحليل؛ الطلب المكافئ يعود لنفس R-101، لكن <bdi dir="ltr"><code>quantity</code></bdi> و<bdi dir="ltr"><code>\\u0071uantity</code></bdi> اسمان متطابقان بعد التحليل، فيُرفض تكرارهما. Quantity بحرف كبير ليس الاسم المعتمد. True و1.0 و1e0 مرفوضة في هذا العقد الذي يشترط عددًا صحيحًا من نوع int بعد التحليل؛ لا يعني رفض 1e0 أن صيغة JSON نفسها غير صالحة.</li></ul>
      </details>
      <p class="mt-2 leading-7"><strong>جرّب تغييرًا مقصودًا:</strong> استبدل مقارنة الزوج بتحقق تطابق النص الأصلي؛ ستفشل حالة same meaning. تجاهل نوع العدد أو سياسة تكرار المفاتيح أو أحد أجزاء النطاق، وشاهد أي توقع يفشل. هذا فحص قرار قراءة فقط، لا يثبت حفظ المفتاح والعملية في معاملة واحدة أو منع التزامن أو انتهاء صلاحية المفتاح أو HTTP أو تأثيرًا خارجيًا. في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> وثّق معنى الحقول المُعتمدة ونطاق المفتاح ومدة صلاحيته وسياسة التعارض، ثم اختبر المعاملة والصلاحيات والقراءة المستقلة في بيئة معزولة. لا تستخدم NEW_CANDIDATE كإذن للكتابة أو إعادة الإرسال. سجّل المتوقع والمرصود أو «لم يُنفّذ». مثال للنسخ فقط، لا تنزيل مستقل.</p>
      <div class="mt-2 flex flex-wrap gap-2"><a href="#api-request-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص JSON الخام</a><a href="/learn/services-selectors#services-replay-atomicity-proof" class="inline-flex min-h-[44px] items-center font-bold underline">افحص حفظ الطلب والمفتاح معًا</a></div>
      <!-- reader-example-return:api-replay-body-meaning-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-http-media-proof">
      <h4 id="api-http-media-proof" class="text-lg font-black">مختبر HTTP: نفس جسم الطلب، ليش مرة 200 ومرة 415؟</h4>
      <p class="mt-2 leading-7">بعد مثال فحص JSON في الذاكرة، نجرّب هذه المرة HTTP فعليًا على عنوان loopback في جهازك. افترض مسار معاينة تدريبي يستقبل كمية صحيحة موجبة وملاحظة نصية فقط. العقد يقبل JSON بترميز UTF-8 مع حد 128 بايت، دون Content-Encoding صريح؛ لا يدعم ضغط جسم الطلب أو أنواع محتوى أخرى. نوع محتوى الطلب هو تصريح عن تمثيله، وليس دليلًا أن البايتات أو قيم الحقول صحيحة.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong dir="ltr">415 · MEDIA_TYPE</strong><p>نوع غير مدعوم، أو غائب حسب سياسة هذا المسار.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong dir="ltr">415 · CONTENT_CODING</strong><p>ترميز جسم الطلب غير مدعوم وفق العقد، حتى لو Content-Type معتمد.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong dir="ltr">400 · BAD_JSON</strong><p>نوع مقبول لكن البايتات ليست UTF-8 صالحة أو تركيب JSON تالف.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong dir="ltr">422 · INVALID_FIELDS</strong><p>JSON مقروء لكن الكمية أو شكل الحقول لا يطابق العقد.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong dir="ltr">413 · BODY_TOO_LARGE</strong><p>تجاوز حد البايتات المتفق عليه قبل تحليل النص.</p></div>
      </div>
      <p class="mt-3 leading-7">انسخ الملف الكامل <bdi dir="ltr"><code>http_media_contract_lab.mjs</code></bdi> في مجلد تدريب مستقل وشغّل <code dir="ltr">node http_media_contract_lab.mjs</code> بواسطة Node.js 24. لا حزم إضافية ولا إنترنت؛ الخادم يختار منفذًا محليًا عابرًا على 127.0.0.1، يرسل إليه الطلبات ثم يُغلقه. هذا عقد ضيق متعمد: application/json أو صيغة charset=utf-8 البسيطة المقبولة اختيارًا للتوافق؛ معيار JSON لا يعرّف معامل charset. لا نفترض أن تحليل الأنواع هنا شامل لجميع رؤوس HTTP.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Node.js · http_media_contract_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نوع محتوى HTTP">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";
import { createServer } from "node:http";
import { once } from "node:events";
import { gzipSync } from "node:zlib";

const LIMIT = 128;
function supportsMedia(raw) {
  const parts = (raw ?? "").toLowerCase().split(";").map(s =&gt; s.trim());
  return parts[0] === "application/json" &amp;&amp;
    (parts.length === 1 || (parts.length === 2 &amp;&amp; parts[1] === "charset=utf-8"));
}
function reply(res, status, value) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(value));
}
const server = createServer(async (req, res) =&gt; {
  if (req.method !== "POST" || req.url !== "/preview") {
    req.resume();
    return reply(res, 404, { code: "UNKNOWN_ROUTE" });
  }
  if (!supportsMedia(req.headers["content-type"])) {
    req.resume();
    return reply(res, 415, { code: "MEDIA_TYPE" });
  }
  // This training endpoint accepts no explicit content coding.
  if (req.headers["content-encoding"] !== undefined) {
    req.resume();
    return reply(res, 415, { code: "CONTENT_CODING" });
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size &lt;= LIMIT) chunks.push(chunk);
  }
  if (size &gt; LIMIT) return reply(res, 413, { code: "BODY_TOO_LARGE" });

  let data;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.concat(chunks));
    data = JSON.parse(text);
  } catch {
    return reply(res, 400, { code: "BAD_JSON" });
  }
  if (!data || typeof data !== "object" || Array.isArray(data) ||
      Object.keys(data).length !== 2 ||
      !Number.isSafeInteger(data.quantity) || data.quantity &lt; 1 ||
      typeof data.note !== "string") {
    return reply(res, 422, { code: "INVALID_FIELDS" });
  }
  return reply(res, 200, { code: "PREVIEW", preview: data });
});

const valid = '{"quantity":2,"note":"ملاحظة"}';
const approved = { code: "PREVIEW", preview: { quantity: 2, note: "ملاحظة" } };
const invalidUtf8 = Buffer.concat([
  Buffer.from('{"quantity":2,"note":"'), Buffer.from([0xff]), Buffer.from('"}')
]);
const exact = valid + " ".repeat(LIMIT - Buffer.byteLength(valid));
const compressed = gzipSync(Buffer.from(valid));
assert.ok(compressed.length &lt; LIMIT);

const CASES = [
  ["JSON", "application/json", valid, 200, approved],
  ["UTF-8 label", "Application/JSON; charset=UTF-8", valid, 200, approved],
  ["plain text", "text/plain", valid, 415, { code: "MEDIA_TYPE" }],
  ["missing type", null, valid, 415, { code: "MEDIA_TYPE" }],
  ["prefix only", "application/jsonx", valid, 415, { code: "MEDIA_TYPE" }],
  ["other charset", "application/json; charset=utf-16", valid, 415, { code: "MEDIA_TYPE" }],
  ["bad syntax", "application/json", "{", 400, { code: "BAD_JSON" }],
  ["bad UTF-8", "application/json", invalidUtf8, 400, { code: "BAD_JSON" }],
  ["wrong type", "application/json", '{"quantity":"2","note":"ok"}', 422, { code: "INVALID_FIELDS" }],
  ["zero", "application/json", '{"quantity":0,"note":"ok"}', 422, { code: "INVALID_FIELDS" }],
  ["extra", "application/json", '{"quantity":2,"note":"ok","extra":true}', 422, { code: "INVALID_FIELDS" }],
  ["128 bytes", "application/json", exact, 200, approved],
  ["129 bytes", "application/json", exact + " ", 413, { code: "BODY_TOO_LARGE" }],
  // Optional sixth entry declares a content coding, independent of media type.
  ["gzip declared", "application/json", compressed, 415, { code: "CONTENT_CODING" }, "gzip"],
  ["gzip not declared", "application/json", compressed, 400, { code: "BAD_JSON" }],
  ["plain JSON labeled gzip", "application/json", valid, 415, { code: "CONTENT_CODING" }, "gzip"],
  ["identity declared", "application/json", valid, 415, { code: "CONTENT_CODING" }, "identity"],
];

server.listen(0, "127.0.0.1");
await once(server, "listening");
try {
  const url = "http://127.0.0.1:" + server.address().port + "/preview";
  for (const [name, type, body, expectedStatus, expectedBody, coding] of CASES) {
    const headers = type === null ? {} : { "Content-Type": type };
    if (coding !== undefined) headers["Content-Encoding"] = coding;
    const response = await fetch(url, {
      method: "POST", body: Buffer.from(body), headers
    });
    assert.equal(response.status, expectedStatus, name + " status");
    assert.equal(response.headers.get("content-type"), "application/json", name + " response type");
    const value = await response.json();
    assert.deepEqual(value, expectedBody, name + " body");
    console.log(name + ": " + response.status + " " + value.code);
  }
  console.log("Actual loopback HTTP; preview only; database and project API NOT RUN");
} finally {
  await new Promise(resolve =&gt; server.close(resolve));
}</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة الطلبات السبعة عشر</summary>
        <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
          <li>نفس البايتات الصالحة مع application/json أو صيغة UTF-8 المقبولة ترجع 200 ومعاينة بالقيم الأصلية، بما فيها الملاحظة العربية. text/plain، غياب النوع، application/jsonx، وcharset آخر ترجع 415. مجرد بداية الاسم بـ application/json لا تكفي.</li>
          <li>نوع صحيح مع JSON تالف أو بايت غير صالح داخل نص الملاحظة يرجع 400؛ لا تستبدل البايت غير الصالح بحرف بديل ثم تقبل الطلب.</li>
          <li>الكمية النصية "2" أو صفر أو الحقل الزائد ترجع 422 وليست خطأ تركيب JSON. نفحص رمز HTTP ونوع الرد وجسمه كاملاً.</li>
          <li>الجسم العربي مع فراغات حتى 128 بايت يُقبل، و129 بايت يرفض بـ413. الحد بالبايت لا عدد حروف النص. الرد 200 معاينة في الذاكرة فقط.</li>
          <li>ترميز المحارف UTF-8 ليس Content-Encoding. نضغط نفس JSON فعليًا بـgzipSync؛ البايتات المضغوطة أصغر من الحد. مع Content-Encoding: gzip يرجع 415 ورمز CONTENT_CODING قبل التحليل؛ دون التصريح يحاول الخادم تفسير البايتات كـUTF-8 ويرجع 400. حتى JSON العادي إذا وُسم gzip يُرفض، وكذلك identity الصريح لأن سياسة التدريب تقبل الغياب فقط. لا ندعم فك الضغط، ولا نعتبر حد البايتات هنا حدًا آمنًا بعد فك الضغط في خدمة أخرى.</li>
        </ol>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> حدّد الأنواع والترميز وحد الحجم ورمز الخطأ وجسم الرد، ثم اختبر نفس البايتات مع رؤوس مختلفة على إطار مشروعك. لا تنسخ الرمز لمجرد أن المثال اختاره؛ قرار الغياب أو المعاملات الإضافية خاص بالعقد. هذه خدمة تدريب تقرأ فقط أجسامًا صغيرة مصطنعة، لا حصر شامل للرؤوس أو المفاتيح المكررة أو تفاوض Content-Encoding أو مهلات/حماية من حجم غير محدود؛ رفض الترميز الصريح ليس اختبارًا لفك الضغط أو لحدوده بعد الفك. الحد هنا يمنع تجميع أكثر من 128 بايت في chunks لكنه لا يوقف قراءة التدفق أو يضمن حدود كل الذاكرة. لم نفحص مصادقة أو API حقيقي للمشروع أو قاعدة بيانات أو كتابة أو خادم خارجي. سجّل «لم يُنفّذ» لأي فحص غير مشغّل. مراجع: <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-15.5" class="underline">RFC 9110: حالات أخطاء العميل</a> · <a href="https://www.rfc-editor.org/rfc/rfc8259.html#section-8.1" class="underline">RFC 8259: ترميز JSON</a>.</p>
      <!-- reader-example-return:api-http-media-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-list-duplicate-proof">
      <h4 id="api-list-duplicate-proof" class="text-lg font-black">مختبر: قائمة JSON سليمة، بس المعرّف موجود مرتين</h4>
      <p class="mt-2 leading-7">عقد تدريبي جديد لمعاينة قائمة معدات فقط: القائمة غير فارغة، وكل سطر يحوي معرّفًا من BH-01 وBH-02 وكمية صحيحة موجبة. اتفقنا في هذا المثال أن لكل معرّف سطرًا واحدًا، وأن ترتيب الأسطر يبقى كما أرسله الطالب. هذه ليست قاعدة BorrowHub الفعلية. قد يختار مشروع آخر جمع الكميات أو السماح بسطور مستقلة؛ لا تختر السلوك من بنية البيانات وحدها.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>قبل التحويل</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">BH-01 → 2
BH-01 → 3</pre><p>سطران مختلفان بنفس المعرّف؛ كل كائن له مفاتيح غير مكررة.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>بعد تحويل متسرّع إلى قاموس</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">BH-01 → 3</pre><p>اختفى السطر الأول. فحص القاموس وحده لا يستطيع إثبات أن القائمة الأصلية بلا تكرار.</p></div>
      </div>
      <p class="mt-3 leading-7">توقّع ماذا يحدث لو كانت الكميتان متساويتين؟ جرّب المقطع بملف <bdi dir="ltr"><code>list_contract_lab.py</code></bdi> ثم <bdi dir="ltr"><code>python list_contract_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). يبدأ من JSON سليم نحويًا فقط، ويفحص القائمة قبل أي كتابة.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · list_contract_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تكرار معرّف القائمة">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import json

# This exercise starts from already decoded valid JSON.
def review_lines(lines):
    if type(lines) is not list or not lines:
        return "EXPECTED_NONEMPTY_LIST", None
    seen = set()
    preview = []
    for line in lines:
        if type(line) is not dict or set(line) != {"equipmentId", "quantity"}:
            return "INVALID_LINE", None
        item, quantity = line["equipmentId"], line["quantity"]
        if item not in ("BH-01", "BH-02") or type(quantity) is not int or quantity &lt; 1:
            return "INVALID_VALUE", None
        if item in seen:
            return "DUPLICATE_ID", None
        seen.add(item)
        preview.append((item, quantity))
    return "PREVIEW", preview

valid = '[{"equipmentId":"BH-02","quantity":1},{"equipmentId":"BH-01","quantity":2}]'
repeat = '[{"equipmentId":"BH-01","quantity":2},{"equipmentId":"BH-01","quantity":3}]'
same = '[{"equipmentId":"BH-01","quantity":2},{"equipmentId":"BH-01","quantity":2}]'

# A naive conversion loses a line before validation can see it.
collapsed = {line["equipmentId"]: line["quantity"] for line in json.loads(repeat)}
print("collapsed:", collapsed)
assert collapsed == {"BH-01": 3}

cases = [
    ("unique", valid, "PREVIEW", [("BH-02", 1), ("BH-01", 2)]),
    ("repeat-different", repeat, "DUPLICATE_ID", None),
    ("repeat-same", same, "DUPLICATE_ID", None),
    ("empty", "[]", "EXPECTED_NONEMPTY_LIST", None),
    ("object", "{}", "EXPECTED_NONEMPTY_LIST", None),
    ("extra-field", '[{"equipmentId":"BH-01","quantity":1,"status":"approved"}]', "INVALID_LINE", None),
    ("boolean", '[{"equipmentId":"BH-01","quantity":true}]', "INVALID_VALUE", None),
    ("zero", '[{"equipmentId":"BH-01","quantity":0}]', "INVALID_VALUE", None),
    ("unknown-id", '[{"equipmentId":"BH-99","quantity":1}]', "INVALID_VALUE", None),
]
for label, raw, expected_code, expected_draft in cases:
    result = review_lines(json.loads(raw))
    assert result == (expected_code, expected_draft), label
    print(label, *result)</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الحالات والنتيجة المتوقعة</summary>
        <ul class="mt-2 space-y-2 text-sm leading-7">
          <li><bdi dir="ltr"><code>unique → PREVIEW</code></bdi> · نحافظ على ترتيب BH-02 ثم BH-01 والكمية الأصلية لكل سطر.</li>
          <li><bdi dir="ltr"><code>repeat-different / repeat-same → DUPLICATE_ID</code></bdi> · حتى الكمية المتساوية لا تجعل التكرار صحيحًا. لا مسودة جزئية.</li>
          <li><bdi dir="ltr"><code>empty / object → EXPECTED_NONEMPTY_LIST</code></bdi> · ليست قائمة غير فارغة.</li>
          <li><bdi dir="ltr"><code>extra-field → INVALID_LINE</code></bdi> · لا يختار العميل الحالة.</li>
          <li><bdi dir="ltr"><code>boolean / zero / unknown-id → INVALID_VALUE</code></bdi> · لا نحول true إلى عدد ولا نفترض أن أي نص هو معرّف صحيح.</li>
        </ul>
        <p class="mt-3 leading-7">في العقد التدريبي رفض القائمة كلها يعني أن المعاينة ترجع <code dir="ltr">None</code> مهما كان عدد الأسطر الصحيحة قبل الخطأ. ليس هذا دليلًا على تراجع معاملة قاعدة بيانات، لأننا لم نكتب أي سجل أصلًا.</p>
      </details>
      <p class="mt-3 leading-7">في مشروعك وثّق سياسة تكرار المعرّفات وترتيب الأسطر ومعنى الرفض الجزئي أو الكلي، وجرّب المدخل الأصلي قبل التحويل. اختبار منطق Python فقط؛ لا يثبت HTTP أو التحقق من الهوية أو المخزون أو حفظ معاملة. <a href="#api-request-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق عن تكرار مفاتيح JSON</a>.</p>
      <!-- reader-example-return:api-list-duplicate-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-batch-result-proof">
      <h4 id="api-batch-result-proof" class="text-lg font-black">مختبر عقد الرد: نجاح اثنين من ثلاثة، بس أي سطرين نجحوا؟</h4>
      <p class="mt-2 leading-7">نفترض مسار تجهيز دفعة تدريبيًا مستقلًا يسمح بقبول جزئي. يرسل العميل معرّف الدفعة <bdi dir="ltr"><code>batchId</code></bdi> ومعرّفًا فريدًا لكل سطر <bdi dir="ltr"><code>lineId</code></bdi> داخلها، مع المعدّة والكمية. قد تعالج الخدمة السطور بترتيب مختلف. في هذا العقد فقط تُسمح سطور مستقلة للمعدّة نفسها: L1 وL2 لمعدّة BH-01 بكميتين مختلفتين، وL3 لمعدّة BH-02. هذا ليس عقد المعاينة السابق الذي يرفض تكرار معرّف المعدّة، ولا سياسة BorrowHub. في نموذج الدفعة المصغّر الكمية عدد صحيح؛ الموجبة نتيجتها COMMITTED (بلا سبب رفض)، والصفر أو السالبة نتيجتها REJECTED بسبب INVALID_QUANTITY فقط. لا يوجد فحص مخزون أو أسباب رفض أخرى هنا؛ في مشروع فعلي قد تُرفض كمية موجبة لأسباب موثقة مختلفة.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>الطلب الذي وافق عليه المتعلم</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">BATCH-7
L1 / BH-01 / 2
L2 / BH-01 / 0
L3 / BH-02 / 1</pre></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>رد صالح للعقد ولكن مرتب بشكل آخر</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">L3 COMMITTED
L1 COMMITTED
L2 REJECTED</pre><p class="text-sm leading-7">رمز 200 والملخص 2/1، لا نجاح كامل للدفعة. اربط كل نتيجة بالسطر، لا بموقعها في القائمة أو بمعرّف المعدّة وحده.</p></div>
      </div>
      <p class="mt-3 leading-7">انسخ <bdi dir="ltr"><code>batch_result_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python batch_result_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi>). نفترض أن لقطة الطلب الداخلية ثابتة ومحددة، وأن الجسم الردّ المفكوك من JSON اجتاز فحص صيغة JSON قبل هذا الفحص؛ نختبر القيم والهوية والتغطية فقط. هذه ردود اصطناعية في الذاكرة بلا HTTP أو كتابة. وفق العقد التدريبي 200 يعني أن تقرير النتائج متاح؛ يطابق التقرير كل سطر مع الكمية نفسها، وCOMMITTED لا يحمل سبب رفض، وREJECTED يحمل السبب المحدد. فوق مطابقة الهوية والعدد، نراجع توافق النتيجة والسبب مع قاعدة الكمية المذكورة في العقد، لا مع توقع عام من نموذج AI. تقرير غير مطابق يعني UNCONFIRMED للعملية، لا إثبات رفضها أو عدم حفظها.</p>
      <p class="mt-3 leading-7">ماذا لو عدّل المتعلم مسودته أثناء انتظار الرد؟ نلتقط القيم المرسلة في بنية ثابتة من قيم بسيطة، ثم نعدّل L1 من 2 إلى 4 محليًا. نسخة القائمة السطحية تحتفظ بنفس القوائم الداخلية. الرد يجب أن يُقارن بالطلب المرسل، لا آخر ما يظهر في الحقول. لم نرسل طلبًا ثانيًا في هذه العينة.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · batch_result_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد نتيجة الدفعة">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from copy import deepcopy

BATCH_ID = "BATCH-7"
REQUEST = (("L1","BH-01",2), ("L2","BH-01",0), ("L3","BH-02",1))
def unconfirmed():
    return "UNCONFIRMED", []

def report(batch_id, request, http_status, body):
    # request is the trusted local snapshot, not the response.
    expected = {line: (item, qty) for line, item, qty in request}
    if not request or len(expected) != len(request):
        return unconfirmed()
    if http_status != 200 or type(body) is not dict:
        return unconfirmed()
    if set(body) != {"batchId","results","summary"} or body["batchId"] != batch_id:
        return unconfirmed()
    results, summary = body["results"], body["summary"]
    if type(results) is not list or type(summary) is not dict:
        return unconfirmed()
    if set(summary) != {"committed","rejected"} or any(
        type(n) is not int for n in summary.values()
    ):
        return unconfirmed()
    by_line = {}
    for row in results:
        if type(row) is not dict or set(row) != {
            "lineId","equipmentId","quantity","outcome","reason"
        }:
            return unconfirmed()
        line = row["lineId"]
        if type(line) is not str or line not in expected or line in by_line:
            return unconfirmed()
        if type(row["quantity"]) is not int or (
            row["equipmentId"], row["quantity"]
        ) != expected[line]:
            return unconfirmed()
        outcome, reason = row["outcome"], row["reason"]
        if (outcome, reason) not in (
            ("COMMITTED", None), ("REJECTED", "INVALID_QUANTITY")
        ):
            return unconfirmed()
        # The synthetic contract checks quantity only. Identity is not enough.
        qty = expected[line][1]
        if outcome == "COMMITTED" and qty &lt;= 0:
            return unconfirmed()
        if reason == "INVALID_QUANTITY" and qty &gt; 0:
            return unconfirmed()
        by_line[line] = (outcome, reason)
    if set(by_line) != set(expected):
        return unconfirmed()

    # Restore the original request order only after full validation.
    ordered = [(line, *by_line[line]) for line, _, _ in request]
    committed = sum(outcome == "COMMITTED" for _, outcome, _ in ordered)
    rejected = len(ordered) - committed
    if summary != {"committed": committed, "rejected": rejected}:
        return unconfirmed()
    state = ("ALL_COMMITTED" if rejected == 0 else
             "ALL_REJECTED" if committed == 0 else "PARTIAL")
    return state, ordered

def response_row(line, item, qty, outcome):
    return {"lineId":line, "equipmentId":item, "quantity":qty,
            "outcome":outcome,
            "reason":None if outcome=="COMMITTED" else "INVALID_QUANTITY"}

mixed = {"batchId": BATCH_ID, "results": [
    response_row("L3","BH-02",1,"COMMITTED"),
    response_row("L1","BH-01",2,"COMMITTED"),
    response_row("L2","BH-01",0,"REJECTED"),
], "summary":{"committed":2,"rejected":1}}

# Same count, wrong association if we zip by position.
assert list(zip(("L1","L2","L3"), [r["outcome"] for r in mixed["results"]])) == [
    ("L1","COMMITTED"),("L2","COMMITTED"),("L3","REJECTED")
]
assert report(BATCH_ID,REQUEST,200,mixed) == ("PARTIAL", [
    ("L1","COMMITTED",None),("L2","REJECTED","INVALID_QUANTITY"),
    ("L3","COMMITTED",None)
])
print("reordered mixed: L1 COMMITTED; L2 REJECTED; L3 COMMITTED")

# An independent valid request, not a resend of the original batch.
valid_request = (("L1","BH-01",2), ("L2","BH-01",3), ("L3","BH-02",1))
all_ok = {"batchId":"BATCH-8","results":[
    response_row(line,item,qty,"COMMITTED") for line,item,qty in valid_request
], "summary":{"committed":3,"rejected":0}}
assert report("BATCH-8",valid_request,200,all_ok) == (
    "ALL_COMMITTED", [(line,"COMMITTED",None) for line,_,_ in valid_request]
)
print("independent valid batch: ALL_COMMITTED")
all_bad_request = (("L1","BH-01",0),("L2","BH-02",-2))
all_bad = {"batchId":"BATCH-9","results":[
    response_row(line,item,qty,"REJECTED") for line,item,qty in all_bad_request
], "summary":{"committed":0,"rejected":2}}
assert report("BATCH-9",all_bad_request,200,all_bad) == (
    "ALL_REJECTED", [(line,"REJECTED","INVALID_QUANTITY") for line,_,_ in all_bad_request]
)
print("independent rejected batch: ALL_REJECTED")

def changed_row(index, **updates):
    body = deepcopy(mixed)
    body["results"][index].update(updates)
    return body

missing = deepcopy(mixed)
missing["results"].pop(0)
missing["summary"] = {"committed":1,"rejected":1}
extra = deepcopy(mixed)
extra["results"].append(response_row("L4","BH-02",1,"COMMITTED"))
extra["summary"]["committed"] = 3

# These reports preserve exact IDs, quantities and valid outcome/reason pairs.
zero_committed = changed_row(2,outcome="COMMITTED",reason=None)
zero_committed["summary"] = {"committed":3,"rejected":0}
positive_rejected = changed_row(0,outcome="REJECTED",reason="INVALID_QUANTITY")
positive_rejected["summary"] = {"committed":1,"rejected":2}
swapped_outcomes = changed_row(1,outcome="REJECTED",reason="INVALID_QUANTITY")
swapped_outcomes["results"][2].update(outcome="COMMITTED",reason=None)
assert swapped_outcomes["summary"] == mixed["summary"]
cases = [
    ("wrong batch",200,{**mixed,"batchId":"BATCH-6"}),
    ("duplicate line",200,changed_row(0,lineId="L1",equipmentId="BH-01",quantity=2)),
    ("missing line",200,missing),
    ("extra line",200,extra),
    ("unknown line",200,changed_row(0,lineId="L4")),
    ("wrong item",200,changed_row(0,equipmentId="BH-01")),
    ("wrong qty",200,changed_row(0,quantity=2)),
    ("boolean qty",200,changed_row(0,quantity=True)),
    ("unexpected outcome",200,changed_row(0,outcome="PENDING")),
    ("wrong reason",200,changed_row(0,reason="INVALID_QUANTITY")),
    ("false counts",200,{**mixed,"summary":{"committed":1,"rejected":2}}),
    ("boolean count",200,{**mixed,"summary":{"committed":2,"rejected":True}}),
    ("http error",502,mixed),
    ("zero committed",200,zero_committed),
    ("positive rejected as invalid quantity",200,positive_rejected),
    ("swapped outcomes same summary",200,swapped_outcomes),
]
for label, status, body in cases:
    result = report(BATCH_ID,REQUEST,status,body)
    assert result == unconfirmed(), (label,result)
    print(label + ": UNCONFIRMED")
assert report(BATCH_ID,REQUEST+(REQUEST[0],),200,mixed) == unconfirmed()
print("duplicate request line: UNCONFIRMED")
# A learner edits the local draft while the result is still pending.
# Neither the changed draft nor a shallow list copy is the sent snapshot.
draft = [list(row) for row in REQUEST]
shallow = draft.copy()
submitted = tuple(tuple(row) for row in draft)
draft[0][2] = 4
assert shallow[0][2] == 4 and submitted[0][2] == 2
assert draft[0][2] == 4 and REQUEST[0][2] == 2
print("edited draft: L1=4; shallow=4; submitted=2")

original_result = report(BATCH_ID,submitted,200,mixed)
current_result = report(BATCH_ID,draft,200,mixed)
assert original_result[0] == "PARTIAL" and current_result == unconfirmed()
print("original reply: submitted PARTIAL; current draft UNCONFIRMED")

edited_reply = changed_row(1,quantity=4)
assert edited_reply["summary"] == mixed["summary"]
wrong_result = report(BATCH_ID,submitted,200,edited_reply)
misleading_result = report(BATCH_ID,draft,200,edited_reply)
assert wrong_result == unconfirmed() and misleading_result[0] == "PARTIAL"
assert submitted[0][2] == 2 and draft[0][2] == 4
print("edited-quantity reply: submitted UNCONFIRMED; current draft PARTIAL")
print("Memory response fixtures only; HTTP, persistence and retry NOT RUN")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة المطابقة بالهوية قبل اختيار رسالة المستخدم</summary>
        <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
          <li>المطابقة حسب الموضع تعطي L2 نجاحًا وL3 رفضًا رغم أن الملخص ما زال 2/1. المطابقة بمعرّف الدفعة والسطر والمعدّة والكمية ترجع الحالة PARTIAL وتعرض L1 ثم L2 ثم L3 وفق ترتيب الطلب.</li>
          <li>الرد التام بالرفض يختلف عن رد لا نستطيع تفسيره. نختبر دفعتين مستقلتين لنتيجة ALL_COMMITTED وALL_REJECTED، ثم نرفض نتائج مكررة أو ناقصة أو زائدة أو معرّفات وحقول أو ملخصًا لا يطابق الطلب. لا نُظهر نجاحًا جزئيًا من رد ناقص بمجرد أن بعض السطور معروفة.</li>
          <li><strong>الهوية والعدد صحيحان، لكن معنى النتيجة غلط:</strong> الرد الذي يزعم COMMITTED لكمية L2 الصفرية أو يرفض كمية L3 الموجبة بسبب INVALID_QUANTITY يناقض عقد هذه العينة. لو بدّل نتيجتي L1 وL2، يبقى الملخص 2/1 وتظل معرفات السطور وكمياتها صحيحة، لكن النتيجة UNCONFIRMED. في الدفعة المرفوضة المستقلة اختبرنا الصفر والسالب أيضًا. لا تختلق أسباب رفض عامة خارج عقد المشروع.</li>
          <li><strong>ردّ طلب سابق بعد تعديل المسودة:</strong> الطلب المرسل يظل L1=2، لكن المسودة والنسخة السطحية تصيران L1=4. الرد الأصلي المطابق للقيمة 2 يعطي PARTIAL عند فحص اللقطة المرسلة؛ فحصه بالمسودة الحالية يعطي UNCONFIRMED خطأً. وإذا ادعى الرد أن L1=4 مع نفس الملخص، فالعكس: فحص اللقطة يرفض الرد بينما المسودة تقبله خطأً. احتفظ بالطلب المرسل مستقلاً عن تعديل الواجهة؛ لا تستبدل المسودة الجديدة بنتيجة طلب قديم، ولا تعتبر مطابقة fixture إثبات حفظ.</li>
          <li>لا يعني UNCONFIRMED أن الخادم لم يحفظ أي سطر؛ القراءة المطابقة من مصدر موثوق أو آلية استعلام حالة الدفعة تحدد ذلك وفق العقد. لا تعد التجربة الأصلية تلقائيًا ولا تعتبر lineId مفتاح منع تكرار أو تصريح وصول.</li>
        </ul>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> وثّق سياسة الدفعة وهوية السطر وارتباط الرد بلقطة الطلب المرسل والكمية والتغطية وترتيب العرض. اختبر الرد الخاطئ بنفس العدد والملخص، وتناقض النتيجة والسبب مع شروط القبول حتى مع تطابق الهوية، والاستجابة غير المكتملة، وفشل النقل والقراءة اللاحقة من مسار اختبار مأذون. COMMITTED في الرد هنا ادعاء fixture لا إثبات كتابة؛ لم نختبر HTTP أو مصادقة أو API أو قاعدة مشروعك أو إعادة المحاولة. مثال كامل للنسخ لا ملف تنزيل مستقلًا. <a href="/learn/services-selectors#services-batch-atomicity-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص الالتزام الفعلي لدفعة SQLite</a>.</p>
      <!-- reader-example-return:api-batch-result-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-json-id-precision-proof">
      <h4 id="api-json-id-precision-proof" class="text-lg font-black">مختبر: معرّفان مختلفان صاروا نفس الرقم في الواجهة</h4>
      <p class="mt-2 leading-7">نفترض أن خادمًا تدريبيًا يصدر معرّفين مختلفين لسجلّين اصطناعيين: الأول 9007199254740992 والثاني 9007199254740993. لو أرسلناهما كأعداد JSON وقرأهما JavaScript بالطريقة العادية، قد يضيع الفرق قبل ما نعرض أي شيء. المعرّف هنا هو هوية سجل، مش كمية لإجراء الحساب عليها.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>أعداد في JSON</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">9007199254740992
9007199254740993</pre><p>بعد التحليل إلى Number، القيمتان في هذا المثال تتساويان. قد يبقى طول القائمة 2 بينما خريطة العرض تستبدل السجل الأول.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>معرّفات نصية حسب العقد</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">"9007199254740992"
"9007199254740993"</pre><p>تبقى هويتان مختلفتان بشرط عدم تحويلهما إلى Number لاحقًا.</p></div>
      </div>
      <p class="mt-3 leading-7">توقّع عدد مفاتيح الخريطة واسم كل سجل قبل تشغيل المثال. انسخ الكود إلى <bdi dir="ltr"><code>json_id_precision_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node json_id_precision_lab.mjs</code></bdi> (Node.js 24، دون حزم إضافية). نبدأ من نص JSON خام محدد، لا من مصفوفة أرقام JavaScript قد تفقد الدقة قبل التسلسل.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Node.js · json_id_precision_lab.mjs · identifier identity</span><button class="copy-btn" type="button" aria-label="نسخ مختبر دقة معرّفات JSON">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";

const numericWire = '[{"id":9007199254740992,"label":"A"},{"id":9007199254740993,"label":"B"}]';
const stringWire = '[{"id":"9007199254740992","label":"A"},{"id":"9007199254740993","label":"B"}]';

const numericRows = JSON.parse(numericWire);
const numericMap = new Map(numericRows.map(row =&gt; [row.id, row.label]));
assert.equal(numericRows.length, 2);
assert.equal(numericRows[0].id, numericRows[1].id);
assert.equal(numericMap.size, 1);
assert.deepEqual([...numericMap.values()], ["B"]);
console.log("Numbers:", numericRows.length, numericMap.size, [...numericMap.values()]);

assert.equal(Number.isSafeInteger(Number.MAX_SAFE_INTEGER), true);
assert.equal(Number.isSafeInteger(numericRows[0].id), false);
// Converting after parsing cannot recover the original integer.
assert.equal(String(numericRows[1].id), "9007199254740992");

function indexById(rows) {
  const map = new Map();
  for (const row of rows) {
    if (typeof row.id !== "string" || !/^[0-9]+$/.test(row.id)) {
      throw new Error("EXPECTED_STRING_ID");
    }
    if (map.has(row.id)) throw new Error("DUPLICATE_ID");
    map.set(row.id, row.label);
  }
  return map;
}

assert.throws(() =&gt; indexById(numericRows), /EXPECTED_STRING_ID/);
const rows = JSON.parse(stringWire);
const indexed = indexById(rows);
assert.deepEqual([...indexed.entries()], [
  ["9007199254740992", "A"], ["9007199254740993", "B"],
]);
assert.throws(() =&gt; indexById([rows[0], rows[0]]), /DUPLICATE_ID/);
assert.deepEqual(JSON.parse(JSON.stringify(rows)), rows);
console.log("Strings:", indexed.size, [...indexed.keys()]);
console.log("Unsafe numeric input rejected; IDs preserved");
console.log("Real API, database and browser UI NOT RUN");</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold">اكشف الفرق بين طول القائمة وهوية السجلات</summary>
        <ul class="mt-2 list-disc ps-5 space-y-2 leading-7">
          <li>القائمة العددية فيها صفّان، لكن الخريطة لها مفتاح واحد وقيمته B. المعرّف الثاني أصبح 9007199254740992 عند القراءة، مش لأن قاعدة البيانات أعطت سجلًا مكررًا.</li>
          <li>آخر عدد صحيح آمن في Number هو <bdi dir="ltr"><code>9007199254740991</code></bdi>. فحص <bdi dir="ltr"><code>Number.isSafeInteger</code></bdi> يرفض القيمة غير الآمنة في هذا المثال، لكنه لا يستعيد البايتات الأصلية. حتى تحويل الرقم إلى نص بعد ضياع الدقة لا يعيد المعرّف الصحيح.</li>
          <li>العقد النصي يرجع المعرّفين بالحرف ويربط كل واحد بتسميته. يرفض المدخل العددي بدل التخمين. لا تغيّر نوع حقل مستعمل بصمت؛ افحص توافق العملاء الذين يعتمدون العقد الحالي قبل اعتماد تحويل النوع.</li>
        </ul>
      </details>
      <p class="mt-3 leading-7"><strong>دليل مشروعك:</strong> اكتب نوع المعرّف وصيغته في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi>، واختبر البايتات الخارجة من خادمك وبعد تحليلها وعرضها بعميلك الفعلي. سجّل المعرّفات المتوقعة والمرصودة، عدد الصفوف والمفاتيح، وسياسة التوافق مع نوع المعرّف القديم. لا تحوّل معرّفاتك إلى أرقام لمجرد أنها تتكون من أرقام. هذا تدريب Node.js محلي على JSON وخريطة فقط، لا اختبار API أو قاعدة بيانات أو واجهة متصفح فعلية أو صلاحيات أو كتابة. سجّل «لم يُنفّذ» لما لم تشغّله. <a href="#api-list-duplicate-proof" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لمثال تكرار المعرّف قبل التحويل</a> · <a href="https://www.rfc-editor.org/rfc/rfc8259.html#section-6" class="underline">RFC 8259: دقة الأعداد</a> · <a href="https://tc39.es/ecma262/2024/multipage/numbers-and-dates.html#sec-number.issafeinteger" class="underline">ECMAScript: العدد الصحيح الآمن</a>. مثال قابل للنسخ وليس ملف تنزيل مستقلًا.</p>
      <!-- reader-example-return:api-json-id-precision-proof -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-json-nonfinite-patch-proof">
      <h4 id="api-json-nonfinite-patch-proof" class="text-lg font-black">مختبر JSON: حسبت رقمًا غير صالح، ليش جسم التعديل صار null؟</h4>
      <p class="mt-2 leading-7">نفترض عقدًا تدريبيًا لتعديل حد اختياري: غياب حقل <bdi dir="ltr">limit</bdi> يُبقي القيمة، وnull الصريحة تمسحها، والعدد المنتهي بين 0 و100 يغيّرها. هذا قرار المثال فقط، مش قاعدة لكل PATCH. لو أخطأ حساب الواجهة وأعطى NaN أو Infinity، فإن <bdi dir="ltr"><code>JSON.stringify</code></bdi> يحوّله إلى null في هذا الكائن. صار عندنا JSON سليم يحمل معنى مسح لم يقصده المستخدم!</p>
      <p class="mt-2 leading-7">كمان <bdi dir="ltr"><code>1e400</code></bdi> له صيغة رقم JSON صالحة، لكن تحليله إلى Number في JavaScript يعطي Infinity. هذا مختلف عن كتابة NaN حرفيًا في JSON، وهي صيغة مرفوضة. فحص التركيب لا يضمن عددًا منتهيًا أو ملائمًا للعقد.</p>
      <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>json_nonfinite_patch_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node json_nonfinite_patch_lab.mjs</code></bdi> (Node.js 22+ دون حزم إضافية). نعاين النص المحلي فقط ونفصل نية الإبقاء والمسح والتغيير عن قيمة الحقل؛ الرفض لا ينتج جسم طلب.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Node.js · json_nonfinite_patch_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الأعداد غير المنتهية في JSON">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";

// Only this training contract: a limit between 0 and 100,
// or explicit clear, or keep. No actual HTTP or persistence.
function buildPatch(intent, value) {
  if (intent === "keep") return { state: "READY", body: "{}" };
  if (intent === "clear") {
    return { state: "READY", body: '{"limit":null}' };
  }
  if (intent !== "set" || typeof value !== "number" ||
      !Number.isFinite(value) || value &lt; 0 || value &gt; 100) {
    return { state: "REJECTED", body: null };
  }
  return { state: "READY", body: JSON.stringify({ limit: value }) };
}

for (const [label, value] of [
  ["NaN", NaN], ["positive infinity", Infinity],
  ["negative infinity", -Infinity], ["explicit null", null],
]) {
  const raw = JSON.stringify({ limit: value });
  assert.equal(raw, '{"limit":null}', label + " raw bytes");
  console.log(label + " unsafe bytes: " + raw);
}

const overflow = JSON.parse('{"limit":1e400}').limit;
assert.equal(overflow, Infinity);
assert.equal(JSON.stringify({limit:overflow}), '{"limit":null}');
assert.throws(() =&gt; JSON.parse('{"limit":NaN}'), SyntaxError);
console.log("1e400 parses to Infinity; literal NaN is invalid JSON");

const rejected = { state: "REJECTED", body: null };
const cases = [
  ["keep", "keep", undefined, {state:"READY",body:"{}"}],
  ["clear", "clear", undefined, {state:"READY",body:'{"limit":null}'}],
  ["zero", "set", 0, {state:"READY",body:'{"limit":0}'}],
  ["decimal", "set", 2.5, {state:"READY",body:'{"limit":2.5}'}],
  ["NaN", "set", NaN, rejected],
  ["overflow", "set", overflow, rejected],
  ["negative infinity", "set", -Infinity, rejected],
  ["set null", "set", null, rejected],
  ["missing set", "set", undefined, rejected],
  ["empty text", "set", "", rejected],
  ["numeric text", "set", "2.5", rejected],
  ["out of range", "set", 101, rejected],
  ["negative", "set", -1, rejected],
  ["unknown intent", "edit", 2, rejected],
];
for (const [label, intent, value, expected] of cases) {
  const actual = buildPatch(intent, value);
  assert.deepEqual(actual, expected, label);
  console.log(label + ": " + actual.state + "; " +
    (actual.body === null ? "no body" : actual.body));
}
console.log("Local JSON preview only; HTTP, database and storage NOT RUN");</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف البايتات التي تخفي نية التعديل</summary>
        <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
          <li>NaN وInfinity و-Infinity وnull الصريحة تعطي نفس النص <bdi dir="ltr"><code>{"limit":null}</code></bdi> عند التسلسل المباشر. ولا يستطيع خادم يستقبل هذه البايتات وحدها استعادة نية الواجهة الأصلية.</li>
          <li>العقد التدريبي يجهّز جسمًا للإبقاء <code dir="ltr">{}</code> أو للمسح المقصود <code dir="ltr">{"limit":null}</code>، ويقبل صفرًا و2.5 للتغيير.</li>
          <li>التغيير المقصود بقيمة غير منتهية أو نص رقمي أو نص فارغ أو null أو undefined أو رقم خارج النطاق يُرفض بلا جسم. لا تحوّل النص الفارغ إلى صفر باستدعاء Number بلا عقد واضح.</li>
          <li>العدد <bdi dir="ltr">1e400</bdi> يتحول إلى Infinity أثناء التحليل؛ NaN الحرفية مرفوضة نحويًا. يختلف فحص القيم بعد التحليل عن فحص قواعد الصيغة الخام.</li>
        </ul>
      </details>
      <p class="mt-2 leading-7"><strong>جرّب تعديلًا مقصودًا:</strong> احذف فحص Number.isFinite أو حد النطاق، أو استبدل فحص النوع والعدد المنتهي بتحويل رقمي ضمني، أو أعد جسم المسح عند فشل التحقق. Number.isFinite بحد ذاته لا يقبل النصوص الرقمية؛ فحص النوع الصريح هنا لتوضيح العقد. تأكد أن اختبار النص الناتج كاملًا وحالة الرفض يكتشفان الفرق، مش مجرد نجاح JSON.stringify.</p>
      <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> وثّق معنى الغياب وnull والعدد وقواعد التحقق قبل التسلسل وبعد التحليل، وسياسة المسح وصلاحيته. لا تعتمد على مخطط TypeScript وحده أو تحقق الواجهة لحماية الخادم. قاعدة الدقة العشرية أو تحليل النص الرقمي قرار منفصل. لم يُنفّذ HTTP أو قاعدة بيانات أو حفظ فعلي؛ هذه معاينة نص محلية فقط.</p>
      <div class="flex flex-wrap gap-2">
        <a href="#api-request-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص جسم JSON الخام</a>
        <a href="/learn/typescript-types#ts-optional-patch-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع عقد الحقل الاختياري في TypeScript</a>
      </div>
      <!-- reader-example-return:api-json-nonfinite-patch-proof -->
    </section>

    <section class="callout note my-6" aria-labelledby="api-calendar-date-proof">
      <h4 id="api-calendar-date-proof" class="text-lg font-black">عقد التاريخ: اليوم مش لحظة عند منتصف الليل</h4>
      <p class="mt-2 leading-7">في مشروع تدريبي افترض أن <code dir="ltr">dueDate</code> يمثل يومًا على التقويم فقط، وأن <code dir="ltr">savedAt</code> يمثل لحظة حفظ محددة. لا تختر سياسة انتهاء الموعد من اسم الحقل؛ هل ينتهي عند بداية اليوم أو نهايته، وبأي منطقة زمنية؟ هذا قرار متطلبات مستقل.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>يوم تقويمي</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code>2027-01-02</code></bdi> يبقى نفس اليوم في العقد. لا تضف إليه منتصف الليل ولا تحوّله إلى UTC.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>لحظة محددة</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code class="break-all">2027-01-02T00:30:00+02:00</code></bdi> تمثل نفس اللحظة مثل <bdi dir="ltr"><code class="break-all">2027-01-01T22:30:00Z</code></bdi>، رغم اختلاف يوم العرض.</p></div>
      </div>
      <p class="mt-3 leading-7">انسخ المثال إلى ملف جديد <code dir="ltr">calendar_contract.py</code> وشغّله بـ <code dir="ltr">python calendar_contract.py</code> (Python 3.11+). الدالتان توضحان الفرق: فحص يوم بصيغته المحددة، ورفض لحظة لا تحتوي إزاحة صريحة. لا يوجد اتصال أو تخزين. يستخدم مثال التحقق هنا if وraise بدل assert ليتحقق من الحالات الإيجابية والسلبية حتى مع -O؛ لا يحتاج حارس تعطيل التأكيدات.</p>
      <div class="code-container my-4" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · calendar_contract.py</span><button class="copy-btn" type="button" aria-label="نسخ مثال عقد التاريخ">نسخ الكود</button></div>
        <pre class="code-content"><code>from datetime import date, datetime, timezone

def calendar_day(value):
    day = date.fromisoformat(value)
    if day.isoformat() != value:
        raise ValueError("expected YYYY-MM-DD")
    return day.isoformat()

def instant_utc(value):
    instant = datetime.fromisoformat(value)
    if instant.utcoffset() is None:
        raise ValueError("offset required")
    return instant.astimezone(timezone.utc)

day = calendar_day("2027-01-02")
saved = instant_utc("2027-01-02T00:30:00+02:00")
same = instant_utc("2027-01-01T22:30:00Z")
if day != "2027-01-02" or saved.date() != date(2027, 1, 1) or saved != same:
    raise AssertionError("positive calendar cases mismatch")
print("day:", day)
print("UTC date:", saved.date())
print("same instant:", saved == same)

for label, parser, value in [
    ("invalid day", calendar_day, "2027-02-29"),
    ("time as day", calendar_day, "2027-01-02T00:00:00Z"),
    ("no offset", instant_utc, "2027-01-02T00:30:00"),
    ("day as instant", instant_utc, "2027-01-02"),
]:
    try:
        parser(value)
    except ValueError:
        print(label + ": rejected")
    else:
        raise AssertionError(label)</code></pre>
      </div>
      <details class="mt-3 -mx-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:mx-0 sm:p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة</summary>
        <pre dir="ltr" class="overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="مخرجات عقد التاريخ المتوقعة">day: 2027-01-02
UTC date: 2027-01-01
same instant: True
invalid day: rejected
time as day: rejected
no offset: rejected
day as instant: rejected</pre>
        <p class="mt-2 leading-7">التحويل الصحيح للحظة غيّر تاريخ العرض إلى اليوم السابق، لكن اليوم التقويمي بقي كما هو. لا تستخدم UTC date بديلًا عن dueDate. وبدون إزاحة لا نعرف اللحظة التي قصدها المرسل.</p>
      </details>
      <p class="mt-3 text-sm leading-7">في <code dir="ltr">docs/API_CONTRACTS.md</code> سجّل معنى الحقل وصيغته المقبولة وسياسة أخطاء العقد، واختبر الرحلة نفسها من الإدخال إلى الرد والعرض والحفظ. هذا فحص Python لنصوص محددة، وليس مدقق RFC 3339 كاملًا أو فحصًا لتحويلات مناطق التوقيت الصيفي أو HTTP أو قاعدة بيانات. إذا لم تشغّل المثال سجّل «لم يُنفّذ». <a href="https://docs.python.org/3/library/datetime.html#aware-and-naive-objects" class="underline">مرجع Python: اللحظات مع معلومات زمنية وبدونها</a> · <a href="https://docs.python.org/3/library/datetime.html#datetime.date.fromisoformat" class="underline">تحليل اليوم التقويمي</a>.</p>
      <!-- reader-example-return:api-calendar-date-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-local-wall-time-proof">
      <h4 id="api-local-wall-time-proof" class="text-lg font-black">مختبر الموعد: نفس الساعة المحلية ممكن ما تكون موجودة أو تصير مرتين</h4>
      <p class="mt-2 leading-7">في المثال السابق فرّقنا بين اليوم التقويمي واللحظة. هنا افترض حقلًا تدريبيًا لمعاينة موعد، يدخل المستخدم تاريخًا وساعة محلية ويختار منطقة زمنية بالاسم. حتى مع معرفة المنطقة، قد يكون هناك صفر أو لحظة واحدة أو لحظتان توافقان الوقت المحلي عند تبديل التوقيت. هذا ليس شرط موعد الاستلام في BorrowHub، ولا قاعدة مواعيد مشروعك.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ساعة غير موجودة</strong><p class="mt-1 text-sm leading-7">في عينة تاريخية ثابتة لمنطقة <bdi dir="ltr">Europe/Berlin</bdi>، يوم <bdi dir="ltr">2025-03-30</bdi> الساعة <bdi dir="ltr">02:30</bdi> لا تقابل أي لحظة. اطلب ساعة صالحة بدل تحريك الموعد دون قرار.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ساعة لها لحظتان</strong><p class="mt-1 text-sm leading-7">يوم <bdi dir="ltr">2025-10-26</bdi> الساعة <bdi dir="ltr">02:30</bdi> تقابل <bdi dir="ltr">00:30 UTC</bdi> أو <bdi dir="ltr">01:30 UTC</bdi>. اعرض الخيارين مع الإزاحة واطلب تحديد المقصود، ولا تختَر الأول تلقائيًا في هذا العقد التدريبي.</p></div>
      </div>
      <p class="mt-3 leading-7">انسخ الكود إلى ملف تدريبي <bdi dir="ltr"><code>wall_time_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python wall_time_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>، مع قاعدة مناطق IANA المتاحة لبيئة Python). جرّب <bdi dir="ltr"><code>fold=0</code></bdi> و<bdi dir="ltr"><code>fold=1</code></bdi>؛ إرفاق المنطقة بـ <code dir="ltr">replace</code> لا يفحص وجود الوقت. نحول المرشح إلى UTC ثم نعيده للمنطقة ونقارن الساعة المحلية الأصلية، ونزيل تكرار اللحظات في UTC لا بمقارنة الساعتين المحليتين. إذا لم تتوفر بيانات المنطقة فالتشغيل غير منفذ، مش نتيجة نجاح أو رفض موعد.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · wall_time_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الساعة المحلية">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from datetime import datetime, timezone
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

try:
    zone = ZoneInfo("Europe/Berlin")
except ZoneInfoNotFoundError:
    raise SystemExit("NOT RUN: zone database unavailable")

def possible_instants(wall):
    assert wall.tzinfo is None
    candidates = set()
    for fold in (0, 1):
        local = wall.replace(tzinfo=zone, fold=fold)
        utc = local.astimezone(timezone.utc)
        back = utc.astimezone(zone).replace(tzinfo=None)
        if back == wall:
            candidates.add(utc)
    return [utc.isoformat() for utc in sorted(candidates)]

cases = [
    ("winter", "2025-01-15T10:00", ["2025-01-15T09:00:00+00:00"]),
    ("spring before", "2025-03-30T01:30", ["2025-03-30T00:30:00+00:00"]),
    ("spring gap", "2025-03-30T02:30", []),
    ("spring after", "2025-03-30T03:30", ["2025-03-30T01:30:00+00:00"]),
    ("autumn overlap", "2025-10-26T02:30",
        ["2025-10-26T00:30:00+00:00", "2025-10-26T01:30:00+00:00"]),
    ("autumn after", "2025-10-26T03:30", ["2025-10-26T02:30:00+00:00"]),
]
for label, text, expected in cases:
    actual = possible_instants(datetime.fromisoformat(text))
    assert actual == expected, (label, actual)
    verdict = {0: "nonexistent", 1: "unique", 2: "ambiguous"}[len(actual)]
    print(f"{label}: {verdict} {actual}")

# The two overlap candidates have the same wall clock, not the same instant.
wall = datetime.fromisoformat("2025-10-26T02:30")
early = wall.replace(tzinfo=zone, fold=0)
late = wall.replace(tzinfo=zone, fold=1)
local_keys = {early: "early", late: "late"}  # deliberately wrong instant key
assert early == late and len(local_keys) == 1
assert local_keys[early] == "late"
print("same-zone local equality: True; local key count: 1; first value overwritten")

early_utc = early.astimezone(timezone.utc)
late_utc = late.astimezone(timezone.utc)
instant_keys = {early_utc: "early", late_utc: "late"}
assert list(instant_keys) == [early_utc, late_utc]
assert [key.isoformat() for key in instant_keys] == possible_instants(wall)
assert list(instant_keys.values()) == ["early", "late"]
assert [key.astimezone(zone).fold for key in instant_keys] == [0, 1]
print("UTC key count: 2; folds recovered: 0, 1")

# Local civil arithmetic and elapsed-time arithmetic are different policies.
overlap_wall = (late - early).total_seconds()
overlap_elapsed = (late_utc - early_utc).total_seconds()
assert (overlap_wall, overlap_elapsed) == (0, 3600)
print("autumn local seconds: 0; elapsed seconds: 3600")

spring_before = datetime.fromisoformat("2025-03-30T01:30").replace(tzinfo=zone)
spring_after = datetime.fromisoformat("2025-03-30T03:30").replace(tzinfo=zone)
spring_wall = (spring_after - spring_before).total_seconds()
spring_elapsed = (spring_after.astimezone(timezone.utc)
                  - spring_before.astimezone(timezone.utc)).total_seconds()
assert (spring_wall, spring_elapsed) == (7200, 3600)
print("spring local seconds: 7200; elapsed seconds: 3600")

print("Historical fixture only; scheduling, HTTP and storage NOT RUN")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف عدد اللحظات المرشحة وقيمة كل لحظة</summary>
        <ul class="list-disc ps-5 mt-2 space-y-2 text-sm leading-7">
          <li><bdi dir="ltr">winter → 09:00 UTC</bdi>، وقبل تبديل الربيع <bdi dir="ltr">01:30 → 00:30 UTC</bdi>، وبعده <bdi dir="ltr">03:30 → 01:30 UTC</bdi>: مرشح واحد لكل حالة.</li>
          <li><bdi dir="ltr">spring gap → []</bdi>: لا توجد لحظة صحيحة توافق المدخل؛ لا نُنشئ مسودة موعد.</li>
          <li><bdi dir="ltr">autumn overlap → 00:30 UTC / 01:30 UTC</bdi>: لحظتان في نفس التاريخ، والاختيار معلّق حتى يحدد المستخدم المقصود.</li>
          <li><bdi dir="ltr">autumn after → 02:30 UTC</bdi>: بعد التبديل، الساعة المحلية 03:30 تقابل لحظة واحدة.</li>
          <li>في Python عندما يحمل الكائنان نفس كائن المنطقة الزمنية، قد يتساويان بالمقارنة المحلية رغم اختلاف fold والإزاحة: في عينة الخريف، المفتاح المحلي في القاموس يترك عنصرًا واحدًا ويستبدل القيمة الأولى. بعد التحويل إلى UTC نجد مفتاحين بقيمتيهما، وعند العودة إلى المنطقة نستعيد fold=0 وfold=1. هذا مفتاح لتمييز اللحظات، وليس معرّفًا فريدًا لكل موعد: قد يكون لموعدين مستقلين نفس اللحظة.</li>
          <li>طرح الكائنين المحليين في حالة الخريف يعطي صفر ثانية، بينما الفرق بين اللحظتين في UTC يساوي 3600 ثانية. وبين 01:30 و03:30 يوم الربيع يعطي الطرح المحلي 7200 ثانية بينما الزمن المنقضي 3600. إذا كان العقد يقصد زمنًا منقضيًا فاحسب الفرق بين اللحظات، وإذا كان يقصد حسابًا تقويميًا فحدّد قاعدته واختبرها؛ المعنيان ليسا بديلين متكافئين.</li>
        </ul>
      </details>
      <p class="mt-2 leading-7"><strong>جرّب تغييرًا مقصودًا:</strong> تجاهل شرط <bdi dir="ltr"><code>back == wall</code></bdi>؛ تفشل عينة الوقت غير الموجود. افحص <bdi dir="ltr"><code>fold=0</code></bdi> وحده؛ تفقد أحد مرشحي الخريف. لو خزّنت المرشحين بقائمة بدل مجموعة دون إزالة التكرار، تصبح الساعة العادية وكأنها ملتبسة. واستبدال مفاتيح UTC بالمحلية يُفقد إحدى لحظتي الخريف، وطرح الساعة المحلية بدل اللحظتين يغيّر المدة.</p>
      <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> وثّق معنى حقل الموعد، المنطقة المقصودة، معالجة الوقت غير الموجود والساعة المتكررة وكيف تؤكَّد الإزاحة واللحظة قبل أي حفظ. ميّز هوية الموعد عن اللحظة نفسها، ودوّن هل المدة تقويمية أم زمن منقضٍ. سجّل تاريخ العينة، مصدر/نسخة بيانات المنطقة إن عُرفت، المرشحين الفعليين وأي اختلاف. هذه عينات تاريخية محددة على Python فقط؛ لم نفحص قواعد سنة مستقبلية أو محلل إدخال كاملًا أو HTTP أو تخزينًا أو واجهة اختيار.</p>
      <a href="#api-calendar-date-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لتمييز اليوم التقويمي عن اللحظة</a>
      <!-- reader-example-return:api-local-wall-time-proof -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-file-byte-contract-proof">
      <h4 id="api-file-byte-contract-proof" class="text-lg font-black">مختبر: اسم ملف JSON مش دليل على محتواه</h4>
      <p class="mt-2 leading-7">افترض عقدًا تدريبيًا لمعاينة ملاحظة من ملف صغير (ليس متطلبًا في BorrowHub): اسم ينتهي بـ <code dir="ltr">.json</code> ونوع معلن <code dir="ltr">application/json</code> وحد 64 بايت فقط لتسهيل التجربة. المحتوى UTF-8 وكائن JSON بمفتاح note ونص غير فارغ. الاسم والنوع المعلن شروط أولية يرسلها العميل؛ حتى لو تطابقا تمامًا، لسه لازم نفحص البايتات الفعلية قبل إنشاء المعاينة.</p>
      <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>نفس الاسم والنوع</strong><p>ملف حقيقي يحوي {"note":"ok"} وآخر يحوي plain text. لا يمكن التفريق بمجرد الامتداد أو Content-Type.</p></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><strong>حد الحجم بالبايت</strong><p>الحروف العربية قد تحتاج أكثر من بايت بترميز UTF-8. نفحص حجم المصدر قبل التحليل، لا عدد محارف النص ولا حجمًا صرّح به العميل.</p></div>
      </div>
      <p class="mt-3 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>file_contract_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python file_contract_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). كل عينة في الذاكرة بواسطة BytesIO، ولا تُستخدم قيمة الاسم كمسار. في الجزء الثاني مصدر اصطناعي قد يرجع أقل من العدد المطلوب في القراءة الواحدة، رغم بقاء بيانات. توقّع ماذا يحدث لو قرأنا أول قطعة فقط وكان فيها JSON كاملًا يتبعه بايت زائد. قِس عدد البايتات المقروءة وعدد القراءات، ثم قارنه بالنتيجة بدون أي رفع حقيقي.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python · file_contract_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد الملف">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from io import BytesIO
import json

MAX_BYTES = 64  # Tiny limit chosen for this exercise.

def unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate key")
        result[key] = value
    return result

def read_once(stream):
    return stream.read(MAX_BYTES + 1)

def read_bounded(stream):
    # Blocking byte source contract: b"" means EOF, not a partial result.
    raw = bytearray()
    while len(raw) &lt; MAX_BYTES + 1:
        chunk = stream.read(MAX_BYTES + 1 - len(raw))
        if not chunk:
            break
        raw.extend(chunk)
    return bytes(raw)

def preview_file(name, declared_type, stream, collect=read_bounded):
    # Metadata is supplied by the client, not proof of content.
    if not name.endswith(".json") or declared_type != "application/json":
        return "METADATA", None
    raw = collect(stream)
    if len(raw) &gt; MAX_BYTES:
        return "SIZE", None
    try:
        text = raw.decode("utf-8", errors="strict")
    except UnicodeError:
        return "ENCODING", None
    try:
        record = json.loads(text, object_pairs_hook=unique_object)
    except ValueError:
        return "JSON", None
    if type(record) is not dict or set(record) != {"note"}:
        return "SHAPE", None
    note = record["note"]
    if type(note) is not str or not note.strip():
        return "SHAPE", None
    try:
        note.encode("utf-8", errors="strict")
    except UnicodeError:
        return "SHAPE", None
    return "PREVIEW", {"note": note}

# Same name and declared type, differing actual bytes.
good = b'{"note":"ok"}'
note = "م" * 26 + "a"
edge = json.dumps({"note": note}, ensure_ascii=False,
                  separators=(",", ":")).encode("utf-8")
assert len(edge) == MAX_BYTES
assert len(edge.decode("utf-8")) &lt; MAX_BYTES
cases = [
    ("valid", "note.json", "application/json", good, "PREVIEW", {"note":"ok"}),
    ("wrong suffix", "note.txt", "application/json", good, "METADATA", None),
    ("wrong type", "note.json", "text/plain", good, "METADATA", None),
    ("not JSON", "note.json", "application/json", b"plain text", "JSON", None),
    ("bad UTF8", "note.json", "application/json", bytes([255]), "ENCODING", None),
    ("wrong shape", "note.json", "application/json", b'{"note":3}', "SHAPE", None),
    ("duplicate", "note.json", "application/json",
     b'{"note":"a","note":"b"}', "JSON", None),
    ("exact limit", "note.json", "application/json", edge, "PREVIEW", {"note":note}),
    ("over limit", "note.json", "application/json", edge + b" ", "SIZE", None),
    ("large", "note.json", "application/json", b" " * 1000, "SIZE", None),
]
for label, name, declared, data, expected, expected_preview in cases:
    stream = BytesIO(data)
    result = preview_file(name, declared, stream)
    assert result == (expected, expected_preview), label
    expected_read = 0 if expected == "METADATA" else min(len(data), MAX_BYTES + 1)
    assert stream.tell() == expected_read, label
    print(f"{label}: {len(data)} bytes, read {stream.tell()} -&gt; {result[0]}")

# A memory-only producer that deliberately returns short nonempty reads.
class ShortReads(BytesIO):
    def __init__(self, data, chunk_size):
        super().__init__(data)
        self.chunk_size = chunk_size
        self.requests = []

    def read(self, size=-1):
        self.requests.append(size)
        return super().read(min(size, self.chunk_size) if size &gt;= 0 else size)

def inspect(stream, collect=read_bounded, name="note.json"):
    return preview_file(name, "application/json", stream, collect)

short = ShortReads(good, 4)
assert inspect(short, read_once) == ("JSON", None)
assert short.tell() == 4 and short.requests == [65]
print("single short valid: read 4 -&gt; JSON (false rejection)")

trailing = good + b"x"
prefix = ShortReads(trailing, len(good))
assert inspect(prefix, read_once) == ("PREVIEW", {"note": "ok"})
assert prefix.tell() == 13 and prefix.requests == [65]
print("single valid prefix: read 13 -&gt; PREVIEW (false acceptance)")

fragment_cases = [
    ("fragmented valid", good, 4, "note.json", ("PREVIEW", {"note":"ok"}),
     13, [65, 61, 57, 53, 52]),
    ("trailing byte", trailing, 13, "note.json", ("JSON", None),
     14, [65, 52, 51]),
    ("fragmented limit", edge, 7, "note.json", ("PREVIEW", {"note":note}),
     64, [65, 58, 51, 44, 37, 30, 23, 16, 9, 2, 1]),
    ("fragmented over", edge + b" ", 7, "note.json", ("SIZE", None),
     65, [65, 58, 51, 44, 37, 30, 23, 16, 9, 2]),
    ("fragmented large", b" " * 1000, 11, "note.json", ("SIZE", None),
     65, [65, 54, 43, 32, 21, 10]),
    ("fragmented empty", b"", 3, "note.json", ("JSON", None),
     0, [65]),
    ("fragmented metadata", good, 4, "note.txt", ("METADATA", None),
     0, []),
]
for label, data, chunk_size, name, expected, read, requests in fragment_cases:
    stream = ShortReads(data, chunk_size)
    result = inspect(stream, name=name)
    assert result == expected, label
    assert stream.tell() == read and stream.requests == requests, label
    print(f"{label}: {len(data)} bytes, read {stream.tell()}, "
          f"calls {len(stream.requests)} -&gt; {result[0]}")</code></pre>
      </div>
      <details class="mt-3 -mx-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:mx-0 sm:p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة</summary>
        <pre dir="ltr" class="overflow-x-auto whitespace-pre-wrap break-words text-left text-sm leading-6" aria-label="مخرجات عقد الملف المتوقعة">valid: 13 bytes, read 13 -&gt; PREVIEW
wrong suffix: 13 bytes, read 0 -&gt; METADATA
wrong type: 13 bytes, read 0 -&gt; METADATA
not JSON: 10 bytes, read 10 -&gt; JSON
bad UTF8: 1 bytes, read 1 -&gt; ENCODING
wrong shape: 10 bytes, read 10 -&gt; SHAPE
duplicate: 23 bytes, read 23 -&gt; JSON
exact limit: 64 bytes, read 64 -&gt; PREVIEW
over limit: 65 bytes, read 65 -&gt; SIZE
large: 1000 bytes, read 65 -&gt; SIZE
single short valid: read 4 -&gt; JSON (false rejection)
single valid prefix: read 13 -&gt; PREVIEW (false acceptance)
fragmented valid: 13 bytes, read 13, calls 5 -&gt; PREVIEW
trailing byte: 14 bytes, read 14, calls 3 -&gt; JSON
fragmented limit: 64 bytes, read 64, calls 11 -&gt; PREVIEW
fragmented over: 65 bytes, read 65, calls 10 -&gt; SIZE
fragmented large: 1000 bytes, read 65, calls 6 -&gt; SIZE
fragmented empty: 0 bytes, read 0, calls 1 -&gt; JSON
fragmented metadata: 13 bytes, read 0, calls 0 -&gt; METADATA</pre>
        <p class="mt-2 leading-7">64 بايت مقبولة و65 مرفوضة، حتى مع مسافة صحيحة بعد JSON. العينة ذات 1000 بايت لم تحتج قراءة كل شيء: قرأنا 65 فقط. التطابق في الاسم والنوع لم يمنع رفض النص غير JSON أو الترميز الخاطئ أو الحقل العددي أو التكرار. الرفض لا ينتج معاينة، والقبول معاينة فقط، مش حفظًا.</p><p class="mt-2 leading-7"><strong>القراءة الجزئية:</strong> قراءة واحدة لأربعة بايتات من الملف الصحيح ترفضه خطأ، وقراءة 13 بايت من مصدر يحوي JSON صالحًا وبعده حرف زائد تقبله خطأ. مع الجمع المحدود نقرأ حتى نهاية المصدر أو 65 بايت، ونرفض الحرف الزائد. حتى لو انقسم حرف UTF-8 بين قطعتين، نفك الترميز بعد جمع البايتات. في عينة 1000 بايت بقي الحد 65؛ نوقف القراءة عند الحد زائد واحد بلا بقية الملف. العدد والمخرجات في المختبر تشمل حتى طلب القراءة الذي يرجع فارغًا عند النهاية.</p>
      </details>
      <p class="mt-3 text-sm leading-7">في عقد مشروعك حدّد أنواع الملفات والحدود والترميز والشكل وسياسة الأخطاء. هذا اختبار منطق محلي لـ BytesIO ومصدر قصير اصطناعي، وليس مدقق أمن ملفات شاملًا؛ استقبال تدفق حقيقي قد يعيد قراءات جزئية. نفترض هنا قراءة حاجبة تعيد بايتات، والبايتات الفارغة تعني نهاية المصدر. لا تعمّم الحلقة على تدفق غير حاجب أو قراءة قد تتوقف للانتظار أو تفشل؛ تحتاج حدًا قبل التحميل الكامل إلى الذاكرة وفي خادم HTTP والوسيط، وحدودًا للوقت ومعالجة أخطاء القراءة. لا تعتمد على MIME أو اسم الملف كإثبات، ولا تستخدم الاسم كمسار تخزين. افحص الصلاحيات والتخزين وفحوص المحتوى المناسبة بشكل مستقل في بيئة اختبار معزولة. لم نفحص HTTP أو multipart أو الصلاحيات أو برنامج مكافحة البرمجيات الضارة أو تخزينًا فعليًا. <a href="#api-request-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع عقد JSON الخام وتكرار المفاتيح</a>.</p>
      <p class="mt-2 leading-7">بعد اختبار المحتوى وحدوده، افحص طبقة النقل منفصلة: هل يستطيع الخادم استخراج الملف والحقول من الطلب أصلًا؟ <a href="#api-multipart-proof" class="inline-flex min-h-[44px] items-center font-bold underline">تابع مختبر فاصل FormData وتعدد الحقول</a>.</p>
      <!-- reader-example-return:api-file-byte-contract-proof -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-multipart-proof">
      <h4 id="api-multipart-proof" class="text-lg font-black">مختبر HTTP: الملف وصل، ليش تعذّر تحليل FormData؟</h4>
      <p class="mt-2 leading-7">في معاينة تدريبية مستقلة نرسل حقل equipment واحدًا بقيمة EQ-1 وملف attachment واحدًا غير فارغ. مع FormData يضع Fetch الفاصل (boundary) ضمن ترويسة Content-Type تلقائيًا لكي يعرف المحلّل أين يبدأ وينتهي كل جزء. ماذا يحدث إذا كتبنا <bdi dir="ltr"><code>Content-Type: multipart/form-data</code></bdi> يدويًا دون هذا الفاصل، أو وضعنا فاصلًا لا يطابق الجسم؟ وهل قراءة أول قيمة للحقل تثبت أنه أُرسل مرة واحدة؟</p>
      <p class="mt-2 leading-7">انسخ <bdi dir="ltr"><code>multipart_contract_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node multipart_contract_lab.mjs</code></bdi> مع Node.js 24 دون حزم إضافية. خادم مؤقت على 127.0.0.1 ومنفذ تختاره البيئة، وسبعة طلبات من Fetch الحقيقي في Node؛ المحلل Request.formData يقرأ البايتات المستقبلة والترويسة الفعلية. لا ملف على القرص أو قاعدة بيانات أو شبكة خارجية. نستخدم ثلاث بايتات اصطناعية فقط، وليس ملف مستخدم.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">JavaScript · multipart_contract_lab.mjs · HTTP loopback</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد FormData">نسخ الكود</button></div>
        <pre class="code-content"><code>import assert from "node:assert/strict";
import { createServer } from "node:http";

const received = [];
let previews = 0;
const server = createServer(async (req, res) =&gt; {
  const respond = (status, body) =&gt; {
    res.writeHead(status, {"Content-Type":"application/json"});
    res.end(JSON.stringify(body));
  };
  // Only the fixed local fixture sends tiny bodies; not an upload limit.
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks);
  const type = req.headers["content-type"] ?? "";
  received.push({type, bytes:raw.length});
  let form;
  try {
    form = await new Request("http://training.invalid/preview", {
      method:"POST", body:raw, headers:{"Content-Type":type}
    }).formData();
  } catch {
    return respond(400, {error:"BAD_MULTIPART"});
  }
  const codes = form.getAll("equipment");
  const attachments = form.getAll("attachment");
  if (codes.length !== 1 || codes[0] !== "EQ-1" ||
      attachments.length !== 1 || !(attachments[0] instanceof File) ||
      [...form.keys()].some(key =&gt; !["equipment","attachment"].includes(key))) {
    return respond(422, {error:"FIELD_SHAPE"});
  }
  const file = attachments[0];
  const bytes = [...new Uint8Array(await file.arrayBuffer())];
  if (bytes.length === 0) return respond(422, {error:"EMPTY_FILE"});
  previews++;
  respond(200, {equipment:codes[0], filename:file.name, bytes});
});
try {
  await new Promise((resolve,reject) =&gt; {
    server.once("error",reject);
    server.listen(0,"127.0.0.1",resolve);
  });
  const url = "http://127.0.0.1:" + server.address().port + "/preview";
  const fixtureFile = () =&gt; new File([Uint8Array.of(0,255,65)],"demo.bin",
    {type:"application/octet-stream"});
  const form = () =&gt; {
    const data = new FormData();
    data.append("equipment","EQ-1");
    data.append("attachment",fixtureFile());
    return data;
  };
  async function send(data, contentType) {
    const response = await fetch(url, {
      method:"POST", body:data,
      headers:contentType ? {"Content-Type":contentType} : {},
      signal:AbortSignal.timeout(5000), redirect:"error"
    });
    return {status:response.status, body:await response.json()};
  }
  const ok = {status:200,body:{equipment:"EQ-1",filename:"demo.bin",bytes:[0,255,65]}};
  const bad = error =&gt; ({status:error==="BAD_MULTIPART" ? 400 : 422,body:{error}});
  assert.deepEqual(await send(form()),ok);
  assert.match(received[0].type,/^multipart\\/form-data; boundary=.+$/);
  assert.ok(received[0].bytes &gt; 3);
  console.log("automatic boundary: 200; exact file bytes 0,255,65");
  assert.deepEqual(await send(form(),"multipart/form-data"),bad("BAD_MULTIPART"));
  assert.deepEqual(await send(form(),"multipart/form-data; boundary=training-wrong"),bad("BAD_MULTIPART"));
  assert.equal(received[1].type,"multipart/form-data");
  assert.equal(received[2].type,"multipart/form-data; boundary=training-wrong");
  assert.ok(received[1].bytes &gt; 3 &amp;&amp; received[2].bytes &gt; 3);
  console.log("missing or wrong declared boundary: 400; bodies received");

  const duplicate = form();
  duplicate.append("equipment","EQ-2");
  assert.equal(duplicate.get("equipment"),"EQ-1");
  assert.deepEqual(duplicate.getAll("equipment"),["EQ-1","EQ-2"]);
  assert.deepEqual(await send(duplicate),bad("FIELD_SHAPE"));
  const duplicateFile = form();
  duplicateFile.append("attachment",fixtureFile());
  assert.deepEqual(await send(duplicateFile),bad("FIELD_SHAPE"));
  console.log("repeated text or file field: 422; first text alone hides second");

  const absent = form();
  absent.delete("attachment");
  assert.deepEqual(await send(absent),bad("FIELD_SHAPE"));
  const empty = form();
  empty.set("attachment",new File([],"demo.bin"));
  assert.deepEqual(await send(empty),bad("EMPTY_FILE"));
  assert.equal(received.length,7);
  assert.equal(previews,1);
  console.log("absent file: 422 FIELD_SHAPE; empty file: 422 EMPTY_FILE");
  console.log("7 requests; 1 preview; no file or database writes");
} finally {
  server.closeAllConnections();
  await new Promise(resolve =&gt; server.close(resolve));
}</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة فحص النقل والحقول</summary>
        <ol class="list-decimal ps-5 space-y-2 mt-2 text-sm leading-7">
          <li>عند ترك الترويسة لـ Fetch، يرجع 200 ومعاينة الملف demo.bin بالبايتات 0,255,65 بالترتيب. نتحقق من وجود boundary ومن البايتات الفعلية؛ اسم الملف ونوعه ليسا إثبات سلامته.</li>
          <li>مع الفاصل الغائب أو الخاطئ، وصل جسم غير فارغ للخادم لكن المحلّل يرفضه: 400 BAD_MULTIPART في عقد التدريب. لا نعيد الإرسال تلقائيًا ولا نفترض أن كل مكتبة تستعمل نفس رمز الخطأ.</li>
          <li>عند تكرار equipment، يرجع get أول قيمة EQ-1 وحدها بينما getAll يكشف EQ-1 وEQ-2. وفي محاولة ثانية تكرر الملف نفسه. العقد هنا يرفض كليهما 422 FIELD_SHAPE بدل اختيار أول قيمة بصمت.</li>
          <li>غياب الملف يعيد 422 FIELD_SHAPE، ووجود ملف بحجم صفر يعيد 422 EMPTY_FILE. سبعة طلبات ومعاينة واحدة؛ لا حفظ للملفات أو السجلات. لو يسمح عقد مشروعك بتعدد الملفات أو الملف الفارغ، غيّر التحقق وفق قرار موثق.</li>
        </ol>
        <p class="mt-2 leading-7">المثال يجمع الأجسام الصغيرة بالكامل في الذاكرة؛ ليس تنفيذًا صالحًا لخدمة رفع إنتاجية ولا اختبار حدود الحجم أو حجز الموارد. لا تفتحه للشبكة ولا تنسخه كمسار رفع عام.</p>
      </details>
      <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> في نسخة التدريب بدّل شرط عدد القيم ليختار أول قيمة فقط، أو اقبل الملف الفارغ، أو اجعل الدالة تتجاهل ترويسة Content-Type اليدوية. يجب أن تكشف التأكيدات اختلاف الردود.</p>
      <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> وثّق نوع الطلب وأسماء الحقول وتعددها والملفات المفقودة أو الفارغة، وافحص الحدود قبل التحميل الكامل، وتحقق من الصلاحية والمحتوى والتخزين الآمن على خادم اختبار حقيقي. لم نفحص متصفحًا فعليًا أو CORS أو ملفات مستخدم أو حدود الرفع أو حفظًا. <a href="#api-file-byte-contract-proof" class="inline-flex min-h-[44px] items-center font-bold underline">قارن مع فحص بايتات الملف قبل المعاينة</a>.</p>
      <p class="mt-2 leading-7"><strong>اربط الدليلين:</strong> في درس UX تكرار category جزء من العقد وتُجمع القيم بـ getAll. هنا equipment وattachment مفردان؛ نرفض التكرار قبل المعاينة. لا تختبر عدد الحقول فقط: سجّل أسماءها وقيمها في المتصفح، ثم حالة HTTP ومخرجات التحليل في عقد نقل منفصل. العيّنتان مستقلتان، ولم تُدمجا في رحلة رفع فعلية. <a href="/learn/ux-blueprint#ux-form-multivalue-proof" class="inline-flex min-h-[44px] items-center font-bold underline">قارن مع النموذج متعدد الخيارات في UX</a>.</p>
      <!-- reader-example-return:api-multipart-proof -->
    </section>

    <section class="callout note" aria-labelledby="api-no-content-example">
      <h4 id="api-no-content-example">مثال: ردّ 204 نجح، بس ما في JSON</h4>
      <p>نفترض مسارًا تدريبيًا لحفظ تفضيل عرض القائمة. العقد يحدد <code dir="ltr">204 No Content</code> إذا تأكد الحفظ دون ردّ ببيانات، أو <code dir="ltr">200</code> مع <code dir="ltr">{ "success": true }</code> في الحالة التي تُرجع تأكيدًا. المثال لا يغيّر مسارات BorrowHub أو عقودها.</p>
      <ul class="list-disc space-y-2 ps-5">
        <li><strong>204:</strong> العملية نجحت ولا يوجد جسم للاستجابة. لا تستدعِ <code dir="ltr">response.json()</code> هنا؛ فشل تحليل نص فارغ لا يعني أن الحفظ فشل.</li>
        <li><strong>200 مع JSON حسب العقد:</strong> اقرأ التأكيد وتحقّق من شكله. ليس هو نفسه ردّ قائمة بيانات فارغة <code dir="ltr">[]</code>.</li>
        <li><strong>503 مثلًا:</strong> هذا رد فشل HTTP. لا تعرض نجاحًا، ولا تفترض أن الخادم أرجع JSON؛ اعرض رسالة مناسبة للعقد.</li>
      </ul>
      <div class="code-container" dir="ltr">
        <div class="code-header">
          <span class="code-lang">JS — تفسير ردود هذا المسار التدريبي فقط</span>
          <button class="copy-btn" type="button" aria-label="نسخ مثال استجابة API دون محتوى">نسخ</button>
        </div>
        <pre class="code-content"><code>async function readPreferenceSave(response) {
  if (!response.ok) {
    return { kind: 'http-error', status: response.status };
  }
  if (response.status === 204) return { kind: 'saved-no-body' };
  if (response.status !== 200) return { kind: 'contract-error' };

  try {
    const body = await response.json();
    if (body?.success === true) return { kind: 'saved-with-confirmation' };
  } catch {
    // A 200 on this route promises JSON. Missing or malformed data is a mismatch.
  }
  return { kind: 'contract-error' };
}</code></pre>
      </div>
      <p><strong>دليل التطبيق:</strong> جرّب <code dir="ltr">204</code> بدون جسم، و<code dir="ltr">200</code> بتأكيد صحيح ثم بجسم غير صالح، ورد فشل بدون JSON. وثّق رمز الحالة والجسم المتوقع في <code dir="ltr">docs/API_CONTRACTS.md</code>. هذه تجربة تفسير الرد، لا اختبار حفظ حقيقي.</p>
      <a href="https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5" target="_blank" rel="noopener noreferrer">مرجع HTTP لمعنى 204 No Content</a>
    </section>

    <section class="callout note" aria-labelledby="api-pagination-insert-example">
      <h4 id="api-pagination-insert-example">مثال: ليش شفت نفس المعدّة في صفحتين؟</h4>
      <p>قائمة تدريبية من BorrowHub تعرض عنصرين في كل صفحة، مرتّبة حسب رقم فريد تنازليًا. هذا مثال مبسّط لا يغيّر عقد <code dir="ltr">page</code> في الغلاف أعلاه.</p>
      <ol class="list-decimal space-y-2 ps-5">
        <li><strong>أول طلب:</strong> القائمة تبدأ بـ <code dir="ltr">105, 104, 103, 102, 101</code>، فتظهر <code dir="ltr">105, 104</code>.</li>
        <li><strong>قبل الصفحة الثانية:</strong> انضافت المعدّة <code dir="ltr">106</code> إلى أول القائمة. إذا تخطّيت أول صفّين بـ <code dir="ltr">OFFSET 2</code>، ترجع <code dir="ltr">104, 103</code> ويظهر <code dir="ltr">104</code> مرة ثانية.</li>
        <li><strong>بديل إذا احتاجه العقد:</strong> استأنف من آخر عنصر شفته بدل عدّ الصفوف من جديد. هنا <code dir="ltr">104</code> هو الحدّ؛ أول عنصرين بعده في نفس الترتيب هما <code dir="ltr">103, 102</code>.</li>
      </ol>
      <div class="code-container" dir="ltr">
        <div class="code-header">
          <span class="code-lang">SQL — طريقتان بعد إضافة 106، على بيانات المثال</span>
          <button class="copy-btn" type="button" aria-label="نسخ استعلامي ترقيم الصفحات">نسخ</button>
        </div>
        <pre class="code-content"><code>SELECT id FROM equipment ORDER BY id DESC LIMIT 2 OFFSET 2;
SELECT id FROM equipment WHERE id &lt; 104 ORDER BY id DESC LIMIT 2;</code></pre>
      </div>
      <p><strong>شو توثّق؟</strong> حدّد ترتيبًا ثابتًا يكسر التعادل، وطريقة الصفحة في العقد. إذا اخترت المؤشر، لا تعِد استخدامه مع فلاتر أو ترتيب مختلف. المؤشر لا يجمّد البيانات: الحذف أو تغيّر قيمة الترتيب ممكن يغيّر النتيجة. سجّل في <code dir="ltr">docs/API_CONTRACTS.md</code> ما الذي تضمنه الصفحة التالية، واختبر طلبين وبينهما إضافة سجل.</p>
      <a href="https://www.postgresql.org/docs/current/queries-limit.html" target="_blank" rel="noopener noreferrer">مرجع PostgreSQL للترتيب مع LIMIT وOFFSET</a>
    </section>

    <section class="callout note" aria-labelledby="api-pagination-tie-local-lab">
      <h4 id="api-pagination-tie-local-lab" class="text-lg font-black">مختبر الصفحات: لو عنصران إلهم نفس قيمة الترتيب</h4>
      <p class="mt-2 leading-7">خلّينا نجرّب مشكلة الصفحتين باستعلامات فعلية على صفوف تدريبية داخل SQLite بالذاكرة. بدل الترتيب بالرقم وحده، نستخدم وقتًا تدريبيًا عدديًا <code dir="ltr">created_tick</code> من الأكبر للأصغر، ثم المعرّف عند التعادل. المعرّفان 104 و103 إلهم نفس الوقت 40. حجم الصفحة عنصران؛ لا يوجد API أو حسابات حقيقية في المختبر.</p>
      <p class="mt-2 leading-7"><strong>توقّع:</strong> الصفحة الأولى ترجع 105 و104. بعدها نضيف 106 بوقت 60 قبلهم. شو بتعمل الإزاحة؟ وإذا استأنفنا بشرط الوقت الأصغر من 40 بدون المعرّف، هل ضاعت 103؟</p>
      <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي جديد <bdi dir="ltr"><code>pagination_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python pagination_lab.py</code></bdi> (Python 3.11 أو 3.12، بدون <code dir="ltr">-O</code>). البيانات مش من مشروعك، والكود لا يتصل بقاعدة موجودة. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يثبت اختبار مشروعك.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python / SQLite · pagination_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المؤشر المركب للصفحات">نسخ</button></div>
        <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE equipment (id INTEGER PRIMARY KEY, created_tick INTEGER NOT NULL)")
    db.executemany("INSERT INTO equipment VALUES (?, ?)", [
        (105, 50), (104, 40), (103, 40), (102, 30), (101, 20)
    ])
    db.commit()

    order = " ORDER BY created_tick DESC, id DESC LIMIT 2"

    def page(offset=0):
        return db.execute(
            "SELECT id, created_tick FROM equipment" + order + " OFFSET ?",
            (offset,)
        ).fetchall()

    def after(last):
        item_id, tick = last
        return db.execute(
            "SELECT id, created_tick FROM equipment "
            "WHERE created_tick &lt; ? OR (created_tick = ? AND id &lt; ?)"
            + order, (tick, tick, item_id)
        ).fetchall()

    def ids(rows):
        return [row[0] for row in rows]

    first = page()
    last = first[-1]
    db.execute("INSERT INTO equipment VALUES (?, ?)", (106, 60))
    db.commit()

    offset_second = page(2)
    tick_only = db.execute(
        "SELECT id, created_tick FROM equipment WHERE created_tick &lt; ?"
        + order, (last[1],)
    ).fetchall()
    composite_second = after(last)
    composite_third = after(composite_second[-1])
    refreshed = page()

    assert ids(first) == [105, 104]
    assert ids(offset_second) == [104, 103]
    assert ids(tick_only) == [102, 101]
    assert ids(composite_second) == [103, 102]
    assert ids(composite_third) == [101]
    assert ids(first + composite_second + composite_third) == [105, 104, 103, 102, 101]
    assert ids(refreshed) == [106, 105]

    for label, rows in [
        ("First", first), ("Offset second", offset_second),
        ("Tick only", tick_only), ("Composite second", composite_second),
        ("Composite third", composite_third), ("Refreshed", refreshed)
    ]:
        print(label, ids(rows))</code></pre>
      </div>
      <div class="grid gap-2 sm:grid-cols-3 mt-3 text-sm leading-7">
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">OFFSET 2</strong><bdi dir="ltr"><code>104, 103</code></bdi> تكررت 104 بعد الإدخال.</div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">الوقت وحده</strong><bdi dir="ltr"><code>102, 101</code></bdi> تخطّى 103 رغم أنها لم تُعرض.</div>
        <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">الوقت والمعرّف</strong><bdi dir="ltr"><code>103, 102</code></bdi> ثم <bdi dir="ltr"><code>101</code></bdi>؛ يحافظ على جميع العناصر الخمسة الأصلية في هذه الحالة وحدها.</div>
      </div>
      <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> احتفظ بالمعرّفات المعروضة فعلًا بكل صفحة، مش العدد وحده. النتائج أعلاه متوقعة؛ لو ما شغّلت الكود اكتب «لم يُنفّذ». الـ106 الجديدة قبل المؤشر لا تظهر في الصفحات اللاحقة لهذه الجولة؛ إعادة القراءة من البداية تعرضها. لا تدّعي عرض لقطة ثابتة من كل البيانات: التعديلات والحذف وتغيّر الفلاتر والترتيب قد تغيّر النتائج.</p>
      <p class="mt-2 leading-7">في عقدك الحقيقي، اكتب حقلي الترتيب واتجاههما، وشروط صلاحية المؤشر لنفس الفلتر، ومتى تعيد القراءة من البداية. المؤشر المركب هون زوج قيم داخل Python، مش تصميم رمز آمن لواجهة HTTP. لم نختبر API أو صلاحيات المستخدم أو فهرسًا أو أداء PostgreSQL أو التزامن الحقيقي.</p>
      <a href="#api-pagination-insert-example" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لمثال الإزاحة بعد إضافة عنصر</a>
      <!-- reader-example-return:api-pagination-tie-local-lab -->
    </section>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="api-pagination-mutable-proof">
      <h4 id="api-pagination-mutable-proof" class="text-lg font-black">مختبر الصفحات: المؤشر المركّب صحيح، لكن ترتيب السجلات تغيّر</h4>
      <p class="mt-2 leading-7">في المثال السابق أدخلنا سجلًا جديدًا مع ترتيب ثابت للسجلات القديمة. هالمرة قائمة معدات اصطناعية مرتبة تنازليًا حسب أولوية قابلة للتعديل <bdi dir="ltr"><code>priority_score</code></bdi> ثم المعرّف لكسر التعادل. بعد الصفحة الأولى، خفّضنا أولوية سجل كان ظاهرًا (104) فنزل مكانه بعد حدّ المؤشر، ورفعنا أولوية سجل لم يظهر بعد (102) فانتقل قبله. أرقام الأولوية من عقد تدريبي مصطنع، مش سياسة معتمدة في BorrowHub.</p>
      <p class="mt-2 leading-7"><strong>توقّع:</strong> إذا استأنف العميل من نفس الزوج (قيمة الفرز، معرّف)، هل يضمن عدم تكرار 104 أو ظهور 102؟ وهل استخدام وقت إنشاء ثابت بدل الأولوية يحافظ على نسخة قيم السجلات القديمة؟</p>
      <p class="mt-2 leading-7">انسخ المقطع إلى <bdi dir="ltr"><code>mutable_cursor_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python mutable_cursor_lab.py</code></bdi> (Python 3.11+ دون <bdi dir="ltr">-O</bdi>). استعلامات SQLite فعلية على أربعة صفوف في الذاكرة، ومعاملات متسلسلة محددة. نقارن طريقتين مختلفتين للفرز بنفس حجم الصفحة، ونغيّر العينة بين القراءات بدون إضافة أو حذف. ثم قاعدة ثانية مستقلة بستة صفوف: نفس ترتيب الإنشاء الثابت، لكن عضوية فلتر المتاح تتغيّر. اختيار عمود ترتيب في الكود مقيد باسمين ثابتين، ليس مدخل SQL من المستخدم.</p>
      <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Python / SQLite · mutable_cursor_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تغيّر مفتاح المؤشر">نسخ الكود</button></div>
        <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import sqlite3
from contextlib import closing

with closing(sqlite3.connect(":memory:")) as db:
    db.execute("""CREATE TABLE equipment (
      id INTEGER PRIMARY KEY, created_tick INTEGER NOT NULL,
      priority_score INTEGER NOT NULL, label TEXT NOT NULL)""")
    db.executemany("INSERT INTO equipment VALUES (?, ?, ?, ?)", [
        (104, 40, 40, "Camera"),
        (103, 30, 30, "Tripod"),
        (102, 30, 30, "Mic"),
        (101, 10, 10, "Sensor"),
    ])
    db.commit()

    def page(column, cursor=None):
        # Only these two fixed identifiers, never input from a user.
        if column not in ("created_tick", "priority_score"):
            raise ValueError("unsupported ordering")
        sql = "SELECT id, " + column + ", label FROM equipment"
        parameters = ()
        if cursor is not None:
            item_id, tick, _ = cursor
            sql += f" WHERE {column} &lt; ? OR ({column} = ? AND id &lt; ?)"
            parameters = (tick, tick, item_id)
        sql += f" ORDER BY {column} DESC, id DESC LIMIT 2"
        return db.execute(sql, parameters).fetchall()

    def ids(rows):
        return [row[0] for row in rows]

    live_first = page("priority_score")
    stable_first = page("created_tick")
    assert ids(live_first) == [104, 103]
    assert stable_first == live_first

    # Controlled changes between reads, not a concurrent load test.
    db.execute("UPDATE equipment SET priority_score=?, label=? WHERE id=?",
               (15, "Camera reviewed", 104))
    db.execute("UPDATE equipment SET priority_score=?, label=? WHERE id=?",
               (50, "Mic reviewed", 102))
    db.commit()

    live_second = page("priority_score", live_first[-1])
    assert ids(live_second) == [104, 101], "mutable order"
    assert page("priority_score", live_second[-1]) == []
    seen = ids(live_first + live_second)
    assert len(seen) == 4 and len(set(seen)) == 3
    assert set([104, 103, 102, 101]) - set(seen) == {102}
    print("Mutable pages:", ids(live_first), ids(live_second))
    print("4 positions, 3 distinct IDs; duplicate 104, missing 102")

    stable_second = page("created_tick", stable_first[-1])
    assert ids(stable_second) == [102, 101], "stable order"
    assert page("created_tick", stable_second[-1]) == []
    assert ids(stable_first + stable_second) == [104, 103, 102, 101]
    assert stable_second[0] == (102, 30, "Mic reviewed"), "new value"
    print("Stable pages:", ids(stable_first), ids(stable_second))
    print("All 4 original IDs; 102 label is new, not a snapshot")
    assert live_first[0][2] == "Camera"
    assert live_second[0][2] == "Camera reviewed"

    fresh = page("priority_score")
    assert ids(fresh) == [102, 103]
    print("Refresh mutable first:", ids(fresh))
# Independent fixture: stable ordering, changing membership in the same filter.
with closing(sqlite3.connect(":memory:")) as db:
    db.execute("CREATE TABLE equipment (id INTEGER PRIMARY KEY, created_tick INTEGER, available INTEGER)")
    db.executemany("INSERT INTO equipment VALUES (?, ?, ?)", [
        (105, 50, 0), (104, 40, 1), (103, 30, 1),
        (102, 30, 1), (101, 10, 1), (100, 5, 0),
    ])
    db.commit()

    def eligible_ids():
        return [r[0] for r in db.execute(
            "SELECT id FROM equipment WHERE available=1 ORDER BY created_tick DESC,id DESC")]

    def available_page(cursor=None):
        sql = "SELECT id,created_tick FROM equipment WHERE available=1"
        values = ()
        if cursor is not None:
            row_id, tick = cursor
            sql += " AND (created_tick &lt; ? OR (created_tick = ? AND id &lt; ?))"
            values = (tick, tick, row_id)
        return db.execute(sql + " ORDER BY created_tick DESC,id DESC LIMIT 2", values).fetchall()

    before = eligible_ids()
    first = available_page()
    assert before == [104, 103, 102, 101], "filter baseline"
    assert [r[0] for r in first] == [104, 103], "filter first"
    with db:
        db.execute("UPDATE equipment SET available=0 WHERE id IN (104,102)")
        db.execute("UPDATE equipment SET available=1 WHERE id IN (105,100)")
    after = eligible_ids()
    second = available_page(first[-1])
    assert after == [105, 103, 101, 100], "filter current reference"
    assert [r[0] for r in second] == [101, 100], "filter second"
    assert available_page(second[-1]) == [], "filter end"
    combined = [r[0] for r in first + second]
    assert len(combined) == len(set(combined)) == len(before) == len(after) == 4
    assert set(before) - set(combined) == {102} and set(combined) - set(before) == {100}, "filter original membership"
    assert set(after) - set(combined) == {105} and set(combined) - set(after) == {104}, "filter current membership"
    assert [r[0] for r in available_page()] == [105, 103], "filter refreshed"
    print("Filter before:", before, "after:", after)
    print("Stable filtered pages:", [r[0] for r in first], [r[0] for r in second])
    print("4 distinct; original missing 102, extra 100; current missing 105, extra 104")
    print("Refresh filtered first: [105, 103]")

print("Sequential SQLite only; concurrent/API tests NOT RUN")</code></pre>
      </div>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج حسب مفتاح ترتيب كل جولة</summary>
        <ul class="mt-2 list-disc ps-5 space-y-2 text-sm leading-7">
          <li><strong>الصفحة الأولى:</strong> <bdi dir="ltr">104, 103</bdi> في الطريقتين، والمؤشر عند (30، 103)، قيمة الفرز ثم المعرّف.</li>
          <li><strong>الأولوية المتغيرة:</strong> بعد التغيير الصفحة الثانية ترجع <bdi dir="ltr">104, 101</bdi> ثم تنتهي الجولة. أربع خانات معروضة لكن ثلاثة معرّفات مختلفة فقط؛ كررنا 104 وفقدنا 102 من هذه الجولة. بدء قراءة جديدة يعرض <bdi dir="ltr">102, 103</bdi> أولًا.</li>
          <li><strong>وقت الإنشاء الثابت:</strong> الصفحة الثانية ترجع <bdi dir="ltr">102, 101</bdi> دون تكرار في هذه العينة. لكن اسم 102 أصبح <bdi dir="ltr">Mic reviewed</bdi>؛ ما رجعت قيمة الاسم القديمة. هذا ليس إثباتًا للقطة بيانات ثابتة.</li>
          <li><strong>فلتر يتغيّر مع ترتيب ثابت:</strong> في القاعدة الثانية كانت القائمة المتاحة <bdi dir="ltr">104, 103, 102, 101</bdi> ثم صارت <bdi dir="ltr">105, 103, 101, 100</bdi>. بعد الصفحة الأولى، 104 و102 لم يعودا متاحين و105 و100 أصبحا متاحين. تكملة الجولة تعيد 101 و100، ولا ترى 105 لأنه قبل حد المؤشر. أربع نتائج فريدة تساوي العدد في الحالتين، لكن ليست عضوية القائمة القديمة (102 مفقود و100 زائد) ولا الحالية (105 مفقود و104 زائد). إعادة القراءة تبدأ بـ105 و103.</li>
        </ul>
      </details>
      <p class="mt-2 leading-7">في <bdi dir="ltr"><code>docs/API_CONTRACTS.md</code></bdi> وثّق هل القائمة حية أو تتطلب لقطة ثابتة، حقول الفرز وما إذا كانت تتغير، وسلوك استئناف الجولة أو إعادة القراءة من البداية. قد يختلف الاختيار حسب معنى القائمة للمستخدم، والمفتاح الثابت لا يحقق تلقائيًا ترتيب الأولوية أو ضمانًا عند الحذف أو الإضافة أو تغير الصلاحيات والفلاتر. إذا احتجت لقطة ثابتة عبر الطلبات صمّم عقدًا وآلية اتساق وافحصها، لا تفترض أن المؤشر يوفّرها. هذا اختبار محلي متسلسل دون API أو صلاحيات أو PostgreSQL أو أداء أو تزامن حقيقي؛ المثال قابل للنسخ وليس ملف تنزيل مستقلًا. <a href="#api-pagination-tie-local-lab" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لمختبر تعادل الوقت والإضافة</a>.</p>
      <!-- reader-example-return:api-pagination-mutable-proof -->
    </section>

    <!-- Deep API Contracts, camelCase & Prompt 3 Section -->
    <div class="p-5 my-6 rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-card)]">
      <div class="flex items-center gap-2 mb-2 text-[var(--accent)] font-bold text-base">
        <span>📜</span>
        <span>صياغة عقود الـ API ومطابقة واجهة Next.js وغلاف الاستجابة الموحد</span>
      </div>
      <p class="text-sm leading-7 text-[var(--text-main)] mb-3">
        عند ربط الواجهة والخادم، وثّق في <code dir="ltr">docs/API_CONTRACTS.md</code> اسم كل حقل وشكل الرد الذي تتفق عليه الجهتان:
      </p>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4 text-xs sm:text-sm text-[var(--text-muted)] leading-6">
        <div class="p-3 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
          <strong class="text-[var(--text-main)]">1. أزمة تسمية الحقول (camelCase مقابل snake_case):</strong>
          <br />
          قد يختلف اسم الحقل داخل الخادم عن اسمه في JSON. مثلاً، ممكن يبقى <code dir="ltr">available_quantity</code> داخل Python ويظهر <code dir="ltr">availableQuantity</code> في العقد. نفّذ التحويل عند حدود API بالطريقة التي يدعمها إطارك، وافحص الرد الفعلي بدل فرض مكتبة بعينها.
        </div>
        <div class="p-3 rounded-xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)]">
          <strong class="text-[var(--text-main)]">2. غلاف الاستجابة الموحد (Unified Envelope):</strong>
          <br />
          إذا اعتمدت غلاف JSON، سمِّ حقوله وأنواعه لكل مسار وحالة. إذا نص العقد على رد بلا جسم مثل <code dir="ltr">204</code>، لا تفرض عليه غلاف JSON.
        </div>
      </div>

      <!-- Copyable Prompt 3 Box -->
      <div class="code-container my-4" dir="ltr">
        <div class="code-header">
          <span class="code-lang">Prompt 3 · صياغة وتوليد عقود الـ API ومطابقة الفرونت إند</span>
          <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ البرومبت';},2000);})" aria-label="نسخ البرومبت">نسخ البرومبت</button>
        </div>
        <pre class="code-content"><code>أنت Backend API Designer لمشروع [اسم_مشروعك].
بناءً على وثيقة ERD.md ومتطلبات النظام:
${BACKEND_API_CONTRACT_STEPS}</code></pre>
      </div>
      <p class="text-xs text-[var(--text-muted)]">
        💡 <strong>نصيحة للطالب:</strong> احفظ عقد الواجهة والخادم في <code dir="ltr">docs/API_CONTRACTS.md</code> وراجعه مع أول طلب تجريبي حقيقي.
      </p>
    </div>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6" aria-labelledby="api-old-client-example">
      <h4 id="api-old-client-example" class="scroll-mt-28 font-bold text-[var(--text-main)]">ردّ 200، ليش اختفى العدد من الواجهة القديمة؟</h4>
      <p>مثال BorrowHub تدريبي: نعرض حقولًا من عنصر واحد فقط، مش الرد الكامل ولا تغييرًا لعقد المسار. صفحة الكتالوج المفتوحة قبل النشر تقرأ <code dir="ltr">availableQuantity</code>؛ النسخة الجديدة تريد قراءة <code dir="ltr">stockAvailable</code>. في الحالات الثلاث وصلت استجابة <code dir="ltr">200</code>.</p>
      <div class="my-4 grid min-w-0 gap-3 lg:grid-cols-3">
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><h5>الرد الأصلي</h5><code dir="ltr" class="block text-left [overflow-wrap:anywhere]">{"availableQuantity":3}</code></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><h5>استبدال الاسم فورًا</h5><code dir="ltr" class="block text-left [overflow-wrap:anywhere]">{"stockAvailable":3}</code></div>
        <div class="min-w-0 rounded-xl border border-[var(--border-color)] p-3"><h5>إضافة الاسم مع إبقاء القديم</h5><code dir="ltr" class="block text-left [overflow-wrap:anywhere]">{"availableQuantity":3,"stockAvailable":3}</code></div>
      </div>
      <p><strong>دورك:</strong> بأي ردّ النسخة القديمة ما بتلاقي العدد؟ وهل وجود الاسمين يكفي حتى تعتبر الإصدار جاهزًا؟</p>
      <details class="my-3 rounded-xl border border-[var(--border-color)] p-3">
        <summary class="min-h-[44px] cursor-pointer font-bold leading-7 focus-visible:outline-2 focus-visible:outline-offset-2">شوف النتيجة والفحص قبل النشر</summary>
        <p>الرد الثاني ما فيه <code dir="ltr">availableQuantity</code>، فالواجهة القديمة ما بتلاقي القيمة رغم نجاح طلب HTTP. في الرد الثالث النسخة القديمة التي تتجاهل الحقول الإضافية ما زالت تقرأ <code dir="ltr">3</code>، وكذلك الجديدة. إذا المدقّق القديم يرفض حقولًا غير معروفة، قد يفشل حتى الرد الثالث. شغّل النسختين قبل اعتماد الانتقال.</p>
        <p><strong>دليل مشروعك:</strong> افتح عميلًا قديمًا وآخر جديدًا على خادم الاختبار. سجّل في <code dir="ltr" class="[overflow-wrap:anywhere]">docs/API_CONTRACTS.md</code> النسختين، حالة HTTP، القيمة التي ظهرت في كل واجهة، ومتى يمكن إزالة الحقل القديم أو نقله لعقد جديد. إذا لم تجربهما، سجّل «لم يُنفّذ».</p>
      </details>
      <p><a href="https://google.aip.dev/180#removing-or-renaming-components">دليل Google للتوافق عند إزالة الحقول أو إعادة تسميتها</a></p>
    </section>
  </div>

  <!-- SVG Diagram: API Architecture & Request-Response Lifecycle -->
  <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (40): معمارية معالجة الطلبات في الخادم، التحقق من الصلاحيات RBAC، وتوحيد حزم الاستجابة والأخطاء</h4>
  <p id="backend-architecture-api-contracts-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll style="--diagram-native-width:840px" dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط معالجة طلب API بالحجم الكامل" aria-describedby="backend-architecture-api-contracts-diagram-scroll-help">
    <svg viewBox="0 0 840 280" width="840" height="280" style="background: #0f172a; border-radius: 12px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط معمارية وعقود API">
        <rect data-diagram-ground x="0" y="0" width="840" height="280" rx="12" fill="#0f172a"/>
        <!-- Client -->
        <rect x="20" y="50" width="160" height="180" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="100" y="85" fill="#38bdf8" font-size="14" font-weight="bold" text-anchor="middle">الفرونت إند (Next.js)</text>
        <rect x="35" y="105" width="130" height="35" rx="6" fill="#0f172a"/>
        <text x="100" y="127" fill="#cbd5e1" font-size="11" text-anchor="middle">HTTP Requests</text>
        <rect x="35" y="150" width="130" height="35" rx="6" fill="#0f172a"/>
        <text x="100" y="172" fill="#cbd5e1" font-size="11" text-anchor="middle">TypeScript Interfaces</text>

        <!-- Arrow Client -> Gate -->
        <path d="M 180 140 L 230 140" stroke="#10b981" stroke-width="3" fill="none"/>

        <!-- Middleware & RBAC Gate -->
        <rect x="230" y="30" width="180" height="220" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
        <text x="320" y="65" fill="#6ee7b7" font-size="14" font-weight="bold" text-anchor="middle">1. الصلاحيات والتحقق</text>
        <rect x="245" y="85" width="150" height="40" rx="6" fill="#022c22"/>
        <text x="320" y="110" fill="#f8fafc" font-size="11" text-anchor="middle">فحص الرمز المميز (JWT)</text>
        <rect x="245" y="135" width="150" height="40" rx="6" fill="#022c22"/>
        <text x="320" y="160" fill="#f8fafc" font-size="11" text-anchor="middle">مصفوفة الصلاحيات (RBAC)</text>
        <text x="320" y="200" fill="#fbbf24" font-size="10" text-anchor="middle">401 أو 403 حسب العقد</text>
        <text x="320" y="220" fill="#fbbf24" font-size="10" text-anchor="middle">الهوية والصلاحية</text>

        <!-- Arrow Gate -> Controller -->
        <path d="M 410 140 L 460 140" stroke="#10b981" stroke-width="3" fill="none"/>

        <!-- Controller & Business Logic -->
        <rect x="460" y="30" width="180" height="220" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="550" y="65" fill="#38bdf8" font-size="14" font-weight="bold" text-anchor="middle">2. منطق العمل والمعالجة</text>
        <rect x="475" y="85" width="150" height="40" rx="6" fill="#0f172a"/>
        <text x="550" y="110" fill="#cbd5e1" font-size="11" text-anchor="middle">فحص المدخلات حسب العقد</text>
        <rect x="475" y="135" width="150" height="40" rx="6" fill="#0f172a"/>
        <text x="550" y="160" fill="#cbd5e1" font-size="11" text-anchor="middle">قواعد العمل وقيود القاعدة</text>
        <rect x="475" y="185" width="150" height="40" rx="6" fill="#0f172a"/>
        <text x="550" y="210" fill="#cbd5e1" font-size="11" text-anchor="middle">المعاملة عند الحاجة</text>

        <!-- Arrow Controller -> Envelope -->
        <path d="M 640 140 L 690 140" stroke="#10b981" stroke-width="3" fill="none"/>

        <!-- Standardized Envelope Return -->
        <rect x="690" y="50" width="130" height="180" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="755" y="85" fill="#f8fafc" font-size="14" font-weight="bold" text-anchor="middle">3. غلاف الاستجابة</text>
        <rect x="700" y="105" width="110" height="45" rx="6" fill="#064e3b" stroke="#10b981"/>
        <text x="755" y="125" fill="#6ee7b7" font-size="10" font-weight="bold" text-anchor="middle">Success Envelope</text>
        <text x="755" y="140" fill="#cbd5e1" font-size="9" text-anchor="middle">200 / 201 مثال</text>
        <rect x="700" y="160" width="110" height="45" rx="6" fill="#450a0a" stroke="#ef4444"/>
        <text x="755" y="180" fill="#fca5a5" font-size="10" font-weight="bold" text-anchor="middle">Error Envelope</text>
        <text x="755" y="195" fill="#cbd5e1" font-size="9" text-anchor="middle">أخطاء حسب العقد</text>
      </svg>
  </div>
  <section aria-label="شرح مخطط معالجة طلب API" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>يُرسل العميل طلب HTTP وفق العقد؛ تحقق من الهوية والصلاحية على الإجراء والمورد في الخادم. ميّز 401 عن 403 ومعنى رفض قواعد العمل حسب العقد؛ النوع في الواجهة لا يكفي.</li><li>تحقق من المدخلات والحقول المسموحة وقواعد العمل، ثم نفّذ المعاملة والقيود المطلوبة في قاعدة البيانات المعتمدة. لا تعتبر مجرد نجاح اتصال قاعدة دليل صحة عملية.</li><li>أعد الاستجابة حسب عقد المسار: البيانات أو الخطأ المتوقع دون أسرار. رمز النجاح لا يثبت الحفظ الفعلي؛ افحص النتيجة والقراءة المستقلة لنفس السجل. الشكل توضيحي لا اختبار HTTP منفّذ.</li></ol></section>

  <!-- 3. Permissions & Role-Based Access Control (RBAC) Matrix -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. مصفوفة الصلاحيات والتحكم بالوصول (RBAC Matrix)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      وفق قواعد عمل وثيقة PRD لمشروع BorrowHub، يتم توزيع الصلاحيات على الأدوار الثلاثة المعتمدة في النظام:
    </p>

    <div class="overflow-x-auto my-4">
      <table class="min-w-full text-xs sm:text-sm border-collapse text-right">
        <thead>
          <tr class="border-b border-[var(--border-color)] bg-[var(--bg-card-subtle)]">
            <th class="p-2.5 font-bold text-[var(--text-main)]">العملية والمسار (Endpoint & Operation)</th>
            <th class="p-2.5 font-bold text-center text-blue-600 dark:text-blue-400">الطالب (Student)</th>
            <th class="p-2.5 font-bold text-center text-amber-600 dark:text-amber-400">المشرف/الموظف (Staff)</th>
            <th class="p-2.5 font-bold text-center text-emerald-600 dark:text-emerald-400">المسؤول (Admin)</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-[var(--border-color)] text-[var(--text-muted)]">
          <tr>
            <td class="p-2.5 font-mono" dir="ltr">GET /api/v1/equipment (تصفح الكتالوج)</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح</td>
          </tr>
          <tr>
            <td class="p-2.5 font-mono" dir="ltr">POST /api/v1/equipment (إضافة صنف جديد)</td>
            <td class="p-2.5 text-center text-red-500 font-bold">✕ محظور (403)</td>
            <td class="p-2.5 text-center text-red-500 font-bold">✕ محظور (403)</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح</td>
          </tr>
          <tr>
            <td class="p-2.5 font-mono" dir="ltr">POST /api/v1/loans (تقديم طلب استعارة)</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ لنفسه فقط</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ لنفسه فقط</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح</td>
          </tr>
          <tr>
            <td class="p-2.5 font-mono" dir="ltr">GET /api/v1/loans (استعراض الطلبات)</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ طلباته فقط</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ كافة طلبات القسم</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ كافة الطلبات</td>
          </tr>
          <tr>
            <td class="p-2.5 font-mono" dir="ltr">POST /api/v1/loans/{id}/actions (اعتماد/تسليم/إرجاع)</td>
            <td class="p-2.5 text-center text-red-500 font-bold">✕ محظور (403)</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح (مع قيد التسليم المادي)</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح</td>
          </tr>
          <tr>
            <td class="p-2.5 font-mono" dir="ltr">GET /api/v1/loans/{id}/logs (سجل التدقيق والمراجعة)</td>
            <td class="p-2.5 text-center text-red-500 font-bold">✕ محظور (403)</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح</td>
            <td class="p-2.5 text-center text-emerald-600 font-bold">✓ مسموح</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 4. HTTP Status Codes & Error Semantics -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. دلالات رموز حالات HTTP المعتمدة في العقود</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يجب أن يعكس كل رمز حالة المعنى الهندسي الحقيقي للنتيجة دون استخدام عشوائي:
    </p>
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 my-4">
      <div class="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)]">
        <span class="font-mono text-emerald-600 font-bold" dir="ltr">200 OK / 201 Created</span>
        <p class="text-xs text-[var(--text-muted)] mt-1">نجاح العملية (200 للاسترجاع والتحديث، 201 لإنشاء المورد كطلب الاستعارة).</p>
      </div>
      <div class="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)]">
        <span class="font-mono text-amber-600 font-bold" dir="ltr">401 Unauthorized</span>
        <p class="text-xs text-[var(--text-muted)] mt-1">الطلب يفتقر لرمز التوثيق (Token) أو أن الرمز منتهي الصلاحية.</p>
      </div>
      <div class="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)]">
        <span class="font-mono text-red-600 font-bold" dir="ltr">403 Forbidden</span>
        <p class="text-xs text-[var(--text-muted)] mt-1">المستخدم موثق بنجاح لكن دوره الحالي لا يمتلك صلاحية تنفيذ الإجراء (مثل طالب يحاول اعتماد طلب).</p>
      </div>
      <div class="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)]">
        <span class="font-mono text-amber-600 font-bold" dir="ltr">404 Not Found</span>
        <p class="text-xs text-[var(--text-muted)] mt-1">لم يُعثر على تمثيل المورد، أو أن سياسة الصلاحيات لا تكشف وجوده. لا تستنتج من 404 وحده أن السجل غير موجود في قاعدة البيانات.</p>
      </div>
      <div class="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)]">
        <span class="font-mono text-purple-600 font-bold" dir="ltr">409 Conflict</span>
        <p class="text-xs text-[var(--text-muted)] mt-1">تعارض مع قواعد العمل وحالة المورد (مثل نفاذ كمية المعدة، أو تجاوز سقف الاستعارات النشطة).</p>
      </div>
      <div class="p-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)]">
        <span class="font-mono text-blue-600 font-bold" dir="ltr">422 Unprocessable Content</span>
        <p class="text-xs text-[var(--text-muted)] mt-1">نوع المحتوى مفهوم وصيغته قابلة للقراءة، لكن تعليماته لا تحقق العقد (مثل تاريخ بداية لاحق لتاريخ النهاية). الخطأ النحوي للجسم قد يكون 400 وفق العقد.</p>
      </div>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC ITEMS CONTRACT ENTRIES (TICKETS 38, 39, 40)
 * ========================================================================= */
export const t13Entries: TopicItem[] = [
  {
    id: 'python-backend-foundation',
    number: '38',
    slug: 'python-backend-foundation',
    title: 'Python: أساسيات الخادم وتهيئة البيئة لمشروع الطالب',
    subtitle: 'المستوى اللازم للمشروع: بيئة التشغيل الافتراضية، إدارة الحزم والأسرار، وفصل إعدادات الخادم دون استطراد أكاديمي',
    category: 'architecture',
    categoryName: 'تأسيس الخادم وقاعدة البيانات',
    stageTag: 'المرحلة التطبيقية · تأسيس الخادم',
    summary: 'شرح ما يلزم من Python لبناء خادم مشروع الطالب وفق أفضل الممارسات الهندسية: تهيئة بيئة العمل الافتراضية (Virtual Environment)، إدارة الاعتماديات، عزل أسرار النظام ومتغيرات البيئة في ملف .env، وهيكلة الإعدادات دون استطراد نظري مطول. مع التأكيد الصارم على أن هذه الخطوة إرشاد وبناء لمشروع الطالب، ولا تنشئ Backend للموقع التعليمي نفسه.',
    tags: ['Python 3.12+', 'Virtual Environment', 'venv', 'uv', '.env', 'Secrets Management', 'Backend Foundation', 'BorrowHub'],
    contentTypes: ['code', 'checklist', 'prompt', 'diagram'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 10,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic38PythonHtml),
    htmlContent: topic38PythonHtml,

    goal: 'تهيئة بيئة Python المعزولة لمشروع الطالب، وإدارة الاعتماديات والنسخ، وضبط متغيرات البيئة والأسرار البرمجية بأمان في ملف .env بعيداً عن مستودع Git، وتجهيز هيكل الخادم للاختيار اللاحق بين أطر العمل.',
    prerequisites: [
      'اكتمال مواصفة المتطلبات SRS ومخططات السلوك (المواضيع 4–17)',
      'واجهات وعقود بيانات الفرونت إند المكتملة في TypeScript (الموضوع 30)',
      'مستودع المشروع المدار عبر Git مع وجود ملف .gitignore (الموضوع 5)'
    ],
    steps: [
      '1. تحقق من تثبيت إصدار Python المدعوم (3.11+ أو 3.12+) وتأكد من عمل المترجم وأمر pip في الطرفية.',
      '2. أنشئ بيئة افتراضية معزولة خاصة بمشروع الخادم (عبر python -m venv .venv أو أداة uv) وفعلها قبل تثبيت أي مكتبة.',
      '3. أنشئ ملف .env لتخزين الأسرار الحساسة (مثل SECRET_KEY وDEBUG وبيانات الخادم) وأضف .env فوراً إلى .gitignore.',
      '4. أنشئ ملف النموذج التوضيحي .env.example محتوياً على أسماء المفاتيح فقط دون قيم حقيقية لتوثيق الإعدادات للفريق.',
      '5. ثبت مكتبة قراءة متغيرات البيئة (مثل python-dotenv وإعدادات Pydantic) واختبر مصدر القيم ورفض وضع التشغيل أو DEBUG غير الصالحين دون كشف أسرار.',
      '6. وثق هيكل مجلد الخادم ومكتباته في ملف docs/BACKEND_SETUP.md مع الالتزام بالحدود التعليمية: هذا التأسيس لمشروعك، ولا ينشئ أي كود backend للموقع التعليمي.'
    ],
    promptRefs: [
      'prompt-04-github-documentation-setup',
      'prompt-27-spec-kit-constitution'
    ],
    outputs: [
      '.env.example',
      'docs/BACKEND_SETUP.md'
    ],
    checklist: [
      'تثبيت بيئة Python معزولة والتأكد من عدم تثبيت الحزم على مستوى النظام العالمي (Global).',
      'فهم المستوى اللازم للمشروع من لغة Python (التعامل مع الأنواع Type Hints، الدوال، الوحدات Modules، الأخطاء).',
      'توليد مفتاح أمان تشفيري عشوائي وعدم كتابة أسرار أو كلمات مرور صلبة داخل الكود (Hardcoded Secrets).',
      'إدراج ملف .env الحقيقي ضمن .gitignore ونشر .env.example فقط للتوثيق.',
      'اختبار قراءة متغيرات البيئة والتحقق من الأنواع المنطقية (مثل تحويل DEBUG=True إلى Boolean سليم).',
      'الالتزام الصارم بعدم إنشاء Backend للموقع التعليمي، وحصر الكود في إعداد بيئة مشروع الطالب.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 38,
  },
  {
    id: 'postgresql-database-setup',
    number: '39',
    slug: 'postgresql-database-setup',
    title: 'PostgreSQL: إعداد قاعدة البيانات والاتصال والأسرار',
    subtitle: 'سلسلة الاتصال، عزل بيانات الاعتماد، وإدارة التغييرات عبر آلية ترحيل معتمدة في بديل الإطار الذي تختاره',
    category: 'database',
    categoryName: 'تأسيس الخادم وقاعدة البيانات',
    stageTag: 'المرحلة التطبيقية · تأسيس الخادم',
    summary: 'تجهيز قاعدة بيانات PostgreSQL العلائقية لتلبية متطلبات مشروع الطالب ومخطط ERD المعتمد: بناء سلسلة الاتصال (Connection String)، تأمين اسم المستخدم وكلمة المرور في متغيرات البيئة، وضبط تجميع الاتصالات (Connection Pooling). ويُفصل هنا بوضوح بين مرحلة تخطيط قاعدة البيانات ومرحلة تطبيق مخططها، حيث يُشرح تطبيق المخطط عبر آلية الترحيل (Migrations) المعتمدة في بديل الإطار الذي تختاره لاحقاً.',
    tags: ['PostgreSQL', 'Database Connection', 'Connection String', 'Migrations', 'Connection Pooling', '.env', 'Secrets', 'BorrowHub'],
    contentTypes: ['code', 'checklist', 'prompt', 'diagram'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 9,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic39PostgreSqlHtml),
    htmlContent: topic39PostgreSqlHtml,

    goal: 'تهيئة قاعدة بيانات PostgreSQL لمشروع الطالب، وتكوين سلسلة الاتصال المؤمّنة عبر متغيرات البيئة، واستيعاب الفصل الهندسي الحاسم بين تخطيط الجداول (ERD/DBML) وتطبيق مخططها الفعلي عبر آلية الترحيل (Migrations) في بديل الإطار الذي تختاره.',
    prerequisites: [
      'مخطط قاعدة البيانات المعتمد docs/ERD.md وملف docs/database.dbml (المواضيع 14–15)',
      'أساسيات إدارة بيئة Python وملف الأسرار .env (الموضوع 38)',
      'استيعاب القيود العلائقية والمفاتيح الأجنبية وتكامل البيانات'
    ],
    steps: [
      '1. أنشئ قاعدة بيانات فارغة ومستخدماً مخصصاً بصلاحيات محدودة على مستوى بيئة التطوير المحلية أو السحابية.',
      '2. كوّن سلسلة الاتصال بصيغة URI، واضبط TLS للاتصال البعيد حسب مواصفات مشغّل الاتصال والمزوّد، لا حسب اسم بيئة التطبيق.',
      '3. احفظ مكونات الاتصال في ملف .env كمتغيرات مفردة (DB_NAME, DB_USER, DB_PASSWORD, DB_HOST, DB_PORT) أو في DATABASE_URL صريح؛ لا تخلط المصدرين أو تطبع URI، واستخدم الترميز المناسب للقيم الخام.',
      '4. افصل فصلاً تاماً بين التخطيط الورقي للمخطط (المنجز في ERD) وبين تطبيقه؛ لا تنفّذ أوامر DDL اليدوية (CREATE TABLE) في بيئة الإنتاج.',
      '5. تعرّف على آلية الترحيل (Migrations) المعتمدة في "بديل الإطار الذي تختاره": ملفات ترحيل تسلسلية قابلة للتراجع والتطبيق الآلي.',
      '6. وثق مواصفة الاتصال وسياسة إدارة المخطط في docs/DATABASE_CONNECTION_SPEC.md ومطابقتها لجداول BorrowHub الخمسة.'
    ],
    promptRefs: [
      'prompt-12-erd-dbml-mermaid',
      'prompt-13-database-quality-review'
    ],
    outputs: [
      'docs/DATABASE_CONNECTION_SPEC.md',
      'docs/MIGRATION_STRATEGY.md'
    ],
    checklist: [
      'تثبيت محرك PostgreSQL وتشغيل الخدمة بنجاح والتحقق من الاتصال عبر الطرفية (psql).',
      'صياغة سلسلة اتصال مؤمنة تستقي بيانات الدخول من .env دون تسريب كلمات المرور في الشيفرة.',
      'الفصل الصارم والواعي بين تخطيط قاعدة البيانات (موضوع 14-15) وتطبيق المخطط البرمجي عبر Migrations.',
      'فهم أن آلية الترحيل (Migrations) تُدار تلقائياً عبر "بديل الإطار الذي تختاره" (Django أو FastAPI/Alembic) في الموضوع التالي.',
      'حظر تنفيذ تعديلات هيكل الجداول يدوياً ومباشرة على قاعدة البيانات لضمان اتساق تاريخ المشروع البرمجي.',
      'التحقق من عدم بناء أي backend أو اتصال قاعدة بيانات للموقع التعليمي نفسه.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 39,
  },
  {
    id: 'backend-architecture-api-contracts',
    number: '40',
    slug: 'backend-architecture-api-contracts',
    title: 'معمارية Backend وعقود API لمشروع الطالب',
    subtitle: 'اشتقاق مسارات RESTful من متطلبات PRD وجداول ERD، مع توحيد الطلبات والاستجابات والأخطاء ومصفوفة الصلاحيات',
    category: 'architecture',
    categoryName: 'تأسيس الخادم وقاعدة البيانات',
    stageTag: 'المرحلة التطبيقية · تأسيس الخادم',
    summary: 'بناء معمارية الخادم وصياغة عقد API قبل التنفيذ. يحدد العقد الموارد والطلبات والردود والأخطاء والصلاحيات من PRD وERD وعقود الواجهة. العقد يوضح ما يجب اختباره، لكن توثيقه لا يثبت توافق الإصدارات أو نجاح التكامل.',
    tags: ['API Contracts', 'RESTful API', 'HTTP Status Codes', 'Error Handling', 'RBAC', 'Permissions', 'OpenAPI/Swagger', 'BorrowHub'],
    contentTypes: ['code', 'checklist', 'prompt', 'diagram'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 10,
    checklistCount: 7,
    readingTimeMinutes: calculateReadingTime(topic40ApiArchitectureHtml),
    htmlContent: topic40ApiArchitectureHtml,

    goal: 'صياغة معمارية خادم متينة وتوثيق عقود API تفصيلية موحدة تغطي المسارات ومحددات الطلبات وحزم الاستجابات وهياكل الأخطاء الموحدة ومصفوفة الصلاحيات المطبقة على متطلبات المشروع وجداول ERD.',
    prerequisites: [
      'متطلبات المشروع وقواعد العمل المعتمدة في PRD وSRS (المواضيع 3–4)',
      'مخطط الكيانات والعلاقات docs/ERD.md (الموضوع 14)',
      'أنواع وعقود الفرونت إند المعتمدة في TypeScript (الموضوع 30)',
      'جرد شاشات الواجهة docs/SCREEN_INVENTORY.md (الموضوع 20)'
    ],
    steps: [
      '1. استخرج الموارد الأساسية (Resources) من جداول ERD وشاشات الكتالوج والطلبات (مثل /api/v1/equipment و/api/v1/loans).',
      '2. طابق أسماء الحقول والأنواع في عقود API تماماً مع واجهات TypeScript المعتمدة في الفرونت إند (الموضوع 30) لمنع الاختلافات.',
      '3. حدّد شكل رد النجاح، ومتى يرجع JSON أو لا يرجع جسمًا. وثّق معلومات الترقيم فقط للمسارات التي تستخدمه.',
      '4. صمم غلاف الأخطاء القياسي (Standardized Error Envelope) متضمناً code, message, details ورموز حالات HTTP المناسبة (400, 401, 403, 404, 422, 500).',
      '5. ابنِ مصفوفة الصلاحيات (Permissions Matrix / RBAC) التي تحدد بدقة العمليات المسموحة لكل دور مستخدم (طالب، موظف، مسؤول).',
      '6. وثّق العقد في docs/API_CONTRACTS.md أو مواصفة OpenAPI؛ إذا غيّرت عقدًا مستخدمًا، سجّل فحص الواجهة القديمة والجديدة قبل اعتماد الانتقال.'
    ],
    promptRefs: [
      'prompt-09-sequence-diagram',
      'prompt-31-frontend-phased-implementation-plan'
    ],
    outputs: [
      'docs/API_CONTRACTS.md',
      'docs/PERMISSIONS_MATRIX.md'
    ],
    checklist: [
      'اشتقاق كافة مسارات وعمليات API مباشرة من جداول ERD ومتطلبات PRD وجرد الشاشات.',
      'مطابقة حقول الطلبات والاستجابات بنسبة 100% مع واجهات TypeScript المعرفة في فرونت إند المشروع.',
      'توحيد هيكل الأخطاء (Error Envelope) واستخدام رموز حالات HTTP الصحيحة دلالياً.',
      'تحديد مصفوفة الصلاحيات (RBAC) بوضوح وعزل العمليات الإدارية الحساسة (مثل اعتماد الطلبات وتسجيل التلف).',
      'توثيق آليات الفهرسة والترشيح (Pagination, Filtering, Sorting) في استعلامات القوائم.',
      'تأكيد استقلالية العقد عن أي إطار محدد؛ ليكون مرجعاً لبديل الإطار الذي تختاره (Django أو FastAPI).',
      'الالتزام الصارم بعدم إنشاء backend للموقع التعليمي نفسه.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 40,
  },
];
