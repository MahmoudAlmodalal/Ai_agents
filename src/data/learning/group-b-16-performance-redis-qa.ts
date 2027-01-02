import type { TopicLearningContent } from '@/src/types/learning';
import {
  TopicDraft,
  buildGroupB,
  proposedApproval,
} from '@/src/data/learning/group-b-base.ts';
import { recordIndependentTopicReview } from '@/src/data/learning/group-b-16-19-independent-review.ts';

export const QUESTION_IDS_GROUP_B_16: Record<string, [string, string]> = {
  'database-performance-engineering': ['measure-before-index', 'plan-vs-latency-evidence'],
  'redis-optional-infrastructure': ['cache-need-evidence', 'cache-invalidation-after-update'],
  'integrated-project-qa': ['build-vs-accessibility-evidence', 'test-reproduction-context'],
};

export const VIDEO_CANDIDATES_GROUP_B_16: Record<string, TopicLearningContent['candidateVideos'][number]> = {
  'database-performance-engineering': {
    id: 'database-performance-engineering-video-candidate',
    title: 'EXPLAIN: make it make sense — PGConf.EU 2025',
    url: 'https://www.postgresql.eu/events/pgconfeu2025/sessions/session/6795-explain-make-it-make-sense/',
    purpose: 'مرشح لقراءة query plans وقياس الاستعلامات وتحديد ما إذا كان فهرس مناسباً؛ صفحة الجلسة تصف هذه المحاور وتربط تسجيل الجلسة.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://www.postgresql.eu/events/pgconfeu2025/sessions/session/6795-explain-make-it-make-sense/', evidence: 'صفحة PGConf.EU 2025 تذكر صراحة تفسير query plans ومراقبة ما تبحث عنه قاعدة البيانات لاختيار indexes وإعادة كتابة anti-patterns، وتعرض Watch Session on YouTube. مصدر حديث ومباشر؛ لا يثبت تحسناً على مشروع متعلم. playback/captions/accessibility أو موافقة المالك لم تُراجع.' }],
  },
  'redis-optional-infrastructure': {
    id: 'redis-optional-infrastructure-video-candidate',
    title: 'Cache modernization for speed & resiliency',
    url: 'https://redis.io/resources/videos/cache-modernization-for-speed-and-resiliency/',
    purpose: 'مرشح لمناقشة دوافع cache ومخاطر الأداء ونضج البنية؛ صفحة Redis تذكر فيديو 25 دقيقة. عرضه مؤسسي ومرتبط بـ Redis 8؛ لا يُعامل كمتطلب أو شرح كافٍ لصلاحية/invalidation على تطبيق بسيط.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://redis.io/resources/videos/cache-modernization-for-speed-and-resiliency/', evidence: 'صفحة Redis الرسمية تصف جلسة 25 دقيقة عن architectures للتخزين المؤقت وperformance risks و4-tier cache maturity وRedis 8. الملاءمة لقرار الحاجة جزئية؛ المحتوى المؤسسي لا يحسم invalidation في مشروع فردي. playback/captions/accessibility وموافقة المالك غير منفذة.' }],
  },
  'integrated-project-qa': {
    id: 'integrated-project-qa-video-candidate',
    title: 'Running tests with Playwright',
    url: 'https://learn.microsoft.com/en-us/shows/getting-started-with-end-to-end-testing-with-playwright/running-tests-with-playwright',
    purpose: 'مرشح لتسجيل نتيجة اختبار قابلة للإعادة؛ صفحة Microsoft Learn تذكر headless/headed mode وفحص trace خطوة بخطوة. يلزم إضافة commit/البيئة/المتطلبات الخاصة بمشروع المتعلم.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://learn.microsoft.com/en-us/shows/getting-started-with-end-to-end-testing-with-playwright/running-tests-with-playwright', evidence: 'صفحة Microsoft Learn تسمي Episode 3 وتصف تشغيل Playwright headless/headed واستعمال trace لاستعراض تنفيذ الاختبار خطوة بخطوة. هذا يساند توثيق الدليل، لكنه لا يغطي RTL أو keyboard وحده. التشغيل/captions/accessibility وowner signoff لم تُنفذ.' }],
  },
};

