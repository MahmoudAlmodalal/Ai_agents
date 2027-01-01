import { CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';

export function RubricWorksheetPaths({number,markdown,print,expanded=false,copyPath=false}: {
  number:string; markdown?:string; print?:string; expanded?:boolean; copyPath?:boolean;
}) {
  const copy = (path:string) => copyPath && <div className="mb-2 min-w-0">
    <CopyTextWithFallback key={path} kind="path" text={path} contextLabel={path.split('/').at(-1)}/>
  </div>;
  return <details open={expanded ? true : undefined} className="mt-2 min-w-0 rounded-md border border-[var(--border-color)] px-2">
    <summary aria-label={'مسارات ورقة الموضوع '+number+' بعد فك الحزمة'} className="min-h-[44px] cursor-pointer py-2 text-xs font-bold leading-6 text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">وين الورقة بعد الفك؟</summary>
    {copyPath && <p className="mb-2 text-xs leading-6 text-[var(--text-muted)]">انسخ المسار النسبي لجذر الحزمة بعد فكها، مش مسار جهازك أو ورقة محفوظة. النسخ لا ينزّل الملف ولا يغيّر تقييمك.</p>}
    {markdown && <><p className="text-xs font-bold">للتحرير (Markdown)</p><code dir="ltr" data-rubric-extracted-path="markdown" className="mb-2 block text-left font-mono text-xs leading-5 [overflow-wrap:anywhere]">{markdown}</code>{copy(markdown)}</>}
    {print && <><p className="text-xs font-bold">للطباعة (HTML)</p><code dir="ltr" data-rubric-extracted-path="print" className="mb-2 block text-left font-mono text-xs leading-5 [overflow-wrap:anywhere]">{print}</code>{copy(print)}</>}
  </details>;
}
