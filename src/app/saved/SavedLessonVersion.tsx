import React from 'react';

export function SavedLessonVersion({ saved, catalog }: { saved: number; catalog?: number }) {
  if (!Number.isSafeInteger(saved) || saved < 1) return null;
  const catalogHasNewer = typeof catalog === 'number' && Number.isSafeInteger(catalog) && catalog > saved;
  return (
    <div className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
      <p>إصدار المحتوى المحفوظ: <bdi dir="ltr">{saved}</bdi></p>
      {catalogHasNewer && (
        <p className="font-semibold text-[var(--text-main)]">
          الفهرس المفتوح يعرض إصدارًا أحدث: <bdi dir="ltr">{catalog}</bdi>.
          هاي النسخة لسه قابلة للقراءة. لتحديثها، افتح الدرس وأنت متصل واختَر «تحديث النسخة المحفوظة».
        </p>
      )}
    </div>
  );
}
