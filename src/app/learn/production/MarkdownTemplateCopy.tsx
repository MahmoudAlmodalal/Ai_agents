'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Copy, Download } from 'lucide-react';
import styles from './production.module.css';
import { ReaderOnlineDestinations, ReaderOnlineDestinationLink } from '@/src/components/ReaderOnlineDestinations';
import { PORTFOLIO_SHEET_PATH, PRODUCTION_GATE_ID, PRODUCTION_OUTPUT_ID, PRODUCTION_WORKSHEETS, productionLessonCardPath, productionWorksheetCardPath, productionWorksheetContentsId } from '@/src/lib/productionAnchors';

function hasFullSelection(source: HTMLTextAreaElement) {
  return document.activeElement === source && source.value.length > 0 &&
    source.selectionStart === 0 && source.selectionEnd === source.value.length;
}

export function MarkdownTemplateCopy({ id, template, filename, practiceHref }: { id: string; template: string; filename?: string; practiceHref?: string }) {
  const worksheet = practiceHref ? PRODUCTION_WORKSHEETS.find(item => item.artifact === filename) : undefined;
  const text = useRef<HTMLTextAreaElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const selectButton = useRef<HTMLButtonElement>(null);
  const dismissButton = useRef<HTMLButtonElement>(null);
  const pending = useRef(false);
  const revision = useRef(0);
  const [ready, setReady] = useState(false);
  const [copying, setCopying] = useState(false);
  const [showManual, setShowManual] = useState(false);
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual' | 'selected'>('idle');
  useEffect(() => setReady(true), []);

  function select() {
    const source = text.current;
    if (!source || !source.value) return false;
    try {
      source.focus();
      source.select();
      return hasFullSelection(source);
    } catch {
      return false;
    }
  }

  async function copy() {
    if (pending.current) return;
    pending.current = true;
    const attempt = ++revision.current;
    setCopying(true);
    const stillCurrent = () => attempt === revision.current && copyButton.current?.isConnected;
    try {
      await navigator.clipboard.writeText(template);
      if (!stillCurrent()) return;
      const active = document.activeElement;
      // Keep existing manual controls and selection intact if the learner is using them.
      if (active !== text.current && active !== selectButton.current && active !== dismissButton.current) setShowManual(false);
      setStatus('copied');
    } catch {
      if (!stillCurrent()) return;
      const selected = Boolean(text.current && hasFullSelection(text.current)) ||
        (document.activeElement === copyButton.current && select());
      setShowManual(true);
      setStatus(selected ? 'selected' : 'manual');
    } finally {
      pending.current = false;
      setCopying(false);
    }
  }

  function dismissManual() {
    revision.current += 1;
    setShowManual(false);
    setStatus('idle');
    copyButton.current?.focus();
  }

  function onManualEscape(event: KeyboardEvent<HTMLElement>) {
    if (!showManual || event.key !== 'Escape' || event.nativeEvent.isComposing ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    event.stopPropagation();
    dismissManual();
  }

  const notice = copying ? 'جارٍ نسخ القالب…' : {
    idle: '',
    copied: 'تم نسخ القالب.',
    manual: 'تعذّر النسخ التلقائي. حدّد القالب وانسخه يدويًا.',
    selected: 'تعذّر النسخ التلقائي. القالب محدّد لتنسخه يدويًا.',
  }[status];

  return (
    <>
      <label className={styles.evidenceSheetLabel} htmlFor={id}>قالب Markdown</label>
      <p id={`${id}-help`} className="text-xs leading-6 text-[var(--text-muted)]">
        النص هون للقراءة والنسخ. افتح نسخة القالب بمحرّر النصوص عشان تعبّيها. إذا عندك ملف بنفس الاسم في مشروعك، أضف له الحقول اللي بتنقصه بدل ما تستبدله بالقالب الفارغ.
      </p>
      <details className={`${styles.worksheetReading} no-print`}>
        <summary className={styles.jumpTarget}>اقرأ القالب كاملًا على الصفحة</summary>
        <p>نفس النص الفارغ، بدون تمرير داخل صندوق صغير. استخدم البحث في الصفحة لتلاقي الحقل اللي تحتاجه. فتح هالعرض ما بينزّل ملفًا ولا بيغيّر القالب.</p>
        <pre dir="auto" className={styles.worksheetReadingText}>{template}</pre>
        <a href={`#${id}`} className={styles.secondary}>ارجع لحقل نسخ القالب</a>
      </details>
      <textarea id={id} aria-describedby={`${id}-help`} className={`${styles.evidenceSheetText} ${styles.jumpTarget}`} ref={text} dir="auto" rows={9} value={template} readOnly
        onSelect={(event) => {
          const fullySelected = hasFullSelection(event.currentTarget);
          setStatus(current => current === 'selected' || current === 'manual'
            ? (fullySelected ? 'selected' : 'manual')
            : current);
        }}
        onBlur={() => setStatus(current => current === 'selected' ? 'manual' : current)}
        onKeyDown={onManualEscape}
      />
      <div className={styles.evidenceSheetActions} onKeyDownCapture={event => {
        // A repeat is not a new copy request, even if the previous write has settled or focus moved.
        if (event.key === 'Enter' && event.repeat && event.target instanceof Element && event.target.closest('button')) event.preventDefault();
      }}>
        <button ref={copyButton} className={`${styles.secondary} disabled:opacity-50`} type="button" disabled={!ready} aria-disabled={copying || undefined} onClick={copy}><Copy size={16} aria-hidden="true" /> نسخ القالب</button>
        {showManual && <>
          <button ref={selectButton} type="button" className={styles.secondary} onKeyDown={onManualEscape} onClick={() => setStatus(select() ? 'selected' : 'manual')}>تحديد القالب للنسخ</button>
          <button ref={dismissButton} type="button" className={styles.secondary} onKeyDown={onManualEscape} onClick={dismissManual}>إغلاق مساعدة النسخ اليدوي</button>
        </>}
        {filename && <a className={`${styles.secondary} ${styles.worksheetDownload}`}
          download={filename}
          href={`data:text/plain;charset=utf-8,${encodeURIComponent(template)}`}
          aria-label={`تنزيل القالب: ${filename}`}>
          <Download size={16} className={styles.worksheetDownloadIcon} aria-hidden="true" />
          <span className={styles.worksheetDownloadLabel}>
            تنزيل القالب
            <bdi dir="ltr" className={styles.worksheetFilename}>{filename}</bdi>
          </span>
        </a>}
        <span role="status">{notice}</span>
      </div>
      {(practiceHref || worksheet) && <nav className={`${styles.evidenceSheetActions} no-print`} aria-label="من القالب إلى المحاضرة">
        <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. روابط المحاضرة الداخلية والنص الفارغ والتنزيل ما زالت متاحة في هذه الصفحة المفتوحة؛ انتظر الاتصال لفهارس الموقع.">
        {worksheet && 'examplesId' in worksheet && <a href={`#${worksheet.examplesId}`} className={styles.secondary}>{worksheet.examplesLabel}</a>}
        {practiceHref && <a href={practiceHref} className={styles.secondary}>انتقل لخطوات التطبيق على مشروعك</a>}
        {worksheet && 'worksheetExamplesId' in worksheet && <a href={`#${worksheet.worksheetExamplesId}`} className={styles.secondary}>ارجع لفهرس أمثلة القالب</a>}
        {worksheet && <a href="#lesson-entry" className={styles.secondary}>راجع شو تجهّز قبل تعبئة القالب</a>}
        {worksheet && <a href={`#${PRODUCTION_GATE_ID}`} className={styles.secondary}>راجع شروط تسليم المحاضرة</a>}
        {worksheet && <a href={`#${PRODUCTION_OUTPUT_ID}`} className={styles.secondary}>شوف شو المطلوب في مخرج المحاضرة</a>}
        {worksheet && <p id={`${id}-online-scope`} className="basis-full max-w-full text-xs leading-6 text-[var(--text-muted)]">خريطة المحاضرات وفهرس القوالب وفهرس الإنجاز صفحات أخرى تحتاج اتصالًا بالإنترنت. القالب المفتوح وروابطه داخل المحاضرة لا تحتاج انتقالًا إلى صفحة أخرى.</p>}
        {worksheet && <ReaderOnlineDestinationLink href={productionLessonCardPath(worksheet.lesson)} className={styles.secondary} describedBy={`${id}-online-scope`}>ارجع لبطاقة المحاضرة <bdi dir="ltr">{worksheet.lesson}</bdi> في الخريطة</ReaderOnlineDestinationLink>}
        {worksheet && <a href={`#${productionWorksheetContentsId(worksheet.lesson)}`} className={styles.secondary}>ارجع لموضع القالب داخل المحاضرة</a>}
        {worksheet && <ReaderOnlineDestinationLink href={productionWorksheetCardPath(worksheet.lesson)} className={styles.secondary} describedBy={`${id}-online-scope`}>ارجع لبطاقة القالب في الفهرس</ReaderOnlineDestinationLink>}
        {worksheet && <div className="basis-full">
          <p id={`${id}-portfolio-help`} className="text-xs leading-6 text-[var(--text-muted)]">إذا صار عندك دليل من مشروعك، اربط النتيجة والنسخة ومعرّف الحالة في فهرس الإنجاز. الفهرس اختياري؛ فتحه ما بينقل ملفاتك ولا بيحسب الفحص ناجح.</p>
          <ReaderOnlineDestinationLink href={PORTFOLIO_SHEET_PATH} describedBy={`${id}-portfolio-help ${id}-online-scope`} className={styles.secondary}>جهّز رابطًا لهالدليل في فهرس الإنجاز</ReaderOnlineDestinationLink>
        </div>}
        </ReaderOnlineDestinations>
      </nav>}
      {!ready && <p className={styles.evidenceSheetLabel}>يمكن تحديد نص القالب ونسخه يدويًا حتى لو ما اشتغل زر النسخ.</p>}
    </>
  );
}
