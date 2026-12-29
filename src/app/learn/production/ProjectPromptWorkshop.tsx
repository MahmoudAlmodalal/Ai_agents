'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ArrowLeft, Check, Copy, Download } from 'lucide-react';
import { BEGINNER_PROMPTS, formatProjectPrompt, type ProjectContext, type ProjectPrompt } from '@/src/data/projectPrompts';
import { BEGINNER_WORKSHOP_KEY, EMPTY_PROJECT_CONTEXT, nextBeginnerStep, PROJECT_FIELD_LIMITS, WORKSHOP_MARK_SCOPE, readBeginnerWorkshop } from '@/src/lib/beginnerWorkshop';
import { productionLessonPath } from '@/src/data/productionTrack';
import { WORKSHOP_ARCHIVE_EXCLUSION } from '@/src/lib/promptArchiveScope';
import { ReaderOnlineDestinations, ReaderOnlineDestinationLink } from '@/src/components/ReaderOnlineDestinations';
import { WorkshopSnapshot } from './WorkshopSnapshot';
import styles from './production.module.css';

const beginnerIds = BEGINNER_PROMPTS.map(item => item.id);
const arabicNumber = new Intl.NumberFormat('ar', { numberingSystem: 'arab' });

function linkedBeginnerStep() {
  const fragment = window.location.hash;
  return beginnerIds.find(id => fragment === `#step-${id}`);
}

type GuidedStep = {
  open: boolean;
  completed: boolean;
  toggle: () => void;
  complete: () => void;
};

type WorkshopCopyGuard = { busy: boolean; begin: () => boolean; end: () => void };

