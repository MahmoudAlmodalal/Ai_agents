/**
 * Normalizes Arabic text by removing diacritics, tatweel, and unifying similar characters
 */
export function normalizeArabic(text: string): string {
  if (!text) return '';
  return text
    .normalize('NFKD')
    .toLowerCase()
    // Remove Arabic diacritics (tashkeel) and tatweel (\u0640)
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    // Normalize Alef variations (أ, إ, آ, ٱ -> ا)
    .replace(/[أإآٱ]/g, 'ا')
    // Normalize Taa Marbuta (ة -> ه)
    .replace(/ة/g, 'ه')
    // Normalize Yaa (ى -> ي)
    .replace(/ى/g, 'ي')
    // Remove extra whitespaces
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeTechnicalSearch(value: string) {
  return normalizeArabic(value)
    .replace(/\b(?:[a-z]\.)+[a-z]\b\.?/g, acronym => acronym.replace(/\./g, ''))
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function normalizeTopicNumber(value: string) {
  if (!/^[0-9٠-٩۰-۹]+$/.test(value)) return null;
  return value.replace(/[٠-٩]/g, (digit) => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit).toString())
    .replace(/[۰-۹]/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit).toString())
    .replace(/^0+(?=\d)/, '');
}

// Explicit lookups are separate from a textual search for a year, status code, etc.
export function parseTopicNumberQuery(query: string): string | null {
  const digits = normalizeArabic(query).match(
    /^(?:#\s*|(?:درس|موضوع|lesson|topic)(?:\s+رقم)?[\s:]*)((?:[0-9٠-٩۰-۹])+)$/
  )?.[1];
  return digits ? normalizeTopicNumber(digits) : null;
}

/** Recognize only explicit lecture wording; bare or core topic numbers stay separate. */
export function parseProductionLectureNumber(query: string): string | null {
  const digits = normalizeArabic(query).match(/^(?:محاضره|lecture)(?:\s+رقم)?[\s:#]*([0-9٠-٩۰-۹]+)$/)?.[1];
  return digits ? normalizeTopicNumber(digits) : null;
}

export function buildTopicSearchFields(fields: readonly string[]) {
  return fields.map(field => ({ raw: normalizeArabic(field), technical: normalizeTechnicalSearch(field) }));
}

export function topicMatches(query: string, fields: ReturnType<typeof buildTopicSearchFields>) {
  const raw = normalizeArabic(query);
  if (!raw) return true;
  const technical = normalizeTechnicalSearch(query);
  return fields.some(field => field.raw.includes(raw) || Boolean(technical && field.technical.includes(technical)));
}

/** Prefer explicit topic identities without hiding or reranking other matches. */
export function prioritizeExactTopicMatches<T extends { title: string; slug: string }>(
  query: string,
  matches: readonly T[],
): readonly T[] {
  const normalized = normalizeTechnicalSearch(query);
  if (!normalized) return matches;
  const exact: T[] = [];
  const other: T[] = [];
  for (const topic of matches) {
    const group = normalizeTechnicalSearch(topic.title) === normalized ||
      normalizeTechnicalSearch(topic.slug) === normalized ? exact : other;
    group.push(topic);
  }
  return exact.length ? [...exact, ...other] : matches;
}

/**
 * Strips HTML tags to extract searchable raw text
 */
export function stripHtml(html: string): string {
  if (!html) return '';
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Calculates estimated reading time in minutes based on word count
 * (Default ~180 words per minute for technical Arabic/English content)
 */
export function calculateReadingTime(htmlContent: string, wordsPerMinute = 180): number {
  const text = stripHtml(htmlContent);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / wordsPerMinute));
}

/**
 * Formats reading time in natural Arabic
 */
export function formatReadingTime(minutes: number): string {
  if (minutes === 1) return 'دقيقة واحدة';
  if (minutes === 2) return 'دقيقتان';
  if (minutes >= 3 && minutes <= 10) return `${minutes} دقائق`;
  return `${minutes} دقيقة`;
}

/**
 * Extracts a contextual snippet around the matching keyword
 */
export function extractSnippet(text: string, query: string, maxLength = 160): string | undefined {
  if (!query || !query.trim()) return undefined;
  const normText = normalizeArabic(text);
  const normQuery = normalizeArabic(query);
  const index = normText.indexOf(normQuery);
  if (index === -1) return undefined;

  const start = Math.max(0, index - 50);
  const end = Math.min(text.length, index + normQuery.length + 90);
  let snippet = text.slice(start, end).trim();

  if (start > 0) snippet = '...' + snippet;
  if (end < text.length) snippet = snippet + '...';

  return snippet;
}
