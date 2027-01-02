import { TopicItem } from '@/src/types/topic.ts';
import { calculateReadingTime } from '@/src/utils/searchUtils.ts';

/* =========================================================================
 * TOPIC 02: GRILL ME (استجواب الفكرة واستكشاف المتطلبات)
 * ========================================================================= */
export const topic02GrillMeHtml = `
<section id="topic-w2-02-grill-me" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 02</span>
    <span class="step-pill">استكشاف المتطلبات وهندسة المنتج</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">استجواب الفكرة (Grill Me) واستنطاق المتطلبات</h2>
      <div class="step-subtitle">طرح سؤال واحد في كل مرة، وتحدي الغموض، وحسم نطاق MVP وفصل القرارات عن الافتراضات</div>
    </div>
  </div>

  <!-- 1. Grill Me Philosophy -->
  <h3>1. فلسفة المقابلة الاستجوابية (Grill Me) — إغلاق باب البرمجة التخمينية</h3>
  <p>
    المعضلة الكبرى في تطوير التطبيقات بمساعدة الذكاء الاصطناعي هي <strong>البرمجة التخمينية (Vibe Coding)</strong>؛ حيث يقدم المطور فكرة عامة ومبهمة، فيبادر النموذج باختراع قواعد عمل، وشاشات، وجداول بيانات معقدة لم يطلبها أحد. هذا قد يوسّع النطاق أو يحوّل كلامًا غير محسوم إلى قواعد متناقضة.
  </p>
  <p>
    أسلوب <strong>Grill Me</strong> يقلب المعادلة بالكامل: بدلاً من أن تطلب من الذكاء الاصطناعي التوليد المباشر، تطلب منه أن يلعب دور <strong>مدير منتج أول وخبير تحليل أعمال (Senior PM &amp; Business Analyst)</strong> يستجوبك أنت! يقودك النموذج في مقابلة حازمة ومنهجية تطرح <strong>سؤالاً واحداً فقط في كل مرة</strong>، وينتظر إجابتك، ثم يبني سؤاله التالي بناءً على ما حسمته.
  </p>

  <div class="callout note">
    <div class="callout-header">
      <span class="callout-icon">📌</span>
      <span>القاعدة الذهبية: التحليل يسبق الأدوات ولا يشترط تثبيت أي بيئة تنفيذية</span>
    </div>
    <p>
      مرحلة استكشاف المتطلبات (Grill Me وPRD وSRS) <strong>لا تتطلب تثبيت وكلاء برمجة (AI Coding Agents)، أو مهارات برمجية (Skills)، أو بروتوكولات أدوات (MCP)</strong>. هذه الأدوات مكانها الطبيعي يبدأ لاحقاً عند الشروع في كود الواجهة الأمامية بعد اعتماد التصميم والمخططات. يمكنك إنجاز المقابلة بالكامل داخل أي نافذة محادثة ذكاء اصطناعي عادية أو في محرر نصوص بسيط، وتدوين القرارات يدوياً في مشروعك.
    </p>
  </div>

  <!-- 2. Interview Rules & Distinctions -->
  <h3>2. ضوابط المقابلة وتثبيت القرارات: ثلاثة مستويات للمعلومات</h3>
  <p>
    خلال جلسة Grill Me، ستمر بتدفق مستمر من الأسئلة. لضمان عدم تحول كلام الدردشة إلى قواعد غير منضبطة، يجب فرز كل إجابة في أحد ثلاثة مسارات صارمة:
  </p>

  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>المستوى</th>
          <th>التعريف الهندسي</th>
          <th>المصدر الإلزامي</th>
          <th>كيف يُعامل في المشروع؟</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>قرارات معتمدة (Confirmed Decisions)</strong></td>
          <td>خيار واضح وحاسم حدده صاحب المشروع استجابةً لسؤال محدد.</td>
          <td>موافقة صريحة ممن يملك القرار، مع تسجيل المصدر.</td>
          <td>يُسجل بوصفه قرارًا معتمدًا. إذا نتج عنه متطلب أو قاعدة عمل، اربطها بمعرّف القرار في PRD.</td>
        </tr>
        <tr>
          <td><strong>افتراضات مقترحة (Assumptions)</strong></td>
          <td>توصية أو حل مقترح من الذكاء الاصطناعي لتسهيل التجربة دون حسم نهائي.</td>
          <td>اقتراح أو بديل لم يعتمده صاحب المشروع رسمياً بعد.</td>
          <td>يُعزل في قسم مستقل ويظل معلقًا حتى يؤكده صاحب القرار؛ لا يُفرض كقاعدة عمل.</td>
        </tr>
        <tr>
          <td><strong>أسئلة مفتوحة (Open Questions)</strong></td>
          <td>نقطة خلافية أو حالة حدية لم تتوفر معلومات كافية للإجابة عنها فوراً.</td>
          <td>حدود نظام غير محسومة (مثل: سياسة التعويض عند تلف المعدة).</td>
          <td>تُسجل صراحة في قائمة الأسئلة المفتوحة، ويُمنع منعاً باتاً اختراع حل خيالي لها.</td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- PROMPT 01: GRILL ME -->
  <div class="code-container">
    <div class="code-header">
      <span class="code-lang">PROMPT 01 — Grill Me: Product Discovery (المعتمد في مكتبة البرومبتات)</span>
      <button class="copy-btn" type="button" title="نسخ البرومبت">نسخ البرومبت</button>
    </div>
    <pre class="code-content"><code>/grill-me
Act as a Senior Product Manager and Business Analyst.
I want to discover the requirements for my web application.
Interview me in Arabic, ONE question at a time. Wait for my answer.
Explore: problem, users, goals, roles, MVP, features, business rules,
permissions, exceptions, constraints, acceptance criteria, and open questions.
Challenge ambiguous answers. Offer options with trade-offs when needed.
Record confirmed decisions separately from assumptions and recommendations.
Do not invent business rules or write code.
Continue until critical product decisions are clear.
Start with the first question only.</code></pre>
  </div>

  <section aria-labelledby="grill-me-one-question-example">
    <h3 id="grill-me-one-question-example">3. مثال BorrowHub: سؤال واحد في كل دور</h3>
    <p>هذا حوار تدريبي، مش محضر مقابلة حقيقية. يبدأ المحاور بالدور، وبعد سماع الإجابة يسأل عن القرار التالي بدل جمع الأدوار والصلاحيات والاستثناءات في سؤال واحد.</p>
    <ol class="list-decimal space-y-3 ps-5">
      <li><strong>المحاور:</strong> مين يبدأ طلب الاستعارة؟<br><strong>صاحب المشروع:</strong> الطالب المؤهّل هو اللي يقدّم الطلب.</li>
      <li><strong>المحاور:</strong> مين يعتمد الطلب قبل التسليم؟<br><strong>صاحب المشروع:</strong> مسؤول المستودع هو اللي يراجع الطلب ويعتمده قبل التسليم.</li>
      <li><strong>المحاور:</strong> شو بصير إذا الطالب تأخّر بالإرجاع؟<br><strong>صاحب المشروع:</strong> ممكن نوقف الحساب آليًا، بس لسه ما قررنا.</li>
      <li><strong>المحاور:</strong> مين يقدر يحسم سياسة التأخير؟<br><strong>صاحب المشروع:</strong> فريق التشغيل لازم يراجعها قبل ما نثبتها.</li>
    </ol>
    <ul class="list-disc space-y-2 ps-5">
      <li><strong><code dir="ltr">DEC-001</code>، قرار مؤكد:</strong> الطالب يقدّم الطلب؛ مسؤول المستودع يعتمده قبل التسليم. مصدر المثال: إجابتَا صاحب المشروع في أول دورين.</li>
      <li><strong>اقتراح غير معتمد:</strong> توقيف الحساب آليًا عند التأخير. كلمة «ممكن» ليست موافقة.</li>
      <li><strong><code dir="ltr">OQ-03</code>، سؤال مفتوح:</strong> ما سياسة التأخير؟ يُراجع مع فريق التشغيل. لا تضِف التوقيف إلى PRD كمتطلب مؤكد ولا تبدأ تنفيذه.</li>
    </ul>
    <p><strong>جرّبها بمشروعك:</strong> خذ جوابًا مثل «غالبًا» أو «ممكن». قبل ما تحوّله إلى قاعدة، اسأل سؤالًا واحدًا يحدد المعلومات الناقصة أو الشخص اللي يقدر يحسمها.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="discovery-decision-local-lab">
    <h4 id="discovery-decision-local-lab" class="text-lg font-black">مختبر محلي: متى يصير الجواب قاعدة معتمدة؟</h4>
    <p class="mt-2 leading-7">مثال مستقل عن BorrowHub: نظام تدريبي لحجز قاعة. افترض أن صاحب النظام وافق على عرض جدول القاعات، وأن مدة الحجز لسه سؤال مفتوح. حين يقترح المحاور 30 دقيقة، لا يصبح الرقم قاعدة. بعد موافقة صريحة يمكن ربطه بمتطلب، وإذا اقترح لاحقًا 45 دقيقة يبقى القرار السابق إلى أن يُعتمد تغيير محدد.</p>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف جديد <bdi dir="ltr"><code>decision_review_lab.py</code></bdi> في مجلد تدريبي، وشغّل <bdi dir="ltr"><code>python decision_review_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). القيم كلها سجلات اصطناعية مع تصنيف ومعرّف ومصدر مفترض؛ البرنامج لا يفهم المحادثة ولا يتحقق من هوية أحد، ولا يوصل لوكيل أو يقرأ أو يعدّل ملفات مشروعك. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يعني اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · decision_review_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر مراجعة القرارات">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Fictional, manually classified interview records only.
def record(id, question, value, status, role=None,
           source=None, replaces=None):
    return {"id": id, "question": question, "value": value,
            "status": status, "role": role, "source": source,
            "replaces": replaces}

def current(records, question):
    # The real reviewer must verify the source and authority.
    approved = [row for row in records
                if row["question"] == question
                and row["status"] == "confirmed"
                and row["role"] == "owner" and row["source"]]
    known_ids = {row["id"] for row in approved}
    replaced = {row["replaces"] for row in approved
                if row["replaces"] in known_ids
                and row["replaces"] != row["id"]}
    active = [row for row in approved if row["id"] not in replaced]
    if len(active) == 1:
        row = active[0]
        return "confirmed:" + row["id"] + "=" + str(row["value"])
    if approved:
        return "needs-review"
    return "open"

display = record("DEC-01", "display", "schedule", "confirmed",
                 "owner", "turn-1")
proposal = record("P-01", "duration", 30, "proposed", "agent")
first = record("DEC-02", "duration", 30, "confirmed",
               "owner", "turn-3")
later = record("P-02", "duration", 45, "proposed", "agent",
               replaces="DEC-02")
new = record("DEC-03", "duration", 45, "confirmed",
             "owner", "turn-5", replaces="DEC-02")

cases = [
    ("No answer", [], "open"),
    ("Proposal", [proposal], "open"),
    ("Missing source", [{**first, "source": None}], "open"),
    ("Wrong role", [{**first, "role": "agent"}], "open"),
    ("Approved", [first], "confirmed:DEC-02=30"),
    ("Later proposal", [first, later], "confirmed:DEC-02=30"),
    ("Explicit replacement", [first, new], "confirmed:DEC-03=45"),
    ("Conflicting approvals", [first, {**new, "replaces": None}],
     "needs-review"),
]
for name, entries, expected in cases:
    records = [display, *entries]
    assert current(records, "display") == "confirmed:DEC-01=schedule"
    duration = current(records, "duration")
    assert duration == expected
    # Allow drafting requirements only; implementation not run.
    duration_plan = "draft" if duration.startswith("confirmed:") else "hold"
    print(name, duration, "display=draft",
          "duration=" + duration_plan, "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> الحالات الأربع الأولى تترك المدة مفتوحة. الموافقة التدريبية الأولى تعطي 30؛ مجرد اقتراح لاحق لا يغيّرها. الاعتماد الصريح الذي يشير إلى القرار المستبدَل يعطي 45. قراران معتمدان متعارضان دون رابط استبدال يعطيان <bdi dir="ltr">needs-review</bdi>؛ لا تختَر آخر إجابة تلقائيًا. عرض الجدول المستقل يبقى ممكنًا لتوثيق متطلب مسودة، حتى لو كان متطلب المدة معلقًا.</p>
    <p class="mt-2 leading-7">هذا نموذج مبسّط لقرار واحد لكل سؤال ومعرّفات فريدة واستبدال معلن؛ لا يعالج دورات الاستبدال أو صحة المصدر الحقيقية أو كل صلاحيات القرار. كلمة <bdi dir="ltr">draft</bdi> هنا تعني السماح بصياغة المسودة فقط، مش اعتماد PRD أو تنفيذ الميزة؛ كل الحالات تطبع <bdi dir="ltr">product-test=not-run</bdi>. إذا تعذّر التأكد من المصدر، سجّل العائق ولا تحوّله إلى موافقة. في مشروعك اربط المخرج الحقيقي بـ <bdi dir="ltr"><code>docs/DECISIONS_LOG.md</code></bdi>، واحتفظ بالقرار السابق مع مرجع استبداله، ثم راجع المخرجات المتأثرة قبل التنفيذ.</p>
    <p class="mt-2"><a href="/templates#starter-decisions-log" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">افتح مسودة سجل القرارات الفارغة</a></p>
    <!-- reader-example-return:discovery-decision-local-lab -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="discovery-decision-chain-proof">
    <h4 id="discovery-decision-chain-proof" class="text-lg font-black">مختبر سجل القرارات: هل آخر قرار صالح إذا سلسلة الاستبدال نفسها فيها مشكلة؟</h4>
    <p class="mt-2 leading-7">نكمل مثال حجز القاعة المستقل عن BorrowHub. نفترض أنّ صاحب القرار غيّر مدة الحجز في محاضر تدريبية من 30 إلى 45 ثم 60. لا نحذف D1 أو D2. كل قرار معتمد جديد يشير إلى القرار السابق الذي يستبدله. وإذا سحب صاحب القرار اعتماد المدة من دون بديل، نسجل واقعة سحب مرتبطة بالقرار؛ لا نمحوها ولا نعيد اعتماد مدة أقدم تلقائيًا. ما زال علينا مراجعة صحة المصدر وسلطة صاحب القرار يدويًا؛ الكود لا يعرفها بنفسه.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2 text-sm leading-7">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>سلسلة صحيحة</strong><p dir="ltr" class="font-mono text-left [overflow-wrap:anywhere]">D3 (60) → D2 (45) → D1 (30)</p><p>الأسهم تشير إلى القرار المستبدَل. D3 هو الوحيد الذي لم يُستبدَل.</p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>سلسلة غير صالحة</strong><p dir="ltr" class="font-mono text-left [overflow-wrap:anywhere]">D1 ↔ D2 · D3 (60)</p><p>D3 يبدو نشطًا، لكن وجود حلقة منفصلة يعني أن تاريخ السؤال بحاجة لمراجعة. لا نختاره تلقائيًا.</p></div>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> ماذا لو كان القرار السابق غير موجود، أو يشير إلى قرار سؤال آخر، أو كان مجرد اقتراح؟ ما الذي يجب أن يتوقف قبل صياغة PRD؟ وهل يظل عرض جدول القاعات المستقل قابلاً لصياغة مسودته؟</p>
    <p class="mt-2 leading-7">انسخ الكود في ملف تدريب مستقل <bdi dir="ltr"><code>decision_chain_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python decision_chain_lab.py</code></bdi> (Python 3.11+ دون <code dir="ltr">-O</code>). كلها مدخلات مصطنعة ومصنفة مسبقًا، لا ملفات مشروع أو محادثات حقيقية أو وكيل.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · decision_chain_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر سلسلة استبدال القرارات">نسخ</button></div>
      <pre class="code-content"><code>if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

from collections import Counter

def record(id, value, replaces=None, question="duration",
           status="confirmed", role="owner", source="synthetic-turn",
           kind="rule"):
    return dict(id=id, value=value, replaces=replaces, question=question,
                status=status, role=role, source=source, kind=kind)

def resolve(records, question):
    # Manually reviewed classification in this fictional fixture.
    approved = [r for r in records if r["question"] == question
                and r["status"] == "confirmed"
                and r["role"] == "owner" and r["source"]]
    if not approved:
        return "open"

    counts = Counter(r["id"] for r in records)
    if any(counts[r["id"]] != 1 for r in approved):
        return "hold:duplicate-id"
    index = {r["id"]: r for r in approved}
    for row in approved:
        prev = row["replaces"]
        if prev is not None and prev not in index:
            return "hold:invalid-reference"
        if row["kind"] not in ("rule", "withdrawal"):
            return "hold:invalid-kind"
        # A confirmed withdrawal supersedes a rule, not a missing decision.
        if row["kind"] == "withdrawal":
            if (prev is None or row["value"] is not None or
                    index[prev]["kind"] != "rule"):
                return "hold:invalid-withdrawal"

    # Review every chain, not just the one with an apparent active tip.
    for start in index:
        seen = set()
        cursor = start
        while cursor is not None:
            if cursor in seen:
                return "hold:cycle"
            seen.add(cursor)
            cursor = index[cursor]["replaces"]

    replaced = {r["replaces"] for r in approved if r["replaces"] is not None}
    active = [r for r in approved if r["id"] not in replaced]
    if len(active) != 1:
        return "hold:multiple-active"
    tip = active[0]
    if tip["kind"] == "withdrawal":
        return "open:withdrawn:" + tip["id"]
    return "draft:" + tip["id"] + "=" + str(tip["value"])

display = record("DISPLAY", "schedule", question="display")
a = record("D1", 30)
b = record("D2", 45, replaces="D1")
c = record("D3", 60, replaces="D2")
proposal = record("P1", 90, replaces="D3", status="proposed", role="agent")
withdrawal = record("D4", None, replaces="D3", kind="withdrawal")
new_rule = record("D5", 75, replaces="D4")
cases = [
    ("empty", [], "open"),
    ("valid unordered chain", [c, a, b], "draft:D3=60"),
    ("late proposal", [c, a, proposal, b], "draft:D3=60"),
    ("missing predecessor", [b], "hold:invalid-reference"),
    ("other question", [record("D4", 60, replaces="DISPLAY")],
     "hold:invalid-reference"),
    ("unapproved predecessor", [proposal, record("D4", 90, replaces="P1")],
     "hold:invalid-reference"),
    ("duplicate id", [a, record("D1", 60)], "hold:duplicate-id"),
    ("self reference", [record("D1", 30, replaces="D1")], "hold:cycle"),
    ("cycle plus apparent active", [record("D1", 30, replaces="D2"), b,
                                  record("D3", 60)], "hold:cycle"),
    ("fork", [a, b, record("D3", 60, replaces="D1")], "hold:multiple-active"),
    ("withdrawal", [a, b, c, withdrawal], "open:withdrawn:D4"),
    ("proposal to withdraw", [a, b, c, record("P2", None, replaces="D3",
                     kind="withdrawal", status="proposed", role="agent")], "draft:D3=60"),
    ("new approval", [new_rule, b, withdrawal, a, c], "draft:D5=75"),
    ("withdraw unknown", [a, b, c, record("D4", None, replaces="MISSING",
                     kind="withdrawal")], "hold:invalid-reference"),
    ("withdraw no predecessor", [a, b, c, record("D4", None,
                     kind="withdrawal")], "hold:invalid-withdrawal"),
    ("withdraw with value", [a, b, c, record("D4", 20, replaces="D3",
                     kind="withdrawal")], "hold:invalid-withdrawal"),
    ("withdraw old replaced rule", [a, b, c, record("D4", None, replaces="D1",
                     kind="withdrawal")], "hold:multiple-active"),
    ("withdraw withdrawal", [a, b, c, withdrawal, record("D5", None, replaces="D4",
                     kind="withdrawal")], "hold:invalid-withdrawal"),
    ("unknown event kind", [a, b, c, record("D4", None, replaces="D3",
                     kind="suspended")], "hold:invalid-kind"),
]
for label, rows, expected in cases:
    all_rows = [display, *rows]
    result = resolve(all_rows, "duration")
    assert result == expected, (label, result, expected)
    assert resolve(all_rows, "display") == "draft:DISPLAY=schedule"
    print(label + ":", result, "display=draft", "product-test=not-run")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">اكشف قرار كل حالة</summary>
      <ul class="mt-3 grid gap-2 text-sm leading-7 list-none">
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>السلسلة الصحيحة:</strong> تقبل D3=60 لصياغة مسودة فقط، حتى لو جاءت السجلات بترتيب مختلف. اقتراح أحدث لا يستبدل قرارًا مؤكدًا.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>مرجع غير صالح:</strong> D2 بلا D1، أو مرجع إلى سؤال مختلف أو اقتراح غير معتمد، كلها تستدعي المراجعة. لا نفترض أن السجل الناقص كان قرارًا صحيحًا.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>معرّف مكرر أو حلقة:</strong> لا نختار القيد الأخير، ولا نعتمد طرفًا نشطًا ظاهريًا قبل حل تاريخ الاستبدال. حتى الحلقة المنفصلة تمنع مسودة هذا السؤال.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>فرعان معتمدان بلا حسم:</strong> D2 وD3 يشيران إلى D1 دون أن يستبدل أحدهما الآخر؛ نسجل سؤالًا مفتوحًا لصاحب القرار، ولا نخمن الاختيار.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>سحب قاعدة بلا بديل:</strong> D4 يسحب اعتماد D3، فلا نعود إلى 45 أو 30 ولا نكتب مدة جديدة من عندنا. النتيجة <bdi dir="ltr"><code>open:withdrawn:D4</code></bdi>؛ الاقتراح P2 وحده لا يسحب قرارًا معتمدًا. إذا اعتمد صاحب القرار D5=75 وربطه بـ D4، نبدأ مسودة من القرار الجديد لا من قيمة قديمة.</li>
        <li class="rounded-lg border border-[var(--border-color)] p-3"><strong>سحب ملتبس:</strong> في عقد التدريب، السحب المؤكد يجب أن يشير إلى قاعدة سابقة بلا قيمة بديلة. مرجع مفقود أو سحب بلا مرجع أو بقيمة أو لسحب آخر أو نوع حدث غير معروف يوقف المسودة. السحب الذي يشير إلى D1 رغم بقاء D3 يصنع فرعين؛ نطلب حسمًا ولا نتعامل معه كإلغاء شامل للتاريخ.</li>
      </ul>
      <p class="mt-3 leading-7">في كل الحالات، المتطلب المستقل المتعلق بعرض الجدول يبقى مسودة ممكنة. هذا لا يعني أن المدة اعتُمدت أو أن PRD ككل جاهز أو أن اختبارًا للمنتج نُفذ. نتيجة <bdi dir="ltr"><code>hold:...</code></bdi> سبب للمراجعة البشرية، وليست تعديلًا تلقائيًا للسجل.</p>
    </details>
    <p class="mt-3 leading-7"><strong>جرّب في مشروعك:</strong> راجع معرّفات <bdi dir="ltr"><code>docs/DECISIONS_LOG.md</code></bdi> ومصدر كل استبدال، وسجّل القرار غير المحسوم والمتطلبات التي تعتمد عليه دون حذف التاريخ. احتفظ بالأسئلة المستقلة التي يمكن صياغتها. هذا فحص بنيوي لعينة أحادية السؤال لا يتحقق من صحة المصدر أو صلاحية الشخص الحقيقية أو اكتمال جميع القرارات؛ إذا لم تُجرِ الفحص سجّل «لم يُنفّذ».</p>
    <a href="#discovery-decision-local-lab" class="inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4">ارجع لمختبر تصنيف القرارات والاقتراحات</a>
    <!-- reader-example-return:discovery-decision-chain-proof -->
  </section>

  <!-- 4. Deliverable: Decisions Log -->
  <h3>4. مخرج المقابلة: سجل القرارات والأسئلة المفتوحة</h3>
  <p>
    بنهاية الجلسة أنشئ <code dir="ltr">docs/DECISIONS_LOG.md</code> قبل الكود أو تصميم الشاشات. إذا كنت متصلاً، تقدر تبدأ من <a href="/templates#template-starters">مسودة سجل القرارات في صفحة القوالب</a>؛ المثال المعبّأ أدناه للتدريب.
  </p>

  <div class="code-container" dir="ltr">
    <div class="code-header">
      <span class="code-lang">Markdown — docs/DECISIONS_LOG.md (Template)</span>
      <button class="copy-btn" type="button" title="نسخ النموذج">نسخ</button>
    </div>
    <pre class="code-content"><code># سجل القرارات واستكشاف المتطلبات (Decisions Log)

## 1. بيان المشكلة والمستخدمين المستهدفين
الحالة: مثال سجل مقابلة تعليمي، وليس محضر مقابلة فعلية أو PRD معتمدًا. قواعد المصدر تراجع مقابل PRD قبل التنفيذ.
- **صياغة تعليمية تحتاج تحققًا:** يحتاج الطالب إلى طلب معدات ومتابعة حالتها ويحتاج المسؤول إلى تتبع الطلب والتسليم والإرجاع. لا توجد هنا مقابلات تثبت فقدان أدوات أو تضارب مواعيد.
- **الأدوار المعتمدة:** طالب (Borrower)، مسؤول المستودع (Custodian / Staff).

## 2. نطاق النسخة التجريبية الأولى (MVP Scope)
- **ميزات مؤكدة:** استعراض الكتالوج، طلب استعارة، اعتماد/رفض الطلب، تسجيل التسليم والإرجاع.
- **ميزات مؤجلة (Non-Goals):** نظام الدفع الإلكتروني، الإشعارات عبر SMS، التقييم والمراجعات.

## 3. قواعد العمل الحاسمة (Business Rules)
- BR-01: أقصى حد للطلبات النشطة لكل مستخدم هو طلبان متزامنان.
- BR-02: مدة الاستعارة القصوى 10 أيام تقويمية.

## 4. قائمة الأسئلة المفتوحة (Open Questions)
- OQ-01: المصدر يحدد اعتماد الحساب يدويًا؛ من يملك الاعتماد وما خطواته في PRD المعتمد؟ لا نستبدله باعتماد البريد تلقائيًا.
- OQ-02: المصدر يحدد تسجيل المسؤول التلف وعدم إعادة الوحدة إلى المتاح؛ ما تفاصيل الفحص والتوثيق في PRD المعتمد؟
- OQ-03: ما سياسة التأخير التي يوافق عليها فريق التشغيل؟ تعليق الحساب اقتراح غير معتمد.</code></pre>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 03: PRD (وثيقة متطلبات المنتج بالأقسام الـ27 ومراجعتها)
 * ========================================================================= */
export const topic03PrdHtml = `
<section id="topic-w2-03-prd" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 03</span>
    <span class="step-pill">توثيق وهندسة المتطلبات</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">وثيقة متطلبات المنتج (PRD) بالأقسام الـ27 ومراجعتها النقدية</h2>
      <div class="step-subtitle">البنية المرجعية الكاملة، عزل المؤكد عن الافتراض، والمراجعة الصارمة لمنع الثغرات والتناقضات</div>
    </div>
  </div>

  <!-- 1. PRD Core Role -->
  <h3>1. ما هي وثيقة PRD وما وظيفتها الهندسية؟</h3>
  <p>
    وثيقة <strong>PRD (Product Requirements Document)</strong> هي العقد الهندسي والتأسيسي الأهم في دورة حياة المشروع. إنها تجيب بدقة وشمول عن ثلاثة أسئلة جوهرية: <strong>ماذا نبني؟ ولماذا نبنيه؟ ولمن نبنيه؟</strong>
  </p>
  <p>
    لا تحتوي وثيقة PRD على أسطر كود برمجية، ولا على نماذج شاشات مرسومة، ولا على استعلامات قواعد بيانات؛ بل تحدد القيمة المطلوبة، والشروط الوظيفية، والقيود غير الوظيفية، وقواعد العمل، ومصفوفة الصلاحيات، ومعايير القبول. 
    مقابلة Grill Me تساعدك تجمع الأدلة والأسئلة، وسجل القرارات (<code>docs/DECISIONS_LOG.md</code>) يوضح ما تم اعتماده. اربط متطلبات المنتج بقراراتها وأدلتها، واترك غير المحسوم مفتوحًا. الـ PRD مرجع نطاق المنتج وما ينبغي أن يحققه؛ تفاصيل العقد ونتائج الاختبار لها مراجعها الخاصة.
  </p>

  <section aria-labelledby="prd-source-vs-evidence-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="prd-source-vs-evidence-title" class="text-lg font-black">أي ملف يجاوب على أي سؤال؟</h4>
    <p class="mt-2 leading-7">في مثال BorrowHub التعليمي، الطالب المؤهّل لازم يقدر يرسل طلب إعارة لمعدّة متوفرة. هاد القرار لحاله ما بيعطيك اسم حقل في الـ API، وما بيثبت إن الطلب ظهر بنجاح.</p>
    <dl class="mt-3 grid gap-3 sm:grid-cols-3">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <dt class="font-bold">شو المنتج لازم يتيح؟</dt>
        <dd class="mt-2 text-sm leading-7">الـ PRD المعتمد يحدد مين يقدر يطلب وماذا يشمل نطاق النسخة الأولى. اربطه بقرار المنتج.</dd>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <dt class="font-bold">كيف يتصرف النظام وشو بيرجع؟</dt>
        <dd class="mt-2 text-sm leading-7">الـ SRS يحدد السلوك القابل للملاحظة. اسم حقل معرّف الطلب أو شكل الرد يجي من عقد الـ API المعتمد، مش من تخمين اسم مناسب.</dd>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <dt class="font-bold">شو صار فعلاً بالتجربة؟</dt>
        <dd class="mt-2 text-sm leading-7">تقرير الاختبار يذكر النسخة والبيئة والنتيجة اللي شفتها. وجود الشرط في الوثيقة مش دليل إنه انختبر.</dd>
      </div>
    </dl>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">شو نعمل إذا الواجهة ما عرضت رقم الطلب المتوقع؟</summary>
      <p class="leading-7">سجّل الفارق مقابل المعيار المعتمد في التقرير، وحدد البيئة اللي ظهر فيها. لا تغيّر الـ PRD عشان يطابق سلوك غير مقصود. وإذا الوثائق نفسها متعارضة أو ما حسمت إظهار الرقم، سجّل سؤالًا لصاحب القرار بدل اختراع جواب.</p>
    </details>
    <p class="mt-3 text-sm leading-7">إذا كنت متصلًا: <a href="/learn/srs#srs-trace-evidence-title" class="font-bold underline">شوف تتبّع المعيار إلى الاختبار</a> · <a href="/templates#starter-test-results" class="font-bold underline">افتح مسودة دليل التشغيل</a>.</p>
  </section>

  <!-- 2. The 27 Reference Sections -->
  <h3>2. البنية المرجعية لوثيقة PRD — الأقسام الـ 27 المعتمدة</h3>
  <p>
    لضمان عدم سقوط أي جانب معماري أو تشغيلي سهواً، يعتمد المنهج هيكلية مرجعية صارمة تتألف من <strong>27 قسماً مترابطاً</strong>:
  </p>

  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>#</th>
          <th>القسم (باللغة الإنجليزية)</th>
          <th>الاسم بالعربية</th>
          <th>الوظيفة والمخرج المتوقع داخل الوثيقة</th>
        </tr>
      </thead>
      <tbody>
        <tr><td>1</td><td><strong>Product Overview</strong></td><td>نظرة عامة على المنتج</td><td>ملخص تنفيذي يوضح هوية النظام والفكرة المحورية في فقرة واحدة مركزة.</td></tr>
        <tr><td>2</td><td><strong>Problem Statement</strong></td><td>بيان المشكلة</td><td>وصف المشكلة الواقعية الحقيقية وتأثيرها على المستفيدين وأسباب فشل الطرق اليدوية.</td></tr>
        <tr><td>3</td><td><strong>Product Goals</strong></td><td>أهداف المنتج</td><td>الأهداف الإستراتيجية والعملية القابلة للتحقق التي يسعى النظام لتحقيقها.</td></tr>
        <tr><td>4</td><td><strong>Non-Goals</strong></td><td>ما ليس هدفاً للمنتج</td><td>الميزات والمسارات المستبعدة صراحة لمنع تضخم النطاق (Scope Creep).</td></tr>
        <tr><td>5</td><td><strong>Target Users</strong></td><td>المستخدمون المستهدفون</td><td>فئات المستفيدين الرئيسية وخصائصهم ومواقع استخدامهم للنظام.</td></tr>
        <tr><td>6</td><td><strong>User Personas</strong></td><td>شخصيات المستخدمين</td><td>نماذج تمثيلية لسلوك ودوافع وتحديات كل فئة من فئات المستخدمين.</td></tr>
        <tr><td>7</td><td><strong>User Needs</strong></td><td>احتياجات المستخدمين</td><td>قائمة الاحتياجات الفعلية ونقاط الألم (Pain Points) التي يحلها التطبيق.</td></tr>
        <tr><td>8</td><td><strong>User Stories</strong></td><td>قصص المستخدمين</td><td>صياغة سلوكية بصيغة: «بصفتي [دور] أريد [إجراء] لكي [أحقق قيمة]».</td></tr>
        <tr><td>9</td><td><strong>MVP Scope</strong></td><td>نطاق النسخة الأولى</td><td>الحد الأدنى القابل للإطلاق لاختبار الفرضية والقيمة الأساسية للنظام.</td></tr>
        <tr><td>10</td><td><strong>Core Features</strong></td><td>الميزات الأساسية</td><td>قائمة الميزات الحيوية التي لا يمكن للتطبيق العمل بدونها في النسخة الأولى.</td></tr>
        <tr><td>11</td><td><strong>Functional Requirements</strong></td><td>المتطلبات الوظيفية</td><td>المتطلبات الإلزامية مرقمة بمعرفات فريدة (FR-001, FR-002) وتفصيل سلوكها.</td></tr>
        <tr><td>12</td><td><strong>Non-Functional Requirements</strong></td><td>المتطلبات غير الوظيفية</td><td>معايير الأداء، التوفر، زمن الاستجابة، وقابلية التوسع (NFR-001, NFR-002).</td></tr>
        <tr><td>13</td><td><strong>User Flows</strong></td><td>مسارات المستخدمين</td><td>تحديد نقطة البداية والنهاية ومسار التفاعل لكل رحلة رئيسية في النظام.</td></tr>
        <tr><td>14</td><td><strong>Pages / Screens</strong></td><td>حصر الشاشات والصفحات</td><td>قائمة أولية بالشاشات المستقلة والصفحات اللازمة لتحقيق قصص المستخدمين.</td></tr>
        <tr><td>15</td><td><strong>Roles &amp; Permissions</strong></td><td>الأدوار والصلاحيات</td><td>مصفوفة الصلاحيات توضح بدقة ما يحق لكل دور القيام به وما يُمنع منه.</td></tr>
        <tr><td>16</td><td><strong>Data Requirements</strong></td><td>متطلبات البيانات</td><td>الكيانات الرئيسية (Entities) والحقول الضرورية والبيانات المشتركة.</td></tr>
        <tr><td>17</td><td><strong>Integrations</strong></td><td>التكاملات الخارجية</td><td>أي واجهات برمجية أو خدمات طرف ثالث يعتمد عليها النظام.</td></tr>
        <tr><td>18</td><td><strong>Edge Cases</strong></td><td>الحالات الحدية والاستثنائية</td><td>السلوك المتوقع في الحالات النادرة والظروف غير المعتادة.</td></tr>
        <tr><td>19</td><td><strong>Error States</strong></td><td>حالات وأخطاء النظام</td><td>طريقة استجابة النظام وتنبيه المستخدم عند حدوث أخطاء إدخال أو معالجة.</td></tr>
        <tr><td>20</td><td><strong>Security &amp; Privacy Requirements</strong></td><td>متطلبات الأمان والخصوصية</td><td>سياسات حماية البيانات، تشفير كلمات المرور، والامتثال للخصوصية.</td></tr>
        <tr><td>21</td><td><strong>Analytics &amp; Tracking</strong></td><td>التحليلات والمتابعة</td><td>الأحداث (Events) والمؤشرات التي يراد تتبعها لفهم سلوك الاستخدام.</td></tr>
        <tr><td>22</td><td><strong>Success Metrics / KPIs</strong></td><td>مؤشرات النجاح</td><td>الأرقام والمعايير الكمية التي تحدد ما إذا كان الإطلاق ناجحاً أم لا.</td></tr>
        <tr><td>23</td><td><strong>Acceptance Criteria</strong></td><td>معايير القبول</td><td>حالات اختبارية محددة بصيغة Given/When/Then للتحقق من إنجاز المتطلبات.</td></tr>
        <tr><td>24</td><td><strong>Future Features</strong></td><td>ميزات المراحل اللاحقة</td><td>قائمة بالأفكار والميزات المؤجلة إلى ما بعد النسخة التجريبية الأولى.</td></tr>
        <tr><td>25</td><td><strong>Risks &amp; Dependencies</strong></td><td>المخاطر والاعتماديات</td><td>العوامل التقنية أو التنظيمية التي قد تعيق تسليم المشروع وطرق تخفيفها.</td></tr>
        <tr><td>26</td><td><strong>Open Questions</strong></td><td>الأسئلة المفتوحة</td><td>النقاط غير المحسومة التي تحتاج استشارة أو قراراً مستقبلياً دون تخمين.</td></tr>
        <tr><td>27</td><td><strong>Recommended Development Phases</strong></td><td>مراحل التطوير الموصى بها</td><td>خطة تدريجية لتنفيذ وبناء مكونات النظام وفق الأسبقية والاعتماديات.</td></tr>
      </tbody>
    </table>
  </div>

  <!-- PROMPT 02: PRD GENERATION -->
  <div class="code-container">
    <div class="code-header">
      <span class="code-lang">PROMPT 02 — Generate PRD after Grill Me (المعتمد في مكتبة البرومبتات)</span>
      <button class="copy-btn" type="button" title="نسخ البرومبت">نسخ البرومبت</button>
    </div>
    <pre class="code-content"><code>Act as a Senior Product Manager and Business Analyst.
