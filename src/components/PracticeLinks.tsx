import Link from 'next/link';
import { BidiText } from './BidiText';
import { PRACTICE_INDEX, practicePath, practicesAt, type Practice } from '@/src/data/sessions/practiceIndex';

function PracticeLink({ item }: { item: Practice }) {
  return (
    <Link href={practicePath(item)} prefetch={false}
      className="flex min-h-11 items-center gap-2 rounded-lg px-2 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
      <span className="shrink-0 rounded-md bg-[var(--bg-card-subtle)] px-2 text-xs text-[var(--text-muted)]">
        {item.after ? <>بعد <bdi dir="ltr">{String(item.after).padStart(2, '0')}</bdi></> : 'قبل البداية'}
      </span>
      <BidiText text={item.title} className="min-w-0 [overflow-wrap:anywhere]" />
    </Link>
  );
}

export function PracticeLinks({ number }: { number: string }) {
  return practicesAt(number).map(item => <PracticeLink key={item.slug} item={item} />);
}

export function PracticeDirectory({ items = PRACTICE_INDEX }: { items?: readonly Practice[] }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="guided-practice" className="my-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <h2 id="guided-practice" tabIndex={-1} className="scroll-mt-28 text-lg font-black text-[var(--text-main)]">دروس تطبيقية بين المواضيع ({items.length})</h2>
      <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">جرّب مهمة قصيرة ثم قارن حلّك بالمثال. الرقم يبيّن مكان الدرس المقترح في المسار. يمكنك متابعة المواضيع الأساسية مباشرةً.</p>
      <div className="mt-3 grid gap-x-5 sm:grid-cols-2">
        {items.map(item => <PracticeLink key={item.slug} item={item} />)}
      </div>
    </section>
  );
}
