export const LEARNER_PROFILE_STORAGE_KEY = 'ai-agents-learner-profile-v1';
export const PROMPT_VARIABLES_STORAGE_KEY = 'ai-agents-prompt-vars-v1';
export const PROMPT_VARIABLES_CHANGE_EVENT = 'ai-agents-prompt-vars-change';

export interface PromptVariableDefinition {
  key: string;
  label: string;
  question: string;
  placeholder: string;
  defaultValue: string;
  isGlobal?: boolean;
  multiline?: boolean;
}

export interface PromptVariableSchema {
  slug: string;
  titleAr: string;
  variables: PromptVariableDefinition[];
  interpolate: (baseBody: string, values: Record<string, string>) => string;
}

export interface LearnerProjectProfile {
  projectName: string;
  projectSummary: string;
  targetAudience: string;
  mvpScope: string;
}

export const DEFAULT_PROJECT_PROFILE: LearnerProjectProfile = {
  projectName: 'منصة BorrowHub لاستعارة المعدات الجامعية',
  projectSummary: 'نظام لتنظيم استعارة الأجهزة والمعدات بين طلبة ومختبرات الجامعة وحل مشكلة ضياع العهد وتأخر الإرجاع.',
  targetAudience: 'طلبة الجامعة ومشرفو المعامل والمختبرات وإدارة القسم.',
  mvpScope: 'تصفح قائمة المعدات المتوفرة، تقديم طلب استعارة، موافقة المشرف، وسجل تتبع مواعيد الإرجاع النشطة.',
};

// Blank fields use the same examples shown on first load and reset.
const LOCAL_PROMPT_EXAMPLES = {
  focusTopic: 'قواعد حجز الأجهزة ومنع التعارض الزمني، وصلاحيات اعتماد مشرف المعمل.',
  representativeScreen: 'لوحة التحكم الرئيسية (Dashboard) لعرض الأجهزة المتاحة وحالة الاستعارات الحالية.',
  visualDirection: 'تصميم داكن ناعم (Dark mode slate/emerald)، بطاقات واضحة، وأزرار توجيهية خضراء مع دعم كامل للعربية RTL.',
  primaryActions: 'بطاقات المعدات، زر «طلب استعارة»، شريط بحث وفلاتر المعامل، وتنبيهات مواعيد التسليم.',
  firstTask: 'بناء Root Layout وشريط التنقل المتجاوب (Navbar) وعناصر التصميم المشتركة مع دعم RTL وبيانات تجريبية (Mock).',
  techStack: 'Next.js 15 App Router، React 19، Tailwind CSS v4، TypeScript (Frontend فقط مع Mock Data دون Backend).',
  verificationCommand: 'npm run lint (tsc --noEmit) ثم npm run build',
} as const;

