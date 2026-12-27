import Link from 'next/link';
import { PracticeCounter } from './PracticeCounter';

const button = 'inline-flex min-h-[44px] max-w-full items-center rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export function Screen({ page }: { page: 'one' | 'two' }) {
  const first = page === 'one';
  const target = `/learn/nextjs-navigation-practice/${first ? 'two' : 'one'}`;
  const next = first ? 'الثانية' : 'الأولى';
  return <section aria-labelledby="navigation-practice-page" className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
    <h2 id="navigation-practice-page" className="mb-2 text-lg font-black">الصفحة {first ? 'الأولى' : 'الثانية'}</h2>
    <PracticeCounter scope="page" />
    <nav aria-label="انتقل بين صفحتي المختبر" className="mt-3 flex flex-wrap gap-2">
      <Link href={target} prefetch={false} className={button}>افتح الصفحة {next} باستخدام Link</Link>
      <a href={target} className={button}>افتح الصفحة {next} برابط HTML عادي</a>
    </nav>
    <p className="mt-2 text-sm leading-7">تم تعطيل التحميل المسبق للرابط في المختبر حتى تقارن الحالة فقط، لا سرعة الشبكة. لا نختبر زر الرجوع أو الاحتفاظ بمسودات حقيقية.</p>
  </section>;
}
