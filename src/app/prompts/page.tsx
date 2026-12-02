import Link from 'next/link';
import { PromptLibrary } from '@/src/components/PromptLibrary';
import { PROMPT_LIBRARY } from '@/src/lib/promptLibrary';

export const metadata = {
  title: 'مكتبة البرومبتات',
  description: 'ابحث وصفِّ البرومبتات الكاملة المرتبطة بمراحل بناء المشروع، وراجع مدخلاتها ومخرجاتها قبل نسخها.',
};

export default function PromptsPage() {
  return (
    <>
      <aside className="mx-auto mt-6 w-[calc(100%_-_2rem)] max-w-6xl rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6" aria-labelledby="guided-prompts-title">
        <h2 id="guided-prompts-title" className="text-lg font-black">أول مرة تبني مشروعًا؟</h2>
        <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">سبعة برومبتات بالترتيب، من تحديد الفكرة إلى تشغيل أول ميزة واختبارها.</p>
        <Link className="home-hero-button home-hero-button-secondary mt-3 min-h-11" href="/learn/production/start">افتح البرومبتات الموجّهة للمبتدئ</Link>
      </aside>
      <PromptLibrary prompts={PROMPT_LIBRARY} />
    </>
  );
}
