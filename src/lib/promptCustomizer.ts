import { DJANGO_COMMON_STEPS, DJANGO_FEATURE_STEPS } from './backendDjangoPrompts';
import { BACKEND_API_CONTRACT_STEPS } from './backendApiContractPrompt';
import { BACKEND_SEED_PROMPT_TITLE, buildBackendSeedPrompt } from './backendSeedPrompt';
import { BACKEND_PLAN_PHASE_LINES, BACKEND_PLAN_PHASES } from './backendPlanPhases';

/**
 * Prompt Template Engine & Scaffolding Interpolator (Issue #107)
 * Provides structured contracts and dynamic text replacement for the 9 student backend prompts.
 */

export interface ProjectVariables {
  projectName: string;
  domainSummary: string;
  targetUsers: string;
  coreEntities: string;
  stateEntity: string;
  appName: string;
}

export type ProjectVariableKey = keyof ProjectVariables;

export interface PromptTemplate {
  id: string;
  number: number;
  slug: string;
  titleAr: string;
  stageAr: string;
  goalAr: string;
  rawTemplate: string;
  requiredVariables: ProjectVariableKey[];
  allowedScopeTemplate?: string;
  forbiddenScopeTemplate?: string;
}

export const BORROWHUB_PRESET: ProjectVariables = {
  projectName: 'BorrowHub',
  domainSummary: 'منصة لاستعارة وتأجير المعدات بين طلاب ومختبرات الجامعة وحل مشكلة ضياع العهد وتأخر الإرجاع.',
  targetUsers: 'مستعير (Borrower), مالك (Lender), مشرف (Admin)',
  coreEntities: 'مستخدمين، تصنيفات، معدات، طلبات استعارة',
  stateEntity: 'طلب الاستعارة (LoanRequest)',
  appName: 'loans',
};

export const CANDYLOZ_PRESET: ProjectVariables = {
  projectName: 'Candy Loz',
  domainSummary: 'متجر إلكتروني لبيع وتوصيل الحلويات مع سلة شراء ودفع إلكتروني وشحن وتتبع طلبات.',
  targetUsers: 'زبون (Customer), مدير المتجر (Manager), موظف الشحن (Staff)',
  coreEntities: 'أصناف، منتجات، مناطق توصيل، سلات، طلبات',
  stateEntity: 'الطلب (Order)',
  appName: 'orders',
};

export const VARIABLE_PLACEHOLDERS: Record<ProjectVariableKey, { tokens: string[]; labelAr: string; questionAr: string }> = {
  projectName: {
    tokens: ['[PROJECT_NAME]', '[اسم_مشروعك]'],
    labelAr: 'اسم المشروع',
    questionAr: 'ما هو اسم مشروعك البرمجي؟',
  },
  domainSummary: {
    tokens: ['[DOMAIN_SUMMARY]', '[فكرة_المشروع]'],
    labelAr: 'فكرة المشروع والمجال',
    questionAr: 'ما هي فكرة المشروع الأساسية والمشكلة التي يعالجها؟',
  },
  targetUsers: {
    tokens: ['[TARGET_USERS]', '[أدوار_المستخدمين]'],
    labelAr: 'أدوار المستخدمين',
    questionAr: 'من هم مستخدمو النظام وأدوارهم الأساسية في الواجهة الخلفية؟',
  },
  coreEntities: {
    tokens: ['[CORE_ENTITIES]', '[الكيانات_الأساسية]'],
    labelAr: 'الكيانات والجداول المركزية',
    questionAr: 'ما هي الجداول والكيانات الرئيسية في قاعدة البيانات؟',
  },
  stateEntity: {
    tokens: ['[STATE_ENTITY]', '[الكيان_صاحب_الحالات]'],
    labelAr: 'الكيان صاحب دورة الحياة',
    questionAr: 'ما هو الكيان المحوري الذي يمتلك آلة حالات ومعاملات متعددة؟',
  },
  appName: {
    tokens: ['[APP_NAME]', '[اسم_التطبيق]'],
    labelAr: 'اسم تطبيق Django',
    questionAr: 'ما هو اسم التطبيق الفرعي في Django المراد تنفيذه حالياً؟',
  },
};

