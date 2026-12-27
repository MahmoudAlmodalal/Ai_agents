// Import only from server pages or tests. promptLibrary reads the course files.
import { PRACTICE_INDEX, practicePath } from '@/src/data/sessions/practiceIndex';
import { PROMPT_LIBRARY } from './promptLibrary';
import { studioCategories, studioVariable, type StudioDefinition, type StudioTemplate } from './promptStudio';

const normalize = (body: string) => body.trim().replace(/\s+/gu, ' ');
const libraryBodies = new Set(PROMPT_LIBRARY.map(prompt => normalize(prompt.body)));

function validateVariables(template: StudioDefinition, body: string) {
  const keys = new Set<string>();
  const optional = new Set<string>();
  for (const field of template.fields) {
    const { key } = field;
    if (!/^[a-z][a-zA-Z0-9]*$/.test(key) || key === 'technology' || keys.has(key) ||
        !field.label.trim() || !field.hint.trim()) {
      throw new Error('Invalid field ' + key + ' in ' + template.id);
    }
    keys.add(key);
    if (!field.required) optional.add(key);
    if (field.required && !template.example.values[key]?.trim()) {
      throw new Error('Missing example value ' + key + ' in ' + template.id);
    }
  }

  if (keys.size === optional.size || Object.keys(template.example.values).some(key => !keys.has(key))) {
    throw new Error('Invalid example fields in ' + template.id);
  }

  const used = new Set<string>();
  for (const line of [template.context, body].join('\n').split('\n')) {
    const names = [...line.matchAll(studioVariable)].map(match => match[1]);
    if (/\{\{|\}\}/.test(line.replace(studioVariable, ''))) {
      throw new Error('Malformed variable in ' + template.id);
    }
    if (names.some(key => optional.has(key)) && new Set(names).size > 1) {
      throw new Error('Optional fields need separate lines in ' + template.id);
    }
    for (const key of names) {
      if (!keys.has(key)) throw new Error('Undeclared variable ' + key + ' in ' + template.id);
      used.add(key);
    }
  }
  if (keys.size !== used.size) throw new Error('Unused variable in ' + template.id);
}

export function buildStudioCatalog(definitions: readonly StudioDefinition[]): StudioTemplate[] {
  const ids = new Set<string>();
  const texts = new Set<string>();
  return definitions.map(definition => {
    const { id, lessonSlugs, sourceSlug, body: original, ...metadata } = definition;
    if (ids.has(id) || !/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('Invalid or duplicate id ' + id);
    ids.add(id);

    const { version, category, stage, goal, context, constraints, output, verification, example } = metadata;
    const fixed = [stage, goal, constraints, output, verification, example.expected, example.rejection, example.next];
    if (!Number.isSafeInteger(version) || version < 1 || !Object.hasOwn(studioCategories, category) ||
        !context.trim() || fixed.some(value => !value.trim() || /\{\{|\}\}/.test(value))) {
      throw new Error('Incomplete studio template ' + id);
    }

    if ((sourceSlug !== undefined) === (original !== undefined)) throw new Error('Choose one source for ' + id);
    const source = PROMPT_LIBRARY.find(prompt => prompt.slug === sourceSlug);
    const body = source?.body ?? original;
    if (!body?.trim()) throw new Error('Missing source for ' + id);
    const key = normalize(body);
    if (!source && libraryBodies.has(key)) throw new Error('Use sourceSlug to credit the library in ' + id);
    if (texts.has(key)) throw new Error('Duplicate studio text in ' + id);
    texts.add(key);

    validateVariables(definition, body);
    if (!lessonSlugs.length) throw new Error('Missing lesson in ' + id);
    const lessons = lessonSlugs.map(slug => {
      const lesson = PRACTICE_INDEX.find(item => item.slug === slug);
      if (!lesson) throw new Error('Unknown lesson ' + slug + ' in ' + id);
      return { title: lesson.title, href: practicePath(lesson) };
    });

    return {
      id, ...metadata, body, lessons,
      source: source
        ? { title: source.titleAr, href: '/prompts/' + source.slug }
        : { title: 'قالب أصلي لورشة الواجبات', href: '/prompts#studio-' + id },
    };
  });
}