We have completed a Grill Me interview. Use the actual interview answers
and approved decisions as the single source of truth.
Create a complete, practical PRD in docs/PRD.md with these 27 sections:
1 Product Overview; 2 Problem Statement; 3 Product Goals; 4 Non-Goals;
5 Target Users; 6 User Personas; 7 User Needs; 8 User Stories;
9 MVP Scope; 10 Core Features; 11 Functional Requirements;
12 Non-Functional Requirements; 13 User Flows; 14 Pages/Screens;
15 Roles & Permissions; 16 Data Requirements; 17 Integrations;
18 Edge Cases; 19 Error States; 20 Security & Privacy Requirements;
21 Analytics & Tracking; 22 Success Metrics/KPIs; 23 Acceptance Criteria;
24 Future Features; 25 Risks & Dependencies; 26 Open Questions;
27 Recommended Development Phases.
For each major feature provide purpose, story, requirements, business rules,
edge cases, acceptance criteria, and Must/Should/Nice priority.
Use requirement IDs FR-001, NFR-001, BR-001 and testable Given/When/Then.
Separate confirmed requirements, assumptions, proposed decisions and questions.
Do not code, design screens or silently resolve conflicts.</code></pre>
  </div>

  <!-- 3. Critical PRD Review -->
  <h3>3. المراجعة النقدية للوثيقة (PRD Review) — كشف الثغرات المعمارية</h3>
  <p>
    <strong>لماذا نراجع وثيقة PRD إذا كان الذكاء الاصطناعي هو من صاغها؟</strong>
    النماذج اللغوية بارعة في كتابة نصوص أنيقة ومتدفقة، ولكنها تخفي أحياناً <strong>تناقضات جوهرية</strong> وثغرات منطقية خطيرة:
  </p>
  <ul>
    <li><strong>تناقض القواعد:</strong> قد تنص الوثيقة في قسم القواعد على أن اعتماد مسؤول المستودع إلزامي قبل تسليم أي معدة، بينما تذكر في قسم الشاشات أن الطالب يستلم المعدة فوراً!</li>
    <li><strong>ثغرات الصلاحيات:</strong> إغفال تحديد ما إذا كان الموظف العادي يستطيع تعديل حالة معدة تالفة أم أن ذلك مقصور على المشرف.</li>
    <li><strong>تضخم النطاق (Scope Creep):</strong> تسلل ميزات معقدة (مثل بوابات الدفع الإلكتروني) إلى الـ MVP دون اعتماد في المقابلة.</li>
    <li><strong>متطلبات غير قابلة للاختبار:</strong> عبارات فضفاضة مثل «يجب أن يكون النظام سريعاً جداً وسهل الاستخدام» بدلاً من أرقام محددة قابلة للقياس.</li>
  </ul>

  <section class="callout note" aria-labelledby="prd-measurable-performance">
    <h4 id="prd-measurable-performance">مثال: كيف تراجع جملة «البحث لازم يكون سريع»؟</h4>
    <p>في مشروع BorrowHub التعليمي، افترض أن الفريق يقترح معيارًا للبحث عن معدّة. الأرقام التالية للتدريب، وليست وعدًا للمستخدمين أو قرارًا تستخدمه في مشروعك دون موافقة.</p>
    <ul class="list-disc space-y-2 ps-5">
      <li><strong>ما الذي نقيسه؟</strong> من إرسال البحث إلى ظهور النتائج الصحيحة على الشاشة، لا إلى مجرد وصول ردّ الخادم. حدّ المحاولة ٥ ثوانٍ؛ الأخطاء والنتائج الخاطئة وتجاوز الحد تُسجّل كمحاولات فاشلة.</li>
      <li><strong>في أي ظروف؟</strong> ١٠٠ محاولة بحد أقصى ١٠ عمليات بحث متزامنة، على نسخة الاختبار، مع ١٠٠٠ معدّة وبيانات وشروط بدء ثابتة. سجّل النسخة والجهاز والشبكة حتى يقدر زميلك يعيد التحقق.</li>
      <li><strong>متى نقبل المتطلب المقترح؟</strong> في <code dir="ltr">NFR-001</code>، تظهر النتائج الصحيحة خلال ثانيتين في ٩٥ محاولة على الأقل من أصل ١٠٠، وتفشل محاولتان على الأكثر. الشرطان مطلوبان معًا؛ لا تحذف المحاولات الفاشلة من المقام.</li>
    </ul>
    <dl class="mt-3 space-y-2">
      <div><dt class="font-bold">تشغيل أ: ٩٤ سريعة، ٤ بطيئة، ٢ فاشلة</dt><dd>لا يمر. عدد المحاولات الفاشلة مقبول لكن عدد النتائج الصحيحة ضمن الزمن أقل من ٩٥.</dd></div>
      <div><dt class="font-bold">تشغيل ب: ٩٦ سريعة، ٠ بطيئة، ٤ فاشلة</dt><dd>لا يمر. السرعة تحقق الشرط لكن الأخطاء تتجاوز الحد.</dd></div>
      <div><dt class="font-bold">تشغيل ج: ٩٥ سريعة، ٣ بطيئة، ٢ فاشلة</dt><dd>يمر في هذه التجربة فقط. لا يعني أن البحث سيحافظ على النتيجة مع حمل أو جهاز مختلف.</dd></div>
    </dl>
    <p><strong>مش نفس مؤشر النجاح:</strong> سرعة ظهور النتائج شرط يمكن اختباره قبل الإطلاق. نسبة الطلاب الذين وجدوا المعدّة التي يريدونها مؤشر استخدام يحتاج قياسًا مع طلاب فعليين بعد التجربة. سجّل المتطلب بوصفه مقترحًا في <code dir="ltr">docs/PRD_REVIEW.md</code> إذا لم يوافق صاحب القرار بعد.</p>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="prd-acceptance-local-lab">
    <h4 id="prd-acceptance-local-lab" class="text-lg font-black">مختبر محلي: احسب نتيجة شرط البحث من السجل الكامل</h4>
    <p class="mt-2 leading-7">حوّل معيار <bdi dir="ltr">NFR-001</bdi> المقترح أعلاه إلى مراجعة عددية. نفترض للتدريب أن معرّفات المحاولات من 1 إلى 100، وأن القياس بالميلي ثانية من إرسال البحث حتى ظهور النتيجة الصحيحة؛ عند 2000 تُحسب سريعة، وعند 2001 و5000 تُحسب بطيئة إن كانت صحيحة، وبعد 5000 تُحسب فاشلة. رد خاطئ سريع يُحسب فشلًا وليس نتيجة سريعة. الخطأ الموثّق بلا زمن نتيجة فاشلة أيضًا.</p>
    <p class="mt-2 leading-7">انسخ المقطع الكامل إلى ملف تدريبي جديد <bdi dir="ltr"><code>prd_acceptance_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python prd_acceptance_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). يولّد الكود سجلات اصطناعية في الذاكرة؛ لا يقيس زمن أي طلب فعلي، ولا يشغّل متصفحًا أو خادمًا أو وكيلًا. علامة <bdi dir="ltr">scope_ok</bdi> مدخل تدريبي مفترض وليست فحصًا فعليًا للحمل أو الجهاز أو الشبكة. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يعني اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · prd_acceptance_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر معيار PRD">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Synthetic outcomes for a proposed training criterion.
