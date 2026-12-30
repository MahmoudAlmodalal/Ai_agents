import { QUANTITY_RUBRIC_BRIDGE } from '@/src/data/quantityLabEvidence';
import type { TopicLearningContent } from '@/src/types/learning';
import {
  TopicDraft,
  buildGroupB,
  proposedApproval,
} from '@/src/data/learning/group-b-base.ts';

export const QUESTION_IDS_GROUP_B_13: Record<string, [string, string]> = {
  'python-backend-foundation': ['venv-vs-secret-storage', 'runtime-input-validation-vs-type-hints'],
  'postgresql-database-setup': ['least-privilege-db-role', 'dev-connection-evidence'],
  'backend-architecture-api-contracts': ['contract-fields-before-route', 'borrowhub-optional-rule'],
};

export const VIDEO_CANDIDATES_GROUP_B_13: Record<string, TopicLearningContent['candidateVideos'][number]> = {
  'python-backend-foundation': {
    id: 'python-backend-foundation-video-candidate',
    title: 'Structuring a Python Application (Overview)',
    url: 'https://realpython.com/videos/structuring-python-application/',
    purpose: 'مرشح لتقسيم مشروع Python إلى ملفات/حزم مع نظرة إلى تنظيم Django وFlask. لا يفرض هيكلاً واحداً؛ يستخدم المتعلم الهيكل الذي توافق عليه متطلبات المشروع.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://realpython.com/videos/structuring-python-application/', evidence: 'صفحة Real Python تسمي الفيديو وتذكر layouts لسكريبتات وحزم قابلة للتثبيت وتطبيقات ويب منها Flask وDjango. هذا يناسب بنية المجلدات والحدود، لا يغطي أسرار أو deployment. التشغيل/captions/accessibility ومراجعة المالك لم تُنفذ.' }],
  },
  'postgresql-database-setup': {
    id: 'postgresql-database-setup-video-candidate',
    title: 'Create database using PgAdmin — English',
    url: 'https://spoken-tutorial.org/watch/RDBMS%2BPostgreSQL/Create%2Bdatabase%2Busing%2BPgAdmin/English/',
    purpose: 'مرشح لإنشاء قاعدة محلية من pgAdmin مع شاهد مرئي على إعدادها. صفحة Spoken Tutorial تسمي المورد sample video؛ تحقق من إصدار PostgreSQL/pgAdmin الحالي قبل اتباع أي خطوات واجهة.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://spoken-tutorial.org/watch/RDBMS%2BPostgreSQL/Create%2Bdatabase%2Busing%2BPgAdmin/English/', evidence: 'صفحة Spoken Tutorial الرسمية تعرض عنوان Create database using PgAdmin — English وتصفه بأنه sample video، ضمن مسار PostgreSQL الذي يتضمن التثبيت. لا تثبت حداثة الواجهة أو إعدادات صلاحيات المشروع. لم يُختبر التشغيل أو captions أو الوصولية ولا موافقة المالك.' }],
  },
  'backend-architecture-api-contracts': {
    id: 'backend-architecture-api-contracts-video-candidate',
    title: 'API Design and What’s new with Open API? (Google Cloud Next ’17)',
    url: 'https://www.openapis.org/blog/presentation/2017/03/08/api-design-and-whats-new-with-open-api-google-cloud-next-17',
    purpose: 'مرشح لتقديم OpenAPI كبيانات تقنية محايدة للمورد واتجاهات تصميم API. المورد من 2017؛ يفيد كخلفية مفاهيمية فقط، وتُراجع صيغة OpenAPI الحالية قبل بناء العقد.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://www.openapis.org/blog/presentation/2017/03/08/api-design-and-whats-new-with-open-api-google-cloud-next-17', evidence: 'صفحة OpenAPI Initiative الرسمية تسمي المورد فيديو وتشرح أنه عن OAS كبيانات REST التقنية المحايدة واتجاهات تصميم API (Google Cloud Next ’17). هذا مناسب لمبدأ contract-first مع قيد قدم النسخة. playback/captions/accessibility ومالك المقرر لم يراجعوه.' }],
  },
};

