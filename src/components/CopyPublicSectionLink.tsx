'use client';

import { useEffect, useState } from 'react';
import { CopyPageLink } from '@/src/components/CopyPageLink';
import type { ReaderSection } from '@/src/lib/readerPlace';

export function CopyPublicSectionLink({ slug, sections, buttonClass }: {
  slug: string;
  sections: readonly ReaderSection[];
  buttonClass: string;
}) {
  const [anchor, setAnchor] = useState<string | null>(null);

  useEffect(() => {
    function sync() {
      const fragment = window.location.hash.slice(1);
      const publicSection = sections.find(([id]) => id === fragment);
      setAnchor(publicSection && document.getElementById(publicSection[0]) ? publicSection[0] : null);
    }
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, [sections]);

  if (!anchor) return null;
  return <CopyPageLink key={anchor} path={`/learn/${encodeURIComponent(slug)}#${encodeURIComponent(anchor)}`}
    label="رابط القسم" buttonClass={buttonClass} />;
}
