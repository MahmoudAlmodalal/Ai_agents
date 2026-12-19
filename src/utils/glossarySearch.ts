import { normalizeTechnicalSearch } from './searchUtils';

/** Match all query tokens, allowing differences in casing, punctuation and order. */
export function glossaryMatches(query: string, fields: readonly string[]) {
  const tokens = normalizeTechnicalSearch(query).split(' ').filter(Boolean);
  if (tokens.length === 0) return true;
  const indexed = normalizeTechnicalSearch(fields.join(' '));
  return tokens.every(token => indexed.includes(token));
}

/** An exact name is stronger evidence than a mention inside a definition. */
export function glossaryExactName(query: string, names: readonly string[]) {
  const normalized = normalizeTechnicalSearch(query);
  return normalized.length > 0 && names.some(name => normalizeTechnicalSearch(name) === normalized);
}
