import Link from 'next/link';
import { coursePageMetadata } from '@/src/app/metadata';
import { studioTemplates } from '@/src/data/studioTemplates';
import { buildStudioCatalog } from '@/src/lib/studio/catalog.server';
import { categories } from '@/src/lib/studio/template';

export const metadata = coursePageMetadata(
  'استوديو البرومبتات',
  'اختر مهمة وراجع المدخلات والمخرجات وخطوة التحقق قبل استعمال النص.',
);

export default function StudioPage() {
  const records = buildStudioCatalog(studioTemplates);
  return (
    <div className="mx-auto max-w-5xl space-y-5 px-4 py-8">
      <Link className="inline-flex min-h-11 items-center underline" href="/prompts">مكتبة البرومبتات</Link>
      <h1 className="text-3xl font-black">استوديو البرومبتات</h1>
      <p>عدد القوالب المتاحة حاليًا {records.length}. تختلف صياغة القالب حسب الأداة.</p>
      {records.map(record => (
        <section key={record.id} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
          <p>{categories[record.category]} · {record.stageTitle}</p>
          <h2 className="text-xl font-bold">{record.goal}</h2>
          <p>المطلوب — {record.fields.filter(field => field.required).map(field => field.label).join('، ')}</p>
          <p>المخرج — {record.output}</p>
          <p>التحقق — {record.check}</p>
          {record.example && <details>
            <summary className="min-h-11 cursor-pointer">مثال تدريبي للواجبات</summary>
            <p>{record.example.values.idea} · {record.example.values.detail}</p>
            <p>المتوقع — {record.example.expected}</p>
            <p>اختبار الرفض — {record.example.rejection}</p>
            <p>المشاهد — جرّب بنفسك وسجّل ما حدث.</p>
            <p>الخطوة التالية — {record.example.next}</p>
          </details>}
          {record.sourceHref ? <Link href={record.sourceHref}>{record.source}</Link> : <p>{record.source}</p>}
        </section>
      ))}
    </div>
  );
}
