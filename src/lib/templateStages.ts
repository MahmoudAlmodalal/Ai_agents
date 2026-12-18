import { REFERENCE_TEMPLATES } from '@/src/data/reference-templates';
import { normalizeTechnicalSearch, normalizeTopicNumber } from '@/src/utils/searchUtils';

type ReferenceTemplate = typeof REFERENCE_TEMPLATES[number];

export const TEMPLATE_STAGES = [
  {
    id: 'template-discovery',
    title: 'الفكرة والمتطلبات',
    cue: 'عندك فكرة ولسه عم تحدد المشكلة والنطاق؟',
    firstStep: 'ابدأ بملخص المشروع: اكتب من عنده المشكلة وما أول نتيجة مفيدة يحتاجها. بعد ما توثق قراراتك، استخدم مرجع المتطلبات.',
  },
  {
    id: 'template-modeling',
    title: 'رحلة المستخدم ونمذجة النظام',
    cue: 'المتطلبات واضحة وبدك ترسم كيف النظام يشتغل؟',
    firstStep: 'ابدأ برحلة مستخدم واحدة. ارسم المسار الناجح وحالة فشل واحدة قبل تفصيل الأدوار والرسائل والجداول.',
  },
  {
    id: 'template-interface',
    title: 'الشاشات والتصميم',
    cue: 'حددت الرحلة وبدك تعرف شو لازم يظهر على الشاشة؟',
    firstStep: 'ابدأ بجرد الشاشات: اربط كل شاشة بدور وهدف. استخدم مرجع DESIGN.md لتوثيق قواعد التصميم بعد اعتمادها.',
  },
  {
    id: 'template-build',
    title: 'التنفيذ والمراجعة',
    cue: 'الشاشات معروفة وبدك تحوّلها لمهام قابلة للفحص؟',
    firstStep: 'ابدأ بخطة الواجهة، ثم اختر مهمة صغيرة واكتب كيف تتحقق من انتهائها. استخدم قائمة الجودة على نسخة قابلة للتشغيل.',
  },
] as const;

type TemplateStageId = typeof TEMPLATE_STAGES[number]['id'];

const STAGE_BY_TOPIC = {
  'project-idea-mvp': 'template-discovery',
  'discovery-grill-me': 'template-discovery',
  'prd-specification': 'template-discovery',
  'user-flow-modeling': 'template-modeling',
  'conceptual-domain-model': 'template-modeling',
  'use-case-diagram': 'template-modeling',
  'sequence-diagram-modeling': 'template-modeling',
  'relational-erd-design': 'template-modeling',
  'screen-inventory': 'template-interface',
  'design-md-spec': 'template-interface',
  'frontend-architecture-planning': 'template-build',
  'frontend-incremental-implementation': 'template-build',
  'integrated-project-qa': 'template-build',
} as const satisfies Record<ReferenceTemplate['topic'], TemplateStageId>;

export const REFERENCE_TEMPLATE_GROUPS = TEMPLATE_STAGES.map((stage) => ({
  ...stage,
  templates: REFERENCE_TEMPLATES.filter((template) => STAGE_BY_TOPIC[template.topic] === stage.id),
}));

const REFERENCE_ALIASES: Partial<Record<ReferenceTemplate['id'], readonly string[]>> = {
  'project-brief': ['ملخص المشروع', 'فكرة المشروع'],
  'decision-log': ['سجل القرارات', 'قرارات المقابلة'],
  prd: ['متطلبات المنتج', 'وثيقة المنتج'],
  'requirements-review': ['تدقيق المتطلبات', 'قائمة مراجعة المتطلبات'],
  'user-flow': ['رحلة المستخدم', 'تدفق المستخدم'],
  'domain-model': ['النموذج المفاهيمي', 'نموذج المجال'],
  'use-case': ['حالات الاستخدام'],
  sequence: ['مخطط التسلسل', 'تتابع الرسائل'],
  'erd-review': ['مراجعة المخطط العلائقي', 'الكيانات والعلاقات'],
  'screen-inventory': ['جرد الشاشات', 'حصر الشاشات'],
  'design-md': ['قواعد التصميم', 'نظام التصميم'],
  'frontend-plan': ['خطة الواجهة'],
  task: ['وصف مهمة', 'مهمة صغيرة'],
  'qa-checklist': ['قائمة الجودة', 'فحص الجودة'],
};

function normalizeReferenceQuery(value: string) {
  return normalizeTechnicalSearch(value).replace(/[٠-٩۰-۹]/g, digit => normalizeTopicNumber(digit) ?? digit);
}

const filenameWrappers = [
  ['`', '`'], ['"', '"'], ["'", "'"], ['«', '»'], ['“', '”'], ['‘', '’'],
] as const;

function trimFilenameEdges(value: string) {
  // RTL prose can wrap an LTR name with direction marks. Never remove
  // characters inside a name: only the edges of the pasted value or quote.
  return value.replace(/^[\s\u061c\u200e\u200f\u2066-\u2069]+|[\s\u061c\u200e\u200f\u2066-\u2069]+$/gu, '');
}

export function normalizePastedTemplateFilename(query: string): string | null {
  let value = trimFilenameEdges(query);
  // Sentence punctuation may follow a quoted name copied from prose.
  // Only ignore it if the remaining value has a matching quote pair.
  const quoted = trimFilenameEdges(value.replace(/[.,،؛;؟?!]+$/u, ''));
  const pair = filenameWrappers.find(([opening, closing]) =>
    quoted.length >= 2 && quoted.startsWith(opening) && quoted.endsWith(closing));
  if (pair) value = trimFilenameEdges(quoted.slice(1, -1));
  // This is only for matching authored filenames, never for parsing
  // URLs or arbitrary file paths as destinations.
  return /^[a-z0-9_./-]+$/i.test(value) ? value.toLowerCase() : null;
}

export function referenceCardId(id: ReferenceTemplate['id']) {
  return `reference-${id}`;
}

const referenceIndex = REFERENCE_TEMPLATE_GROUPS.flatMap(group => group.templates.map(template => {
  const names = normalizeReferenceQuery([template.name, ...(REFERENCE_ALIASES[template.id] ?? [])].join(' '));
  return {
    id: template.id,
    name: template.name,
    stage: group.title,
    names,
    all: [names, normalizeReferenceQuery(`${template.fields} ${template.output}`)].join(' '),
  };
}));

export function findReferenceTemplates(query: string) {
  const normalized = normalizeReferenceQuery(query);
  if (!normalized) return [];
  const terms = normalized.split(' ');
  return referenceIndex
    .filter(entry => terms.every(term => entry.all.includes(term)))
    .sort((left, right) => Number(terms.every(term => right.names.includes(term))) - Number(terms.every(term => left.names.includes(term))));
}
