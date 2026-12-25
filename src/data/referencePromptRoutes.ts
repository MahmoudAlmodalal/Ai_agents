import { REFERENCE_TEMPLATES } from './reference-templates';

type ReferenceId = typeof REFERENCE_TEMPLATES[number]['id'];

// Reviewed, explicit pairings. Same topic alone is not sufficient to infer a
// prompt, and a reference outline does not become a complete template.
export const REFERENCE_PROMPT_ROUTES = [
  { referenceId: 'project-brief', promptSlug: 'prompt-01-grill-me-product-discovery', guidance: 'استخدم المقابلة لتوضيح المشكلة والجمهور قبل كتابة الملخص بنفسك؛ جواب الوكيل مش اعتماد للنطاق.' },
  { referenceId: 'decision-log', promptSlug: 'prompt-01-grill-me-product-discovery', guidance: 'سجّل إجابات صاحب القرار والأسئلة المفتوحة بعد كل سؤال. البرومبت للمقابلة، مش ملف سجل جاهز.' },
  { referenceId: 'prd', promptSlug: 'prompt-02-generate-prd-after-grill-me', guidance: 'بعد توثيق القرارات المعتمدة، استخدم توليد مسودة PRD وراجعها. هذه البطاقة لا تحتوي الأقسام السبعة والعشرين كاملة.' },
  { referenceId: 'requirements-review', promptSlug: 'prompt-03-prd-review', guidance: 'راجع مسودة PRD موجودة وحدّد موضع كل مشكلة ومصدرها؛ لا تستخدم المراجعة كتفويض لتعديل النص تلقائيًا.' },
  { referenceId: 'user-flow', promptSlug: 'prompt-05-user-flow', guidance: 'ابدأ برحلة من PRD المعتمد، وراجع فروع النجاح والفشل دون اختراع قواعد.' },
  { referenceId: 'domain-model', promptSlug: 'prompt-06-conceptual-domain-model-not-uml', guidance: 'استخرج مفاهيم المجال من المتطلبات؛ لا تحوّلها إلى جداول أو كلاسات في هذه الخطوة.' },
  { referenceId: 'use-case', promptSlug: 'prompt-07-use-case-diagram', guidance: 'استخرج الأدوار والأهداف من المصادر المعتمدة، واترك صلاحيات غير محسومة كأسئلة.' },
  { referenceId: 'sequence', promptSlug: 'prompt-09-sequence-diagram', guidance: 'اختَر سيناريو محددًا من Use Case، واربط الرسائل بالمشاركين الموثقين؛ الرسم مش اختبار تنفيذ.' },
  { referenceId: 'erd-review', promptSlug: 'prompt-13-database-quality-review', guidance: 'راجع ERD وDBML موجودين مقابل PRD؛ هذا برومبت تدقيق، وليس توليد مخطط جديد أو تنفيذ ترحيل.' },
  { referenceId: 'screen-inventory', promptSlug: 'prompt-15-ux-blueprint-screen-inventory', guidance: 'انطلق من PRD ومتطلبات تجربة المستخدم؛ راجع معرّف ودور وحالات كل شاشة قبل اعتماد الجرد.' },
  { referenceId: 'design-md', promptSlug: 'prompt-23-extract-design-md-from-stitch', guidance: 'استخرج القيم من مرجع تصميم معتمد ومتاح أو صادرات مقدّمة؛ لا تدّعِ اتصال Stitch إذا استخدمت ملفًا يدويًا.' },
  { referenceId: 'frontend-plan', promptSlug: 'prompt-24-frontend-only-next-js-plan', guidance: 'استخدم الجرد والتصميم والعقود لتخطيط واجهة مستقلة؛ الناتج خطة تحتاج مراجعة قبل التنفيذ.' },
  { referenceId: 'task', promptSlug: 'prompt-28-spec-kit-per-feature', guidance: 'استخدم مواصفات وخطة ومهام ميزة واحدة لتحويلها لبطاقة صغيرة؛ لا تمنح الوكيل إذنًا لتنفيذ كل المهام.' },
  { referenceId: 'qa-checklist', promptSlug: 'prompt-29-final-frontend-qa', guidance: 'هذا البرومبت يفحص الواجهة فقط. استخدم القائمة لفصل أدلة الواجهة عن فحوص API والتخزين والصلاحيات؛ لا تسمّي نجاح الواجهة فحصًا متكاملًا.' },
] as const satisfies readonly { referenceId: ReferenceId; promptSlug: string; guidance: string }[];

export function referencePromptRoute(id: ReferenceId) {
  return REFERENCE_PROMPT_ROUTES.find(route => route.referenceId === id);
}

export function referencesForPrompt(slug: string) {
  return REFERENCE_PROMPT_ROUTES.filter(route => route.promptSlug === slug).map(route => ({
    ...route,
    template: REFERENCE_TEMPLATES.find(template => template.id === route.referenceId)!,
  }));
}

// The export's public shape lacks the id. Require both the exact canonical name
// and topic, with no fuzzy fallback, before pointing to an included prompt.
export function referencePromptRouteForOutline(outline: { name: string; topic: string }) {
  const template = REFERENCE_TEMPLATES.find(item => item.name === outline.name && item.topic === outline.topic);
  return template ? referencePromptRoute(template.id) : undefined;
}