export const STUDENT_BACKEND_PROMPTS: PromptTemplate[] = [
  {
    id: 'backend-01-phased-plan',
    number: 1,
    slug: 'prompt-01-phased-architecture-plan',
    titleAr: 'برومبت التخطيط الأولي وتقسيم المراحل',
    stageAr: 'استكشاف الباك إند والتخطيط المعماري',
    goalAr: `اقرأ مستندات المشروع والواجهة وحدد خطة من ${BACKEND_PLAN_PHASES.length} مراحل، ثم راجعها قبل كتابة الكود.`,
    requiredVariables: ['projectName', 'domainSummary', 'targetUsers'],
    rawTemplate: `أنت مهندس معماري أول للواجهة الخلفية (Senior Backend Architect).
أعمل على مشروع [PROJECT_NAME] في مجال [DOMAIN_SUMMARY] للمستخدمين [TARGET_USERS].
اقرأ وثائق مشروعي المتاحة في المستودع (خاصة PRD.md وعقود الواجهة الأمامية إن وُجدت).

المطلوب:
1. اكتب خطة الباك إند backend_plan.md في ${BACKEND_PLAN_PHASES.length} مراحل:
${BACKEND_PLAN_PHASE_LINES}
2. الالتزام الصارم بمعمارية Django الطبقية:
   Models → Policies → Permissions → Selectors → Services → Views → Serializers → URLs
3. لكل مرحلة سجّل مدخلاتها ومخرجها ودليل قبولها. اذكر مكونات الخادم ذات الصلة فقط، وما تعتمد عليه المرحلة وما بقي سؤالًا مفتوحًا.
4. لا تكتب أي كود تنفيذي الآن؛ فقط وثق الخطة المعمارية وتوقف لانتظار مراجعتي واعتمادي.`,
  },
  {
    id: 'backend-02-erd-state-machine',
    number: 2,
    slug: 'prompt-02-erd-state-machine',
    titleAr: 'برومبت حسم قاعدة البيانات وتوليد مخطط العلاقات وآلة الحالات',
    stageAr: 'نمذجة البيانات والمعاملات',
    goalAr: 'مقارنة تثبت اختيار PostgreSQL، رسم مخطط Mermaid للجداول ببادئات فريدة، ورسم آلة الحالات لدورة حياة الكيان الرئيسي.',
    requiredVariables: ['projectName', 'coreEntities', 'stateEntity'],
    rawTemplate: `بصفتك مهندس بيانات أول (Senior Data Engineer) لمشروع [PROJECT_NAME]:
1. حلل متطلبات البيانات لنظام [PROJECT_NAME]، وقارن باختصار بين قواعد البيانات العلائقية SQL (PostgreSQL) وقواعد المستندات NoSQL، واشرح سبب اختيار PostgreSQL لمشروعي من حيث المعاملات المالية/التشغيلية (ACID)، وسلامة العلاقات (Foreign Keys)، وقفل التزامن (select_for_update).
2. أنشئ وثيقة ERD.md متضمنة مخطط Mermaid كامل لكافة الجداول والعلاقات [CORE_ENTITIES].
3. استخدم معرفات بادئة فريدة لكل جدول (مثل usr_*, item_*, req_*) لتسهيل التدقيق والربط.
4. حدد قيود السلامة (Unique, Check, Not Null) وسياسات الحذف المالي/التشغيلي الصارمة (RESTRICT مقابل Soft Delete).
5. ارسم مخطط آلة الحالات (State Machine) لدورة حياة الكيان الرئيسي [STATE_ENTITY] موضحاً شروط كل انتقال والحالات المغلقة نهائياً.`,
  },
  {
    id: 'backend-03-api-contracts',
    number: 3,
    slug: 'prompt-03-api-contracts',
    titleAr: 'برومبت صياغة وتوليد عقود الـ API ومطابقة الفرونت إند',
    stageAr: 'تصميم واجهات البرمجة (API Design)',
    goalAr: 'وثّق مسارات الرحلة وحقولها وردودها وصلاحياتها، وافحص التوافق قبل تعديل عقد مستخدم.',
    requiredVariables: ['projectName', 'targetUsers'],
    rawTemplate: `أنت Backend API Designer لمشروع [PROJECT_NAME].
بناءً على وثيقة ERD.md ومتطلبات النظام للأدوار التالية: [TARGET_USERS].
${BACKEND_API_CONTRACT_STEPS}`,
  },
  {
    id: 'backend-04-docker-supabase-env',
    number: 4,
    slug: 'prompt-04-docker-supabase-env',
    titleAr: 'برومبت تجهيز بيئة التشغيل السحابية والمحلية وحماية الأسرار',
    stageAr: 'البنية التحتية وحماية الأسرار',
    goalAr: 'ضبط بيئة Docker محلياً، ربط Supabase السحابي، وحظر تسريب الأسرار في Git.',
    requiredVariables: ['projectName'],
    rawTemplate: `أنت DevOps Engineer لمشروع [PROJECT_NAME] المبني بـ Django و PostgreSQL:
1. أنشئ ملف docker-compose.yml لتشغيل خادم PostgreSQL محلي ومخزن Redis لتوحيد بيئة عمل المطورين والوكلاء.
2. أنشئ قالب .env.example نظيف وموثق يوضح متغيرات التشغيل الآمنة، وكيفية الاتصال بقاعدة بيانات Supabase المدارة سحابياً عبر متغير DATABASE_URL ومكتبة dj-database-url، مع إعدادات JWT ومفاتيح التطبيق دون وضع أي أسرار حقيقية.
3. أنشئ ملف .gitignore صارم يحظر تماماً رفع .env، ملفات sqlite، مخلفات pycache، ومجلدات مساحات العمل المؤقتة (.worktrees/).`,
  },
  {
    id: 'backend-05-common-infrastructure',
    number: 5,
    slug: 'prompt-05-common-infrastructure',
    titleAr: 'برومبت بناء البنية المشتركة والمعالجة المركزية (apps/common)',
    stageAr: 'التأسيس البرمجي في Django',
    goalAr: 'تنفيذ السلوك المشترك للأخطاء والتسمية والترقيم حسب عقد المشروع، وفحص الرد الفعلي.',
    requiredVariables: ['projectName'],
    rawTemplate: `أنت Senior Django Developer لمشروع [PROJECT_NAME]:
${DJANGO_COMMON_STEPS}`,
  },
  {
    id: 'backend-06-layered-app',
    number: 6,
    slug: 'prompt-06-layered-app',
    titleAr: 'برومبت بناء تطبيق محدد بمعمارية Django الطبقية الصارمة',
    stageAr: 'تنفيذ ميزات التطبيق وعزل CQS',
    goalAr: 'فصل المسؤوليات اللازمة لميزة واحدة واتباع العقد المعتمد دون تغيير يجبر العميل القائم على التحديث.',
    requiredVariables: ['projectName', 'appName'],
    allowedScopeTemplate: 'backend/apps/[APP_NAME]/\nbackend/apps/[APP_NAME]/tests/',
    forbiddenScopeTemplate: 'backend/config/\nbackend/apps/common/',
    rawTemplate: `أنت Senior Django Developer مكلف ببناء التطبيق [APP_NAME] لمشروع [PROJECT_NAME].
${DJANGO_FEATURE_STEPS}`,
  },
  {
    id: 'backend-07-seed-data',
    number: 7,
    slug: 'prompt-07-seed-data',
    titleAr: `برومبت ${BACKEND_SEED_PROMPT_TITLE}`,
    stageAr: 'إعداد بيانات التطوير والاختبار',
    goalAr: 'إعداد أمر لبيانات اختبار اصطناعية يرفض قاعدة البيانات غير المصرح بها قبل أي كتابة ويترك الحسابات الأخرى دون تغيير.',
    requiredVariables: ['projectName', 'appName', 'coreEntities', 'targetUsers', 'stateEntity'],
    rawTemplate: buildBackendSeedPrompt({
      projectName: '[PROJECT_NAME]', appName: '[APP_NAME]', coreEntities: '[CORE_ENTITIES]',
      targetUsers: '[TARGET_USERS]', stateEntity: '[STATE_ENTITY]',
    }),
  },
  {
    id: 'backend-08-automated-tests',
    number: 8,
    slug: 'prompt-08-automated-tests',
    titleAr: 'برومبت الاختبارات السلوكية الآلية للتحقق من سلامة المسارات والمعاملات',
    stageAr: 'ضمان الجودة والتحقق الآلي',
    goalAr: 'فحص استعلامات N+1، العمليات الذرية، انتقالات الحالات غير القانونية، ومصفوفة الصلاحيات (403 Forbidden).',
    requiredVariables: ['projectName', 'appName', 'stateEntity'],
    rawTemplate: `أنت QA & Test Automation Engineer لمشروع [PROJECT_NAME]:
1. اكتب حزمة اختبارات سلوكية لتطبيق [APP_NAME] داخل apps/[APP_NAME]/tests/.
2. غطِّ السيناريوهات التالية:
   - اختبار نجاح القراءة عبر الـ Selectors مع التأكد من عدم وجود استعلامات N+1.
   - اختبار نجاح عملية الكتابة الذرية عبر الـ Service داخل transaction.atomic().
   - اختبار رفض الانتقال غير القانوني في آلة الحالات لـ [STATE_ENTITY] وإرجاع كود الخطأ المناسب في الغلاف الموحد.
   - اختبار مصفوفة الصلاحيات: رفض وصول المستخدم غير المخول (403 Forbidden).
3. اعطني أمر الطرفية الدقيق لتشغيل هذه الاختبارات والتأكد من خروج النتيجة الخضراء (PASS).`,
  },
  {
    id: 'backend-09-independent-code-review',
    number: 9,
    slug: 'prompt-09-independent-code-review',
    titleAr: 'برومبت المراجع الكودي المستقل لفحص الكفاءة والتزامن والثغرات',
    stageAr: 'مراجعة الجودة قبل الاعتماد',
    goalAr: 'محاكاة مهندس برمجيات مستقل يراجع الكود بحثاً عن أخطاء الأداء والتزامن والأمان في سياق مستقل تماماً.',
    requiredVariables: ['projectName', 'appName', 'stateEntity'],
    rawTemplate: `أنت Principal Software Engineer تقوم بمراجعة كود الباك إند لمشروع [PROJECT_NAME] المبني بـ Django و PostgreSQL:
راجع كود تطبيق [APP_NAME] بدقة صارمة وركز على:
1. هل تحترم كل طبقة مسؤوليتها؟ (هل توجد استعلامات ORM داخل Views أو Serializers؟ هل هناك عمليات كتابة داخل Selectors؟).
2. هل كافة عمليات تعديل [STATE_ENTITY] محمية بـ transaction.atomic() وأقفال select_for_update؟
3. هل هناك أي استعلامات N+1 في استعلامات القراءة؟
4. هل استجابات الخطأ والنجاح تطابق الغلاف الموحد بصيغة camelCase؟
5. هل هناك أي أسرار أو كلمات مرور مكتوبة مباشرة داخل الكود؟
قدّم تقرير مراجعة بجدول يحتوي على: (الملف، السطر، المشكلة المكتشفة، والتصحيح المقترح).`,
  },
];