function Step({ item, context, openFirst, ready, guide, starter, copyGuard }: { item: ProjectPrompt; context: ProjectContext; openFirst: boolean; ready: boolean; guide?: GuidedStep; starter: boolean; copyGuard: WorkshopCopyGuard }) {
  const showHandoffExample = starter && item.id === 'handoff';
  const showBuildExample = starter && item.id === 'build';
  const [feedback, setFeedback] = useState<{ revision: object; outcome: 'copied' | 'manual' | 'selected' } | null>(null);
  const [copying, setCopying] = useState<object | null>(null);
  const pending = useRef(false);
  const waitingForOther = copyGuard.busy && copying === null;
  const statusId = `step-${item.id}-copy-status`;
  const details = useRef<HTMLDetailsElement>(null);
  const copyButton = useRef<HTMLButtonElement>(null);
  const textArea = useRef<HTMLTextAreaElement>(null);
  const text = formatProjectPrompt(item, context);
  const originalText = formatProjectPrompt(item, EMPTY_PROJECT_CONTEXT);
  const hasCustomText = text !== originalText;
  // The visible text can return to the same value after an edit (A → B → A).
  // A clipboard response from before that edit or a guided step switch is stale.
  const guidedOpen = guide?.open;
  const revision = useMemo(() => ({ text, guidedOpen }), [text, guidedOpen]);
  const visibleRevision = useRef<object | null>(null);
  useLayoutEffect(() => {
    visibleRevision.current = revision;
    return () => { visibleRevision.current = null; };
  }, [revision]);
  const outcome = feedback?.revision === revision ? feedback.outcome : null;

  function selectManually() {
    const field = textArea.current;
    field?.focus();
    field?.select();
    const selected = field && document.activeElement === field && field.selectionStart === 0 && field.selectionEnd === field.value.length;
    setFeedback({ revision, outcome: selected ? 'selected' : 'manual' });
  }

  async function copy() {
    if (pending.current || !copyGuard.begin()) return;
    pending.current = true;
    setCopying(revision);
    setFeedback(null);
    const stillVisible = () => visibleRevision.current === revision && details.current?.open;
    try {
      await navigator.clipboard.writeText(text);
      if (stillVisible()) setFeedback({ revision, outcome: 'copied' });
    } catch {
      if (!stillVisible()) return;
      if (document.activeElement === copyButton.current) selectManually();
      else setFeedback({ revision, outcome: 'manual' });
    } finally {
      pending.current = false;
      copyGuard.end();
      if (details.current) setCopying(null);
    }
  }

  return (
    <details ref={details} data-prompt-step={item.id} suppressHydrationWarning className={styles.promptStep} open={guide ? guide.open : openFirst || undefined}
      onKeyDownCapture={guide ? event => {
        if (event.key !== 'Enter' || !event.repeat || event.nativeEvent.isComposing ||
            event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        // A repeated key after advancing may land on the newly focused summary.
        if (event.target instanceof HTMLElement && event.target.closest('summary, button[data-workshop-mark]')) event.preventDefault();
      } : undefined}>
      <summary id={`step-${item.id}`} onClick={guide ? event => { event.preventDefault(); guide.toggle(); } : undefined}>
        {item.title}
        {guide?.completed && <span className={styles.done}><Check size={15} aria-hidden="true" /> علامة تحقق</span>}
      </summary>
      <div className={styles.promptBody} id={`step-${item.id}-content`}>
        <p><strong>المخرج:</strong> {item.output}</p>
        <p><strong>كمّل لما:</strong> {item.check}</p>
        <label htmlFor={`prompt-${item.id}`}>نص البرومبت</label>
        <textarea id={`prompt-${item.id}`} ref={textArea} value={text} readOnly rows={8} dir="auto" />
        <div className={styles.stepActions}>
          {ready && <button ref={copyButton} type="button" className={styles.secondary} onClick={copy}
            onKeyDown={event => {
              // The clipboard promise can settle while Enter is still held.
              if (event.key === 'Enter' && event.repeat && !event.nativeEvent.isComposing) event.preventDefault();
            }} aria-disabled={copying !== null || waitingForOther || undefined} aria-describedby={waitingForOther ? statusId : undefined} aria-label={`نسخ البرومبت: ${item.title}`}>
            <Copy size={16} aria-hidden="true" /> نسخ البرومبت
          </button>}
          <a className={styles.secondary}
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(originalText)}`}
            download={`workshop-prompt-${item.id}-original.txt`}
            aria-label={`تنزيل النص الأصلي بدون تفاصيل مشروعك: ${item.title}`}>
            <Download size={16} aria-hidden="true" /> تنزيل النص الأصلي بدون تفاصيل مشروعك
          </a>
          {hasCustomText && <a className={styles.secondary}
            href={`data:text/plain;charset=utf-8,${encodeURIComponent(text)}`}
            download={`workshop-prompt-${item.id}.txt`}
            aria-label={`تنزيل النص المخصّص بتفاصيل مشروعك: ${item.title}`}>
            <Download size={16} aria-hidden="true" /> تنزيل النص المخصّص بتفاصيل مشروعك
          </a>}
          {(outcome === 'manual' || outcome === 'selected') && <button type="button" className={styles.secondary} onClick={selectManually}>تحديد البرومبت للنسخ</button>}
          {showBuildExample && <a href="#starter-first-task" className={`${styles.secondary} no-print`} aria-describedby="starter-build-example-note">
            شوف كيف تفحص أول تعديل
          </a>}
          {showHandoffExample && <div className="min-w-0 no-print">
            <ReaderOnlineDestinations offlineMessage="الاتصال غير متاح حاليًا. ارجع اتّصل لفتح المثال؛ نص الورشة والتنزيل المحلي لسه متاحين.">
              <ReaderOnlineDestinationLink href={`${productionLessonPath(17)}#clean-start-assisted`} newTab className={styles.secondary} describedBy="handoff-example-note">
                شوف مثال التشغيل بمساعدة (تبويب جديد)
              </ReaderOnlineDestinationLink>
            </ReaderOnlineDestinations>
          </div>}
          {guide && <button type="button" data-workshop-mark="" className={guide.completed ? styles.secondary : styles.primary} onClick={guide.complete}>
            {guide.completed ? 'إلغاء علامة التحقق' : 'تحققت من النتيجة، كمّل'}
          </button>}
        </div>
        {showBuildExample && <p id="starter-build-example-note" className="no-print text-sm">المثال بيفصل رسالة الاسم الفارغ عن التحقّق من إجراء الحفظ.</p>}
        {showHandoffExample && <p id="handoff-example-note" className="no-print text-sm">المثال بيفتح بعيد عن الورشة حتى يضل النص اللي كتبته في تبويبك.</p>}
        <span id={statusId} role={waitingForOther ? undefined : "status"} className={styles.copyStatus}>{
          copying !== null ? (copying === revision ? 'جارٍ نسخ البرومبت…' : 'جارٍ إنهاء محاولة النسخ السابقة…') : waitingForOther ? 'في محاولة نسخ برومبت آخر لسه جارية. انتظر انتهاءها ثم اضغط النسخ من جديد.' : outcome === 'copied' ? 'تم النسخ'
            : outcome === 'selected' ? 'النص محدّد لتنسخه يدويًا.'
              : outcome === 'manual' ? 'تعذّر النسخ التلقائي. حدّد البرومبت وانسخه يدويًا.' : ''
        }</span>
      </div>
    </details>
  );
}

