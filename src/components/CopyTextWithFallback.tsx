'use client';

import { useEffect, useId, useRef, useState } from 'react';
import {useCopyTextScope} from './CopyTextScope';

const buttonClass = 'min-h-[44px] rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] dark:border-emerald-800 dark:bg-slate-950 dark:text-emerald-300';

const itemLabels = { prompt: 'البرومبت', draft: 'المسودة', fields: 'الحقول المرجعية', command: 'الأمر', code: 'الكود', path: 'المسار' };

export { CopyTextDirectoryScope } from './CopyTextScope';

export function CopyTextWithFallback({ text, kind = 'prompt', contextLabel, copyOriginalPrompt = false }: {
  text: string;
  kind?: keyof typeof itemLabels;
  contextLabel?: string;
  copyOriginalPrompt?: boolean;
}) {
  const item = itemLabels[kind];
  const copyLabel = copyOriginalPrompt && kind === 'prompt' ? 'نسخ الأصل' : `نسخ ${item}`;
  const isCommand = kind === 'command';
  const isPath = kind === 'path';
  const leftToRight = isCommand || isPath;
  const id = useId();
  const scope = useCopyTextScope();
  const [ready, setReady] = useState(false);
  const [status, setStatus] = useState<'idle' | 'pending' | 'copied' | 'error'>('idle');
  const [manualOpen, setManualOpen] = useState(false);
  const [selectionFailed, setSelectionFailed] = useState(false);
  const copyButton = useRef<HTMLButtonElement>(null);
  const manualText = useRef<HTMLTextAreaElement>(null);
  const manualPanel = useRef<HTMLDivElement>(null);
  const revision = useRef(0);
  const ownGeneration = useRef(0);
  const writeInFlight = useRef(false);
  const resetTimer = useRef<number | undefined>(undefined);
  const waitingForOther = !!scope?.busy && status !== 'pending';

  useEffect(() => {
    setReady(true);
    return () => window.clearTimeout(resetTimer.current);
  }, []);

  useEffect(() => {
    // Success for an older copy must not revive after a different control
    // has started another write to the same clipboard.
    if(scope && ownGeneration.current!==scope.generation && status==='copied'){
      window.clearTimeout(resetTimer.current);
      setStatus('idle');
    }
  }, [scope,status]);

  function selectManualText() {
    const field = manualText.current;
    if (!field) return;
    try {
      field.focus();
      field.select();
      setSelectionFailed(document.activeElement !== field || field.selectionStart !== 0 || field.selectionEnd !== field.value.length);
    } catch {
      setSelectionFailed(true);
    }
  }

  function dismissManualText() {
    // A late retry must not reopen the panel after the learner dismisses it.
    revision.current += 1;
    window.clearTimeout(resetTimer.current);
    // Closing the panel cannot cancel a browser clipboard write. Keep the
    // copy control guarded until the earlier promise settles.
    if (!writeInFlight.current) setStatus('idle');
    setManualOpen(false);
    setSelectionFailed(false);
    copyButton.current?.focus();
  }

  async function copy() {
    if (!ready || writeInFlight.current) return;
    const started = scope?.begin();
    if (scope && !started) return;
    if (typeof started === "number") ownGeneration.current = started;
    writeInFlight.current = true;
    const attempt = ++revision.current;
    setStatus('pending');
    const isCurrent = () => copyButton.current?.isConnected && attempt === revision.current;
    window.clearTimeout(resetTimer.current);
    try {
      await navigator.clipboard.writeText(text);
      if (!isCurrent()) return;
      // An in-flight retry can finish while the learner is selecting text.
      // Keep that panel mounted rather than discarding their focus/selection.
      if (!manualPanel.current?.contains(document.activeElement)) {
        setManualOpen(false);
        setSelectionFailed(false);
      }
      setStatus('copied');
      resetTimer.current = window.setTimeout(() => setStatus('idle'), 1600);
    } catch {
      if (isCurrent()) {
        setManualOpen(true);
        setStatus('error');
      }
    } finally {
      writeInFlight.current = false;
      scope?.end();
      if (copyButton.current?.isConnected && attempt !== revision.current) setStatus('idle');
    }
  }

  return (
    <>
      <button ref={copyButton} type="button" onClick={copy} onKeyDown={event => {
        // A completed write does not turn key repeat into another copy.
        if (event.key === 'Enter' && event.repeat) event.preventDefault();
      }} disabled={!ready} aria-disabled={status === 'pending' || waitingForOther || undefined} aria-describedby={waitingForOther ? id+'-status' : undefined} aria-label={contextLabel ? `${copyLabel}: ${contextLabel}` : undefined} className={`${buttonClass} disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-wait`}>
        {copyLabel}
      </button>
      <p id={id+'-status'} role={waitingForOther || isPath ? undefined : "status"} aria-live={isPath && !waitingForOther ? "polite" : undefined} aria-atomic={isPath ? true : undefined} className={status !== 'idle' || waitingForOther ? 'basis-full text-xs leading-6 text-[var(--text-muted)]' : 'sr-only'}>
        {status === 'pending' ? 'بانتظار استجابة الحافظة…' : waitingForOther ? 'في عملية نسخ أخرى جارية. انتظر انتهاءها ثم اضغط النسخ من جديد.' : status === 'copied' ? (isCommand ? 'تم نسخ الأمر؛ راجع المصدر الرسمي قبل تشغيله.' : `تم نسخ ${item}.`) : status === 'error' ? (selectionFailed ? 'تعذّر تحديد النص تلقائيًا. حدّده بنفسك داخل الحقل وانسخه.' : 'تعذر النسخ التلقائي. حدّد النص أدناه وانسخه يدويًا.') : ''}
      </p>
      {manualOpen && (
        <div ref={manualPanel} className="min-w-0 basis-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"
          onKeyDown={event => {
            // Leave composition (including the legacy 229 signal) to the input method.
            if (event.key !== 'Escape' || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            event.stopPropagation();
            // A held key is not a new decision to dismiss a selected field.
            if (!event.repeat) dismissManualText();
          }}>
          <label htmlFor={id} className="block text-xs font-bold text-[var(--text-main)]">نص {item} للنسخ اليدوي{contextLabel && <span className="sr-only">: {contextLabel}</span>}</label>
          <button
            type="button"
            className={`my-2 ${buttonClass}`}
            onClick={selectManualText}
          >
            تحديد نص {item}{contextLabel && <span className="sr-only">: {contextLabel}</span>}
          </button>
          <button type="button" className={`ms-2 my-2 ${buttonClass}`} onClick={dismissManualText}>
            إغلاق النسخ اليدوي<span className="sr-only">: {item}{contextLabel && `، ${contextLabel}`}</span>
          </button>
          <textarea
            ref={manualText}
            id={id}
            value={text}
            readOnly
            dir={leftToRight ? 'ltr' : 'auto'}
            rows={leftToRight ? 2 : 5}
            className={`block w-full resize-y rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${leftToRight ? 'font-mono text-left' : ''}`}
          />
        </div>
      )}
    </>
  );
}
