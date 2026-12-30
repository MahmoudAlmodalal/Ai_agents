'use client';

import React from 'react';
import {useRouter} from 'next/navigation';
import { useToast } from '@/src/components/Toast';
import type { TopicItem } from '@/src/types/topic';
import { attachAuthoredTableScroll, prepareAuthoredTableFallback } from '@/src/lib/authoredTableScroll';
import { attachAuthoredCodeWrap } from '@/src/lib/authoredCodeWrap';
import { attachLegacyHtmlChecklist } from '@/src/lib/legacyHtmlChecklist';
import { attachAuthoredOnlineLinks } from '@/src/lib/authoredOnlineLinks';

function revealManualCodeCopy(block: HTMLElement) {
  if (block.querySelector('.manual-code-copy')) return;
  const doc = block.ownerDocument;
  const header = block.querySelector(':scope > .code-header');
  const authoredRoot = block.closest('.topic-authored-html');
  const position = authoredRoot
    ? Array.from(authoredRoot.querySelectorAll('.code-container')).indexOf(block) + 1
    : 0;
  const label = header?.querySelector('.code-lang')?.textContent?.trim().replace(/\s+/g, ' ');
  const positionLabel = position > 0 ? `المقطع ${position}` : 'المقطع الحالي';
  const contextLabel = label ? `${positionLabel} · ${label}` : positionLabel;
  const panel = doc.createElement('div');
  panel.className = 'manual-code-copy no-print flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-right text-sm text-[var(--text-main)]';
  panel.dir = 'rtl';
  panel.setAttribute('role', 'group');
  panel.setAttribute('aria-label', `مساعدة نسخ الكود: ${contextLabel}`);

  const title = doc.createElement('span');
  title.className = 'basis-full min-w-0 font-bold leading-6 [overflow-wrap:anywhere]';
  title.textContent = positionLabel;
  if (label) {
    const name = doc.createElement('bdi');
    name.dir = 'auto';
    name.className = '[overflow-wrap:anywhere]';
    name.textContent = label;
    title.append(' · ', name);
  }
  const note = doc.createElement('span');
  note.className = 'basis-full min-w-0 leading-6';
  note.textContent = 'المتصفح لم ينسخ الكود. حدّده ثم استخدم أمر النسخ على جهازك.';
  const select = doc.createElement('button');
  select.type = 'button';
  select.className = 'manual-code-select min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
  select.textContent = 'تحديد الكود للنسخ';
  select.setAttribute('aria-label', `تحديد الكود للنسخ: ${contextLabel}`);
  const close = doc.createElement('button');
  close.type = 'button';
  close.className = 'manual-code-close min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
  close.textContent = 'إغلاق مساعدة نسخ الكود';
  close.setAttribute('aria-label', `إغلاق مساعدة نسخ الكود: ${contextLabel}`);
  const actions = doc.createElement('div');
  actions.className = 'flex min-w-0 flex-wrap gap-2';
  actions.append(select, close);
  panel.append(title, note, actions);
  // Keep manual selection adjacent to its opener, before even a very long
  // source block. Do not move focus on a late clipboard rejection.
  const source = block.querySelector('pre');
  if (header) header.after(panel);
  else if (source) source.before(panel);
  else block.append(panel);
}

function selectCodeText(code: HTMLElement) {
  try {
    const doc = code.ownerDocument;
    const selection = doc.getSelection();
    if (!selection) return false;
    const range = doc.createRange();
    range.selectNodeContents(code);
    selection.removeAllRanges();
    selection.addRange(range);
    return !selection.isCollapsed && selection.rangeCount === 1;
  } catch {
    return false;
  }
}

