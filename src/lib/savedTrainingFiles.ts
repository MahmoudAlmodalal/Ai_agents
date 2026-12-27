import { codeFilenamesInHeader, isExampleCodeReference, isPartialExampleCodeReference, matchesIndexedExampleCodeName } from './exampleCodeFilename';
import { READER_ANCHORS, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';
import { normalizePastedFilename, matchRubricPrintFilename, normalizeTechnicalSearch } from '@/src/utils/searchUtils';

export type SavedTrainingFile = { filename: string; anchor: string; kind?: 'diagram' | 'rubric' | 'rubric-print' | 'supplemental-example' };
type SavedTrainingFileLink = SavedTrainingFile & { dataUrl: string };
export type SavedReaderExample = { anchor: string; label: string; codeFilenames?: string[] };

/** Accept only a canonical authored section address, not an arbitrary URL. */
export function savedExampleAddress(input: string, origin?: string) {
  const query = input.trim();
  const relative = origin && query.startsWith(origin + '/') ? query.slice(origin.length) : query;
  const match = relative.match(/^(?:\/learn\/)?([a-z0-9-]+)#([a-z][a-z0-9_-]*)$/);
  return match && !match[2].startsWith('reader-') ? { slug: match[1], anchor: match[2] } : null;
}

/** An explicit example-title search leaves existing lesson/file searches alone.
 * Only already verified cached heading labels are searchable. */
export function savedExampleTitleQuery(input: string): string[] | null {
  const match = input.trim().match(/^(?:مثال|example)\s*[:：](.*)$/i);
  if (!match) return null;
  const normalized = normalizeTechnicalSearch(match[1]);
  return normalized ? normalized.split(' ') : [];
}
export function matchSavedExampleTitles(terms: readonly string[], examples: readonly SavedReaderExample[]) {
  if (!terms.length) return [];
  return examples.filter(example => {
    const label = normalizeTechnicalSearch(example.label);
    return terms.every(term => label.includes(term));
  });
}

/** Explicit mode so normal filenames still mean actual native downloads. */
export function savedExampleCodeQuery(input:string):{filename:string|null}|null{
  const match=input.trim().match(/^(?:كود|code)\s*[:：](.*)$/i);
  if(!match)return null;
  const filename=normalizePastedFilename(match[1]);
  return {filename:filename&&(isExampleCodeReference(filename)||isPartialExampleCodeReference(filename))?filename:null};
}
export function matchedSavedExampleCodeNames(filename:string|null,example:SavedReaderExample){
  return filename?(example.codeFilenames??[]).filter(name=>matchesIndexedExampleCodeName(name,filename)):[];
}
export function matchSavedExampleCode(filename:string|null,examples:readonly SavedReaderExample[]){
  return filename?examples.filter(example=>matchedSavedExampleCodeNames(filename,example).length>0):[];
}

/** Inspect a section's actual native cached code header and snippet. No
 * current catalog data, body-text inference, or download controls involved. */
function savedExampleCodeFilenames(heading:Element,slug:string){
  const region=heading.closest('[aria-labelledby="'+heading.id+'"]');
  if(!region||!region.closest('.topic-authored-html')||
     region.querySelectorAll(':is(h3,h4)[id][tabindex="-1"]').length!==1)return [];
  const names=new Set<string>();
  for(const header of region.querySelectorAll('.code-container > .code-header > .code-lang')){
    if(header.closest('[hidden], [aria-hidden="true"], [inert]'))continue;
    const container=header.closest('.code-container');
    const code=container?.querySelectorAll('pre code');
    if(!code||code.length!==1||!code[0].textContent?.trim()||code[0].closest('[hidden], [aria-hidden="true"], [inert]'))continue;
    for(const name of codeFilenamesInHeader(header.textContent??'',{slug,anchor:heading.id}))names.add(name);
  }
  return [...names];
}

export type SavedCatalogTrainingFile = {
  filename: string; path: string; href: string; topicSlug: string;
  kind: 'core-files' | 'core-packs' | 'diagram-files' | 'supplemental-examples';
};

// Catalog guidance only. This cannot produce a cached result or a download.
export function matchSavedCatalogTrainingFile(input:string,catalog:readonly SavedCatalogTrainingFile[]){
  const name=normalizePastedFilename(input);
  if(!name)return null;
  const matches=catalog.filter(file=>name===file.filename.toLowerCase()||name===file.path.toLowerCase());
  return matches.length===1?matches[0]:null;
}


/** The authored print format is separate from Markdown. Its complete ZIP
 * path is guidance only; a cached result still needs the exact native link. */
export function matchSavedRubricPrintFilename<T extends {slug:string;number:string;title:string;rubricPrintFilename?:string}>(input:string,topics:readonly T[]){
  const match=matchRubricPrintFilename(input,topics);
  return match?{filename:match.filename,path:match.path,href:match.href,topic:match.topic}:null;
}

/** Check the known scriptless print-file shape in an inert template. This is
 * not a general HTML sanitizer or verification against today's lesson. */
function isSavedRubricPrintData(href:string){
  const prefix='data:text/html;charset=utf-8,';
  if(!href.startsWith(prefix))return false;
  try{
    const text=decodeURIComponent(href.slice(prefix.length));
    if(!/^<!doctype html>/i.test(text)||!text.includes('data-print-criterion='))return false;
    const template=document.createElement('template');
    template.innerHTML=text;
    const allowed=new Set(['META','TITLE','STYLE','MAIN','DIV','SECTION','HEADER','FOOTER','SPAN','BDI','H1','H2','P','DL','DT','DD','UL','LI','STRONG']);
    const attributes=new Set(['charset','name','content','class','dir','id','aria-labelledby','aria-label','aria-hidden','data-print-criterion']);
    return Boolean(template.content.querySelector('main section[data-print-criterion]'))&&
      Array.from(template.content.querySelectorAll('*')).every(element=>allowed.has(element.tagName)
        &&Array.from(element.attributes).every(attribute=>attributes.has(attribute.name))
        &&(element.tagName!=='STYLE'||!/(?:url\s*\(|@import|\\)/i.test(element.textContent??'')));
  }catch{return false;}
}

/** Search names only, never interpret a file path or URL as a destination. */
export function savedTrainingFilename(input: string) {
  const name = normalizePastedFilename(input);
  return name && (/^[a-z0-9_-]+\.(?:py|mjs|cjs|html|sh|zip|mmd|puml)$/.test(name) || /^rubric-evidence-[a-z0-9-]+\.md$/.test(name)) ? name : null;
}

/**
 * Read actual download links from the verified, already saved HTML. Parsing
 * inert template markup does not visit links or execute the lesson. This
 * deliberately never projects filenames from the current authored catalog.
 */
function savedTrainingFileLinks(template: HTMLTemplateElement, slug: string): SavedTrainingFileLink[] {
  const files: SavedTrainingFileLink[] = [];
  for (const link of template.content.querySelectorAll('a[download]')) {
    const filename = link.getAttribute('download') ?? '';
    if (!/^[a-z0-9_-]+\.(?:py|mjs|cjs|html|sh|zip|mmd|puml)$/i.test(filename) && !/^rubric-evidence-[a-z0-9-]+\.md$/.test(filename)) continue;
    const label = link.getAttribute('aria-label');
    const href = link.getAttribute('href') ?? '';
    let kind: SavedTrainingFile['kind'];
    if (label === 'تنزيل ملف المختبر: ' + filename) {
      if (!/\.(?:py|mjs|cjs|html|sh)$/i.test(filename) || !href.startsWith('data:application/octet-stream;charset=utf-8,')) continue;
    } else if (label === 'تنزيل حزمة مصادر المختبر: ' + filename) {
      if (!filename.endsWith('.zip') || !href.startsWith('data:application/zip;base64,')) continue;
    } else if (label === 'تنزيل مصدر المثال الإضافي: ' + filename) {
      // Additional examples have their own native control and exactly one
      // displayed source. A same-version copy may predate this control.
      const prefix = 'data:application/octet-stream;charset=utf-8,';
      if (!/^[a-z0-9_-]+\.(?:py|mjs)$/.test(filename) || !href.startsWith(prefix)
        || link.id !== 'reader-supplemental-source-' + filename
        || !link.closest('aside[aria-label="مصدر المثال الإضافي"]')
        || link.closest('[hidden], [aria-hidden="true"], [inert]')
        || template.content.querySelectorAll('[id="' + link.id + '"]').length !== 1) continue;
      const section = link.closest('section[aria-labelledby]');
      const anchor = section?.getAttribute('aria-labelledby') ?? '';
      if (!/^[a-z][a-z0-9_-]*$/.test(anchor)
        || template.content.querySelectorAll('#' + anchor).length !== 1
        || !section?.querySelector('h4#' + anchor + '[tabindex="-1"]')) continue;
      const code = section.querySelectorAll('pre code');
      if (code.length !== 1 || !code[0].textContent) continue;
      try {
        if (decodeURIComponent(href.slice(prefix.length)) !== code[0].textContent) continue;
      } catch { continue; }
      files.push({ filename, anchor, dataUrl: href, kind: 'supplemental-example' });
      continue;
    } else if ((filename.endsWith('.mmd') && ['A', 'B', 'C'].some(id => label === `تنزيل مصدر المثال ${id}: ${filename}`))
      || (filename.endsWith('.puml') && label === 'تنزيل مصدر PlantUML: ' + filename)) {
      if (!href.startsWith('data:text/plain;charset=utf-8,')) continue;
      kind = 'diagram';
    } else if (/^[a-z0-9-]+$/.test(slug) && filename === 'rubric-evidence-' + slug + '.md'
      && label === 'تنزيل ورقة دليل التقييم الذاتي: ' + filename
      && href.startsWith('data:text/plain;charset=utf-8,')
      && link.closest('aside[aria-label="ورقة دليل التقييم الذاتي الفارغة"]')) {
      kind = 'rubric';
    } else if (/^[a-z0-9-]+$/.test(slug) && filename === 'rubric-evidence-' + slug + '-print.html'
      && label === 'تنزيل ورقة دليل التقييم للطباعة: ' + filename
      && link.closest('aside[aria-label="ورقة دليل التقييم الذاتي الفارغة"]')
      && isSavedRubricPrintData(href)) {
      const section=link.closest('section[aria-labelledby]');
      const group=link.closest('#'+READER_ANCHORS.rubricPrint+'[role="group"][aria-labelledby="rubric-print-title"]');
      if(section?.getAttribute('aria-labelledby')!==READER_ANCHORS.rubric||!section.querySelector('h3#'+READER_ANCHORS.rubric)
        ||link.getAttribute('aria-describedby')!=='rubric-print-help')continue;
      const printArea=link.closest('div');
      if(!printArea?.querySelector('p#rubric-print-help'))continue;
      // The first authored print-enabled reader preceded the dedicated
      // print anchor. Only its actual link is valid; return to its rubric.
      const anchor=group?.querySelector('h4#rubric-print-title')?READER_ANCHORS.rubricPrint
        :!group&&!printArea.hasAttribute('id')?READER_ANCHORS.rubric:null;
      if(!anchor)continue;
      files.push({filename,anchor,dataUrl:href,kind:'rubric-print'});
      continue;
    } else continue;
    const section = link.closest(kind === 'diagram' ? '[aria-labelledby]' : 'section[aria-labelledby]');
    const anchor = section?.getAttribute('aria-labelledby') ?? '';
    if (!/^[a-z][a-z0-9_-]*$/.test(anchor)) continue;
    if (kind === 'rubric') {
      if (anchor !== READER_ANCHORS.rubric || !section?.querySelector('h3#' + anchor)) continue;
    } else if (!section?.querySelector('h4#' + anchor + (kind === 'diagram' ? ', h3#' + anchor : ''))) continue;
    if (!href.slice(href.indexOf(',') + 1)) continue;
    files.push({ filename, anchor, dataUrl: href, ...(kind ? { kind } : {}) });
  }
  // Ambiguous filenames are not safe exact shortcuts.
  return files.filter(file => files.filter(other => other.filename.toLowerCase() === file.filename.toLowerCase()).length === 1);
}

function savedTemplate(html: string) {
  const template = document.createElement('template');
  template.innerHTML = html;
  return template;
}

/** Only known reader targets, present exactly once as a focusable real
 * heading/section in this inert cached document. A catalog version match
 * is not a substitute for checking the saved HTML itself.
 */
const savedSectionTargets = [
  [READER_ANCHORS.explanation, 'section'],
  [READER_ANCHORS.steps, 'h2'],
  [READER_ANCHORS.diagram, 'h2'],
  [READER_ANCHORS.quiz, 'h3'],
  [READER_ANCHORS.rubric, 'h3'],
] as const;

export function savedReaderMetadataFromHtml(html: string, slug: string) {
  const template = savedTemplate(html);
  const anchors = savedSectionTargets.flatMap(([id, tag]) => {
    const matches = template.content.querySelectorAll('#' + id);
    if (matches.length !== 1 || !matches[0].matches(tag + '[tabindex="-1"]') ||
        matches[0].closest('[hidden], [aria-hidden="true"], [inert]')) return [];
    return [id];
  });
  // An authored example shortcut must have a real unique focusable heading
  // and its own native index entry in the actual cached HTML. Never infer
  // the heading exists from today's topic version or from a pasted URL.
  const examples: SavedReaderExample[] = [];
  for (const heading of template.content.querySelectorAll('.topic-authored-html :is(h3,h4)[id][tabindex="-1"]')) {
    const id = heading.id;
    if (!/^[a-z][a-z0-9_-]*$/.test(id) || id.startsWith('reader-')
      || heading.closest('[hidden], [aria-hidden="true"], [inert]')
      || template.content.querySelectorAll('#' + id).length !== 1) continue;
    const indexEntries = template.content.querySelectorAll('#' + readerExampleIndexEntryId(id));
    const entry = indexEntries[0];
    if (indexEntries.length !== 1 || !entry?.matches('a[href="#' + id + '"]')
      || entry.closest('[hidden], [aria-hidden="true"], [inert]')
      || !entry.closest('details')?.querySelector('summary#' + READER_ANCHORS.exampleIndex)) continue;
    const label = heading.textContent?.replace(/\s+/g, ' ').trim();
    if (label) {
      const codeFilenames=savedExampleCodeFilenames(heading,slug);
      examples.push({ anchor: id, label, ...(codeFilenames.length?{codeFilenames}:{}) });
    }
  }
  // Only metadata; don't keep every cached data URL in the rendered UI state.
  const trainingFiles = savedTrainingFileLinks(template, slug).map(({ dataUrl: _dataUrl, ...file }) => file);
  return { trainingFiles, anchors, examples };
}

/** Resolve the exact native link from a newly verified copy, not from search text. */
export function savedTrainingFileDownloadFromHtml(html: string, slug: string, expected: SavedTrainingFile) {
  return savedTrainingFileLinks(savedTemplate(html), slug).find(file => file.filename === expected.filename
    && file.anchor === expected.anchor && file.kind === expected.kind)?.dataUrl ?? null;
}
