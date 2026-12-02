import Link from 'next/link';
import { ArrowLeft, Route } from 'lucide-react';

export function ProductionTrackCallout() {
  return (
    <aside aria-labelledby="production-callout-title" className="mb-7 flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 lg:flex-row lg:items-center lg:justify-between sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)]">
          <Route size={19} aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold text-[var(--text-muted)]">سلاح العصر · المحاضرات ١٤–٢٠</p>
          <h2 id="production-callout-title" className="mt-1 text-lg font-black">ابنِ مشروعك خطوة بخطوة، ثم جهّزه للإطلاق</h2>
          <p className="mt-1 max-w-xl text-sm leading-7 text-[var(--text-muted)]">
            ابدأ بفكرتك، أو كمّل مشروعًا بدأته. البرومبتات تساعدك تبني أول ميزة، والمحاضرات ترشدك للاختبار والنشر والعرض.
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Link href="/learn/production/start" className="home-hero-button home-hero-button-primary min-h-11">
          ابدأ مشروعك من الصفر <ArrowLeft size={16} aria-hidden="true" />
        </Link>
        <Link href="/learn/production" className="home-hero-button home-hero-button-secondary min-h-11">افتح مسار الإنتاج</Link>
      </div>
    </aside>
  );
}
