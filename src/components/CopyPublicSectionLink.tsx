'use client';

import { useEffect, useId, useState } from 'react';
import { BidiText } from '@/src/components/BidiText';
import { CopyPageLink } from '@/src/components/CopyPageLink';
import type { ReaderSection } from '@/src/lib/readerPlace';

export function CopyPublicSectionLink({ slug, sections, buttonClass }: {
  slug: string;
  sections: readonly ReaderSection[];
  buttonClass: string;
}) {
  const previewId = useId();
  const [section, setSection] = useState<ReaderSection | null>(null);

  useEffect(() => {
    function sync() {
      const fragment = window.location.hash.slice(1);
      const publicSection = sections.find(([id]) => id === fragment);
      setSection(publicSection && document.getElementById(publicSection[0]) ? publicSection : null);
    }
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [sections]);

  if (!section) return <p className="basis-full text-xs leading-6 text-[var(--text-muted)]">لرابط يبدأ من قسم معيّن، افتح القسم من فهرس الدرس أولًا.</p>;
  const [anchor, title] = section;
  return <>
    <CopyPageLink key={anchor} path={`/learn/${encodeURIComponent(slug)}#${encodeURIComponent(anchor)}`}
      label="رابط القسم" buttonClass={buttonClass} describedBy={previewId} />
    <p id={previewId} className="basis-full text-xs leading-6 text-[var(--text-muted)] [overflow-wrap:anywhere]">
      رابط القسم بيفتح عند: <strong className="text-[var(--text-main)]"><BidiText text={title} /></strong>.
      هذا رابط عام للقسم؛ نسخه ما بيغيّر موضع الرجوع المحفوظ ولا بينقله لحدا. نتائج الفحص وعلامات القائمة بتضلّ في متصفحك.
    </p>
  </>;
}
