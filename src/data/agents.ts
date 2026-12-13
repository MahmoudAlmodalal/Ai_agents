export type AgentCategory =
  | 'cli-agent'
  | 'ide-agent'
  | 'vscode-extension'
  | 'autonomous-agent'
  | 'free-tier';

export interface AgentEntry {
  slug: string;
  nameEn: string;
  nameAr: string;
  vendor: string;
  category: AgentCategory;
  categoryAr: string;
  platform: string;
  pricingAr: string;
  freeOfferAr: string;
  install?: string;
  setupNotice?: {
    kind: 'migration' | 'retired';
    text: string;
    sourceUrl: string;
  };
  strengths: string[];
  limits: string[];
  bestForAr: string;
  officialUrl: string;
}

export const LAST_VERIFIED_AGENTS = '2026-10-18';

export const AGENT_CATEGORY_LABELS: Record<AgentCategory, string> = {
  'cli-agent': 'وكيل طرفية CLI',
  'ide-agent': 'بيئة IDE',
  'vscode-extension': 'إضافة VS Code',
  'autonomous-agent': 'وكيل مستقل',
  'free-tier': 'مجاني / تجريبي',
};

export const AGENTS: AgentEntry[] = [
  {
    slug: 'claude-code',
    nameEn: 'Claude Code',
    nameAr: 'كلود كود',
    vendor: 'Anthropic',
    category: 'cli-agent',
    categoryAr: 'وكيل طرفية CLI',
    platform: 'طرفية + إضافة VS Code / JetBrains',
    pricingAr: 'اشتراك Pro/Max أو API بالدفع حسب الاستخدام',
    freeOfferAr: 'تجربة محدودة — راجع صفحة الأسعار الرسمية',
    install: 'npm install -g @anthropic-ai/claude-code',
    strengths: ['حلقة وكيل ناضجة: قراءة وتعديل وتنفيذ بصلاحيات واضحة', 'يتفوق مع عائلة Claude Sonnet في المهام متعددة الخطوات', 'يدعم MCP ومهارات Skills مثل Grill Me'],
    limits: ['يحتاج اشتراكا أو مفتاح API مدفوعا للاستخدام الجاد', 'استهلاك Tokens مرتفع — راقب الحصة'],
    bestForAr: 'تنفيذ مهام الكود الموثقة مهمة واحدة في كل مرة',
    officialUrl: 'https://code.claude.com/',
  },
  {
    slug: 'opencode',
    nameEn: 'OpenCode',
    nameAr: 'أوبن كود',
    vendor: 'SST (مفتوح المصدر)',
    category: 'cli-agent',
    categoryAr: 'وكيل طرفية CLI',
    platform: 'طرفية (macOS / Linux / Windows + WSL)',
    pricingAr: 'الأداة مجانية — تدفع لمزود الموديل فقط',
    freeOfferAr: 'مجاني كبرنامج؛ التكلفة حسب مفتاح API الذي تربطه',
    install: 'npm install -g opencode-ai',
    strengths: ['مفتوح المصدر ويعمل مع أي مزود (Anthropic / OpenAI / Gemini / OpenRouter / Ollama)', 'ملف إعداد واحد ويدعم MCP والأوامر المخصصة', 'خفيف ومناسب لأجهزة الطلاب'],
    limits: ['تحتاج مفتاح API خاصا بك', 'إعداد المزود الأول قد يربك المبتدئ'],
    bestForAr: 'وكيل طرفية مجاني تربطه بأرخص موديل متاح لك',
    officialUrl: 'https://opencode.ai/',
  },
  {
    slug: 'kimi-coding',
    nameEn: 'Kimi for Coding (K2)',
    nameAr: 'كيمي للبرمجة',
    vendor: 'Moonshot AI',
    category: 'free-tier',
    categoryAr: 'مجاني / تجريبي',
    platform: 'ويب + kimi-cli طرفية + API',
    pricingAr: 'طبقة مجانية للتجربة + API مدفوع حسب الاستخدام',
    freeOfferAr: 'تجربة مجانية بحدود استخدام — تحقق من صفحة Moonshot',
    install: 'pip install kimi-cli',
    strengths: ['نموذج K2 قوي في البرمجة الوكيلية وسياق طويل', 'kimi-cli مفتوح المصدر ويعمل من الطرفية', 'خيار مجاني عملي قبل أي اشتراك'],
    limits: ['الحدود المجانية تتغير باستمرار', 'التوثيق الإنجليزي/الصيني أغنى من العربي'],
    bestForAr: 'التجربة المجانية الأولى لوكيل برمجي',
    officialUrl: 'https://www.moonshot.ai/',
  },
  {
    slug: 'cline',
    nameEn: 'Cline',
    nameAr: 'كلاين',
    vendor: 'Cline (مفتوح المصدر)',
    category: 'vscode-extension',
    categoryAr: 'إضافة VS Code',
    platform: 'إضافة VS Code / VS Codium',
    pricingAr: 'الإضافة مجانية — تدفع لمزود الـ API الذي تختاره',
    freeOfferAr: 'مجانية كإضافة؛ اربطها بمزود له طبقة مجانية',
    install: 'ext install saoudrizwan.claude-dev',
    strengths: ['يعمل داخل محررك دون مغادرة VS Code', 'يقبل أي API: Anthropic وOpenAI وGemini وOpenRouter وOllama', 'وضعا Plan وAct يفرضان المراجعة قبل التنفيذ'],
    limits: ['جودة الناتج = جودة الموديل الذي تربطه', 'راجع صلاحيات الأوامر قبل التفعيل'],
    bestForAr: 'طالب VS Code يريد وكيلا مجانيا بمفتاح Gemini المجاني',
    officialUrl: 'https://cline.bot/',
  },
  {
    slug: 'roo-code',
    nameEn: 'Roo Code',
    nameAr: 'رو كود',
    vendor: 'Roo (مفتوح المصدر)',
    category: 'vscode-extension',
    categoryAr: 'إضافة VS Code',
    platform: 'إضافة VS Code سابقة',
    pricingAr: 'لا توجد خطة نشطة من Roo Code.',
    freeOfferAr: 'لا يوجد عرض نشط من Roo Code.',
    setupNotice: {
      kind: 'retired',
      text: 'أوقف المشروع إضافة VS Code وخدماته في 15 مايو 2026، وأرشف مستودع الإضافة. أبقينا البطاقة لفهم الدروس القديمة، لا للتثبيت.',
      sourceUrl: 'https://github.com/RooCodeInc/Roo-Code-Docs/blob/main/docs/sunset.md',
    },
    strengths: ['كان يتيح التبديل بين أوضاع التخطيط والتنفيذ والمراجعة.'],
    limits: ['لا يُستخدم لإعداد جديد.'],
    bestForAr: 'فهم الإشارات إلى Roo Code في الشروحات القديمة فقط.',
    officialUrl: 'https://github.com/RooCodeInc/Roo-Code-Docs/blob/main/docs/sunset.md',
  },
  {
    slug: 'aider',
    nameEn: 'Aider',
    nameAr: 'إيدر',
    vendor: 'مفتوح المصدر',
    category: 'cli-agent',
    categoryAr: 'وكيل طرفية CLI',
    platform: 'طرفية + Git',
    pricingAr: 'الأداة مجانية — تدفع لمزود الـ API',
    freeOfferAr: 'مجاني كبرنامج؛ يعمل مع مفاتيح مجانية عبر Gemini',
    install: 'pip install aider-chat',
    strengths: ['متخصص برمجة ثنائية مع Git: يفهم diff ويلتزم برسائل واضحة', 'يعمل مع عشرات المزودين وخرائط المستودعات الكبيرة', 'مثالي لمنهج commit واحد لكل مهمة'],
    limits: ['واجهة طرفية فقط', 'يحتاج إعداد Git ومفتاح API مسبقا'],
    bestForAr: 'تنفيذ مهام Frontend مع انضباط Git صارم',
    officialUrl: 'https://aider.chat/',
  },
  {
    slug: 'manus',
    nameEn: 'Manus',
    nameAr: 'مانوس',
    vendor: 'Butterfly Effect',
    category: 'autonomous-agent',
    categoryAr: 'وكيل مستقل',
    platform: 'ويب (مستقل، يعمل في السحابة)',
    pricingAr: 'اشتراك شهري + رصيد مهام',
    freeOfferAr: 'رصيد تجريبي محدود يكفي مهام صغيرة فقط',
    install: 'لا تثبيت — سجل من الموقع وابدأ من المتصفح',
    strengths: ['وكيل مستقل: يتصفح الويب ويشغل أدوات ويسلم ملفات', 'ممتاز لمهام البحث والتقارير وتحليل البيانات', 'يعمل دون إعداد بيئة محلية'],
    limits: ['ليس وكيل كود محليا — لا يحرر مشروعك مباشرة', 'الرصيد المجاني ينفد بسرعة', 'راجع مخرجاته مقابل PRD قبل الاعتماد'],
    bestForAr: 'أبحاث السوق والمقارنات والتقارير — وليس كود المشروع',
    officialUrl: 'https://manus.ai/',
  },
  {
    slug: 'cursor',
    nameEn: 'Cursor',
    nameAr: 'كرسر',
    vendor: 'Anysphere',
    category: 'ide-agent',
    categoryAr: 'بيئة IDE',
    platform: 'IDE مبني على VS Code',
    pricingAr: 'اشتراك Pro شهري + باقات API',
    freeOfferAr: 'خطة Hobby مجانية محدودة + تجربة Pro قصيرة',
    install: 'حمل المثبت من الموقع الرسمي',
    strengths: ['تكامل عميق: Tab وإكمال وAgent يقرأ كامل المشروع', 'وضع Composer ينفذ مهام متعددة الملفات', 'الأسهل للمبتدئ القادم من VS Code'],
    limits: ['اشتراك مدفوع للاستخدام الجاد', 'بيئة مغلقة نسبيا مقارنة بالإضافات المفتوحة'],
    bestForAr: 'من يريد بيئة جاهزة دون إعداد إضافات ومفاتيح',
    officialUrl: 'https://cursor.com/',
  },
  {
    slug: 'copilot',
    nameEn: 'GitHub Copilot',
    nameAr: 'كوبايلوت',
    vendor: 'GitHub / Microsoft',
    category: 'ide-agent',
    categoryAr: 'بيئة IDE',
    platform: 'VS Code وJetBrains وNeovim + CLI',
    pricingAr: 'اشتراك شهري — مجاني للطلاب الموثقين',
    freeOfferAr: 'مجاني للطلاب عبر GitHub Education + خطة مجانية محدودة',
    install: 'ext install github.copilot',
    strengths: ['الأوسع توافقا مع المحررات وسير GitHub', 'وضع الوكيل ينفذ مهام متعددة الخطوات', 'مجاني تماما للطالب الجامعي الموثق'],
    limits: ['الطبقة المجانية العامة محدودة', 'جودة الوكيل تعتمد على الموديل خلفه'],
    bestForAr: 'أي طالب جامعي — فعّل التحقق التعليمي واحصل عليه مجانا',
    officialUrl: 'https://github.com/features/copilot',
  },
  {
    slug: 'antigravity-gemini',
    nameEn: 'Antigravity CLI / IDE',
    nameAr: 'أنتي جرافيتي',
    vendor: 'Google',
    category: 'ide-agent',
    categoryAr: 'بيئة IDE وطرفية',
    platform: 'واجهة تطوير ووكيل طرفية مستقل',
    pricingAr: 'راجع خطط Google وأهلية حسابك قبل الاستخدام.',
    freeOfferAr: 'لا تفترض وجود حصة مجانية لحسابك؛ تحقّق من الخطط الحالية.',
    setupNotice: {
      kind: 'migration',
      text: 'إذا كان الشرح القديم يطلب Gemini CLI، استخدم دليل Antigravity CLI للأفراد. أوقفت Google مسار Gemini CLI للحسابات الفردية المجانية وGoogle AI Pro وUltra في 18 يونيو 2026؛ تراخيص المؤسسات ومفاتيح API المدفوعة لها مسارات منفصلة.',
      sourceUrl: 'https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/',
    },
    strengths: ['تستطيع العمل من الطرفية دون تثبيت بيئة IDE كاملة.', 'خيار تنفيذ ضمن مسار Google بعد تجهيز مخرجات التصميم في Stitch.'],
    limits: ['التوفر والحصة يعتمدان على الحساب والخطة.', 'طريقة الإعداد تعتمد على نظام التشغيل.'],
    bestForAr: 'من يريد تجربة وكيل Google بعد مراجعة وثائق نظامه وأهلية حسابه.',
    officialUrl: 'https://antigravity.google/docs/getting-started/?tab=cli&app=antigravity',
  },
  {
    slug: 'continue-dev',
    nameEn: 'Continue',
    nameAr: 'كونتينيو',
    vendor: 'مفتوح المصدر',
    category: 'vscode-extension',
    categoryAr: 'إضافة VS Code',
    platform: 'VS Code وJetBrains',
    pricingAr: 'مجانية ومفتوحة المصدر بالكامل',
    freeOfferAr: 'مجانية 100% — اربطها بأي مزود مجاني أو Ollama',
    install: 'ext install continue.continue',
    strengths: ['مجانية ومفتوحة المصدر بلا أي اشتراك', 'تعمل مع النماذج المحلية (Ollama) لخصوصية كاملة', 'خفيفة ومناسبة للأجهزة الضعيفة'],
    limits: ['قدرات الوكيل أبسط من Cline وRoo', 'النماذج المحلية أبطأ في المهام المعقدة'],
    bestForAr: 'الخصوصية الكاملة أو الأجهزة الضعيفة مع نموذج محلي',
    officialUrl: 'https://continue.dev/',
  },
  {
    slug: 'qwen-code',
    nameEn: 'Qwen Code / Qwen Max',
    nameAr: 'كوين للبرمجة',
    vendor: 'Alibaba Qwen',
    category: 'free-tier',
    categoryAr: 'مجاني / تجريبي',
    platform: 'طرفية Qwen Code + API متوافق مع OpenAI',
    pricingAr: 'طبقة مجانية + API من الأرخص في السوق',
    freeOfferAr: 'حصة مجانية يومية سخية للمطورين الأفراد',
    install: 'npm install -g @qwen-code/qwen-code',
    strengths: ['قوي في البرمجة بين النماذج المفتوحة', 'سياق طويل وأداء عربي مقبول', 'API متوافق مع أدوات OpenAI — سهل الربط مع Cline وAider'],
    limits: ['الحصة المجانية قد تتقلب حسب المنطقة', 'المراجعة البشرية إلزامية'],
    bestForAr: 'بديل مجاني/رخيص يربط مع Cline أو Aider',
    officialUrl: 'https://chat.qwen.ai/',
  },
  {
    slug: 'deepseek',
    nameEn: 'DeepSeek (V3 + R1)',
    nameAr: 'ديب سيك',
    vendor: 'DeepSeek',
    category: 'free-tier',
    categoryAr: 'مجاني / تجريبي',
    platform: 'ويب + API رخيص + نماذج مفتوحة',
    pricingAr: 'ويب مجاني + API من الأرخص عالميا',
    freeOfferAr: 'الدردشة على الموقع مجانية بالكامل بما فيها R1',
    install: 'لا تثبيت — استخدم الموقع أو اربط API مع Cline/Aider',
    strengths: ['نموذج الاستدلال R1 مجاني وقوي في المراجعة النقدية', 'أسعار API زهيدة تناسب الطلاب', 'أوزان مفتوحة قابلة للتشغيل محليا'],
    limits: ['السرعة تتذبذب في أوقات الذروة', 'لا ترفع أسرارا أو بيانات حساسة'],
    bestForAr: 'المراجعة النقدية للـ PRD والاستدلال المجاني',
    officialUrl: 'https://chat.deepseek.com/',
  },
];
