'use client';

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Link2 } from 'lucide-react';
import { useCopyTextScope } from './CopyTextScope';

// Keep one pending browser write per public-link group, even when filtering
// removes its originating control. A generation also invalidates earlier
// success feedback when a newer attempt begins and settles in one render.
const CopyLinkScope = createContext<{
  busy: boolean; generation: number; begin: () => number | false; end: () => void;
} | null>(null);

export function CopyPageLinkScope({ children }: { children: ReactNode }) {
  const inFlight = useRef(false);
  const [busy, setBusy] = useState(false);
  const nextGeneration = useRef(0);
  const [generation, setGeneration] = useState(0);
  const begin = useCallback(() => {
    if (inFlight.current) return false;
    inFlight.current = true;
    setBusy(true);
    const started = ++nextGeneration.current;
    setGeneration(started);
    return started;
  }, []);
  const end = useCallback(() => {
    inFlight.current = false;
    setBusy(false);
  }, []);
  return <CopyLinkScope.Provider value={{ busy, generation, begin, end }}>{children}</CopyLinkScope.Provider>;
}

type CopyState = { kind: 'idle' } | { kind: 'copied'; manualUrl?: string } | { kind: 'manual'; url: string; availableOnly?: boolean };

export function CopyPageLink({ path, label, buttonClass, describedBy, afterHydration = false, shareTextClipboard = false }: {
  path: string; label: string; buttonClass: string; describedBy?: string; afterHydration?: boolean; shareTextClipboard?: boolean;
}) {
  const id = useId();
  const linkScope = useContext(CopyLinkScope);
  const textScope = useCopyTextScope();
  const scope = shareTextClipboard ? textScope ?? linkScope : linkScope;
  const button = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const manualPanel = useRef<HTMLDivElement>(null);
  const request = useRef(0);
  const ownLinkGeneration = useRef(0);
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [state, setState] = useState<CopyState>({ kind: 'idle' });
  const [selectionFailed, setSelectionFailed] = useState(false);
  const [ready, setReady] = useState(!afterHydration);
  const manualUrl = state.kind === 'manual' ? state.url : state.kind === 'copied' ? state.manualUrl : undefined;
  const waitingForOther = !!scope?.busy && !pending;
  useEffect(() => setReady(true), []);

  useEffect(() => {
    if (state.kind !== 'copied') return;
    const supersededLink = linkScope !== null && scope === linkScope && ownLinkGeneration.current !== linkScope.generation;
    if (supersededLink || (shareTextClipboard && waitingForOther)) {
      // A prior success no longer describes the latest clipboard attempt.
      // Retain a manually selectable link if a successful retry kept it open.
      setState(state.manualUrl ? { kind: 'manual', url: state.manualUrl, availableOnly: true } : { kind: 'idle' });
    }
  }, [linkScope, scope, shareTextClipboard, waitingForOther, state]);

  function selectLink() {
    const field = input.current;
    if (!field) return;
    try {
      field.focus();
      field.select();
      setSelectionFailed(document.activeElement !== field || field.selectionStart !== 0 || field.selectionEnd !== field.value.length);
    } catch {
      setSelectionFailed(true);
    }
  }

  function dismissManualLink() {
    // A pending copy reply must not reopen a panel the learner dismissed.
    request.current += 1;
    setState({ kind: 'idle' });
    setSelectionFailed(false);
    button.current?.focus();
  }

  async function copy() {
    if (inFlight.current) return;
    const started = scope?.begin();
    if (scope && !started) return;
    if (typeof started === "number") ownLinkGeneration.current = started;
    inFlight.current = true;
    setPending(true);
    const revision = ++request.current;
    setSelectionFailed(false);
    // Callers supply only a fixed public path and optional authored anchor;
    // the current search parameters and any private state are not included.
    const url = new URL(path, window.location.origin).href;
    const isCurrent = () => Boolean(button.current?.isConnected && button.current.getClientRects().length)
      && request.current === revision;
    try {
      await navigator.clipboard.writeText(url);
      if (isCurrent()) {
        // A successful retry should not unmount a link that the learner is selecting.
        const keepOpen = manualPanel.current?.contains(document.activeElement);
        setState({ kind: 'copied', manualUrl: keepOpen ? url : undefined });
      }
    } catch {
      if (isCurrent()) setState({ kind: 'manual', url });
    } finally {
      inFlight.current = false;
      setPending(false);
      scope?.end();
    }
  }

  if (!ready) return null;

  return (
    <>
      <button ref={button} type="button" onClick={copy} onKeyDown={event => {
        // A held Enter must not write again after the first clipboard promise
        // settles, or when manual dismissal returns focus to this button.
        if (event.key === 'Enter' && event.repeat) event.preventDefault();
      }} aria-disabled={pending || waitingForOther || undefined} aria-describedby={[describedBy,waitingForOther?id+'-copy-status':null].filter(Boolean).join(' ')||undefined} className={buttonClass}>
        <Link2 className="h-4 w-4" aria-hidden="true" /> نسخ {label}
      </button>
      <div id={id+'-copy-status'} role="status" className={!pending && !waitingForOther && state.kind === 'idle' ? 'sr-only' : 'basis-full text-xs leading-6 text-[var(--text-muted)]'}>
        {pending ? `جارٍ نسخ ${label}…` : waitingForOther ? (shareTextClipboard?'في عملية نسخ أخرى جارية. انتظر انتهاءها ثم اضغط النسخ من جديد.':'في عملية نسخ رابط أخرى جارية. انتظر انتهاءها ثم اضغط النسخ من جديد.') : state.kind === 'copied' ? (selectionFailed && manualUrl
          ? `تم نسخ ${label}. تعذّر تحديد النص داخل الحقل؛ تقدر تحدّده بنفسك.`
          : `تم نسخ ${label}.`)
          : state.kind === 'manual' ? (selectionFailed
            ? `تعذّر تحديد ${label}. حدّد النص بنفسك داخل الحقل وانسخه.`
            : state.availableOnly ? 'الرابط هنا متاح للنسخ اليدوي؛ بدأت محاولة نسخ أخرى.'
            : 'تعذّر النسخ التلقائي. حدّد الرابط أدناه وانسخه يدويًا.') : ''}
      </div>
      {manualUrl && (
        <div ref={manualPanel} className="min-w-0 basis-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3"
          onKeyDown={event => {
            // Leave composition (including the legacy 229 signal) to the input method.
            if (event.key !== 'Escape' || event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            event.stopPropagation();
            // A held key is not a new decision to dismiss a selected field.
            if (!event.repeat) dismissManualLink();
          }}>
          <label htmlFor={id} className="text-xs font-bold text-[var(--text-main)]">{label} للنسخ اليدوي</label>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <input
              ref={input}
              id={id}
              type="text"
              inputMode="url"
              readOnly
              dir="ltr"
              value={manualUrl}
              className="min-h-[44px] min-w-0 flex-1 basis-48 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 text-left text-xs text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            />
            <button
              type="button"
              className={buttonClass}
              onClick={selectLink}
            >
              تحديد {label}
            </button>
            <button type="button" className={buttonClass} onClick={dismissManualLink}
              aria-label={`إغلاق النسخ اليدوي: ${label}`}>إغلاق النسخ اليدوي</button>
          </div>
        </div>
      )}
    </>
  );
}