export const PILOT_PROMPT_SCHEMAS: Record<string, PromptVariableSchema> = {
  'prompt-01-grill-me-product-discovery': {
    slug: 'prompt-01-grill-me-product-discovery',
    titleAr: 'Grill Me: استكشاف المنتج',
    variables: [
      {
        key: 'projectName',
        label: 'اسم المشروع',
        question: 'ما هو اسم مشروعك المقترح؟',
        placeholder: 'مثال: منصة BorrowHub',
        defaultValue: DEFAULT_PROJECT_PROFILE.projectName,
        isGlobal: true,
      },
      {
        key: 'projectSummary',
        label: 'فكرة المشروع والمشكلة',
        question: 'ما هي المشكلة الأساسية التي يعالجها المشروع؟',
        placeholder: 'صف المشكلة والحل المقترح باختصار',
        defaultValue: DEFAULT_PROJECT_PROFILE.projectSummary,
        isGlobal: true,
        multiline: true,
      },
      {
        key: 'targetAudience',
        label: 'الفئات والمستخدمون المستهدفون',
        question: 'من هم مستخدمو النظام وأدوارهم الأساسية؟',
        placeholder: 'مثال: طلبة، أساتذة، مشرفو مختبرات',
        defaultValue: DEFAULT_PROJECT_PROFILE.targetAudience,
        isGlobal: true,
      },
      {
        key: 'mvpScope',
        label: 'نطاق النسخة الأولية (MVP)',
        question: 'ما هي الميزات المحورية فقط التي ستشملها النسخة الأولى؟',
        placeholder: 'حدد الميزات الأساسية واستبعد المؤجلة',
        defaultValue: DEFAULT_PROJECT_PROFILE.mvpScope,
        isGlobal: true,
        multiline: true,
      },
      {
        key: 'focusTopic',
        label: 'نقطة التركيز في المقابلة',
        question: 'ما هو الجانب الأكثر غموضًا الذي تريد أن يركز عليه المساعد أولاً؟',
        placeholder: 'مثال: شروط الاستعارة، منع الحجز المزدوج، سياسة التأخير',
        defaultValue: LOCAL_PROMPT_EXAMPLES.focusTopic,
        isGlobal: false,
      },
    ],
    interpolate: (baseBody, values) => {
      const name = values.projectName?.trim() || DEFAULT_PROJECT_PROFILE.projectName;
      const summary = values.projectSummary?.trim() || DEFAULT_PROJECT_PROFILE.projectSummary;
      const audience = values.targetAudience?.trim() || DEFAULT_PROJECT_PROFILE.targetAudience;
      const mvp = values.mvpScope?.trim() || DEFAULT_PROJECT_PROFILE.mvpScope;
      const focus = values.focusTopic?.trim() || LOCAL_PROMPT_EXAMPLES.focusTopic;

      const contextHeader = [
        `Act as a Senior Product Manager and Business Analyst.`,
        `I want to discover the requirements for my web application: "${name}".`,
        ``,
        `### سياق مشروعي المخصص (Project Context):`,
        `- اسم المشروع: ${name}`,
        `- فكرة المشروع والمشكلة: ${summary}`,
        `- المستخدمون والأدوار: ${audience}`,
        `- نطاق النسخة الأولية MVP: ${mvp}`,
        `- نقطة التركيز ذات الأولوية: ${focus}`,
      ].join('\n');

      return baseBody.replace(
        /Act as a Senior Product Manager and Business Analyst\.\s*I want to discover the requirements for my web application\./,
        // A replacement callback keeps learner text literal (e.g. $& and $$).
        () => contextHeader,
      );
    },
  },

  'prompt-16-project-specific-stitch-master-prompt-generator': {
    slug: 'prompt-16-project-specific-stitch-master-prompt-generator',
    titleAr: 'برومبت Stitch الرئيسي للمشروع',
    variables: [
      {
        key: 'projectName',
        label: 'اسم المشروع',
        question: 'ما هو اسم مشروعك؟',
        placeholder: 'مثال: BorrowHub',
        defaultValue: DEFAULT_PROJECT_PROFILE.projectName,
        isGlobal: true,
      },
      {
        key: 'targetAudience',
        label: 'الفئة المستهدفة',
        question: 'من هو المستخدم الأساسي لهذه الواجهة؟',
        placeholder: 'مثال: طلبة الجامعة والمشرفون',
        defaultValue: DEFAULT_PROJECT_PROFILE.targetAudience,
        isGlobal: true,
      },
      {
        key: 'representativeScreen',
        label: 'الشاشة الممثلة الأولى',
        question: 'ما هي الشاشة الرئيسية الأولى التي تريد بناءها وتثبيت نظام التصميم من خلالها؟',
        placeholder: 'مثال: لوحة التحكم الرئيسية Dashboard',
        defaultValue: LOCAL_PROMPT_EXAMPLES.representativeScreen,
        isGlobal: false,
      },
      {
        key: 'visualDirection',
        label: 'الهوية البصرية وطابع الألوان',
        question: 'ما هي الألوان والطابع العام للواجهة؟',
        placeholder: 'مثال: طابع حديث وأنيق مع درجات الزمردي والرمادي الداكن ودعم RTL',
        defaultValue: LOCAL_PROMPT_EXAMPLES.visualDirection,
        isGlobal: false,
      },
      {
        key: 'primaryActions',
        label: 'الإجراءات والتفاعلات الأساسية',
        question: 'ما هي الأزرار والتفاعلات التي يجب أن تظهر في الشاشة الأولى؟',
        placeholder: 'مثال: تصفح المعدات، طلب استعارة، فلترة الأقسام',
        defaultValue: LOCAL_PROMPT_EXAMPLES.primaryActions,
        isGlobal: false,
      },
    ],
    interpolate: (baseBody, values) => {
      const name = values.projectName?.trim() || DEFAULT_PROJECT_PROFILE.projectName;
      const audience = values.targetAudience?.trim() || DEFAULT_PROJECT_PROFILE.targetAudience;
      const screen = values.representativeScreen?.trim() || LOCAL_PROMPT_EXAMPLES.representativeScreen;
      const visual = values.visualDirection?.trim() || LOCAL_PROMPT_EXAMPLES.visualDirection;
      const actions = values.primaryActions?.trim() || LOCAL_PROMPT_EXAMPLES.primaryActions;

      const contextBlock = [
        `Act as a Google Stitch Prompt Engineer.`,
        `Read PRD, UX_BLUEPRINT.md, SCREEN_INVENTORY.md and approved branding.`,
        ``,
        `### محددات مشروعي المخصص (Project Context & Inputs):`,
        `- اسم المشروع: ${name}`,
        `- الجمهور المستهدف: ${audience}`,
        `- الشاشة الممثلة الأولى المطلوبة: ${screen}`,
        `- الهوية البصرية ونمط الألوان: ${visual}`,
        `- الإجراءات والمكونات الأساسية: ${actions}`,
        `- اللغة والاتجاه: العربية باتجاه اليمين (RTL)`,
      ].join('\n');

      return baseBody.replace(
        /Act as a Google Stitch Prompt Engineer\.\s*Read PRD, UX_BLUEPRINT\.md, SCREEN_INVENTORY\.md and approved branding\./,
        // A replacement callback keeps learner text literal (e.g. $& and $$).
        () => contextBlock,
      );
    },
  },

  'prompt-31-frontend-phased-implementation-plan': {
    slug: 'prompt-31-frontend-phased-implementation-plan',
    titleAr: 'خطة تنفيذ الواجهة على مراحل',
    variables: [
      {
        key: 'projectName',
        label: 'اسم المشروع',
        question: 'ما هو اسم مشروعك؟',
        placeholder: 'مثال: BorrowHub',
        defaultValue: DEFAULT_PROJECT_PROFILE.projectName,
        isGlobal: true,
      },
      {
        key: 'mvpScope',
        label: 'نطاق الواجهة (MVP Scope)',
        question: 'ما هي حدود واجهات النسخة الأولى المستهدفة؟',
        placeholder: 'مثال: تصفح، لوحة تحكم، صفحة طلب',
        defaultValue: DEFAULT_PROJECT_PROFILE.mvpScope,
        isGlobal: true,
        multiline: true,
      },
      {
        key: 'firstTask',
        label: 'المهمة الأولى الجاهزة للتنفيذ',
        question: 'ما هي المهمة الصغيرة المحددة التي تريد من الوكيل البدء بها فور اعتماد الخطة؟',
        placeholder: 'مثال: تجهيز Root Layout والـ Navbar وعناصر Design Tokens',
        defaultValue: LOCAL_PROMPT_EXAMPLES.firstTask,
        isGlobal: false,
      },
      {
        key: 'techStack',
        label: 'حزمة التقنيات والقيود',
        question: 'ما هي حزمة الواجهة الأمامية المعتمدة؟',
        placeholder: 'مثال: Next.js 15 App Router، React 19، Tailwind CSS v4، TypeScript',
        defaultValue: LOCAL_PROMPT_EXAMPLES.techStack,
        isGlobal: false,
      },
      {
        key: 'verificationCommand',
        label: 'أمر الفحص والتحقق الإلزامي',
        question: 'ما هي أوامر الفحص التي يجب تشغيلها للتأكد من خلو الكود من الأخطاء؟',
        placeholder: 'مثال: npm run lint و npm run build',
        defaultValue: LOCAL_PROMPT_EXAMPLES.verificationCommand,
        isGlobal: false,
      },
    ],
    interpolate: (baseBody, values) => {
      const name = values.projectName?.trim() || DEFAULT_PROJECT_PROFILE.projectName;
      const scope = values.mvpScope?.trim() || DEFAULT_PROJECT_PROFILE.mvpScope;
      const task = values.firstTask?.trim() || LOCAL_PROMPT_EXAMPLES.firstTask;
      const stack = values.techStack?.trim() || LOCAL_PROMPT_EXAMPLES.techStack;
      const verify = values.verificationCommand?.trim() || LOCAL_PROMPT_EXAMPLES.verificationCommand;

      const customContextSection = [
        `أنت Principal Frontend Architect وقائد تنفيذ Next.js. تعمل داخل مستودع مشروع "${name}".`,
        `هدفك تحويل متطلبات المنتج والتصميم المعتمد إلى واجهة مستخدم قابلة للتنفيذ على مراحل صغيرة يمكن مراجعتها وقياسها.`,
        ``,
        `### مدخلات المشروع والبيئة المعتمدة:`,
        `- اسم المشروع: ${name}`,
        `- نطاق الواجهة (MVP): ${scope}`,
        `- حزمة التقنيات: ${stack}`,
        `- المهمة الأولى المحددة للتنفيذ بعد الخطة: ${task}`,
        `- أوامر الفحص والتحقق الإلزامية: ${verify}`,
      ].join('\n');

      return baseBody.replace(
        /أنت Principal Frontend Architect وقائد تنفيذ Next\.js\. تعمل داخل مستودع موجود، وهدفك تحويل متطلبات المنتج والتصميم المعتمد إلى واجهة مستخدم قابلة للتنفيذ على مراحل صغيرة يمكن مراجعتها وقياسها\./,
        // A replacement callback keeps learner text literal (e.g. $& and $$).
        () => customContextSection,
      );
    },
  },
};

