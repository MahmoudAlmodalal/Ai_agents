export const topic01Html = `
<section id="topic-01" class="topic-section" lang="ar" dir="rtl" aria-labelledby="project-idea-title">
  <div class="step-badge-group">
    <span class="stage-tag">الموضوع 01</span>
    <span class="step-pill">الفكرة ونطاق النسخة الأولى</span>
  </div>
  <div class="step-header">
    <div class="step-title-wrap">
      <h2 id="project-idea-title" class="step-title">اختيار فكرة المشروع وتحديد MVP</h2>
      <p class="step-subtitle">من مشكلة واضحة إلى سياق مكتوب تستطيع مناقشته ومراجعته</p>
    </div>
  </div>

  <section aria-labelledby="idea-start-title">
    <h3 id="idea-start-title">قبل أن تبدأ: الهدف والمتطلبات والمخرج</h3>
    <p><strong>الهدف:</strong> اختر مشكلة واحدة لمشروعك، وحدد من يعاني منها، ثم اكتب أصغر رحلة مفيدة تريد اختبارها. لا تحتاج الآن إلى اختيار لغة أو تصميم شاشة.</p>
    <p><strong>المتطلبات السابقة:</strong> يكفي أن تعرف أساسيات البرمجة ولديك مشكلة تود فهمها. لا تحتاج خبرة في AI Agents، ولا تثبيت وكيل أو Skills أو MCP. استخدم محرر نصوص، أو ورقة ثم انقلها إلى ملف؛ والمحادثة مع الذكاء الاصطناعي اختيارية.</p>
    <p><strong>المخرج المطلوب:</strong> ملف واحد باسم <code dir="ltr">docs/PROJECT_CONTEXT.md</code> يجمع المشكلة والمستخدمين والقيمة ورحلة MVP والميزات المؤجلة ومعيار النجاح والقرارات والافتراضات والأسئلة المفتوحة. نطاق MVP قسم داخل الملف نفسه؛ لا يلزم إنشاء وثيقة أخرى.</p>
    <p>في الموضوع التالي، <strong>Grill Me</strong> يعني مقابلة تسأل سؤالًا واحدًا في كل مرة لكشف الغموض. سياقك المكتوب هو مدخل المقابلة؛ ليس PRD نهائيًا ولا إذنًا ببدء الكود.</p>
  </section>

  <section aria-labelledby="idea-concepts-title">
    <h3 id="idea-concepts-title">1. افهم المشكلة قبل قائمة الميزات</h3>
    <p>«تطبيق جامعي ذكي» وصف واسع لا يخبرنا بما يحتاجه المستخدم. اكتب بدلًا منه: «يحتاج [مستخدم محدد] إلى [إنجاز مهمة] في [موقف]، ويواجه [عائقًا تعرفه أو تريد التحقق منه]». إذا لم تتحدث إلى مستخدم بعد، اكتب أن العائق افتراض؛ لا تقدمه كحقيقة مثبتة.</p>
    <p><strong>MVP</strong> اختصار لنسخة أولى تقدم أقل رحلة كاملة ذات قيمة ويمكن تجربتها. ليس أصغر عدد من الشاشات، ولا كل ما تستطيع برمجته. وجود نموذج طلب وحده لا يكفي إذا لم يجد الطلب من يراجعه ولم يعرف صاحبه النتيجة.</p>
    <p><strong>لماذا نكتب الحدود؟</strong> كل ميزة إضافية تحتاج وقتًا وقرارات. فصل «داخل النسخة الأولى» عن «مؤجل» يسمح لك باختبار الفكرة قبل توسيعها. اسأل عن كل ميزة: إذا أزلتها، هل يظل المستخدم قادرًا على إنهاء الرحلة الأساسية؟ إن كانت الإجابة نعم، فهي مرشحة للتأجيل.</p>
    <div class="callout note">
      <div class="callout-header"><span>ثلاثة أوصاف للمعلومة</span></div>
      <ul>
        <li><strong>حقيقة أو قرار موثق:</strong> معلومة لها مصدر، أو اختيار صريح اتخذه صاحب مشروعك مع ذكره.</li>
        <li><strong>افتراض يحتاج تحققًا:</strong> تفسير أو اقتراح لم تتأكد منه بعد؛ لا يتحول إلى قاعدة تلقائيًا.</li>
        <li><strong>سؤال مفتوح:</strong> شيء لا تعرف إجابته. اكتب السؤال ومن يمكنه الإجابة بدل أن يملأه الذكاء الاصطناعي عنك.</li>
      </ul>
    </div>
  </section>

  <section id="borrowhub-worked-example" aria-labelledby="borrowhub-example-title">
    <h3 id="borrowhub-example-title">2. مثال محلول: من قصة BorrowHub إلى سياق المشروع</h3>
    <p><strong>BorrowHub مثال اختياري:</strong> نظام تعليمي لاستعارة معدات جامعية. يمكنك اتباع الطريقة على أي مشروع تختاره. قواعد الاستعارة هنا تخص هذا المثال؛ لا تنسخها إلى مشروعك.</p>
    <p><strong>مصدر المثال:</strong> قسم «ورشة BorrowHub» في مادة مسار Ai_agents المرجعية (<code dir="ltr">Weapon_of_the_Era_Website_Content_AR.md</code>). يصف طالبًا يبحث عن معدات ويطلب استعارتها، ومسؤولًا يراجع الطلب ويسجل التسليم والإرجاع الفعليين. نستخدم ذلك لتوضيح التفكير، ونراجع القواعد مقابل PRD المعتمد قبل التنفيذ.</p>

    <h4>الخطوة أ: استخرج المشكلة والقيمة من القصة</h4>
    <p>نصوغ المشكلة هكذا: «يحتاج الطالب إلى طلب استعارة معدة ومتابعة نتيجته، ويحتاج المسؤول إلى مراجعة الطلب وتتبع التسليم والإرجاع والمخزون». هذه صياغة تعليمية مستنتجة من الرحلة المذكورة؛ لا نزعم أننا أجرينا مقابلات أو أثبتنا ضياع معدات أو تأخرًا بسبب نظام ورقي. القيمة التي نريد اختبارها هي وضوح رحلة الاستعارة وحالتها للطرفين.</p>
    <p><strong>لماذا؟</strong> لو بدأنا بميزة «لوحة تحكم ذكية»، فلن نعرف هل تعالج احتياج الطالب أم المسؤول. تحديد العمل أولًا يجعل لكل ميزة سببًا.</p>

    <h4>الخطوة ب: حدد المستخدمين وأفعالهم</h4>
    <ul>
      <li><strong>الطالب:</strong> يتابع اعتماد حسابه، يتصفح المعدات، يقدم طلبًا ويتابع حالته، ويلغي الطلب المعلّق ضمن الشروط.</li>
      <li><strong>مسؤول المعمل أو المستودع:</strong> يراجع الحسابات، يدير الكتالوج، يقبل أو يرفض الطلب، ويسجل التسليم والإرجاع والتلف ويتابع التأخر.</li>
    </ul>
    <p><strong>لماذا؟</strong> الأفعال تبين من يحتاج إلى كل جزء من الرحلة. لا نحول الطالب إلى مسؤول: الطالب لا يؤكد الإرجاع بنفسه بدل الإجراء الواقعي وتأكيد المسؤول.</p>

    <h4>الخطوة ج: ارسم حدود MVP في كلمات</h4>
    <p>نختار لهذه المسودة التعليمية رحلة كاملة: اعتماد الحساب ← تصفح معدة ← إرسال طلب بسبب ومدة ← مراجعة المسؤول ← عرض القبول أو الرفض ← تسجيل التسليم والإرجاع بواسطة المسؤول وتحديث حالة المعدة. تضم الرحلة متابعة الطالب لطلبه ومعالجة التلف والتأخر وفق المصدر، حتى لا ننهي المثال عند إنشاء الطلب فقط.</p>
    <p><strong>لماذا؟</strong> هذه الرحلة تختبر قيمة الاستعارة من أولها إلى نهايتها. نستبعد من هذا التمرين الدفع الإلكتروني والتوصيل والتوصيات الآلية لأنها ليست مذكورة في القصة ولا تلزم لإظهار هذه الرحلة. هذا حدّ للمسودة التعليمية، وليس قرارًا ننسبه لمالك BorrowHub.</p>

    <h4>الخطوة د: احتفظ بالمؤكد وافصل ما يحتاج سؤالًا</h4>
    <p>المادة تذكر اعتماد الحساب يدويًا، ووحدة واحدة لكل طلب، وطلبين نشطين كحد أقصى، ومدة لا تتجاوز <strong>10 أيام تقويمية</strong>، وسببًا مطلوبًا للاستعارة. كما تذكر تسجيل التلف دون إعادة الوحدة إلى المتاح، ومتابعة التأخر يدويًا دون حظر تلقائي.</p>
    <p>تذكر المادة احتمال انتهاء مهلة استلام طلب مقبول بعد 48 ساعة من تاريخ بدايته وفق التعريف الموثق. لا نحول ذلك إلى مؤقت محسوم دون مراجعة التعريف في PRD. نسأل أيضًا: ما الحالات التي تُعد «نشطة»؟ وما شروط إلغاء الطلب المعلق؟ الأسئلة لا تعني أن عليك اختراع جواب الآن.</p>

    <h4>الخطوة هـ: احفظ المثال المكتمل وحدد كيف تراجعه</h4>
    <p>فيما يلي مخرج محلول، لا قالب بفراغات. نطاقه مقترح تعليمي؛ الحقائق من المصدر، والافتراضات والأسئلة مفصولة. معيار النجاح هنا تجربة سيناريو موصوف، وليس نسبة نجاح تجارية مخترعة.</p>
    <div class="code-container">
      <div class="code-header"><span class="code-lang" dir="ltr">BorrowHub — PROJECT_CONTEXT.md</span><button class="copy-btn" type="button" aria-label="نسخ مثال BorrowHub المحلول">نسخ</button></div>
      <pre class="code-content" dir="rtl" style="white-space: pre-wrap; overflow-wrap: anywhere;"><code># سياق المشروع: BorrowHub

## الحالة والمصدر
مسودة تعليمية للمراجعة، وليست PRD معتمدًا.
المصدر: مادة الدورة، قسم ورشة BorrowHub (القصة والأدوار والقواعد والمسار).

## المشكلة والمستخدمون والقيمة
صياغة مستنتجة من المصدر: يحتاج الطالب إلى طلب استعارة معدة ومتابعة حالتها،
ويحتاج مسؤول المعمل/المستودع إلى مراجعة الطلب وتتبع التسليم والإرجاع والمخزون.
الطالب: اعتماد الحساب، التصفح، الطلب والمتابعة وإلغاء المعلق ضمن الشروط.
المسؤول: مراجعة الحسابات والطلبات، إدارة المعدات وتأكيد التسليم والإرجاع.
القيمة المراد اختبارها: رحلة استعارة واضحة وحالة طلب ومعدة يمكن متابعتها.
لم نجر مقابلات مستخدمين لإثبات حجم المشكلة بعد.

## نطاق MVP المقترح لهذه المسودة
1. تسجيل حساب الطالب واعتماده يدويًا ثم تصفح المعدات.
2. طلب وحدة مع سبب ومدة، والتحقق من الأهلية والتوفر بحسب القواعد الموثقة.
3. مراجعة المسؤول للطلب وإظهار قبوله أو رفضه ومتابعته للطالب.
4. تسجيل التسليم والإرجاع الواقعيين بواسطة المسؤول وتحديث حالة المعدات.
5. تسجيل التلف ومتابعة التأخر يدويًا وإلغاء المعلق ضمن الشروط الموثقة.
خارج نطاق هذا التمرين: دفع إلكتروني، توصيل، توصيات آلية.
سبب التأجيل: لا ترد في القصة ولا نحتاجها لاختبار الرحلة أعلاه.

## حقائق من المادة — تراجع مقابل PRD قبل التنفيذ
- اعتماد الحساب يدوي، ووحدة واحدة لكل طلب، وطلبان نشطان كحد أقصى.
- المدة لا تتجاوز 10 أيام تقويمية، وسبب الاستعارة مطلوب.
- المسؤول يؤكد التسليم والإرجاع بعد الإجراء الفعلي.
- يسجل التلف ولا تعاد الوحدة التالفة إلى الكمية المتاحة.
- متابعة التأخر يدوية، دون حظر تلقائي في المثال الحالي.
- قد تنتهي مهلة استلام طلب مقبول بعد 48 ساعة من تاريخ بدايته،
  وفق التعريف الموثق؛ تفاصيل التنفيذ تنتظر مراجعة PRD.

## افتراضات تحتاج تحققًا
- رحلة الاستعارة المذكورة كافية كبداية لاختبار القيمة مع طالب ومسؤول.
- صياغة المشكلة تعكس حاجة المستخدمين؛ يلزم سؤالهم قبل اعتبارها مثبتة.

## أسئلة مفتوحة ومصدر الإجابة
- ما حالات الطلب التي تعد نشطة؟ مراجعة PRD مع صاحب الحالة.
- ما شروط إلغاء الطلب المعلق وتعريف انتهاء مهلة الاستلام؟ مراجعة PRD.
- كيف يقيم الطالب والمسؤول وضوح حالة الطلب؟ جلسة تجربة مع ممثل عن كل دور.

## معيار نجاح أولي وخطوة تالية
نراجع سيناريو طلب مؤهل حتى الإرجاع، وسيناريو رفض طلب غير مؤهل،
ونبين من يسجل كل إجراء وكيف تظهر النتيجة للطرفين.
هذا معيار مراجعة مقترح؛ ليس نتيجة تجربة تمت بالفعل.
التالي: استخدام هذا السياق في Grill Me لحسم الأسئلة وتسجيل القرارات.</code></pre>
    </div>
  </section>

  <section class="my-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 sm:p-5" aria-labelledby="mvp-journey-local-lab">
    <h4 id="mvp-journey-local-lab" class="text-lg font-black">مختبر اختياري: هل رحلة MVP توصل المستخدم لنتيجة مفيدة؟</h4>
    <p class="mt-2 leading-7">مثال منفصل عن BorrowHub: فريق طلابي يريد تسليم ملف مهمة ومعرفة نتيجة مراجعته. نفترض للتدريب أن المسار المطلوب هو تسليم عضو الفريق ثم قبول أو رفض من المراجع ثم ظهور النتيجة للعضو. هذه خطوات مفترضة لهذا المثال، وليست متطلبات مشروعك أو قرارًا مثبتًا بمقابلة.</p>
    <p class="mt-2 leading-7">بتقدر تراجع المسارين على الورق بدون برمجة. إذا عندك Python، انسخ الكود المحدد إلى ملف تدريبي جديد <bdi dir="ltr"><code>mvp_journey_lab.py</code></bdi> وشغّل <bdi dir="ltr"><code>python mvp_journey_lab.py</code></bdi> (Python 3.11+ أو python3، بدون <code dir="ltr">-O</code>). هذا المختبر الاختياري لا يستدعي وكيلًا، ولا يقرأ ملفات مشروعك، ولا يحتاج حزمًا أو اتصالًا. كل خطوة ممثلة بحالة البداية والدور والفعل وحالة النهاية. إذا عطّل Python فحوص assert بخيار -O أو متغير PYTHONOPTIMIZE، يتوقف الملف قبل تشغيل العينة ويطبع أن الفحوص لم تُنفّذ. لا تسجّل نجاحًا لفحص العينة؛ وحتى نجاح العينة لا يعني اختبار مشروعك.</p>
    <div class="code-container my-3" dir="ltr">
      <div class="code-header"><span class="code-lang">Python · mvp_journey_lab.py</span><button class="copy-btn" type="button" aria-label="نسخ مختبر رحلة MVP">نسخ</button></div>
      <pre class="code-content"><code># Run the evidence checks, not just the example output.
if not __debug__:
    raise SystemExit("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.")

# Fictional team assignment journeys, not real requirements.
submit = ("draft", "member", "submit", "pending")
accept = ("pending", "reviewer", "accept", "accepted")
reject = ("pending", "reviewer", "reject", "rejected")
show_accept = ("accepted", "member", "view-result", "seen-accept")
show_reject = ("rejected", "member", "view-result", "seen-reject")

journeys = {
    "accepted": [submit, accept, show_accept],
    "rejected": [submit, reject, show_reject],
}
optional = {
    ("draft", "member", "choose-theme", "draft"),
    ("pending", "member", "view-chart", "pending"),
}
complete_scope = {submit, accept, reject, show_accept, show_reject}

def check(scope):
    missing = []
    for name, steps in journeys.items():
        for start, role, action, end in steps:
            if (start, role, action, end) not in scope:
                missing.append(name + ":" + action)
    return missing

cases = [
    ("Submission only", {submit},
     ["accepted:accept", "accepted:view-result",
      "rejected:reject", "rejected:view-result"]),
    ("Many actions, missing results",
     {submit, accept, reject, *optional},
     ["accepted:view-result", "rejected:view-result"]),
    ("Happy path only", {submit, accept, show_accept},
     ["rejected:reject", "rejected:view-result"]),
    ("Wrong actor",
     (complete_scope - {accept}) |
     {("pending", "member", "accept", "accepted")},
     ["accepted:accept"]),
    ("Core paths", complete_scope, []),
    ("Core plus extras", complete_scope | optional, []),
]
for name, scope, expected in cases:
    missing = check(scope)
    assert missing == expected
    status = "incomplete" if missing else "listed-paths-present"
    print(name, len(scope), status, ",".join(missing) or "-",
          "product-test=not-run")


# Paper trace of one fictional request. Use the order of the given rows.
# A role name alone does not identify the person or request.
def trace_status(rows, request, member, outcome):
    expected = [
        (member, "member", "submit", "pending"),
        ("R1", "reviewer", outcome, outcome + "ed"),
        (member, "member", "view-result", "seen-" + outcome),
    ]
    selected = [(actor, role, action, end)
                for item, actor, role, action, end in rows
                if item == request]
    if len(selected) &lt; len(expected):
        return "trace-incomplete"
    return "trace-matches" if selected == expected else "trace-mismatch"


accepted_trace = [
    ("Q1", "M1", "member", "submit", "pending"),
    ("Q1", "R1", "reviewer", "accept", "accepted"),
    ("Q1", "M1", "member", "view-result", "seen-accept"),
]
rejected_trace = [
    accepted_trace[0],
    ("Q1", "R1", "reviewer", "reject", "rejected"),
    ("Q1", "M1", "member", "view-result", "seen-reject"),
]
trace_cases = [
    ("Accepted trace", accepted_trace, "accept", "trace-matches"),
    ("Wrong member", accepted_trace[:2] +
     [("Q1", "M2", "member", "view-result", "seen-accept")],
     "accept", "trace-mismatch"),
    ("Other request result", accepted_trace[:2] +
     [("Q2", "M1", "member", "view-result", "seen-accept")],
     "accept", "trace-incomplete"),
    ("Result before review",
     [accepted_trace[0], accepted_trace[2], accepted_trace[1]],
     "accept", "trace-mismatch"),
    ("Interleaved request", accepted_trace[:1] +
     [("Q2", "M2", "member", "submit", "pending")] + accepted_trace[1:],
     "accept", "trace-matches"),
    ("Rejected trace", rejected_trace, "reject", "trace-matches"),
]
for label, rows, outcome, expected in trace_cases:
    result = trace_status(rows, "Q1", "M1", outcome)
    assert result == expected, (label, result, expected)
    print(label, result, "product-test=not-run")</code></pre>
    </div>
    <p class="mt-2 leading-7"><strong>توقّع قبل التشغيل:</strong> إرسال الملف وحده لا يُغلق الرحلة. حالة «أفعال كثيرة» فيها خمسة أفعال، مثل النطاق الأساسي، لكنها لا تُظهر أي نتيجة للعضو. نجاح القبول لا يغطي مسار الرفض، ووضع القبول عند العضو بدل المراجع لا يطابق الخطوة المفترضة. النطاق الأساسي ذو الخمس خطوات، ونفسه مع ميزتين إضافيتين، يغطيان المسارين المحددين؛ العدد الأكبر ليس دليلًا أقوى.</p>
    <p class="mt-2 leading-7">هذه مقارنة وجود الخطوات المكتوبة، مش محاكاة انتقالات حقيقية ولا فحص صلاحيات أو اختبار تطبيق. <strong>راجع بعدها نفس الطلب:</strong> على الورق، افترض أن العضو M1 سلّم الطلب Q1، ثم راجعه R1. إذا رأى العضو M2 النتيجة (نفس الدور، شخص مختلف)، فالخطوة المذكورة موجودة لكن رحلة M1 لا تطابق المطلوب. ولو كانت نتيجة Q2 للعضو M1، فدليل Q1 ناقص. في الحالات الست التالية نحتفظ بترتيب السجل المفترض ومعرّف الطلب والشخص والفعل والنتيجة؛ ظهور النتيجة قبل المراجعة لا يطابق هذه الرحلة، بينما حدث مستقل لطلب آخر لا يغيّر ترتيب Q1. كل السجلات مصطنعة؛ تطابقها ليس دليلًا على هوية أو إذن حقيقي أو اختبار تطبيق. السجل الناقص لا يثبت أن العملية فشلت فعلاً. لا تتحول <bdi dir="ltr">listed-paths-present</bdi> إلى «MVP معتمد»؛ كل الحالات تطبع <bdi dir="ltr">product-test=not-run</bdi>. في مشروعك ارسم مسارين صغيرين وفق القرارات المعروفة وراجع مع صاحب المشكلة هل النتيجة مفيدة. سجّل الخطوة المفقودة أو سؤالًا لم يُحسم في <bdi dir="ltr"><code>docs/PROJECT_CONTEXT.md</code></bdi> واذكر ميزتين يمكن تأجيلهما مع السبب. لو قرأت الكود فقط لا تسجّل أنه اشتغل.</p>
    <p class="mt-2"><a href="#own-project-exercise" class="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2">ارجع لتمرين سياق مشروعك</a></p>
    <!-- reader-example-return:mvp-journey-local-lab -->
  </section>

  <section id="own-project-exercise" aria-labelledby="own-project-title">
    <h3 id="own-project-title">3. دورك: تمرين موجّه على مشروعك</h3>
    <p>اختر مشروعك أنت. إذا لم تختَر بعد، ابدأ بموقف تعرفه مثل تنظيم المواعيد أو متابعة مهام فريق. لا تختَر تقنية أولًا ثم تبحث لها عن مشكلة. يمكنك استخدام BorrowHub للتدرب، ثم إعادة التمرين على فكرة مستقلة.</p>
    <ol>
      <li><strong>اكتب الموقف والمشكلة:</strong> من يحتاج ماذا؟ ما العائق الذي لاحظته، وما مصدر معرفتك به؟ ضع كلمة «افتراض» أمام أي جزء غير متحقق. السبب: منع بناء منتج على قصة غير مثبتة.</li>
      <li><strong>حدد الأدوار والقيمة:</strong> اختر مستخدمًا أساسيًا واذكر أفعال أي دور مساند. صف النتيجة التي تهمهم دون لغة أو قاعدة بيانات. السبب: ربط كل وظيفة بحاجة وصاحبها.</li>
      <li><strong>اكتب رحلة MVP:</strong> من بدء المهمة إلى معرفة النتيجة، مع من ينفذ كل خطوة. اختر حالة لا تنجح فيها الرحلة واكتب ما تحتاج أن تسأل عنه؛ لا تفترض حلاً. السبب: كشف الخطوات المفقودة قبل التصميم.</li>
      <li><strong>أجّل ميزتين على الأقل مع السبب:</strong> اشرح لماذا تظل الرحلة مفيدة بدونهما. إذا حذفت خطوة لازمة لإكمال المهمة فأعدها إلى النطاق. السبب: بناء نسخة صغيرة ومكتملة المعنى.</li>
      <li><strong>صنف المعلومات وحدد معيارًا:</strong> اذكر مصدر كل قرار، وافتراضًا يحتاج تحققًا، وسؤالين محددين ومن يجيب عنهما. اكتب سيناريو يمكن لمراجع اتباعه ليحكم على قيمة الرحلة. السبب: إعطاء المقابلة التالية مادة قابلة للنقاش.</li>
      <li><strong>احفظ ثم راجع:</strong> املأ القالب التالي واحذف كل الأقواس، واحفظه باسم <code dir="ltr">docs/PROJECT_CONTEXT.md</code>. اقرأه كأنك لا تعرف فكرتك. صحح أي بند لا تستطيع شرحه قبل تقييم قائمة التحقق.</li>
    </ol>
    <div class="code-container">
      <div class="code-header"><span class="code-lang">قالب سياق مشروعك</span><button class="copy-btn" type="button" aria-label="نسخ قالب سياق مشروعي">نسخ</button></div>
      <pre class="code-content" dir="rtl" style="white-space: pre-wrap; overflow-wrap: anywhere;"><code># سياق المشروع: [اسم مشروعك]
الحالة: مسودة قبل مقابلة Grill Me.

## المشكلة ومصدر معرفتي
[المستخدم، الموقف، المهمة والعائق. ما الذي لاحظته؟ وما الذي أفترضه؟]
## المستخدمون والقيمة
[المستخدم الأساسي، الأدوار المساندة وأفعالهم، والنتيجة المفيدة لكل منهم]
## نطاق MVP
[رحلة مرقمة من البداية للنتيجة مع صاحب كل خطوة وحالة تحتاج معالجة]
## المؤجل وسبب التأجيل
[ميزتان على الأقل، ولماذا تكتمل الرحلة بدونهما]
## قراراتي ومصادرها
[ما حسمته أنا كصاحب المشروع، وما قاله مستخدم أو مرجع، مع الفصل بينهما]
## افتراضات تحتاج تحققًا
[افتراض محدد وكيف ومن يساعدك على التحقق منه]
## أسئلة مفتوحة
[سؤالان محددان على الأقل ومن يمكنه الإجابة]
## معيار النجاح الأولي
[سيناريو ونتيجة يمكن ملاحظتها؛ أي هدف عددي مقترح يوسم كافتراض]
## التالي
أبدأ Grill Me بهذا الملف، وأسجل الإجابات دون اختراع قواعد أو بدء الكود.</code></pre>
    </div>
    <p><strong>مراجعة اختيارية بمحادثة:</strong> المدخل هو سياقك المكتمل، والمخرج ملاحظات محددة ثم سؤال واحد. إذا اقترح النموذج قاعدة أو ميزة، انقلها إلى الافتراضات حتى تراجعها؛ أنت صاحب القرار.</p>
    <div class="code-container">
      <div class="code-header"><span class="code-lang">برومبت مراجعة سياق المشروع</span><button class="copy-btn" type="button" aria-label="نسخ برومبت مراجعة سياق المشروع">نسخ</button></div>
      <pre class="code-content" dir="rtl" style="white-space: pre-wrap; overflow-wrap: anywhere;"><code>راجع سياق مشروعي أدناه قبل مقابلة Grill Me.
حدد هل المشكلة والمستخدم والقيمة ورحلة MVP والمؤجل واضحة.
استشهد بعبارة من الملف لكل ملاحظة، وافصل القرار عن الافتراض والسؤال المفتوح.
لا تخترع ميزات أو قواعد أو أهدافًا رقمية، ولا تكتب PRD أو كودًا.
أعطني ثغرات محددة وتصحيحًا مقترحًا، ثم اسأل سؤالًا واحدًا وانتظر إجابتي.
سياق مشروعي: [ألصق الملف المكتمل هنا]</code></pre>
    </div>
  </section>

  <section id="idea-common-mistakes" aria-labelledby="idea-mistakes-title">
    <h3 id="idea-mistakes-title">4. أخطاء شائعة وكيف تصححها</h3>
    <ul>
      <li><strong>«المستخدم هو الجميع»:</strong> اختر فئة في موقف محدد؛ مثل منسق فريق طلابي يتابع تسليم مهام، ثم اذكر من يساعده.</li>
      <li><strong>«MVP هو تسجيل الدخول»:</strong> أكمل رحلة تحقق قيمة؛ تسجيل الدخول مدخل لها وليس نتيجتها.</li>
      <li><strong>«سأضيف دفعًا ومحادثة وتطبيقًا لكل جهاز»:</strong> اربط كل ميزة بالرحلة. أجّل ما لا يمنع إنجازها، مع سبب مكتوب.</li>
      <li><strong>نسخ حد الطلبين أو مدة 10 أيام إلى أي فكرة:</strong> هذه قواعد BorrowHub. اكتب قواعد مشروعك من مصدره، أو سجل السؤال إذا لم تُحسم.</li>
      <li><strong>اعتبار اقتراح الذكاء الاصطناعي قرارًا:</strong> أضف مصدر المعلومة وحالتها. لا تكتب «معتمد» قبل اتخاذك القرار أو الرجوع لصاحبه.</li>
      <li><strong>«سنزيد رضا المستخدمين» دون اختبار:</strong> صف مهمة ونتيجة يراهما المراجع، وحدد كيف تسأل المستخدم عنها. لا تخترع نسبة نجاح دون أساس.</li>
    </ul>
  </section>

  <section id="idea-review-criteria" aria-labelledby="idea-review-title">
    <h3 id="idea-review-title">5. راجع المخرج قبل Grill Me</h3>
    <p>قائمة التحقق هي تقييمك لملف مشروعك، وليست شهادة من الموقع ولا مقياسًا لمجرد قراءة الصفحة. استخدم المعايير التالية لتحديد البنود التي حققتها:</p>
    <ol>
      <li><strong>وضوح المشكلة:</strong> يستطيع شخص آخر تسمية المستخدم والموقف والعائق والنتيجة، ويعرف مصدر المعلومة. إذا قرأ شعارًا عامًا، أعد كتابة المشكلة.</li>
      <li><strong>وضوح الأدوار:</strong> لكل خطوة فعل وصاحب؛ لا يوجد إجراء مطلوب بلا مسؤول. راجع الفرق بين مقدم الطلب ومن يقرر نتيجته في مشروعك.</li>
      <li><strong>حدود MVP:</strong> توجد رحلة من البداية إلى النتيجة، وميزتان مؤجلتان على الأقل مع سبب. إن كانت النهاية مفقودة، أضفها قبل ميزات جديدة.</li>
      <li><strong>ملف قابل للمراجعة:</strong> كل أقسام القالب موجودة بلا فراغات، ومعيار النجاح يصف تجربة ونتيجة قابلة للملاحظة. احفظ نسخة يمكنك مشاركتها أو لصقها في المحادثة.</li>
      <li><strong>صدق المعلومة والجاهزية:</strong> القرارات لها مصادر، ويوجد افتراض موسوم وسؤالان محددان ومن يجيب. لا يلزم حسم كل التفاصيل قبل Grill Me؛ الأسئلة هي مدخل المقابلة، أما غياب المستخدم أو الرحلة فهو سبب لمراجعة السياق أولًا.</li>
    </ol>
    <div class="callout tip">
      <div class="callout-header"><span>ماذا تفعل بعد المراجعة؟</span></div>
      <p>خذ <code dir="ltr">docs/PROJECT_CONTEXT.md</code> إلى موضوع <a href="/learn/discovery-grill-me">Grill Me: استجواب الفكرة واستكشاف المتطلبات</a>. ابدأ بالسؤال المفتوح الأكثر تأثيرًا في الرحلة، وسجل جوابك كقرار أو افتراض مع مصدره. يبقى الانتقال متاحًا؛ اختيار بنود القائمة لا يغني عن مراجعة مخرجك.</p>
    </div>
  </section>
</section>
`;