FAST = (True, 2000)
SLOW = (True, 2001)
AT_LIMIT = (True, 5000)
OVER_LIMIT = (True, 5001)
WRONG = (False, 20)
ERROR = (False, None)

def numbered(*groups):
    values = [value for count, value in groups for _ in range(count)]
    return [(i, ok, ms) for i, (ok, ms) in enumerate(values, 1)]

def review(rows, scope_ok):
    # These are normalized synthetic rows: (attempt ID, correctness, ms).
    if not isinstance(rows, list) or any(
        not isinstance(row, tuple) or len(row) != 3 for row in rows
    ):
        return ("invalid-records", None)
    ids = [i for i, _, _ in rows]
    if any(type(i) is not int for i in ids):
        return ("invalid-ids", None)
    if len(ids) != len(set(ids)) or not set(ids).issubset(range(1, 101)):
        return ("invalid-ids", None)
    fast = slow = failed = unknown = 0
    for _, correct, ms in rows:
        # An absent time on a documented error is allowed, but a supplied
        # malformed measurement cannot count as an observed outcome here.
        if ms is not None and (type(ms) is not int or ms &lt; 0):
            unknown += 1
        elif correct is False:
            failed += 1
        elif correct is not True or ms is None:
            unknown += 1
        elif ms &gt; 5000:
            failed += 1
        elif ms &lt;= 2000:
            fast += 1
        else:
            slow += 1
    unknown += 100 - len(rows)
    counts = (fast, slow, failed, unknown)
    if scope_ok is not True:
        return ("conditions-unconfirmed", counts)
    if unknown:
        # This protocol requires all 100 outcomes before a verdict.
        return ("incomplete-records", counts)
    verdict = "criterion-met" if fast &gt;= 95 and failed &lt;= 2 else "criterion-not-met"
    return (verdict, counts)

valid = numbered((95, FAST), (2, SLOW), (1, AT_LIMIT),
                 (1, OVER_LIMIT), (1, ERROR))
