import { BORROWHUB_SCREEN_ROUTES as screenRoute } from '@/src/data/borrowHubScreenRoutes';
import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 30: TYPESCRIPT TYPES & DATA CONTRACTS (أنواع وعقود البيانات)
 * Sequence Position: 30
 * ========================================================================= */
export const topic30TypeScriptHtml = `
<section id="topic-30-typescript" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 30 · الأساسيات البرمجية</span>
    <span class="step-pill">عقود البيانات وسلامة الأنواع</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">TypeScript: الأنواع وعقود البيانات لمشروع الطالب</h2>
      <div class="step-subtitle">صياغة نماذج البيانات المشتقة من ERD، وحالات العمل (Union Types)، وسلامة الخصائص (Props) دون إسهاب نظري</div>
    </div>
  </div>

  <!-- 1. The Project-Level Need for TypeScript -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. المستوى اللازم للمشروع: لماذا TypeScript وما الذي نحتاجه فعلاً؟</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في مسار هندسة البرمجيات بالذكاء الاصطناعي، ليس المطلوب دراسة دورة أكاديمية منفصلة تستغرق أسابيع في كافة دقائق لغة TypeScript المتقدمة (مثل الأنواع الشرطية الملتوية أو حيل الميتابروجرافينج). ما يحتاجه مشروع الطالب للانطلاق في بناء كود الفرونت إند هو <strong>عقود بيانات صلبة (Data Contracts)</strong> تحقق أربعة أهداف هندسية واضحة:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-3">
      <li><strong>توحيد لغة التخاطب بين المكونات:</strong> تمرير البيانات بين الواجهات والبطاقات دون تخمين أسماء الحقول (مثل هل الحقل هو <code>user_id</code> أم <code>userId</code>).</li>
      <li><strong>إرشاد وكيل البرمجة (AI Coding Agent):</strong> ملف الأنواع يوضح العقود ويساعد على كشف المخرجات غير المتسقة؛ لا يغني عن مراجعة الكود واختباره.</li>
      <li><strong>التقاط بعض الأخطاء قبل التشغيل:</strong> يفحص TypeScript استخدام الأنواع أثناء الكتابة والبناء، لكنه لا يتحقق تلقائيًا من شكل بيانات JSON الواصلة وقت التشغيل.</li>
      <li><strong>حظر نوع التخمين <code>any</code>:</strong> استخدم <code>noImplicitAny</code> لتنبيهك إذا استنتج المترجم <code>any</code> ضمنيًا. عرّف البيانات التي لا تعرف شكلها بـ <code>unknown</code> وافحصها قبل الاستخدام.</li>
    </ul>

    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">🎯</span>
        <span>القاعدة الذهبية للأنواع في الفرونت إند</span>
      </div>
      <p class="leading-7">
        تعريفات type وinterface ومعلومات النوع فقط تُزال عادةً عند توليد JavaScript؛ لا تتحول تلقائيًا إلى فاحص بيانات. بعض ميزات TypeScript التي تنشئ قيمًا مثل enum العادي، وكود التحقق الفعلي، قد تبقى في ناتج التشغيل. قيمة الأنواع هي فحص الشيفرة وتوثيق العقد، وليس ضمان حجم الحزمة أو صحة البيانات الواردة.
      </p>
    </div>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="ts-runtime-input-example">
    <h4 id="ts-runtime-input-example" class="mb-2 text-lg font-black text-[var(--text-main)]">مثال: كتبت النوع، فهل فحصت البيانات فعلًا؟</h4>
    <p class="leading-7 text-[var(--text-muted)]">ملف بيانات محلي مكتوب بـ TypeScript يمكن فحصه أثناء البناء. أما JSON القادم من خارج التطبيق فابدأ معه بـ <code dir="ltr">unknown</code>. لو وصل عدد المعدات كنص <code dir="ltr">"3"</code>، فإن <code dir="ltr">as EquipmentSummary</code> يخبر المترجم بافتراض النوع فقط؛ لا يحوّل النص إلى الرقم <code dir="ltr">3</code> ولا يختبره.</p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · Runtime check · equipment card</span><button class="copy-btn" type="button" aria-label="نسخ فحص بيانات البطاقة">نسخ المثال</button></div>
      <pre class="code-content"><code data-example="equipment-runtime-check">type EquipmentSummary = {
  id: string;
  name: string;
  availableQuantity: number;
};

function parseEquipmentCard(value: unknown): EquipmentSummary | null {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
  if (!('id' in value) || !('name' in value) || !('availableQuantity' in value)) {
    return null;
  }

  const { id, name, availableQuantity } = value;
  if (typeof id !== 'string' || typeof name !== 'string') return null;
  if (typeof availableQuantity !== 'number' ||
      !Number.isSafeInteger(availableQuantity) || availableQuantity &lt; 0) {
    return null;
  }
  return { id, name, availableQuantity };
}</code></pre>
    </div>
    <p class="leading-7 text-[var(--text-muted)]">جرّب رقمًا صحيحًا بما فيه الصفر، ونصًا مثل <code dir="ltr">"3"</code>، وحقلًا ناقصًا. إذا رجعت الدالة <code dir="ltr">null</code>، اعرض خطأ في بيانات البطاقة بدل التخمين أن المخزون صفر. هذا الفحص يغطي الحقول الثلاثة الظاهرة، لا كيان المعدّة الكامل، ولا يثبت أن تكامل API يعمل.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="ts-json-list-local-lab">
    <h4 id="ts-json-list-local-lab" class="text-lg font-black">مختبر عقود الواجهة: JSON صالح مش بالضرورة قائمة صالحة</h4>
    <p class="mt-2 leading-7">المثال السابق يفحص شكل بطاقة واحدة. هون بنجرّب طبقة القراءة لقائمة كاملة: أولًا هل النص JSON صالح؟ ثانيًا هل القيمة قائمة وبطاقاتها تطابق العقد؟ وأخيرًا هل القائمة فارغة أو فيها عناصر؟ نفترض عقدًا تدريبيًا صارمًا لهذه الشاشة: لا نسقط بطاقة غير صالحة بصمت، ولكل معرّف بطاقة واحدة فقط في القائمة نفسها. المعرّفات تتطابق حرفيًا في هذه العينة؛ لا نغيّر حالة الحروف أو ندمج الصفوف دون قرار من عقد المشروع. إذا عنا عقد حقيقي يسمح بنتائج جزئية، لازم يوضّح كيف تظهر النتيجة والتحذير.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> هل القائمة الفارغة <code dir="ltr">[]</code> مثل القيمة <code dir="ltr">null</code>؟ ولو كانت الكمية صفرًا في بطاقة صحيحة، هل يعني أن القائمة فارغة؟ ولو بطاقة واحدة بالقائمة خالفت نوع الكمية، ماذا تعرض الشاشة وفق العقد التدريبي؟</p>
    <p class="mt-2 leading-7">انسخ المقطع إلى ملف تدريبي جديد <bdi dir="ltr"><code>json_list_lab.mjs</code></bdi> وشغّله بـ <bdi dir="ltr"><code>node json_list_lab.mjs</code></bdi> (Node.js 22 أو أحدث). هذا JavaScript يوضح الفحص وقت التشغيل، لا فحص مترجم TypeScript. لا API أو حزم إضافية أو اتصال بالشبكة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node.js · json_list_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر فحص قائمة JSON">نسخ</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

function isCard(value) {
  return value !== null &amp;&amp; typeof value === "object" &amp;&amp;
    !Array.isArray(value) &amp;&amp;
    typeof value.id === "string" &amp;&amp;
    typeof value.name === "string" &amp;&amp;
    Number.isSafeInteger(value.availableQuantity) &amp;&amp;
    value.availableQuantity &gt;= 0;
}

function classify(raw) {
  let value;
  try {
    value = JSON.parse(raw);
  } catch (error) {
    if (error instanceof SyntaxError) return { kind: "invalid-json" };
    throw error;
  }
  if (!Array.isArray(value) || !value.every(isCard)) {
    return { kind: "contract-error" };
  }
  const cards = value.map(({ id, name, availableQuantity }) =>
    ({ id, name, availableQuantity }));
  const ids = new Set(cards.map(card =&gt; card.id));
  if (ids.size !== cards.length) {
    return { kind: "contract-error", reason: "duplicate-id" };
  }
  return { kind: cards.length ? "ready" : "empty", cards };
}

const zero = { id: "A", name: "Camera", availableQuantity: 0 };
const good = { id: "B", name: "Tripod", availableQuantity: 3 };
const wrong = { ...good, availableQuantity: "3" };
const missing = { id: "B", name: "Tripod" };
const changedA = { ...zero, availableQuantity: 4 };
const lowerA = { ...zero, id: "a", availableQuantity: 1 };
const conflict = [zero, good, changedA];

// Counterexample: indexing before validating silently selects one row.
const naive = new Map(conflict.map(card =&gt; [card.id, card]));
assert.equal(naive.size, 2);
assert.deepEqual(naive.get("A"), changedA);
console.log("Naive Map: 3 input rows, 2 keys, A=4");

const fixtures = [
  ["Malformed", "[{", { kind: "invalid-json" }],
  ["Null", "null", { kind: "contract-error" }],
  ["Wrong envelope", '{"items":[]}', { kind: "contract-error" }],
  ["Empty", "[]", { kind: "empty", cards: [] }],
  ["Zero stock", JSON.stringify([zero]), { kind: "ready", cards: [zero] }],
  ["Mixed invalid", JSON.stringify([zero, wrong]), { kind: "contract-error" }],
  ["Missing field", JSON.stringify([missing]), { kind: "contract-error" }],
  ["Two valid", JSON.stringify([zero, good]), { kind: "ready", cards: [zero, good] }],
  ["Duplicate identical", JSON.stringify([zero, zero]),
    { kind: "contract-error", reason: "duplicate-id" }],
  ["Duplicate conflicting", JSON.stringify(conflict),
    { kind: "contract-error", reason: "duplicate-id" }],
  ["Case-sensitive IDs", JSON.stringify([zero, lowerA]),
    { kind: "ready", cards: [zero, lowerA] }],
];

for (const [label, raw, expected] of fixtures) {
  const actual = classify(raw);
  assert.deepEqual(actual, expected);
  const rows = actual.cards?.map(card =>
    [card.id, card.availableQuantity]);
  console.log(label, actual.kind,
    rows === undefined ? (actual.reason ?? "no list") : JSON.stringify(rows));
}</code></pre>
    </div>
    <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">خطأ القراءة أو العقد</strong> النص الناقص يختلف عن JSON صالح بشكله الخاطئ. القائمة المختلطة لا تتحوّل إلى قائمة تظهر عنصر A وحده.</div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong class="block">قائمة صحيحة</strong> <code dir="ltr">[]</code> فارغة؛ البطاقة A بكمية 0 حالة جاهزة للعرض. ما بنحوّل الكمية المجهولة لصفر.</div>
    </div>
    <div class="mt-3 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
      <strong class="block">كل بطاقة صالحة، بس المعرّف مكرّر</strong>
      <p>القائمة A=0، B=3، A=4 تبدو كل عناصرها صحيحة منفردة. تحويلها مباشرة إلى <bdi dir="ltr"><code>Map</code></bdi> أعطى مفتاحين فقط وكمية A=4؛ ضاع السجل الأول رغم نجاح التنفيذ. نرفض في عقد العينة كل القائمة مع سبب <bdi dir="ltr">duplicate-id</bdi>، حتى إذا كان التكرار مطابقًا حرفيًا. لا نستنتج أي سجل أحدث أو أصح دون دليل. المعرفان A وa مستقلان حسب سياسة العينة؛ قد يتطلب مشروع آخر تطبيعًا موثقًا قبل فحص التفرد.</p>
    </div>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> قارن حالات النص الإحدى عشرة بالمخرجات الفعلية، والمعرّفات والكميات عند النجاح، وليس عدد البطاقات وحده. إذا ما شغّلت المثال سجّل «لم يُنفّذ». الكود يرسم قرارًا فقط، لا واجهة ولا يرسل طلبًا. ما أثبتنا صلاحيات API أو اكتمال مخطط بيانات المشروع أو أن شاشة React تعرض الحالات. افحصها في مشروعك بشكل مستقل.</p>
    <a href="#ts-runtime-input-example" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لفحص النوع وقت التشغيل لبطاقة واحدة</a>
    <!-- reader-example-return:ts-json-list-local-lab -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-predicate-contract-proof">
    <h4 id="ts-predicate-contract-proof" class="text-lg font-black">مختبر TypeScript: دالة Type Guard نجحت بالترجمة، هل فحصها صحيح؟</h4>
    <p class="mt-2 leading-7">لو كتب وكيل البرمجة دالة <bdi dir="ltr"><code>value is Card</code></bdi> تتحقق من وجود مفتاحين فقط، TypeScript يستخدم هذا الوعد لتضييق نوع القيمة عند رجوع true. لكنه لا يبرهن أن منطق هذا الوعد يكفي. وجود quantity لا يضمن أنها رقم، ووجود id لا يضمن أنه نص. نفترض بطاقة تدريبية تحتاج معرّفًا نصيًا غير فارغ وكمية عددًا صحيحًا آمنًا لا يقل عن صفر.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>type_predicate_lab.ts</code></bdi> في مجلد تدريب مستقل فيه TypeScript وNode.js مثبتان محليًا. استخدم مجلد إخراج جديد في كل محاولة؛ لا تشغّل الناتج إذا فشل المترجم. نختبر نسختين لنفس فاحص النوع على أربعة عشر نص JSON صحيح التركيب، ثم ست قيم مستقلة لفهم فرع false؛ لا API أو قاعدة بيانات.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-predicate type_predicate_lab.ts
node out-predicate/type_predicate_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · type_predicate_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر دالة تضييق النوع">نسخ الكود</button></div>
      <pre class="code-content"><code>type Card = { id: string; quantity: number };
type Check = (value: unknown) =&gt; value is Card;

// Deliberately wrong: existing keys are not enough.
function weakCard(value: unknown): value is Card {
  return value !== null &amp;&amp; typeof value === "object" &amp;&amp;
    "id" in value &amp;&amp; "quantity" in value;
}

// This fixture's contract requires a nonempty ID and safe integer &gt;= 0.
function checkedCard(value: unknown): value is Card {
  if (value === null || typeof value !== "object" ||
      Array.isArray(value)) return false;
  if (!("id" in value) || !("quantity" in value)) return false;
  return typeof value.id === "string" &amp;&amp; value.id.length &gt; 0 &amp;&amp;
    typeof value.quantity === "number" &amp;&amp;
    Number.isSafeInteger(value.quantity) &amp;&amp; value.quantity &gt;= 0;
}

function show(value: unknown, check: Check): string {
  if (!check(value)) return "REJECTED";
  // Both predicates let the compiler treat value as Card.
  try {
    return value.id.toUpperCase() + ":" + value.quantity.toFixed(0);
  } catch (error) {
    if (error instanceof TypeError) return "TYPE_ERROR";
    throw error;
  }
}

const cases: [string, string, string, string][] = [
  ["zero", '{"id":"a","quantity":0}', "A:0", "A:0"],
  ["valid", '{"id":"b","quantity":3}', "B:3", "B:3"],
  ["string number", '{"id":"a","quantity":"3"}', "TYPE_ERROR", "REJECTED"],
  ["numeric id", '{"id":7,"quantity":3}', "TYPE_ERROR", "REJECTED"],
  ["missing", '{"id":"a"}', "REJECTED", "REJECTED"],
  ["negative", '{"id":"a","quantity":-1}', "A:-1", "REJECTED"],
  ["fraction", '{"id":"a","quantity":2.5}', "A:3", "REJECTED"],
  ["empty ID", '{"id":"","quantity":2}', ":2", "REJECTED"],
  ["unsafe number", '{"id":"a","quantity":9007199254740992}',
    "A:9007199254740992", "REJECTED"],
  ["null", "null", "REJECTED", "REJECTED"],
  ["overflow exponent", '{"id":"a","quantity":1e400}', "A:Infinity", "REJECTED"],
  ["rounded fraction", '{"id":"a","quantity":1.0000000000000001}', "A:1", "A:1"],
  ["explicit negative zero", '{"id":"a","quantity":-0}', "A:0", "A:0"],
  ["negative underflow", '{"id":"a","quantity":-1e-400}', "A:0", "A:0"],
];
for (const [label, raw, weakExpected, strictExpected] of cases) {
  const value: unknown = JSON.parse(raw);
  // These comparisons describe the actual parsed Number, not raw math.
  if (label === "overflow exponent" &amp;&amp;
      (!weakCard(value) || value.quantity !== Infinity)) {
    throw new Error("overflow parsing evidence");
  }
  if (label === "rounded fraction" &amp;&amp;
      (!checkedCard(value) || !Object.is(value.quantity, 1))) {
    throw new Error("rounded parsing evidence");
  }
  if ((label === "explicit negative zero" || label === "negative underflow") &amp;&amp;
      (!checkedCard(value) || !Object.is(value.quantity, -0))) {
    throw new Error("negative zero parsing evidence");
  }
  const weak = show(value, weakCard);
  const checked = show(value, checkedCard);
  if (weak !== weakExpected || checked !== strictExpected) {
    throw new Error(label + ": " + weak + " / " + checked);
  }
  console.log(label + ": weak=" + weak + "; checked=" + checked);
}
// Independent fixture: a subset of numbers is NOT the whole number type.
function positiveGuard(value: string | number): value is number {
  return typeof value === "number" &amp;&amp; Number.isSafeInteger(value) &amp;&amp; value &gt; 0;
}
function weakFalseBranch(value: string | number): string {
  try {
    if (positiveGuard(value)) return "COUNT:" + value.toFixed(0);
    // TypeScript trusts the declared predicate and narrows false to string.
    return "LABEL:" + value.toUpperCase();
  } catch (error) {
    if (error instanceof TypeError) return "TYPE_ERROR";
    throw error;
  }
}
function positiveCount(value: number): boolean {
  return Number.isSafeInteger(value) &amp;&amp; value &gt; 0;
}
function checkedBranch(value: string | number): string {
  if (typeof value === "number") {
    return positiveCount(value) ? "COUNT:" + value.toFixed(0) : "NUMERIC_OUTSIDE_RULE";
  }
  return "LABEL:" + value.toUpperCase();
}
const branches: [string, string | number, string, string][] = [
  ["positive", 3, "COUNT:3", "COUNT:3"],
  ["zero number", 0, "TYPE_ERROR", "NUMERIC_OUTSIDE_RULE"],
  ["negative number", -1, "TYPE_ERROR", "NUMERIC_OUTSIDE_RULE"],
  ["fraction number", 2.5, "TYPE_ERROR", "NUMERIC_OUTSIDE_RULE"],
  ["infinite number", Infinity, "TYPE_ERROR", "NUMERIC_OUTSIDE_RULE"],
  ["text label", "camera", "LABEL:CAMERA", "LABEL:CAMERA"],
];
for (const [label, value, weakExpected, checkedExpected] of branches) {
  const weak = weakFalseBranch(value);
  const checked = checkedBranch(value);
  if (weak !== weakExpected || checked !== checkedExpected) {
    throw new Error(label + ": " + weak + " / " + checked);
  }
  console.log(label + ": weak=" + weak + "; checked=" + checked);
}
console.log("Local values only; API and browser NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن نجاح المترجم مع 14 حالة تشغيل</summary>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فحص وجود المفاتيح فقط</strong><p>المترجم يسمح باستدعاء toUpperCase وtoFixed في الفرع الذي رجع true. لكن النص بدل الرقم أو الرقم بدل المعرّف يعطي TypeError فعليًا، وبعض القيم المخالفة مثل الكسر والسالب تمر دون خطأ تشغيل. عرض 2.5 بعد تقريبه إلى 3 ليس كمية صحيحة.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فحص العقد</strong><p>الصفر والكمية 3 يقبلان بالمعرّف الصحيح؛ الحقل الغائب أو النوع الخاطئ أو الرقم السالب أو الكسر أو المعرّف الفارغ أو العدد غير الآمن أو null تُرفض دون اختراع كمية بديلة.</p></div>
      </div>
      <p class="mt-2 leading-7">حدود التحليل نفسه: النص 1e400 صحيح التركيب لكن JavaScript يحوله إلى Infinity في هذه القراءة؛ الفاحص الصارم يرفضه. أما 1.0000000000000001 فيتحول إلى Number يساوي 1 فعلًا، فيقبله الفاحص. والعدد السالب -1e-400 يتحول إلى -0 تمامًا مثل -0 الصريح؛ يثبت Object.is الهوية، وتقبلهما قاعدة ما بعد التحليل &gt;= 0 وتعرض 0. هذا ليس إثباتًا أن القيمة الرياضية الأصلية كانت عددًا صحيحًا غير سالب. العقد هنا لقيم JSON بعد التحليل، وليس تحققًا من النص الخام أو كيان المعدات الكامل. إذا كان عقد المشروع يحتاج دقة النص العددي الأصلي، اطلب تمثيلًا نصيًا عشريًا محددًا وافحصه بدقة قبل التحويل أو استخدم تحليلًا يحافظ على الدقة وفق العقد؛ لا تدّع استعادة قيمة ضاعت بمجرد JSON.parse. تعليق الدالة <bdi dir="ltr">value is Card</bdi> لا يضيف تحققًا تلقائيًا. كذلك type number وحده لا يعبّر عن قيد عدد صحيح آمن. في مثالنا نرفض قيمًا قد تطابق النوع البنيوي لكنها تخالف قاعدة كمية التدريب.</p>
    </details>
    <p class="mt-2 leading-7"><strong>تجربة مستقلة: نتيجة false ليست دائمًا النوع الآخر.</strong> لو كانت القيمة string أو number، وكتبنا فاحص العدد الصحيح الموجب بتوقيع <bdi dir="ltr"><code>value is number</code></bdi>، يثق TypeScript به عند true وأيضًا عند false. الصفر والسالب والكسر وInfinity أعداد من نوع number رغم مخالفتها شرط العدد الموجب الآمن. عند استدعاء toUpperCase في الفرع الآخر يتسبب ذلك في TypeError فعليًا، رغم نجاح strict. لا تستخدم فحص مجموعة فرعية عددية كأنه يميز النوع كله.</p>
    <p class="mt-2 leading-7">في المقارنة الصحيحة نفصل <bdi dir="ltr"><code>typeof value === "number"</code></bdi> عن قيد المجال <bdi dir="ltr"><code>positiveCount(value): boolean</code></bdi>. الأعداد المخالفة للقاعدة لها نتيجة مستقلة، والنص يبقى نصًا. لا يعني ذلك أنها حالة مخزون معتمدة؛ هذه القاعدة تخص المثال فقط. اختبر فرعي true وfalse بدل اختبار حالات القبول فقط.</p>
    <p class="mt-2 leading-7"><strong>جرّب تغييرًا مقصودًا:</strong> غيّر توقيع Check إلى boolean فقط ولاحظ فشل الترجمة عند استخدام القيمة unknown. ثم ارجع للتوقيع الأصلي وجرّب إزالة قيد المعرّف غير الفارغ، أو إزالة فحص العدد الصحيح الآمن، أو استخدام Number(quantity) في التحقق دون تحويل القيمة الأصلية. قارن أي تغييرات يرفضها المترجم وأيها تمر بالترجمة لكن يفشل اختبار التشغيل. لا تصلح الفحص بتغيير نوع النتيجة إلى any.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi> اكتب قيود العقد ومصدر كل قيد، وأمر فحص المترجم، ونتيجة حالات الفحص السلبية والإيجابية الفعلية. لا تعتبر نجاح tsc دليلًا كافيًا على دالة Guard أنشأها AI. لم يُنفّذ API أو واجهة متصفح أو تحقق صلاحيات حقيقي.</p>
    <a href="#ts-runtime-input-example" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">ارجع لفحص البطاقة عند حد البيانات</a>
    <!-- reader-example-return:ts-predicate-contract-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-optional-patch-proof">
    <h4 id="ts-optional-patch-proof" class="text-lg font-black">مختبر TypeScript: حقل غائب، null، ولا نص فارغ؟</h4>
    <p class="mt-2 leading-7">خلّينا نفترض عقدًا تدريبيًا لعرض معاينة تعديل جزئي لملاحظة موجودة: القيمة القديمة <bdi dir="ltr"><code>"checked"</code></bdi>. إذا ما أرسل العميل الحقل، نحافظ عليها. إذا أرسل null صراحةً، نمسح الملاحظة في المعاينة. نص غير فارغ يستبدلها، ونرفض النص الفارغ وبقية القيم. هذا قرار المثال فقط، مش قاعدة كل API أو BorrowHub.</p>
    <div class="grid gap-2 sm:grid-cols-2 mt-3 text-sm leading-7">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>في نوع TypeScript</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">note?: string | null</pre><p>اختياري يعني السماح بغياب الحقل. مع strict وexactOptionalPropertyTypes لا يسمح هذا النوع بإسناد undefined صراحةً إلى الحقل. القراءة منه تظل قد تعطي undefined إذا غاب.</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>في نص JSON</strong><pre dir="ltr" class="whitespace-pre-wrap break-words text-left">{}
{"note":null}</pre><p>الأول لا يحتوي الحقل، والثاني يرسله صراحةً. JSON.stringify لكائن يحوي note: undefined يحذف الحقل؛ لا يرسل null تلقائيًا.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>note_patch_lab.ts</code></bdi> في مجلد تدريب مستقل فيه Node.js وTypeScript مثبت محليًا. شغّل أمر التحقق والإخراج ثم شغّل الملف الناتج فقط إذا نجح التحقق. لا تحتاج API أو قاعدة بيانات.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --exactOptionalPropertyTypes --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out note_patch_lab.ts
node out/note_patch_lab.js</pre>
    <p class="mt-2 text-sm leading-7">السطر الذي يحمل <code dir="ltr">@ts-expect-error</code> اختبار سلبي للمترجم فقط، وليس نصيحة لتجاوز الخطأ في تطبيقك. إذا فحصت الملف بدون الخيار exactOptionalPropertyTypes مع إبقاء strict، تتوقع أن يبلغ المترجم أن التوجيه غير مستخدم في هذه العينة. لا تعتبر إخراج JavaScript قديمًا بعد فشل التحقق دليل نجاح جديد.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · note_patch_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر الحقل الاختياري">نسخ الكود</button></div>
      <pre class="code-content"><code>// Synthetic note preview, not a request or database write.
type NotePatch = { note?: string | null };
const omitted: NotePatch = {};
const clear: NotePatch = { note: null };
const replace: NotePatch = { note: "ready" };

// Negative compiler test ONLY: do not suppress this in application code.
// @ts-expect-error exactOptionalPropertyTypes disallows explicit undefined.
const invalidSender: NotePatch = { note: undefined };

type Result = { kind: string; note: string | null };

function preview(raw: string, current: string | null): Result {
  let input: unknown;
  try {
    input = JSON.parse(raw);
  } catch {
    return { kind: "INVALID_JSON", note: current };
  }
  if (input === null || typeof input !== "object" || Array.isArray(input) ||
      Object.keys(input).some(key =&gt; key !== "note")) {
    return { kind: "REJECT", note: current };
  }
  if (!Object.hasOwn(input, "note")) {
    return { kind: "UNCHANGED", note: current };
  }
  if (!("note" in input)) throw new Error("unexpected fixture");
  const value = input.note;
  if (value === null) return { kind: "CLEAR", note: null };
  if (typeof value === "string" &amp;&amp; value.trim() !== "") {
    return { kind: "REPLACE", note: value };
  }
  return { kind: "REJECT", note: current };
}

const current = "checked";
const cases: [string, string, Result][] = [
  ["omitted", JSON.stringify(omitted), { kind: "UNCHANGED", note: current }],
  ["clear", JSON.stringify(clear), { kind: "CLEAR", note: null }],
  ["replace", JSON.stringify(replace), { kind: "REPLACE", note: "ready" }],
  ["undefined sender", JSON.stringify(invalidSender), { kind: "UNCHANGED", note: current }],
  ["blank", '{"note":""}', { kind: "REJECT", note: current }],
  ["whitespace note", '{"note":"   "}', { kind: "REJECT", note: current }],
  ["wrong type", '{"note":3}', { kind: "REJECT", note: current }],
  ["unknown field", '{"status":"approved"}', { kind: "REJECT", note: current }],
  ["null body", "null", { kind: "REJECT", note: current }],
  ["array body", "[]", { kind: "REJECT", note: current }],
  ["empty body", "", { kind: "INVALID_JSON", note: current }],
  ["malformed object", '{"note":null,}', { kind: "INVALID_JSON", note: current }],
  ["trailing garbage", '{"note":"ready"}x', { kind: "INVALID_JSON", note: current }],
];
for (const [name, raw, expected] of cases) {
  const actual = preview(raw, current);
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error(name);
  console.log(name, raw, actual.kind, JSON.stringify(actual.note));
}

// Independent sender experiment: ordinary synthetic objects, no transport.
function encodeNotePatch(input: Record&lt;string, unknown&gt;): string | null {
  if (Object.keys(input).some(key =&gt; key !== "note")) return null;
  if (!Object.hasOwn(input, "note")) return JSON.stringify({});
  const value = input.note;
  if (value !== null &amp;&amp; (typeof value !== "string" || !value.trim())) return null;
  // Construct the permitted body; only explicit null requests clearing.
  return JSON.stringify({ note: value });
}

const senderCases: [string, Record&lt;string, unknown&gt;, string, string | null, Result][] = [
  ["NaN", { note: NaN }, '{"note":null}', null, { kind: "CLEAR", note: null }],
  ["Infinity", { note: Infinity }, '{"note":null}', null, { kind: "CLEAR", note: null }],
  ["negative Infinity", { note: -Infinity }, '{"note":null}', null, { kind: "CLEAR", note: null }],
  ["explicit undefined", { note: undefined }, "{}", null, { kind: "UNCHANGED", note: current }],
  ["finite numeric", { note: 3 }, '{"note":3}', null, { kind: "REJECT", note: current }],
  ["blank text", { note: " " }, '{"note":" "}', null, { kind: "REJECT", note: current }],
  ["extra field", { status: "approved" }, '{"status":"approved"}', null, { kind: "REJECT", note: current }],
  ["explicit null", { note: null }, '{"note":null}', '{"note":null}', { kind: "CLEAR", note: null }],
  ["omitted", {}, "{}", "{}", { kind: "UNCHANGED", note: current }],
  ["valid text", { note: "ready" }, '{"note":"ready"}', '{"note":"ready"}', { kind: "REPLACE", note: "ready" }],
];
for (const [name, input, rawExpected, permitted, expected] of senderCases) {
  const raw = JSON.stringify(input);
  const naive = preview(raw, current);
  const encoded = encodeNotePatch(input);
  if (raw !== rawExpected || JSON.stringify(naive) !== JSON.stringify(expected) ||
      encoded !== permitted) throw new Error("sender " + name);
  const guarded = encoded === null ? null : preview(encoded, current);
  if (guarded !== null &amp;&amp; JSON.stringify(guarded) !== JSON.stringify(expected)) {
    throw new Error("guarded preview " + name);
  }
  console.log("sender", name, raw, "naive=" + naive.kind,
    "guarded=" + (guarded === null ? "BLOCKED" : guarded.kind));
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج المعاينة الثلاث عشرة</summary>
      <ul class="mt-2 space-y-2 text-sm leading-7">
        <li><bdi dir="ltr"><code>omitted {} → UNCHANGED "checked"</code></bdi> · إبقاء القيمة القديمة.</li>
        <li><bdi dir="ltr"><code>clear → CLEAR null</code></bdi> · قيمة null صريحة حسب العقد.</li>
        <li><bdi dir="ltr"><code>replace → REPLACE "ready"</code></bdi> · معاينة استبدال النص.</li>
        <li><bdi dir="ltr"><code>undefined sender {} → UNCHANGED</code></bdi> · JSON.stringify حذف الحقل؛ السطر غير الصالح ساكنًا تم وضعه فقط ضمن اختبار سلبي.</li>
        <li><bdi dir="ltr"><code>blank / whitespace note / wrong type / unknown field / null body / array body → REJECT</code></bdi> · النص صالح نحويًا، لكن القيم أو شكل الجسم لا تطابق العقد؛ تبقى الملاحظة القديمة.</li>
        <li><bdi dir="ltr"><code>empty body / malformed object / trailing garbage → INVALID_JSON</code></bdi> · التحليل نفسه فشل، فلا نعتبر الحقل غائبًا أو نطبق مسحًا أو استبدالًا من نص جزئي. الجسم الفارغ غير الكائن الفارغ {}.</li>
      </ul>
      <p class="mt-2 leading-7">فحص المترجم وفحص القيمة المستلمة دليلان منفصلان. العقد هنا يسمح بالقيمة null فقط لمسح الملاحظة. لا تحوّل الحقل الغائب إلى null أو الصفر كي تمر الأنواع.</p>
    </details>
    <p class="mt-3 leading-7"><strong>تجربة مستقلة قبل التسلسل: null لم تُكتب صراحةً!</strong> الكائن المحلي الذي يحتوي note: NaN أو Infinity أو -Infinity يخالف عقد الملاحظة، لكن <bdi dir="ltr"><code>JSON.stringify</code></bdi> يحوّل قيمة العدد غير المحدود أو غير الرقمي إلى null في نص JSON. المعاينة المستلمة وحدها لا تستطيع تمييز null الصريحة من القيمة التي فقدت معناها أثناء التسلسل؛ في العقد التدريبي قد يتحول الرقم غير الصالح إلى مسح. كذلك undefined الصريحة تُحذف وتبدو كحقل غائب. لا تخترع قصد المستخدم من النص الناتج.</p>
    <p class="mt-2 leading-7">نفحص في الحالة الثانية الكائنات التدريبية العادية قبل التسلسل، ونبني الجسم من الحقل المسموح فقط. القيم غير الصالحة محجوبة (<bdi dir="ltr">BLOCKED</bdi>) دون تشغيل معاينة طلب لها، أما null الصريحة والنص الصحيح والغياب المقصود فتظل معانيها كما هي. هذا لا يلغي حاجة الخادم للتحقق من الجسم المستلم أو الصلاحية؛ لا يختبر كائنات لها سلوك تسلسل مخصص أو أي إرسال فعلي. جرّب حذف فحص نوع قيمة المرسل؛ يفشل اختبار NaN قبل التسلسل.</p>
    <p class="mt-3 leading-7">وثّق معنى الغياب والمسح والاستبدال والرفض في عقد مشروعك قبل تنفيذ التعديل. المقطع يفصل خطأ التحليل عن رفض عقد القيمة في معاينة محلية؛ نجاح JSON.parse لا يثبت صحة العقد أو تفرد مفاتيح النص الخام. لا يثبت HTTP أو مصادقة أو حفظًا أو تحقق التزامن. <a href="#ts-runtime-input-example" class="inline-flex min-h-[44px] items-center font-bold underline">راجع فحص البيانات وقت التشغيل</a>.</p>
    <!-- reader-example-return:ts-optional-patch-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-status-map-proof">
    <h4 id="ts-status-map-proof" class="text-lg font-black">مختبر TypeScript: أضفنا حالة جديدة للعقد، هل شاشة العرض تغطيها؟</h4>
    <p class="mt-2 leading-7">لنفترض نفس الاتحاد التوضيحي بأربع حالات: <bdi dir="ltr">draft, submitted, accepted, cancelled</bdi>، وليس حالات الاستعارة المعتمدة في BorrowHub. لكل حالة نريد نصًا واضحًا في الواجهة. لو أُضيفت حالة خامسة للعقد بعد موافقة صاحب القرار، يجب أن يكشف المترجم خريطة العرض الناقصة. وفي النسخة القديمة من الواجهة قد يصل JSON يحتوي حالة لم تُعرف وقت بنائها، فلا يجوز إظهارها على أنها Draft.</p>
    <p class="mt-2 leading-7">هنا <bdi dir="ltr"><code>satisfies Record&lt;Status, string&gt;</code></bdi> يفحص أن كائن الخريطة الثابت يغطي كل الحالات المعلنة بالنوع. أما فحص القيمة القادمة وقت التشغيل فيستخدم <bdi dir="ltr"><code>Object.hasOwn</code></bdi> للتأكد أن اسم الحالة مفتاح فعلي في الخريطة، مش خاصية موروثة مثل constructor. الناتج null يعني «حالة عرض غير معروفة»، لا حالة عمل جديدة. هذا الفحص يعتمد على أن مفاتيح الخريطة تطابق العقد فعلًا؛ عندما نستلم خريطة من وحدة أخرى، قد تكون فيها مفاتيح إضافية. نختبر ذلك بعينة مستقلة.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>status_labels_lab.ts</code></bdi> داخل مجلد تدريب مستقل فيه TypeScript وNode.js مثبتان محليًا. شغّل الأمرين بالترتيب، ولا تستخدم JavaScript قديمًا إذا فشل التحقق. لا API أو شبكة أو قاعدة بيانات.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out status_labels_lab.ts
node out/status_labels_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · status_labels_lab.ts · exhaustive labels</span><button class="copy-btn" type="button" aria-label="نسخ مختبر خريطة الحالات">نسخ الكود</button></div>
      <pre class="code-content"><code>// Synthetic display contract; not the BorrowHub workflow.
type Status = "draft" | "submitted" | "accepted" | "cancelled";
const labels = {
  draft: "Draft",
  submitted: "Submitted",
  accepted: "Accepted",
  cancelled: "Cancelled",
} satisfies Record&lt;Status, string&gt;;

function isStatus(value: unknown): value is Status {
  return typeof value === "string" &amp;&amp; Object.hasOwn(labels, value);
}

function display(raw: string): string | null {
  const value: unknown = JSON.parse(raw); // valid JSON fixtures only
  return isStatus(value) ? labels[value] : null;
}

const cases: [string, string, string | null][] = [
  ["draft", '"draft"', "Draft"],
  ["submitted", '"submitted"', "Submitted"],
  ["accepted", '"accepted"', "Accepted"],
  ["cancelled", '"cancelled"', "Cancelled"],
  ["new status", '"paused"', null],
  ["constructor", '"constructor"', null],
  ["toString", '"toString"', null],
  ["null", "null", null],
  ["object", '{"status":"draft"}', null],
];
for (const [name, raw, expected] of cases) {
  const actual = display(raw);
  if (actual !== expected) throw new Error(name);
  console.log(name, actual === null ? "UNKNOWN" : actual);
}

// Independent fixture: fixed contract, imported map has extra data.
const contract = ["draft", "submitted", "accepted", "cancelled"] as const;
type ContractStatus = typeof contract[number];
const imported = { ...labels, preview: "Preview" };
const checked = imported satisfies Record&lt;ContractStatus, string&gt;;

// Deliberately wrong: coverage does not mean exactly these keys.
function isMapStatus(value: unknown): value is ContractStatus {
  return typeof value === "string" &amp;&amp; Object.hasOwn(checked, value);
}
function isContractStatus(value: unknown): value is ContractStatus {
  return typeof value === "string" &amp;&amp; contract.some(name =&gt; name === value);
}
function contractDisplay(value: unknown): string | null {
  return isContractStatus(value) ? checked[value] : null;
}
const membershipCases = [
  ["draft", "draft", [true, true, "Draft"]],
  ["preview", "preview", [true, false, null]],
  ["constructor", "constructor", [false, false, null]],
  ["null", null, [false, false, null]],
] as const;
for (const [name, value, expected] of membershipCases) {
  const observed = [isMapStatus(value), isContractStatus(value), contractDisplay(value)];
  if (JSON.stringify(observed) !== JSON.stringify(expected)) {
    throw new Error("contract membership " + name);
  }
  console.log("membership", name, JSON.stringify(observed));
}</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج وكيف يتغيّر فحص المترجم</summary>
      <ul class="mt-3 space-y-2 text-sm leading-7">
        <li>في النسخة الأولى: الحالات الأربع لها نصوصها الصحيحة؛ paused وconstructor وtoString وnull وكائن status غير صالح لهذا العقد كلها UNKNOWN.</li>
        <li>في نسخة مستقلة من الملف، أضف <bdi dir="ltr"><code>| "paused"</code></bdi> إلى تعريف Status فقط. شغّل المترجم في مجلد إخراج جديد. يتوقع أن يفشل لأن الخريطة لا تحتوي paused. لا تشغيل لملف قديم عند الفشل.</li>
        <li>إذا كان القرار التدريبي يقبل الحالة الجديدة، أضف <bdi dir="ltr"><code>paused: "Paused"</code></bdi> إلى الخريطة، وعدّل توقع حالة new status إلى <bdi dir="ltr"><code>"Paused"</code></bdi>. أعد التحقق والتشغيل: الخريطة الجديدة تغطي الحالات الخمس، لكن constructor وtoString ما زالتا UNKNOWN.</li>
        <li>إذا استبدلت فحص المفتاح الفعلي بـ <bdi dir="ltr"><code>value in labels</code></bdi> في النسخة الأولى، قد يمر المترجم رغم قبول خاصية موروثة. اختبار constructor يلتقط الخلل عند التشغيل. أعد النسخة الأصلية.</li>
      </ul>
      <div class="mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
        <strong>تغطية الخريطة لا تعني حصر المفاتيح.</strong>
        <p>في عينة مستقلة ذات عقد من أربع قيم ثابتة، الخريطة المستوردة تحتوي preview زيادةً عن العقد. التعبير satisfies يقبل المتغير لأنه يوفر الحقول المطلوبة، لكنه لا يحذف المفتاح الإضافي. اختبار Object.hasOwn يرجع true للمفتاح الحقيقي preview؛ لذلك Type Guard الذي يستنتج حالة العقد من الخريطة غير صحيح هنا رغم نجاح المترجم.</p>
        <p>نشتق ContractStatus من قائمة العقد الثابتة نفسها ونفحص العضوية فيها قبل اختيار نص العرض: draft يرجع [true,true,"Draft"]، وpreview يرجع [true,false,null]، أما constructor وnull فلا يجتازان أي فحص. لا نشتق العقد من الخريطة المستوردة لمجرد أنها تغطيه.</p>
      </div>
      <p class="mt-3 leading-7">دليل المترجم هنا يخص اكتمال خريطة ثابتة لعقد محدد؛ ودليل التشغيل يخص حالات JSON الصالحة نحويًا المذكورة والعينة المحلية ذات المفتاح الإضافي فقط. لا يثبت تغطية انتقالات الحالة أو صلاحيات المستخدمين أو وصول API حقيقي. لا تضف paused إلى مشروعك لمجرد أنها موجودة في هذا التدريب.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi> وثّق الحالات من مصدر العقد ونسخته، وخريطة العرض وفحص المترجم، وماذا يرى المستخدم عند قيمة مجهولة من نسخة أقدم أو أحدث. افحص عرض كل حالة في React وربطها بالعقد في خطوة مستقلة. <a href="#ts-runtime-input-example" class="inline-flex min-h-[44px] items-center font-bold underline">ارجع لفحص بيانات البطاقة وقت التشغيل</a>.</p>
    <!-- reader-example-return:ts-status-map-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-object-projection-proof">
    <h4 id="ts-object-projection-proof" class="text-lg font-black">مختبر TypeScript: النوع يذكر حقلين، ليش JSON فيه ثلاثة؟</h4>
    <p class="mt-2 leading-7">في شاشة تدريبية نفترض بطاقة تحتاج <bdi dir="ltr">id</bdi> و<bdi dir="ltr">name</bdi> فقط. عند إسناد متغير يحوي هذين الحقلين وحقلًا إضافيًا لنوع البطاقة، قد يقبل المترجم الإسناد لأن شكل المتغير يلبّي المطلوب. هذا التوافق البنيوي <bdi dir="ltr">(structural typing)</bdi> لا يحذف الخصائص من الكائن أثناء التشغيل. كذلك <bdi dir="ltr"><code>satisfies</code></bdi> يتحقق من التوافق دون أن ينسخ أو يصفّي الكائن.</p>
    <p class="mt-2 leading-7">نقارن ثلاثة أساليب: إسناد بنوع أضيق، تحقق satisfies، وإنشاء كائن جديد بالحقول المطلوبة صراحةً. ثم نحول كل واحد إلى نص JSON ونقارن النص كاملًا. الحقل الإضافي والقيم مصطنعة بالكامل، لا أسرار أو بيانات مستخدمين ولا متطلبات جديدة لـ BorrowHub. انسخ إلى <bdi dir="ltr"><code>card_projection_lab.ts</code></bdi> في مجلد تدريب مستقل فيه TypeScript وNode.js مثبتان محليًا. استخدم مجلد إخراج جديد في كل محاولة، وشغّل Node فقط إذا نجح المترجم.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-projection card_projection_lab.ts
node out-projection/card_projection_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · card_projection_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حقول كائن TypeScript">نسخ الكود</button></div>
      <pre class="code-content"><code>type Card = { id: string; name: string };
const full = { id: "BH-01", name: "Meter", internalNote: "TRAINING-ONLY" };

// Structural compatibility does not remove other own properties.
const annotated: Card = full;
const checked = full satisfies Card;
const explicit: Card = { id: full.id, name: full.name };

// In a separate copy, uncomment to see the excess-property diagnostic.
// const direct: Card = { id: "BH-01", name: "Meter", internalNote: "TRAINING-ONLY" };

if (annotated !== full || checked !== full || explicit === full) {
  throw new Error("object identity");
}
console.log("annotated and satisfies refer to original: true");

const fullJson = '{"id":"BH-01","name":"Meter","internalNote":"TRAINING-ONLY"}';
const cardJson = '{"id":"BH-01","name":"Meter"}';
const cases: [string, Card, string][] = [
  ["annotated", annotated, fullJson],
  ["satisfies", checked, fullJson],
  ["projected", explicit, cardJson],
];
for (const [label, value, expected] of cases) {
  const actual = JSON.stringify(value);
  if (actual !== expected) throw new Error(label + ": " + actual);
  console.log(label + ": " + actual);
}
console.log("Synthetic objects only; API and permissions NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف أي حقول تظهر في JSON رغم نجاح المترجم</summary>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>إسناد النوع وsatisfies</strong><p>كلاهما يشير للكائن الأصلي. JSON الفعلي يحتوي الحقول الثلاثة، ومنها <bdi dir="ltr">internalNote: TRAINING-ONLY</bdi> رغم أن Card يصف حقلين.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>كائن جديد بالحقول المحددة</strong><p>JSON يحتوي <bdi dir="ltr">id: BH-01</bdi> و<bdi dir="ltr">name: Meter</bdi> فقط؛ هوية الكائن مختلفة ولم تُحذف الخصائص من المصدر.</p></div>
      </div>
      <p class="mt-2 leading-7">افتح التعليق عن سطر <bdi dir="ltr"><code>const direct: Card = …</code></bdi> في نسخة مستقلة؛ يتوقع أن يرفض المترجم خاصية زائدة في object literal مكتوب مباشرة. لا تشغّل ملف إخراج قديم. في نسخة أخرى، أعد التعليق وغيّر تعريف <bdi dir="ltr">explicit</bdi> إلى <bdi dir="ltr"><code>const explicit: Card = { ...full };</code></bdi>. الترجمة تنجح لكن فحص JSON يفشل؛ الانتشار ينسخ الحقول الإضافية كذلك.</p>
    </details>
    <p class="mt-2 leading-7"><strong>سجّل دليلك:</strong> في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi> اكتب الحقول التي تحتاجها نقطة حدود واحدة ومصدرها. افصل بين توافق النوع وفحص جسم JSON الفعلي، وافحص أسماء الحقول وقيمها، لا عددها فقط. لا تعتمد على النوع أو إخفاء الحقل في واجهة لحماية معلومات حساسة: إذا وصل الحقل إلى المتصفح فقد وصل بالفعل، وتصفيته لاحقًا ليست دليل صلاحيات. هذا مختبر كائنات محلية فقط؛ لا يتحقق من صحة مدخل مجهول أو HTTP أو صلاحيات API أو تخزين.</p>
    <a href="#ts-runtime-input-example" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">راجع فحص شكل البيانات الواردة</a>
    <!-- reader-example-return:ts-object-projection-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-indexed-lookup-proof">
    <h4 id="ts-indexed-lookup-proof" class="text-lg font-black">مختبر TypeScript: معرّف نصي، هل السجل موجود فعلًا؟</h4>
    <p class="mt-2 leading-7">قد تكتب <bdi dir="ltr"><code>Record&lt;string, Card&gt;</code></bdi> لقاموس فيه بطاقتان فقط. النوع يصف وصولًا بمفتاح نصي، لكن لا ينشئ بطاقة لكل نص ممكن. إذا جاء معرّف من مسار الشاشة مثل C غير موجود، قد يوافق المترجم مع strict وحده على قراءة <bdi dir="ltr"><code>table[id].name</code></bdi>، ثم يفشل الوصول في JavaScript. خيار <bdi dir="ltr"><code>noUncheckedIndexedAccess</code></bdi> يضيف احتمال undefined في الوصول غير المضمون، لكن لا يفحص بيانات API ولا يخلق السجل.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>A موجودة، الكمية صفر</strong><p class="mt-1 text-sm leading-7">سجل معروف وقيمته 0. اعرض الحالة الموجودة وفق العقد.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>C غير موجودة في القاموس</strong><p class="mt-1 text-sm leading-7">لا يوجد سجل لهذه الهوية في العينة. لا تخترع بطاقة بكمية صفر أو تدّعي أن السجل غير موجود في الخادم.</p></div>
    </div>
    <p class="leading-7">نستخدم <bdi dir="ltr"><code>Map.get</code></bdi> لبحث قد يفشل: مع strictNullChecks (ضمن strict) النتيجة قد تكون Card أو undefined. ثم نرجع union باسم الحالة <bdi dir="ltr">found</bdi> أو <bdi dir="ltr">missing</bdi>. بيانات العينة معروفة وصالحة ومؤلفة محليًا، وهي ليست بيانات مستخدمين ولا سياسة وصول. مفتاح مثل <bdi dir="ltr">toString</bdi> ليس سجلًا في Map إلا إذا أضفته فعلًا. جرّب أيضًا الفرق بين خاصية موروثة من Object.prototype وخاصية نصية يملكها كائن السجلات نفسه؛ فحص in وحده قد يعطي true عند الغياب.</p>
    <p class="mt-3 leading-7">انسخ إلى <bdi dir="ltr"><code>indexed_lookup_lab.ts</code></bdi> في مجلد تدريب مستقل فيه TypeScript وNode.js مثبتان محليًا. شغّل المترجم بالخيار الإضافي المذكور ثم Node إذا نجحت الترجمة. استخدم مجلد إخراج جديد في كل تجربة ولا تشغّل ناتجًا قديمًا.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --noUncheckedIndexedAccess --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-index indexed_lookup_lab.ts
node out-index/indexed_lookup_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · indexed_lookup_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر معرّف TypeScript المفقود">نسخ الكود</button></div>
      <pre class="code-content"><code>type Card = { id: string; name: string; quantity: number };
const table: Record&lt;string, Card&gt; = {
  A: { id: "A", name: "Camera", quantity: 0 },
  B: { id: "B", name: "Tripod", quantity: 3 },
};

function unsafeName(id: string): string {
  // @ts-expect-error Intentional counterexample with noUncheckedIndexedAccess.
  return table[id].name;
}

const byId = new Map(Object.entries(table));
type Lookup =
  | { kind: "found"; id: string; quantity: number }
  | { kind: "missing"; id: string };

function lookup(id: string): Lookup {
  const card = byId.get(id);
  if (card === undefined) return { kind: "missing", id };
  return { kind: "found", id: card.id, quantity: card.quantity };
}

try {
  unsafeName("C");
  throw new Error("missing lookup should throw");
} catch (error) {
  if (!(error instanceof TypeError)) throw error;
  console.log("unsafe-missing TypeError");
}

const cases: [string, Lookup][] = [
  ["A", { kind: "found", id: "A", quantity: 0 }],
  ["B", { kind: "found", id: "B", quantity: 3 }],
  ["C", { kind: "missing", id: "C" }],
  ["toString", { kind: "missing", id: "toString" }],
];
for (const [id, expected] of cases) {
  const actual = lookup(id);
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(id + ": " + JSON.stringify(actual));
  }
  console.log(id, JSON.stringify(actual));
}
// Ordinary object lookup can resolve inherited properties.
for (const [id, expected] of [["toString", "toString"], ["constructor", "Object"]] as const) {
  const observed = unsafeName(id);
  if (!(id in table) || Object.hasOwn(table, id) || observed !== expected) {
    throw new Error("inherited: " + id);
  }
  console.log(id, "in=true; own=false; unsafe name=" + observed);
}

// Own membership plus an explicit undefined check for this known fixture.
function ownLookup(source: Record&lt;string, Card&gt;, id: string): Lookup {
  const row = source[id];
  if (!Object.hasOwn(source, id) || row === undefined) {
    return { kind: "missing", id };
  }
  return { kind: "found", id: row.id, quantity: row.quantity };
}

for (const id of ["A", "C", "toString", "constructor"]) {
  const result = ownLookup(table, id);
  const expected = lookup(id);
  if (JSON.stringify(result) !== JSON.stringify(expected)) {
    throw new Error("own membership: " + id);
  }
}
console.log("own membership matches Map for A, C, toString, constructor");

// Independent fixture: toString is a legitimate own record ID here.
const special: Record&lt;string, Card&gt; = {
  ["toString"]: { id: "toString", name: "Special", quantity: 7 },
};
const own = ownLookup(special, "toString");
const mapped = new Map(Object.entries(special)).get("toString");
if (JSON.stringify(own) !== '{"kind":"found","id":"toString","quantity":7}' ||
    mapped?.id !== "toString" || mapped.quantity !== 7) {
  throw new Error("own special ID");
}
console.log("own toString:", JSON.stringify(own));

// Independent registry contract: a registered ID can lack a loaded card.
const registry = new Map&lt;string, Card | undefined&gt;([
  ["A", table.A], ["B", table.B], ["U", undefined],
]);
type RegistryLookup = Extract&lt;Lookup, { kind: "found" }&gt;
  | { kind: "registered-unread"; id: string }
  | { kind: "unregistered"; id: string };
function readRegistry(id: string): RegistryLookup {
  if (!registry.has(id)) return { kind: "unregistered", id };
  const row = registry.get(id);
  if (row === undefined) return { kind: "registered-unread", id };
  return { kind: "found", id: row.id, quantity: row.quantity };
}
function checkRegistry(label: string, id: string, expected: RegistryLookup) {
  const result = readRegistry(id);
  if (JSON.stringify(result) !== JSON.stringify(expected)) {
    throw new Error(label + ": " + JSON.stringify(result));
  }
  console.log(label, JSON.stringify(result));
}
// Both reads are undefined, but membership differs.
const sameValue = registry.get("U") === registry.get("C");
if (!sameValue || !registry.has("U") || registry.has("C")) {
  throw new Error("registry membership");
}
console.log("registry same value; U=true; C=false");
checkRegistry("registry U", "U", { kind: "registered-unread", id: "U" });
checkRegistry("registry C", "C", { kind: "unregistered", id: "C" });
checkRegistry("registry A", "A", { kind: "found", id: "A", quantity: 0 });
checkRegistry("registry B", "B", { kind: "found", id: "B", quantity: 3 });
// Serialize the same known in-memory registry before loading U.
// These are local JSON snapshots, not a generic import/restore function.
const direct = JSON.stringify(registry);
if (direct !== "{}") throw new Error("direct map wire");
console.log("direct Map JSON", direct);

// Object.fromEntries retains U as an own undefined property in memory,
// but default JSON serialization drops that property.
const objectRegistry = Object.fromEntries(registry);
if (!Object.hasOwn(objectRegistry, "U") || Object.hasOwn(objectRegistry, "C")) {
  throw new Error("object membership before JSON");
}
const objectWire = JSON.stringify(objectRegistry);
const objectRead: unknown = JSON.parse(objectWire);
if (objectRead === null || typeof objectRead !== "object" ||
    Array.isArray(objectRead) || Object.hasOwn(objectRead, "U") ||
    JSON.stringify(Object.keys(objectRead)) !== '["A","B"]') {
  throw new Error("object wire membership");
}
console.log("object JSON keys A,B; U omitted");

// An entries array retains the position, but undefined becomes null.
const entriesWire = JSON.stringify([...registry]);
const entriesRead: unknown = JSON.parse(entriesWire);
if (!Array.isArray(entriesRead) || entriesRead.length !== 3 ||
    JSON.stringify(entriesRead[2]) !== '["U",null]') {
  throw new Error("entries wire meaning");
}
console.log("entries JSON U", JSON.stringify(entriesRead[2]));

// Explicit display-status projection: no claim to restore full Cards.
const statusWire = JSON.stringify([...registry.keys()].map(readRegistry));
const statusRead: unknown = JSON.parse(statusWire);
const expectedStatus: RegistryLookup[] = [
  { kind: "found", id: "A", quantity: 0 },
  { kind: "found", id: "B", quantity: 3 },
  { kind: "registered-unread", id: "U" },
];
if (JSON.stringify(statusRead) !== JSON.stringify(expectedStatus)) {
  throw new Error("tagged status export");
}
if (!registry.has("U") || registry.get("U") !== undefined ||
    registry.has("C")) throw new Error("wire export changed registry");
console.log("tagged JSON", JSON.stringify(statusRead));
registry.set("U", { id: "U", name: "Microphone", quantity: 0 });
checkRegistry("registry filled U", "U", { kind: "found", id: "U", quantity: 0 });
registry.delete("U");
checkRegistry("registry removed U", "U", { kind: "unregistered", id: "U" });
console.log("Local objects only; API NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن فحص المترجم ونتيجة البحث</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>تعليق <bdi dir="ltr"><code>@ts-expect-error</code></bdi> مقصود لهذا السطر التدريبي فقط: نريد تشغيل المثال الخاطئ ومشاهدة TypeError. احذف التعليق من نسخة مستقلة، مع noUncheckedIndexedAccess، فيرفض المترجم الوصول المحتمل إلى undefined؛ لا تكتم التشخيص في كود التطبيق.</li>
        <li>في نسخة أخرى بدون التعليق وبدون الخيار الإضافي، قد يوافق strict على الوصول؛ لكن نفس تشغيل C يعطي TypeError. هذا فرق حقيقي بين فحص النوع وسلوك التنفيذ.</li>
        <li>في نفس الكائن، <bdi dir="ltr">toString</bdi> و<bdi dir="ltr">constructor</bdi> ليسا سجلين، لكن in يرجع true والقراءة الخاطئة تسترجع اسم الدالة الموروثة toString أو Object بدل أن تفشل. Object.hasOwn يرجع false، وفحص الملكية مع undefined يعطي نفس نتيجة Map لجميع المفاتيح المختبرة.</li>
        <li>في كائن تدريبي مستقل أضفنا سجلًا بمعرّف toString وكمية 7 كخاصية يملكها الكائن نفسه، فيجده الفحص وMap. لا تضع قائمة منع عشوائية للأسماء؛ اتبع عقد المعرّفات. Object.hasOwn لا يتحقق من نوع محتوى السجل أو صلاحيته؛ قيم العينة مؤلفة ومعروفة مسبقًا.</li>
        <li>عقد مستقل للتدريب: سجلنا المفتاح U بقيمة undefined عمدًا ولم نسجل C. كلاهما يرجع undefined مع Map.get، لكن Map.has يميّز الموجود من غير المسجل. U تعطي <bdi dir="ltr">registered-unread</bdi> أي مفتاح مسجل بلا بطاقة مقروءة، وC تعطي <bdi dir="ltr">unregistered</bdi> أي لم يدخل القاموس. فحص القيمة يبقى ضروريًا بعد فحص المفتاح. A كمية صفر موجودة، وبعد وضع بطاقة U بكمية صفر تصبح found؛ حذف المفتاح U محليًا يجعلها unregistered. هذه سياسة عينة ذاكرة وليست إثبات تحميل أو حذف على خادم. لو كان undefined غير مسموح كقيمة في عقدك، لا تحتاج هذا التقسيم الإضافي.</li>
        <li><strong>التصدير ليس القاموس نفسه:</strong> قبل تحميل U، في العينة الحالية <bdi dir="ltr"><code>JSON.stringify(registry)</code></bdi> يرجع <code dir="ltr">{}</code> رغم وجود ثلاثة مفاتيح. تحويل Map إلى كائن بـ Object.fromEntries يحفظ ملكية U في الذاكرة، لكن عند JSON تختفي الخاصية ذات undefined وتبقى A وB فقط. تحويلها إلى مصفوفة أزواج يحفظ موضع U لكنه يحول القيمة إلى <bdi dir="ltr"><code>["U",null]</code></bdi>؛ لا تستنتج أن null كانت القيمة الأصلية.</li>
        <li>لإخراج حالة العرض في العقد التدريبي، نصدّر قائمة حالات معلّمة صراحة: A موجودة بكمية صفر، B بكمية 3، وU مسجل بلا قراءة. C غير مسجل فلا يظهر في القائمة. نقرأ JSON الناتج ونقارنه بتوقع معروف مستقل، ونتحقق من بقاء القاموس كما هو. هذه لقطة حالات عرض محلية، لا تصدير Card كاملاً أو استيراد عام أو تحقق من ملف أرسله المستخدم. راجع <a href="https://tc39.es/ecma262/multipage/structured-data.html#sec-serializejsonobject" class="underline">تسلسل خصائص الكائن</a> و<a href="https://tc39.es/ecma262/multipage/structured-data.html#sec-serializejsonarray" class="underline">تسلسل عناصر المصفوفة</a> (تحتاج إنترنت).</li>
        <li>البحث الآمن: A تعطي <bdi dir="ltr">found</bdi> وكمية 0، B تعطي found وكمية 3، C وtoString تعطيان missing. لا نتيجة كمية عند الغياب؛ الغياب في قاموس العينة ليس 404 من خادم.</li>
      </ul>
      <p class="mt-2 leading-7">غيّر شرط الغياب بحيث يعامل كمية صفر كأنها سجل ناقص، أو ارجع found بكمية صفر عند الغياب؛ الترجمة وحدها لا تكشف هذين الخطأين السلوكيين، لكن حالات التشغيل تكشفهما. استعد الكود الأصلي.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi> وثّق خيارات المترجم الفعلية في مشروعك، وحالة الهوية الموجودة والمفقودة، وما يجب أن تعرضه الواجهة وفق العقد. فحص وجود سجل محلي لا يثبت حق المستخدم في قراءته أو وجوده في قاعدة البيانات؛ <bdi dir="ltr">API NOT RUN</bdi>.</p>
    <p class="mt-2"><a href="#ts-json-list-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع فحص شكل القائمة قبل البحث فيها</a></p>
    <!-- reader-example-return:ts-indexed-lookup-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-readonly-snapshot-proof">
    <h4 id="ts-readonly-snapshot-proof" class="text-lg font-black">مختبر TypeScript: readonly يعني إن الرقم القديم ما بيتغيّر؟</h4>
    <p class="mt-2 leading-7">قبل مراجعة بطاقة معدّة في مثال تدريبي، بدنا نحتفظ بكمية 2 عشان نقارنها بالتعديل اللاحق. <bdi dir="ltr"><code>Readonly&lt;Card&gt;</code></bdi> يمنع إسناد خصائص المستوى الأول عبر هذا النوع أثناء فحص المترجم، لكنه لا ينشئ نسخة ولا يجعل الكائن المتداخل غير قابل للتعديل. والانتشار <bdi dir="ltr"><code>{ ...current }</code></bdi> ينسخ المستوى الأول فقط.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>عرض للقراءة ونسخة سطحية</strong><p class="mt-1 text-sm leading-7">الكائن المتداخل stock مشترك. لو تغيّرت الكمية إلى 3، شو رح تشوف بالمراجعة؟</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>لقطة مستقلة للحقول المطلوبة</strong><p class="mt-1 text-sm leading-7">أنشئ stock جديدًا بالكمية الحالية. لا نعتمد على النوع وحده لحفظ رقم 2.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>readonly_snapshot_lab.ts</code></bdi> داخل مجلد تدريب مستقل فيه TypeScript وNode.js مثبتان محليًا. توقّع النتائج، ثم استخدم مجلد إخراج جديدًا وشغّل Node فقط عند نجاح الترجمة. لا شبكة أو API أو React؛ الكائنات اصطناعية.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-readonly readonly_snapshot_lab.ts
node out-readonly/readonly_snapshot_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · readonly_snapshot_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر اللقطة المستقلة">نسخ الكود</button></div>
      <pre class="code-content"><code>type Card = { id: string; stock: { quantity: number } };
type Snapshot = Readonly&lt;{ id: string; stock: Readonly&lt;{ quantity: number }&gt; }&gt;;

const current: Card = { id: "BH-01", stock: { quantity: 2 } };
const view: Readonly&lt;Card&gt; = current;
const shallow: Readonly&lt;Card&gt; = { ...current };
const frozen = Object.freeze({ ...current });
const snapshot: Snapshot = {
  id: current.id,
  stock: { quantity: current.stock.quantity },
};

if (false) {
  // @ts-expect-error Intentional readonly-property diagnostic.
  view.id = "BH-02";
  // @ts-expect-error Intentional nested readonly-property diagnostic.
  snapshot.stock.quantity = 99;
}

function check(label: string, actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(label + ": " + JSON.stringify(actual));
  }
  console.log(label, JSON.stringify(actual));
}

check("identity", [view === current, shallow === current,
  shallow.stock === current.stock, snapshot.stock === current.stock],
  [true, false, true, false]);

// Readonly&lt;Card&gt; is shallow; changing the nested stock is allowed.
view.stock.quantity = 3;
check("after view", [current.stock.quantity, view.stock.quantity,
  shallow.stock.quantity, frozen.stock.quantity, snapshot.stock.quantity],
  [3, 3, 3, 3, 2]);

// Object.freeze prevents a top-level property change, not a nested one.
check("frozen root", Reflect.set(frozen, "id", "BH-02"), false);
frozen.stock.quantity = 4;
check("after nested change", [current.stock.quantity,
  shallow.stock.quantity, frozen.stock.quantity, snapshot.stock.quantity],
  [4, 4, 4, 2]);
check("snapshot source", snapshot, { id: "BH-01", stock: { quantity: 2 } });

// Even nested readonly object properties do not forbid a writable alias.
const strictView: Snapshot = { id: "BH-03", stock: { quantity: 2 } };
const writableAlias: Card = strictView;
check("readonly alias", [writableAlias === strictView,
  writableAlias.stock === strictView.stock], [true, true]);
writableAlias.id = "BH-04";
writableAlias.stock.quantity = 7;
check("readonly changed via alias", strictView, { id: "BH-04", stock: { quantity: 7 } });

// Independently copy and freeze both known layers of this specific shape.
const frozenSnapshot: Snapshot = Object.freeze({
  id: "BH-05", stock: Object.freeze({ quantity: 2 }),
});
const frozenAlias: Card = frozenSnapshot;
check("frozen alias writes", [Reflect.set(frozenAlias, "id", "BH-06"),
  Reflect.set(frozenAlias.stock, "quantity", 7)], [false, false]);
check("frozen values", frozenSnapshot, { id: "BH-05", stock: { quantity: 2 } });

// A Map stores entries in internal state, not ordinary own properties.
const item: Card = { id: "BH-07", stock: { quantity: 2 } };
const cardsById = new Map&lt;string, Card&gt;([[item.id, item]]);
const mapView: ReadonlyMap&lt;string, Card&gt; = cardsById;
const copiedMap = new Map(mapView);
const frozenMap = Object.freeze(new Map(mapView));
// Independent snapshot of the exact key and quantity required by the review.
const snapshotRows = Object.freeze(Array.from(mapView, ([key, card]) =&gt;
  Object.freeze([key, card.stock.quantity] as const)));

if (false) {
  // @ts-expect-error Intentional readonly-map method diagnostic.
  mapView.set("BH-08", { id: "BH-08", stock: { quantity: 8 } });
}

check("map identities", [
  mapView === cardsById, copiedMap === cardsById,
  copiedMap.get(item.id) === item, frozenMap.get(item.id) === item,
], [true, false, true, true]);
item.stock.quantity = 9;
cardsById.set("BH-08", { id: "BH-08", stock: { quantity: 8 } });
check("map after source change", [
  mapView.size, copiedMap.size, frozenMap.size,
  mapView.get(item.id)?.stock.quantity,
  copiedMap.get(item.id)?.stock.quantity,
  frozenMap.get(item.id)?.stock.quantity,
], [2, 1, 1, 9, 9, 9]);

// The object is frozen, but Map.set still mutates its internal entries.
check("map frozen object", Object.isFrozen(frozenMap), true);
frozenMap.set("BH-09", { id: "BH-09", stock: { quantity: 3 } });
check("frozen map added", [frozenMap.has("BH-09"), cardsById.has("BH-09")],
  [true, false]);
check("tuple frozen layers", [
  Reflect.set(snapshotRows, "0", ["BH-08", 8]),
  Reflect.set(snapshotRows[0], "1", 9),
], [false, false]);
check("independent map review", snapshotRows, [["BH-07", 2]]);
console.log("Local objects only; React and API NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ما بقي من الكمية الأصلية</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>الهوية: view هو نفس current. shallow كائن جديد، لكن stock نفسه. snapshot فيه stock مستقل.</li>
        <li>عند تغيير الكمية عبر view، القيم بالترتيب المحدد في الكود هي <bdi dir="ltr">[3, 3, 3, 3, 2]</bdi>. نجاح الترجمة لا يضمن الاحتفاظ بالكمية القديمة.</li>
        <li><bdi dir="ltr"><code>Object.freeze</code></bdi> سطحي كذلك: رفض Reflect.set كتابة id في الكائن المجمّد، لكن الكمية المتداخلة تغيّرت إلى 4. اللقطة المستقلة بقيت 2.</li>
        <li>حالة منفصلة: نوع Snapshot يمنع الكتابة عبر strictView، لكن TypeScript في هذا الشكل البنيوي يسمح بإسناده إلى Card القابل للتعديل. المرجعان لنفس الكائن ونفس stock؛ تغيير id والكمية عبر writableAlias يغيّر القراءة عبر strictView إلى BH-04 و7. على لقطة مستقلة أخرى جمّدنا المستوى الخارجي وstock صراحةً، ورغم قبول إسنادها إلى Card، أعادت محاولتا Reflect.set قيمة false وبقيت BH-05 والكمية 2. هذا فحص تشغيل لهذين المستويين المحددين، لا قاعدة تجميد عميق عامة.</li>
        <li>تعليقات <bdi dir="ltr"><code>@ts-expect-error</code></bdi> داخل فرع لا يعمل موجودان لفحص تشخيص المترجم فقط. احذفهما من نسخة مستقلة، وتوقّع رفض الترجمة للخصائص readonly. لا تشغّل إخراجًا قديمًا. ثم جرّب في نسخة أخرى تغيير stock المستقل إلى <bdi dir="ltr"><code>stock: current.stock</code></bdi>؛ الترجمة تمر، لكن فحص الهوية يفشل.</li>
      </ul>
      <p class="mt-2 leading-7"><strong>حتى Map المجمّدة مش خريطة بيانات ثابتة:</strong> في عينة مستقلة تحتوي BH-07 بكمية 2، <code dir="ltr">ReadonlyMap</code> يمنع استدعاء set من هذا النوع عند الترجمة، لكنه يرى نفس خريطة الأصل. <code dir="ltr">new Map(view)</code> ينشئ خريطة ثانية لكنه يشارك كائن البطاقة. عندما تصبح الكمية 9 ويُضاف BH-08 في الأصل، يرى عرض القراءة إضافته فيصبح حجمه 2؛ الخريطتان المنسوختان حجمهما 1 لكن الكمية المشتركة 9 في الثلاث. حتى <code dir="ltr">Object.freeze(new Map(view))</code> يعطي true في Object.isFrozen، ثم تنجح set بإضافة BH-09 في تلك الخريطة وحدها: التجميد لا يمنع تعديل المدخلات الداخلية لـ Map.</p>
      <p class="mt-2 leading-7">للقطة المراجعة المطلوبة هنا ننسخ المفتاح والكمية العددية فقط إلى صف مستقل، ونجمّد كل صف وقائمة الصفوف، لا خريطة Map. محاولتا Reflect.set على القائمة والصف ترجعان false، وتبقى النتيجة <bdi dir="ltr">[["BH-07", 2]]</bdi> بعد تغييرات الأصل والخريطة. هذه لقطة محدودة بعقد التدريب ولا تشمل كل خصائص البطاقة. إذا كنت تحتاج بيانات متداخلة أو كائنات خاصة أخرى، صمّم نسخها وفحصها وفق معناها بدل افتراض أن Object.freeze تجميد لكل نوع.</p>
      <p class="mt-2 leading-7">عملنا لقطة للحقول المعروفة في العقد التدريبي ثم قارنا تجميد مستويين معروفين مع مرجع قابل للتعديل. النسخ المستقل يفصل اللقطة عن الأصل؛ التجميد يمنع تغيير خصائص المستوى المجمّد في هذه العينة. هذا ليس تجميدًا عميقًا عامًا لكل كائن، ولا حماية صلاحيات. لا تفترض أن كل كائن TypeScript يمكن نسخه بانتشار واحد.</p>
    </details>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> عند مراجعة نتيجة تعديل أو حفظ، حدّد القيم السابقة المطلوبة وانسخ الحقول المتداخلة التي تحتاجها بحسب عقدها. وثّق هوية الكائن والمخرجات قبل وبعد محاولة التعديل في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi>. نتيجة اللقطة المحلية لا تثبت بقاء البيانات على الخادم أو صحة تحديث React. إذا لم تشغّل الفحص سجّل «لم يُنفّذ».</p>
    <a href="#ts-object-projection-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">راجع الفرق بين النوع والكائن الجديد</a>
    <!-- reader-example-return:ts-readonly-snapshot-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-key-value-pair-proof">
    <h4 id="ts-key-value-pair-proof" class="text-lg font-black">مختبر TypeScript: نوع المفتاح صحيح، هل نوع القيمة يطابقه؟</h4>
    <p class="mt-2 leading-7">في معاينة تعديل معدّة، title نص وquantity عدد وlisted قيمة منطقية. لو كتبنا <bdi dir="ltr"><code>genericPair&lt;K extends keyof Fields&gt;(key: K, value: Fields[K])</code></bdi> قد يرفض المترجم تمرير quantity بنص عندما يكون K مفتاحًا واحدًا. لكن ماذا لو استنتج K اتحادًا من مفتاحين؟ نوع القيمة يصبح اتحادًا أيضًا، ولا تضمن العبارة أن القيمة توافق المفتاح الفعلي.</p>
    <p class="mt-2 leading-7">نقارن المفتاح والقيمة المستقلين مع اتحاد كائنات مترابطة (Mapped Discriminated Union): لكل مفتاح عضو له نوع قيمته الخاص، وعند switch يضيق النوع حسب key. نتحقق أيضًا من JSON عند دخوله المعاينة، لأن الاتحاد المترجم لا يفحص البيانات الخارجية تلقائيًا. العينة تفحص النوع والعدد المنتهي فقط؛ قواعد الكمية أو النص الأخرى يتفق عليها المشروع.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>key_value_pair_lab.ts</code></bdi> في مجلد مستقل فيه TypeScript 5.9 وNode.js 24 مثبتان محليًا. شغّل الناتج فقط بعد نجاح المترجم في مجلد إخراج جديد؛ تعليقات ts-expect-error اختبارات سلبية في فرع لا يُنفذ وليست إعفاءً من الفحص.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-pairs key_value_pair_lab.ts
node out-pairs/key_value_pair_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · key_value_pair_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر المفتاح والقيمة">نسخ الكود</button></div>
      <pre class="code-content"><code>type Fields = { title: string; quantity: number; listed: boolean };

function genericPair&lt;K extends keyof Fields&gt;(key: K, value: Fields[K]) {
  return { key, value };
}
function independent(key: "title" | "quantity", value: string | number) {
  return genericPair(key, value); // K is a union; correlation is lost.
}

type Change = {
  [K in keyof Fields]: { key: K; value: Fields[K] }
}[keyof Fields];

const base: Fields = { title: "Camera", quantity: 2, listed: true };
function preview(change: Change): Fields {
  switch (change.key) {
    case "title": return { ...base, title: change.value };
    case "quantity": return { ...base, quantity: change.value };
    case "listed": return { ...base, listed: change.value };
  }
}

function decode(raw: string): Change | null {
  let input: unknown;
  try { input = JSON.parse(raw); } catch { return null; }
  if (typeof input !== "object" || input === null || Array.isArray(input) ||
      !("key" in input) || !("value" in input) || Object.keys(input).length !== 2)
    return null;
  const { key, value } = input;
  if (key === "title" &amp;&amp; typeof value === "string") return { key, value };
  if (key === "quantity" &amp;&amp; typeof value === "number" &amp;&amp; Number.isFinite(value))
    return { key, value };
  if (key === "listed" &amp;&amp; typeof value === "boolean") return { key, value };
  return null;
}

function check(label: string, actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected))
    throw new Error(label + ": " + JSON.stringify(actual));
  console.log(label, JSON.stringify(actual));
}

const wrong = independent("quantity", "Camera");
check("generic union compiles", wrong, { key: "quantity", value: "Camera" });
check("explicit union compiles", genericPair&lt;"title" | "quantity"&gt;("title", 3),
  { key: "title", value: 3 });
check("wrong wire pair rejected", decode(JSON.stringify(wrong)), null);

// Compiler-only counterexamples; do not execute them.
if (false) {
  // @ts-expect-error literal quantity key requires a number.
  genericPair("quantity", "Camera");
  // @ts-expect-error mapped union rejects a mismatched key and value.
  preview({ key: "quantity", value: "Camera" });
  // @ts-expect-error independent union is not a correlated Change.
  preview(wrong);
}

const cases: [string, string, Fields | null][] = [
  ["quantity zero", '{"key":"quantity","value":0}', { ...base, quantity: 0 }],
  ["title text", '{"key":"title","value":"Tripod"}', { ...base, title: "Tripod" }],
  ["listed false", '{"key":"listed","value":false}', { ...base, listed: false }],
  ["quantity text", '{"key":"quantity","value":"2"}', null],
  ["title number", '{"key":"title","value":3}', null],
  ["unknown key", '{"key":"owner","value":"A"}', null],
  ["extra key", '{"key":"title","value":"Tripod","id":"R1"}', null],
  ["missing value", '{"key":"listed"}', null],
  ["nonfinite", '{"key":"quantity","value":1e400}', null],
];
for (const [label, raw, expected] of cases) {
  const change = decode(raw);
  const shown = change === null ? null : preview(change);
  check(label, shown, expected);
}
check("base unchanged", base, { title: "Camera", quantity: 2, listed: true });
console.log("Local previews only; HTTP, persistence and permissions NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتيجة المترجم والمعاينة</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>استدعاء independent يقبل quantity مع النص Camera، والتصريح باتحاد title وquantity صراحةً يقبل title مع العدد 3، رغم strict. كلا الزوجين لا يطابق عقد التعديل. نعرضهما كدليل ضعف النوع ولا نطبّقهما على السجل.</li>
        <li>عند إزالة تعليقات ts-expect-error من نسخة مستقلة، يرفض المترجم ثلاثة استدعاءات: مفتاح quantity الحرفي مع نص، وكائن Change غير متطابق، والزوج المستقل غير المترابط. لا تنتج ملفات JavaScript في المجلد الجديد بسبب noEmitOnError.</li>
        <li>المحلّل يتحقق من المفتاح والقيمة معًا: كمية صفر وعنوان Tripod وlisted=false معروفة وتنتج معاينات مستقلة. الكمية النصية والعنوان العددي والمفتاح المجهول والحقل الزائد والقيمة الغائبة والعدد غير المنتهي ترفض (null في عقد المعاينة). يبقى السجل الأساسي Camera/2/true دون تغيير.</li>
      </ol>
      <p class="mt-2 leading-7">نفس نوع المفتاح ونوع القيمة منفردين لا يثبت العلاقة بينهما. فحص مفاتيح الكائن بعد JSON.parse لا يختبر تكرار المفاتيح في النص الخام؛ راجع عقد API إذا كان ذلك مطلوبًا.</p>
    </details>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> وثّق الحالات الصحيحة وغير المتطابقة في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi>، وشغّل المترجم والاختبار التشغيلي منفصلين. لا تستخدم cast أو any لتجاوز الخطأ. لم يُفحص HTTP أو حفظ أو تفويض. <a href="#ts-optional-patch-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع الفرق بين غياب حقل التعديل وقيمته</a>.</p>
    <!-- reader-example-return:ts-key-value-pair-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-callback-parameter-proof">
    <h4 id="ts-callback-parameter-proof" class="text-lg font-black">مختبر TypeScript: هل callback الكاميرا يصلح لكل المعدّات؟</h4>
    <p class="mt-2 leading-7">بطاقة Camera عندها lens، وبطاقة Tripod عندها height. دالة عرض الكاميرا تفترض وجود lens؛ لكن قائمة المعدات قد ترسل أي نوع من الاتحاد <bdi dir="ltr"><code>Camera | Tripod</code></bdi>. إذا كان عقد المكوّن يطلب callback لكل المعدات، فهل يمكن تمرير معالج أضيق يقبل Camera فقط؟</p>
    <p class="mt-2 leading-7">مع TypeScript 5.9 وstrict، خيار strictFunctionTypes يفحص معاملات الدوال في المواضع المشمولة، لكن صياغة method لها استثناء (bivariance). نقارن تصريح <bdi dir="ltr"><code>label(item: Equipment): string</code></bdi> مع خاصية تحمل دالة <bdi dir="ltr"><code>label: (item: Equipment) =&gt; string</code></bdi>. توقّع الترجمة، ثم جرّب الكاميرا A والحامل B بالفعل. نجاح الترجمة ليس فحصًا لكل مدخل وقت التشغيل.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>callback_parameter_lab.ts</code></bdi> في مجلد مستقل فيه TypeScript وNode.js مثبتان محليًا. استخدم مجلد إخراج جديد وشغّل الناتج فقط عند نجاح الترجمة. الكائنان اصطناعيان؛ لا JSON وارد أو شبكة أو تخزين.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-parameter callback_parameter_lab.ts
node out-parameter/callback_parameter_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · callback_parameter_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مدخلات callback">نسخ الكود</button></div>
      <pre class="code-content"><code>type Camera = { id: string; kind: "camera"; lens: string };
type Tripod = { id: string; kind: "tripod"; height: number };
type Equipment = Camera | Tripod;

type MethodHandler = { label(item: Equipment): string };
type PropertyHandler = { label: (item: Equipment) =&gt; string };

const camera: Camera = { id: "A", kind: "camera", lens: "wide" };
const tripod: Tripod = { id: "B", kind: "tripod", height: 120 };
const cameraOnly = {
  label(item: Camera): string {
    return item.id + ":" + item.lens.toUpperCase();
  },
};

function check(label: string, actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(label + ": " + JSON.stringify(actual));
  }
  console.log(label, JSON.stringify(actual));
}

// Method parameter compatibility can accept a narrower handler under strict.
const methodHandler: MethodHandler = cameraOnly;
check("method camera", methodHandler.label(camera), "A:WIDE");
let runtimeFailure = false;
try {
  methodHandler.label(tripod);
} catch (error) {
  runtimeFailure = error instanceof TypeError;
}
check("method tripod TypeError", runtimeFailure, true);

// This property signature rejects the same narrowed handler at compile time.
if (false) {
  // @ts-expect-error Intentional narrow callback parameter diagnostic.
  const rejected: PropertyHandler = cameraOnly;
  void rejected;
}

// A callback for the whole list must handle both declared variants.
const fullHandler: PropertyHandler = {
  label: (item) =&gt; item.kind === "camera"
    ? cameraOnly.label(item)
    : item.id + ":" + String(item.height),
};
check("full list", [camera, tripod].map(item =&gt; fullHandler.label(item)),
  ["A:WIDE", "B:120"]);

// If the handler is deliberately camera-only, narrow the caller's input.
function cameraLabel(item: Equipment): string | null {
  if (item.kind !== "camera") return null;
  return cameraOnly.label(item);
}
check("camera-specific selection", [camera, tripod].map(cameraLabel),
  ["A:WIDE", null]);
check("inputs unchanged", [camera, tripod], [
  { id: "A", kind: "camera", lens: "wide" },
  { id: "B", kind: "tripod", height: 120 },
]);
console.log("Local typed objects only; JSON, API and authorization NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اكشف نتيجة المترجم والتشغيل لكل نوع</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>التعيين لصياغة MethodHandler يمر مع strict في هذه العينة. الكاميرا ترجع A:WIDE، أما الحامل B فيرفع TypeError لأن lens غير موجود أصلًا.</li>
        <li>التعيين لصياغة PropertyHandler في فرع لا يعمل عليه تعليق <bdi dir="ltr"><code>@ts-expect-error</code></bdi> لتوقع تشخيص المترجم. احذف التعليق فقط من نسخة مستقلة، وتوقّع رفض الترجمة. لا تشغّل ملفًا قديمًا لتفسير الخطأ.</li>
        <li>معالج القائمة الكاملة يتعامل مع حالتي الاتحاد ويعيد A:WIDE وB:120. وإذا كان العقد فعلًا خاصًا بالكاميرات، ضيّق النوع حسب kind قبل النداء؛ A ترجع النص وB ترجع null في عقد العينة. null هنا ليست استثناء أو إذنًا.</li>
        <li>افحص الأثر أيضًا: بقي الكائنان الاصطناعيان كما هما. اختيار صياغة دالة أدق يوفر تشخيصًا ساكنًا، لكنه لا يتحقق من JSON أو الصلاحيات تلقائيًا ولا يختبر React أو API.</li>
      </ol>
    </details>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> حدّد هل المكوّن قد يرسل كل أنواع الكيان أو نوعًا فرعيًا فقط. اكتُب في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi> العقد واختبار الترجمة والحالات التي جرّبتها وقت التشغيل. راجع <a href="#ts-predicate-contract-proof" class="underline">فصل فحص النوع عن فحص القيمة الواردة</a>. لا تستنتج صلاحية الكتابة من نجاح دالة العرض؛ إذا لم تشغل الاختبار سجّل «لم يُنفّذ».</p>
    <!-- reader-example-return:ts-callback-parameter-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-async-callback-proof">
    <h4 id="ts-async-callback-proof" class="text-lg font-black">مختبر TypeScript: استدعينا الدالة، هل انتظرنا اكتمالها؟</h4>
    <p class="mt-2 leading-7">دالة بتقبل callback يرجع <bdi dir="ltr"><code>void</code></bdi> ممكن تقبل دالة ترجع Promise لأن النداء لا يستخدم قيمتها. نجاح الترجمة ما يعني إن المستدعي انتظرها. إذا مرّر وكيل البرمجة دالة async إلى <bdi dir="ltr"><code>forEach</code></bdi>، بدء العمل مش إثبات إنه خلص. في المثال عندنا بطاقتان تدريبيتان ومهمتان محليتان، نتحكم في وقت السماح لهما بالإكمال بدل استخدام مهلة عشوائية.</p>
    <p class="mt-2 leading-7">في الجزء الثاني نميّز كمان بين انتظار الوعد ونتيجة كل عنصر: ثلاث مهام اصطناعية ومتعمّد أن ترفض الثانية. توقّع مين بدأ ومين أكمل لو مرّرنا الرفض للمستدعي، ولو التقطته الدالة الداخلية، ولو أرجعنا نتيجة صريحة لكل معرّف. ما في كتابة أو تراجع فعلي. وفي الجزء الثالث نقارن filter مع callback يرجع Promise&lt;boolean&gt;: هل ينتظر شرط الفلترة فعلًا؟ نستخدم نتائج أهلية اصطناعية مستقلة عن الصلاحيات الفعلية، ثم نميّز النتيجة false من رفض التقييم.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>async_callback_lab.ts</code></bdi> في مجلد تدريب مستقل فيه TypeScript وNode.js. استخدم مجلد إخراج جديد لكل تجربة، وشغّل الناتج فقط عند نجاح المترجم. لا اتصالات أو ملفات مشروع أو عمليات حفظ.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-callback async_callback_lab.ts
node out-callback/async_callback_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · async_callback_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر انتظار الدالة">نسخ الكود</button></div>
      <pre class="code-content"><code>type Apply = (id: string) =&gt; Promise&lt;void&gt;;

function legacyRun(ids: string[], apply: (id: string) =&gt; void): void {
  ids.forEach(apply);
}

async function awaitedRun(ids: string[], apply: Apply): Promise&lt;void&gt; {
  for (const id of ids) await apply(id);
}

function gate() {
  let open: () =&gt; void = () =&gt; { throw new Error("gate not initialized"); };
  const promise = new Promise&lt;void&gt;(resolve =&gt; { open = resolve; });
  return { promise, open };
}

function check(label: string, actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(label + ": " + JSON.stringify(actual));
  }
  console.log(label, JSON.stringify(actual));
}

type Trace = { started: string[]; completed: string[] };
type ItemOutcome = { id: string; status: "callback-fulfilled" | "callback-rejected" };

async function fixtureApply(id: string, trace: Trace): Promise&lt;void&gt; {
  trace.started.push(id);
  if (id === "BH-02") throw new Error("fixture-rejected");
  trace.completed.push(id);
}

// A reported sequence continues only because this fixture's contract allows it.
async function reportEach(ids: string[], apply: Apply): Promise&lt;ItemOutcome[]&gt; {
  const outcomes: ItemOutcome[] = [];
  for (const id of ids) {
    try {
      await apply(id);
      outcomes.push({ id, status: "callback-fulfilled" });
    } catch {
      outcomes.push({ id, status: "callback-rejected" });
    }
  }
  return outcomes;
}

async function main() {
  const ids = ["BH-01", "BH-02"];
  const legacyGate = gate();
  const legacy: string[] = [];
  const pending: Promise&lt;void&gt;[] = [];
  const applyLegacy: Apply = id =&gt; {
    const job = (async () =&gt; {
      await legacyGate.promise;
      legacy.push(id);
    })();
    pending.push(job);
    return job;
  };

  // TypeScript accepts a Promise-returning callback in a void slot.
  legacyRun(ids, applyLegacy);
  check("legacy returned", [pending.length, legacy], [2, []]);
  legacyGate.open();
  await Promise.all(pending); // Independent test observer, not legacyRun.
  check("legacy after observation", legacy, ids);

  const orderedGate = gate();
  const started: string[] = [];
  const done: string[] = [];
  let settled = false;
  const observed = awaitedRun(ids, async id =&gt; {
    started.push(id);
    await orderedGate.promise;
    done.push(id);
  }).then(() =&gt; { settled = true; });
  await Promise.resolve();
  check("awaited before gate", [started, done, settled],
    [["BH-01"], [], false]);
  orderedGate.open();
  await observed;
  check("awaited after gate", [started, done, settled],
    [ids, ids, true]);

  // Second fixture: the middle callback rejects; no database or writes.
  const batch = ["BH-01", "BH-02", "BH-03"];
  const failFast: Trace = { started: [], completed: [] };
  let settlement = "fulfilled";
  try {
    await awaitedRun(batch, id =&gt; fixtureApply(id, failFast));
  } catch {
    settlement = "rejected";
  }
  check("fail-fast", [settlement, failFast.started, failFast.completed],
    ["rejected", ["BH-01", "BH-02"], ["BH-01"]]);

  const hidden: Trace = { started: [], completed: [] };
  const caught: string[] = [];
  // An outer Promise can fulfill even when one inner operation rejected.
  await awaitedRun(batch, async id =&gt; {
    try {
      await fixtureApply(id, hidden);
    } catch {
      caught.push(id);
    }
  });
  check("caught inside", ["fulfilled", hidden.started, hidden.completed, caught],
    ["fulfilled", batch, ["BH-01", "BH-03"], ["BH-02"]]);

  const reported: Trace = { started: [], completed: [] };
  const outcomes = await reportEach(batch, id =&gt; fixtureApply(id, reported));
  check("reported", outcomes, [
    { id: "BH-01", status: "callback-fulfilled" },
    { id: "BH-02", status: "callback-rejected" },
    { id: "BH-03", status: "callback-fulfilled" },
  ]);
  check("reported trace", [reported.started, reported.completed],
    [batch, ["BH-01", "BH-03"]]);

  // Third fixture: filter treats the Promise object as truthy, not its result.
  const eligibility = async (id: string): Promise&lt;boolean&gt; =&gt; id !== "BH-02";
  const wrongSelection = await batch.filter(eligibility);
  check("async filter even with await", wrongSelection, batch);
  const checks = await Promise.all(batch.map(async id =&gt; ({
    id, allowed: await eligibility(id),
  })));
  check("resolved flags", checks, [
    { id: "BH-01", allowed: true }, { id: "BH-02", allowed: false },
    { id: "BH-03", allowed: true },
  ]);
  const knownEligible = checks.filter(entry =&gt; entry.allowed).map(entry =&gt; entry.id);
  check("resolved selection", knownEligible, ["BH-01", "BH-03"]);

  // A later independent fixture has one rejected evaluation, not false.
  type EligibilityResult = { id: string; state: "eligible" | "ineligible" | "unknown" };
  const evaluate = async (id: string): Promise&lt;boolean&gt; =&gt; {
    if (id === "BH-03") throw new Error("fixture-unavailable");
    return eligibility(id);
  };
  const classifications = await Promise.all(batch.map(async (id): Promise&lt;EligibilityResult&gt; =&gt; {
    try {
      const allowed = await evaluate(id);
      return { id, state: allowed ? "eligible" : "ineligible" };
    } catch {
      return { id, state: "unknown" };
    }
  }));
  check("eligibility observations", classifications, [
    { id: "BH-01", state: "eligible" }, { id: "BH-02", state: "ineligible" },
    { id: "BH-03", state: "unknown" },
  ]);
  check("eligible display and unresolved",
    [classifications.filter(entry =&gt; entry.state === "eligible").map(entry =&gt; entry.id),
     classifications.filter(entry =&gt; entry.state === "unknown").map(entry =&gt; entry.id)],
    [["BH-01"], ["BH-03"]]);

  if (false) {
    // @ts-expect-error Intentional Promise-return contract diagnostic.
    await awaitedRun(ids, (_id: string) =&gt; {});
  }
  console.log("Local promises only; storage and API NOT RUN");
}

main().catch(error =&gt; {
  console.error(error);
  throw error;
});</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ترتيب البدء والإكمال</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>الدالة القديمة رجعت بينما المهمتان معلّقتان: <bdi dir="ltr"><code>legacy returned [2,[]]</code></bdi>. المترجم قبل callback لكن المستدعي لم ينتظرها. بعد فتح البوابة، مراقب الاختبار المستقل انتظر المهمتين وظهر المعرّفان.</li>
        <li>في المسار المتسلسل، قبل البوابة بدأت البطاقة الأولى فقط، ولا واحدة مكتملة والدالة لسه ما انتهت: <bdi dir="ltr"><code>[["BH-01"],[],false]</code></bdi>. بعد السماح بالإكمال، بدأت الثانية وانتهت الدالة بعد الاثنتين.</li>
        <li>تعليق <bdi dir="ltr"><code>@ts-expect-error</code></bdi> داخل فرع لا يعمل يثبت وجود تشخيص لدالة لا ترجع Promise عند طلب العقد الجديد. في نسخة مستقلة احذف التعليق وتوقّع رفض الترجمة. وفي نسخة أخرى غيّر جسم awaitedRun إلى <bdi dir="ltr"><code>ids.forEach(apply);</code></bdi>؛ العقد الخارجي لسه Promise، لكن اختبار ترتيب الإكمال يفشل.</li>
        <li>في العينة الثانية، تمرير رفض البطاقة الثانية يوقف التسلسل: بدأت الأولى والثانية، أكملت الأولى وحدها، والثالثة لم تبدأ. رفض الوعد الكلي لا يمحو ما أكملته الأولى.</li>
        <li>لو التقط callback الرفض وما رجّعه للمستدعي، الوعد الخارجي انتهى بحالة fulfilled وبدأت المهام الثلاث، لكن أكملت الأولى والثالثة فقط. نجاح انتظار Promise من نوع void مش تقرير نجاح لكل عنصر.</li>
        <li>إذا عقد التمرين يسمح بالاستمرار بعد الخطأ، أرجع نتيجة مرتبطة بمعرّف كل عنصر؛ <bdi dir="ltr"><code>BH-02: callback-rejected</code></bdi> لا تختفي من التقرير. هذا يصف حسم الدوال في العينة، لا تثبيتًا أو تراجعًا لسجل حقيقي.</li>
        <li><strong>فلترة غير متزامنة:</strong> المترجم يقبل <bdi dir="ltr"><code>batch.filter(eligibility)</code></bdi> حتى عندما ترجع eligibility وعدًا بنتيجة true أو false. لكن filter تتعامل مع كائن Promise نفسه كقيمة truthy، فيمر BH-02 خطأ مع بقية العناصر رغم أنه سيرجع false. وضع await أمام المصفوفة الناتجة لا يجعل filter تنتظر الوعود داخل callback. انتظر نتائج التقييم أولًا، واربط كل boolean بمعرّف العنصر، ثم فلتر: BH-01 وBH-03 دون BH-02.</li>
        <li>في عينة تقييم مستقلة لاحقة ترفض دالة BH-03؛ ليس لدينا false مرصودة له. النتيجة BH-01 مؤهل، BH-02 غير مؤهل، BH-03 غير معلوم. إذا سمح عقد العرض بعرض النتائج الجزئية، نعرض BH-01 وحده مع توضيح أن BH-03 غير محسوم. هذا ليس فحص صلاحيات أو إذن إجراء فعلي، ولا ننقل قرار التفويض من الخادم إلى الفلترة في الواجهة.</li>
      </ul>
      <p class="mt-2 leading-7">اختر التنفيذ المتسلسل لما الشرط يتطلب ترتيبًا محددًا. لو كانت المهام مستقلة قد يكون انتظار كل الوعود معًا مناسبًا؛ لا تستنتج من المثال أن الكتابات المتزامنة آمنة أو أن الحفظ المجمّع ذري. كل الوعود هنا اصطناعية ولا API أو تخزين.</p>
    </details>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi> سجّل توقيع callback، مَن ينتظر الوعد، دليل الإكمال لكل مهمة، والمتوقع والمشاهد عند تعليق العمل. افصل ما اكتمل وما رفض وما لم يبدأ حسب المعرّف. في الفلترة غير المتزامنة اختبر هوية المقبول وغير المؤهل وغير المحسوم، لا عدد البطاقات فقط. إذا رفض طلب حفظ حقيقي بعد أثر محتمل، لا تستنتج أن السجل لم يُكتب ولا تعِد إرساله تلقائيًا؛ افحص معالجة الأخطاء والحفظ وقراءة السجلات بشكل مستقل حسب عقد مشروعك. إذا ما شغّلت الفحص، سجّل «لم يُنفّذ».</p>
    <!-- reader-example-return:ts-async-callback-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-entity-id-proof">
    <h4 id="ts-entity-id-proof" class="text-lg font-black">مختبر TypeScript: معرّف الطلب مش معرّف المعدّة</h4>
    <p class="mt-2 leading-7">في مثال BorrowHub الاصطناعي، طلب معرّفه B يشير إلى معدّة A. وفي جدول المعدات فيه معدّتان A وB. لو مرّرنا معرّف الطلب بدل معرّف المعدّة، بنقرأ معدّة موجودة لكن غلط. تعريف <bdi dir="ltr"><code>type RequestId = string</code></bdi> و<bdi dir="ltr"><code>type EquipmentId = string</code></bdi> يعطي اسمين لنفس النوع، ولا يمنع التبديل بينهما.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الطلب B</strong><p class="mt-1 text-sm leading-7">id = B، equipmentId = A. التطابق في شكل المعرّف لا يعني تطابق الكيان.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>المعدّة A</strong><p class="mt-1 text-sm leading-7">Camera. المعدّة B موجودة أيضًا وهي Tripod، لذلك لا يكفي أن البحث رجّع نتيجة.</p></div>
    </div>
    <p class="leading-7">لما يكون خلط المعرّفات خطرًا متكررًا، خيار واضح هو كائن صغير يحمل نوع الكيان وقيمته. هذا شكل داخلي تدريبي، مش تغيير مفروض على عقد API. أنشئ الكائن من الحقل الصحيح بعد التحقق من البيانات الواصلة. افصل فحص النوع عن فحص العلاقة الفعلية ومعرّف النتيجة.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>entity_id_lab.ts</code></bdi> في مجلد تدريب فيه TypeScript وNode.js مثبتان محليًا. استخدم مجلد إخراج جديدًا لكل تجربة، وشغّل الناتج فقط إذا نجح المترجم. البيانات محلية ومعلومة، لا شبكة أو تخزين.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-ids entity_id_lab.ts
node out-ids/entity_id_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · entity_id_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر فصل معرّفات الكيانات">نسخ الكود</button></div>
      <pre class="code-content"><code>type RequestId = string;
type EquipmentId = string;
type Card = { id: EquipmentId; name: string };
const cards: Card[] = [
  { id: "A", name: "Camera" },
  { id: "B", name: "Tripod" },
];
const request: { id: RequestId; equipmentId: EquipmentId } = {
  id: "B", equipmentId: "A",
};
function findRaw(id: EquipmentId): Card | undefined {
  return cards.find(card =&gt; card.id === id);
}
type TaggedEquipment = { kind: "equipment"; value: string };
type TaggedRequest = { kind: "request"; value: string };
const requestId: TaggedRequest = { kind: "request", value: request.id };
const equipmentId: TaggedEquipment = {
  kind: "equipment", value: request.equipmentId,
};
function findEquipment(id: TaggedEquipment): Card | undefined {
  return findRaw(id.value);
}
if (false) {
  // @ts-expect-error Intentional different-entity diagnostic.
  findEquipment(requestId);
}
function check(label: string, actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(label + ": " + JSON.stringify(actual));
  }
  console.log(label, JSON.stringify(actual));
}

check("wrong alias lookup", findRaw(request.id), { id: "B", name: "Tripod" });
check("correct relation", findEquipment(equipmentId), { id: "A", name: "Camera" });
check("missing equipment",
  findEquipment({ kind: "equipment", value: "C" }), undefined);
// Independent boundary fixture: JSON parsing does not validate a tag.
function decodeEquipment(value: unknown): TaggedEquipment | null {
  if (value === null || typeof value !== "object" ||
      Array.isArray(value)) return null;
  if (!("kind" in value) || !("value" in value) ||
      value.kind !== "equipment" || typeof value.value !== "string" ||
      !value.value.trim()) return null;
  return { kind: "equipment", value: value.value };
}
function readRelated(raw: string, expectedId: EquipmentId) {
  const input: unknown = JSON.parse(raw);
  const id = decodeEquipment(input);
  if (!id) return { state: "INVALID_TAG" };
  if (id.value !== expectedId) return { state: "WRONG_RELATION" };
  const card = findEquipment(id);
  return card ? { state: "FOUND", card } : { state: "MISSING_FIXTURE" };
}

const wrongTag = '{"kind":"request","value":"B"}';
// Deliberately unsafe fixture: assertion erases the type warning only.
check("asserted input", findEquipment(JSON.parse(wrongTag) as TaggedEquipment),
  { id: "B", name: "Tripod" });
check("decoded wrong tag", readRelated(wrongTag, "A"),
  { state: "INVALID_TAG" });
check("decoded correct", readRelated('{"kind":"equipment","value":"A"}', "A"),
  { state: "FOUND", card: { id: "A", name: "Camera" } });
check("decoded wrong relation", readRelated('{"kind":"equipment","value":"B"}', "A"),
  { state: "WRONG_RELATION" });
check("decoded missing", readRelated('{"kind":"equipment","value":"C"}', "C"),
  { state: "MISSING_FIXTURE" });
check("decoded numeric", readRelated('{"kind":"equipment","value":3}', "A"),
  { state: "INVALID_TAG" });
check("decoded blank", readRelated('{"kind":"equipment","value":" "}', "A"),
  { state: "INVALID_TAG" });
check("decoded spaced ID", readRelated('{"kind":"equipment","value":" A "}', "A"),
  { state: "WRONG_RELATION" });
check("decoded missing kind", readRelated('{"value":"A"}', "A"),
  { state: "INVALID_TAG" });
check("decoded null", readRelated('null', "A"),
  { state: "INVALID_TAG" });
console.log("Local fixtures only; API and authorization NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن الكيان المتوقع مع نتيجة المترجم والبحث</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>المترجم يقبل <bdi dir="ltr"><code>findRaw(request.id)</code></bdi> لأن الاسمين من نوع string؛ النتيجة B / Tripod موجودة لكنها لا تخص العلاقة المطلوبة A.</li>
        <li>تعليق <bdi dir="ltr"><code>@ts-expect-error</code></bdi> اختبار سلبي مقصود داخل فرع لا يعمل. احذفه في نسخة مستقلة؛ يتوقع رفض تمرير TaggedRequest إلى دالة تنتظر TaggedEquipment. لا تتجاوز التشخيص في التطبيق.</li>
        <li>البحث الصحيح يرجع A / Camera. غياب C يعطي undefined. غيّر <bdi dir="ltr"><code>value: request.equipmentId</code></bdi> إلى <bdi dir="ltr"><code>value: request.id</code></bdi> في نسخة أخرى: قد ينجح فحص النوع، لكن اختبار العلاقة الدقيقة يفشل. وسم الكيان لا يثبت أنك أخذت القيمة من الحقل الصحيح.</li>
      </ul>
    </details>
    <p class="mt-2 leading-7"><strong>تجربة مستقلة: وسم الكيان من JSON ليس مضمونًا.</strong> النص المحلي يحمل kind=request والقيمة B؛ عبارة <bdi dir="ltr"><code>as TaggedEquipment</code></bdi> تقنع المترجم دون تغيير البيانات، والبحث المعيب يعيد Tripod. نقرأ النص كـ unknown، ثم نتحقق من الوسم والنوع والقيمة، وبعد ذلك نقارن معرّف المعدة بالعلاقة المتوقعة A. وسم equipment والقيمة B صحيحان من ناحية الشكل لكنهما لا يطابقان العلاقة. تطابق C مع علاقة تدريبية أخرى لا يضمن وجود بطاقة C في العينة. المعرف ذو المسافات لا نطبّعه تلقائيًا إلى A؛ قيد التطابق هنا حرفي، وفحص عدم الفراغ شيء آخر.</p>
    <p class="mt-2 leading-7">هذه التجربة تستخدم نصوص JSON صحيحة التركيب، ولا تختبر خطأ التحليل أو وجود سجل أو إذن قراءة حقيقي. افصل ثلاثة فحوص: بنية المدخل، هوية العلاقة، ونتيجة القراءة. لا تتجاوز فحص النوع باستخدام as على رد غير موثوق ولا تعدل الصلاحية من جهة العميل. جرّب إزالة فحص الوسم أو مقارنة العلاقة؛ يختلف ناتج التشغيل عن المتوقع.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> وثّق في <bdi dir="ltr"><code>docs/TYPESCRIPT_GUIDELINES.md</code></bdi> كل معرّف مهم والكيان الذي ينتمي إليه، ثم اختبر معرّفين متساويي النص من كيانين مختلفين ومرجعًا مفقودًا. سجّل التشخيص والمخرجات المرصودة. لا تعتبر نوع المعرّف إثباتًا لوجود السجل في قاعدة البيانات أو لتصريح المستخدم بقراءته؛ هذا المثال محلي فقط.</p>
    <a href="#ts-indexed-lookup-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع الفرق بين معرّف موجود ومعرّف مفقود</a>
    <!-- reader-example-return:ts-entity-id-proof -->
  </section>

  <div class="callout tip my-6"><p class="leading-7">المواضيع 30–32 تجهز عقود البيانات وأمثلة المكونات وخريطة التنسيق قبل إنشاء التطبيق. اكتب المسودات الآن؛ بعد تهيئة مشروع Next.js في الموضوع 33 انقلها إلى ملفات المشروع وشغّل فحص الأنواع والعرض. لا تفترض وجود npm scripts أو Tailwind مهيأ قبل ذلك.</p></div>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="ts-state-union-proof">
    <h4 id="ts-state-union-proof" class="text-lg font-black">مختبر TypeScript: كل حالات العرض مغطّاة، هل JSON صالح للعقد؟</h4>
    <p class="mt-2 leading-7">شاشة تدريبية لها ثلاث حالات محلية للعرض: loading بلا عدد، ready مع عدد صحيح غير سالب، error مع رسالة نصية غير فارغة. هذه حالات واجهة، ليست حالات عمل ERD. يُساعد الاتحاد المميّز بحقل kind على ربط كل حالة بحقوقها من البيانات. في <code dir="ltr">switch</code> نستخدم دالة تستقبل never حتى ينبهنا المترجم إذا أضفنا حالة ولم نغطها.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فحص الترجمة</strong><p>لو أضفنا paused للعقد ولم نضف فرعًا للعرض، يرفض tsc تمريرها إلى never. هل يرفض هذه الحالة إذا وصل نصّها من JSON مع as؟</p></div>
      <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>فحص التشغيل</strong><p>ready مع count نصية "2" قد تنتج نفس النص المرئي ready:2 مثل العدد الصحيح. افحص النوع والقيم المطلوبة والحقول الإضافية مستقلة عن شكل الشاشة.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>state_union_lab.ts</code></bdi> في مجلد مستقل فيه TypeScript 5.9 وNode.js 24 محليًا. استخدم مجلد إخراج جديدًا، وشغّل الملف الناتج فقط عند نجاح الترجمة. لا تستخدم ملف JavaScript قديمًا بعد إخفاق tsc. المثال محلي، النصوص اصطناعية ولا اتصال أو حفظ.</p>
    <pre dir="ltr" class="whitespace-pre-wrap break-words text-left text-xs leading-6">npx --no-install tsc --strict --target ES2022 --module commonjs --skipLibCheck --noEmitOnError --outDir out-state state_union_lab.ts
node out-state/state_union_lab.js</pre>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">TypeScript · state_union_lab.ts</span><button class="copy-btn" type="button" aria-label="نسخ مختبر اتحاد حالات العرض">نسخ الكود</button></div>
      <pre class="code-content"><code>type ViewState =
  | { kind: "loading" }
  | { kind: "ready"; count: number }
  | { kind: "error"; message: string };

function unreachable(value: never): never {
  throw new Error("Unrecognized state kind");
}

function describe(state: ViewState): string {
  switch (state.kind) {
    case "loading": return "loading";
    case "ready": return "ready:" + state.count;
    case "error": return "error:" + state.message;
    default: return unreachable(state);
  }
}

function check(label: string, actual: unknown, expected: unknown) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(label + ": unexpected " + JSON.stringify(actual));
  }
  console.log(label + ": " + JSON.stringify(actual));
}

if (false) {
  // @ts-expect-error ready requires a numeric count
  describe({ kind: "ready" });
  // @ts-expect-error a string is not a count
  describe({ kind: "ready", count: "2" });
  // @ts-expect-error not a contract member
  describe({ kind: "cancelled" });
}

// Structural compatibility is not an exact object-shape check.
const extra = { kind: "loading" as const, count: 2 };
const compatible: ViewState = extra;
check("structural extra remains", JSON.stringify(compatible), '{"kind":"loading","count":2}');

// Deliberately wrong approach: a cast does not validate the JSON.
const alleged = JSON.parse('{"kind":"ready","count":"2"}') as ViewState;
check("cast output", describe(alleged), "ready:2");
if (alleged.kind === "ready") {
  check("cast count actual type", typeof alleged.count, "string");
}

let unknownCaught = false;
try {
  describe(JSON.parse('{"kind":"cancelled"}') as ViewState);
} catch (error) {
  if (!(error instanceof Error) || error.message !== "Unrecognized state kind") throw error;
  unknownCaught = true;
}
check("unknown kind reaches default", unknownCaught, true);

function parseState(raw: string): ViewState | null {
  let value: unknown;
  try { value = JSON.parse(raw); }
  catch (error) {
    if (error instanceof SyntaxError) return null;
    throw error;
  }
  if (!value || typeof value !== "object" || Array.isArray(value) || !("kind" in value)) {
    return null;
  }
  const fields = Object.keys(value).length;
  if (value.kind === "loading" &amp;&amp; fields === 1) return { kind: "loading" };
  if (value.kind === "ready" &amp;&amp; fields === 2 &amp;&amp; "count" in value &amp;&amp;
      typeof value.count === "number" &amp;&amp; Number.isSafeInteger(value.count) &amp;&amp; value.count &gt;= 0) {
    return { kind: "ready", count: value.count };
  }
  if (value.kind === "error" &amp;&amp; fields === 2 &amp;&amp; "message" in value &amp;&amp;
      typeof value.message === "string" &amp;&amp; value.message.trim() !== "") {
    return { kind: "error", message: value.message };
  }
  return null;
}

const cases: Array&lt;[string, string, ViewState | null, string | null]&gt; = [
  ["loading", '{"kind":"loading"}', {kind:"loading"}, "loading"],
  ["ready zero", '{"kind":"ready","count":0}', {kind:"ready",count:0}, "ready:0"],
  ["ready two", '{"kind":"ready","count":2}', {kind:"ready",count:2}, "ready:2"],
  ["error", '{"kind":"error","message":"retry"}', {kind:"error",message:"retry"}, "error:retry"],
  ["contradiction", JSON.stringify(extra), null, null],
  ["wrong count", '{"kind":"ready","count":"2"}', null, null],
  ["missing count", '{"kind":"ready"}', null, null],
  ["negative", '{"kind":"ready","count":-1}', null, null],
  ["overflow", '{"kind":"ready","count":1e400}', null, null],
  ["fraction", '{"kind":"ready","count":1.5}', null, null],
  ["empty message", '{"kind":"error","message":" "}', null, null],
  ["unknown", '{"kind":"cancelled"}', null, null],
  ["extra error", '{"kind":"error","message":"retry","count":2}', null, null],
  ["malformed", '{"kind":', null, null],
  ["null", 'null', null, null],
];
for (const [label, raw, expected, expectedView] of cases) {
  const parsed = parseState(raw);
  check(label, parsed, expected);
  if (parsed) check(label + " view", describe(parsed), expectedView);
}
console.log("Local view contract only; React, HTTP, persistence and permissions NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين اكتمال الفروع وصحة الحالة</summary>
      <ul class="mt-2 list-disc ps-5 space-y-2 leading-7">
        <li>المترجم يتحقق من العقود المعروفة: ready بلا count، count كنص، وcancelled خارج الاتحاد. تعليقات التشخيص الثلاث في فرع غير منفّذ؛ أزلها في نسخة تدريبية مستقلة لترى ثلاثة أخطاء بلا emit. أضف <code dir="ltr">{ kind: "paused" }</code> للاتحاد فقط: فرع default لم يعد never وسيُرفض البناء. هذا فحص اكتمال محلي، وليس محلل JSON.</li>
        <li>متغير extra فيه loading وcount يقبله النوع بالتوافق البنيوي، ويظل العدد الإضافي في الكائن. والادعاء as ViewState يجعل النص "2" يبدو كأنه ready:2 رغم أن الحقل ما زال نصًا. القيمة ذات kind مجهول تصل إلى default وتنتج خطأ تشغيل مضبوطًا في العينة؛ never لا يتحقق من البيانات تلقائيًا.</li>
        <li>المحقق يبدأ بـ unknown ويقبل أربع حالات محلية: loading، ready بصفر، ready باثنين، وerror برسالة. يرفض الحالات الإحدى عشرة الأخرى، ومنها التناقض loading مع count، الحقل المفقود أو الزائد، السالب والكسر والعدد غير المنتهي والنص وحالة مجهولة. فشل التحقق لا يساوي loading أو ready بصفر؛ راجع حالة الخطأ في عقد مشروعك.</li>
        <li>نفحص القيمة بعد JSON.parse ونكوّن كائنًا محددًا، لا نعدل النص الخام. لا يثبت هذا المحقق كشف مفاتيح JSON المكررة أو دقة الأرقام قبل التحليل، ولا يكشف صحة المصدر أو التفويض. لم نُنفّذ React أو HTTP أو تخزينًا أو انتقالات الحالة.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في مشروعك سجّل حالة العرض المتوقعة من العقد ثم اختبر تفرّع العرض على بيانات موثوقة بعد التحقق. راجع المعرّفات والحقول والقيم عند الخطأ ولا تصطنع قيمة صفرًا. أعد اختبار الحالة الجديدة قبل اعتماد البناء، ولا تستخدم as لتجاوز تحقق المستقبِل. مثال للنسخ فقط، لا تنزيل مستقل. <a href="#ts-status-map-proof" class="inline-flex min-h-[44px] items-center underline">راجع اكتمال خريطة حالات العقد</a> · <a href="#ts-predicate-contract-proof" class="inline-flex min-h-[44px] items-center underline">راجع حدود Type Guard</a>.</p>
    <!-- reader-example-return:ts-state-union-proof -->
  </section>

  <!-- 2. Converting ERD & Domain Model to TS Interfaces -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. تحويل مخطط ERD وجرد الشاشات إلى واجهات TypeScript</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تنبع كافة أنواع البيانات في مشروع الطالب من مخرجات المراحل السابقة التي أقرها واعتمدها: <strong>النموذج المفاهيمي (Domain Model)</strong> و<strong>مخطط الكيانات والعلاقات (ERD.md)</strong>. في مشروع دراسة الحالة BorrowHub، نحوّل الكيانات والعلاقات إلى واجهات برمجية واضحة داخل ملف مخصص: <code>src/types/project.ts</code>:
    </p>

    <!-- Code Block: TypeScript Interfaces -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">TypeScript · src/types/project.ts</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود الأنواع">نسخ الكود</button>
      </div>
      <pre class="code-content"><code>// ============================================================================
// BorrowHub Domain Types & Data Contracts
// Derived from docs/ERD.md & docs/SCREEN_INVENTORY.md
// ============================================================================

/** أدوار المستخدمين المعتمدة في النظام */
 export type UserRole = 'student' | 'staff' | 'admin';

/** الحالات الممكنة لطلب الاستعارة وفق قواعد العمل */
export type LoanStatus = 'pending' | 'approved' | 'active' | 'returned' | 'rejected';

/** حالات توفر المعدة في المستودع */
export type EquipmentAvailability = 'available' | 'borrowed' | 'maintenance' | 'retired';

/** كيان المستخدم في الواجهة */
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  department?: string;
}

/** كيان تصنيف الأجهزة والمعدات */
export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName?: string;
}

/** كيان المعدة أو الأصل القابل للإعارة */
export interface Equipment {
  id: string;
  name: string;
  model: string;
  serialNumber: string;
  categoryId: string;
  category?: Category;
  description: string;
  imageUrl: string;
  status: EquipmentAvailability;
  totalQuantity: number;
  availableQuantity: number;
  specifications: Record&lt;string, string&gt;;
}

/** كيان طلب الاستعارة */
export interface LoanRequest {
  id: string;
  userId: string;
  user?: User;
  equipmentId: string;
  equipment?: Equipment;
  startDate: string; // ISO 8601 Date
  endDate: string;   // ISO 8601 Date
  status: LoanStatus;
  notes?: string;
  createdAt: string;
  reviewedBy?: string;
}

/** عقد مرشحات البحث والفرز في صفحة الكتالوج */
export interface EquipmentFilters {
  searchQuery: string;
  categoryId: string | 'all';
  availability: 'all' | 'available_only';
  sortBy: 'name' | 'popularity' | 'newest';
  sortOrder: 'asc' | 'desc';
}

/** نموذج استجابة قائمة البيانات التمثيلية مع الفهرسة */
export interface PaginatedResult&lt;T&gt; {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}</code></pre>
    </div>
  </div>

  <!-- 3. Union Types, Props Contracts & Strict Verification -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. أنواع الحالات المحددة (Union Types) وعقود الخصائص (Props)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      من أهم ممارسات TypeScript في مشاريع الفرونت إند تجنب استخدام السلاسل النصية الحرة (Strings) لتمثيل حالات الواجهة أو أدوار المستخدمين. بدلاً من ذلك، نستخدم <strong>أنواع الاتحاد المحددة (Discriminated Union Types / Literal Unions)</strong> مثل:
    </p>
    <div class="bg-[var(--bg-card-subtle)] p-4 rounded-xl border border-[var(--border-color)] my-4 text-sm font-mono" dir="ltr">
      <code>type LoanStatus = 'pending' | 'approved' | 'active' | 'returned' | 'rejected';</code>
    </div>
    <p class="leading-8 text-[var(--text-muted)]">
      هذا الحصر الدقيق يمنع كتابة حالة غير صحيحة بالخطأ مثل <code>'pending_review'</code> أو <code>'completed'</code>، ويجعل محرر الكود ينبهك فوراً لأي قيمة غير مطابقة للمواصفة.
    </p>

    <!-- Testing Examples vs Production Code Callout -->
    <div class="callout warning my-6">
      <div class="callout-header">
        <span class="callout-icon">⚠️</span>
        <span>حدود كود التجريب مقابل كود المشروع المعتمد وتوضيح غياب Backend</span>
      </div>
      <p class="leading-7">
        <strong>تنبيه هندسي حاسم:</strong> أثناء تعلم الأنواع، قد تكتب أمثلة تجريبية في سكريبتات اختبار سريعة (مثل <code>test-types.ts</code>) لتتأكد من عمل الأنواع. يجب التمييز الصارم بين هذه التجارب المؤقتة وبين ملفات العقود المعتمدة في <code>src/types/</code>. علاوة على ذلك، <strong>لا يدّعي هذا المشروع وجود Backend أو قاعدة بيانات حقيقية في هذه المحطة</strong>؛ موقعنا يعمل بنمط Frontend-Only نقي، وتُحقن هذه الأنواع في بيانات تمثيلية (Mock Data) مخزنة محلياً حتى نصل إلى محطات الـ Backend في مواضيع لاحقة.
      </p>
    </div>
  </div>

  <!-- 4. Structural Diagram / SVG Flow -->
  <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (30): تدفق عقود TypeScript من وثائق التحليل إلى المكونات والبيانات التمثيلية</h4>
  <p id="typescript-types-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll style="--diagram-native-width:820px" dir="ltr" role="region" tabindex="0" aria-label="عرض تدفق عقود TypeScript بالحجم الكامل" aria-describedby="typescript-types-diagram-scroll-help">
    <svg viewBox="0 0 820 260" width="820" height="260" style="background: #0f172a; border-radius: 12px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط تدفق عقود TypeScript">
        <rect data-diagram-ground x="0" y="0" width="820" height="260" rx="12" fill="#0f172a"/>
        <defs><marker id="types-contract-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M 0 0 L 10 5 L 0 10 z" fill="#059669"/></marker></defs>
        <!-- Step 1: Sources -->
        <rect x="20" y="30" width="180" height="200" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="110" y="65" fill="#38bdf8" font-size="15" font-weight="bold" text-anchor="middle">1. مصادر التحليل المعتمدة</text>
        <rect x="35" y="85" width="150" height="35" rx="6" fill="#0f172a"/>
        <text x="110" y="107" fill="#cbd5e1" font-size="12" text-anchor="middle">docs/ERD.md (الجداول)</text>
        <rect x="35" y="130" width="150" height="35" rx="6" fill="#0f172a"/>
        <text x="110" y="152" fill="#cbd5e1" font-size="12" text-anchor="middle">SCREEN_INVENTORY.md</text>
        <rect x="35" y="175" width="150" height="35" rx="6" fill="#0f172a"/>
        <text x="110" y="197" fill="#cbd5e1" font-size="12" text-anchor="middle">حالات العمل وقواعد النطاق</text>

        <!-- Arrow 1 -> 2 -->
        <path d="M 200 130 L 250 130" stroke="#059669" stroke-width="3" fill="none" marker-end="url(#types-contract-arrow)"/>

        <!-- Step 2: Types Core -->
        <rect x="250" y="20" width="230" height="220" rx="10" fill="#064e3b" stroke="#059669" stroke-width="2"/>
        <text x="365" y="55" fill="#6ee7b7" font-size="16" font-weight="bold" text-anchor="middle">2. عقود TypeScript الصارمة</text>
        <rect x="270" y="75" width="190" height="40" rx="6" fill="#022c22"/>
        <text x="365" y="100" fill="#f8fafc" font-size="12" font-family="monospace" text-anchor="middle">src/types/project.ts</text>
        <text x="365" y="140" fill="#a7f3d0" font-size="12" text-anchor="middle">• Entity Interfaces (User, Equip)</text>
        <text x="365" y="165" fill="#a7f3d0" font-size="12" text-anchor="middle">• Union Types (LoanStatus)</text>
        <text x="365" y="190" fill="#a7f3d0" font-size="12" text-anchor="middle">• Component Props Types</text>
        <text x="365" y="215" fill="#fbbf24" font-size="11" text-anchor="middle">Strict Mode · تحقق وقت التشغيل</text>

        <!-- Arrow 2 -> 3 -->
        <path d="M 480 130 L 530 130" stroke="#059669" stroke-width="3" fill="none" marker-end="url(#types-contract-arrow)"/>

        <!-- Step 3: Consumers -->
        <rect x="530" y="30" width="270" height="200" rx="10" fill="#1e293b" stroke="#334155" stroke-width="2"/>
        <text x="665" y="65" fill="#38bdf8" font-size="15" font-weight="bold" text-anchor="middle">3. مستهلكو العقود في الفرونت</text>
        <rect x="545" y="85" width="240" height="38" rx="6" fill="#0f172a"/>
        <text x="665" y="108" fill="#e2e8f0" font-size="12" text-anchor="middle">بيانات Mock Data التمثيلية (محلياً)</text>
        <rect x="545" y="132" width="240" height="38" rx="6" fill="#0f172a"/>
        <text x="665" y="155" fill="#e2e8f0" font-size="12" text-anchor="middle">مكونات React (تطابق Props مع الأنواع)</text>
        <rect x="545" y="179" width="240" height="38" rx="6" fill="#0f172a"/>
        <text x="665" y="202" fill="#ef4444" font-size="11" text-anchor="middle">Frontend-Only (لا يوجد Backend فعلي)</text>
      </svg>
  </div>
  <section aria-label="شرح تدفق عقود TypeScript" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>استخرج الحقول وحالات العمل من ERD والمتطلبات ومخزون الشاشات. إذا كان العقد مختلفًا أو غير محسوم، سجّله بدل افتراض الحقول.</li><li>عرّف أنواع الكيانات وحالاتها وProps في TypeScript. سلامة الأنواع لا تثبت صحة JSON وقت التشغيل؛ تحقّق من البيانات عند حدود الدخول.</li><li>استخدم العقود في بيانات mock والمكونات، واختبر القيم والحالات. الرسم لا يثبت اتصال Backend أو قاعدة البيانات أو حفظًا حقيقيًا.</li></ol></section>

  <!-- 5. Verification Commands -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. فحص سلامة الأنواع في الطرفية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يتحقق الطالب من سلامة عقود TypeScript دون الحاجة إلى تشغيل المتصفح، عبر أمر التحقق الصارم المدمج في المشروع:
    </p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Bash · Terminal Verification</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText('npm run lint').then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الأمر';},2000);})" aria-label="نسخ أمر التحقق">نسخ الأمر</button>
      </div>
      <pre class="code-content"><code># فحص سلامة الأنواع وعدم وجود أخطاء في الكود
npm run lint

# أو تشغيل فاحص TypeScript المباشر دون توليد ملفات
npx tsc --noEmit</code></pre>
    </div>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 31: REACT COMPONENTS, STATE & DATA FLOW (المكونات والحالة)
 * Sequence Position: 31
 * ========================================================================= */
export const topic31ReactHtml = `
<section id="topic-31-react" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 31 · الأساسيات البرمجية</span>
    <span class="step-pill">المكونات والحالة وتدفق البيانات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">React: المكونات والحالة وتدفق البيانات في الواجهة</h2>
      <div class="step-subtitle">بناء المكونات القابلة لإعادة الاستخدام، وإدارة الحالة المحلية، وتطبيق React 19 لمشروع الطالب</div>
    </div>
  </div>

  <!-- 1. The Right Level of React -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. المستوى اللازم للمشروع: واجهة المستخدم كتبع للحالة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      النموذج الذهني الأساسي الذي يحتاجه الطالب للبدء في تنفيذ مشروع الفرونت إند هو المعادلة الهندسية البسيطة: <code>UI = f(state)</code>؛ الواجهة ما هي إلا دالة برمجية نقية تستقبل الحالة الحالية للمشروع (State) وخصائص الإدخال (Props) لترسم عناصر العرض على الشاشة.
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      لا نحتاج في مشروعنا إلى مكتبات إدارة حالة خارجية متخمة (مثل Redux أو MobX)؛ فمعمارية <strong>React 19 الحديثة</strong> مع خطافات الحالة القياسية (Hooks) كافية تماماً لإدارة تجربة مستخدم سلسلة وتفاعلية.
    </p>

    <!-- Component Breakdown Table -->
    <div class="table-container my-6">
      <table class="data-table">
        <thead>
          <tr>
            <th>مستوى المكون</th>
            <th>الوظيفة والمسؤولية</th>
            <th>أمثلة من مشروع BorrowHub</th>
            <th>الاعتماد على الحالة</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>المكونات الذرية (UI Atoms)</strong></td>
            <td>عناصر واجهة أساسية قابلة لإعادة الاستخدام في كافة الشاشات</td>
            <td><code>StatusBadge</code>, <code>Button</code>, <code>EmptyState</code></td>
            <td>بدون حالة داخلية (Pure Presentational / Props-only)</td>
          </tr>
          <tr>
            <td><strong>المكونات المركبة (Molecules)</strong></td>
            <td>تجميع عناصر متعددة لأداء وظيفة تفاعلية واحدة</td>
            <td><code>EquipmentCard</code>, <code>FilterBar</code>, <code>SearchBar</code></td>
            <td>تستقبل البيانات عبر Props وترسل الأحداث للأعلى عبر Callbacks</td>
          </tr>
          <tr>
            <td><strong>مكونات الشاشات (Organisms / Views)</strong></td>
            <td>تركيب الصفحة الكاملة وربط المرشحات بالبيانات التمثيلية</td>
            <td><code>EquipmentCatalogView</code>, <code>LoanRequestModal</code></td>
            <td>تحتفظ بالحالة المحلية المرفوعة (State) وتنسق بين المكونات</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 2. One-Way Data Flow & Lifting State Up -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. تدفق البيانات أحادي الاتجاه (One-Way Data Flow) ورفع الحالة</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تلتزم مكونات مشروع الطالب بالقاعدة الصارمة لتدفق البيانات:
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>البيانات تتدفق للأسفل (Props Down):</strong> تمرر الشاشة قائمة المعدات إلى مكون البطاقة كخصائص للقراءة فقط.</li>
      <li><strong>الأحداث تصعد للأعلى (Events Up):</strong> عندما ينقر المستخدم على زر "طلب استعارة"، لا يغير المكون الداخلي البيانات مباشرة، بل يستدعي دالة رد نداء مثل <code>onSelect(equipmentId)</code> تخطر المكون الأب ليحدث الحالة.</li>
      <li><strong>حالات الواجهة الأربع الإلزامية:</strong> كل شاشة أو ميزة يجب أن تصمم وتعالج 4 حالات:
        <span class="text-emerald-600 dark:text-emerald-400 font-bold">1) التحميل (Loading)</span>،
        <span class="text-blue-600 dark:text-blue-400 font-bold">2) النجاح وظهور البيانات (Success)</span>،
        <span class="text-amber-600 dark:text-amber-400 font-bold">3) الحالة الفارغة (Empty State)</span>،
        <span class="text-rose-600 dark:text-rose-400 font-bold">4) الخطأ (Error State)</span>.
      </li>
    </ul>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="react-search-response-order">
    <h4 id="react-search-response-order" class="mb-2 text-lg font-black text-[var(--text-main)]">مثال: ماذا لو وصل رد البحث القديم بعد الرد الجديد؟</h4>
    <p class="leading-7 text-[var(--text-muted)]">في قائمة معدات BorrowHub، كتب المستخدم «كام» ثم أكملها إلى «كاميرا». الطلب الثاني رجع أولًا وعرض الكاميرات. بعدها وصل رد «كام» وفيه خيارات أوسع. إذا حدّثت الواجهة حالة النتائج عند كل رد، سيظهر محتوى لا يطابق النص الحالي.</p>
    <ul class="my-3 list-disc space-y-2 ps-5 leading-7 text-[var(--text-muted)]">
      <li><strong class="text-[var(--text-main)]">حدّد أي طلب يملك الحالة:</strong> أعطِ كل بحث رقمًا جديدًا عند تغيير النص. لا يغيّر النتائج أو رسالة الخطأ أو حالة التحميل إلا الرد الذي يحمل آخر رقم. وعند مسح النص، أبطل الطلب السابق وارجع للحالة الأولية.</li>
      <li><strong class="text-[var(--text-main)]">التأخير ليس ضمانًا:</strong> الانتظار قليلًا قبل إرسال الطلب يقلل عدد الطلبات، لكنه لا يضمن ترتيب الردود. إلغاء الطلب السابق يقلل العمل؛ تحقّق من رقم الطلب أيضًا قبل تحديث الواجهة.</li>
      <li><strong class="text-[var(--text-main)]">اختبر بترتيب مضبوط:</strong> حرّر الرد الجديد أولًا، ثم حرّر القديم وتأكد أن النتائج لم تتبدل. كرّر الاختبار بخطأ قديم بدل الرد، وبمسح النص قبل اكتمال الطلب. لا تعتمد على بطء الشبكة بالصدفة.</li>
    </ul>
    <p class="text-sm leading-7 text-[var(--text-muted)]"><strong>حالة فارغة ناجحة:</strong> إذا عاد البحث الثاني بنجاح بلا صفوف، لا تعرض خطأ ولا حالة «لا يوجد بحث نشط». لو عاد البحث الأول بعده وفيه صفوف، لا تملأ القائمة القديمة. بالعكس، رد قديم بلا صفوف لا يمسح نتائج البحث الجديد، حتى إذا عادت عبارة البحث لنصها الأول. في المحاكاة يمكنك اختيار الرد الناجح بلا نتائج؛ هذه توقعات على بيانات اصطناعية لا دليل عن عدد معدات النظام.</p>
    <p class="text-sm leading-7 text-[var(--text-muted)]"><strong>إعادة محاولة صريحة:</strong> إذا فشل الطلب الحالي، قد يختار المستخدم إعادة البحث نفسه. أعطِ المحاولة الجديدة رقمًا مستقلًا رغم تطابق النص، وأبقِ سجل الفشل السابق. مثلًا ابحث «كام» (١)، ثم «كاميرا» (٢)، ثم «كام» (٣). إذا فشل ٣ وأعدت المحاولة، يصير الطلب ٤ هو الحالي؛ وصول نجاح ١ أثناء تحميل ٤ لا يكمل ٤. خطأ قديم وحده لا يتيح إعادة محاولة البحث الحالي، ولا يبدأ النموذج إعادة محاولة تلقائية. هذه محاكاة محلية لا تضمن أن إعادة أي طلب حقيقي مناسبة.</p>
    <p class="text-sm leading-7 text-[var(--text-muted)]">المثال يخص قراءة نتائج البحث؛ تجاهل رد قديم في الواجهة لا يلغي عملية كتابة نفّذها الخادم. النسخة المطبوعة من المحاكاة تعرض ترتيبًا متوقعًا ثابتًا، لا سجل التفاعل الحالي؛ إذا أردت توثيق تجربة، سجّل ترتيب الردود والنتائج بنفسك في ورقة الاختبار.</p>
    <a href="/learn/react-components-state#react-search-practice" class="mt-2 inline-flex min-h-11 items-center rounded-lg px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جرّب ترتيب الردود بنفسك</a>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="react-list-key-identity">
    <h4 id="react-list-key-identity" class="text-lg font-black">مثال: اختياري انتقل لمعدّة ثانية بعد تغيير الترتيب</h4>
    <p class="mt-2 leading-7">عندك صف كاميرا <bdi dir="ltr">BH-01</bdi> وصف ميكروفون <bdi dir="ltr">BH-02</bdi>. كل صف مكوّن React يحتفظ بتحديد محلي عن طريق <code>useState</code>. علّمت الكاميرا ثم بدّلت ترتيب القائمة. هل لازم يظل التحديد بالموقع الأول، أو مع معرّف الكاميرا؟</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">React TSX · داخل مكوّن القائمة</span><button class="copy-btn" type="button" aria-label="نسخ مقارنة مفاتيح صفوف React">نسخ</button></div>
      <pre class="code-content"><code>// Counterexample: selection state follows the reused position.
items.map((item, index) =&gt; &lt;Row key={index} item={item} /&gt;)

// For reorderable entities: identity follows the same item.
items.map(item =&gt; &lt;Row key={item.id} item={item} /&gt;)</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
      <summary class="min-h-11 cursor-pointer rounded-md px-3 py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتيجة المتوقعة بعد التبديل</summary>
      <ul class="border-t border-[var(--border-color)] p-3 space-y-2 list-disc ps-7 leading-7">
        <li><strong>المفتاح حسب الموقع:</strong> الموقع الأول يحتفظ بحالة التحديد، لكنه صار يعرض الميكروفون BH-02.</li>
        <li><strong>المفتاح حسب المعرّف:</strong> نفس مكوّن الكاميرا BH-01 ينتقل مع حالته إلى الموقع الثاني. لازم تكون المفاتيح فريدة وثابتة بين عناصر القائمة؛ لا تولّدها عشوائيًا عند كل عرض.</li>
      </ul>
    </details>
    <p class="mt-2 text-sm leading-7">المفتاح يستخدمه React لتحديد هوية المكوّن بين إخوته، وليس خاصية عادية تصل إلى Row. هذا المثال يوضح حالة محلية داخل الصف، وليس قاعدة أن كل استخدام للرقم يولّد الخطأ نفسه. إذا رفعت حالة التحديد للأب، اربطها بمعرّف المورد أيضًا. اختبر إعادة الترتيب والفلاتر والإزالة في مشروعك الفعلي.</p>
    <h5 class="mt-4 font-bold">شغّل المثال خارج موقع الدورة</h5>
    <p class="mt-2 leading-7">السطران أعلاه مقارنة مختصرة، وليسا برنامجًا مستقلًا. استخدم مجلد تدريب جديد فيه مشروع Next.js 15 App Router مهيأ مسبقًا مع React 19 وملف Root Layout واعتماديات مثبتة وأمر <code dir="ltr">npm run dev</code>. افحص الإصدارات من مجلد التدريب فقط: <code dir="ltr">npm ls next react react-dom --depth=0</code>. انسخ الصفحة الكاملة إلى <bdi dir="ltr"><code>app/page.jsx</code></bdi> في هذا المشروع التدريبي الجديد (أو <code dir="ltr">src/app/page.jsx</code> إذا كان هذا هيكله). لا تستبدل صفحة مشروعك الحقيقي. شغّل أمر التطوير وافتح عنوانه المحلي كما يظهر في الطرفية؛ لو التهيئة غير متوفرة، سجّل «لم يُنفّذ».</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">React JSX · app/page.jsx · training project</span><button class="copy-btn" type="button" aria-label="نسخ صفحة مختبر مفاتيح React">نسخ</button></div>
      <pre class="code-content"><code>'use client';
import { useState } from 'react';

const equipment = [
  { id: 'BH-01', name: 'كاميرا' },
  { id: 'BH-02', name: 'ميكروفون' },
];

function Row({ item }) {
  const [selected, setSelected] = useState(false);
  return &lt;li&gt;&lt;label style={{ display: 'flex', alignItems: 'center', gap: 8, minHeight: 44 }}&gt;
    &lt;input type="checkbox" checked={selected}
      onChange={event =&gt; setSelected(event.target.checked)} /&gt;
    {item.name} &lt;bdi&gt;{item.id}&lt;/bdi&gt;
  &lt;/label&gt;&lt;/li&gt;;
}

function List({ items, byId }) {
  return &lt;fieldset&gt;
    &lt;legend&gt;{byId ? 'المعرّف' : 'الموقع'}&lt;/legend&gt;
    &lt;ul&gt;
      {items.map((item, index) =&gt;
        &lt;Row key={byId ? item.id : index} item={item} /&gt;
      )}
    &lt;/ul&gt;
  &lt;/fieldset&gt;;
}

export default function Page() {
  const [reversed, setReversed] = useState(false);
  const [run, setRun] = useState(0);
  const items = reversed ? [...equipment].reverse() : equipment;
  return &lt;main dir="rtl"&gt;
    &lt;h1&gt;مفاتيح React&lt;/h1&gt;
    &lt;button style={{ minHeight: 44 }} onClick={() =&gt; setReversed(value =&gt; !value)}&gt;
      بدّل الترتيب
    &lt;/button&gt;
    &lt;button style={{ minHeight: 44 }} onClick={() =&gt; {
      setReversed(false);
      setRun(value =&gt; value + 1);
    }}&gt;ابدأ من جديد&lt;/button&gt;
    &lt;p role="status"&gt;{items.map(item =&gt; item.id).join(' → ')}&lt;/p&gt;
    &lt;div key={run}&gt;
      &lt;List items={items} byId={false} /&gt;
      &lt;List items={items} byId={true} /&gt;
    &lt;/div&gt;
  &lt;/main&gt;;
}</code></pre>
    </div>
    <ol class="list-decimal ps-6 space-y-1 leading-7">
      <li>علّم كاميرا BH-01 في القائمتين. سجّل المعرّف المحدد قبل التبديل.</li>
      <li>اضغط «بدّل الترتيب». توقّع BH-02 في مجموعة «الموقع» وBH-01 في «المعرّف»، ثم سجّل ما ظهر فعليًا.</li>
      <li>بدّل مرة ثانية للتأكد، ثم اضغط «ابدأ من جديد». توقّع الترتيب الأول ولا اختيار في المجموعتين؛ مفتاح run يعيد تركيب القائمتين عمدًا.</li>
    </ol>
    <p class="mt-2 text-sm leading-7">الملف لا يحتاج CSS أو API أو اتصال بيانات. يحتاج مشروع React مهيأ ومتصفحًا مع JavaScript؛ قراءة النسخة المستخرجة من ZIP لا تشغّل JSX. المثال لا يثبت سلوك مكونات مشروعك، ولا حفظًا أو نشرًا. افصل المتوقع عن المشاهد في سجل التدريب، ثم دوّن معالجة المفاتيح في <bdi dir="ltr"><code>docs/REACT_ARCHITECTURE.md</code></bdi> بعد فحص قائمتك الفعلية.</p>
    <div class="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <h5 class="font-bold">حالة ثانية: مفتاح ثابت لكن الصف أُزيل من العرض</h5>
      <p class="mt-2 leading-7">اختر كاميرا <bdi dir="ltr">BH-01</bdi> والميكروفون في قائمتين تستخدمان نفس المفاتيح الثابتة. فلتر الكاميرا بحيث لا يُرسم مكوّن صفها أصلًا، ثم أظهرها من جديد. ليس مجرد إخفاء بصري بواسطة CSS.</p>
      <ul class="mt-2 list-disc ps-6 space-y-1 leading-7">
        <li><strong>حالة داخل الصف:</strong> أُزيل المكوّن ففقد تحديده المحلي. عند العودة بنفس المفتاح يبدأ بحالة أولية غير محددة، ويبقى الميكروفون المحدد لأنه لم يُزل.</li>
        <li><strong>حالة المعرّفات عند الأب:</strong> الأب الذي لم يُزل يحتفظ بمعرّف الكاميرا المحدد، فيظهر الصف محددًا عند العودة. لا يعني ذلك حفظًا دائمًا عند إعادة تحميل الصفحة.</li>
      </ul>
      <p class="mt-2 leading-7">المفتاح الثابت يحدد هوية العنصر أثناء بقائه ضمن نفس الأب؛ لا يخزّن الحالة بعد إزالة العنصر. قرار حفظ الاختيار المخفي أو إزالته يعتمد على عقد المنتج. في التمرين، حدّد الكاميرا والميكروفون عند الأب وأخفِ الكاميرا، ثم اختر إلغاء تحديد المخفي فقط. التوقع: العدد المخفي من 1 إلى 0، الميكروفون يبقى محددًا، والكاميرا تعود غير محددة عند إظهارها. لا يغيّر هذا الفلتر أو حالة الصف المرئي أو قاعدة بيانات. راجع المعرّفات التي وافق المستخدم على إجراء جماعي عليها، لا عددها فقط. جرّب ذلك في التمرين التفاعلي بالموقع؛ حزمة المصادر أعلاه تخص تجربة تغيير الترتيب الأولى فقط.</p>
    </div>
    <a href="/learn/react-components-state#react-row-key-practice" class="mt-2 inline-flex min-h-11 items-center rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">جرّب المفتاحين في الموقع</a>
    <!-- reader-example-return:react-list-key-identity -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="react-state-snapshot-proof">
    <h4 id="react-state-snapshot-proof" class="text-lg font-black">مثال: طلبت زيادتين لنفس العداد، ليش زاد مرة؟</h4>
    <p class="mt-2 leading-7">نفترض عدادين محليين يمثلان عدد بطاقات تدريبية، كل واحد يبدأ بصفر. لما تنفذ دالة حدث من عرض معين، قيمة state داخلها هي لقطة هذا العرض. إذا طلبت تغييرها مرتين بالاعتماد على نفس القيمة، الطلبان يحسبان نفس العدد. لما التحديث يعتمد على القيمة السابقة، استخدم دالة تحديث نقية.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">React · داخل مكوّن عميل (مقطع مش صفحة كاملة)</span><button class="copy-btn" type="button" aria-label="نسخ مقارنة تحديث الحالة">نسخ الكود</button></div>
      <pre class="code-content"><code>const [direct, setDirect] = useState(0);
const [queued, setQueued] = useState(0);

function addTwo() {
  // Both expressions use the same render snapshot.
  setDirect(direct + 1);
  setDirect(direct + 1);

  // Each pure updater receives the pending value.
  setQueued(value =&gt; value + 1);
  setQueued(value =&gt; value + 1);
}

const [a, setA] = useState(0);
const [b, setB] = useState(0);

// Two separate counters, in one additional event.
function addMixed() {
  setA(a + 1);
  setA(value =&gt; value + 1);

  setB(value =&gt; value + 1);
  setB(b + 1);
}</code></pre>
    </div>
    <p class="mt-2 leading-7">توقّع القيم بعد نقرة واحدة من الصفر، وبعد نقرة ثانية مستقلة. هذه المقارنة لنفس معالج الحدث؛ لا تدّعي أن جميع النقرات المنفصلة يتم دمجها في نقرة واحدة.</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف المسار المتوقع للحالتين</summary>
      <div class="mt-2 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>تعويض القيمة مرتين</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">0 → 1 → 1
next click: 1 → 2 → 2</pre><p>بعد أول نقرة 1، وبعد الثانية 2.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>دالة تحديث مرتين</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">0 → 1 → 2
next click: 2 → 3 → 4</pre><p>بعد أول نقرة 2، وبعد الثانية 4.</p></div>
      </div>
      <div class="mt-2 grid gap-2 sm:grid-cols-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>التعويض ثم الدالة (A)</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">0 → replace 1 → update 2</pre><p>من الصفر 2؛ التحديث يقرأ القيمة المعلّقة بعد التعويض.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>الدالة ثم التعويض (B)</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">0 → update 1 → replace 1</pre><p>من الصفر 1؛ التعويض يحل محل القيمة المعلقة لأنه محسوب من اللقطة الأصلية.</p></div>
      </div>
      <p class="mt-2 leading-7">المسارات أعلاه توضح حساب التحديثات المعلقة، مش لقطات عرض وسيطة مثبتة في المتصفح. لا تضع إرسال الطلب أو كتابة سجل داخل دالة التحديث؛ React قد يستدعي الدالة مرة إضافية في وضع التطوير عند تفعيل Strict Mode للتحقق من نقاوتها.</p>
    </details>
    <p class="mt-3 leading-7"><strong>رد مؤجل يحمل لقطة قديمة:</strong> في مقارنة مستقلة، احجز دالة من العرض عند 0 / 0. زد العدادين بدالة تحديث إلى 2 / 2 ثم استدعِ الدالة المحجوزة يدويًا؛ تعويض savedCount + 1 يعطي 1 من اللقطة الأصلية، أما دالة التحديث value =&gt; value + 1 فتعطي 3. توقع مكتوب لا تشغيل؛ التجربة لا تستخدم مؤقتًا أو شبكة. الدالة الوظيفية ليست بديلًا عن فحص هوية طلب الشبكة أو ضمان كتابة الخادم.</p>
    <p class="mt-3 leading-7">جرّب العدادات الفعلية في الموقع وسجّل اللقطة والنتيجة بعد كل نقرة. هذا مقطع توضيحي يحتاج مكوّن React عميلًا، وليس ملفًا مستقلًا للتنزيل. قراءة الشرح من النسخة المستخرجة لا تشغّل React. النتيجة لا تثبت حفظًا أو توفر معدات أو حماية من طلبات متزامنة على الخادم.</p>
    <a href="/learn/react-components-state#react-state-queue-practice" class="inline-flex min-h-[44px] items-center font-bold underline">جرّب تحديثي الحالة في الموقع</a>
    <!-- reader-example-return:react-state-snapshot-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="react-nested-state-proof">
    <h4 id="react-nested-state-proof" class="text-lg font-black">مختبر الحالة المتداخلة: نسخت الصف، ليش تغيّرت اللقطة السابقة؟</h4>
    <p class="mt-2 leading-7">في المثال السابق طلبنا تحديثًا نقيًا من الحالة السابقة. لو state قائمة طلبات فيها كائن تفاصيل داخل كل صف، فإن الانتشار <bdi dir="ltr"><code>{...row}</code></bdi> ينسخ المستوى الخارجي فقط. كائن <bdi dir="ltr">details</bdi> يبقى نفس المرجع ما لم تنشئ نسخة جديدة منه أيضًا. لو عدّلت ملاحظة فيه، قد تتغير بيانات اللقطة السابقة رغم وجود مصفوفة وصف جديدين.</p>
    <p class="mt-2 leading-7">نفترض طلبين تدريبيين فقط، <bdi dir="ltr">R-A</bdi> و<bdi dir="ltr">R-B</bdi>؛ نريد تعديل ملاحظة B دون تغيير كمية B أو الصف A أو حالة العرض السابقة. المطلوب في المثال الحفاظ على مرجع الصف غير المعدّل، وإنشاء المراجع الجديدة على مسار التغيير. انسخ إلى <bdi dir="ltr"><code>nested_state_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node nested_state_lab.mjs</code></bdi> (Node.js 22+). هذا اختبار كائنات JavaScript صرفة قبل ربط دالة التحديث بـ React، ليس فحص عرض أو طلب شبكة. بعد المقارنة الأولى جرّب معرّفًا غير موجود أو تحديثًا لنفس القيمة: هل مجرد مصفوفة جديدة يثبت أن السجل تغيّر؟</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node · nested_state_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر نسخة الحالة المتداخلة">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

function fixture() {
  return [
    { id: "R-A", details: { note: "first", quantity: 1 } },
    { id: "R-B", details: { note: "second", quantity: 2 } },
  ];
}

function shallow(rows, id) {
  return rows.map(row =&gt; {
    if (row.id !== id) return row;
    const next = { ...row };
    next.details.note = "updated";
    return next;
  });
}

function immutable(rows, id) {
  return rows.map(row =&gt; row.id !== id ? row : {
    ...row,
    details: { ...row.details, note: "updated" },
  });
}

function run(label, update, expected) {
  const previous = fixture();
  const snapshot = JSON.stringify(previous);
  const next = update(previous, "R-B");
  const facts = [
    previous === next,
    previous[0] === next[0],
    previous[1] === next[1],
    previous[1].details === next[1].details,
    JSON.stringify(previous) === snapshot,
  ];
  assert.deepEqual(facts, expected, label + " references/snapshot");
  assert.deepEqual(next, [
    { id: "R-A", details: { note: "first", quantity: 1 } },
    { id: "R-B", details: { note: "updated", quantity: 2 } },
  ], label + " exact rows");
  console.log(label + ": previous B=" + previous[1].details.note +
    " next B=" + next[1].details.note + " snapshot-preserved=" + facts[4]);
  console.log("same identity: array=" + facts[0] + " A=" + facts[1] +
    " B=" + facts[2] + " B.details=" + facts[3]);
}
run("shallow", shallow, [false, true, false, true, false]);
run("immutable", immutable, [false, true, false, false, true]);
// Map always creates an array; these two calls made no value change.
const original = fixture();
const absent = immutable(original, "R-X");
assert.notEqual(absent, original);
assert.deepEqual(absent, original);
assert.equal(absent[0], original[0]);
assert.equal(absent[1], original[1]);
console.log("map missing: new array, same rows and values");
const edited = immutable(original, "R-B");
const repeated = immutable(edited, "R-B");
assert.notEqual(repeated, edited);
assert.notEqual(repeated[1], edited[1]);
assert.deepEqual(repeated, edited);
console.log("map repeated: new array and B, same values");

// Unique IDs are a known starting condition in this fixture.
function selective(rows, id, note) {
  const target = rows.find(row =&gt; row.id === id);
  if (!target) return { kind: "missing", rows };
  if (target.details.note === note) return { kind: "unchanged", rows };
  return { kind: "changed", rows: rows.map(row =&gt; row.id !== id ? row : {
    ...row, details: { ...row.details, note },
  }) };
}
const before = fixture();
const beforeText = JSON.stringify(before);
const missing = selective(before, "R-X", "updated");
const same = selective(before, "R-B", "second");
const changed = selective(before, "R-B", "updated");
const again = selective(changed.rows, "R-B", "updated");
for (const [label, result, kind, base] of [
  ["missing id", missing, "missing", before],
  ["same note", same, "unchanged", before],
  ["new note", changed, "changed", before],
  ["repeat new note", again, "unchanged", changed.rows],
]) {
  assert.equal(result.kind, kind, label + " outcome");
  assert.equal(result.rows === base, kind !== "changed", label + " reference");
  assert.equal(result.rows[0], base[0], label + " row A");
  if (kind !== "changed") assert.equal(result.rows[1], base[1], label + " row B");
  console.log(label + ": " + result.kind + "; same array=" + (result.rows === base));
}
assert.deepEqual(changed.rows, edited);
assert.notEqual(changed.rows[1], before[1]);
assert.notEqual(changed.rows[1].details, before[1].details);
assert.equal(JSON.stringify(before), beforeText);
console.log("Local JavaScript objects only; React render and API NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف أي مرجع تغيّر وأي لقطة بقيت كما كانت</summary>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>نسخ سطحي للصف</strong><p>المصفوفة وصف B جديدان، لكن <bdi dir="ltr">B.details</bdi> نفس المرجع. ملاحظة B في اللقطة السابقة والجديدة أصبحت <bdi dir="ltr">updated</bdi>. لقطة البداية تغيرت.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>نسخ مسار التغيير</strong><p>المصفوفة وصف B وتفاصيله مراجع جديدة؛ A يبقى كما كان. اللقطة السابقة تحتفظ بـ <bdi dir="ltr">second</bdi>، والجديدة <bdi dir="ltr">updated</bdi>، والكمية 2 لم تتغير.</p></div>
      </div>
      <p class="mt-2 leading-7">هذا يختبر هوية الكائنات والقيم قبل وبعد، ولا يحسب عدد مرات render أو يثبت سلوك memo. الحفاظ على مرجع A مقصود في هذا المثال؛ ليس شرطًا لكل بنية أو تحسين أداء مثبتًا.</p>
      <p class="mt-2 leading-7"><strong>تغيّر المرجع ليس دليل تغيير البيانات:</strong> map يرجع مصفوفة جديدة حتى عند غياب R-X، وإعادة نفس التعديل لصف B تعطي مصفوفة وصفًا جديدين مع القيم نفسها. في عقد العينة selective يرجّع missing للمعرّف الغائب وunchanged لنفس الملاحظة؛ الحالتان تحفظان المصفوفة والصفوف الحالية. changed فقط للتعديل الحقيقي، وينسخ مسار B ويحفظ A واللقطة السابقة. لا تُعلن نجاح تعديل لمعرّف غائب، ولا تضع علامة تغيير لمجرد إنشاء مرجع جديد. هذا فحص قيم محلية مع افتراض معرّفات فريدة، وليس حكمًا على نتيجة حفظ أو عدد render الفعلي.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب تغييرًا مقصودًا:</strong> في الدالة الثانية استبدل إنشاء details الجديدة بتعديل تفاصيل الصف القديم داخل نسخة سطحية؛ يفشل فحص اللقطة والمراجع. وجرّب تحديث A بدل B أو حذف الكمية من details الجديدة؛ لا يكفي نجاح التحقق من وجود صفين، لازم تتطابق هوية الصف والقيم المقصودة.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> إذا كانت هذه دالة التحديث النقية المعتمدة لديك، مرّرها مثل <bdi dir="ltr"><code>setRows(previous =&gt; immutable(previous, selectedId))</code></bdi> في مكوّنك بعد تعريفها وفق عقد مشروعك. اختبر بعدها المكوّن الفعلي وما ظهر عند تحديث B، والصف الآخر، والرجوع أو الإلغاء إن وُجد. وثّق في <bdi dir="ltr"><code>docs/REACT_ARCHITECTURE.md</code></bdi> ما بقي من بيانات اللقطة السابقة وأي فحوص لم تُنفذ. لم نختبر React render أو حفظًا أو API أو تزامن طلبات.</p>
    <a href="#react-state-snapshot-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لفحص التحديث من لقطة الحالة السابقة</a>
    <a href="/learn/react-components-state#react-nested-state-practice" class="inline-flex min-h-[44px] items-center font-bold underline">جرّب المقارنة المرئية للكائنات في الموقع</a>
    <!-- reader-example-return:react-nested-state-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="react-sort-snapshot-proof">
    <h4 id="react-sort-snapshot-proof" class="text-lg font-black">مختبر ترتيب العرض: ليش ترتيب القائمة الأصلية تغيّر؟</h4>
    <p class="mt-2 leading-7">عندنا قائمة طلبات تدريبية بترتيب وصول B ثم C ثم A، وقيم أولوية 10، 2، 2. بدنا عرضًا ثانيًا يرتبها تصاعديًا حسب الرقم، وعند التعادل حسب المعرّف، بدون تغيير ترتيب الوصول. دالة <code dir="ltr">sort()</code> تعيد ترتيب نفس المصفوفة وترجع مرجعها. فكّر في مكوّنين يشتركان بنفس القائمة: ترتيب العرض ليس إذنًا بتغيير بيانات المالك.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>sort_snapshot_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node sort_snapshot_lab.mjs</code></bdi> (Node.js 22+ دون حزم إضافية). التجربة تبدأ بمصفوفتين مستقلتين للمقارنة؛ ثم لقطة إضافية فيها أولوية مجهولة وقيمة صفر حقيقية. لا تشغّل React.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node · sort_snapshot_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ترتيب لقطة الحالة">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

function fixture() {
  return [
    { id: "B", priority: 10 },
    { id: "C", priority: 2 },
    { id: "A", priority: 2 },
  ];
}
const ids = rows =&gt; rows.map(row =&gt; row.id);
const byPriority = (a, b) =&gt; a.priority - b.priority;
const byPriorityAndId = (a, b) =&gt;
  byPriority(a, b) || a.id.localeCompare(b.id);

function unsafePreview(rows) {
  return rows.sort(byPriorityAndId);
}
function safePreview(rows) {
  return [...rows].sort(byPriorityAndId);
}

const first = fixture();
const firstView = first;
const bad = unsafePreview(first);
assert.deepEqual(ids(bad), ["A", "C", "B"]);
assert.deepEqual(ids(firstView), ["A", "C", "B"]);
assert.equal(bad, first);
console.log("in place: preview=" + ids(bad) +
  "; original=" + ids(firstView) + "; same array=true");

const original = fixture();
const snapshot = JSON.stringify(original);
const secondView = original;
const good = safePreview(original);
assert.deepEqual(ids(good), ["A", "C", "B"], "preview order");
assert.deepEqual(ids(secondView), ["B", "C", "A"], "source order");
assert.notEqual(good, original, "new array");
assert.equal(JSON.stringify(original), snapshot, "source values");
assert.equal(good[0], original[2], "A identity");
assert.equal(good[1], original[1], "C identity");
assert.equal(good[2], original[0], "B identity");
console.log("copied: preview=" + ids(good) +
  "; original=" + ids(secondView) + "; same array=false");

const ties = [...original].sort(byPriority);
assert.deepEqual(ids(ties), ["C", "A", "B"], "stable ties");
const numbers = original.map(row =&gt; row.priority);
assert.deepEqual([...numbers].sort(), [10, 2, 2], "default sort");
assert.deepEqual([...numbers].sort((a,b) =&gt; a-b), [2, 2, 10]);
console.log("priority-only: " + ids(ties) +
  "; default numbers=10,2,2; numeric=2,2,10");
assert.equal(JSON.stringify(original), snapshot, "final source");
// A different, explicit display contract: null is unknown, after known values.
// Only nonnegative safe integers or explicit null are accepted as priorities.
const partial = [
  { id: "N", priority: null },
  { id: "B", priority: 10 },
  { id: "Z", priority: 0 },
  { id: "A", priority: 2 },
];
const naive = safePreview(partial);
assert.deepEqual(ids(naive), ["N", "Z", "A", "B"], "null coerces to zero");
console.log("numeric subtraction: N,Z,A,B; null ties real zero");

function contractPreview(rows) {
  for (const {priority} of rows) {
    if (priority !== null &amp;&amp;
        (!Number.isSafeInteger(priority) || priority &lt; 0)) {
      return {status: "INVALID_PRIORITY", rows: []};
    }
  }
  const sorted = [...rows].sort((a, b) =&gt; {
    if (a.priority === null &amp;&amp; b.priority === null) {
      return a.id.localeCompare(b.id);
    }
    if (a.priority === null) return 1;
    if (b.priority === null) return -1;
    return byPriorityAndId(a, b);
  });
  return {status: "READY", rows: sorted};
}
const ready = contractPreview(partial);
assert.equal(ready.status, "READY");
assert.deepEqual(ids(ready.rows), ["Z", "A", "B", "N"], "unknown last");
assert.deepEqual(ids(partial), ["N", "B", "Z", "A"], "partial source order");
assert.equal(ready.rows[0], partial[2], "zero identity");
assert.equal(ready.rows[3].priority, null, "unknown retained");
const reversed = contractPreview([...partial].reverse());
assert.deepEqual(ids(reversed.rows), ["Z", "A", "B", "N"], "unknown last reversed");
console.log("explicit contract: Z,A,B,N; real zero first; null last");

const twoUnknown = [{id: "Q", priority: null}, ...partial];
const tieResult = contractPreview(twoUnknown);
assert.deepEqual(ids(tieResult.rows), ["Z", "A", "B", "N", "Q"], "unknown tie");
assert.deepEqual(ids(twoUnknown), ["Q", "N", "B", "Z", "A"]);
console.log("two unknown: Z,A,B,N,Q; source unchanged");

for (const [label, extra] of [
  ["missing", {id: "X"}],
  ["text", {id: "X", priority: "2"}],
  ["NaN", {id: "X", priority: NaN}],
  ["infinity", {id: "X", priority: Infinity}],
  ["negative", {id: "X", priority: -1}],
  ["fraction", {id: "X", priority: 1.5}],
]) {
  const invalid = [...partial, extra];
  const rejected = contractPreview(invalid);
  assert.deepEqual(rejected, {status: "INVALID_PRIORITY", rows: []}, label);
  assert.deepEqual(ids(invalid), ["N", "B", "Z", "A", "X"], "invalid source");
  console.log(label + ": INVALID_PRIORITY; not an empty successful list");
}
console.log("Local arrays only; React render, API and database NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ترتيب العرضين وهوية المصفوفة</summary>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>ترتيب مباشر</strong><p>العرضان أصبحا <bdi dir="ltr">A,C,B</bdi>؛ نفس مرجع المصفوفة. ترتيب الوصول الأصلي ضاع في هذه اللقطة.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>نسخ ثم ترتيب</strong><p>العرض المرتب <bdi dir="ltr">A,C,B</bdi> لكن الأصل <bdi dir="ltr">B,C,A</bdi>. مصفوفة جديدة، ونفس مراجع الصفوف غير المعدّلة. النسخ السطحي كافٍ لإعادة ترتيب العناصر فقط، مش لتعديل حقولها المتداخلة.</p></div>
      </div>
      <p class="mt-2 leading-7">الترتيب الرقمي تصاعديًا دون كسر التعادل يبقي C قبل A لأن قيمتيهما متساويتان؛ الترتيب المستقر يحافظ على ترتيبهما السابق. أضفنا المعرّف لعقد العرض المحدد هنا. للأرقام، الترتيب الافتراضي يقارن تمثيلها النصي، لذلك <bdi dir="ltr">10,2,2</bdi> وليس <bdi dir="ltr">2,2,10</bdi>. لا تستنتج ترتيب قاعدة البيانات من هذه التجربة.</p>
      <p class="mt-2 leading-7"><strong>حالة غير محسومة:</strong> في عقد العرض الإضافي، null تعني أولوية مجهولة وتأتي بعد القيم المعروفة. الطرح يحوّل null إلى صفر ويضع N قبل الصفر الحقيقي Z بسبب التعادل. نفحص الأصل أولًا، ثم نرتب نسخة العرض بحيث يصبح Z,A,B,N. إذا كانت الأولويتان مجهولتين، يحسم المعرّف الترتيب N ثم Q. غياب الحقل والنص والعدد غير المنتهي والسالب والكسر تُرفض في هذا العقد مع حالة INVALID_PRIORITY، لا رسالة «ما في نتائج». الصفر الصريح معروف ولا يتغير، والقيم المجهولة لا تُحوّل إلى صفر أو رقم كبير. هذه سياسة تدريبية، حدّد معناها وفق متطلبات مشروعك.</p>
    </details>
    <p class="mt-2 leading-7"><strong>جرّب فشلًا مقصودًا:</strong> احذف النسخ في <bdi dir="ltr">safePreview</bdi>، أو احذف كسر التعادل من comparator، أو قارن الأولوية كنص بدل الرقم. فحص ترتيب العرض والمصدر لازم يرفض التغيير غير المطابق للعقد؛ عدد الصفوف وحده لا يكفي.</p>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> اشتق قائمة العرض من state بدون تعديلها، وحدّد طريقة الترتيب والتعادل ومعنى القيمة المجهولة وغير الصالحة حسب قرار المنتج. افحص في مكوّنك الفعلي أن العرض الآخر بقي بترتيبه، والاختيار يظل مرتبطًا بالمعرّف. وثّق المتوقع والمرصود في <bdi dir="ltr"><code>docs/REACT_ARCHITECTURE.md</code></bdi>. لم يُنفّذ React render أو API أو قاعدة بيانات فعلية، ولا فحص أداء.</p>
    <a href="#react-nested-state-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold underline underline-offset-4">راجع حدود النسخ السطحي للكائنات</a>
    <!-- reader-example-return:react-sort-snapshot-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="react-derived-selection-proof">
    <h4 id="react-derived-selection-proof" class="text-lg font-black">مثال React: بقيت البطاقة نفسها بالمعرّف، بس ليش بياناتها قديمة؟</h4>
    <p class="mt-2 leading-7">في قائمة تدريبية فيها كاميرا A بكمية 2 وحامل B بكمية 3، اختَر A. لو خزّنت كائنها عند الاختيار في state، ثم وصلت قائمة جديدة فيها نفس المعرّف بكمية صفر، فالكائن المخزن لا يتجدد تلقائيًا. المشكلة ليست في key أو تعديل كائن قديم، بل في وجود نسختين من بيانات القراءة يمكن أن تتعارضا.</p>
    <p class="mt-2 leading-7">في هذه العينة نحفظ اختيار المستخدم كمعرّف، ونشتق كائن العرض من القائمة الحالية. إذا غاب A، نبقي المعرّف ونوضح أن السجل غير موجود في القائمة الحالية؛ إذا عاد بكمية 4 يظهر مجددًا. يمكن أن يقرر مشروع آخر مسح الاختيار عند الحذف. هذا مثال عرض قراءة، لا مسودة تحرير تحتاج الحفاظ على تغييرات المتعلم.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">React JSX · derived selection inside a component</span><button class="copy-btn" type="button" aria-label="نسخ مقارنة اشتقاق اختيار React">نسخ الكود</button></div>
      <pre class="code-content"><code>// Partial example inside a component, not a standalone app.
const [selectedId, setSelectedId] = useState(INITIAL[0].id);
const [copied, setCopied] = useState(INITIAL[0]);

// rows is the current list, replaced by its owner.
const current = rows.find(row =&gt; row.id === selectedId);

function select(row) {
  setSelectedId(row.id);
  setCopied(row);
}
// Compare copied (at selection time) and current (derived now).</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">توقّع القيم بعد تغيّر القائمة دون إعادة الاختيار</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>قبل التحديث: A موجودة والكمية 2 في العرضين.</li>
        <li>تحديث القائمة إلى A بكمية صفر: المخزّن 2 والمشتق صفر. صفر قيمة لسجل موجود، مش غياب سجل.</li>
        <li>قائمة بدون A: المخزّن ما زال 2، والمشتق غير موجود ضمن القائمة الحالية؛ لا نخترع صفرًا أو نختار أول بطاقة بدلًا من A بصمت.</li>
        <li>إعادة A بكمية 4: المشتق 4، والمخزّن 2 حتى تختار البطاقة مجددًا. اختيار B صراحةً يغيّر العرضين إلى B بكمية 3.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">افتح التمرين التفاعلي لتجرب هذه الانتقالات بترتيبها. لا تحسب عدد مرات render من النتيجة المرئية، ولا تعتبرها فحص API أو حفظًا أو تحققًا من صلاحية. في <bdi dir="ltr"><code>docs/REACT_ARCHITECTURE.md</code></bdi> وثّق مالك القائمة، ما تخزّنه كاختيار، وطريقة التعامل مع المعرّف المفقود بحسب عقد مشروعك. إذا ما شغّلت التمرين سجّل «لم يُنفّذ».</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">لكن لو عندي مسودة تحرير، هل أشتقها من القائمة كل مرة؟</summary>
      <p class="mt-2 leading-7">لا. القراءة الحالية ومسودة المستخدم لهما وظيفتان مختلفتان. نفترض أن كمية A المقروءة 2؛ عدّل المستخدم مسودة A إلى 5، ثم وصلت قراءة جديدة لنفس A بكمية 4. يجب أن تبقى المسودة 5 حتى يختار المستخدم المراجعة أو الإلغاء؛ هذا ليس إثباتًا أن 5 حُفظت. إذا وافق صراحة على ترك المسودة وفتح B بكمية 3، فلا يجوز حمل مسودة A إلى B.</p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">React JSX · editor identity (partial)</span><button class="copy-btn" type="button" aria-label="نسخ مثال هوية مسودة React">نسخ الكود</button></div>
        <pre class="code-content"><code>// After an explicit decision to leave the previous draft:
&lt;Editor key={row.id} row={row} /&gt;
// Inside Editor: initialize once per mounted record.
const [draft, setDraft] = useState(() =&gt; row.quantity);
// Same id + fresh row: preserve draft; review any conflict.
// Different id: React mounts a fresh Editor.
// Never use row.quantity as the identity key.</code></pre>
      </div>
      <ul class="space-y-2 text-sm leading-7">
        <li>قبل التعديل: السجل A، المسودة 2 والقراءة 2.</li>
        <li>بعد التحرير وتحديث القراءة: A، المسودة 5 والقراءة 4. إعادة التركيب عند كل كمية جديدة قد تمحو المسودة.</li>
        <li>احتفظ أيضًا بكمية البداية 2 لتعرف أن القراءة تغيّرت إلى 4، وليس فقط أن المسودة 5 تختلف عن الشاشة. في التمرين التفاعلي، إذا اخترت بدء مسودة من القراءة الحالية للمكوّن الأول وصادقت عليها، تصبح البداية والمسودة 4 في هذا المكوّن فقط، ويبقى الآخر 5. إذا تغيّرت القراءة أثناء التأكيد، ألغِ القرار القديم وراجع القراءة الجديدة. هذه توقعات للمحاكاة المحلية، لا حفظ أو معالجة تعارض على الخادم.</li>
        <li>بعد قرار التبديل إلى B: بمفتاح المعرّف تبدأ مسودة B من 3؛ دون المفتاح قد تبقى مسودة A بقيمة 5 داخل مكوّن يعرض B.</li>
      </ul>
      <p class="mt-2 leading-7">في مشروعك حدّد ما يحصل عند وجود مسودة غير محفوظة، وما إذا كان المستخدم يريد حفظها أو تركها أو الرجوع إليها. المفتاح وحده لا يحل التعارض أو يحفظ البيانات. اختبر القراءة الجديدة لنفس المعرّف والتبديل بين معرّفين فعليين؛ سجّل ما شاهدت أو «لم يُنفّذ».</p>
    </details>
    <a href="/learn/react-components-state#react-derived-selection-practice" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">جرّب الاختيار مع تحديث القائمة في الموقع</a>
    <!-- reader-example-return:react-derived-selection-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="react-listener-cleanup-proof">
    <h4 id="react-listener-cleanup-proof" class="text-lg font-black">مختبر تنظيف الاشتراك: غيّرنا المجموعة، ليش الرد القديم لسه يشتغل؟</h4>
    <p class="mt-2 leading-7">نفترض مكوّنًا يعرض معدات المجموعة A ويستمع لحدث تحديث، وبعد اختيار B يحتاج اشتراك B بدل A. عند إزالة الاشتراك باستخدام دالة جديدة، حتى لو كانت بنفس النص، فهي ليست نفس مرجع دالة الاشتراك. لذلك يمكن أن يظل المستمع القديم موجودًا. وحتى عند الاحتفاظ بمرجع الدالة، يجب أن تتطابق هوية المصدر ونوع الحدث وقيمة <bdi dir="ltr"><code>capture</code></bdi> عند الإزالة. خلّينا نفحص الحالتين بدل الاعتماد على اسم الدالة وحده.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> نرسل حدثًا واحدًا قبل التبديل، وحدثًا بعد التبديل، وحدثًا بعد الإلغاء. هل تسجّل الدالة الخاطئة A ثم A وB، أم B فقط؟ نستخدم كائن <bdi dir="ltr"><code>EventTarget</code></bdi> مستقلًا لكل تجربة ونزيل كل المستمعين في النهاية.</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>listener_cleanup_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node listener_cleanup_lab.mjs</code></bdi> (Node.js 22+ دون حزم إضافية). هذا تشغيل Node محلي لأحداث اصطناعية، بدون شبكة أو React أو خدمة إشعارات. الجزء الأخير يتضمن دالة مستقلة يمكن تشغيلها أيضًا على EventTarget في المتصفح للمقارنة؛ النتائج أدناه لنطاق النسختين المقاسوَتين.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node · listener_cleanup_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تنظيف الاشتراك">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

function compare(label, broken, expected) {
  const target = new EventTarget();
  const registered = [];
  const calls = [];
  const outputs = [];
  function subscribe(group) {
    const onRefresh = () =&gt; calls.push(group);
    registered.push(onRefresh);
    target.addEventListener("refresh", onRefresh);
    return () =&gt; {
      // Wrong: a new function is not the registered callback.
      const toRemove = broken ? () =&gt; calls.push(group) : onRefresh;
      target.removeEventListener("refresh", toRemove);
    };
  }
  function emit() {
    const start = calls.length;
    target.dispatchEvent(new Event("refresh"));
    outputs.push(calls.slice(start));
  }

  try {
    const stopA = subscribe("A");
    emit();
    stopA();
    const stopB = subscribe("B");
    emit();
    stopB();
    emit();
    assert.deepEqual(outputs, expected, label + " callbacks");
    console.log(label, JSON.stringify(outputs));
  } finally {
    // Remove even the deliberately retained training callbacks.
    for (const callback of registered)
      target.removeEventListener("refresh", callback);
  }
  const count = calls.length;
  target.dispatchEvent(new Event("refresh"));
  assert.equal(calls.length, count, label + " final cleanup");
  console.log(label, "cleanup verified");
}

compare("wrong", true, [["A"], ["A", "B"], ["A", "B"]]);
compare("correct", false, [["A"], ["B"], []]);

// A separate target: one callback can have two registrations
// for the same event type with distinct capture values.
function captureIdentity() {
  const target = new EventTarget();
  let count = 0;
  const callback = () =&gt; count++;
  const emit = () =&gt; {
    const before = count;
    target.dispatchEvent(new Event("refresh"));
    return count - before;
  };

  try {
    target.addEventListener("refresh", callback, { capture: true });
    target.removeEventListener("refresh", callback, { capture: false });
    const wrongCapture = emit();
    assert.equal(wrongCapture, 1, "wrong capture retains listener");
    console.log("wrong capture", wrongCapture);

    target.addEventListener("refresh", callback, { capture: false });
    target.addEventListener("refresh", callback, { capture: false });
    const two = emit();
    assert.equal(two, 2, "two distinct capture registrations");
    console.log("two capture values", two);

    target.removeEventListener("refresh", callback, { capture: false });
    const remaining = emit();
    assert.equal(remaining, 1, "capture true remains");
    console.log("capture true remains", remaining);

    target.removeEventListener("refresh", callback, { capture: true });
    const none = emit();
    assert.equal(none, 0, "both registrations removed");
    console.log("both removed", none);
  } finally {
    target.removeEventListener("refresh", callback, { capture: false });
    target.removeEventListener("refresh", callback, { capture: true });
  }
  assert.equal(emit(), 0, "final capture cleanup");
}
captureIdentity();

// once removes a listener after its first event, not on a context change.
function onceAtSwitch(cancelOld, expected) {
  const target = new EventTarget();
  const old = new AbortController();
  const current = new AbortController();
  const calls = [];
  const outputs = [];
  function emit() {
    const before = calls.length;
    target.dispatchEvent(new Event("refresh"));
    outputs.push(calls.slice(before));
  }
  try {
    target.addEventListener("refresh", () =&gt; calls.push("A"),
      { once: true, signal: old.signal });
    if (cancelOld) old.abort();
    target.addEventListener("refresh", () =&gt; calls.push("B"),
      { once: true, signal: current.signal });
    emit();
    emit();
    assert.deepEqual(outputs, expected, "once after switch");
    console.log(cancelOld ? "once and abort" : "once alone",
      JSON.stringify(outputs));
  } finally {
    old.abort();
    current.abort();
  }
  const before = calls.length;
  target.dispatchEvent(new Event("refresh"));
  assert.equal(calls.length, before, "once final cleanup");
}
onceAtSwitch(false, [["A", "B"], []]);
onceAtSwitch(true, [["B"], []]);

// An aborted signal is not reset for another subscription.
{
  const target = new EventTarget();
  const retired = new AbortController();
  retired.abort();
  let count = 0;
  target.addEventListener("refresh", () =&gt; count++,
    { signal: retired.signal });
  target.dispatchEvent(new Event("refresh"));
  assert.equal(count, 0, "aborted signal cannot subscribe again");
  console.log("already aborted signal", count);
}
// Removal prevents new callbacks, not completion of work already started.
async function inFlightAtSwitch(guard, expected) {
  const target = new EventTarget();
  const old = new AbortController();
  const current = new AbortController();
  let release;
  const pending = new Promise(resolve =&gt; { release = resolve; });
  const jobs = [];
  let started = 0;
  let finished = 0;
  let displayed = "-";
  const emit = () =&gt; target.dispatchEvent(new Event("refresh"));
  try {
    target.addEventListener("refresh", () =&gt; {
      started++;
      jobs.push(pending.then(value =&gt; {
        finished++;
        if (!guard || !old.signal.aborted) displayed = value;
      }));
    }, { signal: old.signal });
    emit(); // A has started and waits on the controlled promise.
    old.abort(); // stop future events
    target.addEventListener("refresh", () =&gt; { displayed = "B"; },
      { signal: current.signal });
    emit(); // Only B responds to the new event.
    assert.equal(started, 1, "no new old callback after cleanup");
    assert.equal(displayed, "B", "current result before late completion");
    release("A");
    await Promise.all(jobs);
    assert.equal(finished, 1, "old work already started still finished");
    assert.equal(displayed, expected, "late completion guard");
    console.log(guard ? "cleanup and guard" : "cleanup only",
      "old-started=" + started, "old-finished=" + finished,
      "displayed=" + displayed);
  } finally {
    old.abort();
    current.abort();
    release("A");
    await Promise.all(jobs);
  }
}
await inFlightAtSwitch(false, "A");
await inFlightAtSwitch(true, "B");
// Same probe can be run on a browser EventTarget. Only the counts
// measured on the runtime at hand are evidence; do not infer a second
// registration or reassign signal ownership from identical callback names.
function signalReuseProbe(mode) {
  const target = new EventTarget();
  const old = new AbortController();
  const current = new AbortController();
  let calls = 0;
  const callback = () =&gt; calls++;
  const newCallback = () =&gt; calls++;
  const emit = () =&gt; {
    const before = calls;
    target.dispatchEvent(new Event("refresh"));
    return calls - before;
  };
  const withOld = { signal: old.signal };
  const withCurrent = { signal: current.signal };
  try {
    target.addEventListener("refresh", callback, withOld);
    if (mode === "duplicate") {
      target.addEventListener("refresh", callback, withCurrent);
      const first = emit();
      current.abort();
      const second = emit();
      old.abort();
      return [first, second, emit()];
    }
    target.removeEventListener("refresh", callback);
    if (mode === "retire first") old.abort();
    const next = mode === "distinct callback" ? newCallback : callback;
    target.addEventListener("refresh", next, withCurrent);
    const first = emit();
    old.abort();
    const second = emit();
    current.abort();
    return [first, second, emit()];
  } finally {
    old.abort();
    current.abort();
    target.removeEventListener("refresh", callback);
    target.removeEventListener("refresh", newCallback);
  }
}
// End shared runtime probe.
for (const mode of ["duplicate", "reuse", "retire first", "distinct callback"]) {
  const observed = signalReuseProbe(mode);
  assert.equal(observed[0], 1, mode + " initial callback count");
  assert.equal(observed[2], 0, mode + " final callback count");
  if (mode === "retire first" || mode === "distinct callback") {
    assert.deepEqual(observed, [1, 1, 0], mode + " isolated signal");
  }
  console.log(mode + " signal", JSON.stringify(observed));
}
console.log("Local EventTarget only; React lifecycle and API NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف من استجاب لكل حدث</summary>
      <div class="grid gap-2 sm:grid-cols-2 mt-2 text-sm leading-7">
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>إزالة بدالة أخرى (خطأ مقصود)</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">[["A"], ["A", "B"], ["A", "B"]]</pre><p>التبديل ما أزال مستمع A، والإلغاء ما أزال مستمع B. الحدث الواحد لا يثبت أن ردًا واحدًا صدر.</p></div>
        <div class="min-w-0 rounded-lg border border-[var(--border-color)] p-3"><strong>إزالة بنفس مرجع الدالة</strong><pre dir="ltr" class="whitespace-pre-wrap text-left">[["A"], ["B"], []]</pre><p>بعد التبديل يستجيب B فقط، وبعد الإلغاء لا يستجيب أحد. التحقق الأخير يتأكد من تنظيف المستمعين في التجربتين.</p></div>
      </div>
      <p class="mt-2 leading-7"><strong>نفس الدالة، إعداد مختلف:</strong> سجّلنا callback واحدًا مع <bdi dir="ltr"><code>capture: true</code></bdi>، ثم حاولنا إزالته مع <bdi dir="ltr"><code>capture: false</code></bdi>. النداء بقي واحدًا. سجّلنا الدالة نفسها مرتين مع false؛ التسجيل المطابق المكرر لا يضيف مستمعًا جديدًا، لكن تسجيل true السابق بقي، فصارا نداءين. إزالة false تترك true (نداء واحد)، وإزالة true بعد ذلك تترك صفرًا. هذه تجربة هوية التسجيل على EventTarget منفرد، لا تسلسل مرور الحدث بعناصر DOM.</p>
      <p class="mt-2 leading-7"><strong>حالة ثانية: لم يصل أول حدث بعد.</strong> سجّلنا A بخيار <bdi dir="ltr"><code>once: true</code></bdi> ثم بدّلنا إلى B قبل أي refresh. حتى لو كان المستمع يعمل مرة واحدة فقط، في التجربة الأولى يستجيب A وB معًا لأول حدث، ولا أحد للثاني. في التجربة الثانية نلغي إشارة A عند تبديل السياق باستخدام <bdi dir="ltr"><code>AbortController</code></bdi>؛ يستجيب B وحده ثم لا أحد. إشارة أُلغيَت لا تُصفّر؛ تسجيل جديد باستخدامها لا يستجيب. أنشئ controller مستقلًا لكل دورة اشتراك. هذه التجربة لا تتضمن طلب fetch.</p>
      <p class="mt-2 leading-7"><strong>حالة ثالثة: العمل بدأ قبل التنظيف.</strong> نرسل حدث A قبل التبديل؛ ينطلق callback وينتظر Promise محلية نتحكم بموعد حلها. بعد إلغاء اشتراك A، حدث جديد يحدّث B وحدها (عداد نداءات A يبقى 1). لكن عند حل الوعد القديم، العمل الذي بدأ ما زال يكمل (old-finished=1) وفي التجربة الأولى يعرض A بدل B. في الثانية نفحص إشارة الدورة القديمة قبل تحديث القيمة، فيبقى العرض B. التنظيف صحيح في التجربتين؛ الفرق في حراسة أثر الإكمال. الإشارة هنا لا تتصل بالوعد لإلغائه؛ لا نعلن أن العمل أو طلب شبكة توقف.</p>
      <p class="mt-2 leading-7">في مكوّن React الفعلي، لو استخدمت <bdi dir="ltr"><code>useEffect</code></bdi> للاشتراك بمصدر أحداث خارجي، احتفظ بالدالة داخل التأثير وارجع دالة تنظيف تزيل نفس الدالة من نفس المصدر والنوع وبنفس قيمة capture. ضع القيم التي يعتمد عليها التأثير ضمن الاعتماديات؛ عند تغيّرها يتم تنظيف الاشتراك السابق قبل إنشاء الجديد، وعند إزالة المكوّن يتم التنظيف. لا تعتمد على عدد نداءات setup في وضع التطوير لقياس وظائف المستخدم.</p>
      <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7" role="group" aria-label="مقارنة إشارة الاشتراك في Node والمتصفح">
        <strong>هل التسجيل المكرر بالإشارة الجديدة يبدّل ملكية الاشتراك؟</strong>
        <p>نستخدم نفس EventTarget والنوع والدالة وcapture الافتراضي. نسجّل عدد النداءات الجديدة لكل حدث، قبل الإلغاء وبعده، لا العداد التراكمي. التسجيل المكرر لا يصنع مستمعًا ثانيًا، لكن أثر الإشارة ليس متطابقًا في النسختين اللتين فحصناهما.</p>
        <dl class="my-2 grid gap-2 sm:grid-cols-2">
          <div class="rounded-lg border border-[var(--border-color)] p-2"><dt class="font-bold">تسجيل مطابق بإشارة ثانية، ثم إلغاء الثانية</dt><dd><bdi dir="ltr">Node 24.24.0: [1,0,0]</bdi><br/><bdi dir="ltr">Chromium 158: [1,1,0]</bdi></dd></div>
          <div class="rounded-lg border border-[var(--border-color)] p-2"><dt class="font-bold">إزالة الدالة وإعادة تسجيلها، ثم إلغاء الإشارة القديمة</dt><dd><bdi dir="ltr">Node / Chromium: [1,0,0]</bdi></dd></div>
          <div class="rounded-lg border border-[var(--border-color)] p-2"><dt class="font-bold">إلغاء القديمة قبل تسجيل الجديدة</dt><dd><bdi dir="ltr">Node / Chromium: [1,1,0]</bdi></dd></div>
          <div class="rounded-lg border border-[var(--border-color)] p-2"><dt class="font-bold">إزالة القديمة وتسجيل دالة مختلفة للدورة الجديدة</dt><dd><bdi dir="ltr">Node / Chromium: [1,1,0]</bdi></dd></div>
        </dl>
        <p>لا تستخدم إعادة التسجيل بنفس الدالة مع AbortSignal مختلف كطريقة نقل ملكية الاشتراك. ألغِ دورة الاشتراك القديمة أولًا قبل إنشاء الجديدة، أو احتفظ بدالة مستقلة لكل دورة وأزلها من نفس المصدر والنوع وقيمة capture. في Chromium المقاس إلغاء الإشارة الثانية في التسجيل المكرر لم يزل المستمع الأول؛ في Node المقاس أزاله. وفي النسختين، إزالة الدالة وإعادة تسجيلها قبل إلغاء الإشارة القديمة لم تمنع الإشارة القديمة من إزالة التسجيل الجديد في هذه العينة. هذه مقارنة تشغيل مرصودة، لا حكم على كل إصدارات Node أو المتصفحات أو React. في الكود تشغّل Node الدالة وتطبع العدّ، وللمقارنة بنطاق متصفحك انسخ تعريف signalReuseProbe وحده واستدعِه بالخيارات الأربعة داخل صفحة تدريب فارغة، دون كود المشروع أو بيانات خاصة. <a href="https://dom.spec.whatwg.org/#concept-event-listener-add" class="underline">مرجع DOM: إضافة مستمع الحدث</a>.</p>
      </div>
      <p class="mt-2 leading-7">هذا المثال لا يكرر جدولة React ولا يثبت أن استجابة شبكة قديمة أُلغيت؛ هو فحص لهوية التسجيل (المصدر، النوع، مرجع الدالة، capture) وعدد النداءات من EventTarget محلي مع دالة مقارنة منفصلة على Chromium 158، مع حالة تنظيف قبل أول حدث وإشارة أُلغيَت، ومقارنة إكمال عمل محلي سبق التنظيف. غيّر الإزالة الصحيحة في نسخة مستقلة لتستخدم دالة جديدة؛ فحص callbacks يجب أن يفشل. أعد الكود الأصلي.</p>
    </details>
    <p class="mt-2 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/REACT_ARCHITECTURE.md</code></bdi> حدّد المصدر ووقت الاشتراك وتغيّر السياق والتنظيف. افحص فعليًا في مكوّنك أن الحدث بعد التبديل يحدّث المجموعة الحالية فقط، وأن المكوّن الذي أُزيل لا يعالج حدثًا جديدًا، واختبر على حدة ما بدأ قبل التنظيف وكيف تمنع تحديثًا متأخرًا من دورة قديمة. اكتب «لم يُنفّذ» إن لم تجرّب المكوّن؛ المختبر المحلي ليس فحصًا لاعتماديات useEffect أو API.</p>
    <a href="#react-search-response-order" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">راجع الفرق بين تنظيف اشتراك ووصول رد بحث قديم</a>
    <a href="/learn/react-components-state#react-subscription-practice" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">جرّب دورة useEffect الحقيقية داخل التدريب</a>
    <!-- reader-example-return:react-listener-cleanup-proof -->
  </section>

  <!-- 3. Server vs Client Components in React 19 -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. مكونات الخادم والعميل في React 19 وتوجيه <code>'use client'</code></h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في <strong>Next.js App Router</strong>، ملفات الصفحات والتخطيطات مكونات خادم افتراضيًا. كلمة «خادم» بتقول <strong>وين يشتغل كود المكوّن</strong>، مش <strong>متى تتجهّز الصفحة</strong>. بعض الصفحات تتجهّز مسبقًا؛ وبعضها يتجهّز وقت الطلب إذا احتاج بيانات خاصة بالطلب.
    </p>
    <p class="mt-2 leading-8 text-[var(--text-muted)]">اختَر مكوّن عميل للجزء اللي بدّه حالة تفاعلية أو واجهة برمجة خاصة بالمتصفح، مثل:</p>
    <ul class="list-disc list-inside space-y-1 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4 mt-2">
      <li>استخدام خطافات الحالة مثل <code>useState</code> أو <code>useEffect</code></li>
      <li>الاستماع لأحداث المتصفح مثل <code>onClick</code> أو <code>onChange</code></li>
      <li>استخدام واجهات برمجة المتصفح (Browser APIs مثل <code>localStorage</code>)</li>
    </ul>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      ضع <code dir="ltr">'use client';</code> قبل الاستيرادات في الملف اللي يبدأ عنده الجزء التفاعلي. لا تحتاج تضيفه لكل ملف تحته، ولا توسّع الحد لكل الصفحة إذا كان زر أو فلتر يكفي.
    </p>
    <section aria-labelledby="react-first-html-example" class="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
      <h4 id="react-first-html-example" class="text-lg font-black">مثال: فلتر ظاهر قبل ما يصير تفاعلي</h4>
      <p class="mt-2 text-sm leading-7">في BorrowHub، صفحة المعدات تعرض العنوان والقائمة، وفلتر الحالة مكوّن عميل. عند أول فتح، ممكن تشوف الفلتر ضمن HTML الأولي. تفاعل React مثل تصفية القائمة حسب الحالة يشتغل بعد أن يربط JavaScript معالجات الأحداث بالصفحة (<span dir="ltr">Hydration</span>).</p>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
        <summary class="min-h-11 cursor-pointer rounded-xl px-3 py-2 font-bold leading-7 focus-visible:outline-2 focus-visible:outline-offset-2">بدك تحفظ آخر اختيار بـ localStorage. وين تقراه؟</summary>
        <p class="border-t border-[var(--border-color)] p-3 text-sm leading-7">اعرض قيمة أولية ثابتة مثل «كل المعدات»، واقرأ <code dir="ltr">localStorage</code> بعد التركيب داخل <code dir="ltr">useEffect</code>، مش أثناء توليد العرض الأول. إذا القيمة مش موجودة أو المتصفح منع التخزين، خليك على الخيار الأولي. وجود <code dir="ltr">'use client'</code> ما بيعني أن أول HTML يتولّد حصريًا في المتصفح.</p>
      </details>
      <p class="mt-3 text-sm leading-7"><a class="font-bold underline" href="https://nextjs.org/docs/15/app/getting-started/server-and-client-components">مرجع Next.js 15: مكونات الخادم والعميل</a></p>
    </section>
  </div>


  <section aria-labelledby="react-shortcut-readiness" class="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="react-shortcut-readiness" class="text-lg font-black">تمرين: متى نقدر نوعد الطالب إن اختصار الكيبورد شغّال؟</h4>
    <p class="mt-2 leading-7">خلّينا نجرّب فهرس الدروس نفسه: روابط الدروس وحقل البحث ممكن يبينوا قبل تحميل JavaScript. اختصار <kbd dir="ltr">Alt+/</kbd> ما يقدر ينقل التركيز للحقل إلا بعد تركيب معالج الاختصار. ظهور الكلمة على الشاشة ما يثبت إن المعالج صار جاهز.</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)]">
      <summary class="min-h-11 cursor-pointer px-3 py-2 font-bold">اكشف طريقة الفحص على حالتين</summary>
      <ol class="border-t border-[var(--border-color)] py-3 pe-3 ps-8 list-decimal space-y-2 leading-7">
        <li><strong>بدون JavaScript:</strong> جرّب فتح رابط درس عادي. تلميح الاختصار المفروض ما يظهر كأنه شغّال، وخصيصة <code dir="ltr">aria-keyshortcuts</code> ما تعلن عنه.</li>
        <li><strong>بعد تركيب المعالج:</strong> انتظر ظهور التلميح ثم اضغط الاختصار من خارج حقل كتابة. الفحص هو انتقال التركيز فعلًا إلى البحث، مش مجرد وجود التلميح. لا تخطف اختصارات شخص عم يكتب داخل حقل.</li>
      </ol>
    </details>
    <p class="mt-3 leading-7"><strong>طبّقها:</strong> اكتب في سجل الاختبار مشاهدتك قبل وبعد التركيب. عدم توفر اختصار يعتمد على JavaScript لما يكون JavaScript مطفأ لا يعني أن روابط القراءة معطلة. وإذا النظام أو المتصفح حجز الاختصار، استخدم زر البحث أو الانتقال بالكيبورد ولا تعمم النتيجة على أجهزة أخرى.</p>
  </section>

  <!-- 4. Concrete Code Example: StatusBadge & EquipmentCard -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. كود مكون معتمد لمشروع BorrowHub: <code>StatusBadge.tsx</code></h3>
    <p class="leading-8 text-[var(--text-muted)]">
      نموذج تطبيقي لمكون ذري نقي يستقبل نوع الحالة <code>LoanStatus</code> المعرّف في الموضوع 30 ويعرض الشارة باللون والرمز المتوافق مع نظام التصميم:
    </p>

    <!-- Code Block: StatusBadge Component -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">React (TSX) · src/components/common/StatusBadge.tsx</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود المكون">نسخ الكود</button>
      </div>
      <pre class="code-content"><code>import React from 'react';
import { LoanStatus } from '@/src/types/project';

interface StatusBadgeProps {
  status: LoanStatus;
  className?: string;
}

const STATUS_CONFIG: Record&lt;LoanStatus, { label: string; bg: string; text: string; dot: string }&gt; = {
  pending: {
    label: 'قيد المراجعة',
    bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800',
    text: 'text-amber-800 dark:text-amber-300',
    dot: 'bg-amber-500',
  },
  approved: {
    label: 'تمت الموافقة',
    bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800',
    text: 'text-blue-800 dark:text-blue-300',
    dot: 'bg-blue-500',
  },
  active: {
    label: 'نشطة حالياً',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800',
    text: 'text-emerald-800 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  returned: {
    label: 'تم الإرجاع',
    bg: 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800',
    text: 'text-slate-700 dark:text-slate-300',
    dot: 'bg-slate-400',
  },
  rejected: {
    label: 'مرفوض',
    bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800',
    text: 'text-rose-800 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
};

export const StatusBadge: React.FC&lt;StatusBadgeProps&gt; = ({ status, className = '' }) => {
  const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.pending;

  return (
    &lt;span
      className={\`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border \${config.bg} \${config.text} \${className}\`}
    &gt;
      &lt;span className={\`w-1.5 h-1.5 rounded-full \${config.dot}\`} aria-hidden="true" /&gt;
      &lt;span&gt;{config.label}&lt;/span&gt;
    &lt;/span&gt;
  );
};</code></pre>
    </div>

    <!-- Testing Callout -->
    <div class="callout tip my-6">
      <div class="callout-header">
        <span class="callout-icon">💡</span>
        <span>اختبار المكونات في عزلة تامة دون خادم خلفي</span>
      </div>
      <p class="leading-7">
        لاحظ كيف أن مكون <code>StatusBadge</code> ومكون <code>EquipmentCard</code> يمكن اختبارهما وتجريبهما في صفحة فحص معزولة بتمرير خصائص تجريبية (Mock Props) مثل <code>status="active"</code>، دون الحاجة للاتصال بأي شبكة أو انتظار بناء خادم backend.
      </p>
    </div>
  </div>

  <!-- 5. Structural Diagram / SVG Flow -->
  <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (31): هرمية المكونات وتدفق البيانات والحالة في شاشة تصفح المعدات</h4>
  <p id="react-components-state-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll style="--diagram-native-width:820px" dir="ltr" role="region" tabindex="0" aria-label="عرض هرمية مكونات React بالحجم الكامل" aria-describedby="react-components-state-diagram-scroll-help">
    <svg viewBox="0 0 820 280" width="820" height="280" style="background: #0f172a; border-radius: 12px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="مخطط هرمية مكونات ريفاكت وتدفق الحالة">
        <rect data-diagram-ground x="0" y="0" width="820" height="280" rx="12" fill="#0f172a"/>
        <!-- Root View Container -->
        <rect x="20" y="20" width="780" height="240" rx="12" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
        <text x="350" y="50" text-anchor="middle" fill="#60a5fa" font-size="16" font-weight="bold">EquipmentCatalogView (المكون الأب · يحتفظ بالحالة State)</text>
        <text x="720" y="50" text-anchor="middle" fill="#94a3b8" font-size="12" font-family="monospace">'use client'</text>

        <!-- Subcomponent 1: Search & Filter -->
        <rect x="50" y="75" width="330" height="90" rx="8" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
        <text x="215" y="105" fill="#f8fafc" font-size="14" font-weight="bold" text-anchor="middle">FilterBar &amp; SearchInput</text>
        <text x="215" y="130" fill="#94a3b8" font-size="11" text-anchor="middle">Props: searchQuery, categoryId</text>
        <text x="215" y="150" fill="#34d399" font-size="11" text-anchor="middle">Callback: onFilterChange(newFilters) ⬆️</text>

        <!-- Subcomponent 2: Grid & Cards -->
        <rect x="420" y="75" width="350" height="170" rx="8" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
        <text x="595" y="105" fill="#f8fafc" font-size="14" font-weight="bold" text-anchor="middle">EquipmentGrid (قائمة الكروت)</text>
        
        <!-- Individual Card inside Grid -->
        <rect x="440" y="125" width="310" height="105" rx="6" fill="#1e293b" stroke="#475569" stroke-width="1"/>
        <text x="595" y="150" fill="#e2e8f0" font-size="13" font-weight="bold" text-anchor="middle">EquipmentCard (مكون العرض)</text>
        <text x="595" y="172" fill="#94a3b8" font-size="11" text-anchor="middle">Props: item: Equipment ⬇️</text>
        
        <!-- StatusBadge inside Card -->
        <rect x="490" y="185" width="210" height="32" rx="16" fill="#064e3b" stroke="#059669" stroke-width="1"/>
        <text x="595" y="206" fill="#6ee7b7" font-size="12" font-weight="bold" text-anchor="middle">StatusBadge (حالة التوفر)</text>

        <!-- Flow description below FilterBar -->
        <rect x="50" y="180" width="330" height="65" rx="6" fill="#022c22" stroke="#059669" stroke-width="1"/>
        <text x="215" y="205" fill="#a7f3d0" font-size="12" font-weight="bold" text-anchor="middle">حالات العرض الأربع:</text>
        <text x="215" y="228" fill="#cbd5e1" font-size="11" text-anchor="middle">Loading Spinner | Empty Search | Error Alert | Card Grid</text>
      </svg>
  </div>
  <section aria-label="شرح هرمية مكونات React" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>في هذا المثال يملك EquipmentCatalogView فلاتر البحث المشتركة، ويمرر القيم إلى FilterBar وEquipmentGrid. يطلب الطفل تغييرها عبر callback لا بتعديل Props مباشرة.</li><li>تعرض EquipmentCard القيم المعطاة وتوضح StatusBadge الحالة. افحص المسارات الأربع: تحميل، فارغ، خطأ وعرض البيانات؛ لا تعتبر رسالة الخطأ نتيجة فارغة.</li><li>حالة React لا تثبت حفظًا دائمًا. اختبر هوية الصفوف وترتيب الردود وإعادة القراءة من المصدر الصحيح في مشروعك، وافصل المرصود عن المتوقع.</li></ol></section>
</section>
`;

/* =========================================================================
 * TOPIC 32: TAILWIND CSS & RESPONSIVE DESIGN (التنسيق والتجاوب)
 * Sequence Position: 32
 * ========================================================================= */
export const topic32TailwindHtml = `
<section id="topic-32-tailwind" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 32 · الأساسيات البرمجية</span>
    <span class="step-pill">التنسيق والتجاوب ونظام التصميم</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">Tailwind CSS: التنسيق والتجاوب ونظام التصميم المعتمد</h2>
      <div class="step-subtitle">تطبيق الرموز المعتمدة من DESIGN.md، وتنسيق RTL بالخصائص المنطقية، والتجاوب عبر شاشات المسار الخمس</div>
    </div>
  </div>

  <div class="callout tip my-6">
    <p class="leading-7">في هذه المحطة جهّز خريطة رموز التصميم وأمثلة التنسيق؛ لا تحتاج مشروعًا مهيأ مسبقًا. طبّق الملفات وافحصها بعد إنشاء مشروع Next.js في الموضوع 33. إذا كان لديك مشروع قائم، افحص إصدار Tailwind فيه قبل أي تعديل.</p>
    <p class="leading-7">المثال التالي لـ Tailwind v4: الإعداد في CSS باستخدام <code>@theme</code>، وليس اشتراط إنشاء <code>tailwind.config.ts</code>. في مشروع v3 قائم احتفظ بإعداده واتبع دليل إصداره؛ لا تستبدله تلقائيًا.</p>
    <p class="leading-7">مراجع رسمية روجعت 19 أكتوبر 2026: <a href="https://tailwindcss.com/docs/theme" target="_blank" rel="noreferrer">متغيرات الثيم</a> و<a href="https://tailwindcss.com/docs/installation/using-postcss" target="_blank" rel="noreferrer">تكامل PostCSS</a> و<a href="https://tailwindcss.com/docs/upgrade-guide" target="_blank" rel="noreferrer">دليل اختلاف الإصدارات</a>. هذه مراجعة توثيق؛ لم ننشئ تطبيق الطالب.</p>
  </div>

  <!-- 1. Design Token Mapping: No Invented Values -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. التنسيق المستند إلى نظام التصميم المعتمد لا إلى قيم عشوائية</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      أكبر خطر يهدد هوية تطبيق الويب هو <strong>الارتجال البصري</strong> واستخدام قيم ألوان وهوامش عشوائية (مثل <code>bg-[#3a7bd5]</code> أو <code>p-[13px]</code>) مبعثرة داخل كود المكونات. في مسارنا، ترتبط فئات Tailwind CSS بروابط مباشرة وصارمة مع رموز التصميم المعتمدة في وثيقة <strong>DESIGN.md</strong> التي استخرجها الطالب في الموضوع 29:
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>عنصر التصميم</th>
            <th>قيم توضيحية — استبدلها بقيم DESIGN.md لمشروعك</th>
            <th>فئة Tailwind CSS المطابقة</th>
            <th>الاستخدام في مشروع BorrowHub</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>اللون الأساسي (Primary)</strong></td>
            <td>عادي <code>#059669</code> / مرور المؤشر <code>#047857</code></td>
            <td><code>bg-brand</code>، <code>hover:bg-brand-hover</code></td>
            <td>خلفية زر الإجراء وحالة مرور المؤشر؛ فحص تباين النص منفصل</td>
          </tr>
          <tr>
            <td><strong>الأسطح والخلفيات (Surfaces)</strong></td>
            <td>سطح <code>#f8fafc</code> / نص <code>#0f172a</code></td>
            <td><code>bg-canvas</code>، <code>text-ink</code></td>
            <td>سطح المحتوى ولون النص؛ الوضع الداكن يحتاج قيماً معتمدة خاصة به</td>
          </tr>
          <tr>
            <td><strong>زوايا الحواف (Border Radius)</strong></td>
            <td>نصف قطر 16px للبطاقات و8px للأزرار</td>
            <td><code>rounded-card</code>، <code>rounded-control</code></td>
            <td>بطاقات المعدات، حقول الإدخال، شارات الحالات</td>
          </tr>
          <tr>
            <td><strong>الخط العربي واللاتيني</strong></td>
            <td>Tajawal للواجهة العربية، ثم خط النظام عند غيابه</td>
            <td><code>font-interface</code></td>
            <td>عرّف العائلة وحمّل الخط في المشروع؛ تسمية الفئة لا تحمّل ملف الخط.</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <div class="code-container my-6" dir="ltr">
    <div class="code-header"><span class="code-lang">CSS · Tailwind v4 · src/app/globals.css (apply after topic 33)</span></div>
    <pre class="code-content"><code>@import "tailwindcss";

/* Illustrative value only: replace from your approved DESIGN.md. */
@theme {
  --color-brand: #059669;
  --color-brand-hover: #047857;
  --color-canvas: #f8fafc;
  --color-ink: #0f172a;
  --radius-card: 1rem;
  --radius-control: 0.5rem;
  --font-interface: "Tajawal", ui-sans-serif, system-ui, sans-serif;
  /* Tailwind's default 2xl is 96rem; map this lesson's 1440px checkpoint explicitly. */
  --breakpoint-2xl: 90rem;
}

/* The font family declaration picks a font; load Tajawal separately. */</code></pre>
  </div>
  <p class="leading-7 text-[var(--text-muted)]">في الموضوع 33، افحص الملفات التي أنشأها خيار Tailwind في create-next-app قبل إضافة إعداد جديد. عند الإعداد اليدوي لـ v4 يستخدم PostCSS الإضافة <code>@tailwindcss/postcss</code> ويستورد CSS الحزمة كما في المثال؛ اتبع المرجع الرسمي المتوافق مع الإصدار المثبت.</p>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="tailwind-token-value-title">
    <h4 id="tailwind-token-value-title" class="text-lg font-black">نفس اسم اللون تقريبًا، هل القيمة نفسها؟</h4>
    <p class="mt-2 leading-7">هاي عيّنتين لون، مش أزرار. الأولى من ثيم Tailwind في موقع الدورة. الثانية مرتبطة بقيمة المثال في تمرين BorrowHub: <bdi dir="ltr">#059669</bdi>. لا تعتمد على اسم <bdi dir="ltr">emerald</bdi> أو على التشابه بالعين.</p>
    <dl class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <dt class="font-bold">من الثيم الحالي</dt>
        <dd class="mt-2 flex flex-wrap items-center gap-2"><span aria-hidden="true" data-token-swatch="default" class="h-8 w-12 rounded-md border border-[var(--border-color)] bg-emerald-600"></span><code dir="ltr">bg-emerald-600</code></dd>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <dt class="font-bold">من قيمة التمرين</dt>
        <dd class="mt-2 flex flex-wrap items-center gap-2"><span aria-hidden="true" data-token-swatch="mapped" class="h-8 w-12 rounded-md border border-[var(--border-color)]" style="--color-brand:#059669;background-color:var(--color-brand)"></span><code dir="ltr">bg-brand → #059669</code></dd>
      </div>
    </dl>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">كيف أتأكد إن القيمة وصلت للمكوّن؟</summary>
      <p class="leading-7">قارن القيمة اللي اعتمدها المصمّم مع <code dir="ltr">background-color</code> في تبويب <bdi dir="ltr">Computed</bdi>، مش مع اسم الفئة وحده. إذا عرض المتصفح صيغة لون مختلفة، وحّد الصيغة قبل المقارنة. كرّر الفحص للحالة العادية وعند مرور المؤشر، وافحص تباين النص لكل حالة بشكل مستقل.</p>
    </details>
    <p class="mt-3 text-sm leading-7"><a href="https://tailwindcss.com/docs/theme#theme-variable-namespaces" class="font-bold underline" target="_blank" rel="noopener noreferrer">مرجع Tailwind الرسمي لأسماء المتغيّرات والفئات (يتطلب اتصالًا)</a>.</p>
  </section>

  <!-- 2. RTL First & Logical Properties -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. دعم العربية والاتجاه (RTL) باستخدام الخصائص المنطقية (Logical Properties)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      اسأل أولًا: هل المسافة مرتبطة ببداية النص أم بحافة اليسار نفسها؟ إذا كان المطلوب مسافة عند بداية النص، فاستخدم <strong>الخصائص المنطقية (Logical Properties)</strong> حتى تتبع اتجاه الكتابة. أما الفئات مثل <code dir="ltr">pl-6</code> و<code dir="ltr">text-left</code> فتبقى مناسبة عندما تكون الحافة الفعلية مقصودة في اللغتين.
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>الهوامش الخارجية:</strong> نستخدم <code>ms-4</code> (Margin Inline Start) و<code>me-4</code> (Margin Inline End) بدلاً من <code>ml-</code> و<code>mr-</code>.</li>
      <li><strong>الهوامش الداخلية:</strong> نستخدم <code>ps-4</code> (Padding Inline Start) و<code>pe-4</code> (Padding Inline End) بدلاً من <code>pl-</code> و<code>pr-</code>.</li>
      <li><strong>محاذاة النصوص:</strong> نستخدم <code>text-start</code> (تبدأ من اليمين في العربية) و<code>text-end</code> بدلاً من <code>text-right</code> و<code>text-left</code>.</li>
      <li><strong>حاويات الأيقونات والنصوص:</strong> استخدام <code>flex items-center gap-2</code> يلغي الحاجة تماماً لكتابة هوامش يدوية بين الأيقونة والكلمة.</li>
    </ul>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4" aria-labelledby="direction-padding-demo">
    <h4 id="direction-padding-demo" class="mb-2 font-black text-[var(--text-main)]">شاهد الفرق: بداية النص ليست دائمًا اليسار</h4>
    <p class="text-sm leading-7 text-[var(--text-muted)]">الفراغ بين إطار البطاقة والمستطيل الداخلي هو المسافة التي نراقبها. البطاقتان الأولى والثانية تستخدمان الفئة نفسها، ويتغيّر اتجاه البطاقة فقط.</p>
    <div class="my-4 grid gap-3 sm:grid-cols-3">
      <figure class="min-w-0">
        <figcaption class="mb-2 text-sm font-bold">عربي · المسافة تتبع البداية</figcaption>
        <div dir="rtl" data-direction-demo="rtl-logical" class="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 ps-4 text-start">
          <div class="rounded-md bg-[var(--bg-card-subtle)] px-2 py-1 text-sm font-bold">تفاصيل المعدّة</div>
        </div>
      </figure>
      <figure class="min-w-0">
        <figcaption class="mb-2 text-sm font-bold">إنجليزي · المسافة تتبع البداية</figcaption>
        <div dir="ltr" lang="en" data-direction-demo="ltr-logical" class="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 ps-4 text-start">
          <div class="rounded-md bg-[var(--bg-card-subtle)] px-2 py-1 text-sm font-bold">Equipment details</div>
        </div>
      </figure>
      <figure class="min-w-0">
        <figcaption class="mb-2 text-sm font-bold">عربي · المسافة ثابتة يسارًا</figcaption>
        <div dir="rtl" data-direction-demo="rtl-fixed" class="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] py-2 pl-4 text-start">
          <div class="rounded-md bg-[var(--bg-card-subtle)] px-2 py-1 text-sm font-bold">تفاصيل المعدّة</div>
        </div>
      </figure>
    </div>
    <p class="text-sm leading-7 text-[var(--text-muted)]"><code dir="ltr">ps-4</code> يضع المسافة يمينًا في العربي ويسارًا في الإنجليزي. <code dir="ltr">pl-4</code> يبقيها يسارًا حتى في البطاقة العربية.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="rtl-isolated-reference-demo">
    <h4 id="rtl-isolated-reference-demo" class="text-lg font-black">تمرين: الواجهة عربية، ليش رمزا الإعارة والرف تبدّلوا بصريًا؟</h4>
    <p class="mt-2 leading-7">السطرين نفس النص ونفس اتجاه الصفحة <bdi dir="ltr">RTL</bdi>. المثال التعليمي يعرض أولًا رقم الإعارة <bdi dir="ltr">BH-041</bdi> ثم رمز الرف <bdi dir="ltr">LAB-A12</bdi>. الشرطة المائلة بينهما ليست جزءًا من أي رمز.</p>
    <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <figure class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <figcaption class="mb-2 font-bold">اتجاه عربي فقط</figcaption>
        <p dir="rtl" data-reference-example="plain">مرجع: <span data-reference="loan">BH-041</span> / <span data-reference="shelf">LAB-A12</span></p>
      </figure>
      <figure class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <figcaption class="mb-2 font-bold">اتجاه عربي مع عزل كل رمز</figcaption>
        <p dir="rtl" data-reference-example="isolated">مرجع: <bdi dir="ltr" data-reference="loan">BH-041</bdi> / <bdi dir="ltr" data-reference="shelf">LAB-A12</bdi></p>
      </figure>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">اقرأ السطرين من اليمين: أي رمز يطلع أول؟</summary>
      <p class="leading-7">بدون العزل، قد يُعرض الرمزان والفاصل كقطعة واحدة من اليسار لليمين، فيظهر رمز الرف أولًا للقارئ العربي. بعزل كل رمز على حدة باستخدام <code dir="ltr">&lt;bdi dir="ltr"&gt;</code>، يبقى رقم الإعارة أولًا في ترتيب الجملة العربية، وتظل حروف وأرقام كل رمز بترتيبها الأصلي.</p>
      <p class="mt-2 leading-7">لا تعكس الحروف ولا تبدّل القيم في البيانات لتصلح الشكل. افحص ترتيب الرمزين في عرض صغير، ثم حدّد سطر المثال الثاني وتأكد أن النص المنسوخ يحتفظ بـ <bdi dir="ltr">BH-041</bdi> و<bdi dir="ltr">LAB-A12</bdi> كما هما.</p>
    </details>
    <p class="mt-3 leading-7">انتبه للفرق: المسافات المنطقية مثل <code dir="ltr">ps-4</code> تحرّك التخطيط، ولا تعزل الأجزاء مختلطة الاتجاه داخل السطر. <a class="font-bold underline" href="https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-bdi-element" target="_blank" rel="noopener noreferrer">مرجع عنصر bdi في معيار HTML (يتطلب اتصالًا)</a>.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="tailwind-clipped-control-proof">
    <h4 id="tailwind-clipped-control-proof" class="text-lg font-black">تمرين: الصفحة ما بتتمرّر أفقيًا، بس الزر مقصوص</h4>
    <p class="mt-2 leading-7">هذا نموذج بصري مصغّر لشريط فهرس بالعربي. في المثال الأول، قصّ الحاوية يمنع امتداد الصفحة ويخفي طرف خيار «النمط». في الثاني، نفس الخيارات تلتف على سطر إضافي بدل أن تختفي.</p>
    <div class="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
      <figure class="min-w-0">
        <figcaption class="mb-2 font-bold">القص يخفي جزءًا من خيار النمط</figcaption>
        <div data-toolbar-demo="clipped" aria-hidden="true" dir="rtl" class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-1" style="display:flex; gap:4px; overflow:hidden; max-inline-size:17rem;">
          <span class="rounded-lg bg-[var(--bg-card-subtle)] p-2 text-center" style="flex:0 0 6.125rem;">البحث</span>
          <span class="rounded-lg bg-[var(--bg-card-subtle)] p-2 text-center" style="flex:0 0 6.125rem;">المفضلة</span>
          <span data-example-chip class="rounded-lg bg-[var(--primary-light)] p-2 text-center" style="flex:0 0 6.125rem;">النمط</span>
        </div>
      </figure>
      <figure class="min-w-0">
        <figcaption class="mb-2 font-bold">الالتفاف يترك الخيارات كلها مرئية</figcaption>
        <div data-toolbar-demo="wrapped" aria-hidden="true" dir="rtl" class="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-1" style="display:flex; flex-wrap:wrap; gap:4px; max-inline-size:17rem;">
          <span class="rounded-lg bg-[var(--bg-card-subtle)] p-2 text-center" style="flex:0 0 6.125rem;">البحث</span>
          <span class="rounded-lg bg-[var(--bg-card-subtle)] p-2 text-center" style="flex:0 0 6.125rem;">المفضلة</span>
          <span data-example-chip class="rounded-lg bg-[var(--primary-light)] p-2 text-center" style="flex:0 0 6.125rem;">النمط</span>
        </div>
      </figure>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">شو نفحص بدل الاكتفاء بعرض الصفحة؟</summary>
      <p class="leading-7">قارن حدود الزر الفعلي مع حدود الحاوية المرئية ومع عرض الشاشة. رقم مثل <bdi dir="ltr">scrollWidth = 320px</bdi> على مستوى الصفحة ممكن يضل نفسه حتى لو حافة الزر طالعة براها. بعد إصلاح الالتفاف أو حجم العناصر، ارجع لنفس العرض وجرّب الوصول للزر وتشغيله بالكيبورد. النماذج أعلاه توضيحية وليست أزرارًا قابلة للنقر.</p>
    </details>
  </section>



  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="tailwind-focus-order-proof">
    <h4 id="tailwind-focus-order-proof" class="text-lg font-black">تمرين: غيّرت ترتيب العرض، هل تغيّر ترتيب Tab؟</h4>
    <p class="mt-2 leading-7">في مثال قراءة طلب تدريبي، المفروض الصفحة تعرض «١ اقرأ الطلب» ثم «٢ اقرأ القرار» من اليمين لليسار. في النموذجين، ترتيب الروابط داخل HTML هو نفسه (١ ثم ٢). الفرق فقط باتجاه الصف في CSS. هاي روابط قراءة داخل المثال، مش إجراءات قبول أو حفظ.</p>
    <p class="mt-2 leading-7"><strong>جرّب قبل كشف الجواب:</strong> قارن مكان الرابط الأول على الشاشة، ثم ركّز عليه واضغط <kbd dir="ltr">Tab</kbd> مرة واحدة. كرّر في الصف الثاني.</p>
    <div class="mt-3 grid gap-3 md:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
        <p class="mb-2 text-sm font-bold">ترتيب مرئي معكوس · <code dir="ltr">flex-row-reverse</code></p>
        <nav aria-label="تدريب ترتيب معكوس" dir="rtl" style="display:flex;flex-direction:row-reverse;gap:.4rem;">
          <a href="#tailwind-order-read-request" class="rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2" style="display:inline-flex;align-items:center;justify-content:center;flex:1 1 0;min-width:44px;min-height:44px;max-width:100%;padding:.25rem;border:1px solid currentColor;overflow-wrap:anywhere;">١ اقرأ الطلب</a>
          <a href="#tailwind-order-read-decision" class="rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2" style="display:inline-flex;align-items:center;justify-content:center;flex:1 1 0;min-width:44px;min-height:44px;max-width:100%;padding:.25rem;border:1px solid currentColor;overflow-wrap:anywhere;">٢ اقرأ القرار</a>
        </nav>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
        <p class="mb-2 text-sm font-bold">ترتيب متوافق · <code dir="ltr">flex-row</code></p>
        <nav aria-label="تدريب ترتيب متوافق" dir="rtl" style="display:flex;flex-direction:row;gap:.4rem;">
          <a href="#tailwind-order-read-request" class="rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2" style="display:inline-flex;align-items:center;justify-content:center;flex:1 1 0;min-width:44px;min-height:44px;max-width:100%;padding:.25rem;border:1px solid currentColor;overflow-wrap:anywhere;">١ اقرأ الطلب</a>
          <a href="#tailwind-order-read-decision" class="rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2" style="display:inline-flex;align-items:center;justify-content:center;flex:1 1 0;min-width:44px;min-height:44px;max-width:100%;padding:.25rem;border:1px solid currentColor;overflow-wrap:anywhere;">٢ اقرأ القرار</a>
        </nav>
      </div>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف الفرق بين ترتيب العين والتركيز</summary>
      <p class="leading-7">في الصف المعكوس، يظهر ٢ على اليمين و١ على اليسار؛ لكن في هذا المثال التنقل بالكيبورد يبدأ بالرابط ١ ثم ينتقل إلى ٢ حسب ترتيب المصدر. في الصف المتوافق يبدأ ١ من اليمين وتنقل Tab يتبعه إلى ٢. تصحيح ترتيب العرض لا يحتاج أرقام <code dir="ltr">tabindex</code> موجبة لتجاوز بنية HTML؛ اجعل ترتيب المصدر يعكس تسلسل العمل، ثم اختبر التخطيط والتركيز معًا.</p>
    </details>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><h5 id="tailwind-order-read-request" tabindex="-1" style="scroll-margin-top:7rem;" class="font-bold">١. نص الطلب التدريبي</h5><p class="text-sm leading-6">معرّف BH-041، طلب قراءة فقط.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><h5 id="tailwind-order-read-decision" tabindex="-1" style="scroll-margin-top:7rem;" class="font-bold">٢. نص القرار التدريبي</h5><p class="text-sm leading-6">لا يوجد قرار محفوظ؛ الرابط يقرأ المثال فقط.</p></div>
    </div>
    <p class="mt-3 text-sm leading-7"><strong>طبّقها:</strong> افحص ترتيب مواقع عناصر واجهتك ومسار Tab وShift+Tab عند العرض الضيق والعريض وفي الاتجاهين المعتمدين. نجاح هذا الصف التدريبي لا يثبت إمكانية الوصول لكل شاشات مشروعك.</p>
    <h5 class="mt-4 font-bold">جرّب نسخة HTML مستقلة بدون Tailwind أو JavaScript</h5>
    <p class="mt-2 leading-7">انسخ الملف الكامل إلى ملف تدريبي جديد <bdi dir="ltr"><code>focus_order_lab.html</code></bdi> وافتحه مباشرة بمتصفحك. لا تحتاج مكتبات أو مشروع Node.js أو اتصالًا أو JavaScript. استخدمنا <code dir="ltr">flex-direction: row-reverse</code> و<code dir="ltr">flex-direction: row</code> لشرح المعنى المكافئ لفئتي Tailwind، مش لاختبار بناء Tailwind أو رموز تصميم مشروعك. قراءة الكود داخل الدرس أو ZIP وحدها ليست تجربة الملف.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + CSS · focus_order_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ترتيب العرض والتركيز">نسخ</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;head&gt;
  &lt;meta charset="utf-8"&gt;
  &lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
  &lt;title&gt;تدريب ترتيب العرض والتركيز&lt;/title&gt;
  &lt;style&gt;
    * { box-sizing: border-box; }
    body { font: 1rem/1.6 system-ui, sans-serif; margin: 1rem; }
    .examples { display: grid; gap: 1rem; }
    @media (min-width: 48rem) {
      .examples { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    }
    nav { display: flex; gap: .5rem; }
    .reversed { flex-direction: row-reverse; }
    .normal { flex-direction: row; }
    a {
      display: flex; align-items: center; justify-content: center;
      flex: 1 1 0; min-inline-size: 44px; min-block-size: 44px;
      overflow-wrap: anywhere; text-align: center;
      padding: .4rem; border: 1px solid currentColor;
    }
    :focus-visible { outline: 3px solid #164b9b; outline-offset: 3px; }
  &lt;/style&gt;
&lt;/head&gt;
&lt;body&gt;
  &lt;h1&gt;ترتيب العرض والتركيز&lt;/h1&gt;
  &lt;main&gt;
    &lt;div class="examples"&gt;
      &lt;section&gt;
        &lt;h2&gt;صف معكوس&lt;/h2&gt;
        &lt;nav aria-label="تدريب ترتيب معكوس" class="reversed"&gt;
          &lt;a href="#request"&gt;١ اقرأ الطلب&lt;/a&gt;
          &lt;a href="#decision"&gt;٢ اقرأ القرار&lt;/a&gt;
        &lt;/nav&gt;
      &lt;/section&gt;
      &lt;section&gt;
        &lt;h2&gt;صف متوافق&lt;/h2&gt;
        &lt;nav aria-label="تدريب ترتيب متوافق" class="normal"&gt;
          &lt;a href="#request"&gt;١ اقرأ الطلب&lt;/a&gt;
          &lt;a href="#decision"&gt;٢ اقرأ القرار&lt;/a&gt;
        &lt;/nav&gt;
      &lt;/section&gt;
    &lt;/div&gt;
    &lt;h2 id="request" tabindex="-1"&gt;١. نص الطلب التدريبي&lt;/h2&gt;
    &lt;p&gt;معرّف BH-041، طلب قراءة فقط.&lt;/p&gt;
    &lt;h2 id="decision" tabindex="-1"&gt;٢. نص القرار التدريبي&lt;/h2&gt;
    &lt;p&gt;لا يوجد قرار محفوظ؛ الرابط يقرأ المثال فقط.&lt;/p&gt;
  &lt;/main&gt;
&lt;/body&gt;
&lt;/html&gt;</code></pre>
    </div>
    <ol class="list-decimal ps-6 space-y-1 leading-7">
      <li>افتح الملف عند عرض ضيق، مثل 320px، ثم عرض عريض مثل 1024px. اكتب لكل صف: هل الرابط ١ على اليمين أم اليسار؟</li>
      <li>ابدأ بـ Tab حتى يصل التركيز إلى الرابط ١. اضغط Tab إلى ٢، ثم Shift+Tab إلى ١. كرّر في الصف الثاني وقارن بالترتيب المرئي؛ لا تعدّل ترتيب المصدر أثناء المقارنة.</li>
      <li>اضغط Enter على كل رابط وتأكد أن عنوان القراءة الموافق استقبل التركيز. الرابط لا ينفّذ أي كتابة أو قرار. سجّل إصدار المتصفح والعرض والاتجاه والمشاهدات الفعلية؛ إذا قرأت فقط سجّل «لم يُنفّذ».</li>
    </ol>
    <p class="mt-2 text-sm leading-7">الملف يقارن تخطيطين في RTL فقط. في مشروعك افحص الاتجاهين والتخطيطات الفعلية، وملاحظة موضع التركيز عند التنقل، ودوّن القرار في <bdi dir="ltr"><code>docs/TAILWIND_DESIGN_MAPPING.md</code></bdi>. لا تعتبر نجاح الملف شهادة إمكانية وصول أو نجاح فحص Tailwind.</p>
    <!-- reader-example-return:tailwind-focus-order-proof -->
  </section>


  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="tailwind-intrinsic-width-proof">
    <h4 id="tailwind-intrinsic-width-proof" class="text-lg font-black">مختبر التجاوب: ليش المعرّف الطويل قصّ خيار القراءة رغم أن الصفحة ما بتتمرّر؟</h4>
    <p class="mt-2 leading-7">في بطاقة بعرض صغير، عندنا مرجع تقني طويل لازم يظل كاملًا وقابلًا للقراءة والنسخ، ومعه رابط قراءة ثابت الحجم. Flex يحسب حدًا أدنى تلقائيًا للعنصر الذي يحتفظ بالنص غير القابل للكسر. إذا قصصنا تدفق البطاقة فقط، قد تختفي المشكلة من عرض الصفحة وتظل داخل البطاقة نفسها.</p>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> هل يكفي التفاف النص؟ هل يكفي السماح لعنصر المعلومات بالانكماش باستخدام <bdi dir="ltr">min-inline-size:0</bdi> (مثل min-w-0 في التخطيط الأفقي)؟ نقارن أربعة نماذج: قص فقط، التفاف break-word فقط، انكماش فقط، ثم الاثنان معًا.</p>
    <p class="mt-2 leading-7">انسخ المقطع باسم <bdi dir="ltr"><code>intrinsic_width_lab.html</code></bdi> وافتحه في المتصفح عند 320 ثم 1280 بكسل. الملف مستقل بلا JavaScript أو Tailwind أو شبكة. تستطيع تبديل <bdi dir="ltr">dir="rtl"</bdi> إلى <bdi dir="ltr">dir="ltr"</bdi> في HTML وإعادة التجربة؛ المرجع نفسه يبقى LTR. اخترنا عمدًا رمزًا متصلًا بدون مسافات أو شرطات؛ وجود نقطة كسر طبيعية يغيّر نتيجة المثال. الروابط تقرأ عنوانًا محليًا فقط ولا تكتب بيانات.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + CSS · intrinsic_width_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر انكماش البطاقة والتفاف النص">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width,initial-scale=1"&gt;
&lt;title&gt;بطاقة المعرّف الطويل&lt;/title&gt;
&lt;style&gt;
  *{box-sizing:border-box}
  body{font:16px/1.5 system-ui,sans-serif;margin:12px}
  .card{
    display:flex;align-items:center;gap:8px;padding:8px;border:1px solid #64748b;
    inline-size:100%;max-inline-size:40rem;overflow:hidden;
  }
  .info{flex:1 1 auto}
  .serial{display:block;direction:ltr;font:15px/1.5 monospace}
  .action{
    display:inline-flex;align-items:center;justify-content:center;
    flex:none;min-block-size:44px;min-inline-size:84px;
    border:1px solid currentColor;padding:4px;text-decoration:underline;
  }
  .wrap .serial{overflow-wrap:break-word}
  .shrink .info{min-inline-size:0}
  .fixed .info{min-inline-size:0}
  .fixed .serial{overflow-wrap:break-word}
  :focus-visible{outline:2px solid #1d4ed8;outline-offset:2px}
&lt;/style&gt;
&lt;h1&gt;بطاقة تدريب لقراءة مرجع&lt;/h1&gt;
&lt;p&gt;هذه روابط قراءة، لا تعديل أو حفظ. قارن البطاقات عند 320 ثم 1280.&lt;/p&gt;
&lt;h2&gt;قص فقط&lt;/h2&gt;
&lt;div class="card" data-case="clip"&gt;
  &lt;div class="info"&gt;&lt;code class="serial"&gt;BHLAB2026QADEVICESERIAL000000001REVCABCDEF123456&lt;/code&gt;&lt;/div&gt;
  &lt;a class="action" href="#record"&gt;اقرأ&lt;/a&gt;
&lt;/div&gt;
&lt;h2&gt;التفاف بدون تغيير الحد الأدنى&lt;/h2&gt;
&lt;div class="card wrap" data-case="wrap"&gt;
  &lt;div class="info"&gt;&lt;code class="serial"&gt;BHLAB2026QADEVICESERIAL000000001REVCABCDEF123456&lt;/code&gt;&lt;/div&gt;
  &lt;a class="action" href="#record"&gt;اقرأ&lt;/a&gt;
&lt;/div&gt;
&lt;h2&gt;انكماش بدون التفاف&lt;/h2&gt;
&lt;div class="card shrink" data-case="shrink"&gt;
  &lt;div class="info"&gt;&lt;code class="serial"&gt;BHLAB2026QADEVICESERIAL000000001REVCABCDEF123456&lt;/code&gt;&lt;/div&gt;
  &lt;a class="action" href="#record"&gt;اقرأ&lt;/a&gt;
&lt;/div&gt;
&lt;h2&gt;انكماش والتفاف&lt;/h2&gt;
&lt;div class="card fixed" data-case="fixed"&gt;
  &lt;div class="info"&gt;&lt;code class="serial"&gt;BHLAB2026QADEVICESERIAL000000001REVCABCDEF123456&lt;/code&gt;&lt;/div&gt;
  &lt;a class="action" href="#record"&gt;اقرأ&lt;/a&gt;
&lt;/div&gt;
&lt;h2 id="record" tabindex="-1"&gt;مرجع تدريبي فقط&lt;/h2&gt;
&lt;p&gt;لا يوجد أي سجل محفوظ.&lt;/p&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف سبب القص في العرض الضيق</summary>
      <ul class="mt-2 list-disc space-y-2 ps-5 leading-7">
        <li>قص فقط: عرض الصفحة يظل 320، بس رابط «اقرأ» خارج مساحة البطاقة المرئية بسبب الحد الأدنى التلقائي لمحتوى Flex.</li>
        <li>الالتفاف باستخدام <bdi dir="ltr">break-word</bdi> وحده لا يصغّر الحد الأدنى المحسوب في هذا النموذج، فيظل الرابط مقصوصًا. <bdi dir="ltr">anywhere</bdi> له أثر مختلف على قياس الحجم الأدنى؛ ليست كل قواعد التفاف النص متطابقة.</li>
        <li>الانكماش وحده يسمح بظهور الرابط ضمن حدود البطاقة، لكن النص الطويل لا يلتف؛ محتواه أعرض من صندوقه وقد يتجاوز مساحته.</li>
        <li>الانكماش مع break-word يُظهر الرابط كاملًا ويلف النص على عدة أسطر مع الاحتفاظ بنفس قيمة المعرّف. افتح الرابط من الكيبورد وتحقق أن التركيز يصل لعنوان القراءة. عند 1280 تتوفر مساحة كافية للأمثلة الأربعة؛ فحص سطح المكتب وحده ما كان رح يكشف المشكلة.</li>
      </ul>
    </details>
    <p class="mt-3 leading-7">في تقرير واجهتك قارن حدود الرابط بالحاوية، وعرض محتوى النص بصندوقه، وقراءة المعرّف كاملًا من المصدر بدون اقتطاع. لا تستخدم overflow-hidden كدليل نجاح أو تغيّر البيانات لتناسب التصميم. جرّب الخيارات الفعلية في اتجاهات مشروعك. هذا قياس CSS أصلي ببيانات ثابتة؛ لا يثبت بناء Tailwind أو وصولية كل الواجهة أو سلوك تطبيقك. <a href="#tailwind-clipped-control-proof" class="inline-flex min-h-[44px] items-center font-bold underline">راجع اختبار القص المرئي قبل حلّ النص الطويل</a>.</p>
    <!-- reader-example-return:tailwind-intrinsic-width-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="tailwind-container-query-proof">
    <h4 id="tailwind-container-query-proof" class="text-lg font-black">مختبر التجاوب: شاشة واسعة، بس البطاقة داخل عمود ضيق</h4>
    <p class="mt-2 leading-7">مكوّن الكتالوج قد يظهر مرة في مساحة رئيسية واسعة، ومرة داخل شريط جانبي أو حوار ضيق على نفس الشاشة. لو اخترت تخطيط الصف بناءً على عرض المتصفح فقط، ممكن يفرض عمودين على بطاقة ما عندها مساحة تكفيهما. في هذه العينة المستقلة، نريد معلومات ورابطًا متراصين عموديًا داخل حاوية أصغر من 360px، وصفًا في الحاوية الأوسع. الأبعاد والحدود تدريبية وليست نقاط كسر معتمدة لمشروعك.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">@media</bdi> · عرض المتصفح</strong><p class="mt-1 text-sm leading-7"> عند عرض 1280، الشرط 600px يتحقق للبطاقتين حتى لو الحاوية 240px. حدّا العمودين 144 و120، مع الفجوة والحشو، يتجاوزان عرض الضيقة.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong><bdi dir="ltr">@container</bdi> · عرض الحاوية</strong><p class="mt-1 text-sm leading-7">نعرّف الأب <bdi dir="ltr"><code>container-type: inline-size</code></bdi> ونسمّيه؛ يختار الابن تخطيطًا حسب المساحة الفعلية لأبيه: 240 عموديًا، و480 أفقيًا على الشاشة نفسها.</p></div>
    </div>
    <p class="leading-7">انسخ إلى <bdi dir="ltr"><code>container_query_lab.html</code></bdi> وافتحه محليًا في متصفح حديث يدعم CSS Container Queries، بدون JavaScript أو شبكة أو Tailwind. التصميم يبدأ بعمود واحد؛ لو استعلام الحاوية لم يعمل يبقى هذا التخطيط في العينة. جرّب عرض 320 ثم 1280، وقارن عرض الحاوية وحدود الرابط وعدد الأعمدة، لا عرض الصفحة وحده. بدّل <bdi dir="ltr">dir="rtl"</bdi> إلى <bdi dir="ltr">dir="ltr"</bdi> وكرّر القياس.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + CSS · container_query_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تجاوب الحاوية">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;التجاوب حسب الحاوية&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { margin: 12px; font: 16px/1.5 system-ui, sans-serif;
    color: #172033; background: #f8fafc; }
  main { max-inline-size: 700px; margin-inline: auto; }
  .frame { inline-size: 100%; max-inline-size: 480px;
    margin: 16px auto; container-name: card-frame;
    container-type: inline-size; }
  .narrow { max-inline-size: 240px; }
  h2 { font-size: 16px; margin: 0 0 4px; }
  .card { display: grid; grid-template-columns: 1fr; gap: 8px;
    border: 1px solid #64748b; padding: 8px; background: white; }
  .info { min-inline-size: 0; padding: 4px; background: #dbeafe; }
  .action { display: flex; min-block-size: 44px; align-items: center;
    justify-content: center; padding: 4px;
    border: 1px solid currentColor; color: #1d4ed8; }
  @media (min-width: 600px) {
    .media-card { grid-template-columns: minmax(144px,1fr) minmax(120px,1fr); }
  }
  @container card-frame (min-width: 360px) {
    .local-card { grid-template-columns: minmax(144px,1fr) minmax(120px,1fr); }
  }
  :focus-visible { outline: 3px solid #1d4ed8; outline-offset: 2px; }
&lt;/style&gt;
&lt;main&gt;
  &lt;section class="frame narrow" id="media-narrow"&gt;
    &lt;h2&gt;عرض الشاشة · حاوية ضيقة&lt;/h2&gt;
    &lt;article class="card media-card"&gt;&lt;div class="info"&gt;معاينة المعدّة&lt;/div&gt;&lt;a class="action" href="#reference"&gt;اقرأ المرجع&lt;/a&gt;&lt;/article&gt;
  &lt;/section&gt;
  &lt;section class="frame" id="media-wide"&gt;
    &lt;h2&gt;عرض الشاشة · حاوية واسعة&lt;/h2&gt;
    &lt;article class="card media-card"&gt;&lt;div class="info"&gt;معاينة المعدّة&lt;/div&gt;&lt;a class="action" href="#reference"&gt;اقرأ المرجع&lt;/a&gt;&lt;/article&gt;
  &lt;/section&gt;
  &lt;section class="frame narrow" id="local-narrow"&gt;
    &lt;h2&gt;عرض الحاوية · حاوية ضيقة&lt;/h2&gt;
    &lt;article class="card local-card"&gt;&lt;div class="info"&gt;معاينة المعدّة&lt;/div&gt;&lt;a class="action" href="#reference"&gt;اقرأ المرجع&lt;/a&gt;&lt;/article&gt;
  &lt;/section&gt;
  &lt;section class="frame" id="local-wide"&gt;
    &lt;h2&gt;عرض الحاوية · حاوية واسعة&lt;/h2&gt;
    &lt;article class="card local-card"&gt;&lt;div class="info"&gt;معاينة المعدّة&lt;/div&gt;&lt;a class="action" href="#reference"&gt;اقرأ المرجع&lt;/a&gt;&lt;/article&gt;
  &lt;/section&gt;
  &lt;h2 id="reference" tabindex="-1"&gt;مرجع تدريبي للقراءة&lt;/h2&gt;
  &lt;p&gt;لا يوجد إجراء كتابة أو حفظ.&lt;/p&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن التخطيطات الأربعة</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>عرض المتصفح 320: كلا الشرطين لا ينطبقان هنا؛ كل البطاقات بعمود واحد مع المساحة المتاحة.</li>
        <li>عرض المتصفح 1280: استعلام الشاشة يجعل الضيقة والواسعة عمودين. في الضيقة، الرابط أو المحتوى يتجاوز حدود البطاقة رغم اتساع الصفحة نفسها.</li>
        <li>استعلام الحاوية في نفس العرض: الضيقة تبقى عمودًا واحدًا، والواسعة عمودين؛ الرابط داخل بطاقته في الحالتين. هذه نتيجة شرط محلي، ليست قاعدة أن كل مكوّن يجب أن يستخدم container query.</li>
      </ul>
      <p class="mt-2 leading-7">جرّب حذف نوع الحاوية فتبقى العينة المحلية عمودًا واحدًا، ثم أعده وغيّر الحد إلى 200px؛ يصبح تخطيط الضيقة صفًا وقد يتجاوز الإطار. قِس فعليًا وأعد القيم الأصلية. جرّب Enter على الرابط في التخطيط المحلي، فهو قراءة لمرجع تدريبي دون حفظ.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TAILWIND_DESIGN_MAPPING.md</code></bdi> سجّل ما يحتاج عرض المتصفح وما يحتاج عرض الحاوية، وحدود المكوّن حسب محتواه، ونتيجة الفحص داخل المساحتين. إذا تستخدم Tailwind، طابق طريقة container queries مع إصدار المشروع المثبّت وفحوصه؛ المثال CSS أصلي، ما اختبرنا بناء Tailwind أو توافقًا مع كل المتصفحات أو تطبيقك.</p>
    <p class="mt-2"><a href="#tailwind-intrinsic-width-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع فحص خروج محتوى البطاقة من حدودها</a></p>
    <!-- reader-example-return:tailwind-container-query-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="tailwind-motion-feedback-proof">
    <h4 id="tailwind-motion-feedback-proof" class="text-lg font-black">مختبر تقليل الحركة: أوقفنا الحركة، ليش اختفت رسالة النتيجة؟</h4>
    <p class="mt-2 leading-7">نفترض رسالة تأكيد تظهر بعد إجراء في واجهة تدريبية. لو القيمة الأساسية <bdi dir="ltr"><code>opacity: 0</code></bdi> والحركة وحدها تجعلها مرئية عند انتهائها، تعطيل الحركة عند تفضيل المستخدم لتقليلها قد يُبقي الرسالة مخفية. لا تجعل قراءة الحالة تعتمد على تشغيل تأثير بصري.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الوضع العادي</strong><p class="mt-1 text-sm leading-7">الرسالتان تصيران مرئيتين بعد انتهاء الحركة. لو فحصنا هذا الوضع فقط، ممكن نفوّت الخطأ.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>تقليل الحركة</strong><p class="mt-1 text-sm leading-7">تتوقف الحركة. الحالة الأساسية للرسالة الأولى تبقى مخفية، بينما الثانية تظهر بدون تأثير.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>motion_feedback_lab.html</code></bdi> وافتحه محليًا في متصفح يدعم <bdi dir="ltr"><code>prefers-reduced-motion</code></bdi>. لا JavaScript أو شبكة أو Tailwind أو حفظ فعلي. من أدوات اختبار المتصفح، بدّل تفضيل الحركة بين <bdi dir="ltr">no-preference</bdi> و<bdi dir="ltr">reduce</bdi>، أو استخدم إعداد تقليل الحركة في جهاز التدريب. لا تفترض تفعيل التفضيل من شكل الصفحة وحده؛ افحص القيمة المحسوبة.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + CSS · motion_feedback_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تقليل الحركة">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;تجربة تقليل الحركة&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { margin: 12px; font: 16px/1.6 system-ui, sans-serif;
    color: #172033; background: #f8fafc; }
  main { max-inline-size: 640px; margin-inline: auto; }
  section { border: 1px solid #64748b; border-radius: 10px;
    padding: 12px; margin-block: 12px; background: white; }
  h2 { margin: 0 0 8px; font-size: 1rem; }
  .feedback { padding: 8px; border: 1px solid #166534;
    color: #14532d; background: #dcfce7; border-radius: 8px; }
  /* Wrong: visibility relies on animation fill. */
  .bad { opacity: 0; animation: reveal 180ms ease-out both; }
  /* Correct: the stable state is visible even without animation. */
  .good { opacity: 1; animation: reveal 180ms ease-out both; }
  @keyframes reveal { from { opacity: 0; } to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) {
    .bad, .good { animation: none; }
  }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;نتيجة ظاهرة بالحركة أو بدونها&lt;/h1&gt;
  &lt;p&gt;رسالتان تدريبيتان؛ لا يوجد إجراء حفظ في هذه الصفحة.&lt;/p&gt;
  &lt;section&gt;
    &lt;h2&gt;ظهور مرتبط بالحركة (خطأ مقصود)&lt;/h2&gt;
    &lt;p id="bad" class="feedback bad"&gt;تم حفظ الواجب التدريبي&lt;/p&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;ظهور مستقل عن الحركة&lt;/h2&gt;
    &lt;p id="good" class="feedback good"&gt;تم حفظ الواجب التدريبي&lt;/p&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ماذا يظهر في الوضعين</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>مع تفضيل الحركة العادي: بعد انتهاء الحركة، قيمة opacity المحسوبة 1 للرسالتين. هذا وحده لا يختبر الوضع الآخر.</li>
        <li>مع تقليل الحركة: animation-name تصبح none في الرسالتين. opacity للرسالة الأولى 0، وللثانية 1. وجود نص الرسالة في HTML ما بيثبت إنه ظاهر للمستخدم.</li>
        <li>في نسخة تدريبية مستقلة، غيّر الحالة الأساسية للرسالة الثانية إلى opacity: 0 وأعد الفحص. هذا التغيير يخفيها أيضًا عند تقليل الحركة، حتى لو كل CSS يمرّ بالبناء.</li>
      </ul>
      <p class="mt-2 leading-7">الرسالتان هنا نصان ثابتان للشرح، فما اختبرنا إعلان قارئ الشاشة، ولا استجابة لحفظ. إذا كان مشروعك يعرض تأكيدًا بعد إجراء، افحص ظهور التأكيد الحقيقي وتوقيته في الوضعين، وجرّب الوصول إليه بالطريقة المطلوبة. لا تعِد الحركة لمجرد إظهار الحالة؛ افصل ظهور المعلومة عن تأثيرها البصري.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TAILWIND_DESIGN_MAPPING.md</code></bdi> سجّل الحالات البصرية اللازمة بدون الحركة، ثم افحص CSS الناتج من مشروعك عندما تتغير تفضيلات الحركة. هذا مختبر CSS أصلي وليس إثباتًا لبناء Tailwind أو امتثال كامل لمعايير الوصولية أو نجاح حفظ الواجب. إذا ما شغّلت المثال اكتب «لم يُنفّذ».</p>
    <a href="#tailwind-clipped-control-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">راجع فحص العناصر الظاهرة فعلًا</a>
    <!-- reader-example-return:tailwind-motion-feedback-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="tailwind-pointer-overlay-proof">
    <h4 id="tailwind-pointer-overlay-proof" class="text-lg font-black">مختبر طبقة شفافة: الزر ظاهر والكيبورد يعمل، ليش النقر ما وصل؟</h4>
    <p class="mt-2 leading-7">في بطاقة تدريبية، طبقة زخرفية شفافة فوق الزر بسبب <bdi dir="ltr"><code>position: absolute</code></bdi> و<bdi dir="ltr"><code>z-index</code></bdi>. الزر ظاهر وبعرض مناسب، لكن الطبقة تلتقط ضغطة المؤشر. كون الزر ظاهرًا أو متاحًا عبر Tab لا يثبت وصول النقر إليه. و<bdi dir="ltr"><code>aria-hidden</code></bdi> على الزخرفة لا يزيلها من اختبار إصابة المؤشر.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>أ · خلل مقصود</strong><p class="mt-1 text-sm leading-7">الطبقة غير تفاعلية لكنها تقبل إصابة المؤشر. النقر بمنتصف الزر ما يزيد عدّاد الزر، بينما Tab ثم Enter يزيده.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>ب · إصلاح محدود</strong><p class="mt-1 text-sm leading-7">نفس الطبقة والزر، لكن <bdi dir="ltr"><code>pointer-events: none</code></bdi> على الزخرفة فقط، مثل فئة <bdi dir="ltr"><code>pointer-events-none</code></bdi> في Tailwind. المفروض ينجح النقر والتفعيل بالكيبورد.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>pointer_overlay_lab.html</code></bdi> وافتحه كملف محلي جديد مع JavaScript، دون خادم أو شبكة. كل عدّاد يبدأ من الصفر بعد التحديث. لا يوجد حفظ فعلي. نضيف تجربة ثانية مستقلة لأربعة أزرار يفترض أن تكون غير قابلة للتفعيل: مقارنة إطفاء أحداث المؤشر على الزر، وaria-disabled وحدها، وdisabled الأصلي، وaria-disabled مع حارس التفعيل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + JS · pointer_overlay_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر طبقة النقر">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;مختبر طبقة النقر&lt;/title&gt;
&lt;style&gt;
  * { box-sizing: border-box; }
  body { margin: 12px; font: 1rem/1.6 system-ui, sans-serif;
    color: #172033; background: #f8fafc; }
  main { max-inline-size: 640px; margin-inline: auto; }
  section { border: 1px solid #64748b; border-radius: 10px;
    padding: 12px; margin-block: 12px; background: white; }
  h2 { font-size: 1rem; }
  .target { position: relative; }
  button { width: 100%; min-block-size: 44px; padding: 8px;
    font: inherit; color: white; background: #1e40af; border: 0; border-radius: 6px; }
  button:focus-visible { outline: 3px solid #b45309; outline-offset: 3px; }
  .decoration { position: absolute; inset: 0; z-index: 1;
    background: transparent; border: 2px dashed #94a3b8; border-radius: 6px; }
  /* Only the non-interactive decoration ignores pointer hits. */
  .pass-through { pointer-events: none; }
  /* Deliberately wrong as a disabled-control policy. */
  .pointer-only { pointer-events: none; }
  .pointer-only, button[aria-disabled="true"], button:disabled {
    background: #475569;
  }
  .control { margin-block: 8px; }
&lt;/style&gt;
&lt;main&gt;
  &lt;h1&gt;زر ظاهر، لكن هل تصل الضغطة؟&lt;/h1&gt;
  &lt;p&gt;العدادات في الذاكرة فقط؛ لا يوجد حفظ أو إرسال.&lt;/p&gt;
  &lt;section&gt;
    &lt;h2&gt;أ: طبقة اعترضت المؤشر&lt;/h2&gt;
    &lt;div class="target"&gt;
      &lt;button id="bad" type="button"&gt;زر أ&lt;/button&gt;
      &lt;div id="cover-a" class="decoration" aria-hidden="true"&gt;&lt;/div&gt;
    &lt;/div&gt;
    &lt;p&gt;عدد التفعيلات: &lt;output id="count-a"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;ب: الزخرفة لا تعترض المؤشر&lt;/h2&gt;
    &lt;div class="target"&gt;
      &lt;button id="good" type="button"&gt;زر ب&lt;/button&gt;
      &lt;div id="cover-b" class="decoration pass-through" aria-hidden="true"&gt;&lt;/div&gt;
    &lt;/div&gt;
    &lt;p&gt;عدد التفعيلات: &lt;output id="count-b"&gt;0&lt;/output&gt;&lt;/p&gt;
  &lt;/section&gt;
  &lt;section&gt;
    &lt;h2&gt;تعطيل إجراء: جرّب المؤشر والكيبورد&lt;/h2&gt;
    &lt;div id="pointer-zone" class="control"&gt;
      &lt;button id="pointer-only" class="pointer-only" type="button"&gt;ج: إطفاء المؤشر فقط (خلل)&lt;/button&gt;
      &lt;p&gt;عدد التفعيلات: &lt;output id="count-c"&gt;0&lt;/output&gt;&lt;/p&gt;
    &lt;/div&gt;
    &lt;div class="control"&gt;
      &lt;button id="aria-only" aria-disabled="true" type="button"&gt;د: وصف معطّل فقط (خلل)&lt;/button&gt;
      &lt;p&gt;عدد التفعيلات: &lt;output id="count-d"&gt;0&lt;/output&gt;&lt;/p&gt;
    &lt;/div&gt;
    &lt;div class="control"&gt;
      &lt;button id="native-disabled" type="button" disabled&gt;هـ: تعطيل أصلي&lt;/button&gt;
      &lt;p&gt;عدد التفعيلات: &lt;output id="count-e"&gt;0&lt;/output&gt;&lt;/p&gt;
    &lt;/div&gt;
    &lt;div class="control"&gt;
      &lt;button id="guarded" aria-disabled="true" type="button"&gt;و: وصف مع حارس تفعيل&lt;/button&gt;
      &lt;p&gt;عدد التفعيلات: &lt;output id="count-f"&gt;0&lt;/output&gt;&lt;/p&gt;
    &lt;/div&gt;
  &lt;/section&gt;
&lt;/main&gt;
&lt;script&gt;
  for (const [buttonId, countId] of [['bad','count-a'], ['good','count-b']]) {
    const button = document.getElementById(buttonId);
    const count = document.getElementById(countId);
    button.addEventListener('click', () =&gt; {
      count.value = String(Number(count.value) + 1);
    });
  }

  for (const [buttonId, countId] of [
    ['pointer-only','count-c'], ['aria-only','count-d'],
    ['native-disabled','count-e'], ['guarded','count-f']
  ]) {
    const button = document.getElementById(buttonId);
    const count = document.getElementById(countId);
    button.addEventListener('click', event =&gt; {
      // A custom aria-disabled control must guard every activation path.
      // This guard is deliberately absent from C and D for comparison.
      if (buttonId === 'guarded' &amp;&amp; button.getAttribute('aria-disabled') === 'true') {
        event.preventDefault();
        return;
      }
      count.value = String(Number(count.value) + 1);
    });
  }
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف ترتيب الفحص والنتيجة المتوقعة</summary>
      <ol class="list-decimal ps-5 space-y-2 text-sm leading-7">
        <li>انقر بمنتصف الزر أ ثم بمنتصف ب. العدّادان المتوقعان 0 و1. في أ افحص العنصر الذي يستقبل الضغطة عبر أداة تحديد العناصر أو <bdi dir="ltr"><code>document.elementFromPoint(x, y)</code></bdi> عند نقطة من داخل الزر؛ المتوقع الطبقة cover-a وليس الزر.</li>
        <li>حدّث الصفحة، ثم استخدم Tab إلى الزر أ واضغط Enter، واستخدم Tab إلى ب واضغط Enter. المتوقع 1 و1. كرّر الاختبار بالمسافة على الزرين؛ المتوقع 2 و2. هذا يفرّق بين إصابة المؤشر وتفعيل التحكم الأصلي بالكيبورد.</li>
        <li>في نسخة تدريبية، احذف pass-through من الطبقة ب؛ يفترض أن يرجع خلل النقر في ب، مع بقاء الكيبورد. أعد القيمة الأصلية ولا تضعها على الزر نفسه.</li>
        <li>التجربة الثانية: انقر منتصف ج، د، هـ، و (بعد التمرير لكل زر). عدّاداتها من صفر تصبح 0، 1، 0، 0. ج لا يستقبل المؤشر، ود يحمل aria-disabled لكن ما زال يتفعّل، وهـ disabled أصليًا، وو يمنع التنفيذ بحارس click يشمل التفعيل الأصلي أيضًا من الكيبورد.</li>
        <li>حدّث الصفحة وابدأ Tab من الأعلى: بعد أ وب يأتي ج ثم د، ويتجاوز Tab هـ إلى و. اضغط Enter والمسافة لكل زر من ج ود وو. العدادات ج ود تصبح 2 و2، هـ وو يبقيان صفرًا. إطفاء المؤشر أو وصف aria-disabled وحده لا يعطّل السلوك. تعطيل HTML الأصلي يمنع التفعيل ويخرج الزر من التسلسل؛ وإذا احتاج التصميم إبقاء زر غير متاح قابلًا للتركيز، فالوصف وحده لا يكفي: ضع حارسًا فعليًا قبل تنفيذ الإجراء. لا تستخدم الزر المحروس لإثبات إذن الكتابة في الخادم.</li>
      </ol>
      <p class="mt-2 leading-7">استخدم فحص الإصابة للتشخيص ولا تستنتج من نقطة واحدة أن كل مساحة الهدف تعمل. لا تطفئ أحداث المؤشر على طبقة تفاعلية أو حاجز نافذة حوار مقصود أو على الزر نفسه؛ هذا الإصلاح للزخرفة غير التفاعلية فقط. وفي حالة تعطيل الإجراء اختبر النقر وEnter والمسافة معًا، ولا تعتمد على لون أو opacity أو aria-disabled وحدها. فحص الوصول والكيبورد لا يثبت سلوك اللمس الحقيقي أو صلاحية إرسال الطلب أو نجاح API.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/TAILWIND_DESIGN_MAPPING.md</code></bdi> سجّل العرض والاتجاه، العنصر الذي يستقبل النقر، نتيجة التفعيل لكل وسيلة إدخال، ووظيفة الطبقة قبل تعديلها. وثّق أيضًا هل زر الإجراء غير المتاح يبقى في ترتيب Tab وما الذي يمنع تنفيذ الإجراء. جرّب على CSS الناتج من إصدار Tailwind المثبّت فعليًا. المثال HTML/CSS/JS محلي، ما بنى Tailwind وما اختبر حفظًا أو صلاحيات أو قارئ شاشة. إذا ما شغّلته اكتب «لم يُنفّذ».</p>
    <a href="#tailwind-clipped-control-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">راجع فحص القصّ المرئي للعناصر</a>
    <!-- reader-example-return:tailwind-pointer-overlay-proof -->
  </section>

  <!-- 3. The 5 Official Screen Breakpoints -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. نقاط كسر التجاوب الرسمية للمسار (390، 768، 1024، 1366، 1440 بكسل)</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      افحص الواجهة عند خمسة عروض شاشة وسجّل النتيجة الفعلية لكل اتجاه. أصلح العنصر الذي يسبب التدفق الأفقي؛ إخفاء التدفق على الصفحة لا يثبت أن السبب عولج:
    </p>
    <p class="leading-7 text-[var(--text-muted)]">
      يبدأ <code>2xl:</code> افتراضياً في Tailwind v4 عند <code>96rem</code> (1536px مع جذر 16px)، فلا ينطبق عند 1440px. يضبط مثال <code>@theme</code> أعلاه هذا الحد صراحةً إلى <code>90rem</code> (1440px مع الجذر الافتراضي). إذا لم تخصصه في مشروعك، استخدم <code>xl:</code> عند هذا العرض.
    </p>

    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>عرض الشاشة المستهدف</th>
            <th>بادئة Tailwind</th>
            <th>السلوك التخطيطي لمشروع BorrowHub</th>
            <th>فحص التدفق وإصلاح سببه</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>390px (الهاتف الذكي)</strong></td>
            <td>النمط الأساسي (Default)</td>
            <td>عمود واحد للبطاقات، قائمة تنقل سفلية أو زر هامبرغر</td>
            <td>افحص العنصر المسبب؛ جرّب <code>min-w-0</code> أو التفاف النص عند الحاجة، ثم أعد الفحص</td>
          </tr>
          <tr>
            <td><strong>768px (الأجهزة اللوحية)</strong></td>
            <td><code>md:</code></td>
            <td>عمودان لشبكة المعدات، شريط بحث أفقي مدمج</td>
            <td><code>md:grid-cols-2 md:gap-4</code></td>
          </tr>
          <tr>
            <td><strong>1024px (الشاشات المحمولة)</strong></td>
            <td><code>lg:</code></td>
            <td>ثلاثة أعمدة للبطاقات مع ظهور الشريط الجانبي للتصنيفات</td>
            <td><code>lg:grid-cols-3 lg:gap-6</code></td>
          </tr>
          <tr>
            <td><strong>1366px (الحواسيب العادية)</strong></td>
            <td><code>xl:</code></td>
            <td>أربعة أعمدة متوازنة، هوامش تنفس مريحة</td>
            <td><code>xl:grid-cols-4</code></td>
          </tr>
          <tr>
            <td><strong>1440px (الشاشات العريضة)</strong></td>
            <td><code>2xl:</code></td>
            <td>تثبيت أقصى عرض للحاوية لمنع تشتت العين والامتداد الزائد</td>
            <td><code>max-w-7xl mx-auto px-6</code></td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 4. Concrete Code Example: Tailwind Config & Card Component -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. كود بطاقة المعدة المتجاوبة بالكامل لـ BorrowHub</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      تطبيق متكامل يجمع رموز DESIGN.md، والخصائص المنطقية العربية، والتجاوب عبر كافة الشاشات:
    </p>

    <!-- Code Block: Responsive EquipmentCard -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">React &amp; Tailwind · src/components/equipment/EquipmentCard.tsx</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود البطاقة">نسخ الكود</button>
      </div>
      <pre class="code-content"><code>import React from 'react';
import Image from 'next/image';
import { Equipment } from '@/src/types/project';
import { StatusBadge } from '@/src/components/common/StatusBadge';

interface EquipmentCardProps {
  item: Equipment;
  onSelect: (id: string) => void;
}

export const EquipmentCard: React.FC&lt;EquipmentCardProps&gt; = ({ item, onSelect }) => {
  const isAvailable = item.status === 'available' &amp;&amp; item.availableQuantity &gt; 0;

  return (
    &lt;article className="group flex flex-col justify-between rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500 hover:shadow-md"&gt;
      &lt;div&gt;
        {/* الصورة مع مؤشر التوفر */}
        &lt;div className="relative aspect-video w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800"&gt;
          &lt;img
            src={item.imageUrl}
            alt={item.name}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          /&gt;
          &lt;div className="absolute top-2.5 start-2.5"&gt;
            &lt;span className="rounded-full bg-slate-900/80 backdrop-blur-sm px-2.5 py-1 text-xs font-bold text-white"&gt;
              {item.category?.name ?? 'عام'}
            &lt;/span&gt;
          &lt;/div&gt;
        &lt;/div&gt;

        {/* تفاصيل المعدة */}
        &lt;div className="mt-3.5 space-y-1.5"&gt;
          &lt;h3 className="text-base font-black text-[var(--text-main)] group-hover:text-emerald-600 transition-colors line-clamp-1"&gt;
            {item.name}
          &lt;/h3&gt;
          &lt;p className="text-xs font-mono text-[var(--text-muted)]"&gt;
            طراز: {item.model} · متاح: {item.availableQuantity} من {item.totalQuantity}
          &lt;/p&gt;
          &lt;p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-5"&gt;
            {item.description}
          &lt;/p&gt;
        &lt;/div&gt;
      &lt;/div&gt;

      {/* التذييل وزر الإجراء الرئيسي */}
      &lt;div className="mt-4 pt-3 border-t border-[var(--border-color)] flex items-center justify-between gap-2"&gt;
        &lt;span className="text-xs font-bold text-emerald-700 dark:text-emerald-300"&gt;
          {isAvailable ? 'جاهزة للإعارة' : 'غير متوفرة حالياً'}
        &lt;/span&gt;

        &lt;button
          type="button"
          onClick={() =&gt; onSelect(item.id)}
          disabled={!isAvailable}
          className="rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-bold text-white transition-colors hover:bg-emerald-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed"
        &gt;
          طلب استعارة
        &lt;/button&gt;
      &lt;/div&gt;
    &lt;/article&gt;
  );
};</code></pre>
    </div>
  </div>

  <!-- 5. Structural Diagram / SVG Flow -->
  <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (32): التجاوب عبر عروض الشاشة الخمسة (390 إلى 1440 بكسل) في BorrowHub</h4>
  <p id="tailwind-css-responsive-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll style="--diagram-native-width:820px" dir="ltr" role="region" tabindex="0" aria-label="عرض مخطط تجاوب Tailwind بالحجم الكامل" aria-describedby="tailwind-css-responsive-diagram-scroll-help">
    <svg viewBox="0 0 820 220" width="820" height="220" style="background: #0f172a; border-radius: 12px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="رسم تخطيطي لنقاط التجاوب الخمس">
        <rect data-diagram-ground x="0" y="0" width="820" height="220" rx="12" fill="#0f172a"/>
        <!-- 390px Mobile -->
        <rect x="20" y="20" width="130" height="180" rx="8" fill="#1e293b" stroke="#059669" stroke-width="2"/>
        <text x="85" y="45" fill="#34d399" font-size="12" font-weight="bold" text-anchor="middle">390px (هاتف)</text>
        <rect x="35" y="60" width="100" height="35" rx="4" fill="#334155"/>
        <rect x="35" y="105" width="100" height="35" rx="4" fill="#334155"/>
        <rect x="35" y="150" width="100" height="35" rx="4" fill="#334155"/>
        <text x="85" y="195" fill="#94a3b8" font-size="10" text-anchor="middle">عمود واحد (1 Col)</text>

        <!-- 768px Tablet -->
        <rect x="175" y="20" width="160" height="180" rx="8" fill="#1e293b" stroke="#3b82f6" stroke-width="2"/>
        <text x="255" y="45" fill="#60a5fa" font-size="12" font-weight="bold" text-anchor="middle">768px (لوحي)</text>
        <rect x="190" y="60" width="60" height="50" rx="4" fill="#334155"/>
        <rect x="260" y="60" width="60" height="50" rx="4" fill="#334155"/>
        <rect x="190" y="120" width="60" height="50" rx="4" fill="#334155"/>
        <rect x="260" y="120" width="60" height="50" rx="4" fill="#334155"/>
        <text x="255" y="195" fill="#94a3b8" font-size="10" text-anchor="middle">عمودان (md:grid-cols-2)</text>

        <!-- 1024px Laptop -->
        <rect x="360" y="20" width="200" height="180" rx="8" fill="#1e293b" stroke="#a855f7" stroke-width="2"/>
        <text x="460" y="45" fill="#c084fc" font-size="12" font-weight="bold" text-anchor="middle">1024px (محمول)</text>
        <rect x="375" y="60" width="40" height="110" rx="4" fill="#064e3b" stroke="#059669"/>
        <text x="395" y="120" fill="#a7f3d0" font-size="9" text-anchor="middle" transform="rotate(-90 395 120)">الفلاتر</text>
        <rect x="425" y="60" width="55" height="50" rx="4" fill="#334155"/>
        <rect x="490" y="60" width="55" height="50" rx="4" fill="#334155"/>
        <rect x="425" y="120" width="55" height="50" rx="4" fill="#334155"/>
        <rect x="490" y="120" width="55" height="50" rx="4" fill="#334155"/>
        <text x="460" y="195" fill="#94a3b8" font-size="10" text-anchor="middle">شريط جانبي + 2 عمود</text>

        <!-- 1366px & 1440px Desktop -->
        <rect x="585" y="20" width="215" height="180" rx="8" fill="#1e293b" stroke="#eab308" stroke-width="2"/>
        <text x="692" y="45" fill="#facc15" font-size="12" font-weight="bold" text-anchor="middle">1366px - 1440px (حاسوب عريض)</text>
        <rect x="600" y="60" width="40" height="110" rx="4" fill="#064e3b" stroke="#059669"/>
        <rect x="648" y="60" width="42" height="50" rx="4" fill="#334155"/>
        <rect x="696" y="60" width="42" height="50" rx="4" fill="#334155"/>
        <rect x="744" y="60" width="42" height="50" rx="4" fill="#334155"/>
        <rect x="648" y="120" width="42" height="50" rx="4" fill="#334155"/>
        <rect x="696" y="120" width="42" height="50" rx="4" fill="#334155"/>
        <rect x="744" y="120" width="42" height="50" rx="4" fill="#334155"/>
        <text x="692" y="195" fill="#94a3b8" font-size="10" text-anchor="middle">max-w-7xl + 3 أعمدة + شريط جانبي</text>
      </svg>
  </div>
  <section aria-label="شرح مخطط تجاوب Tailwind" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>عند 390px نتوقع عمودًا واحدًا في هذه الشاشة، وعند 768px عمودين. التصميم مثال لمشروع تدريبي لا قاعدة عامة لكل المكونات.</li><li>عند 1024px يظهر شريط الفلاتر بجانب قائمة من عمودين. عند 1366 و1440 نتوقع ثلاثة أعمدة وشريطًا جانبيًا ضمن الحد المعتمد.</li><li>كل عرض يحتاج فحصًا مستقلًا، حتى إذا كان لهما التخطيط المتوقع نفسه. اختبر التمرير والتركيز والنص الأطول وحالات العرض، وسجّل عرض CSS الذي جُرّب فعلًا؛ الرسم ليس لقطة اختبار.</li></ol></section>
</section>
`;

/* =========================================================================
 * TOPIC 33: NEXT.JS APP ROUTER, LAYOUTS & ROUTES (المسارات والتخطيطات)
 * Sequence Position: 33
 * ========================================================================= */
export const topic33NextjsHtml = `
<section id="topic-33-nextjs" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 33 · الأساسيات البرمجية</span>
    <span class="step-pill">بنية App Router والمسارات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">Next.js: بنية App Router والمسارات والصفحات</h2>
      <div class="step-subtitle">هيكلة مجلد app، والتخطيطات المتداخلة (Layouts)، والتنقل بين صفحات جرد الشاشات في واجهة Frontend-Only</div>
    </div>
  </div>

  <!-- 1. Why Next.js 15 & The App Router -->
  <div class="content-block">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">1. تجميع الأدوات في إطار عمل الإنتاج: Next.js 15 App Router</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      بعد أن صاغ الطالب أنواع البيانات الصارمة في <strong>TypeScript (الموضوع 30)</strong>، وبنى المكونات والحالة في <strong>React (الموضوع 31)</strong>، ونسّق الواجهات بنظام التصميم المعتمد في <strong>Tailwind CSS (الموضوع 32)</strong>، يأتي دور إطار العمل <strong>Next.js 15</strong> ليجمع هذه الركائز الثلاث في بنية مسارات وتشغيل واقعية موثوقة.
    </p>
    <p class="leading-8 text-[var(--text-muted)] mt-2">
      يعتمد Next.js على نظام <strong>App Router</strong> القائم على المجلدات والملفات داخل <code>src/app/</code>. المجلد العادي يساهم بجزء من الرابط، لكنه لا يفتح صفحة وحده. في مثال الواجهة هنا، <code>page.tsx</code> تعرّف الصفحة التي نقدر نزورها، ومجموعة مثل <code dir="ltr">(dashboard)</code> تنظّم الملفات والتخطيط من دون أن تدخل في الرابط.
    </p>

    <!-- File Roles Table -->
    <div class="table-container my-4">
      <table class="data-table">
        <thead>
          <tr>
            <th>الملف الخاص</th>
            <th>الدور المعماري والمسؤولية</th>
            <th>مثال تطبيقي في مشروع BorrowHub</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><code>layout.tsx</code></td>
            <td>التخطيط المشترك الثابت بين صفحات متعددة (مثل الشريط العلوي والقائمة الجانبية)</td>
            <td><code>src/app/layout.tsx</code> (التخطيط الجذري مع <code>dir="rtl"</code> و<code>lang="ar"</code>)</td>
          </tr>
          <tr>
            <td><code>page.tsx</code></td>
            <td>واجهة الصفحة الفريدة التي تُعرض عند زيارة هذا المسار</td>
            <td><code>src/app/equipment/page.tsx</code> (شاشة كتالوج المعدات)</td>
          </tr>
          <tr>
            <td><code>loading.tsx</code></td>
            <td>هيكل التحميل التمهيدي التلقائي (Suspense Fallback / Skeleton) أثناء جلب البيانات</td>
            <td><code>src/app/equipment/loading.tsx</code> (هياكل كروت فارغة ومتحركة)</td>
          </tr>
          <tr>
            <td><code>not-found.tsx</code></td>
            <td>شاشة الخطأ 404 المخصصة عند طلب معدة أو مسار غير موجود</td>
            <td><code>src/app/not-found.tsx</code> (تنبيه لطيف وزر رجوع للكتالوج)</td>
          </tr>
          <tr>
            <td><code>[id]/page.tsx</code></td>
            <td>مسار ديناميكي يستقبل معرّف العنصر من الرابط كمعامل (Route Parameter)</td>
            <td><code>src/app/equipment/[id]/page.tsx</code> (شاشة تفاصيل المعدة المحددة)</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- 2. Mapping SCREEN_INVENTORY to Next.js App Router Tree -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">2. تحويل وثيقة جرد الشاشات (SCREEN_INVENTORY.md) إلى شجرة مسارات</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      لا يبتكر الطالب مسارات عشوائية من مخيلته؛ بل ينشئ مجلدات المشروع مطابقة تماماً للمسارات المعتمدة في <strong>وثيقة جرد الشاشات (docs/SCREEN_INVENTORY.md)</strong> التي أنجزها في الموضوع 20:
    </p>

    <div class="callout tip my-6"><p class="leading-7">ابدأ هنا بتهيئة التطبيق إذا لم يكن لديك مشروع قائم؛ المواضيع 30–32 جهزت المسودات فقط. من مجلد أب جديد شغّل <code dir="ltr">npx create-next-app@latest my-project --ts --tailwind --eslint --app --src-dir --use-npm</code>، ثم ادخل <code>my-project</code> وافحص package.json وملفات PostCSS وCSS الناتجة قبل نقل مسوداتك. أمثلة الدورة معنونة Next.js 15؛ latest قد ينشئ إصدارًا أحدث، لذا طابق المثال مع توثيق الإصدار المثبت ولا تدّع اختباره تلقائيًا. لا تنشئ مشروعًا فوق مستودع قائم. <a href="https://nextjs.org/docs/app/api-reference/cli/create-next-app" target="_blank" rel="noreferrer">مرجع create-next-app الرسمي</a> (روجعت الخيارات 19 أكتوبر 2026).</p></div>

    <!-- Code Block: Folder Structure Tree -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Project Structure · Next.js 15 App Router</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الهيكل';},2000);})" aria-label="نسخ هيكل المسارات">نسخ الهيكل</button>
      </div>
      <pre class="code-content"><code>src/
├── app/
│   ├── layout.tsx                # التخطيط الجذري المشترك (RTL, Navbar, Footer)
│   ├── page.tsx                  # SCR-01: ${screenRoute['SCR-01']}
│   ├── not-found.tsx             # صفحة 404 المخصصة
│   ├── equipment/
│   │   ├── page.tsx              # SCR-02: ${screenRoute['SCR-02']}
│   │   ├── loading.tsx           # هيكل تحميل الكتالوج
│   │   └── [id]/
│   │       ├── page.tsx          # SCR-03: ${screenRoute['SCR-03']}
│   │       └── loading.tsx       # هيكل تحميل تفاصيل المعدة
│   ├── (workspace)/              # مجموعة مسارات لتنظيم التخطيط، لا تغيّر الروابط
│   │   ├── layout.tsx            # تخطيط لوحة التحكم المشتركة
│   │   ├── ${screenRoute['SCR-04'].slice(1)}/page.tsx    # SCR-04: ${screenRoute['SCR-04']}
│   │   ├── ${screenRoute['SCR-05'].slice(1)}/page.tsx      # SCR-05: ${screenRoute['SCR-05']}
│   │   └── ${screenRoute['SCR-06'].slice(1)}/page.tsx   # SCR-06: ${screenRoute['SCR-06']}
│   └── globals.css               # استيراد خطوط Cairo وTailwind CSS
├── components/                   # المكونات الذرية والمركبة من الموضوع 31
│   ├── common/
│   └── equipment/
├── data/
│   └── mock-data.json            # البيانات التمثيلية المحلية (Mock Data)
└── types/
    └── project.ts                # عقود TypeScript الصارمة من الموضوع 30</code></pre>
    </div>
    <p>المسارات هنا تطابق شاشات <a href="/learn/screen-inventory">جرد BorrowHub</a> من <bdi dir="ltr">SCR-01</bdi> إلى <bdi dir="ltr">SCR-06</bdi>. إذا تغيّر عنوان شاشة في مشروعك، حدّث الجرد وملف الصفحة وروابط التنقل معًا. هذه شجرة تعليمية، وليست روابط فعلية لموقع الدروس.</p>
  </div>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="next-route-group-url">
    <h4 id="next-route-group-url" class="scroll-mt-28 mb-2 text-lg font-black text-[var(--text-main)]">مثال: اسم المجلد مش دايمًا جزء من الرابط</h4>
    <p>هذا مثال مستقل لفهم الأقواس، مش مسارًا من جرد BorrowHub. إذا كان ملف الصفحة <code dir="ltr" class="[overflow-wrap:anywhere]">src/app/(dashboard)/requests/page.tsx</code>، شو بتكتب في شريط العنوان: <code dir="ltr">/requests</code> ولا <code dir="ltr" class="[overflow-wrap:anywhere]">/dashboard/requests</code>؟</p>
    <details class="my-3 rounded-xl border border-[var(--border-color)] p-3">
      <summary class="min-h-[44px] cursor-pointer font-bold leading-7 focus-visible:outline-2 focus-visible:outline-offset-2">شوف الرابط وكيف تكتشف التعارض</summary>
      <p>الرابط هو <code dir="ltr">/requests</code>. الأقواس تجعل <code dir="ltr">(dashboard)</code> مجموعة لتنظيم المسارات؛ ما بتضيف نصًا للرابط وما بتفرض صلاحية دخول.</p>
      <p>لو أضاف الوكيل <code dir="ltr" class="[overflow-wrap:anywhere]">src/app/(student)/requests/page.tsx</code> كمان، الملفان يعرّفان الرابط نفسه. ما تعتمد الاسمين المختلفين كدليل على وجود رابطين. خلّي صفحة واحدة للمسار أو حدّد مسارًا ثانيًا في جرد الشاشات إذا احتجته فعلًا.</p>
      <p>سجّل في <code dir="ltr" class="[overflow-wrap:anywhere]">docs/NEXTJS_ROUTING_SPEC.md</code> ملف الصفحة والرابط المتوقع كل واحد لحاله. افتح الرابط مباشرةً، مش بس من القائمة. فحص ظهور الصفحة لا يثبت الصلاحيات أو ربط البيانات.</p>
    </details>
    <p><a href="https://nextjs.org/docs/app/api-reference/file-conventions/route-groups">مرجع Next.js: مجموعات المسارات وتعارض الروابط</a></p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="next-equipment-route-outcomes">
    <h4 id="next-equipment-route-outcomes" class="mb-2 text-lg font-black text-[var(--text-main)]">مثال: المعدّة غير موجودة أم تعذّر تحميلها؟</h4>
    <p class="leading-7 text-[var(--text-muted)]">في BorrowHub، اختبر كل حالة ببيانات محلية معروفة أو باستجابة تمثيلية. لا يفترض هذا الدرس وجود خادم متصل.</p>
    <dl class="my-3 grid gap-3 text-sm leading-7 text-[var(--text-muted)] sm:grid-cols-2">
      <div><dt class="font-black text-[var(--text-main)]">الطلب لم ينتهِ بعد</dt><dd>أظهر حالة تحميل مؤقتة؛ لا تعرض رسالة «المعدّة غير موجودة» قبل أن تعرف النتيجة.</dd></div>
      <div><dt class="font-black text-[var(--text-main)]">الكتالوج فُتح ولا توجد نتائج مطابقة</dt><dd>صفحة الكتالوج موجودة؛ اعرض حالة فارغة واقترح مسح الفلاتر. هذا ليس مسارًا مفقودًا.</dd></div>
      <div><dt class="font-black text-[var(--text-main)]">المصدر أكد غياب المعدّة</dt><dd>في رابط التفاصيل، استخدم حالة <code dir="ltr">not-found</code> إذا تأكدت أن المعرف لا يطابق أي سجل. أعطِ رابطًا واضحًا للرجوع إلى الكتالوج.</dd></div>
      <div><dt class="font-black text-[var(--text-main)]">التحميل فشل قبل معرفة النتيجة</dt><dd>اعرض «تعذّر تحميل التفاصيل» مع إعادة المحاولة لنفس الرابط. لا تستدعِ <code dir="ltr">notFound()</code> في معالجة كل فشل؛ انقطاع الاتصال لا يثبت أن المعدّة غير موجودة.</dd></div>
    </dl>
    <p class="leading-7 text-[var(--text-muted)]"><strong class="text-[var(--text-main)]">فحص عملي:</strong> جرّب رابطًا لمعرّف غائب، ثم حاكِ فشل التحميل لمعرّف موجود. يجب أن تختلف الرسالة والإجراء التالي؛ نجاح الحالتين على بيانات تمثيلية يثبت سلوك الصفحة فقط.</p>
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="next-query-filter-proof">
    <h4 id="next-query-filter-proof" class="text-lg font-black">مختبر عقد الرابط: فلتر واحد ولا معاملان بنفس الاسم؟</h4>
    <p class="mt-2 leading-7">في صفحة الكتالوج التدريبية، اتفقنا على فلتر حالة اختياري بحد أقصى قيمة واحدة: available أو maintenance. إذا فتح الطالب رابطًا مباشرًا فيه <bdi dir="ltr"><code>status=available&amp;status=maintenance</code></bdi>، فإن قراءة أول قيمة فقط تخفي التكرار. يجب أن يختار المشروع ما يقبله صراحةً؛ هذا عقد تدريبي أحادي الاختيار، وليس قاعدة لكل فلاتر متعددة.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>قراءة الرابط</strong><p class="mt-1 text-sm leading-7">غياب status يعني «الكل» في المثال. الفراغ أو التكرار أو قيمة مجهولة تعني فلترًا غير صالح، لا قائمة فارغة.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>تغيير الفلتر</strong><p class="mt-1 text-sm leading-7">من صفحة 3 مع فرز name، اختيار حالة جديدة يبدأ من الصفحة الأولى ويحافظ على الفرز المسموح. لا ينسخ كل المعاملات إلى الرابط.</p></div>
    </div>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>route_filter_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node route_filter_lab.mjs</code></bdi> (Node.js 22+). نستخدم URL وURLSearchParams لقيم محلية على عنوان تدريبي غير قابل للاستخدام كخدمة. لا يُرسل أي طلب أو يفتح صفحة. توقّع النتائج قبل التشغيل.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node · route_filter_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر عقد فلتر الرابط">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

const base = "https://course.example.invalid/equipment";
const allowed = new Set(["available", "maintenance"]);

function readStatus(url) {
  const values = url.searchParams.getAll("status");
  if (values.length === 0) return { kind: "all" };
  if (values.length !== 1 || !allowed.has(values[0])) {
    return { kind: "invalid" };
  }
  return { kind: "filtered", status: values[0] };
}

function filterLink(url, nextStatus) {
  if (nextStatus !== "all" &amp;&amp; !allowed.has(nextStatus)) {
    throw new Error("Unknown filter");
  }
  const next = new URL(base);
  // The new link preserves only this exercise's public sort parameter.
  const sorts = url.searchParams.getAll("sort");
  if (sorts.length === 1 &amp;&amp; sorts[0] === "name") {
    next.searchParams.set("sort", sorts[0]);
  }
  if (nextStatus !== "all") {
    next.searchParams.set("status", nextStatus);
  }
  // Omit page to restart this exercise on page one.
  return next.pathname + next.search;
}

const cases = [
  ["absent", "", { kind: "all" }],
  ["empty", "?status=", { kind: "invalid" }],
  ["valid", "?status=available", { kind: "filtered", status: "available" }],
  ["encoded", "?status=%61vailable", { kind: "filtered", status: "available" }],
  ["duplicate", "?status=available&amp;status=maintenance", { kind: "invalid" }],
  ["same twice", "?status=available&amp;status=available", { kind: "invalid" }],
  ["unknown", "?status=retired", { kind: "invalid" }],
];

for (const [label, query, expected] of cases) {
  const actual = readStatus(new URL(base + query));
  assert.deepEqual(actual, expected, label);
  console.log(label, JSON.stringify(actual));
}

const old = new URL(base + "?sort=name&amp;page=3&amp;status=available&amp;note=TRAINING");
const before = old.href;
const changed = filterLink(old, "maintenance");
const cleared = filterLink(old, "all");
assert.equal(changed, "/equipment?sort=name&amp;status=maintenance");
assert.equal(cleared, "/equipment?sort=name");
assert.equal(old.href, before);
assert.throws(() =&gt; filterLink(old, "retired"), /Unknown filter/);
assert.equal(filterLink(new URL(base+"?sort=name&amp;sort=name"),"all"),"/equipment");
console.log("changed", changed);
console.log("cleared", cleared);
console.log("Local URL values only; Next.js routes and API NOT RUN");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف حالات القراءة والرابط الناتج</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>غياب status مقبول كحالة all. القيمة available مباشرةً أو بترميز الحرف الأول تُقرأ بنفس القيمة. الفراغ والتكرار حتى لو بنفس القيمة وretired ترفضها قاعدة المثال.</li>
        <li>الرابط الجديد: <bdi dir="ltr" class="block [overflow-wrap:anywhere]">/equipment?sort=name&amp;status=maintenance</bdi>، والمسح: <bdi dir="ltr" class="block [overflow-wrap:anywhere]">/equipment?sort=name</bdi>. page غير موجود في الرابطين؛ العقد يجعل غيابه الصفحة الأولى. المعامل الإضافي note عينة اصطناعية غير مسموحة لإعادة نشرها؛ لم يُنسخ.</li>
        <li>لو استبدلت getAll بقراءة أول قيمة دون فحص التكرار، جرّب حالة duplicate مرة ثانية. ولو نسخت كل معاملات الرابط السابق دون إعادة الصفحة الأولى، افحص الرابط كاملًا، لا قيمة الفلتر وحدها. فشل الفحص يجب أن يبقى ظاهرًا.</li>
      </ul>
      <p class="mt-2 leading-7">هذه تجربة عقد URL قبل بناء التنقل. في Next.js الفعلي، حوّل قيم المسار إلى نفس قرار القراءة وفق إصدار إطارك، ثم افحص فتح الرابط بالمتصفح والتحديث وزر الرجوع بعد تغيير الفلتر. لا تحوّل فلترًا غير صالح بصمت إلى «ما في معدات». اعرض إجراء تصحيح واضحًا. لا تضع مسودة خاصة أو رمزًا سريًا في عنوان قابل للمشاركة.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> وثّق في <bdi dir="ltr"><code>docs/NEXTJS_ROUTING_SPEC.md</code></bdi> المعاملات المسموحة، الفرق بين الغياب والخطأ، ومتى تعاد الصفحة الأولى وما يحتفظ به الرابط. قارن الرابط والمحتوى الظاهر فعليًا. لم نختبر Next.js routes أو API أو صلاحيات أو تاريخ المتصفح في هذا المثال؛ اكتب «لم يُنفّذ» للحالات التي لم تفحصها.</p>
    <a href="#next-equipment-route-outcomes" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">راجع الفرق بين فلتر غير صالح أو سجل غائب أو فشل التحميل</a>
    <!-- reader-example-return:next-query-filter-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="next-query-encoding-proof">
    <h4 id="next-query-encoding-proof" class="text-lg font-black">مختبر نص البحث في الرابط: كتبت C++، ليش رجعت مسافات؟</h4>
    <p class="mt-2 leading-7">في كتالوج BorrowHub، نريد نقل نص بحث عام من حقل إلى معامل <bdi dir="ltr"><code>q</code></bdi> في الرابط واسترجاع النص نفسه. دمج النص الخام مع الرابط قد يحوّل <bdi dir="ltr"><code>+</code></bdi> إلى مسافة عند قراءة query parameters، وقد يجعل <bdi dir="ltr"><code>&amp;</code></bdi> فاصلًا لمعاملات إضافية و<bdi dir="ltr"><code>#</code></bdi> بداية fragment. هذا اختبار لعقد الترميز، مش لنتائج البحث.</p>
    <div class="my-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الكتابة</strong><p class="mt-1 text-sm leading-7">مرّر النص الخام إلى <bdi dir="ltr"><code>URLSearchParams.set</code></bdi> مرة واحدة. مثال C++ يُمثَّل في الرابط بـ <bdi dir="ltr"><code>C%2B%2B</code></bdi> بدل دمج النص مباشرة.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>القراءة</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr"><code>URLSearchParams.getAll</code></bdi> يرجّع القيم مفكوكة الترميز بالفعل. لا تفك ترميزها مرة ثانية؛ النص الحرفي %2B ممكن يتغيّر إلى +، و100% ممكن يسبب خطأ.</p></div>
    </div>
    <p class="mt-2 leading-7">في الدفعة الثانية قارن رابطًا واردًا بمعامل خام <bdi dir="ltr">%FF</bdi> أو <bdi dir="ltr">%ZZ</bdi> مع رابط يحمل نصًا حرفيًا مرمّزًا بشكل صحيح. القراءة المتسامحة قد تعيد النص نفسه من مصدرين مختلفين؛ هل تقدر تثبت سلامة الترميز من النص المقروء وحده؟</p>
    <p class="mt-2 leading-7">انسخ إلى <bdi dir="ltr"><code>query_encoding_lab.mjs</code></bdi> وشغّل <bdi dir="ltr"><code>node query_encoding_lab.mjs</code></bdi> باستخدام Node.js 22+ دون حزم إضافية. كل العناوين محلية في الذاكرة ولا تُرسل طلبات. اختبر النص العربي والمسافات والرموز الحرفية بمعرفة القيمة الأصلية.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">JavaScript / Node · query_encoding_lab.mjs</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ترميز نص البحث">نسخ الكود</button></div>
      <pre class="code-content"><code>import assert from "node:assert/strict";

const base = "https://course.example.invalid/equipment";

function searchLink(query) {
  const next = new URL(base);
  next.searchParams.set("q", query);
  return next.pathname + next.search;
}

function readSearch(path) {
  const url = new URL(path, base);
  const values = url.searchParams.getAll("q");
  assert.equal(values.length, 1, "single query");
  assert.deepEqual([...url.searchParams.keys()], ["q"]);
  assert.equal(url.hash, "", "no unintended fragment");
  return values[0];
}

const samples = ["C++", "لوحة + C++ &amp; #1", "%2B", "100%", "اسم=قيمة"];
for (const query of samples) {
  const path = searchLink(query);
  assert.equal(readSearch(path), query, "round trip: " + query);
  console.log(JSON.stringify(query), "-&gt;", path);
}

const direct = new URL(base + "?q=C++");
assert.equal(direct.searchParams.get("q"), "C  ");
console.log("raw plus:", JSON.stringify(direct.searchParams.get("q")));

const broken = new URL(base + "?q=لوحة &amp; #1");
assert.notEqual(broken.searchParams.get("q"), "لوحة &amp; #1");
assert.notEqual(broken.hash, "");
console.log("raw separators: changed query and fragment");

const literal = readSearch(searchLink("%2B"));
assert.equal(literal, "%2B");
assert.equal(decodeURIComponent(literal), "+");
assert.throws(() =&gt; decodeURIComponent(readSearch(searchLink("100%"))), URIError);
console.log("double decoding: changes literal or throws");

// Distinct raw components can collapse to the same decoded text.
// This strict check applies to ONE isolated raw q value, not a URL.
function strictRawValue(raw) {
  try {
    return ["OK", decodeURIComponent(raw.replace(/\\+/g, " "))];
  } catch (error) {
    if (!(error instanceof URIError)) throw error;
    return ["INVALID_ENCODING", null];
  }
}
const rawCases = [
  ["%FF", "�", ["INVALID_ENCODING", null]],
  ["%EF%BF%BD", "�", ["OK", "�"]],
  ["%ZZ", "%ZZ", ["INVALID_ENCODING", null]],
  ["%25ZZ", "%ZZ", ["OK", "%ZZ"]],
  ["C%2B%2B+kit", "C++ kit", ["OK", "C++ kit"]],
];
for (const [raw, expectedText, expectedStrict] of rawCases) {
  const permissive = readSearch("/equipment?q=" + raw);
  const strict = strictRawValue(raw);
  assert.equal(permissive, expectedText, "parsed: " + raw);
  assert.deepEqual(strict, expectedStrict, "raw encoding: " + raw);
  console.log(raw, "parsed:", JSON.stringify(permissive),
    "strict:", JSON.stringify(strict));
}
console.log("Local URL values only; no Next router or API");</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف نتائج الترميز والقراءة</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>النص <bdi dir="ltr">C++</bdi> يعاد نفسه من الرابط <bdi dir="ltr">/equipment?q=C%2B%2B</bdi>. النص الخام في الرابط q=C++ يُقرأ C وبعدها مسافتان، مش علامتا الجمع.</li>
        <li>النص العربي المختلط <bdi dir="auto">لوحة + C++ &amp; #1</bdi>، والنص الحرفي %2B، و100%، واسم=قيمة ترجع كلها كما دخلت. لا يوجد fragment أو معامل زائد في الروابط الصحيحة. فك الترميز مرة ثانية يغيّر النص الحرفي أو يرمي خطأً في المثال.</li>
        <li><bdi dir="ltr">%FF</bdi> و<bdi dir="ltr">%EF%BF%BD</bdi> يرجعان حرف الاستبدال U+FFFD نفسه؛ الأول بايت غير صالح في UTF-8 والثاني ترميز صحيح للحرف نفسه. كذلك <bdi dir="ltr">%ZZ</bdi> و<bdi dir="ltr">%25ZZ</bdi> يرجعان النص %ZZ. لو احتجنا عقدًا صارمًا، نميّز المصدر الخام قبل القراءة المتسامحة: الفحص الصارم في العينة يرفض الأول من كل زوج ويقبل الثاني. وعند <bdi dir="ltr">C%2B%2B+kit</bdi> القراءتان تعيدان C++ kit.</li>
        <li>الدالة strictRawValue تستقبل قيمة خام واحدة معزولة في هذه التجربة فقط؛ لا تمرّر إليها الرابط أو query كاملًا أو قيمة getAll التي فُكّت سابقًا. إذا لم يحفظ إطارك المصدر الخام فلا تستنتج من U+FFFD أو %ZZ أن الترميز الأصلي غير صالح. توثيق عقد قبول/رفض الترميز لا يعني أننا نفّذنا تحقق طلبات Next.js.</li>
        <li>جرّب في نسخة تدريبية استبدال بناء المعامل بدمج النص الخام في الرابط، ثم جرّب فك ترميز values[0] مرة أخرى. التأكيدات يجب أن تكشف الفرق، مش تعتبر تغيّر النص بحثًا بلا نتائج. أعد الكود الأصلي.</li>
      </ul>
      <p class="mt-2 leading-7">لا نقرّر هنا معالجة المدخلات غير الصالحة أو سياسة الفراغ والتكرار لمشروعك كله؛ اختَر العقد المعتمد وافحصه مع فلاتر الرابط. الترميز قابل للعكس وليس تشفيرًا لإخفاء المعلومة، فلا تضع أسرارًا أو ملاحظات خاصة في URL. عناوين التدريب ليست روابط خدمات فعلية.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/NEXTJS_ROUTING_SPEC.md</code></bdi> سجّل النص الأصلي والرابط الناتج وما قرأته بعد فتح الرابط والتحديث، وافصل خطأ الترميز عن قرار البحث. لم نختبر Next.js router أو API أو صلاحيات أو فهرس بحث؛ في مشروعك افحص الرابط ونتيجة البحث نفسها. اكتب «لم يُنفّذ» إن لم تجرّب.</p>
    <a href="#next-query-filter-proof" class="inline-flex min-h-[44px] items-center rounded-md px-2 font-bold underline">ارجع لعقد معاملات الفلتر المسموحة</a>
    <!-- reader-example-return:next-query-encoding-proof -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="next-filter-history-proof">
    <h4 id="next-filter-history-proof" class="text-lg font-black">مختبر تاريخ المتصفح: هل رجع الفلتر والصفحة معًا؟</h4>
    <p class="mt-2 leading-7">بعد <a href="#next-query-filter-proof">فحص عقد الرابط في Node.js</a>، انسخ الملف التالي باسم <bdi dir="ltr"><code>filter_history_lab.html</code></bdi> وافتحه محليًا في متصفح مع JavaScript. هذه نسخة مصغرة بروابط HTML عادية وتحديث مستند كامل، وليست تنقل <bdi dir="ltr">Next Link</bdi>. عنوان الملف نفسه هو مصدر الحالة؛ لا تخزين محلي أو طلب API. أربعة سجلات اصطناعية وسجل واحد بكل صفحة.</p>
    <ol class="my-3 list-decimal space-y-2 ps-5 text-sm leading-7">
      <li>اختر «ابدأ من صفحة 3» وسجّل الرابط والسجل الظاهر.</li>
      <li>اختر «صيانة»، ثم حدّث الصفحة. افحص أين ذهب page وهل بقي sort.</li>
      <li>استخدم زر الرجوع الأصلي في المتصفح، ثم التقدم. لا تستخدم رابطًا يعيد إنشاء الفلتر بدل زر الرجوع.</li>
      <li>جرّب رابط الملف نفسه بإضافة <bdi dir="ltr" class="[overflow-wrap:anywhere]"><code>?status=available&amp;status=maintenance</code></bdi>، ثم امسح الفلتر. في تجربة منفصلة جرّب <bdi dir="ltr" class="[overflow-wrap:anywhere]"><code>?status=maintenance&amp;page=3</code></bdi> وقارن الرسالتين.</li>
    </ol>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">HTML + JS · filter_history_lab.html</span><button class="copy-btn" type="button" aria-label="نسخ مختبر تاريخ الفلتر">نسخ الكود</button></div>
      <pre class="code-content"><code>&lt;!doctype html&gt;
&lt;html lang="ar" dir="rtl"&gt;
&lt;meta charset="utf-8"&gt;
&lt;meta name="viewport" content="width=device-width, initial-scale=1"&gt;
&lt;title&gt;فلتر الكتالوج التدريبي&lt;/title&gt;
&lt;style&gt;
  body { font: 1rem/1.6 system-ui; margin: 1rem; }
  nav { display: flex; flex-wrap: wrap; gap: .5rem; }
  a { display: inline-flex; align-items: center; min-height: 44px;
      padding-inline: .5rem; overflow-wrap: anywhere; }
  a:focus-visible { outline: 2px solid; }
  [hidden] { display: none; }
&lt;/style&gt;
&lt;h1&gt;كتالوج تدريبي&lt;/h1&gt;
&lt;p&gt;أربعة سجلات ثابتة بلا خادم؛ سجل واحد في كل صفحة.&lt;/p&gt;
&lt;noscript&gt;فعّل JavaScript في الملف المحلي لعرض النتيجة.&lt;/noscript&gt;
&lt;nav id="filters" aria-label="فلاتر العينة" hidden&gt;
  &lt;a id="start"&gt;ابدأ من صفحة 3&lt;/a&gt;
  &lt;a id="available"&gt;متاح&lt;/a&gt;
  &lt;a id="maintenance"&gt;صيانة&lt;/a&gt;
  &lt;a id="all"&gt;امسح الفلتر&lt;/a&gt;
&lt;/nav&gt;
&lt;p id="result" hidden&gt;&lt;/p&gt;
&lt;ul id="rows" aria-label="السجل الظاهر"&gt;&lt;/ul&gt;
&lt;script&gt;
  const current = new URL(location.href);
  const params = current.searchParams;
  const allowed = ["available", "maintenance"];
  const values = params.getAll("status");
  const valid = values.length === 0 ||
    (values.length === 1 &amp;&amp; allowed.includes(values[0]));
  const status = values.length === 0 ? "all" : values[0];
  const sorts = params.getAll("sort");
  const sortByName = sorts.length === 1 &amp;&amp; sorts[0] === "name";
  const pages = params.getAll("page");
  const page = pages.length === 0 ? 1 :
    pages.length === 1 &amp;&amp; /^[1-3]$/.test(pages[0]) ? Number(pages[0]) : 0;

  function nextLink(status) {
    const next = new URL(current.href);
    next.search = "";
    next.hash = "";
    if (sortByName) next.searchParams.set("sort", "name");
    if (status !== "all") next.searchParams.set("status", status);
    return next;
  }
  const start = nextLink("available");
  start.searchParams.set("sort", "name");
  start.searchParams.set("page", "3");
  document.getElementById("start").href = start.href;
  for (const key of [...allowed, "all"]) {
    document.getElementById(key).href = nextLink(key).href;
  }
  document.getElementById("filters").hidden = false;

  const result = document.getElementById("result");
  result.hidden = false;
  const rows = document.getElementById("rows");
  const fixture = [
    ["C", "available"], ["A", "available"],
    ["B", "available"], ["D", "maintenance"]
  ];
  if (!valid) {
    result.textContent = "فلتر غير صالح؛ اختر حالة أو امسح الفلتر.";
  } else if (!page) {
    result.textContent = "صفحة غير صالحة؛ اختر فلترًا للبدء من جديد.";
  } else {
    const matched = fixture.filter(row =&gt; status === "all" || row[1] === status);
    if (sortByName) matched.sort((a, b) =&gt; a[0].localeCompare(b[0], "en"));
    const row = matched[page - 1];
    result.textContent = row ? "الصفحة " + page + " · " + status :
      "لا سجل في هذه الصفحة الصالحة من العينة.";
    if (row) {
      const item = document.createElement("li");
      item.textContent = row[0];
      rows.append(item);
    }
  }
&lt;/script&gt;
&lt;/html&gt;</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف النتائج المتوقعة للرجوع والتحديث</summary>
      <ul class="space-y-2 text-sm leading-7">
        <li>البداية: <bdi dir="ltr">C</bdi> في الصفحة 3، متاح، والفرز name. تغيير الفلتر إلى صيانة: <bdi dir="ltr">D</bdi> في الصفحة 1، والفرز نفسه. التحديث لا يغيّر الحالة.</li>
        <li>الرجوع يعيد الرابط السابق والسجل C في الصفحة 3. التقدم يعيد D في الصفحة 1. افحص الاثنين في كل مرة؛ صحة عنوان واحد لا تكفي.</li>
        <li>تكرار status يظهر «فلتر غير صالح» ولا يعرض سجلًا، بينما صيانة في صفحة 3 الصالحة شكليًا تظهر «لا سجل في هذه الصفحة الصالحة من العينة.» مسح الفلتر يصل للصفحة 1 ويعرض سجلًا.</li>
        <li>اختبر أيضًا رابط البداية مع <bdi dir="ltr"><code>&amp;note=TRAINING</code></bdi> في النهاية. لا ينسخه رابط تغيير الفلتر. هذه عينة نص لا بيانات خاصة. إذا نسخت كل المعاملات، فستبقى الصفحة 3 وقد لا يظهر D.</li>
      </ul>
      <p class="mt-2 leading-7">الروابط الأصلية تنشئ زيارات جديدة، لذلك يمكن الرجوع إليها. في تطبيقك الفعلي حدّد متى تريد إضافة زيارة أو استبدالها؛ لا تعمّم التجربة على واجهة تستعمل replace أو حالة React فقط. هنا لم يُشغّل Next.js أو API أو حفظ بيانات.</p>
    </details>
    <p class="mt-3 leading-7"><strong>طبّق على مشروعك:</strong> في <bdi dir="ltr"><code>docs/NEXTJS_ROUTING_SPEC.md</code></bdi> دوّن الرابط الكامل والحالة المرئية قبل/بعد تغيير الفلتر والتحديث والرجوع والتقدم. إذا لم تُجرِ تجربة المتصفح الفعلية فاكتب «لم يُنفّذ». لا تضع بيانات مشروع خاصة في الرابط.</p>
    <!-- reader-example-return:next-filter-history-proof -->
  </section>

  <!-- 3. Explicit Educational Boundary: Frontend-Only (No Real Backend) -->
  <div class="content-block mt-8">
    <div class="callout warning my-6">
      <div class="callout-header">
        <span class="callout-icon">🛑</span>
        <span>حدود التنفيذ الحاسمة: موقع Frontend-Only ولا وجود لـ Backend فعلي هنا!</span>
      </div>
      <p class="leading-7">
        <strong>تنبيه هندسي إلزامي:</strong> الموقع التعليمي لمشروع الطالب في هذه المرحلة (المواضيع 30 إلى 37) هو <strong>تطبيق واجهة مستخدم نقي (Frontend-Only Application)</strong> كامل الأداء والجمالية والتفاعل والتجاوب، ولكنه <strong>لا يتصل بأي خادم Backend حقيقي ولا بقاعدة بيانات PostgreSQL أو Django/FastAPI</strong>.
      </p>
      <p class="leading-7 mt-2">
        كافة مسارات Next.js تقرأ البيانات وتعرضها وتفلترها محلياً من ملف البيانات التمثيلية <code>src/data/mock-data.json</code> أو عبر دوال خدمة محاكية (Mock Services) تعيد وعوداً (Promises) خفيفة. لا تدّعِ في توثيقك أو واجهتك وجود نظام مصادقة خادمي أو عمليات قاعدة بيانات؛ فمرحلة الـ Backend وهندسة الخوادم وقواعد البيانات ستأتي مستقلة في المواضيع (38 إلى 44).
      </p>
    </div>
  </div>

  <!-- 4. Client-Side Navigation with next/link -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">3. التنقل الفوري من جانب العميل باستخدام <code>next/link</code></h3>
    <p class="leading-8 text-[var(--text-muted)]">
      في تطبيقات Next.js، نفضّل مكوّن <code>Link</code> من حزمة <code>next/link</code> للتنقل الداخلي بين صفحات التطبيق. الرابط <code>&lt;a href="..."&gt;</code> العادي لمسار صفحة أخرى يمكن أن يبدأ تحميل مستند جديد. لكنه ما زال مناسبًا للانتقال داخل نفس المستند إلى عنوان <code dir="ltr">#section</code>، أو ملف قابل للتنزيل، أو موقع خارجي.
    </p>
    <ul class="list-disc list-inside space-y-2 text-sm sm:text-base leading-7 text-[var(--text-muted)] pr-4">
      <li><strong>التنقل من جانب العميل (Client Navigation):</strong> عند جاهزية JavaScript، يمكن تبديل الصفحة بداخل التطبيق دون تحميل مستند كامل من جديد؛ السرعة الفعلية تعتمد على حالة المسار والبيانات.</li>
      <li><strong>التحميل المسبق (Prefetching):</strong> في Next.js 15 App Router يعمل التحميل المسبق تلقائيًا في بناء الإنتاج وفق نوع المسار وإعداد الرابط؛ ليس كل رابط يحمّل كل البيانات. يمكن تعطيله بـ <code dir="ltr">prefetch={false}</code>.</li>
      <li><strong>الحالة المشتركة:</strong> عند التنقل بين صفحتين ضمن نفس التخطيط، قد يبقى المكوّن المشترك مركّبًا ويحافظ على حالته. حالة صفحة خرجت من شجرة المكونات ليست ضمانًا للحفظ أو لاستعادة مسودة بعد إعادة تحميل التطبيق.</li>
    </ul>

    <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="next-navigation-state-example">
      <h4 id="next-navigation-state-example" class="text-lg font-black">مثال: أي عداد يبقى بعد التنقل بين الصفحات؟</h4>
      <p class="mt-2 leading-7">في مختبر من صفحتين، وضعنا عداد React داخل التخطيط المشترك وعدادًا آخر داخل كل صفحة. بدأ الاثنان من صفر. زِد كل واحد إلى 1 بالصفحة الأولى، ثم انتقل إلى الثانية باستخدام <code>Link</code>. ماذا تتوقع لكل عداد؟ وماذا لو عدت للأولى برابط HTML عادي؟</p>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-11 cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف المتوقع</summary>
        <ul class="list-disc ps-6 space-y-2 leading-7">
          <li>في هذه الصفحتين المتجاورتين من Next.js 15، نتوقع أن يبقى عداد التخطيط 1، ويبدأ عداد الصفحة الثانية من صفر.</li>
          <li>عند الرجوع برابط HTML عادي دون اعتراض التنقل، نتوقع تحميل مستند جديد وبدء العدادين من صفر. لا يخزّن هذا المثال الأرقام في المتصفح أو الخادم.</li>
        </ul>
      </details>
      <p class="mt-2 text-sm leading-7">ما في قياس سرعة في المختبر؛ الهدف إثبات الفرق بين إعادة استخدام التخطيط وحفظ بيانات فعلية. إذا مشروعك يحتاج حفظ مسودة بعد الخروج أو إعادة الفتح، حدد سياسة حفظ آمنة ومستقلة ثم اختبرها. لا تعمم نتيجة العداد على مسارات مختلفة أو زر الرجوع.</p>
      <a href="/learn/nextjs-navigation-practice/one" class="mt-2 inline-flex min-h-11 items-center rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">افتح مختبر التنقل الفعلي (يحتاج اتصالًا)</a>
      <p class="mt-2 text-sm leading-7">مراجع الإصدار 15: <a href="https://nextjs.org/docs/15/app/api-reference/components/link" class="underline">Link وإعداد التحميل المسبق</a>، <a href="https://nextjs.org/docs/15/app/guides/prefetching" class="underline">إعادة استخدام التخطيط عند التنقل</a>.</p>
      <h5 class="mt-4 font-bold">أعد التجربة في مشروع Next.js مستقل</h5>
      <p class="mt-2 leading-7">تحتاج مجلد تدريب جديد فيه Next.js 15 App Router وReact 19 واعتماديات مثبتة وRoot Layout موجود وأمر <code dir="ltr">npm run dev</code>. افحص <code dir="ltr">npm ls next react react-dom --depth=0</code> في مجلد التدريب فقط. لا تحذف ملفات مشروعك أو تستبدل تخطيطه. أنشئ مجلد <bdi dir="ltr"><code>app/layout-lab</code></bdi> جديدًا داخل مشروع التدريب، وانسخ الملفات الأربعة كما هي؛ لو المشروع يستخدم <code dir="ltr">src/app</code> استخدم هذا الجذر بدل <code dir="ltr">app</code>. أسماء المسارات في الروابط تبقى نفسها.</p>
      <nav aria-label="خريطة ملفات مختبر التنقل" class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <h5 class="font-bold">خريطة الملفات الأربعة</h5>
        <p class="mt-1 text-sm leading-6">ابدأ بالمكوّن، ثم التخطيط، ثم الصفحتين. كل رابط ينقلك لمقطع الكود الخاص بالملف داخل الشرح؛ لا ينشئ أو ينزّل ملفًا. أسماء المسارات التالية داخل حزمة المصادر وفي مجلد التدريب. روابط الخريطة نفسها للشرح فقط؛ فكّ حزمة المصادر وانقل الملفات حسب التعليمات، لا تشغّل ZIP مباشرة.</p>
        <ul class="mt-2 grid gap-2 sm:grid-cols-2 list-none p-0">
          <li class="rounded-lg border border-[var(--border-color)] p-2 min-w-0"><a id="next-layout-file-link-counter" href="#next-layout-file-counter" style="display:flex;align-items:center;min-height:44px;scroll-margin-top:7rem;overflow-wrap:anywhere;" class="rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2"><bdi dir="ltr" style="overflow-wrap:anywhere;">app/layout-lab/Counter.jsx</bdi></a><p class="mt-1 text-xs leading-6">مكوّن عميل واحد للعداد. يملك الحالة المحلية التي سنقارنها.</p></li>
          <li class="rounded-lg border border-[var(--border-color)] p-2 min-w-0"><a id="next-layout-file-link-layout" href="#next-layout-file-layout" style="display:flex;align-items:center;min-height:44px;scroll-margin-top:7rem;overflow-wrap:anywhere;" class="rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2"><bdi dir="ltr" style="overflow-wrap:anywhere;">app/layout-lab/layout.jsx</bdi></a><p class="mt-1 text-xs leading-6">تخطيط مشترك داخل المجلد؛ عداده يبقى مع التنقل عبر Link بين المسارين. ليس Root Layout.</p></li>
          <li class="rounded-lg border border-[var(--border-color)] p-2 min-w-0"><a id="next-layout-file-link-one" href="#next-layout-file-one" style="display:flex;align-items:center;min-height:44px;scroll-margin-top:7rem;overflow-wrap:anywhere;" class="rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2"><bdi dir="ltr" style="overflow-wrap:anywhere;">app/layout-lab/one/page.jsx</bdi></a><p class="mt-1 text-xs leading-6">المسار الأول /layout-lab/one: عداد الصفحة ورابط Link إلى الثانية.</p></li>
          <li class="rounded-lg border border-[var(--border-color)] p-2 min-w-0"><a id="next-layout-file-link-two" href="#next-layout-file-two" style="display:flex;align-items:center;min-height:44px;scroll-margin-top:7rem;overflow-wrap:anywhere;" class="rounded-md px-2 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2"><bdi dir="ltr" style="overflow-wrap:anywhere;">app/layout-lab/two/page.jsx</bdi></a><p class="mt-1 text-xs leading-6">المسار الثاني /layout-lab/two: عداد الصفحة ورابط HTML عادي للعودة إلى الأولى.</p></li>
        </ul>
      </nav>
      <h5 id="next-layout-file-counter" tabindex="-1" style="scroll-margin-top:7rem;overflow-wrap:anywhere;" class="mt-4 font-bold rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2">الملف التدريبي: <bdi dir="ltr">app/layout-lab/Counter.jsx</bdi></h5>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">app/layout-lab/Counter.jsx</span><button class="copy-btn" type="button" aria-label="نسخ مكوّن العداد">نسخ</button></div>
        <pre class="code-content"><code>'use client';
import { useEffect, useState } from 'react';

export default function Counter({ label }) {
  const [ready, setReady] = useState(false);
  const [count, setCount] = useState(0);
  useEffect(() =&gt; setReady(true), []);
  return &lt;section aria-label={label}&gt;
    &lt;h2&gt;{label}&lt;/h2&gt;
    &lt;p role="status" aria-label={'عداد ' + label}&gt;{count}&lt;/p&gt;
    &lt;button type="button" style={{ minHeight: 44 }} disabled={!ready}
      onClick={() =&gt; setCount(value =&gt; value + 1)}&gt;
      زِد عداد {label}
    &lt;/button&gt;
    {!ready &amp;&amp; &lt;p&gt;التفاعل يحتاج JavaScript.&lt;/p&gt;}
  &lt;/section&gt;;
}</code></pre>
      </div>
      <a href="#next-layout-file-link-counter" aria-label="ارجع لنفس الملف في الخريطة: app/layout-lab/Counter.jsx" style="display:inline-flex;align-items:center;min-height:44px;" class="rounded-md px-2 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لنفس الملف في الخريطة</a>
      <h5 id="next-layout-file-layout" tabindex="-1" style="scroll-margin-top:7rem;overflow-wrap:anywhere;" class="mt-4 font-bold rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2">الملف التدريبي: <bdi dir="ltr">app/layout-lab/layout.jsx</bdi></h5>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">app/layout-lab/layout.jsx</span><button class="copy-btn" type="button" aria-label="نسخ التخطيط المشترك">نسخ</button></div>
        <pre class="code-content"><code>import Counter from './Counter';

export default function Layout({ children }) {
  return &lt;main dir="rtl"&gt;
    &lt;h1&gt;حالة التخطيط المشترك&lt;/h1&gt;
    &lt;Counter label="التخطيط" /&gt;
    {children}
  &lt;/main&gt;;
}</code></pre>
      </div>
      <a href="#next-layout-file-link-layout" aria-label="ارجع لنفس الملف في الخريطة: app/layout-lab/layout.jsx" style="display:inline-flex;align-items:center;min-height:44px;" class="rounded-md px-2 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لنفس الملف في الخريطة</a>
      <h5 id="next-layout-file-one" tabindex="-1" style="scroll-margin-top:7rem;overflow-wrap:anywhere;" class="mt-4 font-bold rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2">الملف التدريبي: <bdi dir="ltr">app/layout-lab/one/page.jsx</bdi></h5>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">app/layout-lab/one/page.jsx</span><button class="copy-btn" type="button" aria-label="نسخ صفحة التنقل الأولى">نسخ</button></div>
        <pre class="code-content"><code>import Link from 'next/link';
import Counter from '../Counter';

export default function One() {
  return &lt;section&gt;
    &lt;h2&gt;الصفحة الأولى&lt;/h2&gt;
    &lt;Counter label="الصفحة" /&gt;
    &lt;Link href="/layout-lab/two" prefetch={false}
      style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}&gt;
      افتح الصفحة الثانية باستخدام Link
    &lt;/Link&gt;
  &lt;/section&gt;;
}</code></pre>
      </div>
      <a href="#next-layout-file-link-one" aria-label="ارجع لنفس الملف في الخريطة: app/layout-lab/one/page.jsx" style="display:inline-flex;align-items:center;min-height:44px;" class="rounded-md px-2 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لنفس الملف في الخريطة</a>
      <h5 id="next-layout-file-two" tabindex="-1" style="scroll-margin-top:7rem;overflow-wrap:anywhere;" class="mt-4 font-bold rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2">الملف التدريبي: <bdi dir="ltr">app/layout-lab/two/page.jsx</bdi></h5>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">app/layout-lab/two/page.jsx</span><button class="copy-btn" type="button" aria-label="نسخ صفحة التنقل الثانية">نسخ</button></div>
        <pre class="code-content"><code>import Counter from '../Counter';

export default function Two() {
  return &lt;section&gt;
    &lt;h2&gt;الصفحة الثانية&lt;/h2&gt;
    &lt;Counter label="الصفحة" /&gt;
    &lt;a href="/layout-lab/one"
      style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}&gt;
      افتح الصفحة الأولى برابط HTML عادي
    &lt;/a&gt;
  &lt;/section&gt;;
}</code></pre>
      </div>
      <a href="#next-layout-file-link-two" aria-label="ارجع لنفس الملف في الخريطة: app/layout-lab/two/page.jsx" style="display:inline-flex;align-items:center;min-height:44px;" class="rounded-md px-2 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لنفس الملف في الخريطة</a>
      <ol class="list-decimal ps-6 space-y-1 leading-7">
        <li>شغّل <code dir="ltr">npm run dev</code> وافتح عنوان الخادم المحلي من الطرفية مع المسار <bdi dir="ltr"><code>/layout-lab/one</code></bdi>. انتظر تفعيل الزرين؛ لا تسجّل تجربة تفاعلية إذا JavaScript معطلة.</li>
        <li>في الأولى، زِد عدادي التخطيط والصفحة إلى 1. افتح الثانية باستخدام Link. سجّل العددين المرصودين (المتوقع 1 للتخطيط و0 للصفحة).</li>
        <li>زِد عداد الصفحة الثانية إلى 1، ثم ارجع للأولى من رابط HTML العادي. سجّل العددين (المتوقع 0 و0) وافحص في أدوات المطور هل حدث طلب مستند جديد.</li>
      </ol>
      <p class="mt-2 text-sm leading-7">عدّاد الصفحة مكوّن يُركّب ضمن كل مسار، والعدّاد الآخر داخل التخطيط المشترك بينهما. تعطيل prefetch في المثال يحدد التجربة؛ لا نقيس السرعة. الملفان page.jsx يعرضان مسارين فعليين في مشروع محلي، وليس تشغيل JSX من ZIP مباشرة. إن لم تتهيأ البيئة أو قرأت الكود فقط سجّل «لم يُنفّذ». اكتب أثر التنقل الفعلي في <bdi dir="ltr"><code>docs/NEXTJS_ROUTING_SPEC.md</code></bdi> بعد فحص مسار مشروعك بإصدار معلوم. لا توجد كتابة إلى قاعدة بيانات أو تخزين محلي؛ بقاء حالة React لا يعني حفظها بعد الخروج أو إعادة التحميل.</p>
      <!-- reader-example-return:next-navigation-state-example -->
    </section>

    <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="next-template-boundary-proof">
      <h4 id="next-template-boundary-proof" class="text-lg font-black">مختبر إضافي: Layout يبقى، متى يعاد تركيب Template؟</h4>
      <p class="mt-2 leading-7">في المختبر السابق وضعنا العداد المشترك في layout. أحيانًا نحتاج غلافًا يعاد تركيبه عند تغيّر المسار الفرعي بدلاً من استمرار حالته بين الصفحات. في Next.js 15 App Router يستطيع الملف <bdi dir="ltr"><code>template.jsx</code></bdi> في نفس المجلد أن يضيف هذه الحدود. هذا مثال مستقل عن سياسة الاحتفاظ بمسودات المستخدم: لا تستبدل layout كله أو تضع بيانات تحتاج الحفظ داخل قالب يعاد تركيبه بلا قرار واضح.</p>
      <p class="mt-2 leading-7">بعد تشغيل المختبر السابق، احتفظ بملفاته الأربعة دون تعديل وبنفس مشروع التدريب وإصداره. أوقف خادم التدريب فقط إذا احتجت إعادة تشغيله. أضف ملفًا جديدًا باسم <bdi dir="ltr"><code>app/layout-lab/template.jsx</code></bdi> (أو تحت src/app إن كان ذلك هيكل تدريبك). هذا ملف اختياري للنسخ، ليس جزءًا إضافيًا من ZIP ولا تعديلًا على المشروع الحقيقي.</p>
      <p class="mt-2"><a href="#next-navigation-state-example" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">راجع حزمة الملفات الأربعة الأصلية</a></p>
      <div class="code-container my-3" dir="ltr">
        <div class="code-header"><span class="code-lang">Next.js JSX · template.jsx · app/layout-lab/template.jsx · optional extension</span><button class="copy-btn" type="button" aria-label="نسخ قالب التنقل الاختياري">نسخ الكود</button></div>
        <pre class="code-content"><code>import Link from 'next/link';
import Counter from './Counter';

export default function Template({ children }) {
  return &lt;section aria-label="قالب التنقل التدريبي"&gt;
    &lt;Counter label="القالب" /&gt;
    &lt;Link href="/layout-lab/one?view=compact" prefetch={false}
      style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}&gt;
      غيّر الاستعلام في الصفحة الأولى
    &lt;/Link&gt;
    {children}
  &lt;/section&gt;;
}</code></pre>
      </div>
      <p class="mt-2 leading-7">شغّل التطبيق المحلي وافتح <bdi dir="ltr"><code>/layout-lab/one</code></bdi>. عند جاهزية JavaScript زِد العدادات الثلاثة إلى 1. أولًا افتح رابط تغيير الاستعلام في الصفحة الأولى (نفس المسار، تغير <bdi dir="ltr">?view=compact</bdi> فقط)، ثم افتح الصفحة الثانية باستخدام Link، ثم ارجع عبر رابط HTML عادي. سجّل القيم الفعلية وعدّ طلبات المستند الكامل؛ لا تقارن بانتظار عشوائي أو بعد تحديث الصفحة يدويًا.</p>
      <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن العدادات الثلاثة</summary>
        <ul class="space-y-2 text-sm leading-7">
          <li>التوقع في هذه العينة، بالترتيب: التخطيط / القالب / الصفحة. قبل الانتقال: 1 / 1 / 1.</li>
          <li>تغيير الاستعلام في نفس المسار: نتوقع 1 / 1 / 1؛ لم ننتقل إلى مسار فرعي آخر، ولا نتوقع تحميل مستند كامل.</li>
          <li>من الأولى إلى الثانية باستخدام Link: 1 / 0 / 0. التخطيط المشترك يبقى، لكن القالب والصفحة يُركّبان في هذه العينة من جديد. هذا لا يعني أن كل انتقال أو كل حالة في Next.js تُصفّر تلقائيًا.</li>
          <li>الرجوع برابط HTML عادي: 0 / 0 / 0 بعد تحميل مستند جديد. لا يوجد حفظ أو طلب شبكة خارجي في العدادات.</li>
        </ul>
      </details>
      <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/NEXTJS_ROUTING_SPEC.md</code></bdi> سجّل مسار البداية والنهاية، هل تغيّر segment أو query فقط، نوع التنقل، موضع الحالة والقيم قبل وبعد. اذكر إصدار Next.js وReact ونتيجة التشغيل الفعلية أو «لم يُنفّذ». هذه تجربة تنقل محلية؛ لا تثبت صلاحيات المسار أو بقاء مسودة بعد الإغلاق أو أداءً أو حفظًا على الخادم. إذا تريد العودة إلى المختبر الأصلي، أزل فقط الملف الجديد من نسخة التدريب التي أنشأتها بنفسك.</p>
      <!-- reader-example-return:next-template-boundary-proof -->
    </section>

    <!-- Code Block: Next.js Layout Sample -->
    <div class="code-container my-6" dir="ltr">
      <div class="code-header">
        <span class="code-lang">React (TSX) · src/app/layout.tsx</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText(this.closest('.code-container').querySelector('code').innerText).then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الكود';},2000);})" aria-label="نسخ كود التخطيط الجذري">نسخ الكود</button>
      </div>
      <pre class="code-content"><code>import React from 'react';
import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'BorrowHub · نظام استعارة الأجهزة والمعدات',
  description: 'منصة استعارة الأجهزة الجامعية والمعدات التقنية للطلاب وأعضاء الهيئة التدريسية',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    &lt;html lang="ar" dir="rtl"&gt;
      &lt;body className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 font-sans antialiased"&gt;
        {/* شريط التنقل العلوي المشترك */}
        &lt;header className="sticky top-0 z-40 border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md"&gt;
          &lt;div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"&gt;
            &lt;div className="flex items-center gap-6"&gt;
              &lt;Link href="/" className="flex items-center gap-2.5 font-black text-lg text-emerald-600 dark:text-emerald-400"&gt;
                &lt;span className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold"&gt;B&lt;/span&gt;
                &lt;span&gt;BorrowHub&lt;/span&gt;
              &lt;/Link&gt;
              &lt;nav className="hidden md:flex items-center gap-4 text-sm font-semibold text-slate-600 dark:text-slate-300"&gt;
                &lt;Link href="/equipment" className="hover:text-emerald-600 transition-colors"&gt;كتالوج المعدات&lt;/Link&gt;
                &lt;Link href="${screenRoute['SCR-04']}" className="hover:text-emerald-600 transition-colors"&gt;طلباتي&lt;/Link&gt;
                &lt;Link href="${screenRoute['SCR-05']}" className="hover:text-emerald-600 transition-colors"&gt;مراجعة طلبات الاستعارة&lt;/Link&gt;
              &lt;/nav&gt;
            &lt;/div&gt;
            &lt;div className="text-xs font-mono font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 px-3 py-1.5 rounded-full"&gt;
              Frontend Prototype · Mock Data
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/header&gt;

        {/* محتوى المسار المتغير */}
        &lt;main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"&gt;
          {children}
        &lt;/main&gt;
      &lt;/body&gt;
    &lt;/html&gt;
  );
}</code></pre>
    </div>
  </div>

  <!-- 5. Verification Commands -->
  <div class="content-block mt-8">
    <h3 class="text-xl font-black text-[var(--text-main)] mb-3">4. تشغيل خادم التطوير وفحص مسارات المتصفح</h3>
    <p class="leading-8 text-[var(--text-muted)]">
      يشغل الطالب خادم التطوير المحلي للتحقق من سلامة البناء وسرعة استجابة المسارات دون أي أخطاء ترجمة أو وميض:
    </p>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Bash · Development Server</span>
        <button class="copy-btn" type="button" onclick="navigator.clipboard.writeText('npm run dev').then(()=>{this.classList.add('copied');this.innerText='✓ تم النسخ!';setTimeout(()=>{this.classList.remove('copied');this.innerText='نسخ الأمر';},2000);})" aria-label="نسخ أمر تشغيل الخادم">نسخ الأمر</button>
      </div>
      <pre class="code-content"><code># تشغيل خادم Next.js المحلي
npm run dev

# ثم فتح المتصفح على العنوان المحلي:
# http://localhost:3000</code></pre>
    </div>
  </div>

  <!-- 6. Structural Diagram / SVG Flow -->
  <h4 class="font-bold text-[var(--text-main)] mb-3 mt-6">الشكل (33): معمارية شجرة المسارات والتخطيطات المتداخلة في Next.js App Router</h4>
  <p id="nextjs-app-router-diagram-scroll-help" data-diagram-scroll-help class="text-sm leading-7 text-[var(--text-muted)]">استخدم التمرير الأفقي داخل المخطط بالسحب أو بالأسهم بعد التركيز عليه. الشرح النصي أسفله لا يحتاج تمريرًا أفقيًا.</p>
  <div class="diagram-box my-8" data-authored-diagram-scroll style="--diagram-native-width:820px" dir="ltr" role="region" tabindex="0" aria-label="عرض شجرة مسارات Next.js بالحجم الكامل" aria-describedby="nextjs-app-router-diagram-scroll-help">
    <svg viewBox="0 0 820 250" width="820" height="250" style="background: #0f172a; border-radius: 12px; font-family: Cairo, system-ui, sans-serif;" role="img" aria-label="رسم تخطيطي لمعمارية Next.js App Router">
        <rect data-diagram-ground x="0" y="0" width="820" height="250" rx="12" fill="#0f172a"/>
        <!-- Root Layout Box -->
        <rect x="20" y="20" width="780" height="210" rx="10" fill="#1e293b" stroke="#059669" stroke-width="2"/>
        <text x="410" y="48" text-anchor="middle" fill="#34d399" font-size="15" font-weight="bold">Root Layout (src/app/layout.tsx · dir="rtl" · Navbar + Footer)</text>

        <!-- Route 1: Home Page -->
        <rect x="45" y="70" width="165" height="140" rx="8" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
        <text x="127" y="100" fill="#f8fafc" font-size="13" font-weight="bold" text-anchor="middle">الرئيسية</text>
        <text x="127" y="125" fill="#38bdf8" font-size="11" font-family="monospace" text-anchor="middle">src/app/page.tsx</text>
        <text x="127" y="155" fill="#94a3b8" font-size="11" text-anchor="middle">استعراض المنصة</text>
        <text x="127" y="180" fill="#94a3b8" font-size="11" text-anchor="middle">وأزرار البدء السريع</text>

        <!-- Route 2: Equipment Catalog & Details -->
        <rect x="230" y="70" width="310" height="140" rx="8" fill="#0f172a" stroke="#059669" stroke-width="1.5"/>
        <text x="385" y="98" fill="#f8fafc" font-size="13" font-weight="bold" text-anchor="middle">المعدات والتفاصيل</text>
        <rect x="245" y="112" width="130" height="85" rx="6" fill="#1e293b"/>
        <text x="310" y="135" fill="#34d399" font-size="11" font-family="monospace" text-anchor="middle">equipment/page.tsx</text>
        <text x="310" y="155" fill="#94a3b8" font-size="10" text-anchor="middle">الكتالوج والبحث</text>
        <text x="310" y="175" fill="#94a3b8" font-size="10" text-anchor="middle">+ loading.tsx</text>

        <rect x="390" y="112" width="135" height="85" rx="6" fill="#1e293b"/>
        <text x="457" y="135" fill="#fbbf24" font-size="11" font-family="monospace" text-anchor="middle">[id]/page.tsx</text>
        <text x="457" y="155" fill="#94a3b8" font-size="10" text-anchor="middle">المسار الديناميكي</text>
        <text x="457" y="175" fill="#94a3b8" font-size="10" text-anchor="middle">لتفاصيل المعدة</text>

        <!-- Route 3: Dashboard Group -->
        <rect x="560" y="70" width="220" height="140" rx="8" fill="#0f172a" stroke="#334155" stroke-width="1.5"/>
        <text x="670" y="98" fill="#f8fafc" font-size="13" font-weight="bold" text-anchor="middle">لوحة التحكم (dashboard)</text>
        <rect x="575" y="112" width="190" height="40" rx="4" fill="#1e293b"/>
        <text x="670" y="136" fill="#cbd5e1" font-size="11" font-family="monospace" text-anchor="middle">requests/page.tsx</text>
        <rect x="575" y="157" width="190" height="40" rx="4" fill="#1e293b"/>
        <text x="670" y="181" fill="#cbd5e1" font-size="11" font-family="monospace" text-anchor="middle">admin/page.tsx</text>
      </svg>
  </div>
  <section aria-label="شرح شجرة مسارات Next.js" class="mt-3 rounded-lg border border-[var(--border-color)] p-3"><h4 class="font-bold">المخطط بالنص</h4><ol class="list-decimal ps-5 space-y-2 text-sm leading-7"><li>يضم Root Layout الهيكل المشترك، وتعرض page.tsx محتوى المسار. المسار الديناميكي [id] يمثل تفاصيل مورد محدد؛ تحقّق من الحالة عند المعرف غير الصحيح.</li><li>تحدد ملفات loading وerror ونحوها تجربة حالات المسار وفق التصميم. وجود المسار لا يثبت الصلاحية؛ يجب التحقق من الدور والمورد من الجهة المناسبة.</li><li>قد تبقى حالة Layout أثناء التنقل في هذه البنية، لكنها ليست تخزينًا دائمًا بعد إعادة تحميل المستند. شجرة الملفات وحدها لا تثبت سلوك التنقل أو Backend أو نشرًا.</li></ol></section>
</section>
`;

/* =========================================================================
 * ASSEMBLED ENTRIES: TOPICS 30, 31, 32, 33
 * ========================================================================= */
export const t11Entries: TopicItem[] = [
  {
    id: 'typescript-types',
    number: '30',
    slug: 'typescript-types',
    title: 'TypeScript: الأنواع وعقود البيانات لمشروع الطالب',
    subtitle: 'صياغة نماذج البيانات المشتقة من ERD، وحالات العمل (Union Types)، وسلامة الخصائص (Props) دون إسهاب نظري',
    category: 'frontend',
    categoryName: 'تنفيذ الفرونت إند',
    stageTag: 'المرحلة التطبيقية · الأساسيات البرمجية',
    summary: 'صياغة عقود بيانات TypeScript الصارمة لمشروع الطالب انطلاقاً من المخطط المفاهيمي ووثيقة ERD. التركيز العملي على ما يحتاجه مشروع الفرونت: واجهات الكيانات الأساسية (User, Equipment, LoanRequest)، أنواع حالات العمل المحددة (Union Types)، قوالب الاستجابات، وضبط الخصائص (Props) لمنع الأخطاء التخمينية وحظر نوع any.',
    tags: ['TypeScript', 'Data Contracts', 'Interfaces', 'Union Types', 'Props Types', 'Strict Mode', 'Mock Data'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 6,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic30TypeScriptHtml),
    htmlContent: topic30TypeScriptHtml,

    goal: 'صياغة العقود البرمجية والأنواع (TypeScript Types & Interfaces) لمشروع الطالب انطلاقاً من المخطط المفاهيمي ووثيقة ERD وبيانات Mock Data، وضمان سلامة الأنواع (Strict Type Safety) لخصائص المكونات والحالات دون إطالة أكاديمية غير لازمة.',
    prerequisites: [
      'مخطط الكيانات والعلاقات docs/ERD.md (الموضوع 14)',
      'النموذج المفاهيمي docs/diagrams/domain-model.md (الموضوع 09)',
      'ملف مرجع التصميم المعتمد DESIGN.md (الموضوع 29)',
      'تهيئة بيئة المشروع وكود الفرونت إند (الموضوع 24)'
    ],
    steps: [
      '1. راجع الكيانات والحقول المعتمدة في docs/ERD.md وdocs/SCREEN_INVENTORY.md لتحديد الحقول الإلزامية والاختيارية.',
      '2. أنشئ ملف العقود الرئيسي src/types/project.ts ليكون المصدر الوحيد المعتمد لكافة أنواع الفرونت إند.',
      '3. عرّف واجهات الكيانات الأساسية (User, Equipment, Category, LoanRequest) باستخدام صيغ دقيقة دون استخدام any نهائياً.',
      '4. احصر حالات النظام وقواعد العمل باستخدام أنواع الاتحاد المحددة (Literal Union Types مثل LoanStatus).',
      '5. اربط كائنات البيانات التمثيلية في src/data/mock-data.json بهذه الواجهات لضمان مطابقة البيانات لشكل العقد البرمجي.',
      '6. افحص سلامة الأنواع عبر تشغيل npm run lint أو npx tsc --noEmit في الطرفية، ووثق إرشادات الأنواع في docs/TYPESCRIPT_GUIDELINES.md.'
    ],
    promptRefs: [
      'prompt-24-frontend-only-next-js-plan',
      'prompt-27-spec-kit-constitution'
    ],
    outputs: [
      'src/types/project.ts',
      'docs/TYPESCRIPT_GUIDELINES.md'
    ],
    checklist: [
      'فهم المستوى العملي المطلوب من TypeScript دون الانجرار لدورات أكاديمية مطولة غير لازمة للمشروع.',
      'إنشاء ملف src/types/project.ts وتعريف كيانات المشروع (User, Equipment, LoanRequest).',
      'حصر حالات العمل وقواعد النطاق باستخدام Union Types صريحة لمنع التخمين.',
      'تطبيق الصرامة البرمجية (Strict Mode) والتأكد من خلو ملفات المشروع من نوع any.',
      'مطابقة بيانات Mock Data التمثيلية بالكامل مع العقود المكتوبة.',
      'نجاح فحص الترجمة واصطياد الأخطاء عبر npx tsc --noEmit بنتيجة نظيفة دون تحذيرات.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 30,
  },
  {
    id: 'react-components-state',
    number: '31',
    slug: 'react-components-state',
    title: 'React: المكونات والحالة وتدفق البيانات في الواجهة',
    subtitle: 'بناء المكونات القابلة لإعادة الاستخدام، وإدارة الحالة المحلية، وتطبيق React 19 لمشروع الطالب',
    category: 'frontend',
    categoryName: 'تنفيذ الفرونت إند',
    stageTag: 'المرحلة التطبيقية · الأساسيات البرمجية',
    summary: 'النموذج الذهني لـ React 19 وبناء الواجهات كتبع للحالة UI = f(state). تقسيم الشاشات إلى مكونات ذرية مشتركة (StatusBadge) ومكونات مركبة (EquipmentCard). تنظيم تدفق البيانات أحادي الاتجاه (Props نزولاً والأحداث صعوداً)، وتحديد متى نرفع الحالة (Lifting State Up)، مع إدراك حدود مكونات الخادم والعميل (use client) وتصميم حالات العرض الأربع.',
    tags: ['React 19', 'Components', 'State Management', 'useState', 'Props', 'One-Way Data Flow', 'use client'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 7,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic31ReactHtml),
    htmlContent: topic31ReactHtml,

    goal: 'بناء هيكل المكونات القابلة لإعادة الاستخدام وإدارة الحالة وتدفق البيانات أحادي الاتجاه (One-Way Data Flow) بالاعتماد على React 19 والأنواع المحددة، مع فحص تجريب المكونات بالحالات المختلفة (فارغة، تحميل، خطأ، نجاح).',
    prerequisites: [
      'عقود بيانات TypeScript المعتمدة src/types/project.ts (الموضوع 30)',
      'جرد الشاشات المعتمد docs/SCREEN_INVENTORY.md (الموضوع 20)',
      'النموذج التفاعلي المعتمد في Stitch (الموضوع 23)',
      'توضيح عدم وجود خادم حقيقي (Frontend-Only مع بيانات Mock Data)'
    ],
    steps: [
      '1. فكك شاشات جرد MVP إلى مستويات هرمية: مكونات ذرية مشتركة (Atoms)، ومكونات مركبة (Molecules)، ومكونات شاشات كاملة.',
      '2. ابنِ المكونات المشتركة النقية مثل StatusBadge اعتماداً على أنواع المشروع المعرفة مسبقاً دون ربطها بحالة معقدة.',
      '3. أنشئ المكونات التفاعلية وأضف توجيه \'use client\' في أعلى الملف للمكونات التي تعتمد على useState أو أحداث النقر.',
      '4. طبّق مبدأ رفع الحالة (Lifting State Up): احتفظ بالحالة المشتركة في المكون الأب ومرر البيانات والدوال للأبناء عبر Props.',
      '5. صمم حالات الواجهة الأربع الإلزامية لكل ميزة: التحميل (Loading)، والنجاح (Success)، والفارغة (Empty)، والخطأ (Error).',
      '6. اختبر المكونات في عزلة تامة بتمرير خصائص تمثيلية (Mock Props) ووثق معمارية المكونات في docs/REACT_ARCHITECTURE.md.'
    ],
    promptRefs: [
      'prompt-24-frontend-only-next-js-plan',
      'prompt-25-ui-ux-pro-max-review-before-coding'
    ],
    outputs: [
      'src/components/common/StatusBadge.tsx',
      'docs/REACT_ARCHITECTURE.md'
    ],
    checklist: [
      'استيعاب النموذج الذهني لـ React: الواجهة كتبع للحالة UI = f(state).',
      'تقسيم عناصر الواجهة إلى مكونات هرمية قابلة لإعادة الاستخدام دون تكرار الكود.',
      'تطبيق تدفق البيانات أحادي الاتجاه (Props نزولاً وCallbacks صعوداً).',
      'الفهم الدقيق لدور توجيه \'use client\' في React 19 وحصره على المكونات التفاعلية.',
      'تغطية حالات العرض الأربع (التحميل، النجاح، الحالة الفارغة، والخطأ) في كل شاشة.',
      'تجريب مكونات العرض في عزلة ببيانات تمثيلية وتوثيق المعمارية في docs/REACT_ARCHITECTURE.md.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 31,
  },
  {
    id: 'tailwind-css-responsive',
    number: '32',
    slug: 'tailwind-css-responsive',
    title: 'Tailwind CSS: التنسيق والتجاوب ونظام التصميم المعتمد',
    subtitle: 'تطبيق الرموز المعتمدة من DESIGN.md، وتنسيق RTL بالخصائص المنطقية، والتجاوب عبر شاشات المسار الخمس',
    category: 'frontend',
    categoryName: 'تنفيذ الفرونت إند',
    stageTag: 'المرحلة التطبيقية · الأساسيات البرمجية',
    summary: 'تطبيق التنسيق النفعي (Utility-First) المنضبط بركائز نظام التصميم المعتمد في DESIGN.md. التخلص من القيم العشوائية وربط الألوان والتباعدات والزوايا برموز التصميم، مع تطبيق دعم اللغة العربية بالخصائص المنطقية (ms, me, ps, pe, text-start) والتجاوب الدقيق عبر نقاط الكسر الخمس للمسار (390 و768 و1024 و1366 و1440 بكسل) دون تدفق أفقي.',
    tags: ['Tailwind CSS', 'DESIGN.md', 'Responsive Design', 'RTL', 'Logical Properties', 'Breakpoints', 'Accessibility'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 5,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic32TailwindHtml),
    htmlContent: topic32TailwindHtml,

    goal: 'تطبيق التنسيق النفعي (Utility-First) والتصميم المتجاوب ودعم اللغة العربية (RTL) بالاستناد المباشر إلى الرموز البصرية وقيم التصميم المعتمدة في DESIGN.md دون ابتكار قيم عشوائية خارج نظام التصميم.',
    prerequisites: [
      'ملف مرجع نظام التصميم المعتمد DESIGN.md (الموضوع 29)',
      'هيكل مكونات React القابلة للتنسيق (الموضوع 31)',
      'لا يشترط مشروع مهيأ: جهز الخريطة الآن وطبق التنسيق بعد تهيئة Next.js في الموضوع 33',
      'فهم نقاط كسر التجاوب المعتمدة في المواصفة الرسمية'
    ],
    steps: [
      '1. راجع رموز DESIGN.md ووثق ربطها؛ في Tailwind v4 جهز @theme في src/app/globals.css لتطبيقه بعد الموضوع 33، واحتفظ بإعداد v3 إن كان مشروعك قائمًا عليه.',
      '2. استخدم الخصائص المنطقية (Logical Properties مثل ms-, me-, ps-, pe-, text-start) بدلاً من الفئات الصلبة القديمة.',
      '3. نسق مكونات المشروع (مثل EquipmentCard) لتتجاوب بسلاسة عبر نقاط الكسر الخمس: 390 و768 و1024 و1366 و1440 بكسل.',
      '4. تأكد من تباين الألوان وإمكانية الوصول (Accessibility & WCAG AA) وتجهيز فئات الوضع الليلي (dark:).',
      '5. افحص العروض الخمسة واتجاهي RTL/LTR، وحدد العنصر الذي يسبب التدفق الأفقي وأصلح عرضه أو التفاف محتواه قبل إعادة الفحص. لا تخف التدفق على مستوى الصفحة؛ استخدم القص المحلي فقط عندما يكون مقصوداً ولا يحجب محتوى أو تحكماً.',
      '6. وثق مصفوفة ربط رموز التصميم بفئات Tailwind في docs/TAILWIND_DESIGN_MAPPING.md.'
    ],
    promptRefs: [
      'prompt-23-extract-design-md-from-stitch',
      'prompt-25-ui-ux-pro-max-review-before-coding'
    ],
    outputs: [
      'src/app/globals.css (Tailwind v4؛ يطبق بعد تهيئة الموضوع 33)',
      'docs/TAILWIND_DESIGN_MAPPING.md'
    ],
    checklist: [
      'ربط فئات Tailwind برموز وثيقة DESIGN.md المعتمدة وتجنب الارتجال البصري.',
      'الاعتماد الكامل على الخصائص المنطقية (Logical Properties) لضمان اتجاه RTL سليم.',
      'التجاوب التام عبر نقاط الكسر الخمس المعتمدة (390، 768، 1024، 1366، 1440 بكسل).',
      'خلو كافة الصفحات من التدفق الأفقي (Horizontal Overflow) في عروض الهواتف (390px).',
      'مراعاة تباين الألوان وسهولة القراءة في وضعي الإضاءة والوضع الليلي (Dark Mode).',
      'توثيق ربط الرموز في docs/TAILWIND_DESIGN_MAPPING.md ومطابقتها للمكونات المنجزة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 32,
  },
  {
    id: 'nextjs-app-router',
    number: '33',
    slug: 'nextjs-app-router',
    title: 'Next.js: بنية App Router والمسارات والصفحات',
    subtitle: 'هيكلة مجلد app، والتخطيطات المتداخلة (Layouts)، والتنقل بين صفحات جرد الشاشات في واجهة Frontend-Only',
    category: 'frontend',
    categoryName: 'تنفيذ الفرونت إند',
    stageTag: 'المرحلة التطبيقية · الأساسيات البرمجية',
    summary: 'معمارية App Router في Next.js 15 ودمج TypeScript وReact وTailwind في بنية إنتاجية متكاملة. هيكلة مسارات المشروع وتخطيطاته وفق وثيقة SCREEN_INVENTORY.md، والتنقل الفوري بين الصفحات بمكون next/link، مع التأكيد الصارم على حدود التنفيذ: المشروع واجهة مستخدم كاملة الوظائف بنمط Frontend-Only تعتمد على Mock Data محلية دون ادعاء وجود Backend فعلي.',
    tags: ['Next.js 15', 'App Router', 'Layouts', 'File-system Routing', 'next/link', 'Frontend-Only', 'Mock Data'],
    contentTypes: ['code', 'checklist', 'prompt'],
    diagramCount: 1,
    promptCount: 2,
    codeSnippetCount: 7,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic33NextjsHtml),
    htmlContent: topic33NextjsHtml,

    goal: 'هيكلة مشروع Next.js 15 بنظام App Router وبناء شجرة المسارات والتخطيطات المشتركة (Layouts & Pages) وفق جرد الشاشات المعتمد، مع إدارة التنقل وحالات التحميل والخطأ في إطار Frontend-Only دون ادعاء وجود Backend فعلي.',
    prerequisites: [
      'عقود بيانات TypeScript المعتمدة (الموضوع 30)',
      'هيكل مكونات React وتدفق الحالة (الموضوع 31)',
      'نظام التنسيق المتجاوب في Tailwind CSS (الموضوع 32)',
      'وثيقة جرد الشاشات المعتمدة docs/SCREEN_INVENTORY.md (الموضوع 20)'
    ],
    steps: [
      '1. راجع شاشات جرد MVP في docs/SCREEN_INVENTORY.md لتحديد بنية المسارات ومجموعات التوجيه (Route Groups).',
      '2. ابنِ التخطيط الجذري src/app/layout.tsx مع تفعيل dir="rtl" وlang="ar" واستيراد خط Cairo وشريط التنقل العلوي.',
      '3. أنشئ مجلدات المسارات الأساسية: الصفحة الرئيسية (app/page.tsx)، وكتالوج المعدات (app/equipment/page.tsx)، والتفاصيل الديناميكية (app/equipment/[id]/page.tsx).',
      '4. استخدم مكون next/link للتنقل الفوري من جانب العميل مع تفعيل مؤشرات الرابط النشط.',
      '5. أضف ملفات التحميل loading.tsx والصفحات المفقودة not-found.tsx لمعالجة الحالات الانتقائية بأمان.',
      '6. التزم بالحدود التعليمية: اربط المسارات ببيانات Mock Data المحلية دون إنشاء اتصال بـ Backend حقيقي، وشغل خادم npm run dev وافحص المسارات في المتصفح.'
    ],
    promptRefs: [
      'prompt-24-frontend-only-next-js-plan',
      'prompt-26-select-next-implementation-phase'
    ],
    outputs: [
      'src/app/layout.tsx',
      'docs/NEXTJS_ROUTING_SPEC.md'
    ],
    checklist: [
      'فهم معمارية App Router القائمة على المجلدات والملفات في Next.js 15.',
      'هيكلة مسارات المشروع تطابقاً تاماً مع شاشات docs/SCREEN_INVENTORY.md المعتمدة.',
      'إعداد التخطيط الجذري مع دعم كامل للغة العربية dir="rtl" وlang="ar".',
      'استخدام مكون next/link حصراً للتنقل السريع من جانب العميل.',
      'الالتزام الصارم بحدود Frontend-Only وعدم ادعاء وجود Backend أو قاعدة بيانات حقيقية في هذه المرحلة.',
      'تشغيل خادم التطوير بنجاح (npm run dev) واختبار التنقل السلس بين المسارات دون أخطاء.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 33,
  },
];
