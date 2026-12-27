import { coursePageMetadata } from '@/src/app/metadata';
import Link from 'next/link';
import GlossarySearch from './GlossarySearch';
import styles from './glossary.module.css';
const glossaryLink = 'inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
export const metadata = coursePageMetadata(
  'القاموس التقني',
  'مصطلحات المسار بالعربية والإنجليزية مع البحث.',
);
export default function GlossaryPage() {
  return <div className={`${styles.page} min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8`} dir="rtl"><div className="mx-auto max-w-6xl">
    <Link href="/" className={`mb-6 text-sm ${glossaryLink}`}>→ الرئيسية</Link>
    <header className="studio-heading rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10"><h1 className="text-3xl font-black sm:text-5xl">القاموس التقني</h1><p className="mt-4 leading-8 text-[var(--text-muted)]">مصطلحات المصدر الخمسة والثلاثون، ومعها تعريفات من أمثلة الدروس. تصفّح التعريفات أو ابحث بالعربية أو بالمصطلح الإنجليزي.</p><Link href="/faq" className={`mt-3 ${glossaryLink}`}>افتح الأسئلة الشائعة</Link></header>
    <GlossarySearch />
  </div></div>;
}