cases = [
    ("A", numbered((94, FAST), (4, SLOW), (2, ERROR)), True,
     ("criterion-not-met", (94, 4, 2, 0))),
    ("B", numbered((96, FAST), (4, ERROR)), True,
     ("criterion-not-met", (96, 0, 4, 0))),
    ("C boundaries", valid, True,
     ("criterion-met", (95, 3, 2, 0))),
    ("Fast wrong result", numbered((94, FAST), (3, SLOW),
                                  (1, WRONG), (2, ERROR)), True,
     ("criterion-not-met", (94, 3, 3, 0))),
    ("Missing last outcomes", valid[:-2], True,
     ("incomplete-records", (95, 3, 0, 2))),
    ("Unknown time", numbered((95, FAST), (3, SLOW),
                              (1, ERROR), (1, (True, None))), True,
     ("incomplete-records", (95, 3, 1, 1))),
    ("Duplicate attempt ID", valid[:-1] + [valid[0]], True,
     ("invalid-ids", None)),
    ("Different conditions", valid, False,
     ("conditions-unconfirmed", (95, 3, 2, 0))),
    ("Boolean attempt ID", [(True, True, 2000)] + valid[1:], True,
     ("invalid-ids", None)),
    ("Float attempt ID", [(1.0, True, 2000)] + valid[1:], True,
     ("invalid-ids", None)),
    ("Text attempt ID", [("1", True, 2000)] + valid[1:], True,
     ("invalid-ids", None)),
    ("List attempt ID", [([1], True, 2000)] + valid[1:], True,
     ("invalid-ids", None)),
    ("Missing records", None, True, ("invalid-records", None)),
    ("Truncated row", valid[:-1] + [(100, False)], True,
     ("invalid-records", None)),
    ("Negative error time", valid[:-1] + [(100, False, -1)], True,
     ("incomplete-records", (95, 3, 1, 1))),
    ("Float error time", valid[:-1] + [(100, False, 2.5)], True,
     ("incomplete-records", (95, 3, 1, 1))),
    ("Boolean time", valid[:-1] + [(100, True, True)], True,
     ("incomplete-records", (95, 3, 1, 1))),
    ("Numeric correctness", valid[:-1] + [(100, 1, 20)], True,
     ("incomplete-records", (95, 3, 1, 1))),
    ("Text conditions", valid, "false",
     ("conditions-unconfirmed", (95, 3, 2, 0))),
    ("Numeric conditions", valid, 1,
     ("conditions-unconfirmed", (95, 3, 2, 0))),
    ("Missing conditions", valid, None,
     ("conditions-unconfirmed", (95, 3, 2, 0))),
]
for name, rows, scope_ok, expected in cases:
    result = review(rows, scope_ok)
    assert result == expected, (name, result, expected)
    print(name, *result, "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع:</strong> النتائج أ وب لا تحقق الشرطين معًا. ج يحقق الحساب للسجل التدريبي المحدد؛ لاحظ انقطاع العدّ بالضبط عند 2000 و5000. الخطأ السريع لا يُحسب نجاحًا. عند غياب محاولتين لا تكتب «صفر فشل من 100»؛ المعروفة 98 والمجهولة 2، وحسب بروتوكول المثال لا نعطي حكم قبول نهائي قبل اكتمال السجل. مع زمن غير معلوم أو معرّف مكرر أو ظروف غير مؤكدة أظهر العائق ولا تغيّر المقام.</p>
    <p class="mt-2 leading-7"><strong>صحة السجل قبل الحكم:</strong> في هذا العقد التدريبي، معرّف المحاولة عدد صحيح فعلي من 1 إلى 100 (ليس نصًا أو قيمة Boolean أو عددًا عشريًا)، والسجل قائمة من ثلاثيات. إذا كانت بنية السجل أو المعرّفات غير صالحة، فلا نخترع أعدادًا. الخطأ الموثّق مع زمن غائب يظل فشلًا؛ أما الزمن الموجود لكنه سالب أو عشري أو Boolean فلا يصلح دليلًا بهذا العقد، فنعدّ المحاولة مجهولة حتى تُراجع. لا يعني الرقم 1 أو النص <bdi dir="ltr"><code>"false"</code></bdi> تأكيد ظروف القياس؛ يلزم <bdi dir="ltr"><code>True</code></bdi> فعلية في العينة. الحالات الـ13 الإضافية تبيّن متى نحتفظ بالأعداد دون إعلان قبول. في مشروعك تحقق من المصدر وطريقة القياس واتفق على تطبيع بياناته قبل تصنيفها، ولا تحوّل فساد السجل إلى نجاح أو فشل مختلق.</p>
    <p class="mt-2 leading-7">ترتيب الأعداد في الناتج: سريعة صحيحة، بطيئة صحيحة، فاشلة، غير معلومة. نتيجة <bdi dir="ltr">criterion-met</bdi> مجرد مطابقة حسابية لمدخلات اصطناعية؛ كل الحالات <bdi dir="ltr">product-test=not-run</bdi>. في <bdi dir="ltr"><code>docs/PRD_REVIEW.md</code></bdi> وثّق المعيار ومصدر اعتماده وظروف القياس وطريقة عدّ المحاولات أو السؤال المفتوح قبل التنفيذ. في تقرير الاختبار سجّل ما قسته فعلًا على النسخة المحددة، ولا تستنتج رضا المستخدم من هذه الأرقام.</p>
    <p class="mt-2"><a href="#prd-measurable-performance" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى تعريف المعيار قبل تشغيل المختبر</a></p>
    <!-- reader-example-return:prd-acceptance-local-lab -->
  </section>

  <div class="callout note">
    <p><strong>لا تفرض عددًا من المشكلات:</strong> مثال افتراضي: راجع الوكيل 3 أقسام من PRD تدريبي؛ وجد تعارضًا واحدًا في قواعد الاعتماد، ولم يجد مشكلة في القسمين الآخرين ضمن ما قرأه. لم يقرأ مرجع الصلاحيات. التقرير الصادق: تعارض واحد مدعوم، قسمان بلا ملاحظة ضمن نطاق المراجعة، ومرجع الصلاحيات لم يُفحص. لا يختلق أربع مشكلات ليكمل العدد، ولا يعلن أن كامل الوثيقة سليمة. اطلب المرجع المسموح ثم أكمل المقارنة وسجّل نسخته.</p>
  </div>

  <!-- PROMPT 03: PRD REVIEW -->
  <div class="code-container">
    <div class="code-header">
      <span class="code-lang">PROMPT 03 — PRD Review (المعتمد في مكتبة البرومبتات)</span>
      <button class="copy-btn" type="button" title="نسخ البرومبت">نسخ البرومبت</button>
    </div>
    <pre class="code-content"><code>Act as a critical Product Requirements Reviewer.
Read docs/PRD.md and accessible approved decision references.
Review ambiguity, contradictory rules, missing permissions, unverifiable
requirements, oversized MVP, and missing edge/error cases.
Report the actual findings; do not invent issues or impose a minimum count.
List reviewed sections and references with their versions, and separately
list missing, inaccessible or unreviewed sources with the next check needed.
For each finding show location, supporting text or decision ID, risk,
suggested correction, and whether stakeholder approval is needed.
Separate confirmed contradictions, open questions and wording improvements.
If no issue is found in a reviewed area, say so within that scope;
do not claim unreviewed areas passed or that the product was tested.
Do not modify the PRD automatically. Explain findings in Arabic.</code></pre>
  </div>

  <div class="callout tip">
    <div class="callout-header">
      <span class="callout-icon">📋</span>
      <span>مخرج المراجعة: تقرير docs/PRD_REVIEW.md</span>
    </div>
    <p>
      ينشئ الطالب ملف <code>docs/PRD_REVIEW.md</code> يضم جدولاً بالمشكلات المكتشفة، ودرجة خطورتها (مرتفعة/متوسطة/منخفضة)، والقرار التصحيحي الذي اعتمده، ثم يعكس التصحيحات المعتمدة فقط في <code>docs/PRD.md</code> ويعيد مراجعتها قبل البدء بكتابة مواصفات السلوك (SRS). إذا لم تظهر ملاحظة، يوثّق نطاق الفحص بدل اختلاقها؛ وما لم يُفحص يبقى ظاهرًا في التقرير.
    </p>
    <p>إذا كنت متصلًا، افتح <a href="/templates#starter-prd-review">مسودة تقرير مراجعة PRD</a> للنسخ. اترك القرار غير المحسوم مفتوحًا بدل كتابة التصحيح كأنه معتمد.</p>
  </div>
</section>
`;

/* =========================================================================
 * TOPIC 04: SRS (مواصفات متطلبات النظام وتوصيف السلوك)
 * ========================================================================= */
export const topic04SrsHtml = `
<section id="topic-w2-04-srs" class="topic-section">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 04</span>
    <span class="step-pill">هندسة النظام والتحقق</span>
  </div>

  <div class="step-header">
    <div class="step-title-wrap">
      <h2 class="step-title">مواصفات متطلبات النظام (SRS) وتوصيف السلوك ومعايير القبول</h2>
      <div class="step-subtitle">تفكيك متطلبات PRD إلى سلوك تقني، وحالات استثناء وأخطاء، ومعايير Given/When/Then القابلة للاختبار</div>
    </div>
  </div>

  <!-- 1. PRD vs SRS -->
  <h3>1. الفرق الجوهري بين وثيقة PRD ومواصفات SRS</h3>
  <p>
    يقع العديد من المطورين في خطأ الخلط بين PRD وSRS، أو إهمال إحداهما. يوضح الجدول التالي الفارق الحاسم بينهما:
  </p>

  <div class="table-container">
    <table class="data-table">
      <thead>
        <tr>
          <th>وجه المقارنة</th>
          <th>وثيقة متطلبات المنتج (PRD)</th>
          <th>مواصفات متطلبات النظام (SRS)</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td><strong>السؤال الجوهري</strong></td>
          <td>ماذا نبني، ولماذا، ولمن؟</td>
          <td>كيف يتصرف النظام تقنياً في كل خطوة، وكيف نتحقق من صحته؟</td>
        </tr>
        <tr>
          <td><strong>الجمهور المستهدف</strong></td>
          <td>أصحاب المصلحة، مدير المنتج، المصممون، والمطورون.</td>
          <td>مهندسو البرمجيات، مهندسو الاختبار (QA)، ومصممو البنية التحتية.</td>
        </tr>
        <tr>
          <td><strong>مستوى التفصيل</strong></td>
          <td>وصف احتياج المستخدم وقيمة الميزة وحدود النطاق.</td>
          <td>شروط التحقق الدقيقة، تغيير الحالات، رسائل الأخطاء، والاستثناءات.</td>
        </tr>
        <tr>
          <td><strong>مثال تعليمي افتراضي (BorrowHub)</strong></td>
          <td><em>«يستطيع الطالب المؤهل تقديم طلب استعارة لمعدة متاحة.»</em></td>
          <td>
            <em>«يستقبل النظام الطلب، ويتحقق من: 1) مصادقة الجلسة، 2) عدد طلبات الطالب النشطة &lt; 2، 3) حالة المعدة = <code>AVAILABLE</code>. عند التحقق: يُنشئ سجلاً بحالة <code dir="ltr">PENDING_REVIEW</code> ويحجز المعدة مؤقتاً، وإلا يُرجع كود الخطأ المناسب ورسالة عربية توضيحية.»</em>
          </td>
        </tr>
      </tbody>
    </table>
  </div>

  <!-- 2. System Behavior Decomposition -->
  <h3>2. تفكيك المتطلب الوظيفي إلى سلوك نظام محدد</h3>
  <p>
    لكل متطلب وظيفي معتمد في PRD (مثل <code>FR-001</code>)، يقوم مهندس النظام بتفكيكه إلى أربعة عناصر تقنية داخل <code>docs/SRS.md</code>:
  </p>
  <ol>
    <li><strong>الشروط المسبقة (Preconditions):</strong> ما الحالة الإلزامية للنظام والمستخدم قبل بدء تنفيذ العملية؟ (مثال: وجود حساب نشط غير موقوف).</li>
    <li><strong>شروط التحقق من المدخلات (Input Validation &amp; Business Rules):</strong> القواعد الإلزامية لصحة البيانات (مثال: تاريخ الإرجاع لا يتجاوز 10 أيام من تاريخ الطلب).</li>
    <li><strong>تغيّر حالة الكيان (State Transitions):</strong> ما هي الحالة الجديدة للسجل في قاعدة البيانات؟ (مثال: تحول حالة الطلب من <code>DRAFT</code> إلى <code>PENDING_REVIEW</code>).</li>
    <li><strong>الاستجابة والمخرجات (System Output &amp; Feedback):</strong> ما الذي يُعرض للمستخدم فور إتمام العملية وما هي البيانات المسترجعة؟</li>
  </ol>

  <!-- 3. Error Handling and Edge Cases -->
  <h3>3. هندسة حالات الخطأ والحالات الحدية (Error States &amp; Edge Cases)</h3>
  <p>
    النظام البرمجي القوي لا يُعرف بكيفية عمله في مسار النجاح فقط (Happy Path)، بل بطريقة صموده ومعالجته الواضحة لحالات الفشل دون اختراع قواعد عشوائية:
  </p>
  <ul>
    <li><strong>أخطاء التحقق (Validation Failures):</strong> يجب تحديد نص رسالة الخطأ للمستخدم وحقل الإدخال المعني، مثل: <em>«لا يمكن تحديد تاريخ إرجاع أطول من 10 أيام»</em>.</li>
    <li><strong>تعارض التزامن (Concurrency / Race Conditions):</strong> إذا عالج النظام طلبين متداخلين على الوحدة الأخيرة، يجب ألا يحجزها مرتين. هذا الشرط لا يحدد أي طالب يفوز؛ إذا كانت أولوية الوصول مطلوبة، سجّلها كقرار منتج منفصل بدل افتراضها هنا.</li>
    <li><strong>منع التكرار (Idempotency):</strong> حماية النظام من الضغط المتكرر السريع على زر «إرسال الطلب»، لضمان عدم إنشاء طلبات مكررة في قاعدة البيانات.</li>
  </ul>

  <!-- 4. Given / When / Then Standard -->
  <h3>4. المعيار الصارم لمعايير القبول: صيغة Given / When / Then</h3>
  <p>
    استخدم Given / When / Then لذكر حالة البداية والفعل والنتيجة القابلة للملاحظة. الأرقام والحالات أدناه جزء من مثال BorrowHub الافتراضي، وليست قواعد تُنقل إلى مشروعك دون قرار.
  </p>

  <div class="card-inner" style="background: var(--bg-card); border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 1.25rem; margin: 1rem 0;">
    <h4 style="color: var(--brand-primary); margin-bottom: 0.75rem;">ثلاث حالات في مثال الاستعارة</h4>
    
    <div style="background: var(--bg-surface); padding: 0.85rem 1.25rem; border-right: 4px solid #10b981; border-radius: 4px; margin-bottom: 0.75rem; font-size: 0.92rem; line-height: 1.8;">
      <strong>1. المسار الناجح (Happy Path Scenario):</strong><br>
      <strong>Given:</strong> طالب مسجل دخوله بحساب معتمد، ويمتلك طلباً نشطاً واحداً فقط، ومعدة مطلوبة متوفرة في المستودع.<br>
      <strong>When:</strong> يقدم الطالب طلب استعارة للمعدة لمدة 5 أيام.<br>
      <strong>Then:</strong> يقبل النظام الطلب، ويحدد حالته <code>PENDING_REVIEW</code>، ويحجز المعدة مؤقتاً، ويظهر للطالب رسالة تأكيد تتضمن رقم الطلب.
    </div>

    <div style="background: var(--bg-surface); padding: 0.85rem 1.25rem; border-right: 4px solid #f59e0b; border-radius: 4px; margin-bottom: 0.75rem; font-size: 0.92rem; line-height: 1.8;">
      <strong>2. مسار تجاوز الحد الأقصى (Validation Rejection):</strong><br>
      <strong>Given:</strong> طالب يمتلك حالياً طلبين نشطين بحالة <code>APPROVED</code> أو <code>ISSUED</code>.<br>
      <strong>When:</strong> يحاول الطالب إرسال طلب استعارة لمعدة جديدة.<br>
      <strong>Then:</strong> يرفض النظام العملية فوراً قبل إنشاء أي سجل، ويعرض تنبيهاً صريحاً: <em>«عذراً، لقد بلغت الحد الأقصى للاستعارة المتزامنة (طلبين). يرجى إرجاع إحدى المعدات أولاً»</em>.
    </div>

    <section class="callout note" aria-labelledby="srs-last-unit-example">
      <h4 id="srs-last-unit-example">مثال: هل المشكلة صفحة قديمة أم طلبان متزامنان؟</h4>
      <ol class="list-decimal space-y-3 ps-5">
        <li>
          <strong>صفحة قديمة، طلبان متعاقبان.</strong><br>
          <strong>Given:</strong> طالب فتح صفحة المعدة وهي متاحة، ثم حُجزت الوحدة الأخيرة قبل أن يرسل طلبه.<br>
          <strong>When:</strong> يرسل الطالب طلبه من الصفحة التي بقيت مفتوحة.<br>
          <strong>Then:</strong> يعتمد النظام على التوفّر الحالي، لا الحالة الظاهرة في الصفحة؛ يعرض «لم تعد هذه المعدة متوفرة» ولا ينشئ طلب استعارة جديدًا.
        </li>
        <li>
          <strong>طلبان متزامنان، وحدة أخيرة.</strong><br>
          <strong>Given:</strong> وحدة واحدة متاحة وطالبان طلباهما صالحان، ولا يوجد عطل آخر في هذا الاختبار.<br>
          <strong>When:</strong> يتداخل تنفيذ الطلبين قبل انتهاء عملية الحجز لأيٍّ منهما.<br>
          <strong>Then:</strong> ينجح طلب واحد فقط ويحمل حالة <code dir="ltr">PENDING_REVIEW</code> مع حجز واحد. يحصل الآخر على رفض واضح بسبب نفاد التوفّر، بلا طلب استعارة إضافي. لا يشترط الاختبار فوز طالب بعينه.
        </li>
      </ol>
      <p><strong>شو بتثبت؟</strong> نجاح الحالة الأولى يثبت التعامل مع عرض قديم، لكنه لا يثبت سلامة التزامن. في الثانية تحقّق من الردّين ومن بقاء حجز واحد في السجل بعد انتهاء العمليتين، مش من ترتيب وصول الردود.</p>
    <!-- reader-example-return:srs-last-unit-example -->
    </section>
  </div>

  <!-- 5. SRS Prompt -->
  <section aria-labelledby="srs-trace-evidence-title" class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5">
    <h4 id="srs-trace-evidence-title" class="text-lg font-black">من قرار المتطلبات إلى اختبار تقدر تراجعه</h4>
    <p class="mt-2 leading-7">في مثال BorrowHub التعليمي، بدنا نتتبّع حالة رفض طلب إعارة ثالث. المعرّفات هون أمثلة للربط، مش ترقيم لازم تنقله لمشروعك.</p>
    <ol class="mt-3 grid gap-3 sm:grid-cols-3">
      <li class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <p class="font-bold">١. ليش في هالقاعدة؟</p>
        <p class="mt-2 text-sm leading-7"><bdi dir="ltr">DEC-EX-03 → BR-EX-01</bdi>: القرار والمصدر في PRD يحددوا سقف طلبين نشطين.</p>
      </li>
      <li class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <p class="font-bold">٢. شو لازم يصير؟</p>
        <p class="mt-2 text-sm leading-7"><bdi dir="ltr">SRS-EX-01 → AC-EX-01B</bdi>: إذا للطالب طلبان نشطان وأرسل ثالثًا، يرى سبب الرفض ولا ينشأ طلب إضافي.</p>
      </li>
      <li class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <p class="font-bold">٣. شو الدليل؟</p>
        <p class="mt-2 text-sm leading-7"><bdi dir="ltr">TEST-EX-01B</bdi>: جهّز طلبين في قاعدة اختبار، وافحص الرسالة وعدّ الطلبات قبل وبعد. <strong>النتيجة هنا: لم يُشغّل.</strong></p>
      </li>
    </ol>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-11 cursor-pointer py-2 font-bold">ليش ما نضيف تنبيه للإدارة بنفس المعيار؟</summary>
      <p class="leading-7">ما في قرار معتمد عن إرسال تنبيه. سجّله كسؤال مفتوح، مش كشرط لازم يمر بالاختبار. وإذا تغيّر قرار الحدّ، راجع المعيار والحالة المرتبطة بنفس المعرّف بدل إعادة ترقيم الوثيقة كلها.</p>
    </details>
    <div class="code-container my-4" dir="ltr">
      <div class="code-header">
        <span class="code-lang">Markdown · صف تتبّع فارغ</span>
        <button class="copy-btn" type="button" aria-label="نسخ صف تتبع المتطلب إلى الاختبار">نسخ</button>
      </div>
      <pre class="code-content"><code>| قرار أو مصدر PRD | متطلب SRS | معيار قبول | معرّف الاختبار | آخر نتيجة ودليل |
