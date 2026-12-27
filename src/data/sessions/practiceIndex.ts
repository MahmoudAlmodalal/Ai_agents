// Keep lesson prose out of the home search bundle. Zero is the introduction.
export const PRACTICE_INDEX = [
  { after: 0, slug: 'ai-project-plan', title: 'كيف تستعين بالذكاء الاصطناعي في مشروعك؟', keywords: 'AI خطة استخدام الذكاء الاصطناعي مسؤوليات الطالب' },
  { after: 2, slug: 'user-interviews', title: 'اختبر فكرة مشروعك بمقابلة مستخدم', keywords: 'التحقق من الفكرة مقابلة احتياجات المستخدم user research' },
  { after: 4, slug: 'user-stories', title: 'من المتطلبات إلى قصص المستخدم والمهام', keywords: 'User Stories acceptance criteria backlog معايير القبول' },
  { after: 17, slug: 'diagram-trace', title: 'اربط المخططات واكتشف التناقضات', keywords: 'مصفوفة التتبع UML ERD traceability' },
  { after: 23, slug: 'usability-test', title: 'اختبار سهولة استخدام النموذج الأولي', keywords: 'usability testing UX اختبار قابلية الاستخدام' },
  { after: 24, slug: 'agent-prompts', title: 'هندسة البرومبتات لوكلاء البرمجة', keywords: 'prompt engineering تعليمات الوكيل برومبت' },
  { after: 26, slug: 'agent-context', title: 'هندسة السياق وكتابة AGENTS.md', keywords: 'context engineering قواعد المشروع' },
  { after: 27, slug: 'tool-agent', title: 'بناء وكيل محلي يستدعي الأدوات', keywords: 'AI agent tool calling Python وكيل الذكاء الاصطناعي' },
  { after: 33, slug: 'first-screen', title: 'تجهيز بيئة التطوير وبناء أول شاشة', keywords: 'Next.js React npm TypeScript' },
  { after: 37, slug: 'debug-with-ai', title: 'تصحيح الأخطاء بمساعدة الذكاء الاصطناعي', keywords: 'debugging regression اختبار الانحدار' },
  { after: 45, slug: 'full-stack-feature', title: 'ميزة كاملة من قاعدة البيانات إلى الواجهة', keywords: 'full stack API SQL SQLite Python تكامل' },
  { after: 49, slug: 'continuous-integration', title: 'التكامل المستمر باستخدام GitHub Actions', keywords: 'CI workflow YAML فحص آلي' },
] as const;

export type Practice = typeof PRACTICE_INDEX[number];
export function practicePath(lesson: Practice) {
  return '/learn/practice/' + lesson.slug;
}

export function practicesAt(number: string) {
  return PRACTICE_INDEX.filter(item => (item.after || 1) === Number(number));
}
