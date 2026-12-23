import Link from 'next/link';
import { ArrowLeft, Route } from 'lucide-react';
import { PRODUCTION_NUMBERING_PATH } from '@/src/lib/productionAnchors';

export function ProductionTrackCallout({ returnToLearnOverview = false }: { returnToLearnOverview?: boolean }) {
  return (
    <aside aria-labelledby="production-callout-title" className="mb-7 flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 lg:flex-row lg:items-center lg:justify-between sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)]">
          <Route size={19} aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold text-[var(--text-muted)]">سلاح العصر · المحاضرات ١٤–٢٠</p>
          <h2 id="production-callout-title" tabIndex={-1} className="mt-1 scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ابنِ مشروعك خطوة بخطوة، ثم جهّزه للإطلاق</h2>
          <p className="mt-1 max-w-xl text-sm leading-7 text-[var(--text-muted)]">
            ابدأ بفكرتك، أو كمّل مشروعًا بدأته. البرومبتات تساعدك تبني أول ميزة، والمحاضرات ترشدك للاختبار والنشر والعرض.
          </p>
          <Link href={PRODUCTION_NUMBERING_PATH} className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شو الفرق بين رقم الموضوع ورقم المحاضرة؟</Link>
          {returnToLearnOverview && <a href="#learn-quick-production" className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصار الإنتاج أعلى الصفحة</a>}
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
