'use client';

import { useEffect, useState } from 'react';
import styles from './production.module.css';

function examplesFor(ids: readonly string[]) {
  return ids.flatMap(id => {
    const label = document.getElementById(id);
    const box = label?.parentElement;
    return label?.tagName === 'SUMMARY' && box instanceof HTMLDetailsElement ? [box] : [];
  });
}

export function CollapseDraftExamples({ ids, closedMessage = 'انطوت أمثلة المراجعة فقط. القالب ما تغيّر.' }: {
  ids: readonly string[];
  closedMessage?: string;
}) {
  const [ready, setReady] = useState(false);
  const [hasOpen, setHasOpen] = useState(false);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    const examples = examplesFor(ids);
    const update = () => {
      const open = examples.some(example => example.open);
      setHasOpen(open);
      if (open) setClosed(false);
    };
    update();
    for (const example of examples) example.addEventListener('toggle', update);
    setReady(true);
    return () => {
      for (const example of examples) example.removeEventListener('toggle', update);
    };
  }, [ids]);

  if (!ready) return null;
  return <div className="no-print w-full">
    <button type="button" aria-disabled={!hasOpen || undefined}
      className={`${styles.secondary} aria-disabled:opacity-60`}
      onClick={() => {
        const open = examplesFor(ids).filter(box => box.open);
        if (!open.length) return;
        for (const box of open) box.open = false;
        setHasOpen(false);
        setClosed(true);
      }}>
      طيّ الأمثلة المفتوحة
    </button>
    <p role="status" className="mt-1 text-xs leading-6">{closed ? closedMessage : ''}</p>
  </div>;
}
