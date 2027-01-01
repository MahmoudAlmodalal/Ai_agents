import type { TopicLearningContent } from '@/src/types/learning';
import {
  TopicDraft,
  buildGroupB,
  proposedApproval,
} from '@/src/data/learning/group-b-base.ts';

export const QUESTION_IDS_GROUP_B_15: Record<string, [string, string]> = {
  'frontend-backend-integration': ['successful-empty-response-state', 'browser-public-env-vs-secret'],
  'full-stack-journey-testing': ['test-layer-evidence', 'reproducible-e2e-fixture'],
};

export const VIDEO_CANDIDATES_GROUP_B_15: Record<string, TopicLearningContent['candidateVideos'][number]> = {
  'frontend-backend-integration': {
    id: 'frontend-backend-integration-video-candidate',
    title: 'Building microservices with Tye — Frontend / Backend Tye Demo',
    url: 'https://learn.microsoft.com/en-us/shows/on-dotnet/building-microservices-with-tye',
    purpose: 'مرشح لشرح الربط والتشغيل المتزامن بين واجهة وخلفية؛ الفصل 06:15 هو Frontend / Backend Tye Demo. يستخدم .NET Project Tye القديم، لذا يصلح للمفاهيم المعمارية فقط ولا يوصي باستبدال Next.js/FastAPI الحاليين.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://learn.microsoft.com/en-us/shows/on-dotnet/building-microservices-with-tye', evidence: 'صفحة Microsoft Learn تعرض فصلاً زمنياً بعنوان Frontend / Backend Tye Demo عند 06:15 وتشرح التشغيل المحلي للخدمات المتصلة. المورد خاص بأداة .NET Tye القديمة وليس دورة Next.js/FastAPI؛ صلته توضيحية فقط. لم يُختبر الفيديو أو captions أو الوصولية ولم يوافق المالك.' }],
  },
  'full-stack-journey-testing': {
    id: 'full-stack-journey-testing-video-candidate',
    title: 'Get started with end-to-end testing with Playwright',
    url: 'https://learn.microsoft.com/en-us/shows/getting-started-with-end-to-end-testing-with-playwright/get-started-with-end-to-end-testing-with-playwright',
    purpose: 'مرشح لكتابة رحلة مستخدم مع locators/assertions واختبار install وتشغيل مشروع Playwright؛ صفحة الناشر تسميه Episode 2. لا يثبت التكامل مع API فعلي ما لم تُشغّل الرحلة عليه.',
    availability: 'candidate', approval: proposedApproval(),
    reviewEvidence: [{ area: 'video', outcome: 'not-run', sourceUrl: 'https://learn.microsoft.com/en-us/shows/getting-started-with-end-to-end-testing-with-playwright/get-started-with-end-to-end-testing-with-playwright', evidence: 'صفحة Microsoft Learn تسمّي Episode 2 وتصف تنصيب Playwright واستخدام locators وassertions في اختبار end-to-end. ملائم لسير الرحلة؛ نطاقه مثال تدريبي ولا يثبت API/DB للمشروع. التشغيل/captions/accessibility وowner signoff لم تُنفذ.' }],
  },
};

