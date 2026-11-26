'use client';

import { useEffect } from 'react';

/**
 * FAQ answers live in <details> disclosures. Browsers print closed disclosures
 * without their content, which would make a printed FAQ a list of questions
 * with no answers. Open every FAQ disclosure just before printing and close
 * the ones we opened afterwards, leaving the user's own open/close state alone.
 */
export function FaqPrintExpander() {
  useEffect(() => {
    const MARK = 'data-print-opened';
    const openAll = () => {
      document.querySelectorAll<HTMLDetailsElement>('details.faq-item').forEach((details) => {
        if (!details.open) {
          details.setAttribute(MARK, '1');
          details.open = true;
        }
      });
    };
    const closeOurs = () => {
      document.querySelectorAll<HTMLDetailsElement>(`details.faq-item[${MARK}]`).forEach((details) => {
        details.open = false;
        details.removeAttribute(MARK);
      });
    };
    window.addEventListener('beforeprint', openAll);
    window.addEventListener('afterprint', closeOurs);
    return () => {
      window.removeEventListener('beforeprint', openAll);
      window.removeEventListener('afterprint', closeOurs);
    };
  }, []);
  return null;
}
