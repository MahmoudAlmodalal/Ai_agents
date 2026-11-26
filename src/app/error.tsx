'use client';

import React from 'react';
import Link from 'next/link';

interface RouteErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function RouteError({ reset }: RouteErrorProps) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-16" dir="rtl" role="alert">
      <div className="mx-auto max-w-xl text-center">
        <div className="font-mono text-7xl font-black text-[var(--primary)]" dir="ltr">!</div>
        <h1 className="mt-4 text-2xl font-black text-[var(--text-main)]">حدث خطأ غير متوقع</h1>
        <p className="mt-3 text-sm leading-7 text-[var(--text-muted)]">
          حدث خطأ أثناء عرض هذه الصفحة. جرّب إعادة المحاولة أو عُد إلى مسار التعلم. إعادة المحاولة لا تمسح بياناتك المحفوظة على جهازك.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-xl bg-[var(--primary)] px-5 py-3 text-sm font-black text-white cursor-pointer"
          >
            إعادة المحاولة
          </button>
          <Link href="/" className="rounded-xl border border-[var(--border-color)] px-5 py-3 text-sm font-black">
            الرئيسية
          </Link>
          <Link href="/start" className="rounded-xl border border-[var(--border-color)] px-5 py-3 text-sm font-black">
            ابدأ هنا
          </Link>
        </div>
      </div>
    </div>
  );
}
