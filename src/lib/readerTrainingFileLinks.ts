import { ONLINE_TRAINING_FILES_PATH, type OnlineTrainingFile } from './onlineTrainingFiles';
import { trainingFileEntryId } from './trainingFileIndex';

export const readerTrainingFileLinkId = (filename: string) => 'reader-training-file-' + filename;
export const readerTrainingFileIndexId = (filename: string) => 'reader-training-index-' + filename;

const action = 'no-print inline-flex min-h-[44px] max-w-full items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

/** Link only to the exact native data download already emitted in this reader,
 * never to an assumed filename or a control absent from an older snapshot. */
export function addReaderTrainingFileLinks(html: string, files: readonly OnlineTrainingFile[]) {
  const entries: OnlineTrainingFile[] = [];
  let markup = html;
  for (const file of files) {
    if (!['core-files','core-packs','diagram-files'].includes(file.kind) ||
      !/^[a-z0-9_-]+\.(?:py|mjs|cjs|html|sh|zip|mmd|puml)$/i.test(file.filename)) continue;
    const id = readerTrainingFileLinkId(file.filename);
    const indexId = readerTrainingFileIndexId(file.filename);
    if (markup.includes('id="' + id + '"') ||
        files.filter(item => item.filename === file.filename).length !== 1) continue;
    const candidates = [...markup.matchAll(/<a\b[^>]*>[\s\S]*?<\/a>/g)].filter(match => {
      const opening = match[0].slice(0, match[0].indexOf('>'));
      return opening.includes(' download="' + file.filename + '"') &&
        /\shref="data:[^"]+"/.test(opening) && !/\sid=/.test(opening);
    });
    if (candidates.length !== 1) continue;
    const anchor = candidates[0][0];
    // A native focusable link is the fragment destination, but does not start
    // downloading when the fragment is opened. Its bytes stay unchanged.
    const target = anchor.replace('<a ', '<a id="' + id + '" ')
      .replace(/class="([^"]*)"/, 'class="$1 scroll-mt-28 target:outline-2 target:outline-offset-2"');
    const directoryId = trainingFileEntryId(file.path);
    const returnLinks = '<span class="no-print flex flex-wrap gap-1">' +
      '<a class="' + action + '" href="#' + indexId + '" aria-label="ارجع لاختصار الملف في هذا الدرس: ' + file.filename +
      '">ارجع لاختصار الملف</a>' +
      '<a class="' + action + '" href="' + ONLINE_TRAINING_FILES_PATH + '#' + directoryId +
      '" aria-label="ارجع لمدخل الملف في فهرس التدريب عند الاتصال: ' + file.filename + '">افتح مدخل الملف في فهرس التدريب عند الاتصال</a></span>';
    markup = markup.replace(anchor, () => target + returnLinks);
    entries.push(file);
  }
  return { html: markup, entries };
}

/** Several authored diagram downloads may share one explanatory section.
 * Offer a second destination only for native links that the reader can
 * actually decorate with a unique file fragment. */
export function sharedDiagramSourceTargets(html: string, files: readonly OnlineTrainingFile[]): Record<string,string> {
  const shared = files.filter(file => file.kind === 'diagram-files' &&
    files.filter(other => other.kind === 'diagram-files' && other.href === file.href).length > 1);
  // Include the full list in validation so duplicate filenames fail closed.
  const available = addReaderTrainingFileLinks(html, files).entries;
  return Object.fromEntries(shared.filter(file => available.includes(file)).map(file => [
    file.path, file.href.split('#')[0] + '#' + readerTrainingFileLinkId(file.filename),
  ]));
}