export interface RenderResult {
  rendered: string;
  missingVariables: ProjectVariableKey[];
  unreplacedTokens: string[];
}

const fieldByToken = new Map<string, ProjectVariableKey>(
  (Object.keys(VARIABLE_PLACEHOLDERS) as ProjectVariableKey[])
    .flatMap(field => VARIABLE_PLACEHOLDERS[field].tokens.map(token => [token, field] as const)),
);

function fieldText(variables: Partial<ProjectVariables>, field: ProjectVariableKey): string {
  const value = variables[field];
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Pure function to render a prompt template with provided project variables.
 * Replaces both English tokens ([PROJECT_NAME]) and Arabic aliases ([اسم_مشروعك]).
 */
export function renderPrompt(
  template: PromptTemplate,
  variables: Partial<ProjectVariables>
): RenderResult {
  const missingVariables = template.requiredVariables.filter(field => !fieldText(variables, field));
  const unresolved = new Set<string>();

  // Scan the source template once. Replacement strings are project data, not
  // additional templates, even when they contain a known placeholder.
  const rendered = template.rawTemplate.replace(/\[[^\[\]\r\n]+\]/gu, token => {
    const field = fieldByToken.get(token);
    if (!field) return token;

    const value = fieldText(variables, field);
    if (value) return value;

    unresolved.add(token);
    return token;
  });

  return { rendered, missingVariables, unreplacedTokens: [...unresolved] };
}

/**
 * Convenience helper to render all 9 backend prompts at once.
 */
export function renderAllPrompts(variables: Partial<ProjectVariables>): { template: PromptTemplate; result: RenderResult }[] {
  return STUDENT_BACKEND_PROMPTS.map((template) => ({
    template,
    result: renderPrompt(template, variables),
  }));
}
