import { SHARED_TRAINING_RESOURCES, BORROWHUB_ACCEPTANCE_PACK_RESOURCE } from '@/src/data/sharedTrainingResources';
import { PRODUCTION_WORKSHEETS, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { PRODUCTION_CSV_SAMPLE_RESOURCES, productionCsvSampleAnchor } from '@/src/data/productionCsvSamples';
import { MODEL_COMPARISON_LINKS } from '@/src/data/modelComparisonResourceMeta';
import { PRODUCTION_SUPPLEMENT_CATALOG } from '@/src/data/productionSupplement';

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

function technicalFromNormalized(value: string) {
  return value
    .replace(/\b(?:[a-z]\.)+[a-z]\b\.?/g, acronym => acronym.replace(/\./g, ''))
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

export function normalizeTechnicalSearch(value: string) {
  return technicalFromNormalized(normalizeArabic(value));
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

/** The exercise/lab number refers to a canonical topic, never a production lecture. */
export function parseLocalLabNumberQuery(query: string): string | null {
  const digits = normalizeArabic(query).match(/^(?:مختبر|lab|تمرين|exercise)(?:\s+رقم)?[\s:#]*([0-9٠-٩۰-۹]+)$/)?.[1];
  return digits ? normalizeTopicNumber(digits) : null;
}

/** Recognize only explicit lecture wording; bare or core topic numbers stay separate. */
export function parseProductionLectureNumber(query: string): string | null {
  const digits = normalizeArabic(query).match(/^(?:محاضره|lecture)(?:\s+رقم)?[\s:#]*([0-9٠-٩۰-۹]+)$/)?.[1];
  return digits ? normalizeTopicNumber(digits) : null;
}

export function buildTopicSearchFields(fields: readonly string[]) {
  return fields.map(field => {
    const raw = normalizeArabic(field);
    return { raw, technical: technicalFromNormalized(raw) };
  });
}

/** A query is normalized once, even when matching many lessons. */
export function compileTopicMatcher(query: string) {
  const raw = normalizeArabic(query);
  const technical = technicalFromNormalized(raw);
  return (fields: ReturnType<typeof buildTopicSearchFields>) => !raw ||
    fields.some(field => field.raw.includes(raw) || Boolean(technical && field.technical.includes(technical)));
}

export function topicMatches(query: string, fields: ReturnType<typeof buildTopicSearchFields>) {
  return compileTopicMatcher(query)(fields);
}

const filenameWrappers = [
  ['`', '`'], ['"', '"'], ["'", "'"], ['«', '»'], ['“', '”'], ['‘', '’'],
] as const;

function trimFilenameEdges(value: string) {
  // RTL prose can wrap an LTR name with direction marks. Never remove
  // characters inside a name: only the edges of the pasted value or quote.
  return value.replace(/^[\s\u061c\u200e\u200f\u2066-\u2069]+|[\s\u061c\u200e\u200f\u2066-\u2069]+$/gu, '');
}

export function normalizePastedFilename(query: string): string | null {
  let value = trimFilenameEdges(query);
  // Sentence punctuation may follow a quoted name copied from prose.
  // Only ignore it if the remaining value has a matching quote pair.
  const quoted = trimFilenameEdges(value.replace(/[.,،؛;؟?!]+$/u, ''));
  const pair = filenameWrappers.find(([opening, closing]) =>
    quoted.length >= 2 && quoted.startsWith(opening) && quoted.endsWith(closing));
  if (pair) value = trimFilenameEdges(quoted.slice(1, -1));
  // This is only for matching indexed filenames, never for parsing
  // URLs or arbitrary file paths as destinations.
  return /^[a-z0-9_./-]+$/i.test(value) ? value.toLowerCase() : null;
}

/** Only the published supplementary filename or its exact archive path. */
export function matchProductionSupplementFilename(input: string) {
  const name = normalizePastedFilename(input);
  return PRODUCTION_SUPPLEMENT_CATALOG.find(({ resource }) => name === resource.filename || name === resource.path)?.lookup ?? null;
}

/** Exact general-purpose blank course file; never a saved-result claim. */
export function matchSharedTrainingResource(input: string) {
  const name = normalizePastedFilename(input);
  return SHARED_TRAINING_RESOURCES.find(item => name === item.filename || name === item.path) ?? null;
}

/** Only exact published worksheet names and their ZIP-relative paths.
 * These are blank lecture handouts, not project documents or a saved result. */
export function matchProductionWorksheetResource(input: string) {
  const name=normalizePastedFilename(input);
  const item=PRODUCTION_WORKSHEETS.find(worksheet=>name===worksheet.artifact||name==='resources/production-worksheets/'+worksheet.artifact);
  return item ? {filename:item.artifact,path:'resources/production-worksheets/'+item.artifact,href:productionWorksheetPath(item.lesson,item.id),title:'قالب محاضرة '+item.lesson+' · '+item.title,lesson:item.lesson,id:item.id} : null;
}

/** Exact authored synthetic CSV input; not a project output or learner record. */
export function matchProductionCsvResource(input: string) {
  const name=normalizePastedFilename(input);
  const sample=PRODUCTION_CSV_SAMPLE_RESOURCES.find(item=>name===item.filename||name===item.path);
  return sample ? {...sample,href:'/learn/production/18#'+productionCsvSampleAnchor(sample.filename)} : null;
}

// The published comparison input and blank worksheet are not saved learner records.
export function matchModelComparisonResource(input:string){
  const name=normalizePastedFilename(input);
  const item=MODEL_COMPARISON_LINKS.find(resource=>name===resource.filename||name===resource.path);
  return item ? {...item,title:item.scope==='synthetic-input-not-evaluation-results'?'مدخل مقارنة الأسئلة الأربعة':'قالب مقارنة الموديلات الفارغ'} : null;
}

/** Exact original case-study pack; distinct from the blank general resources. */
export function matchCaseStudyTrainingResource(input: string) {
  const name=normalizePastedFilename(input);
  const resource=BORROWHUB_ACCEPTANCE_PACK_RESOURCE;
  return name===resource.filename||name===resource.path ? resource : null;
}

/** Exact blank worksheet name or its exact archive path. Never infer a
 * filename from a partial slug, accept arbitrary local paths, or claim a
 * saved learner rating. The server projects only real authored worksheets.
 */
export function matchRubricWorksheetFilename<T extends { slug: string; number: string; title: string; rubricWorksheetFilename?: string }>(input: string, topics: readonly T[]) {
  const name = normalizePastedFilename(input);
  if (!name) return null;
  const matches = topics.flatMap(topic => {
    if (!/^[a-z0-9-]+$/.test(topic.slug) || !topic.rubricWorksheetFilename) return [];
    const filename = topic.rubricWorksheetFilename;
    if (filename !== 'rubric-evidence-' + topic.slug + '.md') return [];
    const path = 'course/topics/' + topic.slug + '/' + filename;
    return name === filename || name === path ? [{ filename, path, href: '/learn/' + topic.slug + '#' + READER_ANCHORS.rubric, title: 'ورقة دليل التقييم للموضوع ' + topic.number, topic }] : [];
  });
  return matches.length === 1 ? matches[0] : null;
}

/** Exact published printable rubric name or archive-relative path only.
 * The server projects names from authored criteria, not learner records. */
export function matchRubricPrintFilename<T extends { slug:string; number:string; title:string; rubricPrintFilename?:string }>(input:string,topics:readonly T[]){
  const name=normalizePastedFilename(input);
  if(!name)return null;
  const matches=topics.flatMap(topic=>{
    const filename=topic.rubricPrintFilename;
    if(!/^[a-z0-9-]+$/.test(topic.slug)||filename!=='rubric-evidence-'+topic.slug+'-print.html')return [];
    const path='course/topics/'+topic.slug+'/'+filename;
    return name===filename||name===path?[{filename,path,href:'/learn/'+topic.slug+'#'+READER_ANCHORS.rubricPrint,title:'نسخة الطباعة للموضوع '+topic.number,topic}]:[];
  });
  return matches.length===1?matches[0]:null;
}

/** Match only the unique published filename, not a pasted path or arbitrary URL. */
export function matchLabDownloadFilename<T extends { labDownloadFilename?: string; localLabAnchor?: string }>(input: string, topics: readonly T[]) {
  const name = normalizePastedFilename(input);
  if (!name || !/^[a-z0-9_-]+\.(?:py|mjs|cjs|html|sh|zip)$/.test(name)) return null;
  const matches = topics.filter(topic => topic.labDownloadFilename?.toLowerCase() === name
    && /^[a-z][a-z0-9_-]*$/.test(topic.localLabAnchor ?? ''));
  return matches.length === 1 ? matches[0] : null;
}

/** A diagram source is separate from a runnable programming lab. */
export function matchDiagramDownloadFilename<T extends { diagramDownloadFiles?: readonly { filename: string; anchor: string }[] }>(input: string, topics: readonly T[]) {
  const name = normalizePastedFilename(input);
  if (!name || !/^[a-z0-9_-]+\.(?:mmd|puml)$/.test(name)) return null;
  const matches = topics.flatMap(topic => (topic.diagramDownloadFiles ?? [])
    .filter(file => file.filename.toLowerCase() === name && /^[a-z][a-z0-9_-]*$/.test(file.anchor))
    .map(file => ({ topic, file })));
  return matches.length === 1 ? matches[0] : null;
}

/** An opted-in supplementary source, not a core lab or project output.
 * Match only exact names or the archive path; never use the query as a URL. */
export function matchSupplementalExampleFilename<T extends { slug: string; supplementalExampleDownloadFiles?: readonly { filename: string; anchor: string }[] }>(input: string, topics: readonly T[]) {
  const name = normalizePastedFilename(input);
  if (!name) return null;
  const matches = topics.flatMap(topic => {
    if (!/^[a-z0-9-]+$/.test(topic.slug)) return [];
    return (topic.supplementalExampleDownloadFiles ?? [])
      .filter(file => /^[a-z0-9_-]+\.(?:py|mjs)$/.test(file.filename) && /^[a-z][a-z0-9_-]*$/.test(file.anchor))
      .filter(file => name === file.filename || name === 'course/topics/' + topic.slug + '/examples/' + file.filename)
      .map(file => ({ topic, file }));
  });
  return matches.length === 1 ? matches[0] : null;
}

/** Match a Markdown file explicitly named as an output, not an incidental mention in the lesson. */
export function matchingMarkdownOutput(name: string, outputs: readonly string[]) {
  if (!name.endsWith('.md')) return undefined;
  for (const output of outputs) {
    for (const match of output.matchAll(/(?:^|[^a-z0-9_./-])([a-z0-9_/-][a-z0-9_./-]*\.md)(?![a-z0-9_./-])/gi)) {
      const original = match[1];
      const path = original.toLowerCase();
      if (path === name || (!name.includes('/') && path.split('/').at(-1) === name)) return original;
    }
  }
  return undefined;
}

/** A pasted public lesson address is lookup text, never a navigation destination.
 * Decode only the single slug segment, discarding host, query, and fragment.
 */
export function parseCatalogLessonAddress(input: string): string | null {
  const segment = input.trim().match(/^(?:https?:\/\/[^/\s?#\\]+)?\/learn\/([a-z0-9%-]+)\/?(?:[?#][^\s]*)?$/i)?.[1];
  if (!segment) return null;
  try {
    const slug = decodeURIComponent(segment).toLowerCase();
    return /^[a-z0-9-]+$/.test(slug) ? slug : null;
  } catch {
    return null;
  }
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