| --- | --- | --- | --- | --- |
| [رابط أو ID] | [ID] | [ID] | [ID أو لم يُكتب] | لم يُشغّل — [السبب أو الدليل عند التشغيل] |</code></pre>
    </div>
    <p class="text-sm leading-7">انسخ الصف لقسم التتبّع في <code dir="ltr">docs/SRS.md</code>. بعد تشغيل الاختبار، اربطه بنتيجة مفصّلة بدل وضع «نجح» على السطر بدون دليل.</p>
    <p class="no-print mt-2 text-sm leading-7">صف التتبّع بيوصلك للحالة، بس سجلّ الاختبار هو اللي فيه المحاولة والنتيجة. إذا عندك اتصال، افتح المسودة الفارغة واربط معرّف الحالة ومعيارها؛ اترك النتيجة «لم يُشغّل» لحد ما تجرّبها.</p>
    <a href="/templates#starter-test-results" class="no-print mt-2 inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح مسودة سجلّ نتيجة الاختبار</a>
    <!-- reader-example-return:srs-trace-evidence-title -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="srs-active-limit-local-lab">
    <h4 id="srs-active-limit-local-lab" class="text-lg font-black">مختبر محلي: اختبر حد الطلبين والرفض بدون تغيير السجل</h4>
    <p class="mt-2 leading-7">نطبّق جزءًا واحدًا من <bdi dir="ltr">BR-EX-01 → SRS-EX-01 → AC-EX-01B</bdi> أعلاه: في BorrowHub الافتراضي الحدّ طلبان نشطان. نفترض لجميع الحالات حسابًا مؤهلًا ومعدة متاحة وطلبًا صالحًا جديدًا، حتى يكون المتغيّر الوحيد هو عدد الطلبات النشطة قبل الإرسال. حالة وجود ثلاثة طلبات في البداية بيانات تدريب غير معتادة؛ لا نفترض حذفها أو نغيّرها تلقائيًا.</p>
    <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7">
      <li><strong>Given:</strong> سجّل معرّفات الطلبات النشطة وحالاتها قبل الطلب (0، 1، 2، 3).</li>
      <li><strong>When:</strong> يرسل الطالب طلبًا واحدًا جديدًا؛ نفّذ الحالة من نفس بيانات البداية المحددة.</li>
      <li><strong>Then:</strong> قبل الحد، استجابة تأكيد وسجل إضافي واحد بمعرّف الطلب الجديد وحالة <bdi dir="ltr">PENDING_REVIEW</bdi>. عند الحد أو فوقه، رمز رفض مناسب للحد ونفس السجل تمامًا، بما فيه معرّفات وحالات الطلبات القديمة.</li>
    </ol>
    <p class="mt-2 leading-7">انسخ الكود إلى ملف تدريبي جديد <bdi dir="ltr"><code>srs_active_limit_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python srs_active_limit_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). هذا نموذج مصغّر بصفوف اصطناعية في الذاكرة، و<code dir="ltr">LIMIT_REACHED</code> رمز تدريبي وليس عقد API معتمدًا. لا يستخدم قاعدة بيانات ولا يحسب جميع حالات النشاط ولا يحجز معدات حقيقية. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يعني اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · srs_active_limit_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر حد الطلبات SRS">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Isolated synthetic model: only the active-request limit.
A = ("loan-1", "APPROVED")
B = ("loan-2", "ISSUED")
C = ("loan-3", "APPROVED")
NEW = ("new-request", "PENDING_REVIEW")

def submit(active_rows):
    if len(active_rows) &gt;= 2:
        return ("LIMIT_REACHED", active_rows)
    return ("SUBMITTED", active_rows + (NEW,))

# Expected outcomes are defined independently of the function.
cases = [
    ("zero", (), ("SUBMITTED", (NEW,))),
    ("one", (A,), ("SUBMITTED", (A, NEW))),
    ("at-limit", (A, B), ("LIMIT_REACHED", (A, B))),
    ("above-limit", (A, B, C), ("LIMIT_REACHED", (A, B, C))),
]

for name, before, (expected_reply, expected_rows) in cases:
    reply, after = submit(before)
    assert reply == expected_reply, (name, "response")
    assert after == expected_rows, (name, "records")
    print(name, reply, len(before), len(after), "product-test=not-run")


# A second training fixture: each row has a request ID, owner and state.
# The activity definitions below are hypothetical, not BorrowHub policy.
def submit_by_owner(rows, owner, activity):
    own = [state for _, who, state in rows if who == owner]
    if any(type(activity.get(state)) is not bool for state in own):
        return "RULE_UNCONFIRMED", None, rows
    count = sum(activity.get(state, False) for state in own)
    if count &gt;= 2:
        return "LIMIT_REACHED", count, rows
    new = ("new-scoped-request", owner, "PENDING_REVIEW")
    return "SUBMITTED", count, rows + (new,)


# Explicit alternative definitions for this exercise only.
base_rule = {"APPROVED": True, "ISSUED": True, "CLOSED": False}
count_pending = {**base_rule, "PENDING_REVIEW": True}
ignore_pending = {**base_rule, "PENDING_REVIEW": False}
mixed = (("L1", "S1", "APPROVED"), ("L2", "S2", "ISSUED"),
         ("L3", "S2", "PENDING_REVIEW"), ("L4", "S1", "CLOSED"))
pending = (("L1", "S1", "APPROVED"), ("L5", "S1", "PENDING_REVIEW"))
other_unknown = (("L4", "S1", "CLOSED"), ("L6", "S2", "REVIEW_X"))
own_unknown = (("L1", "S1", "APPROVED"), ("L7", "S1", "REVIEW_X"))
created = ("new-scoped-request", "S1", "PENDING_REVIEW")

