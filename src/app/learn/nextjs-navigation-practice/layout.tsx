import type { ReactNode } from 'react';
import { coursePageMetadata } from '@/src/app/metadata';
import { PracticeCounter } from './PracticeCounter';

export const metadata = {
  ...coursePageMetadata('مختبر التنقل وحالة التخطيط', 'صفحتان تدريبيتان تقارنان الحالة المحلية للتخطيط والصفحة في Next.js.'),
  robots: { index: false, follow: true },
};

export default function NavigationPracticeLayout({ children }: { children: ReactNode }) {
  return <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6">
    <header className="mb-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6">
      <p className="text-sm font-bold text-[var(--text-muted)]">مختبر Next.js · مساران فعليان على موقع الدرس</p>
      <h1 className="mt-1 text-xl font-black">هل بقيت حالة المكوّن عند التنقل؟</h1>
      <p className="mt-2 leading-7">زِد عداد التخطيط وعداد الصفحة الأولى، ثم افتح الصفحة الثانية باستخدام Link. قارن العددين، وبعدها جرّب الرجوع برابط HTML عادي. العدادات تدريبية في الذاكرة؛ لا يُحفظ أي رقم أو يُرسل أي سجل. المختبر يحتاج اتصالًا لفتح المسارين؛ الشرح المكتوب متاح في الدرس.</p>
      <a href="/learn/nextjs-app-router#next-navigation-state-example" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع للمثال المكتوب في درس Next.js</a>
    </header>
    <PracticeCounter scope="layout" />
    {children}
  </div>;
}
