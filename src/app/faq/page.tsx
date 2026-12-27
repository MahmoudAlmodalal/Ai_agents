import { coursePageMetadata } from '@/src/app/metadata';
import Link from 'next/link';
import { FaqDirectory } from './FaqDirectory';
import styles from './faq.module.css';

export const metadata = coursePageMetadata(
  'الأسئلة الشائعة',
  'إجابات أثناء مسار مشروع Full-Stack: الوثائق والمخططات والأدوات والتنفيذ.',
);

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

export default function FaqPage() {
  return <div className={`${styles.page} min-h-screen bg-[var(--bg-body)] px-4 py-10 sm:px-6 lg:px-8`} dir="rtl">
    <div className="mx-auto max-w-6xl">
      <Link href="/" className={`mb-6 inline-flex min-h-[44px] items-center text-sm font-bold text-[var(--primary)] ${focusRing}`}>→ الرئيسية</Link>
      <header className="studio-heading rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10">
        <h1 className="text-3xl font-black sm:text-5xl">الأسئلة الشائعة</h1>
        <p className="mt-4 max-w-3xl leading-8 text-[var(--text-muted)]">وين وقفت في مشروعك؟ اختر المرحلة وافتح السؤال. كل إجابة بتعطيك خطوة تقدر تكمل فيها، بدل ما ترجع تدور بين كل الدروس.</p>
        <Link href="/glossary" className={`mt-3 inline-flex min-h-[44px] items-center rounded-lg px-2 font-bold text-[var(--primary)] underline-offset-4 hover:underline ${focusRing}`}>ابحث في القاموس التقني</Link>
      </header>

      <FaqDirectory />
    </div>
  </div>;
}