scoped_cases = [
    ("Separate owners", mixed, count_pending,
     ("SUBMITTED", 1, mixed + (created,))),
    ("Pending counts", pending, count_pending,
     ("LIMIT_REACHED", 2, pending)),
    ("Pending excluded", pending, ignore_pending,
     ("SUBMITTED", 1, pending + (created,))),
    ("Pending undecided", pending, base_rule,
     ("RULE_UNCONFIRMED", None, pending)),
    ("Other owner unknown", other_unknown, count_pending,
     ("SUBMITTED", 0, other_unknown + (created,))),
    ("Own state unknown", own_unknown, count_pending,
     ("RULE_UNCONFIRMED", None, own_unknown)),
]
for label, rows, activity, expected in scoped_cases:
    result = submit_by_owner(rows, "S1", activity)
    assert result == expected, (label, result, expected)
    print(label, result[0], "active-before=" + str(result[1]),
          "rows-after=" + str(len(result[2])), "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> صفر → واحد، واحد → اثنين، اثنان → اثنان (رفض)، وثلاثة → ثلاثة (رفض). غيّر في نسختك التدريبية فقط <code dir="ltr">&gt;= 2</code> إلى <code dir="ltr">&gt; 2</code> ثم أعد التشغيل: يفشل اختبار الحد بالضبط. أعد الشرط الصحيح. جرّب بدلًا من ذلك إرجاع رمز رفض صحيح مع استبدال معرّف أول طلب بمعرّف جديد؛ حتى لو بقي العدد نفسه، يجب أن يفشل فحص السجل.</p>
    <p class="mt-2 leading-7">التحقق من العدد وحده لا يكشف استبدال سجل أو تغيير حالته. والرسالة الصحيحة وحدها لا تثبت أنه لم تُجرَ كتابة خاطئة. <strong>من هم أصحاب الطلبات؟ وما تعريف نشط؟</strong> في الست حالات الإضافية نستخدم سجلات اصطناعية فيها معرّف طلب وصاحبه وحالته. طالب S1 يملك طلبًا مقبولًا وآخر مغلقًا؛ طلبا S2 لا يدخلان في حده. لنفس صفّي S1 (مقبول ومعلّق)، إذا كان القرار التدريبي يعدّ المعلّق نشطًا فالعدد 2 والرد رفض؛ إذا استبعده فالعدد 1 والرد قبول. كلا التعريفين افتراضيان، لا نحسم قاعدة BorrowHub. إذا لم يُحسم تعريف المعلّق أو حالة أخرى لصاحب الطلب، يُرجع النموذج <bdi dir="ltr">RULE_UNCONFIRMED</bdi> والعدد غير معلوم ويحفظ السجلات دون كتابة؛ هذه علامة تدريب تعني راجع القرار، مش عقد رفض API. حالة مجهولة لدى طالب آخر لا تدخل في هذا العدّ المحدود ولا تعني أن سجله سليم. قارن المعرفات والأصحاب والحالات قبل وبعد، وحدد في PRD تعريف النشاط قبل كتابة SRS. في <bdi dir="ltr"><code>docs/SRS.md</code></bdi> اربط قاعدة معتمدة بحالة تحت الحد وحالة عنده، وحدّد الرد والسجل قبل وبعد. إذا كانت القاعدة غير محسومة اتركها سؤالًا مفتوحًا. كل نتائج التدريب تُطبع معها <bdi dir="ltr">product-test=not-run</bdi>؛ لا تثبت صلاحيات التطبيق أو قاعدة البيانات أو سلامة التزامن.</p>
    <p class="mt-2"><a href="#srs-trace-evidence-title" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع إلى صف تتبّع المتطلب للاختبار</a></p>
    <!-- reader-example-return:srs-active-limit-local-lab -->
  </section>

  <section class="my-6 min-w-0 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="srs-shared-resource-overlap">
    <h4 id="srs-shared-resource-overlap" class="text-lg font-black">تدريب قبول: المحطة فاضية، بس المشرف مش متاح</h4>
    <p class="mt-2 leading-7">تخيّل ميزة مقترحة في BorrowHub لحجز موعد فحص معدّة قبل تسليمها: كل موعد يحتاج مشرف فحص ومحطة فحص. هذا عقد افتراضي للتدريب فقط، مش قاعدة BorrowHub معتمدة أو وصفًا لمشروع قائم. نفترض تحقق باقي شروط القبول، ونراجع فقط شرط تداخل حجوزات المشرف والمحطة.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <strong>المشرف مورد مستقل</strong>
        <p class="mt-1 text-sm leading-7">إذا كان المشرف نفسه مرتبطًا بموعد مؤكّد يتداخل مع الفترة المطلوبة، يُرفض الموعد حتى لو كانت محطة الفحص مختلفة.</p>
      </div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
        <strong>المحطة مورد مستقل</strong>
        <p class="mt-1 text-sm leading-7">إذا كانت المحطة نفسها محجوزة في فترة متداخلة، يُرفض الموعد حتى لو كان المشرف مختلفًا. ما بنشترط تطابق الاثنين معًا.</p>
      </div>
    </div>
    <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7">
      <p class="font-bold">حدود العقد المقترح</p>
      <ul class="mt-1 list-disc space-y-1 ps-5">
        <li>نفس اليوم ونفس التوقيت المحلي في العينة. البداية تسبق النهاية، والفترة تشمل البداية ولا تشمل النهاية؛ موعد يبدأ عند نهاية السابق لا يتداخل معه.</li>
        <li>الحالات المؤكّدة تحجز الموردين. الموعد الملغى لا يحجزهما. الحالات الأخرى، المناطق الزمنية والفترات العابرة لليوم خارج نطاق المثال وتحتاج قرارًا منفصلًا.</li>
        <li>فترة متداخلة مع موعد مؤكّد + تطابق المشرف <strong>أو</strong> المحطة يعني رفض طلب الحجز. إذا كان التطابق مع الاثنين، يُرفض كذلك. الشرط ليس تطابق الزوج فقط.</li>
      </ul>
      <p class="mt-2"><strong>مقارنة الفترتين:</strong> <bdi dir="ltr" class="block font-mono text-xs [overflow-wrap:anywhere]">newStart &lt; oldEnd &amp;&amp; oldStart &lt; newEnd</bdi> بعد التحقق من أن كل فترة صالحة. هذا تعريف مراد للعقد، مش كود خادم أو حل للتزامن.</p>
    </div>
    <h5 class="mt-4 text-base font-black">Given · لقطة الجدول قبل كل حالة</h5>
    <div class="mt-2 grid gap-2 sm:grid-cols-2" role="group" aria-label="جدول الموعدين الابتدائيين">
      <div data-overlap-baseline="A1" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6">
        <p class="font-bold"><bdi dir="ltr">A1 · CONFIRMED</bdi> · مؤكّد</p>
        <p>مشرف <bdi dir="ltr">R1</bdi>، محطة <bdi dir="ltr">K1</bdi></p>
        <p><bdi dir="ltr" class="font-mono">09:00–09:30</bdi></p>
      </div>
      <div data-overlap-baseline="A2" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6">
        <p class="font-bold"><bdi dir="ltr">A2 · CANCELLED</bdi> · ملغى</p>
        <p>مشرف <bdi dir="ltr">R3</bdi>، محطة <bdi dir="ltr">K3</bdi></p>
        <p><bdi dir="ltr" class="font-mono">09:00–09:30</bdi></p>
      </div>
    </div>
    <h5 class="mt-4 text-base font-black">When · اختبر كل طلب كحالة مستقلة</h5>
    <p class="mt-1 text-sm leading-7">كل حالة تبدأ من نفس اللقطة A1 وA2؛ لا تجمع نتائج الحالات فوق بعضها. فكّر في الرد المتوقع، أي مورد يصطدم بالموعد المؤكّد، وماذا يجب أن يبقى في سجل الحجز.</p>
    <ol class="mt-2 grid list-none gap-2 sm:grid-cols-2">
      <li data-overlap-case="C1" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6"><strong>1. نفس المشرف، محطة ثانية</strong><p><bdi dir="ltr">R1 / K2 · 09:10–09:20</bdi></p></li>
      <li data-overlap-case="C2" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6"><strong>2. مشرف ثانٍ، نفس المحطة</strong><p><bdi dir="ltr">R2 / K1 · 09:10–09:20</bdi></p></li>
      <li data-overlap-case="C3" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6"><strong>3. نفس المشرف والمحطة</strong><p><bdi dir="ltr">R1 / K1 · 09:10–09:20</bdi></p></li>
      <li data-overlap-case="C4" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6"><strong>4. كلاهما مختلف</strong><p><bdi dir="ltr">R2 / K2 · 09:10–09:20</bdi></p></li>
      <li data-overlap-case="C5" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6"><strong>5. البداية عند نهاية السابق</strong><p><bdi dir="ltr">R1 / K1 · 09:30–09:45</bdi></p></li>
      <li data-overlap-case="C6" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6"><strong>6. نفس موردَي موعد ملغى</strong><p><bdi dir="ltr">R3 / K3 · 09:10–09:20</bdi></p></li>
      <li data-overlap-case="C7" class="min-w-0 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-6"><strong>7. فترة مدتها صفر</strong><p><bdi dir="ltr">R2 / K2 · 09:30–09:30</bdi></p></li>
    </ol>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">Then · اكشف الرد المتوقع وأثره على السجل</summary>
      <ol class="mt-2 list-decimal ps-5 space-y-2 text-sm leading-7">
        <li data-overlap-answer="C1"><strong>رفض: تعارض المشرف.</strong> المحطة الثانية لا تزيل تداخل R1. المتوقع بقاء A1 وA2 دون موعد جديد.</li>
        <li data-overlap-answer="C2"><strong>رفض: تعارض المحطة.</strong> توفر R2 لا يجعل K1 متاحة. المتوقع بقاء A1 وA2 دون موعد جديد.</li>
        <li data-overlap-answer="C3"><strong>رفض: تعارض الموردين.</strong> المتوقع بقاء A1 وA2 دون موعد جديد.</li>
        <li data-overlap-answer="C4"><strong>قبول وفق العقد الافتراضي.</strong> لا تداخل على أي مورد مطلوب؛ المتوقع إضافة موعد مؤكّد واحد بـR2 وK2 والفترة المحددة دون تغيير A1 أو A2.</li>
        <li data-overlap-answer="C5"><strong>قبول عند الحد.</strong> يبدأ الموعد عند نهاية A1؛ لا يتداخلان وفق تعريف الفترة. المتوقع إضافة موعد واحد صحيح دون تغيير A1 أو A2.</li>
        <li data-overlap-answer="C6"><strong>قبول: الموعد الملغى لا يحجز المورد.</strong> المتوقع إضافة موعد واحد صحيح دون تعديل A2 الملغى.</li>
        <li data-overlap-answer="C7"><strong>رفض: مدة غير صالحة.</strong> افحص صلاحية الفترة قبل قرار التداخل؛ المتوقع بقاء A1 وA2 دون موعد جديد.</li>
      </ol>
      <p class="mt-3 leading-7"><strong>ليش شرط الزوج وحده ما بكفي؟</strong> لو تحقّقنا من تطابق المشرف والمحطة معًا بدل أي منهما، بتفلت الحالتان 1 و2 من شرط الرفض رغم وجود تعارض. نجاح الحالة 3 وحدها لا يكشف هذا العيب.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/SRS.md</code></bdi> حدّد الموارد التي تشترك في قيد واحد أو قيود مستقلة، معنى الفترة وحالات السجل التي تحجز المورد. في <bdi dir="ltr"><code>docs/TEST_RESULTS.md</code></bdi> سجّل لكل حالة المعرّفات والفترة والسجلات قبل وبعد والرد المتوقع ثم المرصود. هذه إجابات متوقعة لم تُنفّذ على تطبيق أو قاعدة؛ لا تثبت صحة الصلاحيات أو منع حالتي حجز متزامنتين. إذا كان التزامن ضمن المتطلب، اكتب حالة اختبار منفصلة لطلبين متداخلين وتحقق من الحجز الفعلي. لا تختر الفائز من عندك عندما لم يعتمد صاحب المشروع سياسة الأولوية.</p>
    <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3 text-sm leading-7" role="group" aria-label="مهمة تطبيق القاعدة في مشروعك">
      <strong>طبّقها على مشروعك قبل التنفيذ</strong>
      <p>ما المورد الذي يظهر في أكثر من شاشة أو رحلة؟ اكتب معرف المتطلب، شرط تعارض لكل مورد مستقل، مثالًا عند الحد، والسجلات التي يجب ألا تتغيّر عند الرفض. إن كان تعريف المورد أو حالته غير محسوم، دوّن السؤال بدل اختراع القاعدة. خانة النتيجة المرصودة: <strong>لم تُفحص بعد</strong>.</p>
    </div>
    <p class="mt-2"><a href="/learn/relational-erd-design#erd-postgres-overlap-proof" class="inline-flex min-h-[44px] items-center font-bold underline">تابع تطبيق شرط الموردين على PostgreSQL المضمّن</a>؛ هذه خطوة تدريبية لاحقة بفحوص متسلسلة، مش تنفيذ تطبيقك.</p>
    <div class="mt-5 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3" role="group" aria-label="تدريب فترتين على نفس المحطة">
      <h5 class="text-base font-black">تدريب إضافي: فترتان متاحتان، لكن هل هما على المحطة نفسها؟</h5>
      <p class="mt-2 text-sm leading-7">نفترض قرارًا جديدًا مستقلًا في BorrowHub الخيالي: فحص معدّة يحتاج محطّة واحدة دون تبديلها خلال فترتين متجاورتين، 10:00–10:15 و10:15–10:30. المشرف وباقي الشروط مستوفاة في هذه العينة. المتاح في كل فترة لا يعني بالضرورة أن المحطة الواحدة متاحة طوال الموعد؛ لا تجمع توفر محطات مختلفة لتصنع موعدًا واحدًا. هذا ليس امتدادًا تلقائيًا للعقد السابق أو قرارًا معتمدًا لمشروع قائم.</p>
      <p class="mt-2 text-sm leading-7"><strong>Given:</strong> لقطة ثابتة كاملة لحالتَي المحطتين K1 وK2 في الفترتين. في الرموز التالية <bdi dir="ltr">1</bdi> متاح مؤكد و<bdi dir="ltr">0</bdi> محجوز؛ الرقم الأول للفترة الأولى والثاني للفترة الثانية. ليست 0 قيمة غير معروفة. كل حالة مستقلة، دون طلبات متزامنة أو بيانات ناقصة.</p>
      <p class="mt-2 text-sm leading-7"><strong>When:</strong> يطلب الطالب موعدًا واحدًا يشمل الفترتين على نفس المحطة، لا حجزين منفصلين. توقّع مجموعة المحطات المطابقة قبل كشف الإجابة.</p>
      <ol class="mt-2 grid min-w-0 list-none gap-2 sm:grid-cols-2">
        <li data-station-pattern="10/01" class="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><strong>F1 · توفر موزع</strong><p><bdi dir="ltr">K1: 10 · K2: 01</bdi></p></li>
        <li data-station-pattern="01/10" class="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><strong>F2 · التوزيع بالعكس</strong><p><bdi dir="ltr">K1: 01 · K2: 10</bdi></p></li>
        <li data-station-pattern="11/00" class="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><strong>F3 · الأولى متاحة طوال الموعد</strong><p><bdi dir="ltr">K1: 11 · K2: 00</bdi></p></li>
        <li data-station-pattern="00/11" class="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><strong>F4 · الثانية متاحة طوال الموعد</strong><p><bdi dir="ltr">K1: 00 · K2: 11</bdi></p></li>
        <li data-station-pattern="11/11" class="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><strong>F5 · الاثنتان متاحتان</strong><p><bdi dir="ltr">K1: 11 · K2: 11</bdi></p></li>
        <li data-station-pattern="10/10" class="min-w-0 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-6"><strong>F6 · الفترة الثانية ممتلئة</strong><p><bdi dir="ltr">K1: 10 · K2: 10</bdi></p></li>
      </ol>
      <details class="mt-3 rounded-lg border border-[var(--border-color)] p-2">
        <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">Then · اكشف المحطات المطابقة وأثر الرفض المتوقع</summary>
        <ul class="mt-2 list-disc space-y-2 ps-5 text-sm leading-7">
          <li data-station-result="10/01"><strong>F1:</strong> لا محطة مطابقة. عدد المحطات المتاحة في كل فترة هو 1 و1، لكن لا تقاطع. رفض الموعد، دون إضافة أو تعديل أي حجز أو ترك حجز جزئي.</li>
          <li data-station-result="01/10"><strong>F2:</strong> لا محطة مطابقة. العدد 1 و1 أيضًا، والنتيجة رفض الموعد دون إضافة أو تعديل أي حجز أو ترك حجز جزئي.</li>
          <li data-station-result="11/00"><strong>F3:</strong> <bdi dir="ltr">K1</bdi> فقط. العدد 1 و1 نفسه، وهذه المرة توجد محطة واحدة مطابقة؛ توقّع موعدًا واحدًا على K1 يغطي الفترتين، دون تعديل الحجوزات القديمة.</li>
          <li data-station-result="00/11"><strong>F4:</strong> <bdi dir="ltr">K2</bdi> فقط. العدد 1 و1؛ توقّع موعدًا واحدًا على K2 يغطي الفترتين، دون تعديل الحجوزات القديمة.</li>
          <li data-station-result="11/11"><strong>F5:</strong> <bdi dir="ltr">K1, K2</bdi> مطابقتان. العدد 2 و2. لا تحجز المحطتين؛ اعرض الخيارين وطبّق اختيار المستخدم أو سياسة تخصيص معتمدة قبل تأكيد موعد واحد.</li>
          <li data-station-result="10/10"><strong>F6:</strong> لا محطة مطابقة. العدد 2 و0، فترفض الموعد دون إضافة أو تعديل أي حجز أو ترك حجز جزئي.</li>
        </ul>
        <p class="mt-2 text-sm leading-7">القاعدة في العينة: تقاطع معرّفات المحطات المتاحة في الفترتين، لا أصغر عدد بينهما. من 16 ترتيبًا ممكنًا للأربع قيم الثنائية، 9 تحقق وجود محطة متاحة في كل فترة، لكن 7 فقط فيها محطة واحدة على الأقل متاحة في الفترتين. الحالتان F1 وF2 هما الخطآن من الاعتماد على العدد وحده. هذه حسبة نموذج ثنائي ثابت، لا 16 طلبًا فعليًا ولا قياس أداء.</p>
      </details>
      <p class="mt-3 text-sm leading-7"><strong>دليل مشروعك:</strong> اربط معرف المتطلب بمصفوفة (المحطة، الفترة). للرفض اقرأ سجل الحجوزات قبل وبعد بما فيه أي حجز مؤقت؛ لا تكتفِ برسالة الرفض أو بقاء العدد نفسه. للقبول اقرأ معرّف المحطة ومعرّف الحجز والفترتين. اختر حالة F1 وحالة F3 بنفس العدّ المختلف المعنى. إذا تعذر تأكيد توفر إحدى الخانات، لا تفترض أنها متاحة؛ اطلب عقد الحالة المجهولة. التزامن، انتهاء الحجز المؤقت، ومصدر الوقت اختبارات منفصلة. <strong>نتيجة تنفيذ المشروع: لم تُفحص بعد.</strong></p>
    </div>
    <!-- reader-example-return:srs-shared-resource-overlap -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="srs-missing-report-proof">
    <h4 id="srs-missing-report-proof" class="text-lg font-black">مختبر قبول التقرير: صفر عمليات أم فترة لم تصل بياناتها؟</h4>
    <p class="mt-2 leading-7">نفترض متطلبًا تدريبيًا مستقلًا لتقرير عدد عمليات الفحص في مختبر افتراضي: عند اختيار أربع فترات، تظهر كلها في الشاشة وملف CSV بنفس الحالة. الصفر قيمة مقاسة. الفترة التي لم تصل أو لم تتوفر قيمة لها أو وصلت بقيمة غير صالحة تظهر «غير معروف» مع حالة تميّز السبب. العدد المقاس في عقدنا عدد صحيح غير سالب، وليس نصًا أو قيمة منطقية أو كسرًا. هذا عقد المثال لا قاعدة BorrowHub أو سياسة لمشروعك.</p>
    <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7">
      <li><strong>Given:</strong> أربع فترات تدريبية <bdi dir="ltr">09, 10, 11, 12</bdi>؛ عدد الفترة 09 صفر، و10 لم تصل، و11 عددها 3، ووصلت 12 بلا قيمة.</li>
      <li><strong>When:</strong> يقرأ المستخدم التقرير للفترات نفسها ويفتح تصديره.</li>
      <li><strong>Then:</strong> تظهر الفترات الأربع مرتبة في العرض والتصدير، وتبقى 09 صفرًا و11 ثلاثًا؛ 10 و12 غير معروفتين مع سبب مختلف، ويحتوي CSV على قيمة فارغة وحالة صريحة لهما. لا يتحول الفراغ إلى صفر ولا تختفي الفترة من أي سطح.</li>
    </ol>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>الشاشة (توقّع)</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr">09: 0 · MEASURED</bdi><br/><bdi dir="ltr">10: Unknown · MISSING</bdi><br/><bdi dir="ltr">11: 3 · MEASURED</bdi><br/><bdi dir="ltr">12: Unknown · UNAVAILABLE</bdi></p></div>
      <div class="rounded-lg border border-[var(--border-color)] p-3"><strong>CSV (توقّع)</strong><p class="mt-1 text-sm leading-7"><bdi dir="ltr">09,MEASURED,0</bdi><br/><bdi dir="ltr">10,MISSING,</bdi><br/><bdi dir="ltr">11,MEASURED,3</bdi><br/><bdi dir="ltr">12,UNAVAILABLE,</bdi></p></div>
    </div>
    <div class="mt-3 rounded-lg border border-[var(--border-color)] p-3">
      <strong>حالة إضافية: وصلنا سجل بقيمة غير صالحة</strong>
      <p class="mt-1 text-sm leading-7">لو وصلت الفترة 10 بعدد <bdi dir="ltr">-1</bdi>، ما بنعرضه كعدد عمليات ولا نحوله إلى 0. الشاشة: <bdi dir="ltr">10: Unknown · INVALID</bdi>، وملف CSV: <bdi dir="ltr">10,INVALID,</bdi>. الفترة موجودة، والقيمة مرفوضة وفق هذا العقد. لا نعاملها كأنها لم تصل. النص <bdi dir="ltr">"3"</bdi> وقيمة <bdi dir="ltr">True</bdi> والكسر ليست أعدادًا صحيحة معتمدة في هذه العينة؛ أي تحويل إلى عدد يحتاج عقدًا واضحًا قبل التقرير.</p>
    </div>
    <p class="mt-2 leading-7">انسخ الكود إلى <bdi dir="ltr"><code>srs_missing_report_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python srs_missing_report_lab.py</code></bdi> (Python 3.11+، بدون <code dir="ltr">-O</code>). يقارن تمثيلًا مصغرًا للعرض، ويولّد CSV في الذاكرة ويقرأ صفوفه بالمكتبة القياسية. لا يفتح متصفحًا أو جدول بيانات أو مستند تقرير حقيقيًا.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · srs_missing_report_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر التقرير الناقص">نسخ الكود</button></div>
      <pre class="code-content"><code># Synthetic report contract; no real readings or network.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

import csv
from io import StringIO

SLOTS = ("09", "10", "11", "12")


def canonical(readings):
    rows = []
    for slot in SLOTS:
        if slot not in readings:
            rows.append((slot, "MISSING", None))
        elif readings[slot] is None:
            rows.append((slot, "UNAVAILABLE", None))
        elif type(readings[slot]) is not int or readings[slot] &lt; 0:
            rows.append((slot, "INVALID", None))
        else:
            rows.append((slot, "MEASURED", readings[slot]))
    return rows


def screen(rows):
    return [(slot, state, "Unknown" if value is None else str(value))
            for slot, state, value in rows]


def export_csv(rows):
    buffer = StringIO(newline="")
    writer = csv.writer(buffer)
    writer.writerow(("slot", "state", "count"))
    writer.writerows((slot, state, "" if value is None else str(value))
                     for slot, state, value in rows)
    return buffer.getvalue()


cases = [
    ("mixed", {"09": 0, "11": 3, "12": None},
     [("09", "MEASURED", "0"), ("10", "MISSING", ""),
      ("11", "MEASURED", "3"), ("12", "UNAVAILABLE", "")]),
    ("all-zero", dict.fromkeys(SLOTS, 0),
     [(slot, "MEASURED", "0") for slot in SLOTS]),
    ("all-missing", {},
     [(slot, "MISSING", "") for slot in SLOTS]),
    ("unavailable", dict.fromkeys(SLOTS, None),
     [(slot, "UNAVAILABLE", "") for slot in SLOTS]),
    ("invalid-reading", {"09": 0, "10": -1, "11": True, "12": "3"},
     [("09", "MEASURED", "0"), ("10", "INVALID", ""),
      ("11", "INVALID", ""), ("12", "INVALID", "")]),
    ("invalid-and-unavailable", {"09": 1.5, "10": False, "11": None, "12": 2},
     [("09", "INVALID", ""), ("10", "INVALID", ""),
      ("11", "UNAVAILABLE", ""), ("12", "MEASURED", "2")]),
]

for name, readings, expected_csv in cases:
    rows = canonical(readings)
    # Independent expected rows preserve IDs, status and count in both views.
    expected_screen = [(slot, state, display if state == "MEASURED" else "Unknown")
                       for slot, state, display in expected_csv]
    assert screen(rows) == expected_screen, (name, "screen")
    reader = csv.reader(StringIO(export_csv(rows), newline=""))
    assert next(reader) == ["slot", "state", "count"], (name, "header")
    assert [tuple(row) for row in reader] == expected_csv, (name, "export")
    known = sum(state == "MEASURED" for _, state, _ in rows)
    invalid = sum(state == "INVALID" for _, state, _ in rows)
    print(name, f"intervals={len(rows)}", f"known={known}",
          f"unknown={len(rows) - known}", f"invalid={invalid}",
          "product-test=not-run")</code></pre>
    </div>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن الحالات الست قبل اعتماد معيار القبول</summary>
      <p class="mt-2 leading-7"><bdi dir="ltr">mixed</bdi>: أربع فترات، قيمتان معروفتان واثنتان غير معروفتين. <bdi dir="ltr">all-zero</bdi>: أربع قيم مقاسة تساوي صفرًا، ولا فترة مجهولة. <bdi dir="ltr">all-missing</bdi> و<bdi dir="ltr">unavailable</bdi>: أربع فترات مجهولة، وليست أربعة أصفار. في <bdi dir="ltr">invalid-reading</bdi> تبقى قيمة الصفر الصحيحة، والثلاث الأخرى غير معروفة بسبب INVALID. في <bdi dir="ltr">invalid-and-unavailable</bdi> هناك قيمة صحيحة وحالتان INVALID وحالة UNAVAILABLE. عدد invalid جزء من unknown، مش عدد إضافي. حتى لو بقي عدد الفترات أربعة، افحص كل معرّف وحالة وقيمة في السطحين.</p>
      <p class="mt-2 leading-7">غيّر في نسخة التدريب <bdi dir="ltr"><code>readings[slot] is None</code></bdi> إلى <bdi dir="ltr"><code>not readings[slot]</code></bdi> لترى الصفر يُعامل خطأً كمجهول. جرّب حذف صف الفترة المفقودة أو إرجاع صفر للفاقد في التصدير فقط أو إزالة شرط النوع/السالب أو دمج INVALID مع UNAVAILABLE؛ يجب أن يفشل فحص العقد حتى لو بدا العرض صحيحًا. أعد الكود الأصلي بعد كل تجربة.</p>
    </details>
    <p class="mt-3 leading-7">في <bdi dir="ltr"><code>docs/SRS.md</code></bdi> اربط كل حالة بمعرّف متطلب مصدر، وافصل قيمة صفر عن حالة غير معروفة، وحدّد سبب الغياب أو الرفض ومعنى الفراغ وشكله في كل مخرج. نفترض هنا أن المدخلات مرتبطة مسبقًا بمعرّفات الفترات بلا تكرار؛ ليست هذه معالجة كاملة لتدفق البيانات الخام أو سياسة إصلاح القيم. معرّفات الفترات ليست عدد الصفوف فقط. اختبر الشاشة والملف الحقيقيين بنفس المدخل والفترة والنسخة، وسجّل الدليل لكل منهما أو «لم يُنفّذ». نجاح هذه المقارنة المحلية لا يثبت وصول بيانات الإنتاج ولا صحة التقرير الفعلي؛ كل نتيجة هنا تحمل <bdi dir="ltr">product-test=not-run</bdi>.</p>
    <p class="mt-2"><a href="#srs-trace-evidence-title" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لصف تتبع معيار القبول</a> · <a href="/learn/relational-erd-design#erd-quantity-storage-proof" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline">راجع قيود نوع القيمة وتخزينها</a></p>
    <!-- reader-example-return:srs-missing-report-proof -->
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-5" aria-labelledby="srs-observation-case-proof">
    <h4 id="srs-observation-case-proof" class="text-lg font-black">تدريب قبول: ملاحظة جديدة أم إعادة إرسال لنفس الملاحظة؟</h4>
    <p class="mt-2 leading-7">في مختبر طباعة افتراضي، الطالب يبلغ عن خطوط تظهر على الورق من الطابعة <bdi dir="ltr">P-07</bdi>. نريد حفظ كل ملاحظة مستقلة، لكن لا نريد فتح مهمة فحص ثانية لنفس العيب بينما الأولى مفتوحة. هذه قاعدة متفق عليها داخل هذا المثال فقط، وليست ميزة معتمدة في BorrowHub.</p>
    <div class="mt-3 grid gap-2 sm:grid-cols-2">
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>هوية الملاحظة</strong><p class="mt-1 text-sm leading-7">معرّف ثابت عند إعادة إرسال نفس الطلب، مثل <bdi dir="ltr">O-11</bdi>. ملاحظة جديدة لها معرّف جديد، حتى لو كان نصها مطابقًا. حفظ الملاحظة لا يثبت وجود العيب فعليًا.</p></div>
      <div class="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"><strong>هوية مهمة الفحص</strong><p class="mt-1 text-sm leading-7">مثل <bdi dir="ltr">V-01</bdi>. في هذا التدريب تُربط الملاحظة الجديدة بالمهمة المفتوحة لنفس الطابعة ونوع العيب؛ الموظف المخوّل وحده يحسم نتيجة الفحص. بعد إغلاقها تفتح الملاحظة المستقلة الجديدة مهمة أخرى.</p></div>
    </div>
    <p class="mt-3 leading-7"><strong>Given:</strong> لا توجد ملاحظات أو مهام في البداية. كل الملاحظات أدناه مقبولة من ناحية الصلاحية والمدخلات، وتحمل نفس الطابعة ونوع العيب. افترض وصولها بالتسلسل، بلا تنفيذ متزامن.</p>
    <ol class="mt-3 list-decimal space-y-2 ps-5 text-sm leading-7">
      <li><strong>When:</strong> تصل <bdi dir="ltr">O-11</bdi> للمرة الأولى.</li>
      <li>ينقطع الرد، فتُرسل <bdi dir="ltr">O-11</bdi> مرة أخرى بنفس البيانات.</li>
      <li>تصل ملاحظة مستقلة <bdi dir="ltr">O-12</bdi> بالنص نفسه قبل أن يفحص الموظف الطابعة.</li>
      <li>يفحص الموظف المهمة ويغلقها بنتيجة «لم يظهر العيب أثناء الفحص»؛ بعدها تصل إعادة إرسال قديمة لـ <bdi dir="ltr">O-11</bdi> بنفس البيانات.</li>
      <li>تصل ملاحظة مستقلة <bdi dir="ltr">O-13</bdi> بعد الإغلاق.</li>
    </ol>
    <p class="mt-3 leading-7">قبل فتح الحل، اكتب لكل خطوة: معرّفات الملاحظات المحفوظة، ومعرّف مهمة الفحص وحالتها، وأي مهمة ترتبط بها الملاحظة. هل كل وصول جديد يعني مهمة جديدة؟ وهل تكرار النص يعني أنه نفس الحدث؟</p>
    <details class="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-2 sm:p-3">
      <summary class="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">قارن سجلات القبول المتوقعة بعد كل خطوة</summary>
      <p class="mt-2 leading-7"><strong>Then:</strong> النتائج التالية متوقعة وفق قاعدة التدريب، وليست نتائج اختبار مُنفّذ.</p>
      <ol class="mt-3 list-decimal space-y-3 ps-5 text-sm leading-7">
        <li><bdi dir="ltr">O-11 → V-01</bdi>: ملاحظة واحدة، مهمة واحدة مفتوحة وغير محققة.</li>
        <li><bdi dir="ltr">O-11 → V-01</bdi>: نفس الملاحظة ونفس المهمة؛ لا سجل جديد ولا تأكيد فحص.</li>
        <li><bdi dir="ltr">O-11, O-12 → V-01</bdi>: ملاحظتان محفوظتان ومهمة واحدة مفتوحة؛ وجود ملاحظتين ليس إثباتًا أن العيب تحقق.</li>
        <li><bdi dir="ltr">O-11, O-12 → V-01</bdi>: ملاحظتان ومهمة واحدة مغلقة؛ الإرسال القديم لا يعيد فتحها ولا ينشئ مهمة جديدة أو يغيّر نتيجة الموظف «لم يظهر العيب أثناء الفحص».</li>
        <li><bdi dir="ltr">O-11, O-12 → V-01</bdi> (مغلقة)، و<bdi dir="ltr">O-13 → V-02</bdi> (مفتوحة وغير محققة): ثلاث ملاحظات ومهمتان تاريخيًا، واحدة مفتوحة فقط.</li>
      </ol>
      <p class="mt-3 leading-7">لو فحصت عدد المهام فقط فقد يمر حذف <bdi dir="ltr">O-12</bdi> بالخطأ. ولو اعتمدت على عدد الملاحظات فقط فقد لا ترى ازدواج مهمة الفحص. قارن المعرفات والروابط وحالات المهام ونتيجة الفحص بعد كل خطوة، لا الأعداد وحدها.</p>
    </details>
    <p class="mt-3 leading-7"><strong>جرّب نفس العقد بالكود:</strong> انسخ المثال إلى <bdi dir="ltr"><code>srs_observation_case_lab.py</code></bdi> وشغّله بـ <bdi dir="ltr"><code>python srs_observation_case_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). نستخدم قاموسين فقط في الذاكرة: الأول يربط معرّف الملاحظة بمعرّف المهمة ونصها، والثاني يحفظ حالة المهمة ونتيجة الفحص. كل المدخلات لطابعة واحدة ونوع عيب واحد وبنفس النص؛ ليست خوارزمية عامة لتحديد الحالات المتشابهة.</p>
    <p class="mt-2 text-sm leading-7"><strong>قبل التشغيل:</strong> إذا كانت تأكيدات Python معطّلة بسبب <bdi dir="ltr"><code>-O</code></bdi> أو <bdi dir="ltr"><code>PYTHONOPTIMIZE</code></bdi> يتوقف الكود قبل التجربة. رسالة <bdi dir="ltr"><code>Checks not run</code></bdi> تعني «لم يُنفّذ»، لا نجاحًا.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · srs_observation_case_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر ملاحظة ومهمة الفحص">نسخ الكود</button></div>
      <pre class="code-content"><code># One synthetic printer and defect type; all actions sequential.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

