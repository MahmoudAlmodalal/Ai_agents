import type { QuizAnswerOption } from '@/src/types/learning';

export type Question = {
  key: string;
  version: string;
  slug: string;
  title: string;
  objective: string;
  href: string;
  prompt: string;
  options: QuizAnswerOption[];
  correctOptionId: string;
  explanation: string;
};

export function selectQuestions(pool: Question[], filters: string[], seed: number, limit = 5): Question[] {
  const topics = new Set(filters);
  const items = [...new Map(pool.filter(q => topics.has(q.slug)).map(q => [q.key, q])).values()];
  let state = seed >>> 0;
  for (let i = items.length - 1; i > 0; i--) {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    const j = Math.floor((state / 4294967296) * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items.slice(0, Math.max(0, Math.min(5, Math.floor(limit))));
}
