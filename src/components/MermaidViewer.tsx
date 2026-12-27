'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { TopicItem } from '@/src/types/topic.ts';
import {
  type DiagramPerspective,
  DIAGRAM_PERSPECTIVES,
  type DiagramSources,
} from '@/src/utils/diagramPerspectives';
import { getMatchingSavedTopicDiagram } from '@/src/lib/offlineStorage';

interface MermaidViewerProps {
  topic: Pick<TopicItem, 'id' | 'slug'>;
  sources: DiagramSources;
  contentVersion: number | null;
  initialPerspective?: DiagramPerspective;
  deferUntilVisible?: boolean;
  className?: string;
}

function hasFullDiagramSelection(field: HTMLTextAreaElement) {
  return document.activeElement === field && field.value.length > 0 &&
    field.selectionStart === 0 && field.selectionEnd === field.value.length;
}

function selectDiagramSource(field: HTMLTextAreaElement | null) {
  if (!field?.value) return false;
  try {
    field.focus();
    field.select();
    return hasFullDiagramSelection(field);
  } catch {
    return false;
  }
}

export const MermaidViewer: React.FC<MermaidViewerProps> = ({
  topic,
  sources,
  contentVersion,
  initialPerspective = 'architecture',
  deferUntilVisible = false,
  className = '',
}) => {
  const [perspective, setPerspective] = useState<DiagramPerspective>(initialPerspective);
  const [rendered, setRendered] = useState<{ slug: string; perspective: DiagramPerspective; version: number | null; source: string; svg: string } | null>(null);
  const [previewRequested, setPreviewRequested] = useState(!deferUntilVisible);
  const [isRendering, setIsRendering] = useState(!deferUntilVisible);
  const [renderError, setRenderError] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showRawSyntax, setShowRawSyntax] = useState<boolean>(false);
  const [wrapSource, setWrapSource] = useState(true);
  const [copyFeedback, setCopyFeedback] = useState<{
    result: 'copied' | 'manual' | 'selected';
    attempt: number;
    autoSelectFrom?: HTMLButtonElement;
  } | null>(null);
  const [isDark, setIsDark] = useState<boolean>(false);
  const [copyPending, setCopyPending] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const manualPreview = useRef<HTMLButtonElement>(null);
  const manualSource = useRef<HTMLTextAreaElement>(null);
  const codePanel = useRef<HTMLDivElement>(null);
  const sourceJumpFrom = useRef<HTMLButtonElement | null>(null);
  const latestCopy = useRef(0);
  const writingClipboard = useRef(false);
  const codePanelId = useId();
  const downloadHintId = useId();
  const panHintId = useId();
  const zoomDescriptionId = useId();
  const fitHintId = useId();
  const selected = copyFeedback?.result === 'selected';
  const manualCopy = selected || copyFeedback?.result === 'manual';
  const copied = copyFeedback?.result === 'copied';
  const codePanelOpen = showRawSyntax || manualCopy;
  const currentPerspective = DIAGRAM_PERSPECTIVES.find(item => item.id === perspective);
  const toolButton = 'min-h-[44px] min-w-[44px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

  const requestPreview = useCallback(() => {
    // The observer can run just as a keyboard user reaches the manual button.
    // Keep that focus near the diagram when its temporary button disappears.
    if (document.activeElement === manualPreview.current) containerRef.current?.focus({ preventScroll: true });
    setPreviewRequested(true);
  }, []);

  useEffect(() => {
    const canvas = containerRef.current;
    if (previewRequested || !canvas) return;
    if (!('IntersectionObserver' in window)) {
      requestPreview();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      requestPreview();
    }, { rootMargin: '240px 0px' });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [previewRequested, requestPreview]);

  // Detect dark mode from document.documentElement
  useEffect(() => {
    const checkDark = () => {
      const dark = document.documentElement.classList.contains('dark');
      setIsDark(dark);
    };
    checkDark();

    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  // Current Mermaid diagram markup
  const currentDiagramCode = sources[perspective];
  const sourceDownload = `data:text/plain;charset=utf-8,${encodeURIComponent(currentDiagramCode)}`;
  const sourceFilename = `${topic.slug}-${perspective}.mmd`;
  // A late or previous view must not be displayed or downloaded as the selected one.
  const svgContent = rendered?.slug === topic.slug && rendered.perspective === perspective
    && rendered.version === contentVersion && rendered.source === currentDiagramCode ? rendered.svg : '';
  const waitingForPreview = previewRequested && (isRendering || (!svgContent && !renderError));
  const readyToInspect = Boolean(svgContent && !waitingForPreview && !renderError);

  // Render diagram whenever topic, perspective, or dark mode changes
  useEffect(() => {
    let isCancelled = false;
    setIsRendering(previewRequested);
    setRenderError(null);

    const publish = (svg: string) => {
      if (!isCancelled) setRendered({ slug: topic.slug, perspective, version: contentVersion, source: currentDiagramCode, svg });
    };
    const renderDiagram = async () => {
      // 1. If an offline snapshot is available, load it immediately
      const savedSvg = await getMatchingSavedTopicDiagram(topic.slug, contentVersion, perspective, currentDiagramCode).catch(() => null);
      if (isCancelled) return;
      if (savedSvg) {
        publish(savedSvg);
        setIsRendering(false);
        if (!previewRequested || (typeof navigator !== 'undefined' && !navigator.onLine)) return;
      }

      if (!previewRequested) return;
      try {
        // Non-diagram topics and offline snapshots do not need the rendering engine.
        const { default: mermaid } = await import('mermaid');
        if (isCancelled) return;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: isDark ? 'dark' : 'neutral',
          fontFamily: 'inherit, system-ui, -apple-system, sans-serif',
          fontSize: 13,
          flowchart: { useMaxWidth: false, htmlLabels: true, curve: 'basis' },
          sequence: { useMaxWidth: false, showSequenceNumbers: true },
        });
        const renderId = `mermaid-${topic.id}-${perspective}-${Date.now()}`;
        const { svg } = await mermaid.render(renderId, currentDiagramCode);
        if (!isCancelled) {
          publish(svg);
          setIsRendering(false);
        }
      } catch (err: unknown) {
        if (savedSvg && !isCancelled) {
          publish(savedSvg);
          setIsRendering(false);
          return;
        }
        console.error('Mermaid render error:', err);
        if (!isCancelled) {
          setRenderError(err instanceof Error ? err.message : 'فشل في تصيير المخطط');
          setIsRendering(false);
        }
      }
    };

    renderDiagram();

    return () => {
      isCancelled = true;
    };
  }, [topic, perspective, currentDiagramCode, contentVersion, isDark, previewRequested]);

  // Reset view feedback when the displayed perspective changes.
  useEffect(() => {
    setZoomLevel(1);
    setCopyFeedback(null);
    latestCopy.current += 1;
    return () => { latestCopy.current += 1; };
  }, [topic.id, perspective, currentDiagramCode]);

  useEffect(() => {
    if (copyFeedback?.result !== 'manual' || !copyFeedback.autoSelectFrom
      || copyFeedback.attempt !== latestCopy.current
      || document.activeElement !== copyFeedback.autoSelectFrom) return;
    if (selectDiagramSource(manualSource.current)) {
      setCopyFeedback({ result: 'selected', attempt: copyFeedback.attempt });
    }
  }, [copyFeedback]);

  const handleCopyCode = async (event: React.MouseEvent<HTMLButtonElement>) => {
    if (writingClipboard.current) return;
    writingClipboard.current = true;
    setCopyPending(true);
    const trigger = event.currentTarget;
    const copyId = ++latestCopy.current;
    setCopyFeedback(null);
    try {
      await navigator.clipboard.writeText(currentDiagramCode);
      if (copyId === latestCopy.current) setCopyFeedback({ result: 'copied', attempt: copyId });
    } catch {
      if (copyId === latestCopy.current) {
        setShowRawSyntax(true);
        setCopyFeedback({
          result: 'manual',
          attempt: copyId,
          autoSelectFrom: document.activeElement === trigger ? trigger : undefined,
        });
      }
    } finally {
      // Changing the view invalidates feedback, not the browser's in-flight write.
      writingClipboard.current = false;
      setCopyPending(false);
    }
  };

  const updateManualSelection = (fullySelected: boolean) => {
    setCopyFeedback(current => {
      if (!current || current.attempt !== latestCopy.current || current.result === 'copied') return current;
      const result = fullySelected ? 'selected' : 'manual';
      // A selection change or blur ends any pending automatic focus attempt.
      return current.result === result && !current.autoSelectFrom
        ? current
        : { result, attempt: current.attempt };
    });
  };

  const focusCodeSource = useCallback(() => {
    const source = codePanel.current?.querySelector<HTMLElement>('pre, textarea');
    if (!source) return;
    source.focus({ preventScroll: true });
    source.scrollIntoView({ block: 'center', behavior: 'instant' });
  }, []);

  useEffect(() => {
    const trigger = sourceJumpFrom.current;
    sourceJumpFrom.current = null;
    if (codePanelOpen && trigger && document.activeElement === trigger) focusCodeSource();
  }, [codePanelOpen, focusCodeSource]);

  const openCodeFromError = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (codePanelOpen) {
      focusCodeSource();
      return;
    }
    sourceJumpFrom.current = event.currentTarget;
    setShowRawSyntax(true);
  };

  const toggleCodePanel = () => {
    latestCopy.current += 1;
    setShowRawSyntax(!codePanelOpen);
    setCopyFeedback(null);
  };

  // Download SVG file
  const handleDownloadSvg = () => {
    if (!svgContent) return;
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${topic.id}-${perspective}-diagram.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Zoom handlers
  const handleZoomIn = () => { if (readyToInspect) setZoomLevel((prev) => Math.min(prev + 0.2, 2.5)); };
  const handleZoomOut = () => { if (readyToInspect) setZoomLevel((prev) => prev <= 0.5 ? prev : Math.max(prev - 0.2, 0.5)); };
  const handleResetZoom = () => { if (readyToInspect) setZoomLevel(1); };

  function handleFitWidth() {
    const canvas = containerRef.current;
    const svg = canvas?.querySelector('.mermaid-zoombox > svg');
    if (!readyToInspect || !canvas || !svg) return;
    const naturalWidth = svg.getBoundingClientRect().width / zoomLevel;
    const { paddingLeft, paddingRight } = getComputedStyle(canvas);
    const innerWidth = canvas.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    if (innerWidth <= 1 || naturalWidth <= 0) return;
    // Leave one CSS pixel for fractional rounding at the edges of the preview.
    setZoomLevel(Math.min(1, (innerWidth - 1) / naturalWidth));
    canvas.scrollLeft = 0;
  }

  return (
    <div
      className={`rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] overflow-hidden shadow-xs ${className}`}
    >
      {/* Header Toolbar */}
      <div className="p-3 sm:p-4 bg-[var(--bg-surface)] border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3">
        {/* Perspectives Navigation */}
        <div role="group" aria-label="مناظير المخطط" className="flex flex-wrap items-center gap-1.5">
          <span aria-hidden="true" className="text-xs font-bold text-[var(--text-muted)]">
            المنظور:
          </span>
          {DIAGRAM_PERSPECTIVES.map((item) => {
            const isActive = perspective === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setPerspective(item.id)}
                className={`${toolButton} px-2.5 sm:px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                  isActive
                    ? 'bg-[var(--action-bg)] text-[var(--action-text)] border-[var(--action-bg)] shadow-xs'
                    : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--brand-primary)]/50'
                }`}
                title={item.description}
                aria-pressed={isActive}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Action Controls: Zoom, Syntax, Copy, Download */}
        <div role="group" aria-label="أدوات المخطط" className="flex w-full min-w-0 flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Zoom In */}
            <button
              onClick={handleZoomIn}
              aria-disabled={!readyToInspect || undefined}
              className={`${toolButton} aria-disabled:cursor-not-allowed aria-disabled:opacity-60 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--brand-primary)] transition-all cursor-pointer flex items-center justify-center font-bold text-sm`}
              title="تكبير (Zoom In)"
              aria-label="تكبير المخطط"
              aria-describedby={!readyToInspect ? downloadHintId : undefined}
            >
              +
            </button>

            {/* Zoom Reset */}
            <button
              onClick={handleResetZoom}
              aria-disabled={!readyToInspect || undefined}
              className={`${toolButton} aria-disabled:cursor-not-allowed aria-disabled:opacity-60 px-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all cursor-pointer flex items-center justify-center font-mono text-xs`}
              title="إعادة ضبط المقياس 100%"
              aria-label="إعادة ضبط المقياس"
              aria-describedby={readyToInspect ? zoomDescriptionId : `${zoomDescriptionId} ${downloadHintId}`}
            >
              {Math.round(zoomLevel * 100)}%
            </button>

            {/* Zoom Out */}
            <button
              onClick={handleZoomOut}
              aria-disabled={!readyToInspect || undefined}
              className={`${toolButton} aria-disabled:cursor-not-allowed aria-disabled:opacity-60 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--brand-primary)] transition-all cursor-pointer flex items-center justify-center font-bold text-sm`}
              title="تصغير (Zoom Out)"
              aria-label="تصغير المخطط"
              aria-describedby={!readyToInspect ? downloadHintId : undefined}
            >
              -
            </button>
            <button
              type="button"
              onClick={handleFitWidth}
              disabled={!readyToInspect}
              aria-describedby={fitHintId}
              className={`${toolButton} rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2.5 py-1 text-xs font-bold text-[var(--text-main)] hover:border-[var(--brand-primary)] disabled:cursor-not-allowed disabled:opacity-50`}
            >
              لائم عرض المخطط
            </button>
            <span id={zoomDescriptionId} className="sr-only" aria-live="polite">
              المقياس الحالي: {Math.round(zoomLevel * 100)} بالمئة.
            </span>
            <span id={fitHintId} className="sr-only">يعرض طرفي الرسم بعرض المعاينة الحالية. كبّر إذا صغر النص؛ الارتفاع قد يحتاج تمريرًا.</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {/* Toggle Syntax Code */}
            <button
              onClick={toggleCodePanel}
              className={`${toolButton} px-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                codePanelOpen
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border-blue-300 dark:border-blue-700'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
              }`}
              title="عرض / إخفاء كود Mermaid"
              aria-label="عرض / إخفاء كود Mermaid"
              aria-expanded={codePanelOpen}
              aria-controls={codePanelId}
            >
              <span aria-hidden="true">{'{ }'}</span>
              <span>الكود</span>
            </button>

            {/* Copy Mermaid Code */}
            <button
              onClick={handleCopyCode}
              aria-disabled={copyPending || undefined}
              className={`${toolButton} aria-disabled:cursor-wait aria-disabled:opacity-70 px-2.5 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1 ${
                copied
                  ? 'bg-emerald-600 dark:bg-emerald-800 text-white border-emerald-600 dark:border-emerald-800'
                  : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--brand-primary)]'
              }`}
              title="نسخ كود Mermaid إلى الحافظة"
              aria-label="نسخ كود Mermaid"
            >
              <span>{copied ? '✓' : '📋'}</span>
              <span className="hidden md:inline">{copied ? 'تم النسخ!' : 'نسخ'}</span>
            </button>

            {/* Download SVG */}
            <button
              onClick={handleDownloadSvg}
              disabled={!svgContent}
              aria-describedby={!svgContent ? downloadHintId : undefined}
              className={`${toolButton} px-2.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--brand-primary)] hover:border-[var(--brand-primary)] transition-all cursor-pointer flex items-center justify-center gap-1 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-50`}
              title="تنزيل المخطط كملف SVG عالي الدقة"
              aria-label="تنزيل كصورة SVG"
            >
              <span>📥</span>
              <span className="hidden md:inline">تنزيل SVG</span>
            </button>
          </div>
        </div>
        {!readyToInspect && <p id={downloadHintId} className="w-full text-xs leading-6 text-[var(--text-muted)]">
          التكبير والتصغير بعد ظهور المعاينة، وكذلك تنزيل الصورة. الكود متاح من زر الكود.
        </p>}
        <p className="w-full text-sm leading-6 text-[var(--text-muted)]" aria-live="polite">
          <strong className="text-[var(--text-main)]">{currentPerspective?.label}:</strong> {currentPerspective?.description}
        </p>
      </div>

      <p role="status" className={copyPending || copyFeedback ? 'border-b border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2 text-sm text-[var(--text-main)]' : 'sr-only'}>
        {copyPending ? 'بانتظار الحافظة قبل بدء نسخ جديد. تقدر تقرأ المصدر أو تنزّله.' : copied ? 'تم نسخ كود المخطط.'
          : selected ? 'تعذّر النسخ التلقائي. الكود محدّد لتنسخه يدويًا.'
          : manualCopy ? 'تعذّر النسخ التلقائي. حدّد كود المخطط وانسخه يدويًا.' : ''}
      </p>

      <div ref={codePanel} id={codePanelId} hidden={!codePanelOpen}>
        {codePanelOpen && (
          <div className="p-3 bg-slate-900 border-b border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-700 text-xs text-slate-300">
              <span>كود المخطط</span>
              <button type="button" aria-pressed={wrapSource} onClick={() => setWrapSource(value => !value)}
                className={`${toolButton} rounded-lg border border-slate-500 px-3 text-slate-100 aria-pressed:bg-slate-700`}>
                لفّ سطور كود المخطط
              </button>
              <button type="button" onClick={handleCopyCode} aria-disabled={copyPending || undefined}
                className={`${toolButton} aria-disabled:cursor-wait aria-disabled:opacity-70 px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs`}>
                نسخ من لوحة الكود
              </button>
              {manualCopy && <button type="button"
                className={`${toolButton} rounded-lg border border-slate-500 px-3 text-slate-100`}
                onClick={() => updateManualSelection(selectDiagramSource(manualSource.current))}>تحديد كود المخطط للنسخ</button>}
            </div>
            {manualCopy ? (
              <textarea ref={manualSource} readOnly value={currentDiagramCode} dir="ltr" rows={5} wrap={wrapSource ? 'soft' : 'off'} aria-label="كود المخطط للنسخ اليدوي"
                onSelect={event => updateManualSelection(hasFullDiagramSelection(event.currentTarget))}
                onBlur={() => updateManualSelection(false)}
                className={`w-full min-w-0 text-xs text-emerald-300 font-mono overflow-auto p-2 bg-slate-950 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 ${wrapSource ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'whitespace-pre'}`} />
            ) : (
              <pre tabIndex={0} aria-label="عرض كود المخطط" className={`text-xs text-emerald-300 font-mono overflow-auto p-2 bg-slate-950 rounded-lg max-h-48 text-left focus-visible:outline-2 focus-visible:outline-offset-2 ${wrapSource ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : 'whitespace-pre'}`} dir="ltr">{currentDiagramCode}</pre>
            )}
            <a href={sourceDownload} download={sourceFilename} aria-label={`تنزيل مصدر المخطط: ${sourceFilename}`}
              aria-describedby={`${codePanelId}-download-help`}
              className={`${toolButton} mt-2 inline-flex max-w-full flex-wrap items-center gap-x-1.5 rounded-lg border border-slate-500 px-3 text-xs font-bold text-slate-100 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2`}>
              <span>نزّل المصدر:</span> <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{sourceFilename}</bdi>
            </a>
            <p id={`${codePanelId}-download-help`} className="mt-1 text-xs leading-6 text-slate-300">
              ملف <bdi dir="ltr">.mmd</bdi> فيه كود المنظور المختار، مش صورة. افتحه بمحرّر نصوص؛ تنزيله ما بينتظر معاينة <bdi dir="ltr">SVG</bdi>.
            </p>
          </div>
        )}
      </div>

      {/* Canvas Viewport */}
      {readyToInspect && <p id={panHintId} className="px-3 py-2 text-xs leading-6 text-[var(--text-muted)]">
        المخطط الكبير قابل للتمرير. ركّز على المعاينة واستخدم الأسهم لتقرأ الأطراف.
      </p>}
      <div
        ref={containerRef}
        tabIndex={readyToInspect ? 0 : -1}
        role="region"
        aria-label="معاينة المخطط"
        aria-describedby={readyToInspect ? panHintId : undefined}
        aria-busy={waitingForPreview}
        data-diagram-scroll={readyToInspect ? '' : undefined}
        className="mermaid-viewport relative min-h-[300px] max-h-[550px] overflow-auto p-4 sm:p-6 flex [align-items:safe_center] [justify-content:safe_center] bg-[var(--bg-body)] select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
        dir="ltr"
      >
        {!previewRequested && !svgContent ? (
          <div dir="rtl" className="space-y-2 py-8 text-center text-sm text-[var(--text-muted)]">
            <p>المخطط بيتجهّز لما تقرب منه. كوده متاح من زر الكود بالأعلى.</p>
            <button ref={manualPreview} type="button" onClick={requestPreview}
              className={`${toolButton} rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 font-bold text-[var(--primary)]`}>
              اعرض المخطط الآن
            </button>
          </div>
        ) : waitingForPreview ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
            <div className="w-8 h-8 border-3 border-[var(--brand-primary)] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-bold text-[var(--text-muted)]">
              جاري تجهيز المخطط الهندسي محلياً...
            </span>
          </div>
        ) : renderError ? (
          <div dir="rtl" className="w-full min-w-0 max-w-md rounded-xl border border-rose-300 bg-rose-50 p-4 text-sm leading-7 text-rose-800 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200">
            <p className="font-bold" role="status">تعذّر عرض الصورة. كود المنظور المختار لسه متاح.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" onClick={openCodeFromError} aria-controls={codePanelId}
                className={`${toolButton} rounded-lg border border-current px-3 font-bold underline underline-offset-4`}>
                اقرأ كود المنظور هنا
              </button>
              <a href={sourceDownload}
                download={sourceFilename}
                className={`${toolButton} inline-flex items-center rounded-lg border border-current px-3 font-bold underline underline-offset-4`}>
                نزّل مصدر Mermaid بدل الصورة
              </a>
            </div>
            <details className="mt-2 text-xs">
              <summary className={`${toolButton} cursor-pointer py-2 font-bold`}>تفاصيل خطأ المعاينة</summary>
              <p dir="ltr" className="font-mono [overflow-wrap:anywhere]">{renderError}</p>
            </details>
          </div>
        ) : (
          <div
            className="mermaid-zoombox pointer-events-none"
            style={{ zoom: zoomLevel }}
            aria-hidden="true"
            dangerouslySetInnerHTML={{ __html: svgContent }}
          />
        )}
      </div>

      {/* Footer Info Strip */}
      <div className="px-3 sm:px-4 py-2 bg-[var(--bg-surface)] border-t border-[var(--border-color)] flex items-center justify-between text-xs text-[var(--text-muted)] font-medium">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>محرك تصيير محلي 100% داخل المتصفح (Zero API)</span>
        </div>
        <div className="flex items-center gap-3">
          <span>النوع: {currentPerspective?.label}</span>
          <span className="hidden sm:inline opacity-40">·</span>
          <span className="hidden sm:inline font-mono">Mermaid.js</span>
        </div>
      </div>
    </div>
  );
};
