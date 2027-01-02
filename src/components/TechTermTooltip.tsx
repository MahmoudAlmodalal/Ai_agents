'use client';

import React, { useState, useRef, useEffect, useLayoutEffect, useId, useSyncExternalStore, ReactNode } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import { BookOpen, ExternalLink, X } from 'lucide-react';
import { getGlossaryTerm, GlossaryDefinition } from '@/src/data/glossaryTerms.ts';
import { BidiText, formatBidiString } from '@/src/components/BidiText.tsx';
import { normalizeArabic } from '@/src/utils/searchUtils.ts';

interface TechTermTooltipProps {
  term: string;
  definition?: GlossaryDefinition;
  children: ReactNode;
  className?: string;
}

const subscribeToHydration = () => () => {};
const onClient = () => true;
const onServer = () => false;

export const TechTermTooltip: React.FC<TechTermTooltipProps> = ({
  term,
  definition: customDef,
  children,
  className = '',
}) => {
  const interactive = useSyncExternalStore(subscribeToHydration, onClient, onServer);
  const [mode, setMode] = useState<'closed' | 'preview' | 'open'>('closed');
  const isOpen = mode !== 'closed';
  const containerRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLAnchorElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const tooltipId = useId();
  const hoverTimer = useRef<number | null>(null);
  const def = customDef || getGlossaryTerm(term);

  function isInside(node: Node | null) {
    return Boolean(node && (containerRef.current?.contains(node) || tooltipRef.current?.contains(node)));
  }

  function clearHoverTimer() {
    if (hoverTimer.current !== null) window.clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  }

  function scheduleHoverClose() {
    clearHoverTimer();
    hoverTimer.current = window.setTimeout(() => {
      if (!isInside(document.activeElement)) setMode(current => current === 'preview' ? 'closed' : current);
    }, 180);
  }

  useEffect(() => () => clearHoverTimer(), []);

  useLayoutEffect(() => {
    if (!isOpen) return;

    function placeTooltip() {
      const panel = tooltipRef.current;
      const trigger = triggerRef.current;
      if (!panel || !trigger) return;
      const offset = 10;
      const gap = 5;
      const vw = document.documentElement.clientWidth;
      const vh = window.innerHeight;
      const anchor = trigger.getBoundingClientRect();
      if (anchor.bottom <= 0 || anchor.top >= vh || anchor.right <= 0 || anchor.left >= vw) {
        // Don't leave a detached term definition covering an unrelated card.
        // If its controls had focus, keep keyboard order without undoing the scroll.
        if (panel.contains(document.activeElement)) trigger.focus({ preventScroll: true });
        setMode('closed');
        return;
      }
      const width = Math.min(vw - offset * 2, vw < 640 ? 288 : 320);
      panel.style.width = `${width}px`;
      panel.style.maxHeight = `${vh - offset * 2}px`;
      const height = panel.getBoundingClientRect().height;
      const preferAbove = anchor.top - height - gap >= offset || anchor.top > vh - anchor.bottom;
      const y = preferAbove ? anchor.top - gap - height : anchor.bottom + gap;
      const x = (anchor.left + anchor.right - width) / 2;
      panel.style.left = `${Math.max(offset, Math.min(x, vw - width - offset))}px`;
      panel.style.top = `${Math.max(offset, Math.min(y, vh - height - offset))}px`;
    }

    placeTooltip();
    let frame = 0;
    function onViewportChange() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(placeTooltip);
    }
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [isOpen]);

  function closeAndRestoreFocus() {
    setMode('closed');
    triggerRef.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (mode === 'open') tooltipRef.current?.focus({ preventScroll: true });
  }, [mode]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!isInside(event.target as Node)) setMode('closed');
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      if (isInside(document.activeElement)) {
        event.preventDefault();
        closeAndRestoreFocus();
      } else {
        setMode('closed');
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (!def) {
    return <span className={className}>{children}</span>;
  }

  return (
    <span
      ref={containerRef}
      className={`relative inline-block ${className}`}
      onPointerEnter={(event) => {
        if (!interactive || event.pointerType !== 'mouse') return;
        clearHoverTimer();
        setMode(current => current === 'closed' ? 'preview' : current);
      }}
      onPointerLeave={interactive ? scheduleHoverClose : undefined}
      onBlur={(event) => {
        if (!isInside(event.relatedTarget as Node | null)) setMode('closed');
      }}
    >
      <a
        ref={triggerRef}
        href={def.href}
        role={interactive ? 'button' : undefined}
        onClick={(event) => {
          // The same element is a native link until the popover is ready.
          // Modified clicks can still open the definition directly.
          if (!interactive || event.defaultPrevented || event.button !== 0 ||
              event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
          event.preventDefault();
          event.stopPropagation();
          if (mode !== 'open' && event.detail === 0) {
            const anchor = event.currentTarget.getBoundingClientRect();
            // Focus can be restored without scrolling. Bring the trigger into
            // view before anchoring the panel, but never undo user scrolling
            // while the definition is already open.
            const hit = document.elementFromPoint(anchor.left + anchor.width / 2, anchor.top + anchor.height / 2);
            if (anchor.top < 0 || anchor.bottom > window.innerHeight ||
                anchor.left < 0 || anchor.right > document.documentElement.clientWidth ||
                !event.currentTarget.contains(hit)) {
              // A term can be inside the viewport but behind the sticky
              // header. Center the explicitly activated reading position,
              // so Escape returns to an actually visible trigger.
              event.currentTarget.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
            }
          }
          setMode(current => current === 'open' ? 'closed' : 'open');
        }}
        onKeyDown={(event) => {
          if (!interactive || event.nativeEvent.isComposing) return;
          // Closing by Enter restores focus here before that key is released.
          if (event.key === ' ' || (event.key === 'Enter' && event.repeat)) event.preventDefault();
        }}
        onKeyUp={(event) => {
          if (interactive && event.key === ' ' && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}
        aria-expanded={interactive ? isOpen : undefined}
        aria-haspopup={interactive ? 'dialog' : undefined}
        aria-controls={isOpen ? tooltipId : undefined}
        title={`${def.term}: ${def.label}`}
        className="inline-flex items-center gap-0.5 border-b border-dashed border-emerald-500/70 dark:border-emerald-400/70 hover:border-solid hover:border-emerald-600 dark:hover:border-emerald-300 text-inherit font-inherit cursor-help transition-colors rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
      >
        <span>{children}</span>
      </a>

      {isOpen && createPortal(
        <div
          ref={tooltipRef}
          id={tooltipId}
          tabIndex={-1}
          role="dialog"
          aria-label={def.label}
          dir="rtl"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(event) => {
            if (event.key !== 'Tab' || event.defaultPrevented || event.nativeEvent.isComposing ||
                event.altKey || event.ctrlKey || event.metaKey) return;
            const panel = event.currentTarget;
            const [first, last] = panel.querySelectorAll<HTMLElement>('[data-term-panel-control]');
            const leavesPanel = event.shiftKey
              ? event.target === panel || event.target === first
              : event.target === last;
            if (!leavesPanel) return;
            // The panel is portaled to the end of the body. Resume native Tab
            // from the inline term, not from the portal's position.
            closeAndRestoreFocus();
          }}
          onPointerEnter={clearHoverTimer}
          onPointerLeave={scheduleHoverClose}
          className="fixed z-[90] overflow-y-auto p-3 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 rounded-xl shadow-xl border border-zinc-200 dark:border-zinc-800 text-right pointer-events-auto"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5 pb-1.5 border-b border-zinc-100 dark:border-zinc-800/80">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="inline-flex p-1 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                <BookOpen className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs font-bold text-zinc-900 dark:text-zinc-50 break-words">
                {def.label}
              </span>
            </div>
            <button
              type="button"
              onClick={closeAndRestoreFocus}
              aria-label="إغلاق التلميح"
              data-term-panel-control
              className="inline-flex size-[44px] shrink-0 items-center justify-center text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300 mb-2.5">
            {def.description}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-x-2 pt-1 border-t border-zinc-100 dark:border-zinc-800/60 text-[11px]">
            <span className="text-emerald-600 dark:text-emerald-400 font-medium">
              شرح مبسط للمبتدئين
            </span>
            <Link
              href={def.href}
              onClick={() => setMode('closed')}
              data-term-panel-control
              className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1 rounded-sm text-zinc-500 hover:text-emerald-600 dark:text-zinc-400 dark:hover:text-emerald-400 transition-colors font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <span>القاموس الكامل</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>,
        document.body,
      )}
    </span>
  );
};

const TERM_PATTERN = /\b(Spec Kit|User Flow|Domain Model|Mock Data|MVP|PRD|SRS|MCP|DBML|ERD|API|UI|UX)\b/gi;

function highlightQueryText(text: string, query: string): ReactNode {
  if (!query || !query.trim()) {
    return text;
  }
  const normQuery = normalizeArabic(query.trim());
  const words = text.split(/(\s+)/);

  return (
    <>
      {words.map((word, idx) => {
        const normWord = normalizeArabic(word);
        const matches = normWord.includes(normQuery);

        return matches ? (
          <mark
            key={idx}
            className="bg-yellow-200 dark:bg-yellow-900/60 text-slate-900 dark:text-yellow-100 rounded-xs px-0.5 font-bold"
          >
            {word}
          </mark>
        ) : (
          <React.Fragment key={idx}>{word}</React.Fragment>
        );
      })}
    </>
  );
}

/**
 * Splits text and wraps recognized technical acronyms in a TechTermTooltip.
 */
export function renderWithTechTerms(
  text: string,
  searchQuery: string = ''
): ReactNode {
  if (!text) return text;

  const parts = text.split(TERM_PATTERN);
  if (parts.length === 1) {
    return searchQuery ? highlightQueryText(text, searchQuery) : text;
  }

  return parts.map((part, index) => {
    const termDef = getGlossaryTerm(part);
    if (termDef) {
      return (
        <TechTermTooltip key={`${part}-${index}`} term={part} definition={termDef}>
          {searchQuery ? highlightQueryText(part, searchQuery) : part}
        </TechTermTooltip>
      );
    }
    return (
      <React.Fragment key={index}>
        {searchQuery ? highlightQueryText(part, searchQuery) : part}
      </React.Fragment>
    );
  });
}

/**
 * Like renderWithTechTerms, but normalizes Arabic waw spacing and isolates all Latin segments in `<bdi dir="ltr">`.
 */
export function renderBidiWithTechTerms(
  text: string,
  searchQuery: string = '',
  interactive = true
): ReactNode {
  if (!text) return text;
  const normalized = formatBidiString(text);
  const parts = normalized.split(TERM_PATTERN);

  return parts.map((part, index) => {
    if (!part) return null;
    const termDef = getGlossaryTerm(part);
    if (termDef && interactive) {
      return (
        <TechTermTooltip key={`${part}-${index}`} term={part} definition={termDef}>
          <bdi dir="ltr" className="[word-break:normal]">
            {searchQuery ? highlightQueryText(part, searchQuery) : part}
          </bdi>
        </TechTermTooltip>
      );
    }
    if (searchQuery && searchQuery.trim()) {
      return (
        <React.Fragment key={index}>
          {highlightQueryText(part, searchQuery)}
        </React.Fragment>
      );
    }
    return <BidiText key={index} text={part} />;
  });
}
