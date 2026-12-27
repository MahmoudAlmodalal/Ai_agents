'use client';

import Link from 'next/link';
import React, { useEffect, useRef, useState } from 'react';
import { useManualTabs } from './useManualTabs';
import type { DiagramLabItem } from '@/src/data/diagram-lab.ts';
import { diagramSourceExtensions } from './diagramSourceExtensions';
import {
  ExternalLink,
  AlertTriangle,
  ZoomIn,
  ZoomOut,
  Check,
  Copy,
  Download,
  Eye,
  Code2,
  Terminal,
} from 'lucide-react';

// Mermaid's configuration is shared. Keep initialization and rendering of
// distinct cards (or a theme change) together in one queued operation.
let renderQueue: Promise<void> = Promise.resolve();
let renderSerial = 0;

type RenderResult = { key: string; svg: string } | { key: string; error: string };

function hasFullSourceSelection(source: HTMLTextAreaElement) {
  return document.activeElement === source && source.value.length > 0 &&
    source.selectionStart === 0 && source.selectionEnd === source.value.length;
}

function trySelectDiagramSource(source: HTMLTextAreaElement | null) {
  if (!source) return false;
  try {
    source.focus();
    source.select();
    return hasFullSourceSelection(source);
  } catch {
    return false;
  }
}

interface DiagramRendererProps {
  item: DiagramLabItem;
}