export const TOPIC_DRAFTS_GROUP_B_16: Record<string, TopicDraft> = {
  'database-performance-engineering': {
    slug: 'database-performance-engineering',
    objectives: ['حدد استعلاماً بطيئاً من قياس قابل لإعادة الفحص قبل اقتراح تحسين.', 'قارن query plan/count قبل وبعد ووازن الفهرس بكلفة الكتابة.'],
    sections: [
      { id: 'inputs', heading: 'قِس قبل التعديل', body: 'المدخل مسار القراءة وبياناته من مخرجي الموضوع 46 journey-spec وjourney-log، مع استعلام وبيانات ممثلة وبيئة آمنة. سجل الزمن والحجم وعدد الصفوف. EXPLAIN يوضح الخطة؛ EXPLAIN ANALYZE ينفذ العبارة، فاستخدمه على قراءة آمنة أو dev.' },
      { id: 'example', heading: 'مثال محلول: فلترة حسب الحالة', body: 'افحص استعلام status وcreated_at. قد يفيد index مركب إذا وافق pattern الفلترة والترتيب، لكنه يزيد مساحة وكلفة الكتابة. لا تضفه لمجرد ظهور العمود في WHERE. قبل مقارنة السرعة، افحص معرّفات النتائج على حالات NULL والصفوف غير المرتبطة؛ NOT IN قد يرجع نتيجة فارغة بسبب قيمة مجهولة لا بسبب تطابق قاعدة العمل. في تقرير LEFT JOIN بعمودين، COUNT(CASE ... ELSE 0 END) يعد الأصفار غير الفارغة، حتى صف معدّة بلا طلبات. SUM مع 1 أو 0، أو COUNT مع معرّف الطلب المطابق وNULL ضمنية للحالات الأخرى، يرجعان أعداد pending وclosed الصحيحة لكل معدّة. افحص العمودين قبل وبعد تغيير الطلبات؛ approved خارج العمودين في العينة. لا قياس أداء أو توفر.' },
      { id: 'join-grain', heading: 'مستوى التجميع قبل الربط', body: 'مختبر SQLite بثلاث علاقات: JOIN مباشر يعطي A عدد إعارات 4 ومجموعها 8 وصيانات 4 من صفوف متضاعفة. DISTINCT يرجع عدد 2 لكن مجموع 2؛ التجميع حسب المعدّة قبل الربط يعطي 2،4،2. بعد إضافة L4 بكمية 3، تجميع الإعارات حسب المعدّة والكمية يعطي صفين لـ A. ربطهما بتجميع الصيانة حسب المعدّة ثم GROUP BY يعيد ثلاثة صفوف نهائية لكن A=(3،7،4). تجميع SUM(n) وSUM(total_qty) حسب المعدّة قبل الربط يعيد A=(3،7،2)، وB=(1،1،0)، وC=(0،0،0). COUNT(*) في نتيجة التجميع الأول يعد مجموعتي كمية لا ثلاث إعارات. اقرأ الصفوف المصدرية وحدد مفتاح ومستوى كل علاقة؛ لا قياس أداء أو رصيد فعلي أو PostgreSQL.' },
      { id: 'prefetch-filter', heading: 'قِس التحميل المسبق مع نفس شروط العلاقة', body: 'مختبر Django 5.2/SQLite: قائمة الفئات مع معدات متاحة فقط، B بلا معدات متاحة وC بلا معدات. لفئة واحدة، filter لكل فئة/تحميل كامل ثم filter/Prefetch مفلتر بـ to_attr يعطي 2/3/2 استعلامات؛ لثلاث فئات 4/5/2 مع نفس المعرّفات والترتيب. all بعد التحميل الكامل يعطي 2 لكن يضيف معدات غير متاحة. قائمة available_items المحمّلة لا تضيف استعلامًا، وقراءة العلاقة الكاملة تضيف 3 وتظل كاملة. بعد تغيير CAM-1 إلى غير متاحة باستعلام مستقل، النسختان المحمّلتان سابقًا تعرضان CAM-1 وCAM-2 دون SELECT. تحديث الفئة يعيد فتح قراءة العلاقة العادية، لكنه لا يعيد بناء قائمة to_attr. تحميل مفلتر جديد يرجع CAM-2 فقط وفئتين فارغتين بـ 2 SELECT، مع بقاء الصفوف الأربعة. فحص معزول لقراءات وتعديل تدريبي واحد، لا زمن أو ذاكرة أو API أو PostgreSQL أو تزامن.' },
      { id: 'date-range-index', heading: 'صحة النتيجة قبل تحسين فلترة الوقت', body: 'مختبر خطة نطاق التاريخ يقارن date(column) مع نطاق نصف مفتوح على نفس فهرس SQLite: نص UTC ثابت العرض يعيد نفس 24 معرفًا، SCAN مقابل SEARCH. الحد الأعلى الشامل يضيف منتصف اليوم التالي، وإزاحتان مختلطتان تعطيان عدد 25 في كل استعلام مع معرف مختلف. بعد تحويل النصين ذوي المعنى المعلوم يعيد الاستعلامان نفس 25 معرفًا. لا يثبت ذلك سرعة أو خطة PostgreSQL أو صحة ترحيل بيانات مشروع.' },
      { id: 'literal-search', heading: 'ثبّت معنى رموز البحث قبل قياسه', body: 'في SQLite تدريبية مع تمرير النمط كمعامل في الطريقتين، LIKE يفسر % و_ كرموز نمط حتى مع ربط المعامل. المثال يفترض بحث جزء من الاسم مع معاملة هذه الرموز حرفيًا؛ يهرب حرف ESCAPE نفسه أولًا ثم الرموز، ويضيف % المقصودة حول النص بعد ذلك. افحص المعرّفات الفعلية والمتوقعة، وحالات الاسم NULL والبحث الفارغ والأحرف المختلطة. بعد حالات الرموز نقيس LIKE الافتراضي مع Camera وcamera مقابل instr الحساس للحروف (14 و15 مقابل 14)، وÉcran مقابل écran (16 فقط). الصيغتان العربيتان لأداة المختلفتان في تمثيل الهمزة ترجعان 18 أو 19 دون تطبيع؛ NFC على الاسم والكلمة معًا يعيد 18 و19 دون تعديل الأصل. لا حذف للتشكيل ولا سياسة لغة عامة، ولا قياس أداء أو PostgreSQL أو صلاحيات وأمان التطبيق. لا تجمع p95 بالمتوسط البسيط أو المرجّح؛ المجموعتان قد تتطابقان في عدد المحاولات وp95 مع اختلاف مئين العينات المجمعة. وثّق طريقة القياس والمدة الأصلية والتغطية أو سجّل المئين الكلي غير مؤكّد.' },
      { id: 'latest-reading', heading: 'اختيار السجل الأحدث قبل فلترة الحالة', body: 'مختبر أحدث قراءة: MAX لوقت الرصد مع الربط قد يكرر المعدّة عند تعادل الوقت، وMAX لمعرّف الوصول قد يعيد قراءة أقدم وصلت متأخرة رغم صحة العدد. ROW_NUMBER لكل معدّة ووقت الرصد ثم معرّف الوصول وفق عقد تدريبي يختار القراءة 3، ويحفظ C بلا قراءة. فلترة AVAILABLE قبل الرتبة تعيد حالة تاريخية؛ بعد الرتبة تظهر B فقط. اختبر قراءة قديمة متأخرة وأخرى أحدث وتوثيق سياسة التعادل والغياب والحداثة. الجزء الثاني من المختبر يثبت وقت تقييم 27 وعمرًا مسموحًا 5 شاملًا: A عند الحد صالحة، B قديمة، C بلا قراءة، D عند الوقت الحالي، وE مستقبلية لا تعود بصمت إلى قراءة سابقة. UNKNOWN يحتفظ بالسبب ووقت الرصد التاريخي، ونفس الصفوف مع وقت التقييم محفوظة في CSV بالذاكرة؛ لا فحص لواجهة أو تصدير مشروع. لا يثبت هذا التوفر الفعلي أو الأداء أو PostgreSQL أو API.' },
      { id: 'union-event-identity', heading: 'تساوي القيمة لا يعني تساوي الحدث', body: 'مختبر SQLite: مصدران يفترض عقد العينة نطاق هوية مشتركًا. E1 وE2 لهما CAM+2، ونسخة E2 تتكرر، وE3=TRIPOD-1. UNION على المعدة والكمية يعطي CAM=2، UNION ALL يعطي 6، وفحص الهوية والتفاصيل قبل التجميع يعطي CAM=4 وTRIPOD=-1 وثلاثة أحداث. اختلاف كمية E2 أو المعدّة مع نفس الكمية ينتج CONFLICT بلا مجموع، مع بقاء الخمسة صفوف الخام. إزالة الصف المحقون في الذاكرة تعيد التقرير. هذا مجموع حركات لا رصيد. وثّق هوية الحدث ونطاقها وسياسة التعارض؛ لا اكتمال مصدر أو تزامن أو API أو قياس أداء.' },
      { id: 'weighted-known-mean', heading: 'متوسط المعلوم والمقام الصحيح', body: 'مختبر SQLite: 90 مجموع 7 قياسات معلومة من 10. متوسط متوسطات المجموعات 25/3، والمتوسط المعلوم الحقيقي 90/7؛ تحويل NULL لصفر يعطي 9، والقسمة الصحيحة 12. اجمع SUM وCOUNT(duration) ثم اقسم قسمة حقيقية، وارفض المتوسط الكامل دون تغطية كاملة. مجموعة بلا قياسات معلومة تبقى NULL. تصنيفان متداخلان يشتركان في B-1؛ جمعهما يعطي 11 عضوية، 8 معلومة، مجموع 110 ومتوسط 13.750، لا متوسط المحاولات الفريدة. إزالة تكرار الهوية المركبة batch/slot قبل الربط تعيد 10 و7 ومجموع 90؛ SUM(DISTINCT duration) يعطي 30 ويحذف قياسات مختلفة بقيم متساوية. لا تخلط المتوسط الحسابي بـ p95 أو تدّعِ قياس زمن فعلي.' },
      { id: 'coverage-numeric-boundary', heading: 'تغطية كاملة مع فشل حساب المجموع', body: 'مختبر SQLite بصفين صحيحين في كل عينة: مجموع F البالغ 9223372036854775807 صالح؛ عند إضافة 2 في G يحدث integer overflow رغم اكتمال القياس 2/2. مجموع Python الصحيح 9223372036854775809، لكن TOTAL التقريبي متساوٍ للعينتين وتحويله إلى int يعطي 9223372036854775808 لكلتيهما. لا تحوّل خطأ الحساب إلى صفر أو تعتمد التقريب إن كان العقد يتطلب عددًا صحيحًا. عينة حدودية فقط، لا قياسًا واقعيًا أو استراتيجية تجميع أداء.' },
      { id: 'sort-field', heading: 'معامل الترتيب ليس اسم عمود', body: 'عينة SQLite: ORDER BY ? بقيمة نصية qty لا يختار العمود، فيرجع A,B,C,D بالمعرف الثانوي. مفاتيح ترتيب ثابتة من العقد ترجع B,D,C,A تصاعديًا وA,C,B,D تنازليًا مع حفظ فلتر الفئة كمعامل. مفتاح غير معروف يرجع INVALID_SORT دون قراءة، بخلاف فئة لا تطابق صفوفًا READY وقائمة فارغة. افحص المعرّفات والترتيب والرفض قبل قياس الأداء، لا API أو صلاحيات أو PostgreSQL.' },
      { id: 'order-contract', heading: 'الترتيب الكامل قبل تحديد أول النتائج', body: 'في SQLite ببيانات ثابتة، reverse_unordered_selects أظهر أول صفين 101 و102 مقابل 105 و104 رغم ثبات الصفوف الخمسة وقيمها. ترتيب الأولوية فقط مع مساري فهرسة أعاد 102 و103 مقابل 104 و103 بسبب التعادل. العقد التدريبي priority DESC,id ASC يحسم التعادل ويرجع 102 ثم 103 مع المسارين. في جدول مستقل للمواعيد، SQLite تصاعديًا تضع NULL أولاً. تطبيع NULL مؤقتًا عبر COALESCE إلى 9999-12-31 يصطدم بتاريخ حقيقي مسموح في العينة ويعيد أول 3 معرّفات 203،204،201؛ الترتيب الصريح NULLS LAST مع id يعيد 203،204،202 مع نفس العدد ودون تغيير الصفوف الأربعة. افصل الغياب عن التاريخ الحقيقي. سجل إصدار المحرك والمخرجات، ولا تعتبر عدم ظهور الفرق ضمان ترتيب بلا ORDER BY؛ لا قياس سرعة أو PostgreSQL أو API أو تجميد بين الصفحات.' },
      { id: 'exercise', heading: 'برومبت مقارنة', body: 'تجارب فهرس البحث ونطاق التاريخ وتغطية القياس وتجميع المئين تتوقف كذلك إذا كانت تأكيدات Python معطلة. تجارب SQLite الإضافية التسع للتقارير وتجربة Django للتحميل المسبق ترفض التشغيل إذا كانت تأكيدات Python معطلة. برومبت: «اجمع query والخطة والحجم من test، اقترح تغييراً واحداً وقارن قبل/بعد. لا تنفذ كتابة ولا تعلن تحسناً من الخطة وحدها». سلّم القياس إلى قرار Redis.\n\nمختبر Python المحلي يرفض تشغيل العينة إذا كانت فحوص assert معطلة بخيار -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني أن فحص التدريب لم يُنفّذ؛ لا تسجّل نجاحًا ولا تعتبر نتيجة التدريب اختبارًا لمنتجك.' },
      { id: 'running-total-period-scope', heading: 'فترة العرض ليست دائمًا فترة الحساب', body: 'في مختبر PostgreSQL المضمّن، عند عرض لحظة 11 توجد نفس الحركتين 13 و22. فلترة الفترة قبل SUM OVER تعطي حركة الفترة A=4 وB=-2؛ حساب كامل التاريخ في CTE ثم الفلترة يعطي A=5 وB=5 من بداية صفر المتفق عليها للعينة، مع مجموع سابق A=1 وB=7. بعد وصول حدث 14 بقيمة +3 عند لحظة 9، تبقى حركة الفترة ومعرفا العرض كما هما؛ التاريخ المعروف الآن A=8 وB=5 مقابل نتيجة التقرير السابق A=5 وB=5 المحفوظة في ذاكرة التدريب فقط. إعادة الحساب ليست استعادة التقرير السابق؛ يلزم سياسة وقت المعرفة أو نسخة محفوظة. لا تستبدل تاريخًا مجهولًا أو رصيدًا ابتدائيًا مجهولًا بصفر. لا مخزون حقيقي أو قياس أداء.' },
    ],
    practicalSteps: [
      { id: 'baseline', instruction: 'حدد استعلام رحلة المستخدم وسجل مصدره وبيئته وزمنه وحجم البيانات.', expectedOutput: 'docs/DB_PERFORMANCE_BASELINE.md بخطة أو مقياس فعلي.' },
      { id: 'one-change', instruction: 'جرّب تحسينا واحداً في test وقارن الخطة والزمن والصفوف.', expectedOutput: 'جدول قبل/بعد مع كلفة الكتابة والتخزين؛ القياس غير المنفذ Not Run.' },
      { id: 'decision', instruction: 'وثق سبب اعتماد/رفض التغيير وmigration إن لزم.', expectedOutput: 'قرار مرتبط بقياس دون تعديل قاعدة إنتاج.' },
    ],
    workedExample: { id: 'query-plan-record', title: 'خطة قراءة', context: 'استعلام test يفلتر status ويرتب created_at.', result: 'تسجل environment=test وحجم العلاقة والخطة. يمكن إبقاء sequential scan إذا الجدول صغير؛ لا يدعى فرق أداء قبل إعادة القياس.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'ما الذي يسبق إنشاء فهرس؟', options: ['ملاحظة استعلام وخطة/قياس مناسب.', 'فهرس كل عمود.', 'نقل البيانات إلى Redis.'], correct: 0, explanation: 'القياس يحدد المشكلة والفهرس له كلفة.' },
      { objective: 2, prompt: 'Index Scan في plan يثبت ماذا؟', options: ['أن query أسرع دائماً.', 'أن الخطة استخدمت فهرساً؛ يلزم قياس سياقي للمقارنة.', 'أن الصيانة لم تعد لازمة.'], correct: 1, explanation: 'نوع الخطة وحده لا يثبت زمن المستخدم أو تحسناً.' },
    ],
    outputs: [{ id: 'db-baseline', description: 'Query وخطة/زمن وبيئة وحجم بيانات.' }, { id: 'db-change', description: 'مقارنة وقرار index مع كلفته.' }],
    criteria: [
      { id: 'measurement-context', outputId: 'db-baseline', name: 'سياق القياس', description: 'الاستعلام والبيئة والبيانات واضحة والفحص آمن.', evidencePrompt: 'أرفق اسم query وبيئة وتاريخ القياس.' },
      { id: 'tradeoff', outputId: 'db-change', name: 'مفاضلة موثقة', description: 'القرار يقارن نتيجة وكلفة ولا يفترض التحسن.', evidencePrompt: 'أرفق خطة قبل/بعد أو صرح بأن المقارنة لم تجر.' },
    ],
    reviewNote: 'راجع المؤلف تحذير تنفيذ EXPLAIN ANALYZE وكلفة الفهرس. يقبل المثال عدم إضافة index عند غياب حاجة ويمنع ادعاء فرق غير مقاس.',
  },
  'redis-optional-infrastructure': {
    slug: 'redis-optional-infrastructure',
    objectives: ['قرر Redis وفق مشكلة مقاسة ومتطلبات تبرر خدمة إضافية.', 'إن اعتمد cache فحدد TTL والإبطال ومصدر الحقيقة واختبر stale/failure.'],
    sections: [
      { id: 'inputs', heading: 'قرار مشروط', body: 'المدخل مخرجا الموضوع 47 db-baseline وdb-change وقياس الوصول ومتطلبات التوافر. قارن Redis بتحسين SQL أو cache داخل العملية أو عدم cache، مع كلفة التشغيل والمراقبة والخصوصية.' },
      { id: 'example', heading: 'مثال محلول: cache-aside', body: 'افحص key مع TTL؛ عند miss اقرأ المصدر ثم خزّن. عند التحديث أبطل key أو اتبع TTL محدداً. في هذا النمط تبقى قاعدة البيانات المعتمدة مصدر الكتابة، وRedis نسخة cache قابلة لإعادة البناء. لا تخبئ بيانات أشخاص بلا عزل.' },
      { id: 'confirmed-absence', heading: 'غياب مؤكد مقابل مصدر مجهول', body: 'مختبر الغياب المؤكد في المخبأ: الصفر قيمة موجودة، ونتيجة الغياب الموثوقة تخزّن بمدة 5 ثوانٍ في العينة مقابل 60 للقيمة؛ لا تخزّن فشل المصدر كمعلومة غياب. الإنشاء دون إبطال يبقي نتيجة غياب قديمة حتى حدها، والإبطال بعد إنشاء مؤكد يسمح بالقراءة الجديدة. انتهاء نتيجة الغياب مع فشل المصدر يعني مجهولًا؛ حذف مؤكد دون إبطال قد يبقي قيمة موجودة حتى TTL، والإبطال الموجه يتيح قراءة الغياب؛ عند H فشل قراءة المخبأ يتيح تجاوزًا مصطنعًا لكتالوج عام؛ المصدر يجد 6 بلا كتابة ثم يتعافى المخبأ. I غياب مصدر مؤكد لكن كتابة المخبأ تفشل؛ لا ندعي أنه مخزّن، وقراءة جديدة بعد الإنشاء تجد 8. J فشل كلي مجهول، ثم غياب مؤكد أثناء تجاوز المخبأ، ثم تخزين الغياب بعد تعافي المخبأ. سجّل 21 قراءة مصدر وأربعة أخطاء مخبأ اصطناعية، لا قياس Redis أو أداء حقيقي. العينة بمفاتيح H/I/J فارغة بدايةً، لا تعافي قيم قديمة أو رد كتابة مفقود.' },
      { id: 'shared-miss', heading: 'قراءات متزامنة لمفتاح غائب', body: 'وجود cache لا يضمن قراءة المصدر مرة لكل مفتاح عند غيابه. في مختبر asyncio ثلاث مهام تتزامن بحاجز قبل رد المصدر المحلي؛ ثلاث قراءات مستقلة مقابل قراءة مشتركة واحدة. عند فشل المصدر يفشل المنتظرون ولا تُخزّن القيمة ولا تبقى المهمة الفاشلة؛ محاولة لاحقة صريحة تستعيد القيمة. نفّذ الاستعادة والقراءة في سطر مستقل قبل assert حتى لا يكون الأثر نفسه داخل التأكيد. تجارب المخبأ الخمس تتوقف إذا كانت التأكيدات معطلة. سجّل عدد طلبات المصدر ونطاق المفتاح وحدود الفشل، ولا تستنتج تحسن الزمن أو تنسيق العمليات الموزعة؛ إلغاء A بانتظار مباشر يلغي B والمهمة، فيبدأ C قراءة ثانية. مع shield يستمر B وينضم C للمهمة الأصلية؛ تثبت قراءة واحدة، والمرجع يبقى حتى اكتمال المهمة. عند إلغاء كل المنتظرين اختبرنا سياسة استمرار القراءة: نجاحها يملأ المفتاح، وفشلها يلاحظه مراقب اكتمال المهمة دون تخزين أو إعادة آلية؛ طلب صريح جديد يعيد القراءة. في عينة مفتاحين مستقلين، B وD ينتظران mic وA وC ينتظران camera. إكمال mic أولًا لا ينهي camera؛ فشل camera يترك Mic مخزنة، وطلب camera جديد بعد التعافي يصل إلى مصدره مرة ثانية. العدد 2/1 والنتائج الدقيقة، لا دمج عالمي للمهمات؛ لا قياس حمل أو صلاحيات. مهلة منتظر A المفعّلة بعد الحاجز تعطيه TimeoutError فقط: B وC تصل إليهما القيمة وقراءة واحدة. مهلة المصدر تعطي A وB TimeoutError ولا تبقى قيمة أو مهمة؛ طلب صريح جديد بعد الفشل يقرأ المصدر ثانية. المهلة مفعّلة عمدًا لا قياس مدة. سياسة إلغاء المهمة عند آخر منتظر واختيار مدة المهلة والإبطال وتغير المصدر تحتاج فحوصًا مستقلة.' },
      { id: 'filter-key', heading: 'مفتاح المخبأ حسب عوامل الرد', body: 'مختبر محلي لقائمة عامة ثابتة: مفتاح المسار وحده يجعل طلب المحجوز يرجع معرّفات المتاح مع قراءة مصدر واحدة، بينما مفتاح المسار والفلتر يرجع المعرّفات الصحيحة مع قراءتين. في الجزء الثاني القيم الفعلية بعد التحقق توحّد الافتراضي والصريح وترتيب أسماء المعاملات: 3 قراءات ومفاتيح مقابل 5 للنص الخام المفكّك. حذف الفرز يعطي قراءتين لكن يعيد المعرّفات بترتيب خاطئ؛ 3 طلبات غير صالحة تُرفض قبل البحث ولا تضيف قراءات أو مفاتيح. في قائمة ثابتة مستقلة، حذف رقم الصفحة أو حجمها يعيد معرّفات خاطئة؛ المفتاح الكامل يعطي 4 قراءات و4 مفاتيح وصفحة فارغة يعاد استخدامها دون قراءة إضافية. اختبر الفلتر والفرز والصفحة عند تأثيرها على الرد قبل مقارنة الأداء. لا يثبت المثال لقطة ثابتة مع تغيّر البيانات. عدد القراءات ليس قياس زمن؛ لم يُشغّل Redis أو DB أو صلاحيات. راجع تمرين تغيّر الإذن في الموضوع 43 بشكل مستقل.' },
      { id: 'cache-schema-version', heading: 'توافق شكل الرد مع إصدار المخبأ', body: 'مختبر Python محلي: v1 يحمل stock وv2 يحمل availableQuantity؛ فحص TTL وحده لا يكشف اختلاف العقد. مفتاح بمساحة إصدار الشكل يعزل كتابة النسخة القديمة، وفحص القيمة يتحقق من الإصدار والهوية والشكل والكمية حتى عند وجود مفتاح v2. صفر صحيح hit؛ بيانات غير متوافقة تُقرأ من المصدر، وفشل المصدر UNKNOWN لا صفر. 14 قراءة مصدر اصطناعية؛ لا Redis أو DB أو نشر أو تزامن أو زمن. سياسة التوافق والإبطال والتنظيف قرار منفصل.' },
      { id: 'exercise', heading: 'برومبت قرار', body: 'برومبت: «استخدم القياس لتقرر هل يلزم Redis. قارن البدائل وكلفة التشغيل. إن أوصيت به فحدد key/TTL/invalidation/failure behavior واختبر stale data». قد يكون القرار تأجيله.\n\nمختبر Python المحلي يرفض تشغيل العينة إذا كانت فحوص assert معطلة بخيار -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني أن فحص التدريب لم يُنفّذ؛ لا تسجّل نجاحًا ولا تعتبر نتيجة التدريب اختبارًا لمنتجك.' },
    ],
    practicalSteps: [
      { id: 'decision-record', instruction: 'اكتب المشكلة والقياس والبدائل وكلفة Redis وسلوك النظام عند التعطل.', expectedOutput: 'docs/REDIS_DECISION.md يقرر adopt/defer/no وسبباً أو فجوة.' },
      { id: 'cache-contract', instruction: 'إذا اعتمدته كـ cache، حدد key غير حساس يميّز عوامل الرد ونطاقه وTTL وإبطالاً ومصدر الكتابة المرجعي في هذا التصميم.', expectedOutput: 'جدول key/value/TTL/invalidation/privacy؛ وإلا اكتب غير منطبق.' },
      { id: 'failure-check', instruction: 'اختبر hit/miss/stale/unavailable على test إذا شغلت الخدمة.', expectedOutput: 'نتيجة حقيقية أو Not Run؛ المصدر الأصلي معروف عند failure.' },
    ],
    workedExample: { id: 'defer-redis', title: 'قرار تأجيل', context: 'قياس مشروع صغير لا يظهر bottleneck قراءة.', result: 'Decision=defer. Keep DB query and remeasure with representative growth; no cache dependency or code added.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'متى يكون عدم استخدام Redis معقولاً؟', options: ['لا يوجد قياس أو شرط يبرر التشغيل الإضافي.', 'كل PostgreSQL يحتاجه.', 'لا يمكن رفضه.'], correct: 0, explanation: 'التعقيد يحتاج سبباً؛ التأجيل قرار سليم عند غياب الحاجة.' },
      { objective: 2, prompt: 'في نمط cache-aside، ما الذي يقلل stale بعد تعديل المصدر؟', options: ['TTL/invalidation مرتبطان بتحديث المصدر ومختبران.', 'تسمية key باسم الشخص.', 'اعتبار قيمة cache هي مصدر الكتابة المعتمد.'], correct: 0, explanation: 'في نمط cache-aside تحدد قاعدة البيانات المعتمدة مصدر الكتابة؛ Redis هنا نسخة cache مؤقتة. تصاميم Redis الأخرى قد تختلف.' },
    ],
    outputs: [{ id: 'redis-decision', description: 'قرار مبني على قياس لإضافة Redis أو تأجيله.' }, { id: 'cache-policy', description: 'عقد key وTTL والإبطال والخصوصية عند اعتماده.' }],
    criteria: [
      { id: 'choice-evidence', outputId: 'redis-decision', name: 'سبب الاختيار', description: 'القرار مرتبط بقياس أو يحدد فجوة القياس وخطوتها.', evidencePrompt: 'أرفق baseline أو ما لم يجر وخطوة جمعه.' },
      { id: 'consistency', outputId: 'cache-policy', name: 'مصدر واتساق', description: 'عند الاعتماد يكون TTL والإبطال ومصدر الحقيقة واضحاً.', evidencePrompt: 'اعرض key غير حساس وTTL وسيناريو stale.' },
    ],
    reviewNote: 'راجع المؤلف اختيار Redis كخدمة cache اختيارية وأن تأجيلها مخرج صحيح. المثال محدد بنمط cache-aside؛ لا يعمم دور Redis على تصاميم تخزين أخرى.',
  },
  'integrated-project-qa': {
    slug: 'integrated-project-qa',
    objectives: ['اربط المتطلبات الحرجة بمستويات اختبار وأدلة قابلة للإعادة.', 'راجع الوظائف والأمان والوصولية والتوافق مع حالات Passed/Failed/Not Run.'],
    sections: [
      { id: 'inputs', heading: 'ابدأ بالمتطلب والمخاطر', body: 'المدخل PRD/SRS وAPI contract والفحوص السابقة، ومنها مخرجا الموضوع 48 redis-decision/cache-policy ونتيجة فحص cache إن اعتمده المشروع. حدد رحلة ومخاطر ثم اختر فحصاً مناسباً. build ناجح لا يثبت الوصولية أو كل الرحلات. اختَر مثال QA حسب الدليل الناقص: تغطية حالة، عقد قبول، رحلة كيبورد، اسم محسوب، استمرار التركيز أو وصف الحالة. لا يُسجّل اختيار المثال نتيجة فحص. حالة من واجهة الدورة: عنوان بطاقة SRS عند 320×480 CSS px وخط جذر برمجي 32px تحسن من 92×2416 إلى نحو 249×378؛ فحص التركيز والظهور ونقطة المركز والعودة مع حفظ البحث. إعادة التدفق 1.4.10 وتكبير النص 1.4.4 وعدم حجب عنصر التركيز 2.4.11 ووضوح المؤشر 2.4.7 أدلة منفصلة. التكبير البرمجي ليس تكبير المتصفح الأصلي؛ التكبير الأصلي وفحص الحلقة بصريًا وقارئ الشاشة لم تُنفذ في هذا الدليل. لا استنتاج امتثال شامل.' },
      { id: 'example', heading: 'مثال محلول: عزل بيانات', body: 'متطلب "يرى المستخدم بياناته فقط" يرتبط باختبار API يطلب سجل غيره، وE2E يفحص رسالة الرفض، ومراجعة يدوية تمنع تسرب الاسم. لكل تجربة بيئة test.' },
      { id: 'status-description', heading: 'رسالة مرئية ووصف محسوب', body: 'HTML تدريبي: زران باسم احفظ ورسالة مرئية مطابقة، لكن aria-describedby في الأول يشير لمنطقة حالة لها aria-label فيقرأ الوصف عنوان الحالة فقط؛ الثاني يشير للنص الداخلي ويعرض الوصف الفعلي قبل الخطأ وبعده وعند محاكاة الاستعادة. افحص النص والاسم والوصف والتركيز في متصفح محدد؛ مرجع غير موجود قد يبقي النص ظاهرًا دون وصف. يظهر في حالة الفشل أيضًا status مستقل باسم حالة الاتصال؛ المحدد بالدور وحده يصير غامضًا في القسم. نتحقق من الاسمين ونصّيهما منفصلين، ومع الاستعادة تختفي رسالة الاتصال في المحاكاة. وجود منطقتي حالة مشروع هنا، لا دليل عيب أو فشل حفظ فعلي. لا يثبت هذا إعلان قارئ شاشة أو حفظًا حقيقيًا أو API أو امتثالًا شاملًا.' },
      { id: 'blank-title-contract', heading: 'إعادة إنتاج العيب ليست نجاح المتطلب', body: 'مختبر HTML تدريبي: required يرفض الفراغ تمامًا لكنه يسمح بثلاث مسافات. النسخة الأولى تضيف صفًا فارغًا، فتنجح إعادة إنتاج العيب ويفشل معيار القبول. النسخة الثانية تفحص trim وتمنع الصف مع وصف خطأ مرتبط بالحقل؛ صحّح المدخل وتحقق من إضافة عنوان صالح وزوال الخطأ مع بقاء التلميح. سجّل ما شاهدته فقط؛ لا يثبت المثال حفظًا حقيقيًا أو تحققًا خادميًا أو نطق قارئ شاشة.' },
      { id: 'exercise', heading: 'برومبت تقرير', body: 'برومبت: «راجع traceability matrix والنتائج. لا تحول Not Run إلى Passed. أضف خطوات الإعادة والبيئة والتاريخ وأثر الفشل». سلّم الفجوات إلى خيار التشغيل التالي.' },
    ],
    practicalSteps: [
      { id: 'trace', instruction: 'اربط كل متطلب حرج باختبار أو مراجعة ودليل.', expectedOutput: 'docs/QA_EVIDENCE.md يحوي requirement/test/evidence/status.' },
      { id: 'risk-check', instruction: 'نفذ الفحوص الملائمة على test ببيانات آمنة.', expectedOutput: 'نتائج بوقت وأمر وبيئة؛ ما لم ينفذ Not Run مع السبب.' },
      { id: 'prioritize', instruction: 'صنف الفجوات حسب أثرها واكتب المالك والخطوة.', expectedOutput: 'قائمة عيوب فيها إعادة إنتاج وقرار حجب إصدار إن لزم.' },
    ],
    workedExample: { id: 'privacy-trace', title: 'تتبع خصوصية', context: 'متطلب عزل سجلات المستخدمين.', result: 'REQ-PRIV-01 → API other-owner forbidden test; UI disclosure review remains Not Run. لا يعلن الإطلاق حتى تحسم الفجوة.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'نجح build ولم يجر RTL أو keyboard. كيف تسجل؟', options: ['كل الوصولية Passed.', 'build Passed، وفحصا RTL/keyboard Not Run.', 'احذف المتطلب.'], correct: 1, explanation: 'كل نتيجة تخص فحصاً منفذاً ولا تعمم نتيجة build.' },
      { objective: 2, prompt: 'ما الذي يجعل QA evidence قابلاً لإعادة الاستخدام؟', options: ['اسم الاختبار وحده.', 'متطلب وبيئة وأمر ونتيجة وخطوات.', 'رقم إجمالي بلا سياق.'], correct: 1, explanation: 'السياق والخطوات يتيحان إعادة التجربة وتفسيرها.' },
    ],
    outputs: [{ id: 'qa-matrix', description: 'مصفوفة متطلبات وفحوص ونتائج قابلة للإعادة.' }, { id: 'qa-gaps', description: 'فجوات وأثر ومالك وخطوة وحالة release.' }],
    criteria: [
      { id: 'traceability', outputId: 'qa-matrix', name: 'تتبع الدليل', description: 'لكل مطلب فحص مناسب أو Not Run صريح.', evidencePrompt: 'أرفق مطلباً وبيئة وأمراً ونتيجة.' },
      { id: 'blocker', outputId: 'qa-gaps', name: 'فجوة مملوكة', description: 'الفجوة لها أثر وخطوة ولا تختفي من بوابة الإصدار.', evidencePrompt: 'اعرض فجوة ومالكها وما يمنع حسمها.' },
    ],
    reviewNote: 'راجع المؤلف build مقابل accessibility وربط مطلب خصوصية بعدة أدلة. الحالات غير المنفذة تبقى واضحة.',
  },
};

