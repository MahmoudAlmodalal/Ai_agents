import type { TopicLearningContent } from '@/src/types/learning';
import {
  TopicDraft,
  buildGroupB,
  proposedApproval,
} from '@/src/data/learning/group-b-base.ts';

export const QUESTION_IDS_GROUP_B_14: Record<string, [string, string]> = {
  'django-backend': ['database-constraint-vs-ui-check', 'migration-risk-review'],
  'fastapi-backend': ['request-schema-validation', 'migration-generated-diff-review'],
  'auth-permissions': ['authenticated-identity-vs-authorization', 'server-enforced-ownership'],
  'services-selectors': ['selector-read-side-effects', 'service-invariant-ownership'],
};

export const VIDEO_CANDIDATES_GROUP_B_14: Record<string, TopicLearningContent['candidateVideos'][number]> = {
  'django-backend': {
    id: 'django-backend-video-candidate',
    title: 'Building With Django REST Framework (Overview)',
    url: 'https://realpython.com/videos/building-drf-overview/',
    purpose: 'مرشح لعرض serializers وviews/ViewSets وURLs والصلاحيات في API قائم على Django. تصف الصفحة عينة شُغلت على Python 3.13 وDjango 5.1.2 وDRF 3.15.2؛ تحقق من الإصدارات الحالية.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://realpython.com/videos/building-drf-overview/', evidence: 'صفحة Real Python تذكر REST، serializers، Django views/ViewSets، URLs والصلاحيات؛ وتذكر إصدارات العينة 3.13/5.1.2/3.15.2. الملاءمة مباشرة لمخرجات الموضوع. لم يُختبر التشغيل أو captions أو الوصولية، ومراجعة المالك غير موجودة.' }],
  },
  'fastapi-backend': {
    id: 'fastapi-backend-video-candidate',
    title: 'Python REST APIs With FastAPI',
    url: 'https://realpython.com/courses/python-rest-apis-with-fastapi/',
    purpose: 'مرشح لدروس path parameters وPydantic وGET/POST/PUT/DELETE والاختبار/التوثيق؛ صفحة Real Python تسرد 12 درساً و3 تمارين عملية.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://realpython.com/courses/python-rest-apis-with-fastapi/', evidence: 'فهرس دورة Real Python يسرد درساً مرئياً لـ FastAPI وطلبات CRUD وPydantic validation وSwagger/HTTPie وتمارين. صلة عملية بواجهة API؛ الاستضافة/التشغيل الآمن تحتاج مواد أخرى. playback/captions/accessibility وقبول المالك لم تُفحص.' }],
  },
  'auth-permissions': {
    id: 'auth-permissions-video-candidate',
    title: 'REST Easy — API Security Done Right',
    url: 'https://www.djangotv.com/videos/djangocon-us/2015/djangocon-us-2015-rest-easy-api-security-done-right-by-jeff-schenck/',
    purpose: 'مرشح لمقارنة المصادقة والتفويض وفحوص endpoint/object/field/HTTP method، بما فيها حدود الملكية على الاستعلامات. المحتوى في DRF (2015)، لذا يجب مطابقته مع نسخة المشروع الحالية.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://www.djangotv.com/videos/djangocon-us/2015/djangocon-us-2015-rest-easy-api-security-done-right-by-jeff-schenck/', evidence: 'صفحة DjangoTV تصف الفيديو حول مصفوفات authentication/authorization وأذونات endpoint وobject وfield وHTTP method، مع مثال قيود قائمة على مالك المورد. المورد قديم؛ يراجع فقط الأفكار ويُطابق مع DRF الحالي. لم يُختبر playback/captions/accessibility ولا موافقة المالك.' }],
  },
  'services-selectors': {
    id: 'services-selectors-video-candidate',
    title: 'Service Layer — Ultimate Guide to FastAPI and Backend Development',
    url: 'https://www.oreilly.com/videos/ultimate-guide-to/9781806101337/',
    purpose: 'مرشح لتمييز web layer عن service layer عبر فصل من 10:19 بحسب فهرس الناشر. يطبق المتعلم الفكرة فقط إذا دعمتها بنية المشروع، ولا يفترض أن طبقة إضافية مطلوبة دائماً.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://www.oreilly.com/videos/ultimate-guide-to/9781806101337/', evidence: 'فهرس O’Reilly لفيديو FastAPI يعرض فصلاً باسم Service Layer (10m 19s) بين API Router وDependency Chaining، ما يطابق حدود الخدمة/القراءة. لا يثبت أن كل مشروع يحتاج هذا النمط؛ قد يتطلب اشتراكاً. التشغيل/captions/accessibility وقبول المالك لم تُراجع.' }],
  },
};

