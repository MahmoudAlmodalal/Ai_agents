export type ScoreLevel = 'ممتاز' | 'جيد جدا' | 'جيد' | 'مقبول';

export interface ModelEntry {
  slug: string;
  model: string;
  modelAr: string;
  vendor: string;
  contextAr: string;
  coding: ScoreLevel;
  arabic: ScoreLevel;
  reasoning: ScoreLevel;
  costAr: string;
  freeAccessAr: string;
  bestForAr: string;
  officialUrl: string;
  retired?: boolean;
}

export interface ModelTaskGuide {
  title: string;
  action: string;
  check: string;
}

export const MODEL_COMPARISON_BASELINE = '2026-10-18';
export const MODEL_STATUS_LAST_REVIEWED = '2026-12-13';

export const MODELS: ModelEntry[] = [
  {
    slug: 'claude-sonnet-4-5',
    model: 'Claude Sonnet 4.5',
    modelAr: 'كلود سونيت 4.5',
    vendor: 'Anthropic',
    contextAr: 'سياق طويل (200K+)',
    coding: 'ممتاز',
    arabic: 'جيد جدا',
    reasoning: 'ممتاز',
    costAr: 'تقاعد على منصات Anthropic في 30 نوفمبر 2026.',
    freeAccessAr: 'لم يعد متاحًا عبر Claude API؛ تحقق من منصتك بشكل منفصل.',
    bestForAr: 'فهم الشروحات القديمة. تصنّفه وثائق Anthropic في مرحلة إيقاف الدعم على Amazon Bedrock؛ افحص منصتك قبل الاختيار.',
    officialUrl: 'https://platform.claude.com/docs/en/about-claude/model-deprecations',
    retired: true,
  },
  {
    slug: 'claude-opus-4-1',
    model: 'Claude Opus 4.1',
    modelAr: 'كلود أوبوس 4.1',
    vendor: 'Anthropic',
    contextAr: 'سياق طويل (200K+)',
    coding: 'ممتاز',
    arabic: 'جيد جدا',
    reasoning: 'ممتاز',
    costAr: 'تقاعد على Claude API في 5 أغسطس 2026.',
    freeAccessAr: 'لا تعتمد عليه لاشتراك أو تكامل جديد مع Claude API.',
    bestForAr: 'الرجوع إلى الشروحات القديمة فقط؛ راجع جدول الإصدارات المدعومة قبل اختيار بديل.',
    officialUrl: 'https://platform.claude.com/docs/en/about-claude/model-deprecations',
    retired: true,
  },
  {
    slug: 'gemini-2-5-pro',
    model: 'Gemini 2.5 Pro',
    modelAr: 'جيميناي 2.5 برو',
    vendor: 'Google',
    contextAr: 'حتى مليون رمز (1M)',
    coding: 'ممتاز',
    arabic: 'ممتاز',
    reasoning: 'ممتاز',
    costAr: 'مرجع تاريخي؛ لا يُختار هذا الإصدار في AI Studio.',
    freeAccessAr: 'غير متاح للاختيار في Google AI Studio.',
    bestForAr: 'فهم أسماء الموديلات في المحاضرات القديمة. راجع وثائق Google لاختيار إصدار مدعوم.',
    officialUrl: 'https://aistudio.google.com/docs/deprecations',
    retired: true,
  },
  {
    slug: 'gpt-5',
    model: 'GPT-5 / GPT-5 Codex',
    modelAr: 'جي بي تي 5',
    vendor: 'OpenAI',
    contextAr: 'سياق طويل (400K)',
    coding: 'ممتاز',
    arabic: 'جيد جدا',
    reasoning: 'ممتاز',
    costAr: 'قارن سعر الاشتراك وسعر API كخدمتين منفصلتين.',
    freeAccessAr: 'لا تفترض توفر إصدار بعينه في المحادثة أو وجود رصيد API في اشتراكك.',
    bestForAr: 'البرمجة العامة والتكامل مع منظومة Copilot/Codex',
    officialUrl: 'https://openai.com/',
  },
  {
    slug: 'grok-code-fast',
    model: 'Grok Code Fast 1',
    modelAr: 'جروك للبرمجة',
    vendor: 'xAI',
    contextAr: 'سياق طويل',
    coding: 'جيد جدا',
    arabic: 'جيد',
    reasoning: 'جيد جدا',
    costAr: 'راجع أسعار المزوّد أو محرر الكود الذي يقدّم الإصدار.',
    freeAccessAr: 'الحصص تختلف حسب الأداة والمزوّد.',
    bestForAr: 'الإكمال السريع داخل المحرر للمشتركين',
    officialUrl: 'https://x.ai/',
  },
  {
    slug: 'kimi-k2',
    model: 'Kimi K2',
    modelAr: 'كيمي K2',
    vendor: 'Moonshot AI',
    contextAr: 'سياق طويل جدا (256K)',
    coding: 'ممتاز',
    arabic: 'جيد',
    reasoning: 'جيد جدا',
    costAr: 'قارن تكلفة تجربة فعلية أو استدعاء API، لا سعرًا تقديريًا قديمًا.',
    freeAccessAr: 'تحقق من الحصة في حسابك؛ الوصول للمحادثة لا يضمن حصة API.',
    bestForAr: 'مثال من مادة البرمجة الوكيلية؛ أعد تقييم الإصدار المتاح لك على تعديل واختبار صغيرين.',
    officialUrl: 'https://www.moonshot.ai/',
  },
  {
    slug: 'qwen3-max',
    model: 'Qwen3 Max',
    modelAr: 'كوين 3 ماكس',
    vendor: 'Alibaba Qwen',
    contextAr: 'سياق طويل (256K)',
    coding: 'ممتاز',
    arabic: 'جيد جدا',
    reasoning: 'جيد جدا',
    costAr: 'خدمة مستضافة؛ راجع تكلفة الإصدار والحساب عند المزوّد.',
    freeAccessAr: 'توفّر المحادثة لا يعني حصة API مجانية أو متاحة لكل حساب.',
    bestForAr: 'مثال على موديل Qwen مستضاف. لا تخلط Qwen3 Max بالإصدارات الأخرى من Qwen3 ذات الأوزان المفتوحة.',
    officialUrl: 'https://qwen.ai/blog?id=241398b9cd6353de490b0f82806c7848c5d2777d',
  },
  {
    slug: 'deepseek-v3-r1',
    model: 'DeepSeek V3 + R1',
    modelAr: 'ديب سيك V3 وR1',
    vendor: 'DeepSeek',
    contextAr: 'سياق طويل (128K+)',
    coding: 'جيد جدا',
    arabic: 'جيد',
    reasoning: 'ممتاز',
    costAr: 'افصل تكلفة استخدام الموقع عن تسعير API عند المزوّد.',
    freeAccessAr: 'تحقق من التوفّر والحصة في الواجهة وحسابك.',
    bestForAr: 'مثال لمراجعة PRD؛ افحص هل يسند ملاحظاته إلى نص المتطلبات الفعلي.',
    officialUrl: 'https://chat.deepseek.com/',
  },
  {
    slug: 'llama-4',
    model: 'Llama 4 (Maverick/Scout)',
    modelAr: 'لاما 4',
    vendor: 'Meta',
    contextAr: 'حتى 10M في نسخة Scout',
    coding: 'جيد',
    arabic: 'مقبول',
    reasoning: 'جيد',
    costAr: 'أوزان متاحة بحسب ترخيص الإصدار؛ احسب كلفة عتاد التشغيل المحلي.',
    freeAccessAr: 'توفّر الموديل المجاني المستضاف منفصل عن توفّر الأوزان.',
    bestForAr: 'التجربة المحلية إذا كان الإصدار يناسب جهازك. تحقّق أن التشغيل محلي فعلًا؛ Ollama يدعم أيضًا موديلات سحابية.',
    officialUrl: 'https://www.llama.com/',
  },
];

export const MODEL_TASK_GUIDES: ModelTaskGuide[] = [
  { title: 'تعديل كود بمساعدة وكيل', action: 'ابدأ بتعديل صغير واختبار واضح', check: 'جرّب نفس المهمة المحدودة على كل خيار، وراجع التغيير ونتيجة الاختبار بدل الاعتماد على اسم الموديل.' },
  { title: 'مراجعة متطلبات مكتوبة بالعربية', action: 'اطلب ملاحظات مرتبطة بنص المتطلبات', check: 'أعطه فقرة تجريبية وراجع هل يفرّق بين المذكور والناقص، وهل يحافظ على المصطلحات بدل اختراع تفاصيل.' },
  { title: 'تشغيل على جهازك', action: 'تحقّق من الترخيص ومسار البيانات', check: 'الأوزان المفتوحة ليست ضمانًا أن الأداة تعمل محليًا. راجع حجم الإصدار المناسب لجهازك وما إذا كانت الأداة ترسل المدخلات لخدمة سحابية.' },
];