export const TOPIC_DRAFTS_GROUP_B_15: Record<string, TopicDraft> = {
  'frontend-backend-integration': {
    slug: 'frontend-backend-integration',
    objectives: ['اربط الواجهة بعقد API typed وتعامل مع pending/empty/error حسب حالة الشبكة.', 'اضبط CORS ومتغيرات المصدر من دون كشف سر خادم في المتصفح.'],
    sections: [
      { id: 'inputs', heading: 'العقد يربط الطرفين', body: 'المدخل مخرجا الموضوع 39 pg-setup/pg-check، ومخرجا المسار المختار من الموضوع 41 django-models/django-migration أو الموضوع 42 api-schemas/alembic-record، ومخرجا الموضوع 40 api-contract/api-layers، ومخرجا الموضوع 43 permission-matrix/auth-tests، ومخرجا الموضوع 44 service-map/invariant-evidence مع حالة تنفيذ الخادم الفعلية. أنشئ client صغيراً مطابقاً للطلب/الاستجابة، وافحص status قبل تحليل body. NEXT_PUBLIC_ يصل للمتصفح، فلا تضع فيه اعتماد قاعدة بيانات.' },
      { id: 'example', heading: 'مثال محلول: قائمة عناصر', body: 'GET /items مع 200 [] يعرض empty؛ 401 يتبع سياسة الدخول؛ network failure يعرض رسالة عامة. لا تسجل token أو stack trace للمستخدم.' },
      { id: 'response-contract', heading: 'تطابق رد القراءة الفعلي', body: 'مختبر عقد رد القراءة: Node يثبت أن 302 قد يتبع تلقائيًا إلى HTML أو JSON صحيح بحالة 200؛ عقد القراءة التدريبي يمنع التحويل ويختبر أثره في سجل الطلب، ثم يفحص النوع والشكل ومعرّف المورد. الصفر الصحيح ready؛ الكسر والعدد غير الآمن يرفضان بعد التحليل. في ثلاث قراءات لمعرّف 9007199254740993، النوع العددي يرفض، والنص المجاور 9007199254740992 يرفض من حيث الهوية، والنص المطابق يقبل. لا تقارن المعرّفات بتحويلها إلى Number ولا تعتبر فحص القيمة بعد التحليل إثباتًا لصيغة JSON الخام. الرد غير المطابق فشل وليس empty، ولا يُكشف سبب فشل fetch من الرفض وحده. مختبر الجسم يفصل الترويسات وقراءة البايتات وفك UTF-8 وتحليل JSON والتحقق. ثماني قراءات محلية: text() يعطي النص نفسه من بايت تالف ومن U+FFFD مقصود صحيح، لكن TextDecoder الصارم يرفض الأول ويحافظ على الثاني. لا تعمّم قراءة جسم غير محدود. لا يثبت ربط واجهة مشروع أو CORS أو جلسة أو تخزين.' },
      { id: 'calendar-form-roundtrip', heading: 'اختبار اليوم التقويمي في نموذج الواجهة', body: 'إذا كان العقد يحدد dueDate يومًا فقط، املأ حقل التاريخ بقيمة النص الأصلية ولا تحوّله إلى لحظة UTC. قد يبدو عرض new Date صحيحًا في منطقة ويظهر اليوم السابق في أخرى. في نموذج تدريبي محلي افحص قيمة 2027-01-02 الأصلية ثم تعديلها إلى 2027-01-03 ومعاينة JSON وإفراغ الحقل. لحظة savedAt تُعرض وفق المنطقة المقصودة. سجّل نتيجة العرض والجسم المرسل والقراءة بعد الحفظ من الاختبار الحقيقي؛ المعاينة المحلية لا تثبت API أو حفظًا.' },
      { id: 'integration-decision-guide', heading: 'قرار الواجهة بحسب ما نعرفه من الرد', body: 'في القراءة افحص عقد 200، أو وجود تمثيل مطابق عند 304، أو ميزانية إعادة القراءة عند 429. في الكتابة، تعارض النسخة يستدعي قراءة ومراجعة المسودة من جديد؛ انقطاع الرد لا يثبت عدم الحفظ، ومفتاح منع التكرار لا يجيز إعادة عشوائية خارج عقده. عند تبديل الجلسة اعزل الردود القديمة، وافصل حفظ الموعد عن حالة إشعاره. إذا رفضت مجموعة قراءة، لا تستنتج إلغاء بقية الوعود. قبول 202 لا يثبت اكتمال المهمة؛ اقرأ حالتها بنفس المعرّف. هذه اختصارات لعشرة أمثلة موجودة وليست قواعد تلقائية لكل API؛ سجّل المعلومة المرصودة والخطوة المقصودة وما بقي غير مؤكدًا أو لم يُنفّذ.' },
      { id: 'exercise', heading: 'برومبت ومصفوفة تكامل', body: 'برومبت: «طابق client مع العقد واختبر 200/empty/401/validation/network. افحص CORS وbundle بحثاً عن أسرار. لا تسم mock اتصالاً حقيقياً». سلّم matrix الرحلة إلى اختبارات full-stack.' },
      { id: 'field-vs-conflict', heading: 'اختبار خطأ حقل مقابل تعارض حالة', body: 'إذا سمّى العقد الحقل المخطئ، اربط به رسالة نصية وحافظ على بقية المدخلات. عند تعارض التوفر اعرض رسالة على مستوى الطلب ولا تعاود الإرسال تلقائياً. عدم وصول الرد ليس أحد هذين الرفضين. في العقد التدريبي الذي يشترط علامة نسخة ETag مع If-Match، يرفض الخادم النسخة القديمة بـ412 والشرط الغائب بـ428. اقرأ السجل الحالي وحافظ على المسودة، ولا تعد الإرسال إلا بعد مراجعة مقصودة للنسخة الجديدة وفحص شرطها من جديد.' },
      { id: 'read-revalidation', heading: 'إعادة التحقق من تمثيل القراءة', body: 'GET التدريبي يرجع 200/Camera مع v1 ثم 304 دون جسم. إذا بقي التمثيل المطابق نستخدمه؛ إن بقيت العلامة وحدها فالنتيجة غير متاحة، وقراءة جديدة دون الشرط تستعيد البيانات. تغير التمثيل يعيد 200/Mic مع v2، ثم 200 [] مع v3 فقط يعرض empty. للمسارين catalog وaccessories نفس v1 لكن Camera وCable مختلفان؛ 304 لمسار آخر لا يجيز إعادة استعمال التمثيل. في أربع طلبات إضافية، المسار catalog نفسه مع kind=camera أو kind=cable يعيد تمثيلين مستقلين بعلامة v1 متساوية. 304 لاستعلام مختلف لا يجيز عرض Camera؛ قراءة جديدة تعيد Cable و304 مطابق يحافظ عليه. نطابق المسار والاستعلام حرفيًا والعلامة في أصل تدريبي ثابت. في خمس قراءات إضافية يختار Vary: Accept-Language تمثيلين للعنوان نفسه؛ المفتاح بعنوان فقط يفقد الإنجليزية عند تخزين العربية، والمفتاح الذي يضم اللغة يحافظ على التمثيلين عند 304. ثمانية عشر طلب HTTP محليًا بلا كتابة؛ لا تكافؤ ترتيب المعاملات أو تفاوض لغة كامل، ولم نفحص مخبأ المتصفح أو الصلاحيات أو الأداء.' },
      { id: 'accepted-job', heading: 'قبول المهمة لا يعني اكتمالها', body: 'مختبر HTTP محلي: 202 يقبل مهمة J1 ولا يثبت جاهزية التقرير؛ 200 يقرأ queued أو ready أو failed. عطل قراءة الحالة 503 أو معرّف مختلف في 200 يترك نتيجة المهمة غير مؤكدة؛ نقرأ نفس J3 مرة أخرى ولا نعيد POST. ثلاث عمليات قبول وست قراءات، انتقال العامل اصطناعي؛ لا ملف أو طابور أو تخزين أو صلاحيات أو زمن حقيقي.' },
      { id: 'rate-limit-retry', heading: 'مهلة 429 وحدّ إعادة القراءة', body: 'خادم HTTP محلي يعيد 429 بانتظار ثانيتين ثم 200 عند وقت افتراضي 2200ms. تأخير أطول أو وصول للحد دون وقت للمحاولة يوقفها. اكتمال رد 200 عند حد 2200 مقبول حسب العينة، أما عند ميزانية 2150 فيُرفض كاكتمال متأخر رغم بدء القراءة عند 2100. أول رد متأخر أيضًا لا يقبل. بعد 429 ثانية يعاد احتساب الباقي. الترويسة المفقودة أو غير المدعومة أو المتكررة (2, 3) لا تعني صفرًا، وتكرار الصفر يقف بعد ثلاث محاولات. 403 ليست نفس الحالة ولا تعاد القراءة حتى بعد 429. الساعة افتراضية وليست قياس انتظار أو أداء؛ لم نفحص مزودًا أو حصة أو تكلفة أو إعادة كتابة. وثّق عقد الخدمة والمهلة الكلية والمحاولات الفعلية منفصلة.' },
      { id: 'parallel-reads', heading: 'نتيجة القراءات المستقلة', body: 'في مختبر Node.js وعود اصطناعية: Promise.all يرفض قبل حسم قراءة أخرى؛ الرفض لا يلغيها. Promise.allSettled لنفس الوعود يحفظ نتيجة كل مصدر بترتيب المدخلات، لا ترتيب الاكتمال. الفشل ERROR بلا بيانات، ونجاح القائمة الفارغة EMPTY، والنجاح الآخر READY. العرض الجزئي أو انتظار الكل قرار عقد؛ التحديث التدريجي يحتاج حالة لكل قراءة؛ المختبر الثاني يرصد READY أو ERROR أو INVALID_DATA قبل حسم اللوحة الأخرى PENDING. اكتمال معالجة المجموعة ليس نجاحًا. الرد الفعلي يحتاج فحصًا وعزل سياق الجلسة. لا HTTP أو UI أو كتابة أو إلغاء فعلي.' },
      { id: 'session-switch', heading: 'رد القراءة من جلسة انتهت', body: 'في حسابين اصطناعيين A وB يقرآن نفس المسار، يجب إزالة بيانات A من العرض عند انتهاء جلسة A، وعرض انتظار B ثم N-B فقط. وصول 200 أو خطأ متأخر من A لا يغير العرض؛ جرّب وصوله قبل وبعد رد B. العودة إلى الحساب نفسه تبدأ دورة جلسة جديدة؛ لا يكفي مقارنة الاسم أو المسار. اربط تطبيق الرد بدورة الجلسة والطلب الحاليين. عند استقلال لوحتي الملاحظات والتنبيهات، رقم أحدث طلب لكل لوحة مستقل عن الأخرى؛ تبديل الجلسة يُبطل كليهما حتى لو تكرر رقم الطلب. في مختبر Node.js بالذاكرة، نضبط حسم الوعود ونفحص الحالة الكاملة مع وصول A قبل أو بعد B، وخطأ A المتأخر، وعودة A بجلسة جديدة، والقراءة الأحدث ضمن الجلسة نفسها، والخروج بعد ظهور البيانات وأثناء قراءة معلقة، وخطأ الطلب الحالي. ليس نموذج مصادقة أو اختبار HTTP أو واجهة متصفح. سجّل ترتيب الردود والشواهد باستخدام معرّفات تدريبية غير سرية. اختبار عزل العرض لا يثبت إبطال الجلسة أو صلاحيات الخادم أو المخبأ؛ لم يُنفّذ تسجيل دخول حقيقي في المثال.' },
      { id: 'uncertain-write', heading: 'تحقّق من الكتابة التي لم يصل ردها', body: 'انتهاء المهلة بعد POST لا يثبت فشل الحفظ؛ لا تكرر الكتابة تلقائيًا. اعرض حالة غير مؤكدة، وتحقق بقراءة من العقد، ولا تعاود الكتابة إلا إذا ثبت عدم تطبيقها أو كانت إعادة المحاولة آمنة بضمان الخادم الموثق.' },
    ],
    practicalSteps: [
      { id: 'typed-client', instruction: 'أنشئ دالة typed لطلب واحد وافحص status قبل تفسير body.', expectedOutput: 'العميل يميز response الناجح وHTTP error ورفض الشبكة.' },
      { id: 'config-map', instruction: 'سجل origin المسموح وأسماء المتغيرات وحدد العام والسري.', expectedOutput: 'docs/INTEGRATION_CONFIG.md بأسماء فقط ومصادر إعدادها.' },
      { id: 'exercise-states', instruction: 'اختبر نجاحاً وempty وunauthorized وnetwork failure باستخدام مصدر معلّم.', expectedOutput: 'جدول UI/HTTP يحدد لكل تجربة fixture أو خدمة فعلية.' },
    ],
    workedExample: { id: 'api-state-matrix', title: 'نتيجة قائمة API', context: 'واجهة تقرأ endpoint موثقاً.', result: '200 [] → empty message; 401 → agreed sign-in flow; fetch rejection → connection message without secret details.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'يرجع الخادم 200 ومصفوفة فارغة. ما حالة الواجهة؟', options: ['Empty state.', 'Network error.', 'Unauthorized.'], correct: 0, explanation: 'الاستجابة ناجحة لكن لا تحتوي عناصر؛ تختلف عن الفشل.' },
      { objective: 2, prompt: 'ما القيمة المناسبة لمتغير NEXT_PUBLIC_API_BASE_URL؟', options: ['عنوان API عام إذا كان مطلوباً.', 'كلمة مرور PostgreSQL.', 'JWT سري طويل الأجل.'], correct: 0, explanation: 'البادئة تعني أن القيمة تصل للمتصفح؛ الأسرار تبقى في الخادم.' },
    ],
    outputs: [{ id: 'api-client', description: 'عميل typed يعالج النجاح وأخطاء HTTP والشبكة.' }, { id: 'integration-config', description: 'جدول origin/vars/status ومصدر بيانات التجربة.' }],
    criteria: [
      { id: 'contract-errors', outputId: 'api-client', name: 'التزام العقد', description: 'العميل يفصل success وHTTP/network errors.', evidencePrompt: 'أرفق العقد ونتيجة حالتين أو اذكر ما لم يُختبر.' },
      { id: 'secret-boundary', outputId: 'integration-config', name: 'حد العام والسري', description: 'القيم العامة لا تتضمن بيانات اعتماد ومصدر التجربة واضح.', evidencePrompt: 'اذكر أسماء المتغيرات ومكان تخزينها دون قيم.' },
    ],
    reviewNote: 'راجع المؤلف empty مقابل network error وحد NEXT_PUBLIC_. بيانات mock لا تعد تكاملاً حقيقياً.',
  },
  'full-stack-journey-testing': {
    slug: 'full-stack-journey-testing',
    objectives: ['اختبر رحلة مستخدم عبر واجهة وAPI وstorage ببيانات اختبار معزولة.', 'سجل البيئة والأمر والطبقات والنتائج كي يعيد المراجع الاختبار.'],
    sections: [
      { id: 'inputs', heading: 'اختر مستوى الاختبار', body: 'Unit يختبر وحدة، integration يختبر اتصال طبقتين، E2E يختبر رحلة متصفح. استخدم مخرجي الموضوع 45 api-client وintegration-config مع عقد API وطريقة إعداد test؛ سمّ لكل تجربة fixture أو خدمة فعلية. لا تسم mock اختبار قاعدة بيانات حقيقية.' },
      { id: 'example', heading: 'مثال محلول: إنشاء مورد', body: 'مستخدم test يفتح نموذجاً، يرسل قيمة صالحة، يرى السجل، ثم يرسل قيمة غير صالحة ويرى رسالة. seed/cleanup صريحان فلا يعتمد الترتيب على اختبار سابق. في مختبر unittest، فشل setUp بعد فتح A يسجّل ran=1/error=1 لكن body=0 ولا تُستدعى tearDown؛ addCleanup بعد الإنشاء ينظف A رغم بقاء الخطأ. بعد نجاح التجهيز وفشل الجسم، teardown ثم cleanup-B وcleanup-A بترتيب عكسي؛ يبقى المورد غير التابع KEEP. لا تنظيف لشيء لم ينشأ ولا ادعاء نجاح عقد عند تنظيف المورد. عندما تتكرر تسمية الأزرار بين الصفوف، اربط الإجراء بمعرّف السجل المقصود، ثم افحص قيم السجل المستهدف وغير المستهدف بترتيبين. رسالة نجاح عامة وحدها لا تثبت هوية التعديل.' },
      { id: 'test-evidence-choice', heading: 'اختَر تجربة بحسب الدليل الناقص', body: 'إذا الشك بمصدر الرد أو هوية السجل، قارن Mock والطلب الحقيقي أو معرّفات الصفوف أو أثر الرفض. إذا المشكلة بتأكيد ضعيف أو تغطية ناقصة، اختَر الحلقة الفارغة أو انتظار التأكيد غير المتزامن أو قوة التأكيد أو تغطية الأزواج. وإذا مشكوك بسلامة التشغيل، اختبر عزل البيانات أو الفشل المتوقع والتخطي أو رمز خروج سلسلة الأوامر. راجع بيئة كل مثال واكتب المتوقع والمرصود بدون ادعاء نتيجة مشروعك؛ فتح الشرح لا يشغّل شيئًا.' },
      { id: 'mock-evidence', heading: 'مصدر الرد وأثر الطلب', body: 'مختبر دليل Mock والطلب الفعلي يشغّل ثلاث رحلات Chromium: نفس Saved N-1 و201؛ الأولى اعتراض POST بلا وصول للخادم، الثانية POST فعلي لكنه لا يسجل شيئًا، والثالثة POST وقراءة GET مستقلة تؤكد المعرف والقيمة في ذاكرة الخادم. قارن سجل الطلب والقراءة ولا تسم Mock أو 201 دليل تخزين دائم؛ لم نفحص مشروعًا أو قاعدة بيانات حقيقية.' },
      { id: 'lost-response-evidence', heading: 'اختبر فقد الرد مع تحديد نطاق الدليل', body: 'محاكاة الانقطاع قبل الخادم تثبت سلوك الواجهة فقط. تجربة يكتب فيها خادم الاختبار الحقيقي ثم يسقط الوسيط رده تستطيع إثبات أن الرحلة عرضت السجل الحقيقي دون طلب كتابة ثانٍ. النتيجة تخص التأكيدات التي شغّلتها فقط.' },
      { id: 'empty-loop-assertions', heading: 'الحلقة الناجحة قد لا تفحص أي صف', body: 'في Chromium محلي ثابت، الحلقة على قائمة فارغة تمر مع صفر تأكيد رغم أن المطلوب سجلان؛ فحص العدد يفشل. استبدال R-B بـR-X يبقي العدد والحالة ويمر الفحص الضعيف، لكن مقارنة القيم تفشل. الفراغ المتوقع مع رسالة No records ينجح، وغياب الرسالة يفشل فحص العقد رغم صفر الصفوف الصحيح. صف R-B المخفي أو نص No records المخفي يمران بمطابقة DOM الخام والعدد لكن يفشلان فحص الظهور. في حالة الصفوف المفقودة، الظهور وحده يمر دون صفوف؛ يلزم تطابق القيم والظهور معًا. فحص isVisible ليس دليل إتاحة شاملًا أو رؤية داخل مجال العرض. افصل اكتمال التحميل عن الفراغ، واكتب العدد والمعرّفات والحالات والرسالة المتوقعة من العقد. لا يثبت المختبر تحميلًا حيًا أو API أو قاعدة بيانات.' },
      { id: 'async-boundary', heading: 'هل انتظر الاختبار التأكيد غير المتزامن؟', body: 'مختبر حدود الاختبار غير المتزامن يشغّل node:test في أربع عمليات محلية. الاختبار المنفصل يرجع نجاحًا مع صفر تأكيد عند نهايته؛ عند حسم الوعد لاحقًا نرصد الفشل أو النجاح خارج حد الاختبار. الانتظار داخل الاختبار ينقل فشل draft إلى runner ونجاح approved مع تأكيد واحد. لا تعمّم أن نسيان await ينجح دائمًا؛ بعض الأدوات تكتشف رفض الوعد. اربط الفشل بالاختبار نفسه، لا تخفِه في catch. لا متصفح أو API أو قاعدة أو CI حقيقي.' },
      { id: 'pairwise-coverage', heading: 'تغطية الأزواج ليست تغطية كل التركيبات', body: 'في منطق تدريبي للغة والعرض والاتصال، ثلاث قيم ثنائية تعطي ثماني تركيبات. أربع تركيبات تغطي كل 4 أزواج لكل زوج من المحاور، لكنها لا تتضمن 111؛ العيب المصطنع يظهر فقط عند العربية والعرض المضغوط وبدون اتصال. نجح الفحص المحدد 4/4 حتى على المعطوب، وفشل عند 111 فقط في المجموعة الكاملة. وفي مثال طلب اصطناعي مستقل، شرط التوصيل بعنوان يستبعد تركيبتي نجاح: 11/11 زوجًا ممكنًا بدل 12 خامًا، و5/6 من تركيبات النجاح منفَّذة، و011 لم تُشغّل؛ فحصنا رفض 100 و101 بشكل مستقل (2/2). وثّق المحاور والقيود والتركيبات التي لم تُنفّذ والحالات المركبة المهمة وفق الخطر. لم نفحص المتصفح أو الشبكة أو التخزين.' },
      { id: 'expected-failure-status', heading: 'المجموعة الناجحة ليست كل الحالات ناجحة', body: 'في خمس مجموعات unittest اصطناعية يوجد اختبار قراءة عادي واختبار عنوان ودور ثانٍ متخطّى. علامة expectedFailure تسمح بنتيجة مجموعة ناجحة مع فشل العنوان؛ الخطأ RuntimeError قد يأخذ الفئة نفسها رغم اختلاف السبب. بعد إصلاح العنوان مع بقاء العلامة يظهر Unexpected Success؛ بعد المراجعة والتشغيل العادي ينجح اختباران ويبقى الدور الثاني Not Run. سجّل الفئة والسبب والدليل منفصلة، لا تعتبر الفشل المتوقع نجاحًا أو التخطي تنفيذًا. في مجموعتين مستقلتين، طريقة اختبار واحدة وثلاث حالات subTest: all-good ثلاث حالات ناجحة وطريقة ناجحة واحدة؛ two-bad يفشل A وC وينجح B، وtestsRun=1 مقابل failures=2؛ الطرح يعطي -1 وليس عدد نجاحات. سجّل الحالات بمعرّفاتها ونتيجة الطريقة منفصلة، ولا تعمّم على التخطي والأخطاء الأخرى. لم نفحص تطبيقًا أو قاعدة أو CI.' },
      { id: 'pipeline-exit-status', heading: 'رمز خروج الاختبار مقابل أمر حفظ السجل', body: 'في مختبر Bash أمر اختبار وهمي يفشل برمز 7 لكن tee ينجح برمز 0؛ بدون pipefail يكون رمز السلسلة 0 ومعه يكون 7، والملفان متطابقان. سجّل رمز كل أمر قبل أن يغيره أمر لاحق، وتأكد من أن CI الفعلي يسجل فشل الاختبار ولا يمرر بوابة الإصدار. المختبر لا يشغل CI أو مشروعًا فعليًا، ونجاح مقارنة الرموز لا يعني نجاح الاختبار الوهمي.' },
      { id: 'exercise', heading: 'برومبت وخطة إثبات', body: 'تجارب عزل الاختبارات وقوة التأكيد وتغطية الأزواج والفشل المتوقع تتوقف قبل التنفيذ إذا كانت تأكيدات Python معطلة. شغّل مجموعات unittest في سطر مستقل قبل فحص تقريرها. برومبت: «اكتب الرحلة من شروط البداية للنتيجة. حدد مستوى الاختبار ومصدر البيانات والتنظيف. شغّل success/failure/reload وسجل الأمر والنتيجة بلا بيانات شخصية». سلّم gaps إلى الأداء وQA.\n\nمختبر Python المحلي يرفض تشغيل العينة إذا كانت فحوص assert معطلة بخيار -O أو PYTHONOPTIMIZE. رسالة Checks not run تعني أن فحص التدريب لم يُنفّذ؛ لا تسجّل نجاحًا ولا تعتبر نتيجة التدريب اختبارًا لمنتجك. فحص الصفوف بعد الرفض يحتاج تأكيدات فعالة؛ تعطيلها قد يطبع Passed لصف تغير بالفعل.' },
    ],
    practicalSteps: [
      { id: 'scenario', instruction: 'اكتب خطوات الرحلة والبيانات الأولية والنتائج والتنظيف.', expectedOutput: 'docs/JOURNEY_TESTS.md قابل للإعادة في بيئة محددة.' },
      { id: 'success-failure', instruction: 'نفذ success وvalidation/network failure ببيانات test ثابتة.', expectedOutput: 'تغطية UI/HTTP بأسماء source واضحة؛ الفشل لا يمر كنجاح.' },
      { id: 'run-record', instruction: 'سجل الأمر والمتصفح والبيئة والوقت والنتائج الفعلية.', expectedOutput: 'Passed/Failed/Not Run لكل حالة مع طريقة إعادة إنتاج.' },
    ],
    workedExample: { id: 'journey-example', title: 'إنشاء وقراءة', context: 'مثال توضيحي لرحلة متصفح بمستخدم تجريبي في test أو staging؛ لم تُشغّل هذه العينة.', result: 'Given an empty catalog → submit a valid item → receive the success status defined by the project contract (for example, 201 only when the contract specifies it) → show the item; submit an invalid name → show the contract-defined validation message; cleanup removes only the fixture created by the test.', caseStudy: 'learner-project' },
    questions: [
      { objective: 1, prompt: 'الرحلة تستخدم mock لـ API. ما الذي تثبته؟', options: ['تكامل DB حقيقي.', 'سلوك الواجهة مع response mock المحدد.', 'أداء الإنتاج.'], correct: 1, explanation: 'المحاكاة تغطي حدها فقط؛ يجب تسمية ما لم يدخل.' },
      { objective: 2, prompt: 'كيف تجعل الرحلة قابلة للإعادة؟', options: ['تعتمد على بيانات اختبار سابق.', 'تهيئ fixtures وتعزلها وتنظف ما أنشأته.', 'تستخدم بيانات أشخاص حقيقية.'], correct: 1, explanation: 'التهيئة والتنظيف يمنعان الاعتماد على ترتيب التشغيل ويحميان البيانات.' },
    ],
    outputs: [{ id: 'journey-spec', description: 'سيناريوهات success/failure وشروط وfixtures وتنظيف.' }, { id: 'journey-log', description: 'سجل تشغيل فعلي بالأمر والبيئة أو Not Run.' }],
    criteria: [
      { id: 'reproducible', outputId: 'journey-spec', name: 'إعادة الرحلة', description: 'التهيئة والتنظيف مستقلان عن ترتيب التشغيل.', evidencePrompt: 'أرفق شروط البداية ومصدر API وخطوة التنظيف.' },
      { id: 'test-boundary', outputId: 'journey-log', name: 'حدود التغطية', description: 'السجل يحدد الطبقات التي فحصها الاختبار.', evidencePrompt: 'أرفق الأمر والنتيجة والطبقة التي لم تغط.' },
    ],
    reviewNote: 'راجع المؤلف مستويات الاختبار ومصدر بيانات المثال. يفرق المخرج mock عن قاعدة فعلية ويسجل نتيجته كما حدثت.',
  },
};

export const LEARNING_CONTENT_GROUP_B_15: Record<string, TopicLearningContent> =
  buildGroupB(TOPIC_DRAFTS_GROUP_B_15, QUESTION_IDS_GROUP_B_15, VIDEO_CANDIDATES_GROUP_B_15);

LEARNING_CONTENT_GROUP_B_15['frontend-backend-integration'].contentVersion = 28;
LEARNING_CONTENT_GROUP_B_15['full-stack-journey-testing'].contentVersion = 22;