export const DiagramRenderer: React.FC<DiagramRendererProps> = ({ item }) => {
  const [selectedVariant, setSelectedVariant] = useState<'primary' | 'alternative'>('primary');
  const [ready, setReady] = useState(false);
  const [keepNativeSource, setKeepNativeSource] = useState(false);
  const [activeTab, setActiveTab] = useState<'preview' | 'code' | 'boundary'>('preview');
  const tabs = useManualTabs<typeof activeTab>(activeTab, setActiveTab);
  const [renderResult, setRenderResult] = useState<RenderResult | null>(null);
  const [hasApproachedPreview, setHasApproachedPreview] = useState(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [manualSelected, setManualSelected] = useState(false);
  const [copyStatus, setCopyStatus] = useState<{ outcome: 'copied' | 'manual'; id: number } | null>(null);
  const [copyPending, setCopyPending] = useState(false);
  const [download, setDownload] = useState<{ name: string; source: string; href: string | null } | null>(null);
  const [isDark, setIsDark] = useState<boolean>(false);
  const [showSimulatedError, setShowSimulatedError] = useState<boolean>(false);

  const previewPanel = useRef<HTMLDivElement>(null);
  const nativeSourceRef = useRef<HTMLDetailsElement>(null);
  const boundaryErrorId = React.useId();
  const manualSource = useRef<HTMLTextAreaElement>(null);
  const sourceCopyButton = useRef<HTMLButtonElement>(null);
  const copyOrigin = useRef<HTMLButtonElement | null>(null);
  const copyAttempt = useRef(0);
  const copyInFlight = useRef(false);
  const sourceGuideId = React.useId();
  const previewZoomHintId = React.useId();
  const previewScrollHintId = React.useId();
  const copied = copyStatus?.outcome === 'copied';
  const manualCopy = copyStatus?.outcome === 'manual';

  const activeSource = selectedVariant === 'alternative' && item.alternativeSource
    ? item.alternativeSource
    : item;
  const activeCode = activeSource.sourceCode;
  const activeEditor = activeSource.editor;
  const extension = diagramSourceExtensions[activeSource.family];
  const filename = `${item.id}.${extension}`;
  const currentDownload = download?.name === filename && download.source === activeCode ? download : null;
  const downloadHref = currentDownload?.href;
  const downloadFailed = currentDownload?.href === null;
  const isCurrentMermaid = activeSource.family === 'Mermaid';
  const isMermaidPreview = isCurrentMermaid && activeTab === 'preview';
  const diagramKey = `${item.id}-${selectedVariant}-${isDark ? 'dark' : 'light'}`;
  const result = diagramKey === renderResult?.key ? renderResult : null;
  const renderError = result && 'error' in result ? result.error : null;
  const svgContent = result && 'svg' in result ? result.svg : '';
  const zoomButtonClass = 'inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-2 text-xs font-bold text-[var(--text-main)] hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:cursor-not-allowed disabled:opacity-60';

  useEffect(() => () => { copyAttempt.current += 1; }, []);
  useEffect(() => {
    const details = nativeSourceRef.current;
    if (details?.open || details?.contains(document.activeElement)) setKeepNativeSource(true);
    setReady(true);
  }, []);


  useEffect(() => {
    // Create a local text file without invoking a diagram engine or editor.
    try {
      const href = URL.createObjectURL(new Blob([activeCode], { type: 'text/plain;charset=utf-8' }));
      setDownload({ name: filename, source: activeCode, href });
      return () => URL.revokeObjectURL(href);
    } catch {
      setDownload({ name: filename, source: activeCode, href: null });
    }
  }, [activeCode, filename]);


  useEffect(() => {
    if (copyStatus?.outcome !== 'manual') return;
    // Keep the fallback visible, but leave focus where the learner moved it.
    if (!copyOrigin.current?.isConnected || document.activeElement !== copyOrigin.current) return;
    setManualSelected(trySelectDiagramSource(manualSource.current));
  }, [copyStatus]);

  // Detect dark mode
  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains('dark'));
    };
    checkDark();
    const observer = new MutationObserver(checkDark);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isMermaidPreview || hasApproachedPreview) return;
    const panel = previewPanel.current;
    if (!panel) return;
    if (typeof IntersectionObserver !== 'function') {
      setHasApproachedPreview(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        observer.disconnect();
        setHasApproachedPreview(true);
      }
    }, { rootMargin: '120px 0px' });
    observer.observe(panel);
    return () => observer.disconnect();
  }, [isMermaidPreview, hasApproachedPreview]);

  useEffect(() => {
    if (!isMermaidPreview || !hasApproachedPreview || result) return;
    let cancelled = false;
    const render = async () => {
      if (cancelled) return;
      try {
        const { default: mermaid } = await import('mermaid');
        if (cancelled) return;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: isDark ? 'dark' : 'neutral',
          fontFamily: 'inherit, system-ui, -apple-system, sans-serif',
          fontSize: 13,
          flowchart: { useMaxWidth: false, htmlLabels: true, curve: 'basis' },
          sequence: { useMaxWidth: false, showSequenceNumbers: true },
          er: { useMaxWidth: false },
        });
        const uniqueId = `mermaid-lab-${item.id}-${++renderSerial}`;
        const { svg } = await mermaid.render(uniqueId, activeCode);
        if (!cancelled) setRenderResult({ key: diagramKey, svg });
      } catch (error: unknown) {
        if (!cancelled) {
          setRenderResult({ key: diagramKey, error: error instanceof Error ? error.message : 'تعذر تصيير المخطط' });
        }
      }
    };
    renderQueue = renderQueue.then(render);
    return () => { cancelled = true; };
  }, [activeCode, diagramKey, hasApproachedPreview, isDark, isMermaidPreview, item.id, result]);

  const handleCopy = async (event: React.MouseEvent<HTMLButtonElement>) => {
    // Changing formats invalidates feedback, not the browser write already in flight.
    if (copyInFlight.current) return;
    copyOrigin.current = event.currentTarget;
    copyInFlight.current = true;
    setCopyPending(true);
    const id = ++copyAttempt.current;
    setManualSelected(false);
    setCopyStatus(null);
    try {
      await navigator.clipboard.writeText(activeCode);
      if (id === copyAttempt.current) setCopyStatus({ outcome: 'copied', id });
    } catch {
      if (id === copyAttempt.current) setCopyStatus({ outcome: 'manual', id });
    } finally {
      copyInFlight.current = false;
      setCopyPending(false);
    }
  };

  const changeVariant = (next: 'primary' | 'alternative') => {
    if (next === selectedVariant) return;
    copyAttempt.current += 1;
    setCopyStatus(null);
    setSelectedVariant(next);
  };

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 0.2, 2.5));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 0.2, 0.6));
  const handleResetZoom = () => setZoomLevel(1);

  return (
    <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] overflow-hidden shadow-xs flex flex-col">
      {/* Renderer Header Toolbar */}
      <div className="p-3 bg-[var(--bg-surface)] border-b border-[var(--border-color)] flex flex-wrap items-center justify-between gap-3">
        {/* View Mode Toggle: Preview / Code / Boundary (if non-mermaid) */}
        <div className="flex items-center gap-1.5 flex-wrap" {...tabs.list} aria-label="أوضاع عرض المخطط">
          <button
            {...tabs.tab('preview')}
            disabled={!ready}
            className={`min-h-[44px] px-3 py-1 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
              activeTab === 'preview'
                ? 'bg-[var(--brand-primary)] dark:bg-[#162c46] text-white border-[var(--brand-primary)] dark:border-[#162c46] shadow-2xs'
                : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{isCurrentMermaid ? 'المعاينة البصرية (Live)' : 'المحرر المعتمد'}</span>
          </button>

          <button
            {...tabs.tab('code')}
            disabled={!ready}
            className={`min-h-[44px] px-3 py-1 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
              activeTab === 'code'
                ? 'bg-[var(--brand-primary)] dark:bg-[#162c46] text-white border-[var(--brand-primary)] dark:border-[#162c46] shadow-2xs'
                : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)]'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>كود المصدر (Source)</span>
          </button>

          {item.engineBoundaryNotice && (
            <button
              {...tabs.tab('boundary')}
            disabled={!ready}
              className={`min-h-[44px] px-3 py-1 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border ${
                activeTab === 'boundary'
                  ? 'bg-amber-600 dark:bg-amber-800 text-white border-amber-600 shadow-2xs'
                  : 'bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-800 hover:bg-amber-100'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span>حدود المحرك (Engine Boundary)</span>
            </button>
          )}
        </div>

        {/* Action Controls: Copy, download, and editor */}
        <div className="flex flex-wrap items-center gap-2 mr-auto">
          {/* Variant Selector (e.g. for ERD: DBML vs Mermaid) */}
          {item.alternativeSource && (
            <div className="flex flex-wrap items-center gap-1 bg-[var(--bg-card-subtle)] p-1 rounded-xl border border-[var(--border-color)] text-xs font-bold">
              <button
                type="button"
                disabled={!ready}
                aria-pressed={selectedVariant === 'primary'}
                onClick={() => changeVariant('primary')}
                className={`min-h-[44px] min-w-[44px] px-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${
                  selectedVariant === 'primary'
                    ? 'bg-emerald-600 dark:bg-emerald-800 text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
                title="عرض بصيغة DBML"
              >
                DBML
              </button>
              <button
                type="button"
                disabled={!ready}
                aria-pressed={selectedVariant === 'alternative'}
                onClick={() => changeVariant('alternative')}
                className={`min-h-[44px] min-w-[44px] px-2 rounded-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] ${
                  selectedVariant === 'alternative'
                    ? 'bg-blue-600 dark:bg-blue-800 text-white'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                }`}
                title="عرض بصيغة Mermaid erDiagram"
              >
                Mermaid
              </button>
            </div>
          )}

          {/* Copy Button */}
          <button
            type="button"
            aria-describedby={item.sourceGuide ? sourceGuideId : undefined}
            disabled={!ready}
            aria-disabled={copyPending || undefined}
            ref={sourceCopyButton}
            onClick={handleCopy}
            className={`min-h-[44px] px-3 py-1 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border aria-disabled:cursor-wait aria-disabled:opacity-60 ${
              copied
                ? 'bg-emerald-600 dark:bg-emerald-800 text-white border-emerald-600 dark:border-emerald-800'
                : 'bg-[var(--bg-card-subtle)] text-[var(--text-muted)] border-[var(--border-color)] hover:text-[var(--text-main)] hover:border-[var(--brand-primary)]'
            }`}
            aria-label={`نسخ كود ${item.name}`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'تم النسخ ✓' : 'نسخ الكود'}</span>
          </button>

          {downloadHref && (
            <a
              href={downloadHref}
              download={filename}
              aria-label={`تنزيل مصدر ${item.name} بصيغة ${activeSource.family}`}
              aria-describedby={item.sourceGuide ? sourceGuideId : undefined}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-1 text-xs font-bold text-[var(--text-main)] hover:border-[var(--brand-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>تنزيل المصدر <bdi dir="ltr">.{extension}</bdi></span>
            </a>
          )}

          {/* Direct Editor Link */}
          <a
            href={activeEditor.url}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3 py-1 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 border border-blue-300 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 hover:border-blue-400"
            title={`فتح في ${activeEditor.name}`}
            aria-label={`فتح الصيغة الحالية في ${activeEditor.name}`}
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>فتح في <bdi dir="ltr">{activeEditor.name}</bdi></span>
          </a>
        </div>
      </div>

      {(!ready || keepNativeSource) && <details ref={nativeSourceRef} suppressHydrationWarning className="mx-3 mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3">
        <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اقرأ مصدر المخطط بدون JavaScript</summary>
        <p className="mb-2 text-xs leading-6 text-[var(--text-muted)]">المصدر والتنزيل النصي متاحان مباشرة، حتى لو ما اشتغلت أدوات المعاينة. الملف ليس صورة أو نتيجة تصيير.</p>
        <pre dir="ltr" tabIndex={0} aria-label="مصدر المخطط للقراءة" className="max-h-64 overflow-auto rounded-lg bg-[var(--bg-card-subtle)] p-2 font-mono text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><code>{activeCode}</code></pre>
        <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(activeCode)}`} download={filename} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نزّل نفس المصدر</a>
      </details>}
      {downloadFailed && <p className="mx-3 mt-3 rounded-xl border border-[var(--border-color)] p-3 text-sm leading-7">
        المتصفح ما قدر يجهّز ملف <bdi dir="ltr"><code className="[overflow-wrap:anywhere]">{filename}</code></bdi> للتنزيل. افتح تبويب «كود المصدر» لتقرأ الكود أو تنسخه.
      </p>}

      {item.sourceGuide && (
        <aside className="mx-3 mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 text-sm leading-7">
          <p id={sourceGuideId}>{item.sourceGuide.note}</p>
          <Link href={`/learn/${item.sourceGuide.lessonSlug}`} className="font-bold text-[var(--brand-primary)] underline">
            {item.sourceGuide.linkLabel}
          </Link>
        </aside>
      )}

      <p role="status" aria-label="حالة النسخ" className={manualCopy || copyPending ? 'px-4 pt-3 text-sm leading-6 text-[var(--text-main)]' : 'sr-only'}>
        {copyPending ? 'بانتظار انتهاء محاولة النسخ…' : manualCopy ? (manualSelected ? 'تعذّر النسخ التلقائي. تم تحديد الكود؛ انسخه يدويًا.' : ((copyOrigin.current === sourceCopyButton.current ? 'تعذّر النسخ التلقائي. الكود ظاهر بالأسفل؛' : 'تعذّر النسخ التلقائي. حقل النسخ اليدوي قرب أدوات المخطط؛') + ' حدّده وانسخه يدويًا' + (downloadHref ? ' أو نزّل المصدر.' : '.'))) : copied ? 'تم نسخ كود المخطط إلى الحافظة.' : ''}
      </p>
      {manualCopy && (
        <div className="px-4 pb-3 pt-2" onKeyDown={event => {
          if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
          event.preventDefault();
          setCopyStatus(null);
          (copyOrigin.current?.isConnected ? copyOrigin.current : sourceCopyButton.current)?.focus();
        }}>
          <button type="button" onClick={() => setManualSelected(trySelectDiagramSource(manualSource.current))}
            className="mb-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">حدّد كود المخطط</button>
          <textarea
            ref={manualSource}
            value={activeCode}
            onSelect={event => setManualSelected(hasFullSourceSelection(event.currentTarget))}
            onBlur={() => setManualSelected(false)}
            dir="ltr"
            readOnly
            rows={6}
            spellCheck={false}
            aria-label="كود المخطط للنسخ اليدوي"
            className="w-full resize-y rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 font-mono text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          />
        </div>
      )}

      {/* Main View Area */}
      <div className="relative min-h-[320px] bg-[var(--bg-body)] flex flex-col justify-center">
        {/* 1. PREVIEW TAB */}
        <div ref={previewPanel} {...tabs.panel('preview')}>
          {activeTab === 'preview' && (
            <>
              {isCurrentMermaid ? (
                <div className="relative w-full h-full flex flex-col">
                  <div className="border-b border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2">
                    <div role="group" aria-label="أدوات تكبير المعاينة" aria-describedby={previewZoomHintId} className="flex flex-wrap items-center gap-1.5">
                      <button type="button" onClick={handleZoomIn} disabled={!svgContent} className={zoomButtonClass} aria-label="تكبير المخطط">
                        <ZoomIn className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button type="button" onClick={handleZoomOut} disabled={!svgContent} className={zoomButtonClass} aria-label="تصغير المخطط">
                        <ZoomOut className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <button type="button" onClick={handleResetZoom} disabled={!svgContent} className={zoomButtonClass} aria-label="إعادة ضبط المقياس">
                        <bdi dir="ltr" className="font-mono">{Math.round(zoomLevel * 100)}%</bdi>
                      </button>
                    </div>
                    <p id={previewZoomHintId} className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
                      {svgContent ? 'التكبير بيغيّر عرض الرسم فقط، مش كود المصدر.' : renderError ? 'التكبير غير متاح لأن المعاينة ما ظهرت.' : 'التكبير متاح بعد ظهور المعاينة.'}
                    </p>
                    {svgContent && <p id={previewScrollHintId} className="mt-1 text-xs leading-6 text-[var(--text-muted)]">إذا ما بان كل الرسم، مرّر داخل المعاينة بالسحب أو بأسهم الكيبورد.</p>}
                    <noscript>
                      <p className="text-xs leading-6 text-[var(--text-muted)]">المعاينة والتكبير يحتاجان JavaScript.</p>
                    </noscript>
                    <span role="status" aria-label="مقياس المعاينة" className="sr-only">
                      {svgContent && <>مقياس المعاينة: <bdi dir="ltr">{Math.round(zoomLevel * 100)}%</bdi></>}
                    </span>
                  </div>

                  {/* Canvas Area */}
                  <div
                    className="w-full min-w-0 min-h-[320px] max-h-[500px] overflow-auto p-6 select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    role="region"
                    aria-label="مساحة تمرير المخطط"
                    aria-describedby={svgContent ? previewScrollHintId : undefined}
                    tabIndex={svgContent ? 0 : undefined}
                    dir="ltr"
                  >
                    {!hasApproachedPreview ? (
                      <p className="px-3 text-center text-xs font-bold text-[var(--text-muted)]" dir="rtl">
                        تُحمّل المعاينة عند الاقتراب من المخطط.
                      </p>
                    ) : !result ? (
                      <div role="status" aria-label="حالة المعاينة" className="flex flex-col items-center justify-center py-10 gap-3 text-center" dir="rtl">
                        <div aria-hidden="true" className="w-8 h-8 border-3 border-[var(--brand-primary)] border-t-transparent rounded-full motion-safe:animate-spin" />
                        <span className="text-xs font-bold text-[var(--text-muted)]">
                          جارٍ تجهيز معاينة المخطط…
                        </span>
                      </div>
                    ) : renderError ? (
                      <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs max-w-md" dir="rtl">
                        <p role="status" className="font-bold mb-1">تعذّرت معاينة مخطط Mermaid. كود المصدر ما تغيّر.</p>
                        <button type="button" onClick={() => { setActiveTab('code'); tabs.focusTab('code'); }}
                          className="mt-2 inline-flex min-h-[44px] items-center rounded-md border border-current bg-[var(--bg-surface)] px-2 font-bold text-[var(--primary)] underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                          افتح كود المصدر بدل المعاينة
                        </button>
                        <details className="mt-2">
                          <summary className="min-h-[44px] cursor-pointer py-2 font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اعرض تفاصيل الخطأ</summary>
                          <p dir="auto" className="font-mono text-xs [overflow-wrap:anywhere]">{renderError}</p>
                        </details>
                      </div>
                    ) : (
                      <div
                        className="mx-auto [&>svg]:block [&>svg]:h-auto [&>svg]:w-full [&>svg]:!max-w-none"
                        style={{ width: `${Math.round(zoomLevel * 100)}%` }}
                        dangerouslySetInnerHTML={{ __html: svgContent }}
                      />
                    )}
                  </div>
                </div>
              ) : (
                /* NON-MERMAID DEDICATED PREVIEW: PlantUML or DBML */
                <div className="p-6 sm:p-8 flex flex-col items-center justify-center text-center max-w-2xl mx-auto space-y-4">
                  <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 flex items-center justify-center text-amber-700 dark:text-amber-300 text-2xl shadow-xs">
                    {item.family === 'PlantUML' ? '📐' : '🗄️'}
                  </div>

                  <div>
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-bold border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 mb-2">
                      عائلة {item.family} — محرك خارجي متخصص
                    </span>
                    <h4 className="text-lg font-black text-[var(--text-main)]">
                      {item.family === 'PlantUML'
                        ? 'مخطط PlantUML الرسمي (معيار OMG UML)'
                        : 'مخطط DBML لقواعد البيانات العلائقية'}
                    </h4>
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-6 mt-1">
                      {item.engineBoundaryNotice?.unsupportedReason}
                    </p>
                  </div>

                  <div className="w-full rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-right space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-[var(--text-muted)]">
                      <span>بيئة العمل المعتمدة:</span>
                      <span className="font-mono text-[var(--text-main)]">{activeEditor.name}</span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] leading-5">
                      {activeEditor.description}
                    </p>

                    <div className="pt-2 flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border-color)]">
                      <button
                        type="button"
                        disabled={!ready}
                        onClick={() => {
                          setActiveTab('code');
                          tabs.focusTab('code');
                        }}
                        className="min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-xl text-xs font-bold bg-[var(--bg-card-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-color)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-60"
                      >
                        معاينة كود المصدر
                      </button>
                      <a
                        href={activeEditor.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[44px] min-w-[44px] items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 dark:bg-emerald-800 text-white hover:bg-emerald-500 transition-colors shadow-2xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>فتح في {activeEditor.name} ↗</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 rounded-xl border border-amber-200 dark:border-amber-900">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      محرك Mermaid المدمج يتعامل بصرامة ولا يشغّل هذا الكود لتفادي حدوث خطأ صياغة.
                    </span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* 2. SOURCE CODE TAB */}
        <div {...tabs.panel('code')}>
          {activeTab === 'code' && (
            <div className="p-4 sm:p-6 w-full" dir="ltr">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-3 border-b border-slate-700 text-xs text-slate-400 font-mono">
                <span className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span>{activeSource.syntaxLabel}</span>
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label={`نسخ من تبويب مصدر ${item.name}`}
                  aria-disabled={copyPending || undefined}
                  dir="rtl"
                  className="min-h-[44px] min-w-[44px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-sans transition-colors cursor-pointer flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:cursor-wait aria-disabled:opacity-60"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>{copied ? 'تم النسخ' : copyPending ? 'بانتظار النسخ' : 'نسخ الكود'}</span>
                </button>
              </div>
              <pre className="font-mono text-xs sm:text-sm text-emerald-300 bg-slate-950 p-4 rounded-xl overflow-x-auto max-h-[380px] border border-slate-800 leading-6 selection:bg-emerald-800 selection:text-white">
                <code>{activeCode}</code>
              </pre>
              {item.alternativeSource && selectedVariant === 'alternative' && (
                <p className="mt-2 text-xs text-[var(--text-muted)] text-right" dir="rtl">
                  💡 {item.alternativeSource.notes}
                </p>
              )}
            </div>
          )}
        </div>

        {/* 3. ENGINE BOUNDARY TAB (Grounded Error State) */}
        {item.engineBoundaryNotice && (
          <div {...tabs.panel('boundary')}>
            {activeTab === 'boundary' && (
              <div className="p-5 sm:p-7 max-w-3xl mx-auto space-y-4" dir="rtl">
                <div className="rounded-2xl border border-rose-300 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/20 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-rose-800 dark:text-rose-300 font-black text-sm">
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <span>الحد الهندسي الفاصل: لماذا لا يدعم محرك Mermaid هذه الصيغة؟</span>
                  </div>
                  <p className="text-xs sm:text-sm text-rose-900 dark:text-rose-200 leading-6">
                    {item.engineBoundaryNotice.unsupportedReason}
                  </p>
                  <div className="p-3 bg-rose-100/70 dark:bg-rose-900/30 rounded-xl text-xs font-semibold text-rose-950 dark:text-rose-100">
                    <strong>نوع الخطأ المتوقع:</strong> {item.engineBoundaryNotice.expectedErrorType}
                  </div>
                </div>

                {/* Interactive Simulation of Error State */}
                <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h5 className="min-w-0 text-xs sm:text-sm font-black text-[var(--text-main)] flex items-center gap-1.5">
                      <Terminal className="w-4 h-4 text-slate-500" />
                      <span>محاكاة خطأ المحرك عند محاولة تشغيل {item.family} داخل Mermaid:</span>
                    </h5>
                    <button
                      type="button"
                      aria-expanded={showSimulatedError}
                      aria-controls={boundaryErrorId}
                      onClick={() => setShowSimulatedError((prev) => !prev)}
                      className="min-h-[44px] min-w-[44px] px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 bg-[var(--bg-card-subtle)] hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                    >
                      {showSimulatedError ? 'إخفاء رسالة الخطأ' : 'عرض الخطأ الصياغي'}
                    </button>
                  </div>

                  <p className="text-xs leading-6 text-[var(--text-muted)]">المثال يخص الصيغة الأساسية <bdi dir="ltr">{item.family}</bdi>{selectedVariant === 'alternative' ? ' وليس الصيغة البديلة المعروضة حاليًا' : ''}. هذه رسالة تمثيلية، لم نشغّل محرك Mermaid عليها.</p>
                  <div id={boundaryErrorId} hidden={!showSimulatedError} className="p-4 rounded-xl bg-slate-950 border border-rose-800 text-left font-mono text-xs space-y-2" dir="ltr">
                      <div className="text-rose-400 font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-rose-500" />
                        <span>Uncaught Error: Mermaid SyntaxError</span>
                      </div>
                      <pre className="text-rose-300 text-xs overflow-x-auto whitespace-pre-wrap leading-5">
                        {item.engineBoundaryNotice.simulatedMermaidError}
                      </pre>
                      <p className="text-xs text-slate-400 pt-1 border-t border-slate-800">
                        Simulation only — no engine execution or observed parse result.
                      </p>
                    </div>
                  {!showSimulatedError && <p className="text-xs text-[var(--text-muted)] leading-5">
                    افتح المثال لرؤية شكل رسالة خطأ صياغي متوقعة؛ ليس سجل تشغيل فعلي.
                  </p>}

                  <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-950 dark:text-emerald-200 leading-6">
                    <strong>التصرف الهندسي السليم: </strong>
                    {item.engineBoundaryNotice.guidance}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Info Strip */}
      <div className="px-4 py-2.5 bg-[var(--bg-surface)] border-t border-[var(--border-color)] flex flex-wrap items-center justify-between text-xs text-[var(--text-muted)] font-medium gap-2">
        <div className="flex min-w-0 items-center gap-2" data-testid="diagram-preview-readiness">
          <span aria-hidden="true"
            className={`w-2 h-2 shrink-0 rounded-full ${svgContent ? 'bg-emerald-500' : 'bg-amber-500'}`}
          />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            {isCurrentMermaid
              ? svgContent ? 'معاينة محلية جاهزة لهذه الصيغة؛ مش دليل على صحة التصميم.'
                : renderError ? 'المعاينة المحلية تعذّرت؛ المصدر متاح.'
                : 'المعاينة المحلية لسه مش جاهزة.'
              : <>معاينة هذه الصيغة تحتاج محرّرًا خارجيًا: <bdi dir="ltr">{activeEditor.name}</bdi>.</>}
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span>الصيغة: <code className="font-mono font-bold" dir="ltr">{activeSource.syntaxLabel}</code></span>
        </div>
      </div>
    </div>
  );
};
