// Server pages only. promptLibrary reads the original course document from disk.
import { launchSteps } from '@/src/data/launchPrompts';
import { getPromptLibraryRecord, PROMPT_LIBRARY } from '../promptLibrary';
import { getAllTopicSlugs } from '../topicRegistry';
import { categories, variablePattern, type StudioRecord, type StudioTemplate } from './template';

const stages = new Map(launchSteps('static').map(step => [step.id, step.title]));
const lessons = new Set(getAllTopicSlugs());
const normalize = (text: string) => text.trim().replace(/\s+/gu, ' ');
const originals = new Set(PROMPT_LIBRARY.map(prompt => normalize(prompt.body)));

export function buildStudioCatalog(templates: readonly StudioTemplate[]): StudioRecord[] {
  const ids = new Set<string>();
  const texts = new Set<string>();
  return templates.map(template => {
    const { id, version, category, stage, goal, fields, constraints, output, check, source } = template;
    function reject(reason: string): never {
      throw new Error(`قالب الاستوديو ${id} — ${reason}`);
    }
    if (!/^[a-z][a-z0-9-]*$/.test(id) || ids.has(id)) reject('اختر معرّفًا فريدًا');
    ids.add(id);
    const stageTitle = stages.get(stage);
    if (!stageTitle || !Object.hasOwn(categories, category) ||
      !Number.isSafeInteger(version) || version < 1 ||
      [goal, constraints, output, check, source].some(value => !value?.trim())) reject('أكمل بيانات القالب');
    if (!template.lessons.length || template.lessons.some(slug => !lessons.has(slug))) reject('حدّد درسًا صالحًا');
    if (('sourceSlug' in template) === ('body' in template)) reject('اختر نصًا أو مرجعًا واحدًا');
    const reference = 'sourceSlug' in template ? getPromptLibraryRecord(template.sourceSlug) : null;
    const body = reference ? reference.body : template.body;
    if (!body?.trim()) reject('تحقّق من النص أو مرجع المصدر');
    const normalized = normalize(body);
    if (!reference && originals.has(normalized)) reject('اربط النص الموجود بمرجعه');
    if (texts.has(normalized)) reject('احذف النص المكرّر');
    texts.add(normalized);

    const keys = new Set(fields.map(field => field.key));
    const tokens = new Set(Array.from(body.matchAll(variablePattern), match => match[1]));
    if (fields.length !== keys.size || fields.some(field => !field.label?.trim() || typeof field.required !== 'boolean') ||
      /\{\{|\}\}/.test(body.replace(variablePattern, '')) ||
      keys.size !== tokens.size || [...tokens].some(key => !keys.has(key))) reject('طابق المتغيرات مع الحقول المعلنة');

    return {
      id, version, category, stage, stageTitle, goal, constraints, body, output, check,
      ...(template.example && { example: template.example }),
      fields: fields.map(({ key, label, required }) => ({ key, label, required })),
      lessons: [...template.lessons], source, sourceHref: reference ? '/prompts/' + reference.slug : null,
    };
  });
}
