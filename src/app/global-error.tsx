'use client';

import React from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ reset }: GlobalErrorProps) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ fontFamily: 'system-ui, sans-serif', margin: 0 }}>
        <main
          style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            textAlign: 'center',
          }}
        >
          <div>
            <h1 style={{ fontSize: '1.5rem', marginBottom: '0.75rem' }}>حدث خطأ غير متوقع</h1>
            <p style={{ color: '#555', marginBottom: '1.5rem' }}>حاول مرة أخرى، أو أعد فتح الموقع.</p>
            <button
              type="button"
              onClick={reset}
              style={{
                border: '1px solid #888',
                borderRadius: '0.75rem',
                padding: '0.75rem 1.25rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: 'none',
              }}
            >
              إعادة المحاولة
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
