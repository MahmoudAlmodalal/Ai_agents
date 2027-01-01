'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { flow, reviewPrompt } from './caseStudy';
import {useCopyTextScope} from '@/src/components/CopyTextScope';

type CopyTarget = 'diagram' | 'review';
type CopyOutcome = 'pending' | 'copied' | 'manual' | 'selected' | 'selection-error';
const nativeDownload = 'inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 py-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

function hasFullSelection(source: HTMLTextAreaElement) {
  return source === document.activeElement && source.value.length > 0
    && source.selectionStart === 0 && source.selectionEnd === source.value.length;
}

function sourceDownload(text: string) {
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`;
}

export default function CaseStudyTools() {
  const scope=useCopyTextScope();
  const ownGeneration=useRef(0);
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const previewId = `borrowhub-flow-${id}`;
  const [svg, setSvg] = useState('');
  const [open, setOpen] = useState(false);
  const [previewState, setPreviewState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle');
  const [interactive, setInteractive] = useState(false);
  const rendering = useRef(false);
  const mounted = useRef(false);
  const diagramDetails = useRef<HTMLDetailsElement>(null);
  const manualText = useRef<HTMLTextAreaElement>(null);
  const diagramCopyButton = useRef<HTMLButtonElement>(null);
  const reviewCopyButton = useRef<HTMLButtonElement>(null);
  const copyInFlight = useRef(false);
  const [copyStatus, setCopyStatus] = useState<{ target: CopyTarget; outcome: CopyOutcome } | null>(null);
  const copying = copyStatus?.outcome === 'pending';
  const waiting=Boolean(scope?.busy&&!copying);
  const waitId=(target:CopyTarget)=>previewId+'-clipboard-'+target;
  useEffect(()=>{if(scope && ownGeneration.current!==scope.generation && copyStatus?.outcome==='copied')setCopyStatus(null);},[scope,copyStatus?.outcome]);
  useEffect(() => {
    mounted.current = true;
    setInteractive(true);
    return () => { mounted.current = false; };
  }, []);

  async function togglePreview() {
    if (rendering.current) return;
    if (svg) {
      setOpen(current => !current);
      return;
    }
    rendering.current = true;
    setOpen(true);
    setPreviewState('loading');
    try {
      const { default: mermaid } = await import('mermaid');
      if (!mounted.current) return;
      mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: 'neutral' });
      const result = await mermaid.render(`borrowhub-svg-${id}`, flow);
      if (!mounted.current) return;
      setSvg(result.svg);
      setPreviewState('ready');
    } catch {
      if (mounted.current) setPreviewState('error');
    } finally {
      rendering.current = false;
    }
  }

  async function copy(target: CopyTarget) {
    // Both controls write to the same clipboard. Ignore a second activation
    // while one write is pending, including keyboard activation of aria-disabled.
    if (copyInFlight.current) return;
    const started=scope?.begin();
    if(scope&&!started)return;
    if(typeof started==="number")ownGeneration.current=started;
    copyInFlight.current = true;
    setCopyStatus({ target, outcome: 'pending' });
    try {
      await navigator.clipboard.writeText(target === 'diagram' ? flow : reviewPrompt);
      if (mounted.current) setCopyStatus({ target, outcome: 'copied' });
    } catch {
      if (!mounted.current) return;
      if (target === 'diagram' && diagramDetails.current) diagramDetails.current.open = true;
      setCopyStatus({ target, outcome: 'manual' });
    } finally {
      copyInFlight.current = false;
      scope?.end();
    }
  }

  function selectSource(target: CopyTarget) {
    if (target === 'diagram' && diagramDetails.current) diagramDetails.current.open = true;
    const source = manualText.current;
    try {
      if (source) {
        source.focus();
        source.select();
        if (hasFullSelection(source)) {
          setCopyStatus({ target, outcome: 'selected' });
          return;
        }
      }
    } catch {
      // Some browsers refuse automatic selection; leave the exact text available.
    }
    setCopyStatus({ target, outcome: 'selection-error' });
  }

  function closeCopyHelp(target: CopyTarget) {
    if (copyInFlight.current) return;
    setCopyStatus(null);
    (target === 'diagram' ? diagramCopyButton : reviewCopyButton).current?.focus();
  }

  function copyFeedback(target: CopyTarget) {
    if (!interactive) return null;
    const outcome = copyStatus?.target === target ? copyStatus.outcome : null;
    const notices = {
      pending: target === 'diagram' ? 'جارٍ نسخ كود مسار الطالب…' : 'جارٍ نسخ برومبت المراجعة…',
      copied: 'تم النسخ إلى الحافظة.',
      manual: 'تعذّر النسخ التلقائي. حدّد النص وانسخه يدويًا.',
      selected: 'النص محدّد؛ استخدم أمر النسخ من جهازك.',
      'selection-error': 'تعذّر تحديد النص تلقائيًا. ظلّله وانسخه يدويًا.',
    };
    return <div className={outcome || waiting ? "mt-2 space-y-1" : "sr-only"}>
      <p id={waitId(target)} role={waiting?undefined:"status"} className="text-sm leading-6 text-[var(--text-muted)]">{waiting ? "في عملية نسخ أخرى جارية. انتظر انتهاءها ثم اضغط النسخ من جديد." : outcome ? notices[outcome] : ""}</p>
      {outcome && outcome !== 'copied' && outcome !== 'pending' && <div onKeyDown={event => {
        if (event.key !== 'Escape' || event.nativeEvent.isComposing ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        event.preventDefault();
        event.stopPropagation();
        closeCopyHelp(target);
      }}>
        <button type="button" onClick={() => selectSource(target)} className="min-h-[44px] rounded-lg px-2 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          {target === 'diagram' ? 'تحديد كود Mermaid للنسخ' : 'تحديد برومبت المراجعة للنسخ'}
        </button>
        <button type="button" onClick={() => closeCopyHelp(target)} className="min-h-[44px] rounded-lg px-2 text-sm font-bold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
          إغلاق مساعدة النسخ اليدوي
        </button>
        <textarea ref={manualText} readOnly rows={4} dir={target === 'diagram' ? 'ltr' : 'auto'} value={target === 'diagram' ? flow : reviewPrompt}
          onSelect={event => {
            if (!hasFullSelection(event.currentTarget)) setCopyStatus(current =>
              current?.target === target && current.outcome === 'selected' ? { target, outcome: 'manual' } : current);
          }}
          onBlur={() => setCopyStatus(current =>
            current?.target === target && current.outcome === 'selected' ? { target, outcome: 'manual' } : current)}
          aria-label={target === 'diagram' ? 'كود Mermaid للنسخ اليدوي' : 'برومبت المراجعة للنسخ اليدوي'} className="block w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]" />
      </div>}
    </div>;
  }

  return <>
    <section aria-label="مسار الطالب الأساسي" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
      <h2 className="text-xl font-black">مسار الطالب الأساسي</h2>
      <p className="mt-3 leading-8 text-[var(--text-muted)]">تسجيل واعتماد الحساب ← تسجيل الدخول ← تصفح المعدات واختيارها ← تقديم الطلب ← مراجعة المسؤول وقبول أو رفض ← تسليم بواسطة المسؤول ← متابعة الإعارة ← تأكيد الإرجاع بواسطة المسؤول.</p>
      <p className="mt-2 text-sm leading-7 text-[var(--text-muted)]">مثال محلول: طالبة معتمدة بلا طلبات نشطة تطلب كاميرا واحدة لخمسة أيام وتذكر سبب التصوير. يراجع المسؤول الطلب ثم يسلم الكاميرا فعليًا ويسجل التسليم؛ عند الإرجاع يفحصها ويسجل النتيجة. إذا كانت تالفة يسجل التلف ولا يعيدها إلى المتاح. المخرج المتوقع: طلب موثق وإجراءات المسؤول، لا تأكيد ذاتي من الطالبة.</p>
      {interactive && <button type="button" aria-controls={previewId} aria-expanded={open} aria-disabled={previewState === 'loading' || undefined}
        onClick={togglePreview} className="mt-4 min-h-[44px] rounded-xl border border-[var(--border-color)] px-4 py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
        {previewState === 'error' ? 'إعادة محاولة عرض المخطط' : open && svg ? 'إخفاء مخطط الاستعارة' : 'عرض مخطط الاستعارة'}
      </button>}
      <div id={previewId} hidden={!open}>
        <p aria-live="polite" className="mt-3 text-sm leading-7 text-[var(--text-muted)] empty:mt-0">
          {previewState === 'loading' ? 'جارٍ عرض المخطط…' : previewState === 'error' ? 'تعذر عرض الرسم. المسار النصي والكود متاحان للقراءة.' : ''}
        </p>
        {svg && <div dir="ltr" className="mt-2 max-h-[38rem] overflow-auto rounded-xl bg-white p-4 text-slate-900" aria-label="مخطط مسار الاستعارة" role="img" dangerouslySetInnerHTML={{ __html: svg }} />}
      </div>
      <details ref={diagramDetails} className="mt-4">
        <summary className="min-h-[44px] cursor-pointer py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">كود Mermaid القابل للمراجعة</summary>
        <pre dir="ltr" tabIndex={0} aria-label="مصدر مخطط الاستعارة" className="mt-3 overflow-x-auto rounded-xl bg-slate-950 p-4 text-sm text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{flow}</pre>
        <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]">هذا نص المخطط الظاهر هون، مش صورة للمخطط ولا ملف من قائمة مخرجات الحالة غير المرفوعة.</p>
        <a href={sourceDownload(flow)} download="borrowhub-student-flow.mmd" className={`mt-2 ${nativeDownload}`}>نزّل مصدر المخطط <bdi dir="ltr" className="ms-1">.mmd</bdi></a>
      </details>
      {interactive && <button ref={diagramCopyButton} type="button" aria-disabled={copying || waiting || undefined} aria-describedby={waiting?waitId("diagram"):undefined} onClick={() => copy('diagram')} className="mt-3 min-h-[44px] rounded-xl border border-[var(--border-color)] px-4 py-2 font-bold aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نسخ كود مسار الطالب</button>}
      <a href="https://mermaid.live" target="_blank" rel="noopener noreferrer" className="mx-3 inline-block py-3 font-bold text-[var(--primary)]">فتح Mermaid Live ↗</a>
      {copyFeedback('diagram')}
    </section>
    <section aria-labelledby="borrowhub-review-prompt" className="mt-6 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6">
      <h2 id="borrowhub-review-prompt" className="text-xl font-black">برومبت مراجعة الحالة</h2><p className="mt-3 leading-7 text-[var(--text-muted)]">المدخل: PRD الذي اعتمدته ومخططات المثال. المخرج: جدول تعارضات وأسئلة قرار؛ لا تستخدم البرومبت كبديل عن المتطلبات المعتمدة.</p>
      <pre tabIndex={0} aria-label="نص برومبت المراجعة الأصلي" dir="auto" className="mt-4 max-h-80 overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-xl bg-slate-950 p-4 text-sm leading-7 text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{reviewPrompt}</pre>
      <div className="mt-4 flex flex-wrap gap-2">
        {interactive && <button ref={reviewCopyButton} type="button" aria-disabled={copying || waiting || undefined} aria-describedby={waiting?waitId("review"):undefined} onClick={() => copy('review')} className="min-h-[44px] rounded-xl bg-[var(--primary)] px-4 py-2 font-bold text-white aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نسخ برومبت مراجعة BorrowHub</button>}
        <a href={sourceDownload(reviewPrompt)} download="borrowhub-review-prompt.txt" className={nativeDownload}>نزّل نص برومبت المراجعة</a>
      </div>
      {copyFeedback('review')}
    </section>
  </>;
}
