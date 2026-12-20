import { GLOSSARY_TOOLTIP_TERMS } from './glossaryTerms';
import { RECORD_VERSION_GLOSSARY_ID, SAVE_RESPONSE_AFTER_EDIT_ID, SAVE_VALUE_WITHOUT_REQUEST_ID, CODE_ROLLBACK_GLOSSARY_ID, RELEASE_CODE_ROLLBACK_ID, QA_STUB_EXAMPLE_ID, QA_STUB_GLOSSARY_ID, QA_ASSERTION_EXAMPLE_ID, QA_ASSERTION_GLOSSARY_ID, RELEASE_COMPATIBILITY_STATUS_ID, RELEASE_FLAG_EXAMPLE_ID, RELEASE_FLAG_GLOSSARY_ID } from '@/src/lib/productionAnchors';

interface GlossaryTerm {
  term: string;
  meaning: string;
  slug: string;
  example?: { anchor: string; label: string };
}

// Source: Weapon_of_the_Era_Website_Content_AR.md, section 14.
const sourceTerms: GlossaryTerm[] = [
  {
    term: "PRD",
    meaning: "لماذا وما المنتج الذي نبنيه ولمن.",
    slug: "prd-specification",
    example: { anchor: "prd-source-vs-evidence-title", label: "شوف الفرق بين قرار المنتج ودليل اختباره" }
  },
  {
    term: "SRS",
    meaning: "مواصفات سلوك النظام وكيف نختبرها.",
    slug: "srs"
  },
  {
    term: "MVP",
    meaning: "أصغر نطاق عملي لتحقيق هدف أساسي.",
    slug: "project-idea-mvp"
  },
  {
    term: "Business Rule",
    meaning: "قيد أو سياسة تحدد السلوك المقبول.",
    slug: "conceptual-domain-model"
  },
  {
    term: "User Story",
    meaning: "حاجة مستخدم بلغة بسيطة.",
    slug: "prd-specification"
  },
  {
    term: "Acceptance Criteria",
    meaning: "شروط قابلة للاختبار لإكمال ميزة.",
    slug: "srs",
    example: { anchor: "srs-trace-evidence-title", label: "شوف كيف تربط المعيار بالاختبار" }
  },
  {
    term: "Git",
    meaning: "تتبع نسخ الملفات والتغييرات.",
    slug: "git-project-docs",
    example: { anchor: "git-ignore-tracked-title", label: "جرّب فحص أسماء الملفات المتتبّعة" }
  },
  {
    term: "GitHub",
    meaning: "استضافة المستودع والتعاون.",
    slug: "github-docs-collaboration",
    example: { anchor: "github-remote-branch-evidence", label: "شوف كيف تتحقّق من الفرع البعيد" }
  },
  {
    term: "Commit",
    meaning: "تسجيل تغيير ضمن تاريخ المشروع.",
    slug: "git-project-docs"
  },
  {
    term: "Branch",
    meaning: "خط تطوير منفصل.",
    slug: "git-project-docs"
  },
  {
    term: "Pull Request",
    meaning: "طلب دمج تغييرات مع مراجعة.",
    slug: "github-docs-collaboration",
    example: { anchor: "github-after-merge-snapshot", label: "راجع مثال تعديل الفرع بعد دمج الطلب" }
  },
  {
    term: "User Flow",
    meaning: "رحلة المستخدم خطوة بخطوة.",
    slug: "user-flow-modeling"
  },
  {
    term: "Domain Model",
    meaning: "مفاهيم العمل والعلاقات بينها.",
    slug: "conceptual-domain-model"
  },
  {
    term: "Use Case",
    meaning: "الوظائف التي يقدمها النظام لأدواره.",
    slug: "use-case-diagram"
  },
  {
    term: "Activity Diagram",
    meaning: "تسلسل أنشطة عملية تجارية وقراراتها.",
    slug: "activity-diagram"
  },
  {
    term: "Sequence Diagram",
    meaning: "ترتيب الرسائل بين المشاركين.",
    slug: "sequence-diagram-modeling"
  },
  {
    term: "State Diagram",
    meaning: "حالات الكائن وكيف ينتقل بينها.",
    slug: "state-diagram"
  },
  {
    term: "Class Diagram",
    meaning: "بنية التصميم الكائني والعلاقات.",
    slug: "class-diagram-design"
  },
  {
    term: "ERD",
    meaning: "الجداول والعلاقات في قاعدة البيانات.",
    slug: "relational-erd-design"
  },
  {
    term: "DBML",
    meaning: "لغة نصية لوصف قاعدة البيانات.",
    slug: "dbml-dbdiagram-io"
  },
  {
    term: "PK / FK",
    meaning: "مفاتيح أساسية وأجنبية.",
    slug: "relational-erd-design"
  },
  {
    term: "Cardinality",
    meaning: "نوع العلاقة 1:1 / 1:N / N:M.",
    slug: "relational-erd-design"
  },
  {
    term: "UI",
    meaning: "المظهر والمكونات البصرية.",
    slug: "ui-ux-roles-navigation"
  },
  {
    term: "UX",
    meaning: "سهولة إنجاز المستخدم أهدافه.",
    slug: "ux-blueprint"
  },
  {
    term: "Screen Inventory",
    meaning: "قائمة منظمة بالشاشات المطلوبة.",
    slug: "screen-inventory"
  },
  {
    term: "Wireframe",
    meaning: "تخطيط مبدئي للعناصر.",
    slug: "screen-inventory"
  },
  {
    term: "Prototype",
    meaning: "نموذج تفاعلي قبل البرمجة.",
    slug: "interactive-prototype"
  },
  {
    term: "Design System",
    meaning: "قواعد وأصول التصميم المتكررة.",
    slug: "design-system-rules"
  },
  {
    term: "DESIGN.md",
    meaning: "مرجع قابل للقراءة آليًا وبشريًا للتصميم.",
    slug: "design-md-spec"
  },
  {
    term: "AI Agent",
    meaning: "مساعد يمكنه تنفيذ مهام باستخدام سياق وأدوات.",
    slug: "ai-coding-agent",
    example: { anchor: "agent-scope-exercise", label: "شوف متى يحتاج الوكيل إذن قبل الإجراء" }
  },
  {
    term: "Skill",
    meaning: "تعليمات تخصصية مضافة للـAgent.",
    slug: "agent-skills",
    example: { anchor: "skill-prompt-rule-title", label: "قارن بين البرومبت وقاعدة المشروع والمهارة" }
  },
  {
    term: "MCP",
    meaning: "آلية وصل الـAgent بخدمة أو بيانات خارجية.",
    slug: "mcp-protocol",
    example: { anchor: "mcp-folder-scope-title", label: "شوف ليش اختيار المجلد ما بمنع الكتابة" }
  },
  {
    term: "Spec Kit",
    meaning: "تنظيم التطوير بالاعتماد على المواصفات.",
    slug: "spec-kit-workflow",
    example: { anchor: "spec-kit-analysis-example-title", label: "تتبّع زر إعادة المحاولة من المواصفة للمهام" }
  },
  {
    term: "Mock Data",
    meaning: "بيانات تمثيلية للاختبار قبل الـBackend.",
    slug: "frontend-incremental-implementation"
  },
  {
    term: "QA",
    meaning: "تحقق من جودة التنفيذ وصحته.",
    slug: "integrated-project-qa"
  }
];
export const COURSE_GLOSSARY = sourceTerms.map(item => ({
  ...item,
  anchor: GLOSSARY_TOOLTIP_TERMS[item.term]?.href.slice('/glossary#'.length)
    ?? `term-${item.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
}));

const api = GLOSSARY_TOOLTIP_TERMS.API;
export const SUPPLEMENTAL_API_GLOSSARY = {
  term: api.term,
  label: api.label,
  meaning: api.description,
  slug: 'backend-architecture-api-contracts',
  anchor: api.href.slice('/glossary#'.length),
};

/** Lesson examples added separately from the 35 terms in the source. */
export const SUPPLEMENTAL_LESSON_TERMS = [
  {
    term: 'API Contract',
    label: 'عقد واجهة البرمجة (API Contract)',
    meaning: 'اتفاق مكتوب بين الواجهة والخادم على شو يرسل العميل، وشو يستقبل في النجاح والخطأ: أسماء الحقول، أنواعها، ومتى تكون مطلوبة. العنوان يحدد وين تبعت الطلب؛ العقد بيحدد شكل التبادل. إذا تغيّر اسم حقل والواجهة القديمة لسه بتقرأ اسمه الأول، ردّ 200 لحاله ما بيثبت التوافق.',
    aliases: ['عقد API', 'عقد الواجهة', 'توافق العميل القديم', 'API response contract', 'API compatibility'],
    anchor: 'term-api-contract',
    slug: 'backend-architecture-api-contracts',
    href: '/learn/backend-architecture-api-contracts#api-old-client-example',
    cta: 'شوف كيف تغيير اسم حقل بيأثر على الواجهة القديمة',
  },
  {
    term: 'Code Rollback',
    label: 'الرجوع عن إصدار الكود (Code Rollback)',
    meaning: 'تشغيل نسخة سابقة من كود التطبيق بدل النسخة الحالية. رجوع الكود لحاله ما بيرجع أعمدة قاعدة البيانات أو البيانات التي تغيّرت، وما بيسحب إشعارًا وصل. قبل الاعتماد على الرجوع، افحص إن النسخة السابقة بتشتغل مع الحالة الحالية للبيانات في بيئة تجربة.',
    aliases: ['rollback', 'رول باك', 'التراجع عن الإصدار', 'رجوع الكود', 'استعادة الإصدار'],
    anchor: CODE_ROLLBACK_GLOSSARY_ID,
    href: `/learn/production/18#${RELEASE_CODE_ROLLBACK_ID}`,
    cta: 'شوف مثال رجوع الكود ومخطط القاعدة',
  },
  {
    term: 'Synthetic Test Data',
    label: 'بيانات اختبار اصطناعية (Synthetic Test Data)',
    meaning: 'قيم وسجلات بتنشئها خصيصًا للفحص بدل نسخ بيانات المستخدمين. اختَر بيانات تمثّل الحالات المهمة، مثل واجب عنوانه موجود من قبل. تقدر تحفظ البيانات الاصطناعية في قاعدة اختبار فعلية؛ اصطناعية المدخل لا تعني أن ردّ الخدمة تمثيلي.',
    aliases: ['بيانات اختبار اصطناعية', 'بيانات تجريبية اصطناعية', 'synthetic data', 'test fixture'],
    anchor: 'term-synthetic-test-data',
    href: '/learn/production/15#qa-proof-existing-record',
    cta: 'شوف مثال بيانات البداية من اختبار الحفظ',
  },
  {
    term: 'Request ID',
    label: 'معرّف الطلب (Request ID)',
    meaning: 'يعرّف الطلب الذي وصل للخدمة، أما معرّف السجل فيعرّف الواجب المخزّن. أكثر من طلب قد يتعامل مع نفس الواجب. معرّف الطلب يساعدك تربط نتيجة المتابعة بالطلب المقصود إذا كانت الخدمة توثّق هذه العلاقة. وجوده لحاله ما يثبت الحفظ ولا يمنع التكرار.',
    aliases: ['معرف الطلب', 'request identifier'],
    anchor: 'term-request-id',
    href: '/learn/production/14#save-preview-title',
    cta: 'راجع مثال مطابقة الطلب قبل تأكيد الحفظ',
  },
  {
    term: 'Record ID',
    label: 'معرّف السجل (Record ID)',
    meaning: 'القيمة اللي بتحدد أي سجل تقرأ أو تعدّل. واجبان ممكن يكون لهم نفس العنوان، وكل واحد له معرّفه. أكثر من محاولة ممكن تعدّل نفس السجل، فمطابقة معرّف السجل بتأكد إنك بتقارن الواجب المقصود، مش إنك عرفت أي طلب غيّره أو إن كل حقل انحفظ صح.',
    aliases: ['معرف السجل', 'معرف الواجب', 'رقم السجل', 'record identifier'],
    anchor: 'term-record-id',
    href: `/learn/production/14#${SAVE_VALUE_WITHOUT_REQUEST_ID}`,
    cta: 'شوف كيف تقرأ نفس الواجب من غير ما تفترض أي طلب غيّره',
  },
  {
    term: 'Record Version',
    label: 'إصدار السجل (Record Version)',
    meaning: 'يميّز حالة معيّنة من نفس السجل بعد الحفظ. معرّف السجل بيحدد أي واجب، ومعرّف الطلب بيحدد أي محاولة، أما الإصدار فيحدد أي حالة من الواجب. قارن ترتيب الإصدارات فقط إذا العقد يعرّف ترتيبها، وليس حسب وقت وصول الرد أو شكل المعرّف.',
    aliases: ['نسخة السجل', 'رقم نسخة السجل', 'مراجعة السجل', 'record revision', 'row version'],
    anchor: RECORD_VERSION_GLOSSARY_ID,
    href: `/learn/production/14#${SAVE_RESPONSE_AFTER_EDIT_ID}`,
    cta: 'راجع مثال ترتيب تأكيدات الحفظ',
  },
  {
    term: 'HTTP 202',
    label: 'مقبول للمعالجة (HTTP 202)',
    meaning: 'الخادم وافق يستلم الطلب للمعالجة، لكن الشغل ما خلص وقد لا ينجح لاحقًا. اعرض «قيد المعالجة» وتابع النتيجة بطريقة يحددها عقد الواجهة؛ لا تعرض «اكتمل» أو رابط تحميل قبل وجود نتيجة.',
    aliases: ['٢٠٢', '۲۰۲', '202 Accepted', 'مقبول للمعالجة', 'قيد المعالجة'],
    anchor: 'term-http-202',
    href: '/learn/sequence-diagram-modeling#sequence-accepted-vs-finished',
    cta: 'شوف الفرق بين قبول الطلب واكتماله',
  },
  {
    term: 'HTTP 204',
    label: 'نجاح بلا محتوى (HTTP 204)',
    meaning: 'العملية نجحت لكن الرد لا يحتوي جسمًا تقرأه. هذا ليس ردّ قائمة فارغة ولا خطأ في الطلب.',
    aliases: ['٢٠٤', '۲۰۴', 'No Content', 'بدون جسم', 'نجاح بدون محتوى'],
    anchor: 'term-http-204',
    href: '/learn/backend-architecture-api-contracts#api-no-content-example',
    cta: 'شوف مثال الرد بدون JSON',
  },
  {
    term: 'Cursor Pagination',
    label: 'ترقيم الصفحات بالمؤشر (Cursor Pagination)',
    meaning: 'تكمل بعد آخر عنصر وصلت إليه في ترتيب محدد بدل تخطّي عدد ثابت من الصفوف. المؤشر لا يجمّد البيانات.',
    aliases: ['مؤشر الصفحات', 'مؤشر الترقيم', 'keyset', 'cursor'],
    anchor: 'term-cursor-pagination',
    href: '/learn/backend-architecture-api-contracts#api-pagination-insert-example',
    cta: 'شوف مثال الصفحات المتغيرة',
  },
  {
    term: 'Backward Compatibility',
    label: 'التوافق مع الإصدارات الأقدم (Backward Compatibility)',
    meaning: 'النسخة القديمة التي ما زلت تدعمها تظل تنجز نفس المهمة مع الخادم الجديد. افحص النتيجة في الواجهة نفسها: ردّ 200 ما بيثبت أنها قدرت تقرأ الحقول التي تعتمد عليها.',
    aliases: ['توافق الإصدارات', 'توافق النسخ', 'توافق خلفي', 'التوافق مع النسخ السابقة', 'backwards compatibility', 'breaking change'],
    anchor: 'term-backward-compatibility',
    slug: 'backend-architecture-api-contracts',
    href: '/learn/backend-architecture-api-contracts#api-old-client-example',
    cta: 'شوف شو صار للتبويب القديم لما تغيّر اسم الحقل',
  },
  {
    term: 'Not Run',
    label: 'لم يُفحَص (Not Run)',
    meaning: 'الفحص ما اتنفّذ، مثلًا لأن بيئة الاختبار لم تتوفر. سجّل السبب؛ هذا لا يعني أنه نجح ولا أنه فشل. اكتب Failed فقط إذا شغّلت الفحص وشفت نتيجة تخالف المتوقع، وPassed للذي شغّلته وطابق المتوقع.',
    aliases: ['لم يُفحص', 'لم يفحص', 'ما اتنفذ', 'لم يجر الاختبار', 'Not Tested'],
    anchor: 'term-not-run',
    href: '/templates#starter-handoff',
    cta: 'شوف وين تسجّل «لم يُفحص» في مسودة التسليم',
  },
  {
    term: 'Feature Flag',
    label: 'مفتاح تفعيل الميزة (Feature Flag)',
    meaning: 'إعداد يحدّد إذا الميزة مفعّلة من غير تبديل نسخة الكود نفسها. ممكن يكون الكود موجود والميزة مطفّية؛ نجاح المسار القديم ما بفحصها وهي مفعّلة. إطفاء الميزة مش استرجاع للبيانات اللي كتبتها وهي شغّالة.',
    aliases: ['feature toggle', 'فلاغ الميزة', 'زر تفعيل الميزة', 'إعداد التفعيل', 'مفتاح التفعيل'],
    anchor: RELEASE_FLAG_GLOSSARY_ID,
    href: `/learn/production/18#${RELEASE_FLAG_EXAMPLE_ID}`,
    cta: 'شوف مثال ميزة مطفّية يوم الاختبار',
  },
  {
    term: 'Not Applicable',
    label: 'لا ينطبق (Not Applicable)',
    meaning: 'البند مش جزء من هذا الإصدار، مثل فحص ترحيل لنسخة ما بتغيّر قاعدة البيانات. سجّل السبب. إذا البند مطلوب لكن ما شغّلته، اكتب «لم يُفحص»؛ لا تستبعده كأنه غير مطلوب.',
    aliases: ['غير منطبق', 'مش مطلوب في هذا الإصدار', 'Not applicable', 'لا ينطبق'],
    anchor: 'term-not-applicable',
    href: `/learn/production/18#${RELEASE_COMPATIBILITY_STATUS_ID}`,
    cta: 'شوف متى تكتب «لا ينطبق» في فحص الترحيل',
  },
  {
    term: 'Test Stub',
    label: 'ردّ تمثيلي في الاختبار (Test Stub)',
    meaning: 'بديل للاعتماد الحقيقي يعطي ردًا محددًا أثناء الاختبار. ردّ حفظ تمثيلي يخلّيك تفحص إذا الواجهة عرضت الواجب، لكنه لا يفحص الخادم أو قاعدة البيانات. استخدام بيانات اصطناعية وحده مش ردّ تمثيلي؛ ممكن تحفظها فعلًا بخدمة حقيقية في بيئة الاختبار.',
    aliases: ['Stub', 'رد تمثيلي', 'رد بديل', 'استجابة وهمية', 'mocked response'],
    anchor: QA_STUB_GLOSSARY_ID,
    href: `/learn/production/15#${QA_STUB_EXAMPLE_ID}`,
    cta: 'شوف مثال ظهور الواجب مع ردّ تمثيلي',
  },
  {
    term: 'Test Assertion',
    label: 'شرط التحقّق في الاختبار (Test Assertion)',
    meaning: 'خطوة تقارن اللي صار فعلًا بالنتيجة المتوقّعة، مثل التحقّق من ظهور الواجب الجديد بعد الحفظ. فتح الشاشة أو الضغط على الزر إجراء، مش تحقّق من النتيجة. إذا كود الاختبار مرّ بدون ما يوصل للمقارنة، لون التقرير الأخضر ما بيثبت تحقق الشرط.',
    aliases: ['assertion', 'test assertion', 'توكيد الاختبار', 'تحقق داخل الاختبار', 'مقارنة الناتج المتوقع'],
    anchor: QA_ASSERTION_GLOSSARY_ID,
    slug: 'integrated-project-qa',
    href: `/learn/production/15#${QA_ASSERTION_EXAMPLE_ID}`,
    cta: 'شوف كيف صار التقرير أخضر بدون ما يفحص الحفظ',
  },
  {
    term: 'Skipped',
    label: 'اختبار متخطّى (Skipped)',
    meaning: 'الاختبار متخطّى في هذا التشغيل، فما عندك دليل أنه نجح أو فشل. الحالة المستبعَدة بفلتر ممكن ما تظهر في القائمة أصلًا. في تقرير التسليم سجّل الحالتين Not Run مع السبب، وخلي إعادة الفحص خطوة واضحة.',
    aliases: ['اختبار متخطى', 'تخطي الاختبار', 'اختبار مستبعد', 'skipped test', 'فلتر الاختبارات'],
    anchor: 'term-skipped',
    slug: 'integrated-project-qa',
    href: '/learn/integrated-project-qa#qa-filtered-test-evidence',
    cta: 'شوف الحالة اللي ما انشغّلت رغم نجاح التشغيل',
  },
  {
    term: 'Hydration',
    label: 'تفعيل تفاعل الصفحة (Hydration)',
    meaning: 'صفحة React ممكن تظهر للقارئ أولًا من HTML الجاهز. بعد تحميل JavaScript، يربط React أحداث النقر والتغيير بالعناصر. ظهور الفلتر لا يعني أنه صار يستجيب.',
    aliases: ['تفعيل HTML', 'ربط الأحداث', 'هيدريشن', 'الهايدريشن'],
    anchor: 'term-react-hydration',
    slug: 'react-components-state',
    href: '/learn/react-components-state#react-first-html-example',
    cta: 'شوف مثال الفلتر قبل ما يتفعّل',
  },
  {
    term: 'Race Condition',
    label: 'تسابق ردود البحث (Race Condition)',
    meaning: 'النتيجة بتتغيّر حسب أي طلب ينتهي أول. لو رجع بحث قديم متأخر، ممكن يغطي نتيجة البحث الجديد أو يظهر خطأ غلط. اربط كل نتيجة برقم الطلب النشط؛ التأخير قبل الإرسال وحده ما بضمن الترتيب.',
    aliases: ['سباق الردود', 'حالة سباق', 'رد قديم', 'ترتيب الردود', 'stale response', 'out-of-order'],
    anchor: 'term-race-condition',
    slug: 'react-components-state',
    href: '/learn/react-components-state#react-search-practice',
    cta: 'جرّب توصل الردود بنفسك',
  },
  {
    term: 'Design Token',
    label: 'قيمة التصميم المسمّاة (Design Token)',
    meaning: 'اسم ثابت لقيمة معتمدة مثل لون أو مسافة. اسم الفئة في الثيم الافتراضي ممكن يشبهه بدون ما يعطي نفس القيمة. اربط الاسم بقيمة من مصدر التصميم وافحص التطبيق الفعلي؛ لون من لقطة وحده لا يثبت قيمة التوكن.',
    aliases: ['توكن التصميم', 'التوكنز', 'رموز التصميم', 'رمز التصميم', 'design tokens', 'theme token'],
    anchor: 'term-design-token',
    slug: 'tailwind-css-responsive',
    href: '/learn/tailwind-css-responsive#tailwind-token-value-title',
    cta: 'شوف الفرق بين لون الثيم وقيمة التصميم',
  },
  {
    term: 'Staging',
    label: 'بيئة التجربة قبل الإنتاج (Staging)',
    meaning: 'بيئة منفصلة للفحص قبل النشر. لا تنقل نتيجتها إلى الإنتاج: تأكد أولًا من عنوان API والبيئة والبيانات التي اشتغل معها الفحص. رد 200 من عنوان مختلف لا يكفي.',
    aliases: ['بيئة التجربة', 'بيئة تجريبية', 'بيئة ما قبل الإنتاج', 'ستيجنغ', 'ستيجنج'],
    anchor: 'term-staging',
    slug: 'backend-database-deployment',
    href: '/learn/backend-database-deployment#expected-api-environment-title',
    cta: 'شوف مثال طلب نجح على عنوان مختلف',
  },
  {
    term: 'State Guard',
    label: 'الشرط الحارس (State Guard)',
    meaning: 'شرط لازم يتحقق حتى يسمح المخطط بالانتقال لحالة ثانية. الحدث يقول متى نفحص الانتقال؛ الشرط يقول إذا مسموح يتم. حضور الطالب وحده لا يعني أن تسليم المعدة حصل.',
    aliases: ['شرط حارس', 'شرط الانتقال', 'Transition Guard', 'حارس الحالة'],
    anchor: 'term-state-guard',
    href: '/learn/state-diagram#state-guard-handover-example',
    cta: 'شوف متى يسمح الشرط بتغيير الحالة',
  },
  {
    term: 'SQL NULL',
    label: 'القيمة المجهولة (SQL NULL)',
    meaning: 'في مثال المخزون، العدّ مجهول؛ الرقم صفر يعني أن العدّ تم ولا قطع متاحة. استخدم NOT NULL فقط إذا كانت الكمية معلومة وإلزامية.',
    aliases: ['كمية مجهولة', 'قيمة غير معروفة', 'قيمة مجهولة', 'null'],
    anchor: 'term-sql-null',
    href: '/learn/relational-erd-design#erd-count-null',
    cta: 'شوف مثال الكمية المجهولة',
  },
  {
    term: 'JWT',
    label: 'رمز ويب JSON (JWT)',
    meaning: 'صيغة لتمثيل بيانات مثل معرّف الحساب وانتهاء الصلاحية. إذا كان الرمز موقّعًا فقط، فالحمولة قابلة للقراءة؛ التوقيع ليس تشفيرًا. وحتى رمز تحقّق منه الخادم لا يكفي وحده للسماح بفتح مورد خاص.',
    aliases: ['رمز موقع', 'توكن موقع', 'رمز الوصول', 'JWS', 'JSON Web Token'],
    anchor: 'term-jwt',
    slug: 'auth-permissions',
    href: '/learn/auth-permissions#signed-token-reading',
    cta: 'جرّب الفرق بين قراءة الرمز والتحقّق والصلاحية',
  },
  {
    term: 'TLS',
    label: 'تشفير الاتصال والتحقّق من الخادم (TLS)',
    meaning: 'يحمي البيانات وهي تنتقل بين الطرفين. في اتصال PostgreSQL البعيد، التشفير لوحده مش دليل إنك على الخادم المقصود؛ اختَر وضعًا يتحقّق من الشهادة واسم المضيف حسب مزوّد الاتصال.',
    aliases: ['تشفير الاتصال', 'تشفير النقل', 'تأمين الاتصال', 'شهادة الخادم', 'sslmode', 'verify-full'],
    anchor: 'term-tls',
    slug: 'postgresql-database-setup',
    href: '/learn/postgresql-database-setup#postgres-tls-mode',
    cta: 'شوف الفرق بين التشفير والتحقّق من اسم الخادم',
  },
  {
    term: 'Database Migration',
    label: 'ترحيل قاعدة البيانات (Database Migration)',
    meaning: 'تغيير موثّق يُطبّق بترتيب على بنية القاعدة أو بياناتها. رسم ERD أو توليد ملف ترحيل لا يغيّر القاعدة. افحص الملف وحدّد القاعدة الصحيحة قبل التطبيق.',
    aliases: ['ترحيل قاعدة البيانات', 'ترحيل المخطط', 'تهجير قاعدة البيانات', 'migrations'],
    anchor: 'term-db-migration',
    slug: 'postgresql-database-setup',
    href: '/learn/postgresql-database-setup#postgres-target-check',
    cta: 'شوف مثال فحص القاعدة قبل الترحيل',
  },
] as const;

export function getGlossaryForLesson(slug: string) {
  const explicitLessonTerms = SUPPLEMENTAL_LESSON_TERMS.filter(item => 'slug' in item && item.slug === slug);
  return [...COURSE_GLOSSARY.filter(item => item.slug === slug),
    ...(SUPPLEMENTAL_API_GLOSSARY.slug === slug ? [SUPPLEMENTAL_API_GLOSSARY] : []),
    ...explicitLessonTerms];
}
