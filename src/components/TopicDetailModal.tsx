import React from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { createPortal } from 'react-dom';
import { Headphones, Volume2, X, BarChart3, ExternalLink, ArrowLeft } from 'lucide-react';
import { TopicItem } from '@/src/types/topic.ts';
import { formatReadingTime } from '@/src/utils/searchUtils.ts';
import { MermaidViewer } from '@/src/components/MermaidViewer.tsx';
import { getTopicDiagramSources } from '@/src/utils/diagramEngine';
import { BidiText } from '@/src/components/BidiText';
import { ApplicationChecklist } from '@/src/components/ApplicationChecklist';
import { TopicLearningActivities } from '@/src/components/TopicLearningActivities';
import { TopicHtmlContent } from '@/src/components/TopicHtmlContent';
import { getTopicImprovementStatus } from '@/src/lib/educationalRoadmap.ts';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import type { TopicStorageStatus } from '@/src/lib/topicStorage';


type PreviewNeighbor = Pick<TopicItem, 'number' | 'title' | 'publicationStatus'>;

interface TopicDetailModalProps {
  topic: TopicItem;
  onClose: () => void;
  onOpenFullLesson: () => void;
  onNavigateTopic: (direction: 'next' | 'prev') => void;
  nextTopic?: PreviewNeighbor;
  previousTopic?: PreviewNeighbor;
  totalTopics: number;
  catalogIsFiltered?: boolean;
  openDiagramInitially?: boolean;
  opener?: HTMLElement | null;
  getFallbackReturnTarget?: () => HTMLElement | null;
  onListen: (topic: TopicItem, opener: HTMLButtonElement) => void;
  isCurrentlySpeaking: boolean;
  isBookmarked: boolean;
  bookmarkStatus: TopicStorageStatus;
  onToggleBookmark: (topicId: string) => void;
}

