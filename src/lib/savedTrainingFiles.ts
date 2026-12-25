import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { normalizePastedFilename } from '@/src/utils/searchUtils';

export type SavedTrainingFile = { filename: string; anchor: string; kind?: 'diagram' | 'rubric' };
type SavedTrainingFileLink = SavedTrainingFile & { dataUrl: string };
export type SavedCatalogTrainingFile = {
  filename: string; path: string; href: string; topicSlug: string;
  kind: 'core-files' | 'core-packs' | 'diagram-files';
};

// Catalog guidance only. This cannot produce a cached result or a download.
export function matchSavedCatalogTrainingFile(input:string,catalog:readonly SavedCatalogTrainingFile[]){
  const name=normalizePastedFilename(input);
  if(!name)return null;
  const matches=catalog.filter(file=>name===file.filename.toLowerCase()||name===file.path.toLowerCase());
  return matches.length===1?matches[0]:null;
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
function savedTrainingFileLinks(html: string, slug: string): SavedTrainingFileLink[] {
  const template = document.createElement('template');
  template.innerHTML = html;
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
    } else if ((filename.endsWith('.mmd') && ['A', 'B', 'C'].some(id => label === `تنزيل مصدر المثال ${id}: ${filename}`))
      || (filename.endsWith('.puml') && label === 'تنزيل مصدر PlantUML: ' + filename)) {
      if (!href.startsWith('data:text/plain;charset=utf-8,')) continue;
      kind = 'diagram';
    } else if (/^[a-z0-9-]+$/.test(slug) && filename === 'rubric-evidence-' + slug + '.md'
      && label === 'تنزيل ورقة دليل التقييم الذاتي: ' + filename
      && href.startsWith('data:text/plain;charset=utf-8,')
      && link.closest('aside[aria-label="ورقة دليل التقييم الذاتي الفارغة"]')) {
      kind = 'rubric';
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

/** Metadata only: never retain every saved file's encoded source in UI state. */
export function savedTrainingFilesFromHtml(html: string, slug: string): SavedTrainingFile[] {
  return savedTrainingFileLinks(html, slug).map(({ dataUrl: _dataUrl, ...file }) => file);
}

/** Resolve the exact native link from a newly verified copy, not from search text. */
export function savedTrainingFileDownloadFromHtml(html: string, slug: string, expected: SavedTrainingFile) {
  return savedTrainingFileLinks(html, slug).find(file => file.filename === expected.filename
    && file.anchor === expected.anchor && file.kind === expected.kind)?.dataUrl ?? null;
}