observations = {}
cases = {}
TEXT = "paper streak"

def observe(event_id, text):
    if event_id in observations:
        assert observations[event_id][1] == text, "outside training fixture"
        return
    open_id = next((key for key, row in cases.items()
                    if row[0] == "OPEN"), None)
    if open_id is None:
        open_id = "V-%02d" % (len(cases) + 1)
        cases[open_id] = ("OPEN", "UNVERIFIED")
    observations[event_id] = (open_id, text)

def check(step, expected_observations, expected_cases):
    assert observations == expected_observations, (step, "observations")
    assert cases == expected_cases, (step, "cases")
    print(step, "observations=%d" % len(observations),
          "cases=%d" % len(cases), "product-test=not-run")

# Independent expected snapshots: IDs, links, text, status, result.
one = {"O-11": ("V-01", "paper streak")}
two = {"O-11": ("V-01", "paper streak"),
       "O-12": ("V-01", "paper streak")}
opened = {"V-01": ("OPEN", "UNVERIFIED")}
closed = {"V-01": ("CLOSED", "NOT_REPRODUCED")}

observe("O-11", TEXT)
check("first", one, opened)
observe("O-11", TEXT)
check("retry", one, opened)
observe("O-12", TEXT)
check("independent", two, opened)

# Simulated decision by an authorized reviewer; no real role check.
cases["V-01"] = ("CLOSED", "NOT_REPRODUCED")
check("staff-close", two, closed)
observe("O-11", TEXT)
check("closed-retry", two, closed)

observe("O-13", TEXT)
check("after-close",
      {"O-11": ("V-01", "paper streak"),
       "O-12": ("V-01", "paper streak"),
       "O-13": ("V-02", "paper streak")},
      {"V-01": ("CLOSED", "NOT_REPRODUCED"),
       "V-02": ("OPEN", "UNVERIFIED")})</code></pre>
    </div>
    <p class="mt-2 leading-7">سترى 6 نقاط تحقق: الخطوات الخمس السابقة مع نقطة مستقلة بعد قرار الموظف وقبل إعادة الإرسال المتأخرة. بدّل في نسخة التدريب فقط البحث عن المهمة المفتوحة إلى <bdi dir="ltr"><code>open_id = None</code></bdi>؛ يفشل الاختبار عند الملاحظة المستقلة. حذف فحص معرّف الملاحظة يفشل عند إعادة الإرسال بعد الإغلاق، حتى لو مرّت الإعادة الأولى. أعد النسخة الصحيحة بين المحاولات.</p>
    <p class="mt-2 leading-7">النتيجة هنا <bdi dir="ltr">product-test=not-run</bdi>: نموذج وحدة مصغّر يختبر الحالات المتسلسلة، لا تثبت نتائجه حفظًا دائمًا ولا مصادقة الموظف أو وصول الرد أو سلامة التزامن. معنى <bdi dir="ltr">NOT_REPRODUCED</bdi> نتيجة محاولة الفحص المحددة، وليس أن الطابعة سليمة دائمًا. انقل المعرفات والروابط والحالات المتوقعة إلى اختبار مشروعك، ثم اقرأ السجلات الحقيقية في بيئة اختبار معزولة قبل تسجيل النجاح.</p>
    <p class="mt-3 leading-7">في مشروعك اطلب قرارًا واضحًا عن تعريف «نفس الحالة المفتوحة»، وماذا يحدث إذا تكرر المعرّف ببيانات مختلفة، أو وصلت ملاحظتان بالتزامن. هذه أسئلة مفتوحة خارج المثال، لا نخترع إجابتها. اربط الحالات بمعرّف المتطلب في <bdi dir="ltr"><code>docs/SRS.md</code></bdi> وسجّل «لم يُنفّذ» حتى تختبر السجل والواجهة في بيئة معزولة.</p>
    <p class="mt-2"><a href="#srs-trace-evidence-title" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لصف تتبع معيار القبول</a></p>
    <!-- reader-example-return:srs-observation-case-proof -->
  </section>

  <h3>5. برومبت استخراج مواصفات السلوك ومعايير القبول (SRS Generation)</h3>
  <div class="code-container">
    <div class="code-header">
      <span class="code-lang">PROMPT — Generate SRS & Acceptance Criteria (من PRD المعتمد)</span>
      <button class="copy-btn" type="button" title="نسخ البرومبت">نسخ البرومبت</button>
    </div>
    <pre class="code-content"><code>Act as a Senior Software Systems Architect and QA Lead.
Context:
Read docs/PRD.md and docs/PRD_REVIEW.md. Use them as the single source of truth.
Do not invent new business features or change approved rules.

Task:
Transform the functional requirements (FR-xxx) and business rules (BR-xxx) from PRD into a detailed Software Requirements Specification (SRS) in docs/SRS.md.

