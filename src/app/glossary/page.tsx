import Link from 'next/link';
import { PrintPageButton } from '@/src/components/PrintPageButton';
import GlossarySearch from './GlossarySearch';
export const metadata = { title: 'القاموس التقني | Ai_agents', description: 'مصطلحات المسار بالعربية والإنجليزية مع البحث.' };
export default function GlossaryPage() {
  return <div className="min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8" dir="rtl"><div className="mx-auto max-w-6xl">
    <Link href="/" className="no-print mb-6 inline-flex text-sm font-bold text-[var(--primary)]">→ الرئيسية</Link>
    <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10"><h1 className="text-3xl font-black sm:text-5xl">القاموس التقني</h1><p className="mt-4 leading-8 text-[var(--text-muted)]">مصطلحات المسار كاملًا: المصطلحات الـ35 من المصدر الأصلي، وإضافات تغطي مرحلة الخادم والنشر. ابحث بالعربية أو بالمصطلح الإنجليزي أثناء تطبيق مشروعك.</p><div className="no-print mt-3 flex flex-wrap items-center gap-3">
      <Link href="/faq" className="inline-block font-bold text-[var(--primary)]">افتح الأسئلة الشائعة</Link>
      <PrintPageButton />
    </div></header>
    <GlossarySearch />
  </div></div>;
}