export function getGenericPromptSchema(slug: string, titleAr: string): PromptVariableSchema {
  return {
    slug,
    titleAr,
    variables: [
      {
        key: 'projectName',
        label: 'اسم المشروع',
        question: 'ما هو اسم مشروعك؟',
        placeholder: 'مثال: منصة BorrowHub',
        defaultValue: DEFAULT_PROJECT_PROFILE.projectName,
        isGlobal: true,
      },
      {
        key: 'projectSummary',
        label: 'فكرة المشروع ومجاله',
        question: 'ما هي فكرة المشروع الأساسية؟',
        placeholder: 'صف فكرة المشروع باختصار',
        defaultValue: DEFAULT_PROJECT_PROFILE.projectSummary,
        isGlobal: true,
        multiline: true,
      },
      {
        key: 'mvpScope',
        label: 'نطاق النسخة الأولى (MVP)',
        question: 'ما هو النطاق الأساسي للعمل في هذه المرحلة؟',
        placeholder: 'حدد الميزات الرئيسية',
        defaultValue: DEFAULT_PROJECT_PROFILE.mvpScope,
        isGlobal: true,
      },
    ],
    interpolate: (baseBody, values) => {
      const name = values.projectName?.trim() || DEFAULT_PROJECT_PROFILE.projectName;
      const summary = values.projectSummary?.trim() || DEFAULT_PROJECT_PROFILE.projectSummary;
      const scope = values.mvpScope?.trim() || DEFAULT_PROJECT_PROFILE.mvpScope;

      const header = [
        `### سياق مشروع المتدرّب المخصص:`,
        `- اسم المشروع: ${name}`,
        `- فكرة المشروع والمجال: ${summary}`,
        `- نطاق النسخة الأولية (MVP): ${scope}`,
        `---`,
        ``,
      ].join('\n');

      return `${header}${baseBody}`;
    },
  };
}