For each functional requirement provide:
1. Requirement ID & PRD Source Traceability (e.g. SRS-001 tracing to FR-001).
2. Detailed System Behavior: preconditions, inputs, validation rules, state changes, and system response.
3. Error States & Edge Cases: specific error messages, response codes, and idempotency rules.
4. Acceptance Criteria in Given / When / Then format for applicable cases. If concurrency matters, distinguish a stale view from overlapping writes. State observable outcomes; do not invent which request has priority.

Deliverable:
Create docs/SRS.md in technical Arabic with English terms.
Ensure zero invented decisions; flag any ambiguities as Open Questions.</code></pre>
  </div>

  <div class="callout tip">
    <div class="callout-header">
      <span class="callout-icon">🎯</span>
      <span>المخرج النهائي وجاهزية الانتقال لمرحلة Git وGitHub</span>
    </div>
    <p>
      راجع <code>docs/SRS.md</code> مقابل <code>docs/PRD.md</code> وسجل القرارات. اترك ما لم يُحسم في الأسئلة المفتوحة بدل تحويله إلى قاعدة. في الدرس التالي احفظ النسخة التي راجعتها في <strong>Git</strong> محليًا؛ النشر على <strong>GitHub</strong> خطوة منفصلة.
    </p>
  </div>
</section>
`;

/* =========================================================================
 * ASSEMBLED WAVE 2 ENTRIES FOR TICKET 02
 * ========================================================================= */
export const t02Entries: TopicItem[] = [
  {
    id: 'topic-w2-02-grill-me',
    number: '02',
    slug: 'discovery-grill-me',
    title: 'استجواب الفكرة واستكشاف المتطلبات (Grill Me)',
    subtitle: 'مقابلة استجوابية خطوة بخطوة لكشف الافتراضات وتثبيت القرارات قبل صياغة الوثائق',
    category: 'foundations',
    categoryName: 'المرحلة التأسيسية',
    stageTag: 'تحليل المتطلبات وهندسة المنتج',
    summary: 'منهجية المقابلة الاستجوابية الحازمة (Grill Me) لطرح سؤال واحد في كل مرة، وتحدي الإجابات الفضفاضة، وحسم نطاق MVP، وتوثيق سجل القرارات المعتمدة وتمييز الافتراضات والأسئلة المفتوحة دون الحاجة لأدوات برمجية متقدمة.',
    tags: ['Grill Me', 'Product Discovery', 'MVP Scope', 'Decision Log', 'Open Questions', 'Assumptions'],
    contentTypes: ['prompt', 'checklist'],
    diagramCount: 0,
    promptCount: 1,
    codeSnippetCount: 3,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic02GrillMeHtml),
    htmlContent: topic02GrillMeHtml,

    // Shared frozen contract fields
    goal: 'إجراء مقابلة استكشاف متطلبات تفاعلية مع الذكاء الاصطناعي (Grill Me) بطرح سؤال واحد في كل مرة، وتحدي الغموض وتحديد نطاق MVP بدقة، وتوثيق سجل القرارات المعتمدة وتمييز الافتراضات والأسئلة المفتوحة قبل البدء بكتابة وثيقة المتطلبات.',
    prerequisites: [
      'صياغة الفكرة الأولية وسياق المشروع في ملف docs/PROJECT_CONTEXT.md ونطاق النسخة الأولى الأولي (مخرج الموضوع 01).',
      'لا يشترط تثبيت أي أدوات برمجية للواجهة أو مهارات Skills أو خوادم MCP؛ يمكن إنجاز المقابلة في أي نافذة محادثة ذكاء اصطناعي عادية.'
    ],
    steps: [
      '1. راجع ملف docs/PROJECT_CONTEXT.md واستخرج بيان المشكلة، الفئات المستهدفة، ونطاق MVP الأولي.',
      '2. ابدأ جلسة المقابلة الاستكشافية باستخدام برومبت Grill Me المعتمد (Prompt 01)، مع اشتراط طرح سؤال واحد فقط في كل مرة وعدم اختراع قواعد عمل.',
      '3. تفاعل مع أسئلة الوكيل سؤالاً بسؤال؛ وضح رغبات المستخدمين وقواعد العمل والحالات الحدية لمشروعك.',
      '4. عند مواجهة نقطة غامضة أو غير محسومة، لا تخترع لها حلاً وهمياً، بل سجّلها صراحة في قائمة الأسئلة المفتوحة (Open Questions).',
      '5. راقب عدد الأسئلة وتدرجها، وتحدّ الميزات غير الضرورية لعزلها خارج نطاق MVP ونقلها إلى قائمة الميزات المؤجلة (Non-Goals).',
      '6. دوّن نتائج المقابلة في سجل القرارات docs/DECISIONS_LOG.md متضمناً جدول القرارات والافتراضات والأسئلة المفتوحة، ليكون المرجع الحصري للمرحلة التالية.'
    ],
    promptRefs: ['prompt-01-grill-me-product-discovery'],
    outputs: [
      'docs/DECISIONS_LOG.md',
      'قائمة الأسئلة المفتوحة والافتراضات (Open Questions & Assumptions)',
      'نطاق MVP المعتمد نهائياً'
    ],
    checklist: [
      'تم تشغيل المقابلة بالالتزام الصارم بقاعدة "سؤال واحد في كل مرة" دون توليد كود أو شاشات.',
      'تم تحدي الإجابات العامة وتحديد أدوار المستخدمين وصلاحياتهم الأساسية.',
      'تم حسم نطاق MVP بدقة وفصل الميزات المعقدة إلى مراحل لاحقة (Non-Goals).',
      'تم توثيق القرارات المعتمدة صراحة وفصلها عن الافتراضات والتوصيات المقترحة.',
      'تم تسجيل النقاط غير المحسومة في قائمة Open Questions بدلاً من اختراع حلول افتراضية.',
      'تم إتمام المقابلة بالكامل دون الحاجة لتثبيت بيئات كود أو مهارات أو أدوات إضافية.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 2,
  },
  {
    id: 'topic-w2-03-prd',
    number: '03',
    slug: 'prd-specification',
    title: 'وثيقة متطلبات المنتج (PRD) بالأقسام الـ27 ومراجعتها',
    subtitle: 'البنية المرجعية الكاملة، وعزل المؤكد عن الافتراضات، والمراجعة النقدية لكشف التناقضات',
    category: 'foundations',
    categoryName: 'المرحلة التأسيسية',
    stageTag: 'توثيق وهندسة المتطلبات',
    summary: 'صياغة وثيقة متطلبات المنتج الكاملة (PRD) ببنيتها المرجعية ذات الـ 27 قسمًا، استنادًا لقرارات Grill Me، مع الترقيم الصارم للمتطلبات الوظيفية وغير الوظيفية وقواعد العمل، وإجراء مراجعة نقدية صارمة لكشف التناقضات وتضخم النطاق وتوثيق تقرير المراجعة.',
    tags: ['PRD', 'Product Requirements', '27 Sections', 'PRD Review', 'FR-xxx', 'NFR-xxx', 'Scope Control'],
    contentTypes: ['prompt', 'checklist'],
    diagramCount: 0,
    promptCount: 2,
    codeSnippetCount: 2,
    checklistCount: 6,
    readingTimeMinutes: calculateReadingTime(topic03PrdHtml),
    htmlContent: topic03PrdHtml,

    // Shared frozen contract fields
    goal: 'تحويل مخرجات مقابلة Grill Me وسجل القرارات إلى وثيقة متطلبات منتج شاملة docs/PRD.md تتضمن الأقسام الـ 27 المرجعية كاملة، مع ترقيم المتطلبات (FR-xxx و NFR-xxx)، وفصل المتطلبات المؤكدة عن الأسئلة المفتوحة، وإجراء مراجعة نقدية لكشف التناقضات وتضخم النطاق.',
    prerequisites: [
      'إتمام مقابلة استنطاق المتطلبات (Grill Me) وحسم نطاق MVP وسجل القرارات docs/DECISIONS_LOG.md (الموضوع 02).',
      'وجود قائمة واضحة بالأسئلة المفتوحة والقرارات المعتمدة دون اختراع متطلبات جديدة.',
      'لا يشترط تثبيت أي بيئة برمجية أو أدوات Frontend أو مهارات وكيل لتوليد أو مراجعة الوثيقة.'
    ],
    steps: [
      '1. افتح سجل القرارات docs/DECISIONS_LOG.md وتحقق من اكتمال النقاط الأساسية وعدم وجود قرارات مستنتجة دون إجابة معتمدة.',
      '2. استخدم برومبت توليد PRD المعتمد (Prompt 02) مع تمرير إجابات المقابلة الفعلية وسجل القرارات كمصدر وحيد للحقيقة (Single Source of Truth).',
      '3. ولّد وثيقة docs/PRD.md متضمنة الأقسام الـ27 المرجعية كاملة: من نظرة عامة وبيان المشكلة وحتى معايير القبول ومراحل التطوير الموصى بها.',
      '4. رقّم جميع المتطلبات الوظيفية وغير الوظيفية وقواعد العمل بمعرفات قياسية فريدة (FR-001, NFR-001, BR-001) مع تحديد الأولوية (Must/Should/Nice).',
      '5. افصل داخل الوثيقة بوضوح تام بين ما تم تأكيده، وما هو افتراض مقترح، وقسم الأسئلة المفتوحة (Open Questions) دون تسوية صامتة للغموض.',
      '6. شغّل برومبت المراجعة النقدية (Prompt 03) لفحص وثيقة docs/PRD.md ومراجع القرارات المتاحة. سجّل الملاحظات المدعومة دون حد أدنى، وما روجع ولم تظهر فيه مشكلة، وما لم يُفحص وسببه (الصلاحيات، النطاق، شروط التحقق والحالات الحدية).',
      '7. أنشئ تقرير المراجعة النقدية docs/PRD_REVIEW.md بحدود المراجعة ودليل كل ملاحظة إن وجدت. افصل التصحيح المقترح عن المعتمد، وطبّق المعتمد فقط وأعد فحصه؛ لا تبنِ SRS على قرار ما زال مفتوحًا.'
    ],
    promptRefs: [
      'prompt-02-generate-prd-after-grill-me',
      'prompt-03-prd-review'
    ],
    outputs: [
      'docs/PRD.md (متضمنة الأقسام الـ 27 المرجعية)',
      'docs/PRD_REVIEW.md (تقرير المراجعة النقدية ومعالجة الثغرات)'
    ],
    checklist: [
      'اعتمدت وثيقة PRD كلياً على إجابات مقابلة Grill Me وسجل القرارات الفعلي كمصدر حقيقة وحيد.',
      'تغطي وثيقة docs/PRD.md الأقسام الـ27 المرجعية الواردة في المنهج بالكامل دون حذف.',
      'كل متطلب يحمل معرّفاً فريداً (FR-xxx, NFR-xxx, BR-xxx) ومستوى أولوية واضح.',
      'تم عزل الافتراضات والتوصيات وقسم الأسئلة المفتوحة دون فرض حلول غير معتمدة.',
      'وثّقت في docs/PRD_REVIEW.md نطاق المراجعة والملاحظات المدعومة إن وجدت، وما لم يُفحص وسببه، وفصلت التصحيحات المقترحة عن المعتمدة.',
      'تم إنجاز الوثيقة ومراجعتها دون اشتراط تثبيت أدوات برمجة أو Skills أو MCP.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 3,
  },
  {
    id: 'topic-w2-04-srs',
    number: '04',
    slug: 'srs',
    title: 'مواصفات متطلبات النظام (SRS) وتوصيف السلوك ومعايير القبول',
    subtitle: 'تحويل بنود PRD إلى سلوك تقني مدقق، وحالات استثناء وأخطاء، ومعايير Given/When/Then',
    category: 'foundations',
    categoryName: 'المرحلة التأسيسية',
    stageTag: 'هندسة المتطلبات والتحقق',
    summary: 'الانتقال من متطلبات المنتج (PRD) إلى مواصفات متطلبات النظام (SRS)، وتفصيل سلوك النظام الداخلي، شروط التحقق، ومعالجة أخطاء المدخلات والحدود القصوى، وصياغة معايير القبول القابلة للاختبار بصيغة Given/When/Then، مع الحفاظ على مصفوفة التتبع دون اختراع قرارات عمل جديدة.',
    tags: ['SRS', 'Given-When-Then', 'Acceptance Criteria', 'System Behavior', 'Error Handling', 'Validation Rules', 'Traceability'],
    contentTypes: ['prompt', 'checklist'],
    diagramCount: 0,
    promptCount: 1,
    codeSnippetCount: 3,
    checklistCount: 7,
    readingTimeMinutes: calculateReadingTime(topic04SrsHtml),
    htmlContent: topic04SrsHtml,

    // Shared frozen contract fields
    goal: 'تفكيك المتطلبات المعتمدة في وثيقة PRD إلى مواصفات سلوكية تقنية دقيقة داخل docs/SRS.md، تغطي شروط التحقق من صحة المدخلات، استجابة النظام، معالجة كافة حالات الخطأ والاستثناءات، وصياغة معايير القبول بصيغة Given/When/Then الصارمة القابلة للاختبار، دون اختراع قرارات منتج جديدة.',
    prerequisites: [
      'اعتماد وثيقة متطلبات المنتج docs/PRD.md واجتياز تقرير المراجعة النقدية docs/PRD_REVIEW.md (الموضوع 03).',
      'فهم الفرق الجوهري بين PRD (ماذا نبني ولماذا) وSRS (السلوك التقني المفصل وشروط التحقق).',
      'لا تشترط هذه الخطوة تثبيت أدوات كود الفرونت أو الوكلاء أو مهارات التنفيذ.'
    ],
    steps: [
      '1. استخرج المتطلبات الوظيفية المعتمدة (FR-xxx) وقواعد العمل (BR-xxx) من وثيقة docs/PRD.md.',
      '2. ميّز بدقة بين صياغة PRD العامة ("يستطيع الطالب استعارة معدة") وصياغة SRS السلوكية ("عند استلام طلب الاستعارة، يتحقق النظام من الشروط الثلاثة: الجلسة، والحد، والتوفر").',
      '3. حدد لكل متطلب وظيفي شروط التحقق من صحة المدخلات (Validation Rules)، ردود الفعل الفورية للنظام، وتغيّر حالات الكيانات.',
      '4. وثّق بالتفصيل جميع حالات الخطأ المحتملة (Error States) والاستثناءات (Edge Cases): رسائل الخطأ للمستخدم، رموز الاستجابة، وحماية النظام من تكرار الإرسال.',
      '5. صغ معايير القبول (Acceptance Criteria) لكل متطلب وحالة استثنائية بصيغة هندسية قياسية: Given / When / Then تغطي المسار الناجح، وأخطاء التحقق، وحالات التنافس والتعارض.',
      '6. نظّم مصفوفة تتبع المتطلبات (Requirements Traceability Matrix) لربط كل بند سلوكي في SRS بالمتطلب المعتمد في PRD المقابل له لمنع اختراع متطلبات جديدة.',
      '7. احفظ وثيقة مواصفات النظام في docs/SRS.md وتأكد من اكتمالها لتكون المرجع الحاسم لكتابة الاختبارات وبناء المخططات ومستودع Git.'
    ],
    // The SRS prompt is embedded in this lesson; Prompt 02 generates a PRD.
    promptRefs: [],
    outputs: [
      'docs/SRS.md (مواصفات السلوك ومعايير القبول Given/When/Then)',
      'مصفوفة تتبع المتطلبات (Requirements Traceability: PRD -> SRS)'
    ],
    checklist: [
      'يوضح المستند الفرق بوضوح بين متطلبات المنتج (PRD) ومواصفات سلوك النظام (SRS).',
      'كل سلوك في SRS مشتق مباشرة من متطلب وظيفي معتمد في PRD ومقيد بمعرّفه (FR-xxx).',
      'تم تحديد شروط التحقق (Validation) وقواعد البيانات وحالات الاستثناء (Edge Cases) بدقة.',
      'تم توثيق جميع حالات الخطأ (Error States) والرسائل الناتجة دون ترك سلوكيات غامضة.',
      'تمت كتابة معايير القبول بصيغة صارمة قابلة للاختبار (Given / When / Then).',
      'لم يُخترع أي متطلب أو قرار وظيفي جديد خارج ما اعتُمد في وثيقة PRD.',
      'تم إنجاز العمل بالكامل كتحليل وتوثيق دون اشتراط أدوات فرونت أو إضافات بيئة.'
    ],
    publicationStatus: 'unified-complete',
    sequencePosition: 4,
  },
];
