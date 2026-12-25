import { BidiText } from './BidiText';
import { topicPromptRelations, type TopicPromptFileReference } from '@/src/lib/topicPromptRelations';
import type { TopicItem } from '@/src/types/topic';
import type { PromptLibraryRecord } from '@/src/lib/promptLibrary';

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function ReferenceGroup({ role, rows }: { role: 'input' | 'output'; rows: TopicPromptFileReference[] }) {
  if (!rows.length) return null;
  const label = role === 'output' ? 'برومبتات تسميه مخرجًا' : 'برومبتات تذكره مدخلًا';
  return <div className="mt-2" data-prompt-relation-role={role}>
    <p className="text-xs font-bold text-[var(--text-main)]">{label} ({rows.length})</p>
    <ul aria-label={label} className="mt-1 grid gap-1 sm:grid-cols-2">
      {rows.map(row => <li key={row.slug + ':' + row.anchor} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
        <a href={`/prompts/${row.slug}#${row.anchor}`} className={`flex min-h-[44px] min-w-0 items-center rounded-md px-1 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 ${focusRing}`}><span className="min-w-0 [overflow-wrap:anywhere]">{row.title}</span></a>
        <p className="text-xs leading-6 text-[var(--text-muted)]"><strong>العملية:</strong> {row.operation}</p>
        <p className="text-xs leading-6 text-[var(--text-muted)]">النص الأصلي: <BidiText text={row.label} /></p>
        {row.match === 'optional-path' && <p className="text-xs leading-6 text-[var(--text-muted)]">عند توفره فقط.</p>}
        {row.match === 'named-reference' && <p className="text-xs leading-6 text-[var(--text-muted)]">اسم مرجع، مش مسار مشروع مؤكد.</p>}
      </li>)}
    </ul>
  </div>;
}

export function TopicPromptFileRelations({ topic, prompts }: { topic: TopicItem; prompts: readonly PromptLibraryRecord[] }) {
  const groups = topicPromptRelations(topic, prompts);
  if (!groups.length) return null;
  return <details className="no-print mt-3 min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
    <summary id="reader-prompt-file-relations" className={`min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold text-[var(--primary)] ${focusRing}`}>وين تظهر مخرجات الدرس في البرومبتات؟ ({groups.length} ملفات)</summary>
    <p className="mb-2 text-sm leading-6 text-[var(--text-muted)]">البرومبت قد يسمي الملف مخرجًا للتوليد أو للمراجعة، وقد يحتاجه مدخلًا. هاي مطابقة لنصوص مكتبة الدورة، مش ترتيب تنفيذ أو دليل وجود/اعتماد الملف. فتح الرابط يحتاج اتصالًا ولا يرسل البرومبت أو يغيّر مشروعك.</p>
    {groups.map(group => <details data-prompt-file-relations={group.path} key={group.path} className="mt-2 min-w-0 rounded-lg border border-[var(--border-color)] px-2">
      <summary className={`min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 ${focusRing}`}><span>اعرض البرومبتات ({group.inputs.length + group.outputs.length})</span><bdi dir="ltr" className="block font-mono text-left [overflow-wrap:anywhere]">{group.path}</bdi></summary>
      <ReferenceGroup role="output" rows={group.outputs} />
      <ReferenceGroup role="input" rows={group.inputs} />
    </details>)}
  </details>;
}
