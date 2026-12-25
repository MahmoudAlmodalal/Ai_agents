import { trainingExtractionLabel, TRAINING_PACK_EXTRACTION_NOTE, type TrainingFileIndexEntry } from '@/src/lib/trainingFileIndex';

export function TrainingFilePath({file, expanded = false}: {file: Pick<TrainingFileIndexEntry,'kind'|'filename'|'path'>; expanded?: boolean}) {
  const pack = file.kind === 'core-packs';
  return <details open={expanded ? true : undefined} className="mt-1 min-w-0 rounded-md border border-[var(--border-color)] px-2">
    <summary aria-label={trainingExtractionLabel(file)} className="min-h-[44px] cursor-pointer py-2 text-xs font-bold leading-6 text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
      {pack ? 'وين تعليمات README بعد الفك؟' : 'وين الملف بعد الفك؟'}
    </summary>
    <code dir="ltr" data-extracted-path className="mb-2 block text-left font-mono text-xs leading-5 [overflow-wrap:anywhere]">{file.path}</code>
    {pack && <p className="pb-2 text-xs leading-6 text-[var(--text-muted)]">{TRAINING_PACK_EXTRACTION_NOTE}</p>}
  </details>;
}
