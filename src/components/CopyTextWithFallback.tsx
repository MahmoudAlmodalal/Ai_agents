'use client';

import { useEffect, useId, useRef, useState } from 'react';

const buttonClass = 'min-h-[44px] rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] dark:border-emerald-800 dark:bg-slate-950 dark:text-emerald-300';

const itemLabels = { prompt: 'البرومبت', draft: 'المسودة', fields: 'الحقول المرجعية', command: 'الأمر', code: 'الكود' };

export function CopyTextWithFallback({ text, kind = 'prompt', contextLabel, copyOriginalPrompt = false }: {
  text: string;
  kind?: keyof typeof itemLabels;
  contextLabel?: string;
  copyOriginalPrompt?: boolean;
}) {
  const item = itemLabels[kind];
  const copyLabel = copyOriginalPrompt && kind === 'prompt' ? 'نسخ الأصل' : `نسخ ${item}`;
  const isCommand = kind === 'command';
  const id = useId();
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const copyButton = useRef<HTMLButtonElement>(null);
  const manualText = useRef<HTMLTextAreaElement>(null);
  const revision = useRef(0);
  const resetTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    setReady(true);
    return () => window.clearTimeout(resetTimer.current);
  }, []);

  async function copy() {
    const attempt = ++revision.current;
    const isCurrent = () => copyButton.current?.isConnected && attempt === revision.current;
    window.clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(text);
      if (!isCurrent()) return;
      setStatus('copied');
      resetTimer.current = window.setTimeout(() => setStatus('idle'), 1600);
    } catch {
      if (isCurrent()) setStatus('error');
    }
  }

  return (
    <>
      <button ref={copyButton} type="button" onClick={copy} disabled={!ready} aria-label={contextLabel ? `${copyLabel}: ${contextLabel}` : undefined} className={`${buttonClass} disabled:cursor-not-allowed disabled:opacity-60`}>
        {status === 'copied' && !contextLabel ? 'تم النسخ ✓' : copyLabel}
      </button>
      <p role="status" className={status === 'error' || ((isCommand || contextLabel) && status === 'copied') ? 'basis-full text-xs leading-6 text-[var(--text-muted)]' : 'sr-only'}>
        {status === 'copied' ? (isCommand ? 'تم نسخ الأمر؛ راجع المصدر الرسمي قبل تشغيله.' : `تم نسخ ${item}.`) : status === 'error' ? 'تعذر النسخ التلقائي. حدّد النص أدناه وانسخه يدويًا.' : ''}
      </p>
      {status === 'error' && (
        <div className="min-w-0 basis-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <label htmlFor={id} className="block text-xs font-bold text-[var(--text-main)]">نص {item} للنسخ اليدوي{contextLabel && <span className="sr-only">: {contextLabel}</span>}</label>
          <button
            type="button"
            className={`my-2 ${buttonClass}`}
            onClick={() => {
              manualText.current?.focus();
              manualText.current?.select();
            }}
          >
            تحديد نص {item}{contextLabel && <span className="sr-only">: {contextLabel}</span>}
          </button>
          <textarea
            ref={manualText}
            id={id}
            value={text}
            readOnly
            dir={isCommand ? 'ltr' : 'auto'}
            rows={isCommand ? 2 : 5}
            className={`block w-full resize-y rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${isCommand ? 'font-mono text-left' : ''}`}
          />
        </div>
      )}
    </>
  );
}