export function ProjectPromptWorkshop({ prompts, guided = false }: { prompts: readonly ProjectPrompt[]; guided?: boolean }) {
  const [context, setContext] = useState<ProjectContext>(EMPTY_PROJECT_CONTEXT);
  // The clipboard promise belongs to this workshop, not its currently open
  // step. Moving between steps or editing their text cannot cancel that write.
  const clipboardPending = useRef(false);
  const [clipboardBusy,setClipboardBusy] = useState(false);
  const beginCopy = useCallback(()=>{
    if(clipboardPending.current)return false;
    clipboardPending.current=true;
    setClipboardBusy(true);
    return true;
  },[]);
  const endCopy = useCallback(()=>{
    clipboardPending.current=false;
    setClipboardBusy(false);
  },[]);
  const copyGuard = {busy:clipboardBusy,begin:beginCopy,end:endCopy};

  const [completed, setCompleted] = useState<string[]>([]);
  const [active, setActive] = useState<string | null>(prompts[0]?.id ?? null);
  const [remember, setRemember] = useState(false);
  const [storageIssue, setStorageIssue] = useState<'read' | 'write' | 'remove' | 'invalid' | null>(null);
  const [removedSavedCopy, setRemovedSavedCopy] = useState(false);
  const [retriedSave, setRetriedSave] = useState(false);
  const [externalChange, setExternalChange] = useState<'other-tab' | 'missing' | 'updated' | null>(null);
  const [ready, setReady] = useState(false);
  const stepsRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLParagraphElement>(null);
  const snapshotSummary = useRef<HTMLElement>(null);
  const rememberField = useRef<HTMLInputElement>(null);
  const snapshotButton = useRef<HTMLButtonElement>(null);
  const saveRetryButton = useRef<HTMLButtonElement>(null);
  const removeRetryButton = useRef<HTMLButtonElement>(null);
  const storageNoticeId = useId();
  const recoveryOrigin = useRef<HTMLElement | null>(null);
  // A cross-tab revision can disable the focused checkbox or remove a retry
  // button. Remember only these actual origins; never move focus from an
  // editor field or a different control the learner chose.
  const rememberRecoveryOrigin = useCallback(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement &&
      (active === rememberField.current || active === saveRetryButton.current || active === removeRetryButton.current)) {
      recoveryOrigin.current = active;
    }
  }, []);
  useLayoutEffect(() => {
    const origin = recoveryOrigin.current;
    recoveryOrigin.current = null;
    if (!origin || !snapshotButton.current) return;
    const disabled = origin === rememberField.current && rememberField.current?.disabled;
    if ((!origin.isConnected || disabled) &&
      (document.activeElement === origin || document.activeElement === document.body)) {
      snapshotButton.current.focus();
    }
  }, [storageIssue, externalChange]);
  const mayCreateSavedCopy = useRef(false);
  // Compare before writes and removals; localStorage is not a cross-tab transaction.
  const savedRevision = useRef<string | null>(null);

  const pauseForNewerDraft = useCallback(() => {
    rememberRecoveryOrigin();
    mayCreateSavedCopy.current = false;
    setRemember(false);
    setRemovedSavedCopy(false);
    setStorageIssue(null);
    setExternalChange('updated');
  }, [rememberRecoveryOrigin]);

  const pauseForUnreadableDraft = useCallback(() => {
    rememberRecoveryOrigin();
    mayCreateSavedCopy.current = false;
    setRemember(false);
    setRemovedSavedCopy(false);
    setStorageIssue('invalid');
  }, [rememberRecoveryOrigin]);

  useEffect(() => {
    if (!guided) {
      setReady(true);
      return;
    }
    const list = stepsRef.current;
    const focused = document.activeElement?.closest<HTMLDetailsElement>('details[data-prompt-step]');
    const opened = list?.querySelector<HTMLDetailsElement>('details[data-prompt-step][open]:not(:first-child)');
    // Keep a prompt the learner reached before the workshop became interactive.
    const visited = focused && list?.contains(focused) ? focused : opened;
    let recommended: string | null | undefined;
    try {
      const raw = window.localStorage.getItem(BEGINNER_WORKSHOP_KEY);
      const saved = readBeginnerWorkshop(raw, beginnerIds);
      if (saved) {
        savedRevision.current = raw;
        setContext(saved.context);
        setCompleted(saved.completed);
        recommended = nextBeginnerStep(beginnerIds, saved.completed);
        setRemember(true);
      } else if (raw !== null) {
        setStorageIssue('invalid');
      }
    } catch {
      setStorageIssue('read');
    }
    const linked = linkedBeginnerStep();
    if (visited?.open) setActive(visited.dataset.promptStep ?? null);
    else if (linked) setActive(linked);
    else if (visited) setActive(null);
    else if (recommended !== undefined) setActive(recommended);
    setReady(true);
  }, [guided]);

  useEffect(() => {
    if (!guided) return;
    let frame = 0;
    const followStepLink = () => {
      window.cancelAnimationFrame(frame);
      const id = linkedBeginnerStep();
      if (!id) return;
      setActive(id);
      frame = window.requestAnimationFrame(() => {
        if (linkedBeginnerStep() !== id) return;
        const summary = document.getElementById(`step-${id}`);
        if (summary && (document.activeElement === summary || document.activeElement === document.body)) {
          summary.focus({ preventScroll: true });
          summary.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      });
    };
    function openStepBeforeAnchorNavigation(event: MouseEvent) {
      if (!ready || event.defaultPrevented || event.button !== 0 ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const destination = new URL(link.href);
      if (destination.origin !== window.location.origin || destination.pathname !== window.location.pathname ||
          destination.search !== window.location.search) return;
      const id = beginnerIds.find(item => destination.hash === `#step-${item}`);
      if (!id) return;
      // Native fragment navigation may focus a summary before hashchange runs.
      // Open the linked step while preserving native history and focus.
      flushSync(() => setActive(id));
    }
    document.addEventListener('click', openStepBeforeAnchorNavigation);
    window.addEventListener('hashchange', followStepLink);
    return () => {
      document.removeEventListener('click', openStepBeforeAnchorNavigation);
      window.removeEventListener('hashchange', followStepLink);
      window.cancelAnimationFrame(frame);
    };
  }, [guided, ready]);

  useEffect(() => {
    if (!guided) return;
    function onExternalChange(event: StorageEvent) {
      if (event.key !== null && event.key !== BEGINNER_WORKSHOP_KEY) return;
      let raw: string | null;
      try {
        const storage = window.localStorage;
        if (event.storageArea !== storage) return;
        raw = storage.getItem(BEGINNER_WORKSHOP_KEY);
      } catch {
        return;
      }
      if (raw === null) {
        rememberRecoveryOrigin();
        savedRevision.current = null;
        mayCreateSavedCopy.current = false;
        setRemember(false);
        setRemovedSavedCopy(false);
        setStorageIssue(null);
        setExternalChange('other-tab');
      } else if (remember && raw !== savedRevision.current) {
        if (readBeginnerWorkshop(raw, beginnerIds)) pauseForNewerDraft();
        else pauseForUnreadableDraft();
      }
    }
    window.addEventListener('storage', onExternalChange);
    return () => window.removeEventListener('storage', onExternalChange);
  }, [guided, remember, pauseForNewerDraft, pauseForUnreadableDraft, rememberRecoveryOrigin]);

  const saveProgress = useCallback(() => {
    if (!guided || !ready || !remember) return;
    try {
      const storage = window.localStorage;
      const raw = storage.getItem(BEGINNER_WORKSHOP_KEY);
      if (raw !== null && raw !== savedRevision.current) {
        if (readBeginnerWorkshop(raw, beginnerIds)) pauseForNewerDraft();
        else pauseForUnreadableDraft();
        return 'blocked';
      }
      // A tab with a previously saved draft should not recreate it after it goes missing.
      if (!mayCreateSavedCopy.current && raw === null) {
        savedRevision.current = null;
        setRemember(false);
        setExternalChange(current => current ?? 'missing');
        return 'blocked';
      }
      const nextRevision = JSON.stringify({ context, completed });
      if (raw !== nextRevision) storage.setItem(BEGINNER_WORKSHOP_KEY, nextRevision);
      savedRevision.current = nextRevision;
      mayCreateSavedCopy.current = false;
      setStorageIssue(null);
      return 'saved';
    } catch {
      setRetriedSave(false);
      setStorageIssue('write');
      return 'failed';
    }
  }, [guided, ready, remember, context, completed, pauseForNewerDraft, pauseForUnreadableDraft]);

  useEffect(() => {
    saveProgress();
  }, [saveProgress]);

  function retrySaveProgress() {
    const result = saveProgress();
    if (result === 'saved') {
      setRetriedSave(true);
      rememberField.current?.focus();
    } else if (result === 'blocked') {
      snapshotButton.current?.focus();
    }
  }

  function removeSavedProgress(fromRetry = false) {
    try {
      const storage = window.localStorage;
      const raw = storage.getItem(BEGINNER_WORKSHOP_KEY);
      if (raw !== null && raw !== savedRevision.current) {
        if (readBeginnerWorkshop(raw, beginnerIds)) pauseForNewerDraft();
        else pauseForUnreadableDraft();
        return;
      }
      storage.removeItem(BEGINNER_WORKSHOP_KEY);
      savedRevision.current = null;
      setStorageIssue(null);
      setRemovedSavedCopy(true);
      setExternalChange(null);
      if (fromRetry) rememberField.current?.focus();
    } catch {
      setStorageIssue('remove');
      setRemovedSavedCopy(false);
    }
  }

  function changeRemember(value: boolean) {
    setRetriedSave(false);
    mayCreateSavedCopy.current = value;
    setRemember(value);
    if (value) {
      setRemovedSavedCopy(false);
      setExternalChange(null);
    }
    else removeSavedProgress();
  }

  function openAndFocus(id: string | null) {
    setActive(id);
    requestAnimationFrame(() => {
      if (id) document.getElementById(`step-${id}`)?.focus();
      else summaryRef.current?.focus();
    });
  }

  function advance(id: string) {
    if (completed.includes(id)) {
      setCompleted(completed.filter(item => item !== id));
      return;
    }
    const updated = [...completed, id];
    setCompleted(updated);
    openAndFocus(nextBeginnerStep(beginnerIds, updated));
  }

  const next = nextBeginnerStep(beginnerIds, completed);
  const nextPrompt = prompts.find(item => item.id === next);

  function openSnapshot() {
    const summary = snapshotSummary.current;
    const details = summary?.parentElement;
    if (!summary || !(details instanceof HTMLDetailsElement)) return;
    details.open = true;
    summary.focus({ preventScroll: true });
    summary.scrollIntoView({ block: 'center', behavior: 'instant' });
  }

  return (
    <section className={styles.workshop} id="project-prompts" aria-labelledby="project-prompts-title">
      <p className={styles.eyebrow}>تعلّم بالتطبيق</p>
      <h2 id="project-prompts-title" tabIndex={-1} className={styles.jumpTarget}>برومبتات تطبّقها على مشروعك</h2>
      {!ready ? <p>هذه نسخة للقراءة: افتح أي خطوة وحدّد نص البرومبت يدويًا أو نزّله كملف. تخصيص النص وحفظ التقدّم يحتاجان JavaScript؛ قراءة الخطوات أو تنزيلها لا يسجّل إنك أنجزتها.</p>
        : <p>املأ ما تعرفه، واترك الباقي فارغًا. انسخ برومبتًا واحدًا والصقه في مساعدك، أو نزّل النص المخصّص كملف. إذا بدك تشارك التمرين بدون تفاصيل مشروعك، نزّل النص الأصلي. أي تنزيل لا يشغّل حفظ التقدّم. قبل ما تكمل، جرّب النتيجة واكتب ملخصها في «آخر خطوة أنجزتها». لا تضع كلمات مرور أو مفاتيح أو بيانات أشخاص.</p>}
      {guided && <details className={`${styles.workshopHelp} no-print`}>
        <summary>افتح فهرس خطوات الورشة</summary>
        <p className="pb-2 text-sm leading-6">اختَر خطوة لترجع لها من رابط الصفحة. فتح البرومبت ما بيضيف علامة تحقق.</p>
        <p id="workshop-step-link-scope" className="pb-2 text-sm leading-6">إذا شاركت رابط الخطوة، الجزء اللي بعد <bdi dir="ltr"><code>#</code></bdi> بيدلّ على الخطوة بس. الرابط ما بينقل فكرتك ولا ملاحظاتك ولا علامات التحقق. إذا فتحت الرابط على متصفح فيه نسخة محفوظة، ممكن تشوف بيانات هالمتصفح، مش بيانات الشخص اللي أرسل الرابط.</p>
        <nav aria-label="أسماء خطوات الورشة" aria-describedby="workshop-step-link-scope" className="grid gap-1 pb-3 sm:grid-cols-2">
          {prompts.map((item, index) => (
            <a key={item.id} href={'#step-' + item.id} onClick={event => {
              if (!ready || window.location.hash !== `#step-${item.id}`
                || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
              event.preventDefault();
              openAndFocus(item.id);
            }} className="inline-flex min-h-[44px] min-w-0 items-center gap-2 rounded-lg px-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              <bdi className="shrink-0">{arabicNumber.format(index + 1)}.</bdi> <span className="min-w-0 break-words">{item.title}</span>
            </a>
          ))}
        </nav>
      </details>}
      {guided && ready && <div className={`${styles.workshopProgress} no-print`}>
        <p tabIndex={-1} ref={summaryRef} role="status">
          <strong>{arabicNumber.format(completed.length)} من {arabicNumber.format(prompts.length)} خطوات عليها علامة تحقق</strong>
          {!next && ' · هاي علامات ذاتية، مش نتيجة اختبار.'}
        </p>
        <progress value={completed.length} max={prompts.length} aria-label="تقدّمك في مسار المبتدئين" aria-describedby="workshop-marks-scope" />
        <p id="workshop-marks-scope" className="text-sm leading-6">{WORKSHOP_MARK_SCOPE}</p>
        {!next && <div className={styles.workshopNext}>
          <div>
            <strong>راجع دليل آخر تجربة قبل ما تكمّل</strong>
            <p id="workshop-after-marks-guide" className="text-sm">تأكّد شو جرّبت فعليًا، وعلى أي نسخة، وشو لسه ما اتفحص. افتح الملخّص إذا بدك تراجع ملاحظتك أو توثّق نتيجة بقالب الاختبار.</p>
          </div>
          <button type="button" className={styles.secondary} aria-describedby="workshop-after-marks-guide" onClick={openSnapshot}>
            راجع الملخّص بعد آخر علامة
          </button>
        </div>}
        {nextPrompt && <div className={styles.workshopNext}>
          <div>
            <span>الخطوة المقترحة الآن</span>
            <strong>{nextPrompt.title}</strong>
          </div>
          <button type="button" className={styles.secondary} onClick={() => openAndFocus(nextPrompt.id)} aria-controls={`step-${nextPrompt.id}-content`}>
            افتح الخطوة المقترحة <ArrowLeft size={16} aria-hidden="true" />
          </button>
        </div>}
        <label><input ref={rememberField} type="checkbox" disabled={!ready || storageIssue === 'invalid' || externalChange === 'updated'} checked={remember} onChange={event => changeRemember(event.target.checked)} /> احفظ تقدّمي وفكرتي على هذا المتصفح</label>
        {storageIssue === 'remove' ? <>
          <p id={storageNoticeId} role="alert">ما قدرنا نمسح النسخة القديمة. الحفظ الجديد متوقّف في هذه الجلسة، بس النسخة القديمة ممكن تضل موجودة وتظهر مرة ثانية لو سكّرت الصفحة قبل ما ينجح المسح.</p>
          <button type="button" className={styles.secondary} ref={removeRetryButton} onClick={() => removeSavedProgress(true)}>أعد محاولة مسح النسخة المحفوظة</button>
        </> : storageIssue === 'invalid' ? <p id={storageNoticeId} role="alert">النسخة المحفوظة غير قابلة للقراءة؛ تُركت كما هي. فيك تكمّل بهاي الجلسة وتنسخ أو تنزّل ملخّص النص اللي كتبته.</p>
          : storageIssue === 'read' ? <p id={storageNoticeId} role="alert">المتصفح ما سمح بقراءة النسخة المحفوظة. هذا لا يعني أنها انحذفت.</p>
          : storageIssue === 'write' ? <>
            <p id={storageNoticeId} role="alert">المتصفح ما سمح بحفظ التغييرات الجديدة. آخر تعديل ظاهر هون بس، وممكن تظل النسخة السابقة محفوظة. إذا استمر العطل، نزّل ملخّص هاي الجلسة قبل ما تسكّر الصفحة.</p>
            <button type="button" className={styles.secondary} ref={saveRetryButton} onClick={retrySaveProgress}>أعد محاولة حفظ التغييرات</button>
          </>
          : removedSavedCopy ? <p id={storageNoticeId} role="status">انمسحت النسخة المحفوظة. اللي كتبته في هالجلسة لسه ظاهر.</p>
          : externalChange === 'updated' ? <p id={storageNoticeId} role="alert">في نسخة أحدث محفوظة. وقفنا الحفظ هون حتى ما نستبدلها. نزّل ملخّص هاي الجلسة قبل إعادة فتح الورشة إذا بدك تراجع النسخة الأحدث.</p>
          : externalChange === 'other-tab' ? <p id={storageNoticeId} role="status">انمسحت النسخة المحفوظة بتبويب ثاني. اللي كتبته هنا ما تغيّر، والحفظ متوقّف.</p>
          : externalChange === 'missing' ? <p id={storageNoticeId} role="status">ما عدنا لقينا النسخة المحفوظة. وقفنا الحفظ، واللي كتبته هون ما تغيّر.</p>
          : retriedSave ? <p id={storageNoticeId} role="status">انحفظت التغييرات على هذا المتصفح.</p>
          : <p>الحفظ اختياري، على هذا المتصفح فقط. إلغاء الاختيار يوقف الحفظ ويطلب مسح النسخة القديمة.</p>}
        {(storageIssue || externalChange) && <button type="button" className={`${styles.secondary} justify-self-start`} ref={snapshotButton} aria-describedby={storageNoticeId} onClick={openSnapshot}>افتح ملخّص الجلسة الحالية</button>}
      </div>}
      {guided && <div className="mb-3">
        <h3 id="workshop-project-idea" tabIndex={-1} className={`${styles.jumpTarget} mb-2 font-bold`}>اكتب فكرة مشروعك</h3>
        <p id="workshop-project-idea-guide" className="text-sm leading-7">
          <strong>صيغة تبدأ منها:</strong> مين المستخدم؟ بأي موقف بيواجه شو مشكلة؟
          <br /><strong>مثال:</strong> طالب جامعة بنسى موعد التسليم لما تكون واجباته موزّعة بين أكثر من مكان.
          <br />اكتب جملتك إنت؛ مش لازم تختار التقنية من هلق.
        </p>
      </div>}
      {guided && !ready && <div className={`${styles.workshopHelp} mb-3`}>
        <p>لو التخصيص مش متاح، اكتب بسطر عندك مين المستخدم وشو المشكلة. بتقدر تبدأ بالبرومبت الأول وتضيف له السطر يدويًا.</p>
        <a href="#step-idea" className={styles.secondary}>افتح نص البرومبت الأول</a>
      </div>}
      {ready && <fieldset className={`${styles.context} no-print`}>
        <legend>خصّص البرومبتات</legend>
        <label>فكرة المشروع
          <input aria-describedby={guided ? "workshop-project-idea-guide" : undefined} maxLength={PROJECT_FIELD_LIMITS.idea} placeholder="أي مشكلة تحب تحلها؟" value={context.idea} onChange={event => setContext(current => ({ ...current, idea: event.target.value }))} />
        </label>
        <label>تقنياتك، إن وجدت
          <input maxLength={PROJECT_FIELD_LIMITS.stack} placeholder="اتركها فارغة إذا ما اخترت" value={context.stack} onChange={event => setContext(current => ({ ...current, stack: event.target.value }))} />
        </label>
        <label>آخر خطوة أنجزتها
          <textarea aria-describedby={guided ? "workshop-verification-note-guide" : undefined} rows={2} maxLength={PROJECT_FIELD_LIMITS.status} placeholder="مثال: حدّدت المستخدم والمشكلة، ولسه ما كتبت كود" value={context.status} onChange={event => setContext(current => ({ ...current, status: event.target.value }))} />
        </label>
      </fieldset>}
      {guided && <section className={`${styles.workshopHelp} mb-3`} aria-labelledby="workshop-verification-note-title">
        <h3 id="workshop-verification-note-title" tabIndex={-1} className={styles.jumpTarget}>شو تكتب في «آخر خطوة أنجزتها»؟</h3>
        <p id="workshop-verification-note-guide">اذكر شو جرّبت وشو شفت، وخلي الخطوة اللي ما نفّذتها واضحة. إذا ما جرّبتها بعد، اكتب «لم يُفحص» وحدّد أول تحقق ممكن تعمله.</p>
        <ul className="list-disc ps-5">
          <li><strong>بعد التجربة:</strong> «الواجب ظهر مرة بعد الحفظ؛ ظهوره بعد التحديث لم يُفحص».</li>
          <li><strong>قبل التجربة:</strong> «حفظ الواجب لم يُفحص؛ الخطوة الجاية أجربه بعنوان تجريبي وأقرأ نفس السجل».</li>
        </ul>
        <p className="mb-2"><strong>إذا فتحت محادثة جديدة:</strong> البرومبت المخصّص بياخد بس الفكرة والتقنيات وآخر خطوة من الخانات، مش المحادثة السابقة. اكتب قرارًا واحدًا أو ملاحظة واحدة بتحتاجها الخطوة الجاية. لو بتستخدم النص الأصلي، ضيف الملخّص يدويًا عند اللصق.</p>
        <a href="#starter-test-account-blocker" className={`${styles.secondary} no-print mb-2`}>شوف مثال لما ما قدرت تبدأ الفحص</a>
      </section>}
      {guided && <section className={`${styles.workshopHelp} mb-3`} aria-labelledby="workshop-export-guide">
        <h3 id="workshop-export-guide" tabIndex={-1} className={styles.jumpTarget}>وين تحتفظ بملخّص ورشة البداية؟</h3>
        <p>{WORKSHOP_ARCHIVE_EXCLUSION}</p>
        {ready ? <WorkshopSnapshot context={context} completed={completed} prompts={prompts} summaryRef={snapshotSummary} />
          : <p>تنزيل ملخّص النص والعلامات يحتاج JavaScript. إذا التخصيص مش متاح، اكتب ملاحظاتك في ملف نصي عندك.</p>}
      </section>}
      {guided && ready && <details className={styles.workshopHelp}>
        <summary>علقت أو مش عارف تبدأ؟</summary>
        <ul>
          <li>لو مش معك فكرة، فكر بمهمة واحدة تعملها يدويًا. اترك خانة الفكرة فارغة وانسخ البرومبت الأول ليبدأ معك بسؤال.</li>
          <li>لو مساعدك ما عنده وصول لجهازك، اطلب منه يذكر مكان كل ملف وأمر واحد تنفذه أنت، ثم ارجع له بالنتيجة.</li>
          <li>لو ظهر خطأ، اكتب شو توقعت وشو صار. شارك نص الخطأ بعد إزالة أي بيانات خاصة، وجرّب تعديلًا واحدًا قبل ما تكمل.</li>
        </ul>
      </details>}
      <p className="no-print mb-2 text-sm leading-6">طباعة الدرس بتعرض البرومبتات الأصلية فقط، بدون خانات مشروعك أو علاماتك أو ملخّصك. إذا بدك تطبع النص المخصّص، نزّله بنفسك وراجع الملف قبل مشاركته.</p>
      <div ref={stepsRef} className={`${styles.promptSteps} no-print`}>
        {prompts.map((item, index) => <Step key={item.id} item={item} context={context} openFirst={index === 0} ready={ready} starter={guided} copyGuard={copyGuard} guide={guided && ready ? {
          open: active === item.id,
          completed: completed.includes(item.id),
          toggle: () => setActive(active === item.id ? null : item.id),
          complete: () => advance(item.id),
        } : undefined} />)}
      </div>
      <section className={styles.workshopPrintOnly} aria-labelledby="workshop-print-original-title">
        <h3 id="workshop-print-original-title">النصوص الأصلية للطباعة</h3>
        <p>نسخة مواد تدريبية دون تفاصيل مشروع أو علامات تحقق أو ملخّص شخصي.</p>
        {prompts.map(item=><article key={item.id} data-workshop-print-prompt={item.id}>
          <h4>{item.title}</h4>
          <p><strong>المخرج:</strong> {item.output}</p>
          <p><strong>كمّل لما:</strong> {item.check}</p>
          <pre dir="auto" className={styles.workshopPrintText}>{formatProjectPrompt(item,EMPTY_PROJECT_CONTEXT)}</pre>
        </article>)}
      </section>
    </section>
  );
}