export const TOPIC_DRAFTS_GROUP_B_13: Record<string, TopicDraft> = {
  'python-backend-foundation': {
    slug: 'python-backend-foundation',
    objectives: ['جهز بيئة Python معزولة وتبعيات قابلة للإعادة دون حفظ أسرار في Git.', 'قسّم إعداد الخادم ووظائفه واستخدم type hints مع تحقق إدخال عند الحدود.'],
    sections: [
      { id: 'inputs', heading: 'نسخة Python وحدود الإعداد', body: 'ابدأ بسياق الشريحة والمخرجات في الموضوع 37 ui-slice وslice-evidence لتحدد الحاجة إلى Backend، ثم اختر إطار Backend وراجع نسخة Python المدعومة. أنشئ venv وسجل التبعيات بقفل يناسب الأداة. .env محلي مستبعد من Git و.env.example يحوي أسماء متغيرات بلا قيم حساسة.' },
      { id: 'example', heading: 'مثال محلول: هيكل مفاهيمي محايد للإطار', body: 'قبل اختيار Django أو FastAPI، وثق مسؤوليات الإعداد والمنطق والاختبارات من دون إنشاء ملفات إطار بعينه. هذا رسم مفاهيمي؛ لا تنشئ app/config.py أو main.py أو مسارات framework حتى يسجل قرار الإطار في الموضوع 41 أو 42. Type hints توضح التواقيع لكنها لا تتحقق وحدها من كل طلب خارجي.' },
      { id: 'quantity-evidence-to-rubric', heading: QUANTITY_RUBRIC_BRIDGE.heading, body: QUANTITY_RUBRIC_BRIDGE.paragraphs.join('\n\n') },
      { id: 'decimal-policy', heading: 'دقة القياس وسياسة التقريب', body: 'في مثال قياس تدريبي، Decimal من النص يحافظ على القيمة العشرية الأصلية ضمن دقة الحساب المحددة، بينما 0.1 + 0.2 باستخدام float لا تساوي 0.3 في هذه المقارنة. قياسان 1.005 kg يعطيان 2.02 عند تقريب السطرين أولًا و2.01 عند جمع المصدر أولًا بنفس ROUND_HALF_UP. وثّق النوع والوحدة وحدود الإدخال والتخزين والعرض وطريقة وموضع التقريب؛ لا تعتمد قاعدة المثال تلقائيًا. لا يثبت المختبر دقة جهاز القياس أو HTTP أو قاعدة بيانات أو التقرير. في مختبر الأسماء العربية، NFC يطابق التمثيلين المتكافئين لنفس الاسم دون دمج السجلين أو تغيير الأصل؛ البحث الحرفي بالمعرّف مستقل، وقد يدمج NFKC معرفين مختلفين في العينة. سياسة المطابقة والتطبيع تحتاج قرارًا خاصًا بكل حقل، ولا يثبت المثال collation أو API.' },
      { id: 'csv-roundtrip', heading: 'فحص محتوى CSV وليس عدد الأسطر فقط', body: 'في تجربة Python ببايتات UTF-8 اصطناعية في الذاكرة، أربعة أسطر مرئية لا تعني ثلاثة سجلات: قارئ CSV يستعيد سجلين وعمودين مع المعرّفين النصيين 00017 و17 والملاحظة العربية والفاصلة والاقتباس والسطر الجديد والنص الفارغ. عينة مبتورة بنفس الأعداد تفشل مطابقة المحتوى؛ يرفض العقد المحدود الرأس غير الصحيح والأعمدة الناقصة/الإضافية والمعرّف المكرر والاقتباس غير المغلق والترميز غير الصالح. لم نختبر برنامج الجداول أو API أو قاعدة بيانات أو ملف مشروع.' },
      { id: 'csv-literal-cells', heading: 'حدود نوع الخلية عند تصدير CSV', body: 'مختبر Python: اقتباس جميع الحقول مقابل الاقتباس عند الحاجة يعيدان النصين 00017 و=1+1 حرفيًا بمكتبة csv رغم اختلاف البايتات. لا يثبت هذا عرض برنامج الجداول أو عدم تفسير الصيغة. وثّق القارئ وإعداد الاستيراد ونوع النص المتوقع والمرصود، وافصل تحقق بايتات التبادل عن تحقق العرض. لم نفتح جدولًا أو ننفّذ صيغة أو نفحص أمانًا أو قاعدة أو API.' },
      { id: 'csv-null-contract', heading: 'القيمة المجهولة والنص الفارغ في CSV', body: 'كاتب CSV الافتراضي في Python يحوّل None إلى خانة فارغة كالنص الفارغ؛ لا يمكن استعادة الفرق من الخانة وحدها. في عقد تدريبي بثلاثة أعمدة، note_present=0 مع نص فارغ يمثل None، و1 يمثل نصًا معلومًا حتى لو كان فارغًا؛ NULL الحرفي يبقى نصًا. فحصنا تطابق أربعة معرّفات وقيم، مع رفض العلامة غير المعتمدة والتناقض والعمود الناقص والتكرار. وثّق العقد والتوافق مع مستهلك قديم، ولا تدّعِ استيرادًا حقيقيًا أو قاعدة أو برنامج جداول من اختبار الذاكرة.' },
      { id: 'iterator-validation', heading: 'التحقق من مصدر أحادي المرور', body: 'مختبر التحقق من المولّد: all قد يستهلك كل الصفوف أو يتوقف مبكرًا، وall للمدخل الفارغ True. في العقد التدريبي المحدود نقرأ حتى الحد زائد واحد، ونرفض الدفعة الزائدة أو الفارغة أو المخالفة قبل إرجاع الصفوف الأصلية. إذا كان المصدر يعيد نفس القائمة المتغيرة، قد يحفظ الجمع ثلاثة مراجع للصف الأخير ويخفي كمية الصفر. نلتقط الزوج النصي/العددي إلى tuple أثناء القراءة قبل طلب التالي؛ النسخ بعد الجمع متأخر، وtuple لا تعزل عناصر متداخلة متغيرة. لا تعمم حفظ القائمة على مصادر غير محدودة، ولا تسم العينة كتابة أو اختبار API.' },
      { id: 'zip-identity', heading: 'مطابقة القوائم حسب المعرّف', body: 'مختبر Python: zip يربط حسب الموقع وقد يقص قائمة أطول؛ strict=True يكشف فرق الطول عند استهلاكه كاملًا، لكنه لا يكشف تبديل المعرّفات. نطابق القائمتين المحدودتين حسب المفتاح بعد فحص التكرار في كل منهما وتساوي مجموعتي المعرّفات. نحافظ على ترتيب قائمة الأسماء والقيم الصحيحة، ونرفض غياب أو زيادة أو استبدال المعرّف أو الفراغ وفق عقد العينة. لا يثبت المختبر استيرادًا أو صلاحيات أو API أو قاعدة فعلية.' },
      { id: 'mutable-default', heading: 'ملكية القوائم في مسودات Python', body: 'مختبر القائمة الافتراضية: القاموسان المختلفان قد يشيران إلى القائمة نفسها لأن items=[] يُقيّم مرة عند تعريف الدالة. نرصد تغيّر مسودة A بعد بناء B، ثم نفحص قيمهما بعد إنشاء قائمة جديدة لكل استدعاء ونسخ القائمة النصية المقدمة من المستدعي. التحقق بعد تعديل لاحق مهم؛ النسخ السطحي ليس ضمانًا لهياكل متداخلة. هذه عينة ذاكرة وليست اختبار توثيق الهوية أو API أو عزل حسابات حقيقية.' },
      { id: 'assert-optimization', heading: 'التحقق المطلوب لا يعتمد على assert', body: 'مختبر Python يستخدم عمليتي مفسر معزولتين بنفس المدخلات: عاديًا تقبل دالة assert ودالة الفحص الصريح الكميتين 1 و3 وترفضان 0 و4 وTrue. مع -O تختفي assert وتقبل الدالة الأولى الحالات المخالفة بينما تبقى ValueError في الثانية. حارس مقارنة النتائج نفسه if وraise حتى لا يختفي مع -O. لذلك هذا المختبر وحده يقارن الوضعين عمدًا؛ الأمثلة الاختيارية التسعة الأخرى في هذا الدرس تتوقف قبل التجربة إذا كانت التأكيدات معطلة. سجل وضع التشغيل والنتيجة، ولا تعتمد assert وحدها في تحقق مدخل أو إذن مطلوب؛ هذا تدريب دوال بلا HTTP أو قاعدة بيانات أو تحقق صلاحيات.' },
      { id: 'phase-plan', heading: 'خطّة قبل التنفيذ', body: 'إذا اخترت Django، وحّد ترتيب المراحل بين مراجعة الدرس والبرومبت المولّد. قبل تنفيذ الرحلات، وثّق عقود API المطلوبة للواجهة وحدد المسار والطلب والاستجابة والخطأ والصلاحية، وسجّل أي عقد غير معلوم كسؤال. لا تكتب كود المرحلة قبل اعتماد الخطة.' },
      { id: 'exercise', heading: 'برومبت تأسيس وتسليم', body: 'برومبت: «افحص نسخة Python وملفات المشروع، وجهز هيكلاً صغيراً وإعداداً يتحقق من المتغيرات. لا تعرض الأسرار ولا تختَر إطاراً خارج القرار». الناتج يهيئ PostgreSQL.\n\nمختبر Python المحلي يرفض تشغيل العينة إذا كانت فحوص assert معطلة بخيار -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني أن فحص التدريب لم يُنفّذ؛ لا تسجّل نجاحًا ولا تعتبر نتيجة التدريب اختبارًا لمنتجك.' },
    ],
    practicalSteps: [
      { id: 'venv', instruction: 'سجل إصدار Python وأنشئ venv محلية مستبعدة من Git.', expectedOutput: 'README يذكر النسخة والمسار؛ لا يدخل مجلد البيئة للمستودع.' },
      { id: 'dependencies', instruction: 'ثبت أقل التبعيات اللازمة واحفظ lockfile/إصدارات متوافقة.', expectedOutput: 'ملف تبعيات يعيد البيئة ونتيجة compileall أو فحص موثق.' },
      { id: 'config', instruction: 'أنشئ إعداداً يفحص المتغيرات المطلوبة وقالباً بلا أسرار.', expectedOutput: '.env.example أسماء فقط و.gitignore يستبعد .env، ودليل رفض وضع غير معروف أو DEBUG غير صالح، ومصدر اختيار URI دون أسرار.' },
    ],
    workedExample: { id: 'python-skeleton', title: 'خريطة تحضير محايدة للإطار', context: 'مشروع سيختار Django أو FastAPI لاحقاً؛ لا توجد ملفات إطار بعد.', result: 'backend/README.md (نسخة Python وتشغيل venv)؛ docs/BACKEND_RESPONSIBILITIES.md (مسؤوليات config/domain/tests مفاهيمياً)؛ .env.example بأسماء متغيرات فقط. أجّل entry point وملفات framework إلى ما بعد اختيار الإطار. هذا لا يثبت اتصال قاعدة بيانات.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'ما فائدة venv؟', options: ['عزل تبعيات المشروع وتوثيقها.', 'تشفير .env.', 'نشر التطبيق.'], correct: 0, explanation: 'venv تعزل المكتبات؛ لا تخزن سراً ولا تنشر التطبيق.' },
      { objective: 2, prompt: 'دالة API تستقبل JSON خارجياً. ماذا يثبت type hint وحده؟', options: ['أنه تحقق وقت التشغيل من قيمة المستخدم.', 'يساعد الأدوات والمطور على فهم النوع؛ يلزم تحقق عند حد الطلب.', 'أنه يخفي القيمة من السجلات تلقائياً.'], correct: 1, explanation: 'type hints لا تفرض التحقق وقت التشغيل. استخدم تحققاً مناسباً عند حد الإدخال، واحفظ القيم السرية خارج Git كما يوضح قالب البيئة.' },
    ],
    outputs: [{ id: 'python-env', description: 'نسخة وهيكل وتبعيات موثقة.' }, { id: 'config-template', description: 'قالب إعداد بلا قيم سرية وفحص أخطاء آمن.' }],
    criteria: [
      { id: 'reproducible', outputId: 'python-env', name: 'إعادة البيئة', description: 'تبعيات ونسخة وأمر فحص موثقة دون ادعاء تجربة غير منجزة.', evidencePrompt: 'أرفق الأمر والنسخة ونتيجة الفحص.' },
      { id: 'secret-boundary', outputId: 'config-template', name: 'حد الأسرار', description: 'القالب يخلو من قيم وملف الإعداد مستبعد.', evidencePrompt: 'أظهر أسماء المتغيرات وقاعدة التجاهل فقط.' },
    ],
    reviewNote: 'راجع المؤلف venv والتبعيات وحدود type hints مقابل تحقق الطلب. المخرج ينتقل إلى قاعدة تطوير دون كشف سر.',
  },
  'postgresql-database-setup': {
    slug: 'postgresql-database-setup',
    objectives: ['جهز قاعدة PostgreSQL تطويرية بحساب تطبيق محدود وإعداد اتصال لا يكشف الأسرار.', 'سجل فحص الاتصال ببيئة محددة، وافصل استراتيجية الترحيل عن تطبيقها حتى اختيار ORM في الموضوع 41 أو 42.'],
    sections: [
      { id: 'inputs', heading: 'حدد البيئة والاتصال', body: 'المدخل ERD ومخرجا الموضوع 38 python-env وconfig-template (نسخة Python وvenv و.env.example مع تجاهل .env في Git)، إضافة إلى إطار Backend الذي سيُختار. سجل إصدار PostgreSQL وطريقة تشغيله محلياً أو لدى المزود؛ أسماء الخدمات والمنافذ تختلف. إذا كانت قاعدة التطوير مستضافة، راجع إعداد تشفير الاتصال والتحقّق من اسم المضيف بدل اختيار الإعداد من اسم البيئة. افصل دور التطبيق عن superuser واحفظ كلمة المرور خارج Git. لا تفترض أن ORM أو models أو migrations موجودة بعد.' },
      { id: 'example', heading: 'مثال محلول: سجل اتصال غير منفذ', body: 'قالب الدليل يطلب SELECT 1 ويسجل البيئة والتاريخ بعد تنفيذه؛ هنا النتيجة Not Run إلى أن ينفذ المتعلم الاستعلام ويحفظ مخرجه. سجل هوية خدمة التطوير أيضًا: قد يتطابق اسم القاعدة والدور في بيئتين مختلفتين. استراتيجية migration توثق فقط؛ تطبيق schema مؤجل حتى اختيار ORM وإعداد models في الموضوع 41 أو 42. نجاح استعلام لاحق يثبت الاتصال بتلك البيئة فقط، ولا يثبت المخطط أو صلاحية النسخة الاحتياطية. مختبر PostgreSQL المضمّن يثبت اختلاف إضافة CHECK NOT VALID عن تحقق الصفوف القديمة باستخدام PGlite في الذاكرة، مع رفض الكتابات المخالفة والتحقق بعد إصلاح معلوم المصدر؛ لا يثبت ترحيل خادم مشروعك.' },
      { id: 'schema-resolution', heading: 'نفس هوية الاتصال لا تعني نفس الجدول', body: 'مختبر اختيار المخطط: في PGlite بذاكرة معزولة جدولان بنفس الاسم والمعرف والعدّ لكن كميتان مختلفتان. ترتيب search_path يغير حل الاسم غير المؤهل؛ current_schema قد لا يساوي مخطط جدول موجود لاحقًا في المسار. SET LOCAL يعود بعد COMMIT أو ROLLBACK، وSET العادي يبقى بعد COMMIT للجلسة. تحقق من هوية الخدمة والمخطط والجدول الفعلي، ولا تعمم العينة على pool أو أدوار أو خادم إنتاج.' },
      { id: 'migration-normalized-unique', heading: 'فحص التفرد حسب التعبير والنطاق', body: 'مختبر PostgreSQL المضمّن: raw unique على team,label يمر، لكن lower(btrim(label)) داخل الفريق A يكشف تعارض المعرفين 101 و102. إنشاء الفهرس المركب الجديد يرفض 23505 ويبقى القديم والصفوف دون تغيير؛ تصحيح معلوم المصدر لمعرف واحد يسمح بالفهرس، ويرفض الكتابة أو نقل الفريق المتعارض ويقبل نفس الكود في فريق آخر. عقد ASCII فقط؛ لا تعميم على Unicode ولا ترحيل مشروع أو قفل أو تزامن.' },
      { id: 'partial-unique-active', heading: 'تفرد حسب حالة السجل مع الاحتفاظ بالتاريخ', body: 'في مختبر PGlite، العقد التدريبي يسمح بأكثر من عضوية مؤرشفة وعضوية نشطة واحدة على الأكثر لكل فريق وحساب. الفهرس الفريد الجزئي WHERE status = active يرفض إدخال أو تفعيل نشط ثانٍ 23505، وقيدا CHECK وNOT NULL يرفضان الحالة المجهولة أو الغائبة. معاملة الاستبدال المسموح بها تغير 103 للمؤرشف و102 للنشط؛ اقرأ الهويات والحالات الستة، ولا تستنتج وجود عضوية دائمًا أو صلاحيات أو سجل تدقيق أو تزامن أو ترحيل خارجي من التجربة.' },
      { id: 'migration-unknown-values', heading: 'القيمة الافتراضية لا تثبت حالة البيانات القديمة', body: 'في عينة SQLite تدريبية، إضافة عمود إلزامي مع DEFAULT 0 تجعل قراءة سجلين قديمين ترجع صفرًا، رغم أن المصدر يثبت قيمة واحد فقط. إضافة العمود مؤقتًا بحيث يسمح بالمجهول وتعبئة القيمة الموثقة وحدها تترك السجل الآخر NULL. سجّل المعرّفات غير المحسومة ومصدر التصحيح في خطة الترحيل، ولا تعتمد إلزام الحقل النهائي أو تعرّف المجهول على أنه صفر قبل المراجعة. لم يُطبق ترحيل PostgreSQL أو ORM في المثال.' },
      { id: 'exercise', heading: 'برومبت ومخرج التسليم', body: 'مختبر أجزاء URI يتوقف إذا كانت تأكيدات Python معطلة؛ لا يتغير محلل إعدادات التطبيق المشترك. برومبت: «طابق تهيئة PostgreSQL مع ERD، وافصل حساب الإدارة عن التطبيق. استخدم أسماء متغيرات دون قيم، وسجل أمر SELECT 1 ونتيجته الفعلية أو Not Run. وثق استراتيجية migration بلا تطبيقها قبل اختيار ORM وبناء models. لا تنفذ إسقاطاً أو ترحيلاً إنتاجياً». سلّم سجل الاتصال إلى موضوع API.\n\nمختبر Python المحلي يرفض تشغيل العينة إذا كانت فحوص assert معطلة بخيار -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني أن فحص التدريب لم يُنفّذ؛ لا تسجّل نجاحًا ولا تعتبر نتيجة التدريب اختبارًا لمنتجك.' },
    ],
    practicalSteps: [
      { id: 'dev-db', instruction: 'وثق طريقة تشغيل قاعدة تطوير وإصدارها ومتطلبات الاتصال. إذا كانت مستضافة، افصل اختيار اتصال التشغيل عن الاتصال الموثّق للترحيل.', expectedOutput: 'docs/POSTGRES_SETUP.md يصف البيئة ومصدر الاتصال المختار والمتغيرات بالاسم فقط دون URI أو كلمات المرور.' },
      { id: 'least-privilege', instruction: 'حدد دور تطبيق بالامتيازات اللازمة واترك الإدارة منفصلة.', expectedOutput: 'جدول دور/امتيازات بلا كلمة مرور محفوظة في Git.' },
      { id: 'verify-schema', instruction: 'سجل حالة SELECT 1 في بيئة التطوير وطابق حدود التخطيط مع التنفيذ. هذا يفحص الاتصال فقط، ولا يثبت وجود المخطط أو مطابقته. لا تطبق migration هنا؛ أجّلها حتى اختيار Django/FastAPI وإعداد ORM في الموضوع 41 أو 42.', expectedOutput: 'نتيجة SELECT 1 الفعلية أو Not Run؛ migration=Deferred حتى اختيار الإطار/ORM ووجود models، لا migration=applied.' },
    ],
    workedExample: { id: 'postgres-check', title: 'قالب سجل اتصال', context: 'توثيق إعداد قاعدة تطوير؛ لا يتضمن هذا المثال تنفيذ أمر أو تطبيق مخطط.', result: 'Environment=not-recorded; SELECT 1=Not Run; migration=Deferred until ORM/models are selected in topic 41 or 42. Production connectivity and restore drill=Not Run.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'أي حساب تستخدمه خدمة التطبيق عادة؟', options: ['superuser لكل طلب.', 'حساب تطبيق محدود بالعمليات المطلوبة.', 'كلمة مرور مشتركة للفريق.'], correct: 1, explanation: 'أقل صلاحية تحد أثر خطأ أو اختراق التطبيق.' },
      { objective: 2, prompt: 'نجح SELECT 1 على جهازك. ماذا يثبت؟', options: ['إنتاج ونسخ احتياطية تعمل.', 'اتصال بيئة التطوير التي فحصتها نجح في ذلك الوقت.', 'مطابقة ERD بالكامل.'], correct: 1, explanation: 'الفحص محدد ببيئته؛ الإنتاج والمخطط والاستعادة تحتاج أدلة مستقلة.' },
    ],
    outputs: [{ id: 'pg-setup', description: 'خطوات وقالب اتصال تطويري بلا أسرار مع سجل استراتيجية ترحيل مؤجلة.' }, { id: 'pg-check', description: 'سجل نتيجة SELECT 1 ببيئة محددة أو Not Run؛ تطبيق migration والمراجعة الفعلية مؤجلان إلى ما بعد اختيار ORM/models.' }],
    criteria: [
      { id: 'db-role', outputId: 'pg-setup', name: 'حساب محدود', description: 'التوثيق يميز حساب التطبيق عن الإدارة.', evidencePrompt: 'أظهر اسم الدور ومستوى امتيازه دون سر.' },
      { id: 'env-result', outputId: 'pg-check', name: 'نتيجة محددة البيئة', description: 'النتيجة تسمي البيئة والفحوص التي لم تجر.', evidencePrompt: 'أرفق تاريخاً وبيئة وأمر الفحص وحالة restore.' },
    ],
    reviewNote: 'راجع المؤلف حدود SELECT 1، أقل الصلاحيات، وعدم تخزين السر. نجاح dev لا يثبت الإنتاج ولا الاستعادة.',
  },
  'backend-architecture-api-contracts': {
    slug: 'backend-architecture-api-contracts',
    objectives: ['حوّل رحلة مستخدم إلى عقد API يحدد المورد والطلب والاستجابة والأخطاء.', 'افصل حدود HTTP عن قواعد العمل واربط كل قاعدة بمصدر متطلبات.'],
    sections: [
      { id: 'inputs', heading: 'العقد يسبق route', body: 'المدخل PRD/SRS وERD ورحلة المستخدم، ومخرجا الموضوع 39 pg-setup وpg-check بحدود اتصال وتخطيط قاعدة التطوير وحالة SELECT 1 أو Not Run. استخدم هذه المعلومات لتحديد قيود التخزين ذات الصلة فقط؛ لا تفترض أن migration طُبقت. ثبت method/path/request/response/auth/errors، والحقول القابلة للكتابة مقابل الحقول التي يحسبها الخادم. لا تنسخ قاعدة أو دور BorrowHub إلى مشروع الطالب ما لم تنص وثائقه عليه.' },
      { id: 'example', heading: 'مثال توضيحي: عقد إنشاء مورد', body: 'في عقد توضيحي، POST /api/items يستقبل name وcategoryId؛ استخدم 201 مع id فقط إذا نص عليه عقد مشروعك، واجعل خطأ القيمة غير الصالحة مطابقاً للحالة والجسم المحددين فيه. قواعد pagination أو idempotency تدخل فقط إذا تطلبها المصدر.' },
      { id: 'replay-body-meaning', heading: 'مفتاح إعادة المحاولة ومعنى الطلب بعد التحقق', body: 'في عقد تدريبي ثابت، اختلاف ترتيب حقول JSON والمسافات لا يغيّر زوج المعدّة والكمية المتحقّق منهما؛ نتيجة R-101 تبقى نفسها. تغيير القيم بنفس نطاق الهوية والإجراء والمفتاح تعارض. Python يقارن True مع 1 كمساويين قبل التحقق، لذا نرفض النوع والمفاتيح المكررة والحقول غير المعتمدة أولًا. اختلاف النطاق يدل على مرشح جديد لا إذن حفظ. 12 حالة قراءة من قاموس اصطناعي ثابت، صفر عمليات كتابة؛ لا HTTP أو صلاحيات أو تزامن أو معاملة أو انتهاء مفتاح.' },
      { id: 'http-media-contract', heading: 'نوع المحتوى والترميز وعقد الحقول', body: 'مختبر نوع محتوى HTTP يرسل 13 طلبًا إلى خدمة loopback محلية: نفس JSON يقبل مع النوع المعتمد ويرفض 415 مع نوع غير مدعوم، 400 لتركيب أو UTF-8 تالف، 422 لقيمة أو حقل مخالف، و413 بعد 128 بايت. النجاح معاينة فقط. العقد ضيق ولا يثبت تحليل كل الرؤوس أو حدود الموارد أو API المشروع أو حفظًا.' },
      { id: 'list-identity-policy', heading: 'المعرّف المكرر داخل قائمة سليمة', body: 'قد تكون مفاتيح كل كائن JSON غير مكررة مع وجود معرّف معدّة واحد في سطرين. في عقد المعاينة التدريبي: سطر واحد لكل معرّف وترتيب محفوظ، والتكرار ولو بكمية متساوية يرفض القائمة كلها قبل أي تحويل إلى قاموس يفقد السطر الأول. في مشروعك وثّق هل التكرار مرفوض أو مقصود وكيف تتعامل مع الكميات والترتيب والرفض الجزئي، ثم اختبر المدخل الأصلي. لا يثبت المثال معاملة أو مخزونًا أو HTTP.' },
      { id: 'batch-result', heading: 'هوية نتيجة كل سطر في دفعة جزئية', body: 'مختبر عقد نتيجة الدفعة: ترتيب الرد L3 ثم L1 ثم L2 مع ملخص 2/1 يربط النجاح والرفض خطأً عند استخدام الموضع. عقد تدريبي يسمح بسطور مستقلة للمعدّة نفسها؛ نتحقق من معرّف الدفعة والسطر والمعدّة والكمية والتغطية والملخص، ثم نعيد ترتيب الطلب. نفرق PARTIAL وALL_COMMITTED وALL_REJECTED عن UNCONFIRMED لرد ناقص أو مكرر أو لا يطابق العقد؛ لا ندّعي عدم الحفظ ولا نعيد الإرسال تلقائيًا. أجسام رد اصطناعية بلا HTTP أو قاعدة أو حفظ.' },
      { id: 'json-nonfinite-patch', heading: 'تحقق قبل تسلسل JSON وبعد تحليله', body: 'مختبر Node.js: NaN وInfinity و-Infinity تتحول إلى null في خاصية JSON بدل الرقم؛ في عقد تدريبي null تمسح القيمة بينما الغياب يبقيها. نميّز قصد الإبقاء والمسح والتغيير، ونرفض التغيير بغير عدد منتهٍ في النطاق دون إنتاج جسم طلب. 1e400 صالح الصيغة لكنه يتحول إلى Infinity في Number، خلافًا لـ NaN الحرفية المرفوضة نحويًا. افحص العقد عند العميل والخادم؛ لا HTTP أو كتابة أو حفظ فعلي.' },
      { id: 'json-id-precision', heading: 'نوع المعرّف يحفظ هوية السجل', body: 'في مختبر Node.js، نص JSON عددي يحوي 9007199254740992 و9007199254740993؛ بعد التحليل إلى Number يظل طول القائمة 2 لكن الخريطة لها مفتاح واحد وقيمة B. العقد النصي يحتفظ بالمعرّفين كاملين مع تسميتي A وB. Number.isSafeInteger ينبه لعدم أمان الرقم ولا يعيد المعرّف الأصلي. وثّق النوع وصيغته وتوافق العميل واختبر البايتات والقيم المعروضة؛ لا يثبت المختبر API أو قاعدة بيانات أو واجهة فعلية.' },
      { id: 'calendar-date-vs-instant', heading: 'اليوم التقويمي ليس لحظة محددة', body: 'إذا كان معنى الحقل يومًا تقويميًا فقط، أبقِ التاريخ كما هو ولا تحوّله إلى لحظة بافتراض منتصف الليل. أما لحظة الحفظ فتحتاج معلومات زمنية صريحة؛ قد يكون تاريخ عرض نفس اللحظة مختلفًا في UTC. في المثال المحلي، 2027-01-02 يبقى يومًا تقويميًا، بينما لحظة 2027-01-02T00:30:00+02:00 توافق 2027-01-01T22:30:00Z. سجّل معنى كل حقل وصيغته وسياسة الخطأ في عقد API. قاعدة انتهاء الموعد تحتاج قرارًا منفصلًا، والمثال لا يثبت حفظًا أو تحقق HTTP. عند إدخال ساعة محلية مع منطقة زمنية قد يكون لها صفر أو مرشح واحد أو مرشحان من لحظات UTC؛ افحص التحويل ذهابًا وإيابًا وأزل تكرار اللحظات. وثّق سياسة الوقت غير الموجود أو الملتبس دون اختيار تلقائي في العقد التدريبي.' },
      { id: 'file-byte-contract', heading: 'فحص بايتات الملف قبل المعاينة', body: 'اسم الملف والنوع المعلن ليسا دليلًا على المحتوى. عقد تدريبي لملاحظة JSON يحدد حد 64 بايت وترميز UTF-8 وشكلًا محددًا. في BytesIO نقرأ 65 بايت كحد أقصى لاكتشاف تجاوز الحجم، ونرفض الصيغة والترميز والشكل والتكرار غير المطابق. اختبر الحد نفسه والبايت التالي وملفات تحمل الاسم والنوع نفسيهما، ثم سجّل التحقق من التدفق الفعلي وحدود HTTP والصلاحيات والتخزين بشكل منفصل. المعاينة المحلية لا تثبت رفعًا أو حفظًا أو سلامة الملف.' },
      { id: 'mutable-cursor', heading: 'المؤشر المركب لا يجمّد ترتيبًا متغيرًا', body: 'في SQLite تدريبية متسلسلة، الصفحة الأولى 104 و103 ثم خفض أولوية 104 ورفع أولوية 102 يؤدي إلى 104 و101 في الصفحة الثانية: أربع خانات لكن ثلاثة معرّفات؛ 104 تكرر و102 فقد من الجولة. نفس البيانات بترتيب وقت إنشاء ثابت تعيد 102 و101، لكن قيمة اسم 102 الجديدة تثبت أنها ليست لقطة ثابتة. وثّق عقد القائمة والفرز والتحديث والاستئناف؛ لا يعمم المثال على الحذف والإضافة والصلاحيات أو API وتزامن حقيقي.' },
      { id: 'exercise', heading: 'برومبت ومخرج', body: 'تجربتا وقت الموعد والمؤشر المتغير تتوقفان إذا كانت تأكيدات Python معطلة. أما تجربة اليوم التقويمي فتفحص الحالات الإيجابية والسلبية صراحةً بـ if وraise وتظل فحوصها فعالة مع -O. أمثلة Python الإضافية الخمسة لعقد جسم الطلب والتكرار والقائمة ونتيجة الدفعة وبايتات الملف ترفض التشغيل عند تعطيل التأكيدات. برومبت: «استخرج endpoints من هذه الرحلة، واذكر method/path/request/response/errors/auth ومصدر كل قاعدة. أظهر التعارضات كأسئلة ولا تختر إطاراً». العقد يغذي اختيار Django أو FastAPI.\n\nمختبر Python المحلي يرفض تشغيل العينة إذا كانت فحوص assert معطلة بخيار -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني أن فحص التدريب لم يُنفّذ؛ لا تسجّل نجاحًا ولا تعتبر نتيجة التدريب اختبارًا لمنتجك.' },
    ],
    practicalSteps: [
      { id: 'map-journey', instruction: 'اختر رحلة واربط فعل المستخدم بالطلب والنتيجة التي تحتاجها الواجهة.', expectedOutput: 'جدول journey → endpoint → متطلب مصدر.' },
      { id: 'write-contract', instruction: 'اكتب عقد OpenAPI أو docs/API_CONTRACTS.md مع نجاح وفشل. إذا كان العقد مستخدمًا بالفعل، جرّب عميلًا من كل نسخة تدعمها قبل تغيير اسم حقل أو نوعه.', expectedOutput: 'العقد يوضح الحقول ورموز الحالات والتحقق والمصادقة إن لزمت. سجّل دليل التوافق أو لم يُنفّذ؛ رمز 200 ليس نتيجة فحص الواجهة.' },
      { id: 'layers', instruction: 'ارسم route/controller → service → persistence وسم ما لم ينفذ.', expectedOutput: 'مخطط طلب لا يخفي قواعد عمل داخل طبقة HTTP.' },
    ],
    workedExample: { id: 'create-item-api', title: 'عقد إنشاء توضيحي', context: 'مثال تعليمي لعميل مصرح يضيف عنصراً إلى مشروعه؛ الحالة الفعلية يحددها عقد المشروع.', result: 'Request {name, categoryId}; success 201 {id,name} only if the project contract specifies 201; validation uses the contract-defined status and body. التنفيذ الفعلي لاحق.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'ما الذي يجعل عقد API قابلاً للتنفيذ؟', options: ['اسم route فقط.', 'method وحقول الطلب والاستجابة والحالات.', 'اسم framework.'], correct: 1, explanation: 'العقد يحدد الرسائل والنتائج التي يتفق عليها الطرفان.' },
      { objective: 2, prompt: 'مثال BorrowHub يحدد سقفاً غير موجود في مشروعك. ماذا تفعل؟', options: ['تنسخه.', 'تتركه خارج العقد أو تفتحه كسؤال.', 'تطبقه في الواجهة وحدها.'], correct: 1, explanation: 'BorrowHub اختياري؛ لا يصبح شرطاً للمشروع إلا إذا كان ضمن متطلباته المعتمدة.' },
    ],
    outputs: [{ id: 'api-contract', description: 'عقد endpoint مع النجاح والفشل ومراجع القواعد.' }, { id: 'api-layers', description: 'مخطط مسؤوليات HTTP والخدمة والتخزين.' }],
    criteria: [
      { id: 'contract-shape', outputId: 'api-contract', name: 'حقول وحالات', description: 'العقد يوضح الطلب والنجاح والخطأ والمصادقة المطلوبة.', evidencePrompt: 'أرفق endpoint وحقل ومصدر شرطه.' },
      { id: 'rule-source', outputId: 'api-layers', name: 'مصدر قاعدة العمل', description: 'كل قاعدة موثقة أو موسومة كسؤال، لا مستنسخة من المثال.', evidencePrompt: 'اربط قاعدة بوثيقة أو بسجل قرار مفتوح.' },
    ],
    reviewNote: 'راجع المؤلف شكل العقد وفصل قواعد المشروع عن حالة BorrowHub. المخرج يمكن تمريره لأي من بديلَي الإطار.',
  },
};

export const LEARNING_CONTENT_GROUP_B_13: Record<string, TopicLearningContent> =
  buildGroupB(TOPIC_DRAFTS_GROUP_B_13, QUESTION_IDS_GROUP_B_13, VIDEO_CANDIDATES_GROUP_B_13);

LEARNING_CONTENT_GROUP_B_13['python-backend-foundation'].contentVersion = 21;
LEARNING_CONTENT_GROUP_B_13['postgresql-database-setup'].contentVersion = 15;
LEARNING_CONTENT_GROUP_B_13['backend-architecture-api-contracts'].contentVersion = 23;