export const TOPIC_DRAFTS_GROUP_B_14: Record<string, TopicDraft> = {
  'django-backend': {
    slug: 'django-backend',
    objectives: ['حوّل ERD إلى نماذج Django وترحيلات قابلة للمراجعة.', 'افحص أثر migration في تطوير قبل أي تطبيق ذي بيانات مهمة.'],
    sections: [
      { id: 'inputs', heading: 'Django خيار مستقل', body: 'المدخل ERD ومخرجا الموضوع 38 python-env/config-template، مخرجا الموضوع 39 pg-setup/pg-check، ومخرجا الموضوع 40 api-contract/api-layers. استخدم حالة قاعدة التطوير كما سُجلت، ولا تدّع أن migration منفذة قبل إعداد ORM. عند تطبيق العقد، اترك أسماء الحقول والردود كما وثّقها الطرفان بدل استبدالها بشكل يفرضه قالب Django. Django ORM وmigrations مدمجان؛ FastAPI مسار بديل ولا يلزم تنفيذ الإطارين. اختر واحداً وافحص إصدار المكتبات.' },
      { id: 'example', heading: 'مثال محلول: قيد uniqueness', body: 'إذا كان الاسم فريداً داخل organization، فالقيد المركب يوضع عند قاعدة البيانات بعد التحقق من المتطلب. فحص الواجهة وحده لا يحمي كتابات متزامنة. مختبر Django القابل للتنزيل يبيّن أن choices لا تمنع حفظ قيمة مخالفة دون full_clean، وأن CheckConstraint لقائمة الحالات لا يرفض NULL إذا كان العمود nullable في SQLite: NULL IN القائمة يعيد UNKNOWN، بينما النص الفارغ يُرفض. NOT NULL يحمي الحقل المطلوب؛ نقرأ قيم ومعرّفات الجداول الثلاثة بعد الرفض. لا نفترض أن الغياب مسموح أو أن قيد PostgreSQL مطبّق. مختبر الحفظ الجزئي يقارن الحقل المشتق داخل كائن Python بقراءة قاعدة SQLite بالذاكرة، ويبين أثر update_fields وQuerySet.update دون افتراض تطبيق ترحيل. عند T1 يظل auto_now في الحقل المستبعد عند T0 رغم حفظ العنوان والمفتاح؛ تحديده عند T2 يحدّثه، بينما QuerySet.update عند T3 لا يحدّثه تلقائيًا، والتعيين الصريح يحفظ T3. عند T4، save(update_fields=[]) يستدعي override ويغيّر كائن Python إلى Draft/draft، لكن لا SQL أثناء الاستدعاء ولا post_save؛ القراءة المستقلة تؤكد Book/book وT3. قيمة None لا تثبت كتابة. في ثلاث محاولات only("title") مستقلة، يتغير listed المخزّن من true إلى false بعد القراءة. حين يبقى مؤجلًا يحافظ save على false، وعند قراءته قبل التحديث الآخر يضم الحفظ العادي القيمة القديمة true. تحديد title وlookup_key صراحة يحافظ على false حتى بعد القراءة. نستدل من post_save والقراءة الفعلية؛ الوقت T3 والصف الآخر ثابتان، لا اختبار تزامن. القراءة مستقلة والوقت اصطناعي ثابت؛ لا سجل تدقيق أو تزامن أو قياس ساعة. مختبر نتائج QuerySet يوضح القراءة المؤجلة والتخزين المؤقت داخل المجموعة؛ refresh_from_db يحدث كائنًا واحدًا لا عضوية القائمة، بينما all على المجموعة المقروءة ثم تقييم النسخة الجديدة يعيد تنفيذ الاستعلام. هذه قياسات في SQLite معزولة لا PostgreSQL أو API أو تزامن.' },
      { id: 'create-or-compare', heading: 'الإنشاء أو القراءة لا يحدّث defaults', body: 'مختبر Django 5.2: get_or_create على مفتاح team/ref الفريد يعيد السجل القديم ولا يطبق defaults عند وجوده. created=False وحدها لا تثبت تطابق الكمية؛ نقارن القيمة صراحةً ونرفض التعارض وفق عقد إنشاء تدريبي. وضع الكمية في البحث قد يسبب تعارض القيد، ونفس المرجع لفريق آخر مستقل. update_or_create في مسار تحديث معتمد يغيّر القيمة مع created=False أيضًا؛ افحص القراءة لا العلامة وحدها. عينة SQLite متسلسلة لا صلاحية أو تزامن أو API أو PostgreSQL.' },
      { id: 'f-expression-save', heading: 'تعبير F على كائن النموذج في Django 5.2', body: 'عينة SQLite: تعبير F يزيد الكمية المخزنة من 10 إلى 11 ويبقى على كائن النموذج في Django 5.2؛ حفظ عام لاحق يزيدها ثانية إلى 12 رغم تعديل العنوان فقط. refresh_from_db يستبدل التعبير بالقيمة المقروءة، وupdate_fields للعنوان يستبعد الكمية من الكتابة المحددة لكنه لا يزيل التعبير. update على QuerySet لا يحدث الكائن القديم؛ قراءة القيم الدقيقة بعد كل عملية ضرورية. عينة متسلسلة لا تثبت التزامن أو API أو PostgreSQL أو سلوك إصدار آخر.' },
      { id: 'related-filter', heading: 'شرطان على نفس صف العلاقة أم صفين مختلفين؟', body: 'عينة Django 5.2 وSQLite: المعدّة A لها طلب معلّق بكمية 1 ومعتمد بكمية 3؛ لا طلب واحد يحقق pending والكمية 2+. فلتر واحد يرجع B,B,E؛ فلتران عبر العلاقة العكسية يرجعان A وأربع نسخ B وE. distinct يزيل التكرار لا عضوية A. Exists مع OuterRef يختبر طلبًا مطابقًا للمعدّة الحالية، ونفيه يعيد A,C,D. exclude بالشرطين يعيد C,D فقط، لا متمم طلب واحد مطابق؛ exclude(requests__in=matching_rows) يعيد A,C,D في هذه العينة. تحقّقنا من بقاء الطلبات الستة. اقرأ المعرّفات لا العدد فقط. لا يثبت صلاحيات أو API أو أداء أو PostgreSQL.' },
      { id: 'update-invariant', heading: 'قيد التخزين مع مسارات كتابة متعددة', body: 'مختبر Django 5.2/SQLite: save مخصصة تستدعي full_clean وترفض 300–240، لكن QuerySet.update تتجاوزها وتخزّن الصف المخالف في الجدول بلا قيد. CheckConstraint للبداية قبل النهاية يرفض update وbulk_update رغم تجاوز save؛ قراءة مستقلة تؤكد الأصل والصف الآخر. تحديث الحقلين معًا إلى 300–420 ينجح. فحص صف واحد بلا NULL لا يثبت قواعد متعددة الصفوف أو ترحيل PostgreSQL أو API أو تزامن.' },
      { id: 'exercise', heading: 'برومبت مراجعة migration', body: 'مختبر Django القابل للتنزيل وأمثلة Django الإضافية تتوقف إذا كانت تأكيدات Python معطلة. نفّذ update وcreate_or_compare وقراءة QuerySet في أسطر مستقلة ثم افحص القيمة وعدد الاستعلامات، حتى لا تكون العملية نفسها داخل assert. برومبت: «طابق models مع ERD والقيود. أنشئ migration وافحص أثرها وrollback في dev؛ لا تطبقها على الإنتاج». الناتج يغذي المصادقة في الموضوع 43.' },
      { id: 'bulk-conflict-results', heading: 'نتيجة الدفعة ليست عدد الصفوف المحفوظة', body: 'مختبر Django 5.2 على SQLite بالذاكرة: A موجود بكمية 2، ودفعة B=5 ثم A=9 ثم C=-1. bulk_create العادي مع batch_size=1 يرفض التكرار ويرجع الجدول إلى A وحده؛ C يُفحص وحده كحالة رفض كمية. ignore_conflicts=True يعيد ثلاثة كائنات غير معيّنة PK، لكن القراءة المستقلة تؤكد A=2 وB=5 وغياب C. لا تعمم تجاهل CHECK على محرك مختلف ولا تستنتج عدد الكتابات أو الموافقة على تحديث من طول القائمة. اختبر عقد كل بند أو ذرية الدفعة. أربع تجارب bulk_update من A=2 وB=5: A المكرر في دفعة واحدة يرجع 1 ويحفظ A=7، وفي دفعتين يرجع 2 ويحفظ A=8 دون تغيير B. PK الغائب يرجع 1 مع تحديث A وحده ولا ينشئ الصف. هويتان موجودتان مختلفتان ترجعان 2 وتحفظان A=7 وB=8. قارن الهويات والقيم بعد كل حالة؛ العدد 2 نفسه لا يعني صفين مختلفين. لا PostgreSQL أو API أو تزامن.' },
    ],
    practicalSteps: [
      { id: 'choose-framework', instruction: 'سجل اختيار Django أو FastAPI وسببه في docs/BACKEND_FRAMEWORK_DECISION.md؛ إذا لم تحسمه، دوّن ذلك كسؤال مفتوح ولا تدّع تنفيذ فرع. إذا اخترت FastAPI، علّم مخرجات Django هنا بأنها Not Applicable وانتقل إلى الموضوع 42؛ وإذا اخترت Django، استخدم هذا الفرع وتجاوز تنفيذ FastAPI.', expectedOutput: 'docs/BACKEND_FRAMEWORK_DECISION.md يذكر الإطار والبديل الذي لم ينفذ, أو يوسم الاختيار بأنه غير محسوم مع السؤال المفتوح. مخرجات الفرع غير المختار تظهر كـ Not Applicable.' },
      { id: 'models', instruction: 'إذا كان Django هو الإطار المختار، أنشئ models من الكيانات والعلاقات والقيود المعتمدة؛ إذا اخترت FastAPI فسجل هذه الخطوة Not Applicable، وإذا ظل الاختيار غير محسوم فسجل Not Run.', expectedOutput: 'في فرع Django: نماذج تتبع ERD مع كل اختلاف كقرار أو سؤال، ودليل مستقل لفحص الإدخال ورفض الكتابة التي تخالف قيد التخزين. في فرع FastAPI: Not Applicable، واستخدم api-schemas من الموضوع 42. إذا لم يُحسم الإطار: Not Run.' },
      { id: 'migration', instruction: 'إذا كان Django هو الإطار المختار، ولّد migration وراجعها على قاعدة تطوير قبل التطبيق؛ إذا اخترت FastAPI فسجل هذه الخطوة Not Applicable، وإذا ظل الاختيار غير محسوم فسجل Not Run.', expectedOutput: 'في فرع Django: ملف migration ونتيجة أمر الفحص؛ الإنتاج Not Run. في فرع FastAPI: Not Applicable، واستخدم alembic-record من الموضوع 42. إذا لم يُحسم الإطار: Not Run.' },
    ],
    workedExample: { id: 'django-migration', title: 'مراجعة حقل جديد', context: 'إضافة category_id إلى نموذج.', result: 'افحص هل الحقل nullable أو يحتاج تعبئة أولاً، ثم راجع upgrade/reverse قبل تطبيقه على dev.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'قيد uniqueness يعتمد على organization وname. ما الذي يحميه عند كتابتين متزامنتين؟', options: ['فحص الواجهة قبل الإرسال.', 'قيد مركب مناسب في قاعدة البيانات بعد تثبيت المتطلب.', 'إخفاء زر الحفظ في الواجهة.'], correct: 1, explanation: 'قيد التخزين يحمي invariant حتى عند التزامن؛ يجب أن يتبع ERD والمتطلبات المعتمدة.' },
      { objective: 2, prompt: 'ما الذي تراجعه قبل migration؟', options: ['تطابق ERD وأثر البيانات وخطة الرجوع في dev.', 'اسم الملف فقط.', 'تطبيقها مباشرة على الإنتاج.'], correct: 0, explanation: 'التوليد لا يثبت سلامة التغيير؛ افحص الأثر أولاً.' },
    ],
    outputs: [{ id: 'django-models', description: 'نماذج Django وقرار إطار مرتبطان بـ ERD.' }, { id: 'django-migration', description: 'migration ونتيجة مراجعتها في بيئة محددة.' }],
    criteria: [
      { id: 'erd-match', outputId: 'django-models', name: 'مطابقة المصدر', description: 'كل حقل/علاقة يتبع ERD أو قراراً موثقاً.', evidencePrompt: 'اربط كياناً بحقول وعلاقات ERD.' },
      { id: 'migration-review', outputId: 'django-migration', name: 'أثر التغيير', description: 'المراجعة تسمي البيئة والأثر ولا تفترض أمان الإنتاج.', evidencePrompt: 'أرفق نتيجة مراجعة الترحيل وما لم يُختبر.' },
    ],
    reviewNote: 'راجع المؤلف أن Django/FastAPI بديلان وأن القيود تحمي التخزين. Migration لا تُطبّق على الإنتاج ضمن التمرين.',
  },
  'fastapi-backend': {
    slug: 'fastapi-backend',
    objectives: ['افصل Pydantic request/response schemas عن SQLAlchemy models.', 'جهز جلسة قاعدة البيانات وراجع Alembic upgrade/downgrade في التطوير.'],
    sections: [
      { id: 'inputs', heading: 'FastAPI خيار مستقل', body: 'المدخل ERD وقرار الإطار، ومخرجا الموضوع 38 python-env/config-template، مخرجا الموضوع 39 pg-setup/pg-check، ومخرجا الموضوع 40 api-contract/api-layers. استخدم حالة اتصال التطوير الموثقة ولا تدّع migration منفذة قبل إعداد ORM. Pydantic يتحقق من الرسائل وSQLAlchemy يمثل التخزين؛ Alembic يدير الترحيلات. اختره أو Django ولا تبنِ الاثنين للمشروع نفسه. مختبر تبعية yield يتتبع فتح وإغلاق ستة موارد ذاكرة منفصلة في نجاح ورفض وفشل تحقق وتجهيز واستثناء، ولا يدّعي اختبار جلسة قاعدة البيانات. في أربعة طلبات إضافية، التبعية المتكررة الافتراضية تشارك موردًا واحدًا داخل الطلب؛ القراءة الثانية فارغة بعد تقدّم المؤشر. use_cache=False على التبعية الثانية يفتح موردًا مستقلًا، وكل مورد يغلق بترتيب عكسي في النجاح والرفض. طلب لاحق يحصل على مورد 12 جديدًا؛ فُحصت 12 هوية وإغلاقها؛ في ترتيب use_cache=False الإضافي حتى 15 موردًا. وفي /nested، فشل إعداد الطفل 17 يغلقه بينما الأب 16 مفتوح ثم يغلق الأب؛ لم تُفتح التبعية التالية. طلب ناجح جديد يغلق 20 ثم 19 مع بقاء 18 مفتوحًا أثناء تنظيف الطفل ثم يغلق 18. تحققنا من حالة عشرين مورد ذاكرة مستقلًا؛ لا مخبأ عبر الطلبات أو DB أو تزامن.' },
      { id: 'example', heading: 'مثال محلول: schema مقابل ORM', body: 'CreateItemRequest يحتوي name/category_id، وصف ORM يمثل الصف، وItemResponse يعيد id وname فقط. لا ترجع حقلاً داخلياً من ORM لمجرد أنه موجود. مختبر التعديل الجزئي يميز الحقل الغائب عن null وfalse الصريحين، عبر ثمانية طلبات PATCH وثمانية GET داخل العملية وسجل اصطناعي بالذاكرة؛ لا يثبت حفظ قاعدة بيانات أو اتصال خادم خارجي. مختبر معاملات query يختبر 22 طلب TestClient: القائمة تقبل تكرار الفئة وتحفظ ترتيبها، بينما تكرار limit الأحادي مرفوض صراحة في المسار contract حتى بعد فك ترميز الاسم. السلوك الافتراضي للنسخة المقاسة يختار آخر قيمة للحد ويتجاهل limt، فيرجع الحد الافتراضي 2. عقد العينة يرفض أيضًا الاسم غير المصرح به أو حالة حروف مختلفة؛ يسود رمز التكرار إذا اجتمع الخطآن. نفحص عدم استدعاء المعالج عند الرفض. هذه سياسة تدريبية وليست قاعدة لجميع واجهات API، وتوثيق 400 لا يثبت التنفيذ إلا بعد الاختبار. مختبر ترتيب مسارات FastAPI: تطبيقان يوثّقان نفس المسارين، لكن dynamic أولًا يجعل current يفشل 422، بينما static أولًا يصل للمعالج الصحيح 200. نختبر رقمًا صحيحًا وقيمة غير رقمية أيضًا ونقرأ جسم الرد. ثم نسجّل نفس GET والمسار مرتين: المعالج الأول ينفّذ والعملية الأخيرة تظهر في OpenAPI رغم 200، وعكس الترتيب يعكس الاختلاف. تسجيل واحد مقصود يطابق الجسم والتوثيق. في تطبيقين مستقلين، matcher النصي مقابل :int مع Path(ge=1) نفسه: current يتحول من 422 إلى 200، -1 وnot-a-number من 422 إلى 404، بينما 7 ينجح والصفر يبقى 422 في التطبيقين. المواصفة تعرض نفس المسار والنوع integer والحد الأدنى 1 رغم اختلاف المطابقة. تسعة عشر طلبًا اصطناعيًا وسبع قراءات للمواصفة؛ لا قاعدة بيانات أو خادم شبكة.' },
      { id: 'response-boundary', heading: 'اختبر الرد الفعلي حتى لو وُثّق نموذج الخرج', body: 'مختبر FastAPI/Pydantic v2: dict عاد عبر response_model يصفّي internal_note الاصطناعي ويتحقق من available؛ JSONResponse المباشر يعيد الحقل الداخلي والقيمة المخالفة رغم نفس مرجع OpenAPI. المخصص بعد model_validate وmodel_dump يعيد الحقول العامة. 12 ردًا للمقارنة: الصفر الصحيح 200 في الثلاثة، النص أو الغياب أو السالب 500 في المعتاد والمتحقق و200 في الخاطئ؛ مسار غير صالح 422 قبل المعالج. اختبار المطور يكشف موقع ResponseValidationError. في عينة كتابة منفصلة، 422 قبل الكتابة؛ 500 بعد حفظ SAVE-1 في الذاكرة، وقراءة مستقلة 200 تؤكد القيمة وسجل كتابة واحد، وطلب جديد صحيح 201 يحفظ SAVE-2. لا تعِد كتابة مجهولة النتيجة تلقائيًا؛ أثر الذاكرة لا يثبت التزام transaction أو تراجعه. لا DB أو تفويض أو خادم خارجي أو سياسة أخطاء مخصصة.' },
      { id: 'merged-invariant', heading: 'تحقق من السجل الكامل بعد دمج التعديل', body: 'مختبر FastAPI/Pydantic v2: السجل 120–240 وPATCH start=300 صحيح للحقل لكنه يخالف قاعدة البداية قبل النهاية بعد الدمج. model_copy(update=...) لا يعيد التحقق؛ نستخدم قاموس المرشح الكامل وWindow.model_validate قبل الاستبدال. 10 PATCH و10 GET اصطناعية: الرفض يحافظ على الأصل، تعديل الحقلين معًا يقبل عند توافقهما، والغياب لا يطبق default. لا DB أو صلاحيات أو تزامن؛ القيد والمعاملة الفعلية يحتاجان دليلًا منفصلًا.' },
      { id: 'exercise', heading: 'برومبت ومخرج', body: 'مختبر FastAPI القابل للتنزيل وأمثلة FastAPI الخمسة الإضافية ترفض التشغيل إذا كانت تأكيدات Python معطّلة. في تجربة التبعية نقرأ المورد في سطر مستقل ثم نفحص محتواه؛ القراءة ليست جزءًا من assert. برومبت: «راجع فصل schema/ORM وربط Alembic metadata. اعرض migration وفرق الترقية والتراجع، ولا تطبقها حتى تفحص dev». الناتج يهيئ auth الموحد.' },
    ],
    practicalSteps: [
      { id: 'schemas', instruction: 'استخدم docs/BACKEND_FRAMEWORK_DECISION.md إن وُجد؛ إذا لم يوجد أو كان الاختيار غير محسوم، حدّد اختياراً هنا أو دوّن السؤال المفتوح في الملف نفسه، ولا تجعل غياب الملف حاجزاً لدراسة الموضوع. إذا كان FastAPI هو المختار، أنشئ request وresponse منفصلين عن ORM واختبر قيمة غير صالحة؛ وإلا فسجّل مخرجات هذا الفرع Not Applicable عند اختيار Django أو Not Run عند بقاء الاختيار مفتوحاً.', expectedOutput: 'في فرع FastAPI: مخططان يوضحان حقول الإدخال والمخرج؛ لا يتسرب internal field. في فرع Django: Not Applicable، واستخدم django-models من الموضوع 41. إذا لم يُحسم الاختيار: السؤال مسجل وNot Run.' },
      { id: 'session', instruction: 'إذا كان FastAPI هو الإطار المختار، حدد دورة session عبر dependency؛ استخدم async فقط مع driver مناسب. إذا اخترت Django فسجل الخطوة Not Applicable، وإذا لم تحسم الاختيار فسجل Not Run.', expectedOutput: 'في فرع FastAPI: اختبار/مخطط يوضح فتح الجلسة وإغلاقها لكل طلب. في فرع Django: Not Applicable. إذا لم يُحسم الإطار: Not Run.' },
      { id: 'alembic', instruction: 'إذا كان FastAPI هو الإطار المختار، اربط metadata وولّد migration تجريبية وافحص upgrade/downgrade على dev. إذا اخترت Django فسجل الخطوة Not Applicable، وإذا لم تحسم الاختيار فسجل Not Run.', expectedOutput: 'في فرع FastAPI: رأس Alembic ونتيجة تطبيق على dev؛ الإنتاج لم يتغير. في فرع Django: Not Applicable، واستخدم django-migration من الموضوع 41. إذا لم يُحسم الإطار: Not Run.' },
    ],
    workedExample: { id: 'fastapi-schema-example', title: 'إنشاء عنصر', context: 'العميل يحتاج id/name ولا يحتاج internal_note.', result: 'CreateItemRequest → SQLAlchemy Item → ItemResponse(id,name).', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'أين تتحقق من طول اسم يصل في الطلب؟', options: ['Pydantic request schema.', 'response ORM فقط.', 'README.'], correct: 0, explanation: 'تحقق المدخل يحدث عند حد API قبل تمرير القيمة للمنطق.' },
      { objective: 2, prompt: 'ماذا تفحص في migration مولدة؟', options: ['فرق المخطط واتجاه الترقية/التراجع في dev.', 'وجود الملف فقط.', 'تطبيق الإنتاج لاكتشاف الخطأ.'], correct: 0, explanation: 'التوليد الآلي مسودة تحتاج مراجعة واختباراً.' },
    ],
    outputs: [{ id: 'api-schemas', description: 'مخططات request/response مفصولة عن ORM.' }, { id: 'alembic-record', description: 'migration ومراجعة الجلسة والترحيل في dev.' }],
    criteria: [
      { id: 'schema-boundary', outputId: 'api-schemas', name: 'حد البيانات', description: 'الطلب والمخرج لا يكشفان حقول التخزين غير العامة.', evidencePrompt: 'اعرض حقلاً يُرفض وآخر لا يخرج للعميل.' },
      { id: 'migration-context', outputId: 'alembic-record', name: 'سياق الترحيل', description: 'النتيجة مرتبطة ببيئة وتفحص downgrade.', evidencePrompt: 'أرفق الفرق ورأس Alembic وبيئة التجربة.' },
    ],
    reviewNote: 'راجع المؤلف فصل schemas/ORM وضرورة توافق async driver. ملف migration المولد لا يعد دليلاً على صحة التغيير قبل مراجعته.',
  },
  'auth-permissions': {
    slug: 'auth-permissions',
    objectives: ['فرّق authentication عن authorization وارسم الصلاحيات من SRS.', 'اختبر مستخدماً مجهولاً ومستخدماً بلا صلاحية ومالكاً مسموحاً عند API.'],
    sections: [
      { id: 'inputs', heading: 'المتطلب مصدر الإذن', body: 'المدخل مخرجا الموضوع 40 api-contract وapi-layers، وSRS وإطار Backend المختار، ومعه مخرجا الموضوع 41 django-models/django-migration أو الموضوع 42 api-schemas/alembic-record، بحسب المسار المنفذ وحده. Authentication يثبت الهوية؛ authorization يقرر الفعل. سجل الدور وملكية المورد وفق النموذج المختار. طريقة JWT أو session تتبع التهديدات ومتطلبات المشروع.' },
      { id: 'example', heading: 'مثال محلول: تعديل سجل', body: 'قراءة حمولة JWT الموقّع ليست تحقّقًا من هويته أو إذنًا. حتى لو تحقّق الخادم من الرمز وأثبت الهوية، قد يختلف owner_id فيرفض التفويض؛ إخفاء زر الواجهة لا يحمي endpoint. اختَر 403 أو 404 حسب العقد وسياسة الخصوصية. حتى عند السماح بالقراءة، حدّد حقول الرد المسموحة لكل دور بما فيها الحقول المتداخلة. افحص JSON الفعلي كاملًا بعد إضافة حقل داخلي اصطناعي؛ رمز 200 وحده لا يكشف تسريب حقل. مختبر إذن القراءة والتعديل يشغّل 26 طلب TestClient في عينتين لقيمة وفعل وملكية وإذن حالي: GET للمالك لا يمنح PATCH، وتغيير إذن التعديل بين الطلبات يغيّر قرار الرفض دون مسح الملاحظة. وفي العينة الثانية يبقى إذن B للقراءة والتعديل لكنه يفقد ملكية N-B فتُرفض العمليتان؛ A المالك الجديد يقرأ ولا يعدّل حتى يحصل على edit. يقارن السجلين وسجل الكتابة بعد كل رد؛ تغيير الملكية مباشر في العينة ولا يثبت مسار نقلها أو التزامن أو مصادقة فعلية أو قاعدة خارجية.' },
      { id: 'exercise', heading: 'برومبت ومخرج أمني', body: 'برومبت: «اشتق مصفوفة permission من SRS. اختبر anonymous وrole-missing وowner. لا تطبع token أو كلمة مرور». الناتج يضبط حدود طبقة الخدمة في الموضوع 44. تتوقف أيضًا تجربة المخبأ والصلاحيات، وتجربة إذن القراءة والتعديل، وملف حقول الرد الإضافي وتجربة صفحات الطلبات المقيّدة إذا كانت التأكيدات معطلة.\n\nمختبر Python المحلي يرفض تشغيل العينة إذا كانت فحوص assert معطلة بخيار -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني أن فحص التدريب لم يُنفّذ؛ لا تسجّل نجاحًا ولا تعتبر نتيجة التدريب اختبارًا لمنتجك.' },
    ],
    practicalSteps: [
      { id: 'matrix', instruction: 'اربط كل endpoint بدور وشرط ملكية ونتيجة رفض من متطلبات المشروع.', expectedOutput: 'docs/AUTH_PERMISSIONS_SPEC.md يحدد route/role/owner/action ومراجع SRS.' },
      { id: 'guard', instruction: 'نفذ فحص هوية ثم تفويض على الخادم وفق الإطار المختار.', expectedOutput: 'endpoint يرفض العملية عند غياب الصلاحية؛ الواجهة ليست الحارس الوحيد.' },
      { id: 'test-denial', instruction: 'اكتب اختبار مجهول/مسجل بلا دور/مسموح وسجل HTTP status.', expectedOutput: 'نتائج تطابق العقد ولا تطبع اعتماداً أو سراً.' },
    ],
    workedExample: { id: 'owner-check', title: 'رفض تعديل غير مملوك', context: 'مستخدم مسجل يحاول تعديل سجل مستخدم آخر.', result: 'identity=valid; actor=user-3; owner=user-8; action=denied by server. قرار 403/404 يتبع العقد.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'ما الفرق بين المصادقة والتفويض؟', options: ['الهوية مقابل الإجراء المسموح.', 'كلاهما تشفير.', 'التفويض في الواجهة فقط.'], correct: 0, explanation: 'هما قراران مختلفان يجب أن يحمي الثاني كل endpoint.' },
      { objective: 2, prompt: 'كيف تثبت أن مالكاً آخر لا يستطيع تعديل المورد؟', options: ['إخفاء الزر فقط.', 'استدعاء API مباشرة بحساب غير مالك وتسجيل الرفض.', 'اختبار المدير فقط.'], correct: 1, explanation: 'اختبار الخادم يتحقق من الحماية عند الحد الحقيقي.' },
    ],
    outputs: [{ id: 'permission-matrix', description: 'مصفوفة دور/ملكية/إجراء مستندة إلى SRS.' }, { id: 'auth-tests', description: 'نتائج رفض المجهول وغير المصرح والسماح.' }],
    criteria: [
      { id: 'role-source', outputId: 'permission-matrix', name: 'مصدر الصلاحية', description: 'السماح والرفض يتبعان SRS أو سؤالاً مفتوحاً.', evidencePrompt: 'أشر إلى متطلب الدور والroute.' },
      { id: 'server-check', outputId: 'auth-tests', name: 'فحص الخادم', description: 'الاختبار يستدعي endpoint ويتحقق من النتيجة.', evidencePrompt: 'أرفق الحالات وHTTP status الفعلي.' },
    ],
    reviewNote: 'راجع المؤلف الفرق بين الهوية والتفويض واختبار الملكية عبر API. لا تفرض أدوار BorrowHub أو تخزين token بعينه.',
  },
  'services-selectors': {
    slug: 'services-selectors',
    objectives: ['ضع الكتابة وقاعدة العمل في service داخل حد transaction واجعل selectors للقراءة.', 'اختبر invariant عند التنافس وقس query count قبل أي تحسين.'],
    sections: [
      { id: 'inputs', heading: 'وزع المسؤولية', body: 'المدخل مخرجا الموضوع 40 api-contract وapi-layers، ومخرجا المسار المختار: الموضوع 41 django-models/django-migration أو الموضوع 42 api-schemas/alembic-record، وقواعد PRD/SRS، إضافة إلى مخرجي الموضوع 43 permission-matrix وauth-tests في docs/AUTH_PERMISSIONS_SPEC.md وسجل الاختبارات. استخدم نتيجة الفحص كما هي، بما فيها Not Run. Controller يتعامل مع HTTP، service تنسق الكتابة والمعاملة، selector يقرأ دون أثر جانبي. النمط وسيلة تنظيم تتبع المشروع لا قاعدة مكتبية مطلقة.' },
      { id: 'example', heading: 'مثال محلول: حجز مورد', body: 'صادق على الهوية ثم نفذ فحص تفويض لا يكشف حالة المورد لمستخدم غير مصرح، وفق مصفوفة الموضوع 43. داخل transaction اقفل/اقرأ المورد المصرح به، وأعد فحص شرط التوفر الحساس للتنافس، ثم اكتب الطلب والتزم؛ عند التعارض rollback. selector يجلب القراءة؛ eager loading يستخدم إذا ظهر N+1 في القياس. مختبر PostgreSQL المضمّن للمفتاح الأجنبي المؤجل يميز نجاح الكتابة أثناء المعاملة من نجاح COMMIT، ويفحص التراجع عن السجلين عند فشل الالتزام. بعد مخالفة المرجع 23503 يرفض المحرك القراءة أيضًا بـ25P02 رغم التقاط الخطأ؛ التراجع إلى نقطة حفظ سابقة يعيد الجزء الاختياري فقط، وتثبت القراءة النهائية المعدات 1 و2 و6 والاستعارات 10 و20 و61. العملية الإلزامية الفاشلة تتطلب تراجع المعاملة كاملة؛ لا يثبت سلوك خادم الإنتاج. مختبر كائن Django بعد التراجع: الطلب المخزّن pending لكن كائن Python يبقى approved، وقد يحتفظ الكائن الجديد بمعرّف رغم غياب صفه. أعد قراءة الكائن الموجود وتخلّص من المؤقت؛ تأكد من الحالة والتدقيق قبل رد الخدمة. المثال تسلسلي في SQLite وليس ترحيلًا أو قرارًا آليًا لإعادة المحاولة.' },
      { id: 'commit-callback-failure', heading: 'افصل التزام الصف من نتيجة الدوال اللاحقة', body: 'مختبر Django في SQLite بالذاكرة: فشل callback عادي بعد COMMIT يترك الصف محفوظًا ويمنع الدوال التالية، بينما robust=True للدالة الفاشلة يسجّل خطأها ويتيح تشغيل التالية المستقلة. فحصنا الصف والقائمة وسجل الخطأ الحقيقي محليًا؛ لا إرسال أو إعادة محاولة أو ضمان تسليم، ولا معاملة خارجية. وفي معاملتين تدريبيتين، حفظ سجلين واستدعاء دالتين لا يثبت هوية الأثر: lambda تقرأ متغير الحلقة متأخرًا فترجع late-B مرتين؛ التقاط قيمة الاسم النصية وقت التسجيل يرجع bound-A ثم bound-B. لا إرسال فعلي.' },
      { id: 'seed-boundary', heading: 'افصل اختبار البيانات التجريبية عن بيانات المستخدمين', body: 'بيانات الاختبار اصطناعية. قبل الكتابة يرفض أمر التغذية أي قاعدة غير مثبتة كبيئة تطوير أو اختبار معزولة. اختبار تكرار الأمر لا يغني عن اختبار رفض الهدف الخاطئ أو بقاء الحسابات الأخرى دون تغيير.' },
      { id: 'revision-upsert', heading: 'لا تستبدل لقطة حديثة بإصدار أقدم', body: 'مختبر PostgreSQL عبر PGlite: مصدر اصطناعي يرسل لقطة كاملة وإصدارًا متزايدًا لكل فريق ومعدّة. UPSERT بلا شرط يستبدل A إصدار 3 بإصدار 2. الشرط stored.rev < EXCLUDED.rev يحمي الإصدار الأحدث؛ RETURNING يرجع صفر صف عند stale أو replay أو conflict، ونفرق بينها بقراءة الصف والنطاق والقيمة، لا بعدد الصفوف. إصدار 4 بكمية صفر مقبول، B وC مستقلان، وقيد المجال يرفض كمية سالبة. دفعة في جدول مستقل تكرر A بإصدارين في جملة واحدة، فتُرفض 21000 في الترتيبين ويبقى D غير موجود. دفعة ضابطة بمفتاح واحد لكل لقطة تعيد A وD بالهوية والقيمة؛ لا يُستنتج قرار إزالة التكرار من ترتيب المدخلات. دفعة لاحقة بأربعة مفاتيح مختلفة تنجح ولكن RETURNING يعيد D=2/0 فقط؛ قراءة القيم وربط الفريق والمعدّة يميز A قديمًا وB إعادة وC تعارضًا وD مطبّقًا. نجاح الجملة لا يثبت تطبيق كل المرشحين. قراءة بعد الكتابة على اتصال واحد بلا كاتب آخر؛ لا تعميم على التزامن أو API أو مصدر أو خادم حقيقي.' },
      { id: 'constraint-mapping', heading: 'ميّز القيد المقصود بعد التراجع', body: 'مختبر PGlite يضع الموعد وعلامة حدث في معاملة واحدة. قيدا المشرف والمحطة يسببان rollback، وبعده تصنيف رمز SQL والمخطط والجدول واسم القيد إلى كائن رد 409 من دون بيانات الحجز الآخر. 23505 و23514 و23P01 بنفس اسم القيد في مخطط آخر تُرفع خارج التصنيف؛ C4 المقبول وحده يضيف صفًا وعلامة. كائن رد محلي، لا HTTP أو تفويض أو إشعار أو تزامن؛ معالجة الخطأ العامة غير منفّذة.' },
      { id: 'seed-conflict', heading: 'التجاهل لا يثبت قبول الصف', body: 'مختبر SQLite في الذاكرة يقارن INSERT OR IGNORE مع تعارض id المحدد وفحص القراءة: B الجديد يُدرج، وA بنفس القيمة REPLAY، وA بقيمة مختلفة CONFLICT، وصفر أو NULL REJECTED في الطريقة المحددة؛ الواسعة تتجاهل الأربع دون استثناء. الصفوف النهائية نفسها A=2 وB=3 لكن نتائج المحاولات تختلف. وثّق السياسة والدليل لكل محاولة، ولا تعمم هذا على PostgreSQL أو أنواع وقواعد أخرى أو تزامن أو أمر Seed حقيقي؛ المعاملات منفصلة متسلسلة.' },
      { id: 'replay-atomicity', heading: 'التزام السجل ومفتاح إعادة العملية معًا', body: 'مختبر SQLite بملفين مؤقتين: الالتزام المنفصل للطلب قبل المفتاح يخلّف طلبًا بلا مفتاح ويكرر الأثر عند إعادة العملية. في المسار الذري حقن الفشل قبل وبعد المفتاح يعيد الملف بلا سجلين؛ بعد الالتزام وإخفاق التأكيد يعيد نفس المفتاح المعرّف نفسه، والحمولة المختلفة تعارض، والهوية الأخرى نطاق مستقل. نفّذ submit في سطر مستقل ثم افحص observed بالتأكيد؛ لا تضع الكتابة داخل assert. القراءة بعد إعادة الفتح تثبت الصفوف، لا HTTP أو تعطل حقيقي أو تزامن أو أثر خارجي.' },
      { id: 'batch-atomicity', heading: 'حد الدفعة الذرية مقابل قبول جزئي مقصود', body: 'مختبر حدود الدفعة: مع B=3 وC=0 وD=4، التقاط مخالفة القيد ثم الالتزام في SQLite يثبت B فقط مع A الأصلية. تراجع الدفعة الذرية يعيد A وحدها؛ دفعة صالحة أخرى بعد المراجعة تحفظ B وD. في السياسة الجزئية المستقلة نسجل B وD COMMITTED وC REJECTED، لا نجاح كامل. في ثلاث عينات مستقلة مع BEGIN صريحة، with db المتداخل على اتصال SQLite نفسه يلتزم قبل خروج الخارجي، فلا يلغي الاستثناء الخارجي B وD. SAVEPOINT ثم RELEASE يبقي الخارجي مفتوحًا، فيلغي الاستثناء B وD. ROLLBACK TO لنقطة الجزء الاختياري D ثم RELEASE يحافظ على B حتى الالتزام الخارجي. نقرأ in_transaction والصفوف؛ لا تعميم على Django. اختبر الصفوف والقيم بعد حد المعاملة، ولا تُعمّم الاستمرار بعد الفشل أو تعيد دفعة تلقائيًا. المثال متسلسل في الذاكرة لا استيراد مشروع أو PostgreSQL أو API أو تزامن.' },
      { id: 'selector-read-failure', heading: 'صفر صف بعد قراءة ناجحة يختلف عن فشل القراءة', body: 'مختبر SQLite Selector: القراءة الناجحة تعرض Camera وMic أو قائمة خالية للفلتر archived. الجدول الغائب والاتصال المغلق يرفعان خطأين فعليين، وخطأ التحويل ValueError تمثيلي؛ except Exception يعيد [] كأن الحالات الثلاث نجاح. الفحص الصريح يحافظ على سبب SQLite داخل SelectorReadError ويميز READ_ERROR بلا صفوف معروفة عن OK/[]، ويترك خلل التحويل خارج حد أخطاء قاعدة البيانات. لا HTTP أو صلاحيات أو قاعدة مشروع، ولا إعادة تلقائية أو نشر لتفاصيل الخطأ.' },
      { id: 'exercise', heading: 'برومبت ومخرج', body: 'تجارب SQLite الإضافية الست في الخدمات وتجارب Django الثلاث تتوقف قبل تشغيل العينة إذا كانت تأكيدات Python معطلة. برومبت: «استخرج قاعدة الكتابة من PRD. اقترح service وselector، واختبر التنافس وقس query count قبل/بعد. لا تعمم قاعدة BorrowHub». الناتج يهيئ تكامل الواجهة.\n\nمختبر Python المحلي يرفض تشغيل العينة إذا كانت فحوص assert معطلة بخيار -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني أن فحص التدريب لم يُنفّذ؛ لا تسجّل نجاحًا ولا تعتبر نتيجة التدريب اختبارًا لمنتجك.' },
    ],
    practicalSteps: [
      { id: 'layer-map', instruction: 'اختر قراءة وكتابة وارسم مسؤولية endpoint/service/selector.', expectedOutput: 'مخطط يوضح أن selector read-only وأن service تملك حد transaction.' },
      { id: 'invariant-test', instruction: 'حدد invariant من وثيقة المشروع واكتب اختباراً يعيد إنتاج التعارض.', expectedOutput: 'اختبار يثبت أن المحاولات لا تنتج حالة ممنوعة وأن الفشل يسبب rollback.' },
      { id: 'measure-queries', instruction: 'سجل عدد الاستعلامات قبل التحسين ثم قارن بعده إذا ظهر دليل N+1.', expectedOutput: 'قبل/بعد أو Not Run؛ لا يذكر رقماً غير مقاس.' },
    ],
    workedExample: { id: 'atomic-request', title: 'طلب ذري مع منع كشف الحالة', context: 'قاعدة مشروع تسمح بحجز مورد متاح مرة واحدة؛ شروط التفويض من مخرج الموضوع 43.', result: 'authenticate → authorize ownership/action without disclosing availability → begin transaction → lock authorized row → re-check authorization and race-sensitive availability → create → commit; conflict/denial → rollback and return policy-consistent response. selector يقرأ القائمة دون كتابة.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'ما الطبقة المناسبة لقراءة قائمة لا تغير البيانات؟', options: ['Selector.', 'Controller يكتب مباشرة.', 'ملف الإعداد.'], correct: 0, explanation: 'selector يعزل القراءة ويبقى بلا أثر جانبي.' },
      { objective: 2, prompt: 'لماذا قيد أو قفل قاعدة مهم للحجز؟', options: ['يمنع إعادة الرسم.', 'يحمي invariant عند تنافس طلبين.', 'يسرع كل الاستعلامات.'], correct: 1, explanation: 'الذرية تحمي سلامة الحالة؛ لا تضمن أداءً أفضل لكل الاستعلامات.' },
    ],
    outputs: [{ id: 'service-map', description: 'خريطة طبقات الكتابة والقراءة وحد transaction.' }, { id: 'invariant-evidence', description: 'اختبار تنافس وقياس استعلامات حسب البيئة.' }],
    criteria: [
      { id: 'tx-boundary', outputId: 'service-map', name: 'حد المعاملة', description: 'الترتيب يوضح الفشل والكتابة والrollback.', evidencePrompt: 'أشر إلى بداية transaction وما يحدث عند التعارض.' },
      { id: 'measured-rule', outputId: 'invariant-evidence', name: 'دليل المقارنة', description: 'القياس والاختبار مرتبطان بقاعدة ومصدر معلنين.', evidencePrompt: 'أرفق القاعدة والنتيجة أو وسم Not Run.' },
    ],
    reviewNote: 'راجع المؤلف الفرق بين service/selector/controller وكلفة تحسين القراءة. مثال التنافس تابع لمتطلبات المشروع وليس مفروضاً من BorrowHub.',
  },
};

export const LEARNING_CONTENT_GROUP_B_14: Record<string, TopicLearningContent> =
  buildGroupB(TOPIC_DRAFTS_GROUP_B_14, QUESTION_IDS_GROUP_B_14, VIDEO_CANDIDATES_GROUP_B_14);

LEARNING_CONTENT_GROUP_B_14['django-backend'].contentVersion = 22;
LEARNING_CONTENT_GROUP_B_14['fastapi-backend'].contentVersion = 19;
LEARNING_CONTENT_GROUP_B_14['auth-permissions'].contentVersion = 17;
LEARNING_CONTENT_GROUP_B_14['services-selectors'].contentVersion = 28;