/** Shared interaction layer for the authored HTML in either reader. */
export function TopicHtmlContent({ html, topic }: { html: string; topic: Pick<TopicItem, 'id' | 'slug'> }) {
  const { showToast } = useToast();
  const router=useRouter();
  const tableIdPrefix = React.useId();
  const [copyReady, setCopyReady] = React.useState(false);
  const [copyPending, setCopyPending] = React.useState(false);
  const clipboardInFlight = React.useRef(false);
  const root = React.useRef<HTMLDivElement>(null);
  const copyAttempts = React.useRef(new WeakMap<HTMLElement, symbol>());
  const resetTimers = React.useRef(new Map<HTMLElement, ReturnType<typeof setTimeout>>());
  // Keep React from replacing authored DOM when toast context updates. That DOM
  // contains copy feedback, checklist state and native listeners installed below.
  const markup = React.useMemo(() => ({ __html: prepareAuthoredTableFallback(html, tableIdPrefix) }), [html, tableIdPrefix]);
  const hasCopyControls = /<button\b[^>]*\bclass=(['"])[^'"<>]*\bcopy-btn\b/i.test(html);

  React.useEffect(() => {
    // Older lessons contain inline copy code. The shared handler owns copying
    // and feedback so one click cannot start competing clipboard requests.
    root.current?.querySelectorAll<HTMLElement>('.copy-btn[onclick]').forEach((button) => {
      button.removeAttribute('onclick');
    });
    setCopyReady(true);
  }, [html]);

  React.useEffect(() => {
    if (!root.current) return;
    return attachLegacyHtmlChecklist(root.current, { id: topic.id, slug: topic.slug });
  }, [html, topic.id, topic.slug]);

  React.useEffect(() => {
    if (!root.current) return;
    return attachAuthoredTableScroll(root.current, tableIdPrefix);
  }, [html, tableIdPrefix]);

  React.useEffect(() => {
    if (!root.current) return;
    return attachAuthoredCodeWrap(root.current, tableIdPrefix);
  }, [html, tableIdPrefix]);

  React.useEffect(() => {
    if (!root.current) return;
    return attachAuthoredOnlineLinks(root.current, tableIdPrefix, href=>router.push(href));
  }, [html, tableIdPrefix, router]);

  React.useEffect(() => {
    const timers = resetTimers.current;
    return () => {
      timers.forEach(clearTimeout);
      timers.clear();
    };
  }, [html]);

  React.useEffect(() => {
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      const id = window.location.hash.slice(1);
      if (!id) return;
      // Let the router finish its own fragment scroll first.
      frame = window.requestAnimationFrame(() => {
        frame = window.requestAnimationFrame(() => {
          if (window.location.hash !== `#${id}`) return;
          const target = document.getElementById(id);
          if (!target || !root.current?.contains(target)) return;
          const heading = target.matches('h2, h3, h4') ? target
            : target.matches('section') ? target.querySelector<HTMLElement>('h2, h3, h4') : null;
          if (!heading) return;
          const active = document.activeElement;
          // A native interactive descendant can already have keyboard
          // focus before hydration completes. A deferred fragment scroll
          // must not reclaim that focus (e.g. a summary about to open).
          if (active && active !== document.body && active !== document.documentElement
              && active !== target && active !== heading) return;
          heading.tabIndex = -1;
          heading.focus({ preventScroll: true });
          const headerBottom = document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0;
          window.scrollBy({ top: target.getBoundingClientRect().top - Math.max(headerBottom, 0) - 12, behavior: 'instant' });
        });
      });
    };
    update();
    window.addEventListener('hashchange', update);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', update);
    };
  }, [html]);

  const dismissCodeCopy = (panel: Element) => {
    const copy = panel.closest('.code-container')?.querySelector<HTMLElement>('.copy-btn');
    if (!copy) return;
    copyAttempts.current.delete(copy);
    copy.focus({ preventScroll: true });
    panel.remove();
    // Focus can have scrolled on a narrow viewport; restore a visible opener.
    copy.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  };

  const handleCopy = async (event: React.MouseEvent<HTMLDivElement>) => {
    if (!copyReady) return;
    const button = (event.target as Element).closest<HTMLElement>('.copy-btn, .manual-code-select, .manual-code-close');
    if (!button || !event.currentTarget.contains(button)) return;
    if (button.classList.contains('manual-code-close')) {
      const panel = button.closest('.manual-code-copy');
      if (panel) dismissCodeCopy(panel);
      return;
    }
    const block = button.closest<HTMLElement>('.code-container');
    const code = block?.querySelector<HTMLElement>('code');
    const text = code?.textContent;
    if (!block || !code || !text) return;

    if (button.classList.contains('manual-code-select')) {
      if (selectCodeText(code)) {
        showToast('تم تحديد الكود فقط. استخدم أمر النسخ على جهازك.', 'info');
      } else {
        showToast('تعذّر تحديد الكود تلقائيًا. ظلّل النص وانسخه يدويًا.', 'error');
      }
      return;
    }

    if (clipboardInFlight.current) return;
    clipboardInFlight.current = true;
    setCopyPending(true);
    // Keep keyboard focus on the native buttons but prevent another browser
    // write from completing out of order and replacing the learner's clipboard.
    const buttons = [...event.currentTarget.querySelectorAll('.copy-btn:not([aria-disabled])')];
    for (const control of buttons) control.setAttribute('aria-disabled', 'true');
    // A new attempt is pending, not a continuation of an earlier success.
    const previousFeedback = resetTimers.current.get(button);
    if (previousFeedback) clearTimeout(previousFeedback);
    resetTimers.current.delete(button);
    const originalText = button.dataset.originalCopyLabel ?? button.textContent ?? 'نسخ';
    button.dataset.originalCopyLabel = originalText;
    button.classList.remove('copied');
    // Show which exact code block is awaiting the browser. The other copy
    // controls remain in keyboard order, but cannot launch a competing write.
    button.textContent = 'بانتظار الحافظة…';
    const attempt = Symbol();
    copyAttempts.current.set(button, attempt);
    const stillCurrent = () => !!root.current?.contains(button) && copyAttempts.current.get(button) === attempt;

    try {
      await navigator.clipboard.writeText(text);
      // The topic may have changed while the clipboard request was pending.
      if (!stillCurrent()) return;
      const fallback = block.querySelector('.manual-code-copy');
      if (fallback && !fallback.contains(block.ownerDocument.activeElement)) fallback.remove();
      button.textContent = '✓ تم النسخ!';
      button.classList.add('copied');
      const previousTimer = resetTimers.current.get(button);
      if (previousTimer) clearTimeout(previousTimer);
      resetTimers.current.set(button, setTimeout(() => {
        button.textContent = originalText;
        button.classList.remove('copied');
        resetTimers.current.delete(button);
      }, 2000));
      showToast('تم نسخ المحتوى إلى الحافظة بنجاح');
    } catch {
      if (!stillCurrent()) return;
      const previousTimer = resetTimers.current.get(button);
      if (previousTimer) clearTimeout(previousTimer);
      resetTimers.current.delete(button);
      button.textContent = originalText;
      button.classList.remove('copied');
      revealManualCodeCopy(block);
      showToast('تعذّر النسخ التلقائي. خيار تحديد الكود موجود قبل الكود مباشرةً.', 'error');
    } finally {
      // A dismissed recovery panel can invalidate the attempt while the
      // browser is still pending. Restore the original label in that case too.
      if (!button.classList.contains('copied')) button.textContent = originalText;
      clipboardInFlight.current = false;
      for (const control of buttons) control.removeAttribute('aria-disabled');
      setCopyPending(false);
    }
  };

  return (
    <>
      {hasCopyControls && !copyReady && (
        <p className="no-print mb-4 rounded-xl border border-[var(--border-color)] px-3 py-2 text-sm leading-6 text-[var(--text-muted)]">
          النسخ التلقائي يحتاج <bdi dir="ltr">JavaScript</bdi>. إذا زر النسخ مش ظاهر، حدّد نص الكود أو البرومبت وانسخه يدويًا.
        </p>
      )}
      {hasCopyControls && <p role="status" aria-label="حالة نسخ كود الدرس" className="sr-only">
        {copyPending ? 'بانتظار استجابة الحافظة لنسخ المثال.' : ''}
      </p>}
      <div
        ref={root}
        data-code-copy-ready={copyReady ? "" : undefined}
        className="topic-authored-html prose dark:prose-invert max-w-none text-right"
        onClick={handleCopy}
        onKeyDown={(event) => {
          // Key repeat can outlive a clipboard promise. Only a fresh activation
          // may start another write or trigger a manual copy action.
          const action = (event.target as Element).closest('.copy-btn, .manual-code-select, .manual-code-close');
          if (event.key === 'Enter' && event.repeat && action && event.currentTarget.contains(action)) {
            event.preventDefault();
            return;
          }
          if (event.key !== 'Escape' || event.nativeEvent.isComposing ||
              event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          const panel = (event.target as Element).closest('.manual-code-copy');
          if (!panel || !event.currentTarget.contains(panel)) return;
          event.preventDefault();
          event.stopPropagation();
          dismissCodeCopy(panel);
        }}
        dangerouslySetInnerHTML={markup}
      />
    </>
  );
}