export const TopicDetailModal: React.FC<TopicDetailModalProps> = ({
  topic,
  onClose,
  onOpenFullLesson,
  onNavigateTopic,
  nextTopic,
  previousTopic,
  totalTopics,
  catalogIsFiltered = false,
  openDiagramInitially = false,
  opener,
  getFallbackReturnTarget,
  onListen,
  isCurrentlySpeaking,
  isBookmarked,
  bookmarkStatus,
  onToggleBookmark,
}) => {
  const hasNext = Boolean(nextTopic);
  const hasPrev = Boolean(previousTopic);
  const reduceMotion = useReducedMotion();
  const openerRef = React.useRef(opener);
  const contentContainerRef = React.useRef<HTMLDivElement>(null);
  const diagramSectionRef = React.useRef<HTMLDivElement>(null);
  const diagramToggleRef = React.useRef<HTMLButtonElement>(null);
  const diagramPanelId = React.useId();
  const bookmarkHelpId = React.useId();
  const bookmarkStatusId = React.useId();
  const bookmarkWarning = bookmarkStatus === 'write-error'
    ? 'تعذّر حفظ المفضلة؛ اختيارك ظاهر لهذه الجلسة فقط وقد يضيع عند إعادة التحميل.'
    : bookmarkStatus === 'read-error'
      ? 'تعذّرت قراءة المفضلة؛ القائمة غير مؤكّدة، وقد تضيع اختياراتك عند إعادة التحميل.'
      : bookmarkStatus === 'invalid'
        ? 'بيانات المفضلة غير صالحة؛ بقيت دون تغيير، وقد تضيع اختياراتك عند إعادة التحميل.'
        : bookmarkStatus === 'loading' ? 'جارٍ التحقق من المفضلة المحلية.' : '';
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const closeButtonRef = React.useRef<HTMLButtonElement>(null);
  const prevButtonRef = React.useRef<HTMLButtonElement>(null);
  const nextButtonRef = React.useRef<HTMLButtonElement>(null);
  const activatedNeighbor = React.useRef<'prev' | 'next' | null>(null);
  const [readingProgress, setReadingProgress] = React.useState<number>(0);
  const [showDiagram, setShowDiagram] = React.useState<boolean>(topic.diagramCount > 0);
  const status = getTopicImprovementStatus(topic.slug);
  const learningContent = getTopicLearningContent(topic.slug);

  React.useEffect(() => setShowDiagram(topic.diagramCount > 0), [topic.slug, topic.diagramCount]);

  React.useEffect(() => {
    if (!openDiagramInitially || topic.diagramCount < 1) return;
    const frame = requestAnimationFrame(() => diagramSectionRef.current?.scrollIntoView({ block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [topic.slug, topic.diagramCount, openDiagramInitially]);

  // Keep latest callbacks in ref to avoid stale closures during rapid key presses.
  const keyActionRef = React.useRef({ onClose, onNavigateTopic, hasNext, hasPrev });
  React.useLayoutEffect(() => {
    keyActionRef.current = { onClose, onNavigateTopic, hasNext, hasPrev };
  });

  // Install before the committed dialog can receive input. A cold preview
  // can be observed before passive effects run (especially with a busy catalog).
  // Keep Escape, Tab and the guarded topic shortcuts ready on that first commit.
  React.useLayoutEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        keyActionRef.current.onClose();
        return;
      }

      // Keep Tab inside the dialog, including HTML controls added by the lesson.
      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])',
        )).filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first) {
          e.preventDefault();
          dialogRef.current.focus();
        } else if (e.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      // Keep native arrow-key behavior on controls and inside scrollable lesson content.
      const target = e.target;
      if (!(target instanceof HTMLElement) || target.closest('input, textarea, select, button, a, summary, [role="slider"], [contenteditable="true"], [data-code-overflow], [data-code-reading-focus], [data-diagram-scroll], [data-overflow-x], [data-table-reading-focus]') || e.altKey || e.ctrlKey || e.metaKey) return;

      // Plain authored snippets also become native scroll regions when their
      // text is wider than the preview. Do not turn those arrows into navigation.
      const plainCode = target.closest('pre');
      if (plainCode && plainCode.scrollWidth > plainCode.clientWidth + 1 &&
          ['auto', 'scroll'].includes(getComputedStyle(plainCode).overflowX)) return;

      if (e.key === 'ArrowLeft') {
        if (keyActionRef.current.hasNext) {
          e.preventDefault();
          keyActionRef.current.onNavigateTopic('next');
        }
      } else if (e.key === 'ArrowRight') {
        if (keyActionRef.current.hasPrev) {
          e.preventDefault();
          keyActionRef.current.onNavigateTopic('prev');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Establish the modal focus/inert boundary in the same commit as the
  // dialog itself. Visible markup must not remain keyboard-active behind it.
  // Capture the opener once; changing topics keeps focus in the dialog.
  React.useLayoutEffect(() => {
    const returnTarget = openerRef.current ?? (document.activeElement instanceof HTMLElement ? document.activeElement : null);
    const originalOverflow = document.body.style.overflow;
    const background = Array.from(document.querySelectorAll<HTMLElement>(
      '#main-content, body > [role="banner"], body > footer, body > a[href="#main-content"]',
    )).map((element) => ({ element, wasInert: element.inert }));
    for (const { element } of background) element.inert = true;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus({ preventScroll: true });
    const keepFocusInside = (event: FocusEvent) => {
      if (dialogRef.current && !dialogRef.current.contains(event.target as Node)) {
        closeButtonRef.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener('focusin', keepFocusInside);
    return () => {
      document.removeEventListener('focusin', keepFocusInside);
      document.body.style.overflow = originalOverflow;
      for (const { element, wasInert } of background) element.inert = wasInert;
      if (returnTarget?.isConnected && !returnTarget.closest('[inert]')) {
        returnTarget.focus({ preventScroll: true });
      } else {
        const fallback = getFallbackReturnTarget?.();
        if (fallback?.isConnected && !fallback.closest('[inert]')) {
          fallback.focus({ preventScroll: true });
          fallback.scrollIntoView({ block: 'center', behavior: 'instant' });
        } else {
          document.getElementById('main-content')?.focus({ preventScroll: true });
        }
      }
    };
  }, []);

  // Reaching a boundary can disable the focused navigation button. Keep
  // the learner in the navigation unless they have already moved on.
  React.useEffect(() => {
    const active = document.activeElement;
    const direction = activatedNeighbor.current;
    activatedNeighbor.current = null;
    if (!dialogRef.current?.contains(active) || active?.matches(':disabled')) {
      const neighbor = direction === 'prev' ? nextButtonRef.current : direction === 'next' ? prevButtonRef.current : null;
      if (neighbor && !neighbor.disabled) {
        neighbor.focus({ preventScroll: true });
        return;
      }
      closeButtonRef.current?.focus({ preventScroll: true });
    }
  }, [topic.slug]);

  // Calculate Reading Progress on scroll
  React.useEffect(() => {
    const container = contentContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const { scrollTop, scrollHeight, clientHeight } = container;
      const totalScroll = scrollHeight - clientHeight;
      if (totalScroll > 0) {
        const percent = Math.min(100, Math.max(0, (scrollTop / totalScroll) * 100));
        setReadingProgress(percent);
      } else {
        setReadingProgress(0);
      }
    };

    // Reset progress when topic changes
    setReadingProgress(0);
    container.scrollTop = 0;

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [topic]);

  return createPortal(
    <motion.div
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.15 }}
      className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center sm:p-4 md:p-6 bg-slate-950/80 backdrop-blur-md modal-backdrop-root"
    >
      {/* Click outside backdrop for desktop */}
      <div
        className="absolute inset-0 hidden sm:block modal-backdrop-clickable cursor-pointer"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Main Modal Container: Fullscreen on mobile, rounded card on tablet/desktop */}
      <motion.div
        initial={reduceMotion ? false : { opacity: 1, y: 20, scale: 0.98 }}
        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }}
        transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 400, damping: 30 }}
        role="dialog"
        aria-modal="true"
        aria-label={topic.title}
        ref={dialogRef}
        tabIndex={-1}
        className="relative w-full h-full sm:h-auto sm:max-h-[92vh] max-w-5xl bg-[var(--bg-surface)] sm:border sm:border-[var(--border-color)] sm:rounded-2xl flex flex-col overflow-hidden z-10 transition-colors modal-container-box"
        style={{ boxShadow: 'var(--shadow-modal, 0 25px 50px -12px rgba(0,0,0,0.25))' }}
      >
        {/* Keep the tools fixed, but let the full lesson identity scroll with
            the explanation so enlarged titles cannot consume its viewport. */}
        <div className="preview-toolbar bg-[var(--bg-surface)] shrink-0 no-print">
          <div className="preview-toolbar-actions flex flex-wrap items-center justify-end">
            {/* Visual Mermaid Diagram Toggle Button */}
            {topic.diagramCount > 0 && <button
              onClick={() => {
                setShowDiagram((prev) => {
                  const nextVal = !prev;
                  if (nextVal && diagramSectionRef.current) {
                    setTimeout(() => {
                      diagramSectionRef.current?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth' });
                    }, 50);
                  }
                  return nextVal;
                });
              }}
              className={`min-h-[44px] min-w-[44px] px-2 sm:px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                showDiagram
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-[var(--brand-primary)] border-blue-300 dark:border-blue-700 shadow-2xs'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]'
              }`}
              title="عرض أو إخفاء المخطط البياني التفاعلي (Mermaid)"
              aria-label="عرض المخطط البياني"
              aria-expanded={showDiagram}
              aria-controls={diagramPanelId}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">المخطط البياني</span>
              <span className="hidden md:inline text-[9px] font-mono bg-[var(--brand-primary)] dark:bg-[#162c46] text-white px-1.5 py-0.2 rounded-full">
                Mermaid
              </span>
            </button>}

            {/* Print from the full reader, where the learner can review the privacy options. */}
            <Link
              href={`/learn/${encodeURIComponent(topic.slug)}#${READER_ANCHORS.print}`}
              prefetch={false}
              onNavigate={onOpenFullLesson}
              className="min-h-[44px] min-w-[44px] px-2 sm:px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 bg-[var(--bg-card-subtle)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              title="افتح الدرس الكامل للطباعة"
              aria-label="افتح الدرس الكامل للطباعة"
            >
              <svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 6 2 18 2 18 9"></polyline>
                <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path>
                <rect x="6" y="14" width="12" height="8"></rect>
              </svg>
              <span className="hidden sm:inline">خيارات الطباعة</span>
            </Link>

            {/* Heart Bookmark in Modal */}
            <button
              onClick={() => onToggleBookmark(topic.id)}
              className={`min-h-[44px] min-w-[44px] px-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center ${
                isBookmarked
                  ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-600 dark:text-rose-400'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-rose-600 hover:border-rose-300'
              }`}
              title={isBookmarked ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              aria-label={isBookmarked ? 'إزالة من المفضلة' : 'حفظ في المفضلة'}
              aria-pressed={isBookmarked}
              aria-describedby={bookmarkHelpId + (bookmarkWarning ? ' ' + bookmarkStatusId : '')}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className={`w-4 h-4 ${
                  isBookmarked ? 'fill-current text-rose-500' : 'fill-none stroke-current stroke-2'
                }`}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
              </svg>
            </button>

            {/* Audio Listen Button */}
            <button
              onClick={(event) => onListen(topic, event.currentTarget)}
              className={`min-h-[44px] min-w-[44px] px-2 sm:px-3 rounded-xl text-xs font-bold border transition-colors cursor-pointer flex items-center gap-1.5 ${
                isCurrentlySpeaking
                  ? 'bg-emerald-600 dark:bg-emerald-800 text-white border-emerald-600 dark:border-emerald-800'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-main)] border-[var(--border-color)] hover:border-[var(--brand-primary)]'
              }`}
              title="الاستماع الصوتي لهذا الموضوع"
              aria-label={isCurrentlySpeaking ? 'جاري القراءة' : 'الاستماع الصوتي لهذا الموضوع'}
            >
              {isCurrentlySpeaking ? <Volume2 className="w-4 h-4" /> : <Headphones className="w-4 h-4" />}
              <span className="hidden sm:inline">
                {isCurrentlySpeaking ? 'جاري القراءة' : 'استماع'}
              </span>
            </button>

            {/* Link to Full Learning Page */}
            <Link
              href={`/learn/${topic.slug}`}
              onNavigate={onOpenFullLesson}
              className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-xl text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors flex items-center gap-1.5"
              title="الانتقال إلى صفحة التعلم الكاملة"
              aria-label="قراءة الموضوع كاملاً"
            >
              <span className="hidden sm:inline">صفحة التعلم</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            {/* Close Button with Esc Hint */}
            <button
              onClick={onClose}
              ref={closeButtonRef}
              className="min-h-[44px] min-w-[44px] px-2.5 rounded-xl bg-[var(--bg-card-subtle)] hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 text-[var(--text-muted)] border border-[var(--border-color)] flex items-center justify-center gap-1 text-xs font-bold transition-colors cursor-pointer"
              title="إغلاق النافذة (Escape)"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
              <kbd className="hidden sm:inline text-[10px] font-mono text-[var(--text-muted)] bg-[var(--border-color)]/60 px-1 py-0.2 rounded">
                Esc
              </kbd>
            </button>
          </div>
          <p id={bookmarkHelpId} className="sr-only">المفضلة بتضيف رابط الدرس لقائمتك، ما بتحفظ نسخة للقراءة بدون نت.</p>
          <p role="status" aria-label="حالة حفظ المفضلة" aria-live="polite" className={bookmarkWarning
            ? 'mx-2 mb-2 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-xs leading-5 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200'
            : 'sr-only'}>
            <span id={bookmarkStatusId}>{bookmarkWarning}</span>
          </p>
        </div>

        {/* Formal Publication Header for PDF Print Only */}
        <div className="hidden print:block p-6 mb-2 border-b-2 border-slate-800 text-right bg-white text-slate-900">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-300 text-[10pt] font-mono text-slate-600">
            <span>الدليل الهندسي الشامل: بناء وبرمجة المشاريع ونمذجة الأنظمة بالذكاء الاصطناعي</span>
            <span>تاريخ الطباعة: {new Date().toLocaleDateString('ar-EG')}</span>
          </div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2 py-0.5 bg-blue-700 text-white font-mono font-bold text-xs rounded">
              الموضوع #{topic.number}
            </span>
            <span className="text-xs font-bold text-blue-800">{topic.stageTag} · {topic.categoryName}</span>
          </div>
          <h1 className="text-xl font-black text-slate-900 mb-1">{topic.title}</h1>
          <p className="text-xs text-blue-900 font-bold mb-2">{topic.subtitle}</p>
          <p className="text-xs text-slate-600 mb-3 leading-relaxed">{topic.summary}</p>
          <div className="flex items-center gap-3 text-[9pt] text-slate-500 font-mono">
            <span>⏱️ وقت القراءة التقديري: {formatReadingTime(topic.readingTimeMinutes)}</span>
            <span>·</span>
            <span>الوسوم: {topic.tags.join('، ')}</span>
          </div>
        </div>

        {/* Visual Reading Progress Bar Track */}
        <div
          className="w-full h-1 sm:h-1.5 bg-[var(--border-color)]/60 shrink-0 relative overflow-hidden no-print"
          role="progressbar"
          aria-valuenow={Math.round(readingProgress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="نسبة التمرير داخل المعاينة"
        >
          <div
            className="h-full reading-progress-bar transition-[width] duration-75 ease-out"
            style={{ width: `${readingProgress}%` }}
          />
        </div>

        {/* Scrollable Content Area */}
        <div
          ref={contentContainerRef}
          role="region"
          aria-label="محتوى معاينة الدرس"
          tabIndex={0}
          className="min-h-0 flex-1 overflow-y-auto p-3.5 sm:p-6 md:p-8 bg-[var(--bg-body)] content-area modal-content-area space-y-6 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[var(--focus-ring)]"
        >
          <section className="preview-identity space-y-3" aria-label="ملخص الموضوع">
            <div className="no-print flex flex-wrap items-center gap-2 text-xs font-bold text-[var(--brand-primary)]">
              <bdi dir="ltr" className="preview-topic-number rounded-xl bg-linear-to-br from-blue-700 to-blue-500 text-white font-mono font-black flex items-center justify-center shrink-0">{topic.number}</bdi>
              <span>{topic.stageTag}</span>
              <span aria-hidden="true" className="opacity-40">·</span>
              <span className="text-[var(--text-muted)]">{topic.categoryName}</span>
              <span aria-hidden="true" className="opacity-40">·</span>
              <span className="inline-flex items-center gap-1 text-[var(--text-muted)] bg-[var(--bg-card-subtle)] px-1.5 py-1 rounded">
                <span aria-hidden="true">⏱️</span><span>{formatReadingTime(topic.readingTimeMinutes)}</span>
              </span>
            </div>
            <h2 className="no-print text-lg sm:text-2xl font-black text-[var(--text-main)] leading-snug">{topic.title}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/40 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                حالة التوفر: {status.availabilityLabel}
              </span>
              <span className="rounded-full border border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                حالة التحسين: {status.improvementLabel}
              </span>
              <span className="rounded-full border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                {status.groupProposalLabel}
              </span>
            </div>
            <p className="text-sm font-bold text-[var(--brand-primary)]">{topic.subtitle}</p>
            <p className="text-sm leading-7 text-[var(--text-muted)]">{topic.summary}</p>
          </section>
          {/* Unified Project Contract Section (Wave 1) */}
          {(topic.goal || topic.steps.length > 0 || topic.outputs.length > 0) && (
            <section className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/50 dark:bg-emerald-950/20 p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-emerald-200/60 dark:border-emerald-900/60 pb-3">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    التطبيق على مشروعك
                  </span>
                  <span className="text-xs text-emerald-800 dark:text-emerald-300 font-bold">
                    {topic.stageTag}
                  </span>
                </div>
                <Link
                  href={`/learn/${topic.slug}`}
                  onNavigate={onOpenFullLesson}
                  className="min-h-[44px] min-w-[44px] text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline inline-flex items-center gap-1"
                >
                  <span>عرض في صفحة التعلم الكاملة</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </Link>
              </div>

              {topic.goal && (
                <div>
                  <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-200 mb-1">
                    الهدف من الموضوع:
                  </h4>
                  <p className="text-xs sm:text-sm leading-6 text-slate-700 dark:text-slate-300">
                    {topic.goal}
                  </p>
                </div>
              )}

              {topic.outputs && topic.outputs.length > 0 && (
                <div>
                  <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-200 mb-1.5">
                    المخرجات المطلوبة:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {topic.outputs.map((out) => (
                      <span
                        key={out}
                        dir="auto"
                        className="min-w-0 max-w-full [overflow-wrap:anywhere] px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-xs font-mono font-bold text-emerald-800 dark:text-emerald-300"
                      >
                        <BidiText text={out} />
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {topic.steps && topic.steps.length > 0 && (
                <div>
                  <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-200 mb-2">
                    خطوات التطبيق على مشروعك:
                  </h4>
                  <ol className="space-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pr-2">
                    {topic.steps.map((step, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-5 h-5 rounded-full bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-200 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><BidiText text={step.replace(/^\d+\.\s*/, '')} /></span>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {topic.checklist && topic.checklist.length > 0 && (
                <div>
                  <h4 className="text-xs font-black text-emerald-900 dark:text-emerald-200 mb-2">
                    قائمة تحقق التطبيق
                  </h4>
                  <ApplicationChecklist topic={topic} items={topic.checklist} />
                </div>
              )}
            </section>
          )}

          {/* Interactive Mermaid Diagram Viewer Section */}
          {topic.diagramCount > 0 && <section
            ref={diagramSectionRef}
            className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5 sm:p-5 shadow-xs transition-all"
            aria-label="المخطط الهندسي التفاعلي"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <BarChart3 className="w-5 h-5 text-[var(--brand-primary)]" />
                <h3 className="text-xs sm:text-sm font-black text-[var(--text-main)]">
                  المخطط الهندسي التفاعلي (Mermaid.js)
                </h3>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span>100% محلي · بدون أي API</span>
                </span>
              </div>

              <button
                type="button"
                ref={diagramToggleRef}
                aria-expanded={showDiagram}
                aria-controls={diagramPanelId}
                onClick={() => setShowDiagram((prev) => !prev)}
                className="min-h-[44px] min-w-[44px] text-xs font-bold text-[var(--brand-primary)] hover:underline flex items-center gap-1 cursor-pointer"
                title={showDiagram ? 'طي المخطط' : 'إظهار المخطط'}
              >
                <span>{showDiagram ? 'طي المخطط' : 'إظهار المخطط'}</span>
                <span className="text-[10px]">{showDiagram ? '▲' : '▼'}</span>
              </button>
            </div>

            <div id={diagramPanelId} hidden={!showDiagram}>
              {showDiagram && <MermaidViewer topic={topic} sources={getTopicDiagramSources(topic)} contentVersion={learningContent?.contentVersion ?? null} />}
            </div>
            {!showDiagram && (
              <button
                type="button"
                onClick={() => {
                  // The placeholder disappears upon expansion. Move focus to
                  // the persistent disclosure button before removing it.
                  diagramToggleRef.current?.focus({ preventScroll: true });
                  setShowDiagram(true);
                }}
                className="min-h-[44px] w-full p-3 rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-center text-xs text-[var(--text-muted)] cursor-pointer hover:border-[var(--brand-primary)] hover:text-[var(--text-main)] transition-colors"
              >
                المخطط مطوي حالياً. انقر هنا أو على زر «المخطط البياني» بالأعلى لفتحه فورياً.
              </button>
            )}
          </section>}

          {/* Rendered HTML Content */}
          <TopicHtmlContent key={topic.slug} html={topic.htmlContent} topic={topic} />
          {learningContent && <TopicLearningActivities key={`${topic.slug}:${learningContent.contentVersion}`} topic={topic} content={learningContent} onOpenFullLesson={onOpenFullLesson} />}
        </div>

        {/* Preview neighbors use the course order, not the filtered cards beneath the dialog. */}
        <div className="preview-neighbors grid shrink-0 grid-cols-2 items-center gap-x-2 gap-y-1.5 border-t border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2.5 sm:grid-cols-3 sm:px-6 no-print">
          <div className="preview-neighbor-status col-span-2 text-center text-[11px] text-[var(--text-muted)] sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:text-xs">
            <span>موضوع {topic.number} · {totalTopics} موضوعًا متاحًا</span>
            <span className="mx-1 opacity-40">·</span>
            <span className="font-bold text-[var(--brand-primary)]">{Math.round(readingProgress)}%</span>
            <span className="hidden md:inline"> · الأسهم <bdi dir="ltr">← →</bdi> للتنقّل خارج المقاطع القابلة للتمرير</span>
            {catalogIsFiltered && (
              <p id="preview-course-order" className="mt-0.5">التنقّل حسب ترتيب المسار، مش حسب الفلتر الحالي.</p>
            )}
          </div>
          {([
            ['prev', previousTopic, 'السابق في المسار', '→', 'col-start-1 sm:row-start-1'],
            ['next', nextTopic, 'التالي في المسار', '←', 'col-start-2 sm:col-start-3 sm:row-start-1'],
          ] as const).map(([direction, destination, label, arrow, column]) => {
            const description = [
              destination && `preview-${direction}-destination`,
              catalogIsFiltered && 'preview-course-order',
            ].filter(Boolean).join(' ');
            return <button key={direction} ref={direction === 'prev' ? prevButtonRef : nextButtonRef}
              type="button" onKeyDown={event => {
                // At a course boundary focus moves to the opposite button; a held Enter must not activate it.
                if (event.key === 'Enter' && event.repeat) event.preventDefault();
              }} onClick={event => {
                activatedNeighbor.current = document.activeElement === event.currentTarget ? direction : null;
                onNavigateTopic(direction);
              }}
              disabled={!destination}
              aria-label={label}
              aria-describedby={description || undefined}
              title={destination?.publicationStatus === 'legacy-pending-migration' && direction === 'next'
                ? 'الموضوع التالي متاح للقراءة؛ خطوات التطبيق والمخرجات قيد الاستكمال' : destination?.title}
              className={`${column} min-h-[44px] min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 py-1 text-xs font-bold text-[var(--text-main)] transition-colors hover:bg-[var(--border-color)] disabled:cursor-not-allowed disabled:opacity-40 sm:px-4`}>
              <span className="flex flex-wrap items-center justify-center gap-1.5">
                {direction === 'prev' && <span aria-hidden="true" dir="ltr">{arrow}</span>}
                <span>{label}</span>
                {direction === 'next' && <span aria-hidden="true" dir="ltr">{arrow}</span>}
              </span>
              {destination && <span id={`preview-${direction}-destination`} className="preview-destination mt-0.5 line-clamp-2 break-words text-[.6875rem] font-medium leading-snug text-[var(--text-muted)]">
                موضوع <bdi dir="ltr">{destination.number}</bdi>: <BidiText text={destination.title} />
              </span>}
            </button>;
          })}
        </div>
      </motion.div>

    </motion.div>,
    document.body,
  );
};

// Keep authored markup in the lazy preview, not in the catalog bundle.
// Keep the presence controller in the lazily loaded preview module. It stays
// mounted after the preview closes so the existing exit/focus cleanup runs.
export function TopicPreviewPresence({ detail }: { detail: TopicDetailModalProps | null }) {
  return <AnimatePresence>{detail && <TopicDetailModal {...detail} />}</AnimatePresence>;
}

export { getTopicBySlug as getPreviewTopic } from '@/src/lib/topicRegistry';
