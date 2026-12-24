import { normalizePastedFilename } from '@/src/utils/searchUtils';

export type SavedTrainingFile = { filename: string; anchor: string };

/** Search names only, never interpret a file path or URL as a destination. */
export function savedTrainingFilename(input: string) {
  const name = normalizePastedFilename(input);
  return name && /^[a-z0-9_-]+\.(?:py|mjs|cjs|html|sh|zip)$/.test(name) ? name : null;
}

/**
 * Read actual download links from the verified, already saved HTML. Parsing
 * inert template markup does not visit links or execute the lesson. This
 * deliberately never projects filenames from the current authored catalog.
 */
export function savedTrainingFilesFromHtml(html: string): SavedTrainingFile[] {
  const template = document.createElement('template');
  template.innerHTML = html;
  const files: SavedTrainingFile[] = [];
  for (const link of template.content.querySelectorAll('a[download]')) {
    const filename = link.getAttribute('download') ?? '';
    if (!savedTrainingFilename(filename)) continue;
    const label = link.getAttribute('aria-label');
    const href = link.getAttribute('href') ?? '';
    if (label === 'تنزيل ملف المختبر: ' + filename) {
      if (!href.startsWith('data:application/octet-stream;charset=utf-8,')) continue;
    } else if (label === 'تنزيل حزمة مصادر المختبر: ' + filename) {
      if (!href.startsWith('data:application/zip;base64,')) continue;
    } else continue;
    const section = link.closest('section[aria-labelledby]');
    const anchor = section?.getAttribute('aria-labelledby') ?? '';
    if (!/^[a-z][a-z0-9_-]*$/.test(anchor) || !section?.querySelector('h4#' + anchor)) continue;
    if (!files.some(file => file.filename === filename && file.anchor === anchor)) files.push({ filename, anchor });
  }
  // Ambiguous filenames are not safe exact shortcuts.
  return files.filter(file => files.filter(other => other.filename.toLowerCase() === file.filename.toLowerCase()).length === 1);
}