const INDEPENDENT_REVIEW_NOTES_GROUP_B_16: Record<string, string> = {
  'database-performance-engineering': 'قرأت هدف القياس المتكرر ومقاطع خط الأساس وN+1 والفهرس والتزامن والتقرير. المثال الآن يطابق بيئة test في سياقه ونتيجته. db-baseline وdb-change يقدمان سياقاً وقرار مفاضلة واضحين ويغذيان قرار Redis التالي. الأمثلة توضيحية؛ لم ينفذ قياس على مشروع متعلم.',
  'redis-optional-infrastructure': 'راجعت مساري cache والمهام الخلفية بوصف Redis اختياراً مشروطاً، مع مصدر حقيقة وTTL والإبطال والخصوصية وسلوك التعطل. خيار التأجيل مخرج صالح عند غياب دليل حاجة. redis-decision وcache-policy يستهلكهما موضوع QA؛ لم تشغّل خدمة Redis أو فحوصها هنا.',
  'integrated-project-qa': 'راجعت ربط المتطلب بالفحص والدليل، وتغطية التصميم والتجاوب والوصولية والتكامل وإعادة الفحص. المثال يفصل فحص API عن مراجعة الواجهة التي تبقى Not Run، ومخرجا qa-matrix وqa-gaps ينتقلان إلى قرارات التشغيل دون ادعاء مرور فحوص فعلية.',
};

