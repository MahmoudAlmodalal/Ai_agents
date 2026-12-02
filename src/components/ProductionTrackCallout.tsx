import Link from 'next/link';
import { ArrowLeft, Route } from 'lucide-react';

export function ProductionTrackCallout() {
  return (
    <aside aria-labelledby="production-callout-title" className="mb-7 flex flex-col gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)]">
          <Route size={19} aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold text-[var(--text-muted)]">سلاح العصر · المحاضرات ١٤–٢٠</p>
          <h2 id="production-callout-title" className="mt-1 text-lg font-black">خلصت بناء المشروع؟ خلّيه جاهزًا للإطلاق</h2>
          <p className="mt-1 max-w-xl text-sm leading-7 text-[var(--text-muted)]">
            تتبّع مهمة في <bdi dir="ltr">TaskFlow</bdi> من الواجهة إلى قاعدة البيانات، ثم اختبرها وانشرها وقدّمها في مشروعك النهائي.
          </p>
        </div>
      </div>
      <Link href="/learn/production" className="home-hero-button home-hero-button-secondary min-h-11 shrink-0 self-start sm:self-center">
        افتح مسار الإنتاج <ArrowLeft size={16} aria-hidden="true" />
      </Link>
    </aside>
  );
}