export function getPromptVariableSchema(slug: string, titleAr: string = 'برومبت'): PromptVariableSchema {
  return PILOT_PROMPT_SCHEMAS[slug] ?? getGenericPromptSchema(slug, titleAr);
}

export function hasDedicatedVariableSchema(slug: string): boolean {
  return Boolean(PILOT_PROMPT_SCHEMAS[slug]);
}

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

type VariableReadStatus = 'available' | 'missing' | 'invalid' | 'read-error';
export type PromptVariableReadStatus = { shared: VariableReadStatus; local: VariableReadStatus | 'not-applicable' };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}


export function announcePromptVariablesChange() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(PROMPT_VARIABLES_CHANGE_EVENT));
}

export function createPromptVariablesStore(getStorage: () => StorageLike) {
  function readNamespace(key: string): { data: Record<string, unknown>; status: VariableReadStatus } {
    let raw: string | null;
    try {
      raw = getStorage().getItem(key);
    } catch {
      return { data: {}, status: 'read-error' };
    }
    if (raw === null) return { data: {}, status: 'missing' };
    try {
      const parsed: unknown = JSON.parse(raw);
      return isRecord(parsed) ? { data: parsed, status: 'available' } : { data: {}, status: 'invalid' };
    } catch {
      return { data: {}, status: 'invalid' };
    }
  }

  function readFields(source: { data: Record<string, unknown>; status: VariableReadStatus }, fields: string[]) {
    const values: Record<string, string> = {};
    let status = source.status;
    for (const key of fields) {
      if (!Object.prototype.hasOwnProperty.call(source.data, key)) continue;
      const value = source.data[key];
      if (typeof value === 'string') values[key] = value;
      else status = 'invalid';
    }
    return { values, status };
  }

  function readProfile() {
    const { values, status } = readFields(readNamespace(LEARNER_PROFILE_STORAGE_KEY), Object.keys(DEFAULT_PROJECT_PROFILE));
    // Empty strings are intentional edits. Missing and unreadable are different
    // states, even when both use example values in the preview.
    return { values: { ...DEFAULT_PROJECT_PROFILE, ...values }, status };
  }

  function getProfile(): LearnerProjectProfile {
    return readProfile().values;
  }

  function saveProfile(patch: Partial<LearnerProjectProfile>): boolean {
    try {
      const storage = getStorage();
      const raw = storage.getItem(LEARNER_PROFILE_STORAGE_KEY);
      const existing = raw === null ? {} : JSON.parse(raw);
      if (!existing || typeof existing !== 'object' || Array.isArray(existing)) return false;
      storage.setItem(LEARNER_PROFILE_STORAGE_KEY, JSON.stringify({ ...existing, ...patch }));
      return true;
    } catch {
      return false;
    }
  }

  function readPromptOverrides(slug: string, fields: string[]) {
    const source = readNamespace(PROMPT_VARIABLES_STORAGE_KEY);
    if (source.status !== 'available') return { values: {}, status: source.status };
    if (!Object.prototype.hasOwnProperty.call(source.data, slug)) return { values: {}, status: 'missing' as const };
    const entry = source.data[slug];
    if (!isRecord(entry)) return { values: {}, status: 'invalid' as const };
    return readFields({ data: entry, status: 'available' }, fields);
  }

  function savePromptOverride(slug: string, key: string, value: string): boolean {
    try {
      const storage = getStorage();
      const raw = storage.getItem(PROMPT_VARIABLES_STORAGE_KEY);
      const allOverrides = raw === null ? {} : JSON.parse(raw);
      if (!allOverrides || typeof allOverrides !== 'object' || Array.isArray(allOverrides)) return false;
      const entry = allOverrides[slug] ?? {};
      if (typeof entry !== 'object' || Array.isArray(entry)) return false;
      allOverrides[slug] = { ...entry, [key]: value };
      storage.setItem(PROMPT_VARIABLES_STORAGE_KEY, JSON.stringify(allOverrides));
      return true;
    } catch {
      return false;
    }
  }

  function resetPromptOverrides(slug: string): boolean {
    try {
      const storage = getStorage();
      const raw = storage.getItem(PROMPT_VARIABLES_STORAGE_KEY);
      if (raw === null) return true;
      const allOverrides = JSON.parse(raw);
      if (!allOverrides || typeof allOverrides !== 'object' || Array.isArray(allOverrides)) return false;
      delete allOverrides[slug];
      storage.setItem(PROMPT_VARIABLES_STORAGE_KEY, JSON.stringify(allOverrides));
      return true;
    } catch {
      return false;
    }
  }

  function getEffectiveVariables(slug: string, titleAr: string): {
    schema: PromptVariableSchema; values: Record<string, string>; readStatus: PromptVariableReadStatus;
  } {
    const schema = getPromptVariableSchema(slug, titleAr);
    const profile = readProfile();
    const localFields = schema.variables.filter(variable => !variable.isGlobal).map(variable => variable.key);
    const overrides = localFields.length ? readPromptOverrides(slug, localFields) : { values: {}, status: 'not-applicable' as const };
    const localValues = overrides.values as Record<string, string>;
    const sharedValues = profile.values as unknown as Record<string, string>;
    const values = Object.fromEntries(schema.variables.map(variable => [
      variable.key,
      (variable.isGlobal ? sharedValues[variable.key] : localValues[variable.key]) ?? variable.defaultValue,
    ]));
    return { schema, values, readStatus: { shared: profile.status, local: overrides.status } };
  }

  function setVariable(slug: string, titleAr: string, key: string, value: string): boolean {
    const schema = getPromptVariableSchema(slug, titleAr);
    const target = schema.variables.find((v) => v.key === key);
    if (!target) return false;

    const saved = target.isGlobal ? saveProfile({ [key]: value }) : savePromptOverride(slug, key, value);
    if (saved) announcePromptVariablesChange();
    return saved;
  }

  function buildPrompt(slug: string, titleAr: string, baseBody: string): string {
    const { schema, values } = getEffectiveVariables(slug, titleAr);
    return schema.interpolate(baseBody, values);
  }

  return {
    getProfile,
    saveProfile,
    getEffectiveVariables,
    setVariable,
    resetPromptOverrides,
    buildPrompt,
  };
}

let browserPromptVariablesStore: ReturnType<typeof createPromptVariablesStore> | null = null;

export function getBrowserPromptVariablesStore() {
  if (typeof window === 'undefined') {
    return createPromptVariablesStore(() => ({
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
    }));
  }
  if (!browserPromptVariablesStore) {
    browserPromptVariablesStore = createPromptVariablesStore(() => window.localStorage);
  }
  return browserPromptVariablesStore;
}
