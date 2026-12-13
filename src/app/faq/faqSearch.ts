import { normalizeTechnicalSearch } from '@/src/utils/searchUtils';
import { FAQ_GROUPS, FAQ_SEARCH_ALIASES } from './faqContent';

const fillers = new Set(['كيف', 'هل', 'شو', 'ايش', 'ممكن', 'بقدر', 'لو', 'عن']);
const index = FAQ_GROUPS.flatMap(group => group.questions.map(question => ({
  id: question.id,
  terms: normalizeTechnicalSearch([
    question.question,
    question.answer,
    question.label,
    ...(FAQ_SEARCH_ALIASES[question.id] ?? []),
  ].join(' ')),
})));

export function faqSearchTokens(query: string) {
  const tokens = normalizeTechnicalSearch(query).split(' ').filter(Boolean);
  const substantive = tokens.filter(token => !fillers.has(token));
  return substantive.length ? substantive : tokens;
}

export function faqMatches(query: string): ReadonlySet<string> {
  const tokens = faqSearchTokens(query);
  return new Set(index.filter(entry => tokens.every(token => entry.terms.includes(token))).map(entry => entry.id));
}
