import { normalizeTechnicalSearch } from './searchUtils';

/** Match all query tokens, allowing differences in casing, punctuation and order. */
export function glossaryMatches(query: string, fields: readonly string[]) {
  const tokens = normalizeTechnicalSearch(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return true;
  const indexed = normalizeTechnicalSearch(fields.join(' '));
  return tokens.every(token => indexed.includes(token));
}