recordIndependentTopicReview(TOPIC_DRAFTS_GROUP_B_16, INDEPENDENT_REVIEW_NOTES_GROUP_B_16,
  'راجعت السؤالين والخيارات ومفتاح كل إجابة والتعليل مقابل الهدف والمحتوى؛ لا يوجد مفتاح ملتبس أو ادعاء يتجاوز الدرس. سياسة النقاط المقبولة في issue #70 تمنح نقطة للصحيح وصفر للخطأ أو غير المجاب، مع محاولات غير محدودة وتفسير بعد الإرسال وحفظ كل المحاولات بإصدارات السؤال والسياسة. هذا لا يثبت إتقان المتعلم.',
  'راجعت المخرجين ومطابقة كل معيار لمخرجه وسؤال الدليل. سياسة التقييم العملي المقبولة في issue #70 ذاتية بثلاثة مستويات وبلا حد إتقان أو تحقق مستقل للصحة.',
);

export const LEARNING_CONTENT_GROUP_B_16: Record<string, TopicLearningContent> =
  buildGroupB(TOPIC_DRAFTS_GROUP_B_16, QUESTION_IDS_GROUP_B_16, VIDEO_CANDIDATES_GROUP_B_16);

// Review evidence is part of the saved content snapshot; refresh older offline copies.
for (const content of Object.values(LEARNING_CONTENT_GROUP_B_16)) content.contentVersion = 2;
// Topic 47 includes a new N+1 worked example in the saved lesson.
LEARNING_CONTENT_GROUP_B_16['database-performance-engineering'].contentVersion = 34;
// Topic 48's saved lesson adds a stale-cache timeline.
LEARNING_CONTENT_GROUP_B_16['redis-optional-infrastructure'].contentVersion = 19;
// Topic 49 includes keyboard defect evidence and a worked example for a filtered-out test.
LEARNING_CONTENT_GROUP_B_16['integrated-project-qa'].contentVersion = 12;
