import React from 'react';
import { compareSavedContentVersion } from '@/src/lib/savedContentVersion';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { savedLessonFragment } from '@/src/lib/savedLessonFragment';

export const savedLessonVersionLabelId = (slug: string) => savedLessonFragment(slug) + '-version';

export function SavedLessonVersion({ saved, catalog, online, slug, onOpen }: {
  saved: number; catalog?: number; online: boolean; slug: string; onOpen?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  if (!Number.isSafeInteger(saved) || saved < 1) return null;
  const comparison = compareSavedContentVersion(saved, catalog);
  return (
    <div className="mt-2 text-xs leading-6 text-[var(--text-muted)]">
      <p id={savedLessonVersionLabelId(slug)} className="flex flex-wrap gap-x-2">
        <span>إصدار المحتوى المحفوظ: <bdi dir="ltr">{saved}</bdi></span>
        {comparison === 'same' && <span>رقم الإصدار مطابق للفهرس المفتوح، من غير فحص مباشر للموقع.</span>}
        {comparison === 'unknown' && <span>ما في رقم إصدار من الفهرس المفتوح للمقارنة.</span>}
        {comparison === 'opened-newer' && <span className="font-semibold text-[var(--text-main)]">
          الفهرس المفتوح يعرض إصدارًا أحدث: <bdi dir="ltr">{catalog}</bdi>.
        </span>}
        {comparison === 'opened-older' && <span className="font-semibold text-[var(--text-main)]">
          الفهرس المفتوح يعرض إصدارًا أقدم من نسختك المحفوظة: <bdi dir="ltr">{catalog}</bdi>.
        </span>}
      </p>
      {comparison === 'opened-newer' && <div className="font-semibold text-[var(--text-main)]">
        <p>
          هاي النسخة لسه قابلة للقراءة. فتح الدرس ما بيستبدلها. لتحديثها، افتح الدرس وأنت متصل، واختَر «تحديث النسخة المحفوظة» وانتظر تأكيد الحفظ.
        </p>
        {online && <a data-saved-update-slug={slug} onClick={onOpen} href={`/learn/${encodeURIComponent(slug)}#${READER_ANCHORS.saveTools}`}
          className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          افتح أدوات التحديث في الدرس
        </a>}
      </div>}
      {comparison === 'opened-older' && <p className="font-semibold text-[var(--text-main)]">
        هاي مقارنة مع الفهرس المفتوح فقط، مش فحص لآخر إصدار على الموقع.
      </p>}
    </div>
  );
}
