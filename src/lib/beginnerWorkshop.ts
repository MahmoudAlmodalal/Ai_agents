import type { ProjectContext } from '@/src/data/projectPrompts';

export const BEGINNER_WORKSHOP_KEY = 'ai-agents:beginner-workshop:v1';
export const WORKSHOP_MARK_SCOPE = 'علامات التحقق بتبقى إذا عدّلت الفكرة أو التقنيات. إذا غيّرت المشروع أو شرطًا كان أساس الفحص، راجع العلامات المعنيّة وألغِ اللي ما عاد ينطبق.';
export const PROJECT_FIELD_LIMITS = { idea: 240, stack: 120, status: 600 } as const;
export const EMPTY_PROJECT_CONTEXT: ProjectContext = { idea: '', stack: '', status: '' };

export function readBeginnerWorkshop(raw: string | null, ids: readonly string[]) {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    if (!saved || typeof saved.context !== 'object' || !saved.context || Array.isArray(saved.context) || !Array.isArray(saved.completed)) return null;
    const field = (key: keyof ProjectContext) => typeof saved.context[key] === 'string'
      ? saved.context[key].slice(0, PROJECT_FIELD_LIMITS[key]) : '';
    return {
      context: { idea: field('idea'), stack: field('stack'), status: field('status') },
      completed: ids.filter(id => saved.completed.includes(id)),
    };
  } catch {
    return null;
  }
}

export function nextBeginnerStep(ids: readonly string[], completed: readonly string[]) {
  return ids.find(id => !completed.includes(id)) ?? null;
}
