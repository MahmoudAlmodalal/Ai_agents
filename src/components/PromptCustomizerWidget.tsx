'use client';

import { BackendOriginalPrint } from './BackendOriginalPrint';
import {useCopyTextScope} from './CopyTextScope';
import React, { useState, useEffect, useRef, useId } from 'react';
import { BACKEND_PROMPT_PROJECT_KEY, createBackendPromptProjectStorage, EMPTY_BACKEND_PROMPT_PROJECT } from '@/src/lib/backendPromptProjectStorage';
import {
  STUDENT_BACKEND_PROMPTS,
  BORROWHUB_PRESET,
  CANDYLOZ_PRESET,
  renderPrompt,
  VARIABLE_PLACEHOLDERS,
  type ProjectVariables,
  type ProjectVariableKey,
} from '@/src/lib/promptCustomizer';
import {
  Copy,
  Download,
  Check,
  RotateCcw,
  Sparkles,
  Layers,
  ChevronDown,
  ChevronUp,
  Sliders,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

const projectStorage = createBackendPromptProjectStorage(() => window.localStorage);
const storageMessages = {
  invalid: 'بيانات المشروع المحفوظة غير صالحة ولم تُستبدل. يمكنك تعديل الحقول لهذه الجلسة، أو مسح النسخة المحفوظة بزر إعادة التعيين.',
  'read-error': 'تعذّرت قراءة النسخة المحفوظة. أي تعديل متاح لهذه الجلسة فقط إلى أن يعود التخزين.',
  'write-error': 'تعذّر حفظ تعديلات المشروع على هذا المتصفح. ستبقى متاحة في الجلسة الحالية فقط.',
  'clear-error': 'تعذّر مسح بيانات المشروع المحفوظة. لم تتغير الحقول الحالية؛ يمكنك إعادة المحاولة.',
  cleared: 'مُسحت بيانات هذا المولّد من المتصفح وعادت حقول المثال.',
  retried: 'تم حفظ الحقول المتبقية في هذا المتصفح.',
  'replacement-changed': 'تغيّرت النسخة المحفوظة أثناء التأكيد. لم تُمسح ولم تُستبدل أي حقول. راجع القيم الحالية ثم افتح التأكيد من جديد إذا بقي هذا قصدك.',
  'replacement-unavailable': 'تعذّرت إعادة قراءة النسخة المحفوظة للتأكد منها. لم تُمسح ولم تُستبدل أي حقول. أعد المحاولة بعد عودة التخزين.',
};
type StorageStatus = keyof typeof storageMessages | 'normal';
const projectFields = Object.keys(VARIABLE_PLACEHOLDERS) as ProjectVariableKey[];
const projectFieldExamples: Record<ProjectVariableKey, string> = {
  projectName: 'مثال: BorrowHub أو متجر السعادة',
  domainSummary: 'مثال: منصة استعارة أجهزة أو متجر إلكتروني',
  targetUsers: 'مثال: طالب، مشرف، مدير',
  coreEntities: 'مثال: مستخدمين، منتجات، طلبات، فواتير',
  stateEntity: 'مثال: الطلب (Order) أو الإعارة (Loan)',
  appName: 'مثال: loans أو orders أو catalog',
};
const sameProjectFields = (first: ProjectVariables, second: ProjectVariables) =>
  projectFields.every(key => first[key] === second[key]);
const presetActions = [
  { label: 'مثال منصة BorrowHub', values: BORROWHUB_PRESET },
  { label: 'مثال متجر Candy Loz', values: CANDYLOZ_PRESET },
] as const;

function ignoreRepeatedDialogEnter(event: React.KeyboardEvent<HTMLElement>) {
  // Native buttons can activate again after focus moves, while Enter is still held.
  if (event.key === 'Enter' && event.repeat) event.preventDefault();
}

export function PromptCustomizerWidget() {
  const copyScope=useCopyTextScope();
  const [variables, setVariables] = useState<ProjectVariables>(BORROWHUB_PRESET);
  const visibleVariables = useRef<ProjectVariables>(BORROWHUB_PRESET);
  const pendingFields = useRef<Partial<ProjectVariables>>({});
  const [hasPendingFields, setHasPendingFields] = useState(false);
  const [downloadFeedback, setDownloadFeedback] = useState<{ promptId: string; filename: string; outcome: 'requested' | 'error' } | null>(null);
  const [copyStatus, setCopyStatus] = useState<{ promptId: string; outcome: 'copied' | 'manual' | 'selected' } | null>(null);
  const copyAttempt = useRef(0);
  const clipboardInFlight = useRef(false);
  const ownCopyGeneration = useRef(0);
  const [pendingPromptId, setPendingPromptId] = useState<string | null>(null);
  const waitingForOtherCopy=Boolean(copyScope?.busy && pendingPromptId===null);
  const clipboardWaitId=useId();
  useEffect(()=>{if(copyScope && ownCopyGeneration.current!==copyScope.generation && copyStatus?.outcome==='copied')setCopyStatus(null);},[copyScope,copyStatus?.outcome]);
  const manualSource = useRef<HTMLTextAreaElement>(null);
  const autoSelectFrom = useRef<HTMLButtonElement | null>(null);
  const fieldPrefix = useId();
  const [expandedPrompts, setExpandedPrompts] = useState<Record<string, boolean>>({
    'backend-01-phased-plan': true,
  });
  const [storageStatus, setStorageStatus] = useState<StorageStatus>('normal');
  const [projectReady, setProjectReady] = useState(false);
  const [pendingReplacement, setPendingReplacement] = useState<typeof presetActions[number] | 'reset' | null>(null);
  const replacementDialog = useRef<HTMLDialogElement>(null);
  const replacementCancel = useRef<HTMLButtonElement>(null);
  const replacementOpener = useRef<HTMLButtonElement | null>(null);
  const reviewedReplacementRaw = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!pendingReplacement || !replacementDialog.current) return;
    try {
      replacementDialog.current.showModal();
      replacementCancel.current?.focus();
    } catch {
      // Do not replace the learner's inputs if confirmation cannot be shown.
      setPendingReplacement(null);
    }
  }, [pendingReplacement]);

  useEffect(() => () => { copyAttempt.current += 1; }, []);

  useEffect(() => {
    const button = autoSelectFrom.current;
    autoSelectFrom.current = null;
    if (copyStatus?.outcome === 'manual' && button && document.activeElement === button && selectManualSource()) {
      setCopyStatus({ ...copyStatus, outcome: 'selected' });
    }
  }, [copyStatus]);

  function selectManualSource() {
    const source = manualSource.current;
    if (!source || !source.value) return false;
    try {
      source.focus();
      source.select();
      return document.activeElement === source && source.selectionStart === 0 && source.selectionEnd === source.value.length;
    } catch {
      return false;
    }
  }

  const clearCopyFeedback = () => {
    copyAttempt.current += 1;
    autoSelectFrom.current = null;
    setCopyStatus(null);
  };

  function showVariables(next: ProjectVariables) {
    if (sameProjectFields(visibleVariables.current, next)) return;
    clearCopyFeedback();
    setDownloadFeedback(null);
    visibleVariables.current = next;
    setVariables(next);
  }

  function setPending(patch: Partial<ProjectVariables>) {
    pendingFields.current = patch;
    setHasPendingFields(Object.keys(patch).length > 0);
  }

  useEffect(() => {
    const saved = projectStorage.read();
    if (saved.status === 'restored') showVariables(saved.variables);
    else if (saved.status === 'invalid' || saved.status === 'read-error') {
      showVariables(EMPTY_BACKEND_PROMPT_PROJECT);
      setStorageStatus(saved.status);
    }
    setProjectReady(true);

    const refresh = (event: StorageEvent) => {
      if (event.key !== null && event.key !== BACKEND_PROMPT_PROJECT_KEY) return;
      try {
        if (event.storageArea !== window.localStorage) return;
      } catch {
        return;
      }
      const latest = projectStorage.read();
      if (latest.status === 'invalid' || latest.status === 'read-error') {
        // An unavailable saved record is not an empty project. Keep the view.
        setStorageStatus(latest.status);
        return;
      }
      const current = latest.status === 'restored' ? latest.variables : BORROWHUB_PRESET;
      showVariables({ ...current, ...pendingFields.current });
      setStorageStatus(Object.keys(pendingFields.current).length ? 'write-error' : 'normal');
    };
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const updateProject = (updated: ProjectVariables) => {
    // A preset is an intentional whole-project replacement, unlike typing.
    showVariables(updated);
    const result = projectStorage.save(updated);
    setPending(result === 'saved' ? {} : updated);
    setStorageStatus(result === 'saved' ? 'normal' : result);
  };

  const handleVariableChange = (key: ProjectVariableKey, value: string) => {
    if (!projectReady) return;
    const result = projectStorage.savePatch({ [key]: value });
    if (result.status === 'saved') {
      const remaining = { ...pendingFields.current };
      delete remaining[key];
      setPending(remaining);
      showVariables({ ...result.variables, ...remaining });
      setStorageStatus(Object.keys(remaining).length ? 'write-error' : 'normal');
    } else {
      setPending({ ...pendingFields.current, [key]: value });
      showVariables({ ...visibleVariables.current, [key]: value });
      setStorageStatus(result.status);
    }
  };

  function retryPendingFields() {
    const patch = pendingFields.current;
    const first = Object.keys(patch)[0];
    if (!first) return;
    const result = projectStorage.savePatch(patch);
    if (result.status !== 'saved') {
      setStorageStatus(result.status);
      return;
    }
    setPending({});
    showVariables(result.variables);
    setStorageStatus('retried');
    document.getElementById(`${fieldPrefix}-${first}`)?.focus();
  }

  const choosePreset = (preset: typeof presetActions[number], opener: HTMLButtonElement) => {
    const snapshot = projectStorage.readSnapshot();
    const latest = snapshot.project;
    const persisted = latest.status === 'restored' ? latest.variables : latest.status === 'none' ? BORROWHUB_PRESET : null;
    const current = persisted ? { ...persisted, ...pendingFields.current } : visibleVariables.current;
    const hasPending = Object.keys(pendingFields.current).length > 0;
    if (persisted) showVariables(current);
    if (persisted && !hasPending && sameProjectFields(current, preset.values)) return;
    if (persisted && !hasPending && presetActions.some(example => sameProjectFields(current, example.values))) {
      updateProject(preset.values);
      return;
    }
    if (snapshot.raw === undefined) {
      setStorageStatus('replacement-unavailable');
      return;
    }
    reviewedReplacementRaw.current = snapshot.raw;
    replacementOpener.current = opener;
    setPendingReplacement(preset);
  };

  const closeReplacement = () => {
    setPendingReplacement(null);
    replacementOpener.current?.focus();
    replacementOpener.current = null;
    reviewedReplacementRaw.current = undefined;
  };

  const handleReset = () => {
    const result = projectStorage.reset();
    setStorageStatus(result);
    if (result === 'cleared') {
      setPending({});
      showVariables(BORROWHUB_PRESET);
    }
  };

  const openReset = (opener: HTMLButtonElement) => {
    const snapshot = projectStorage.readSnapshot();
    if (snapshot.raw === undefined) {
      setStorageStatus('replacement-unavailable');
      return;
    }
    const latest = snapshot.project;
    if (latest.status === 'restored' || latest.status === 'none') {
      showVariables({ ...(latest.status === 'restored' ? latest.variables : BORROWHUB_PRESET), ...pendingFields.current });
    }
    reviewedReplacementRaw.current = snapshot.raw;
    replacementOpener.current = opener;
    setPendingReplacement('reset');
  };

  function confirmReplacement() {
    if (!pendingReplacement) return;
    // A dialog can remain open while another tab saves or clears the project.
    // Compare the exact record read when opening before any destructive action.
    // localStorage has no atomic compare-and-swap; this is a fresh-read guard.
    const snapshot = projectStorage.readSnapshot();
    if (snapshot.raw === undefined || snapshot.raw !== reviewedReplacementRaw.current) {
      const latest = snapshot.project;
      if (latest.status === 'restored' || latest.status === 'none') {
        showVariables({ ...(latest.status === 'restored' ? latest.variables : BORROWHUB_PRESET), ...pendingFields.current });
      }
      setStorageStatus(snapshot.raw === undefined ? 'replacement-unavailable' : 'replacement-changed');
    } else if (pendingReplacement === 'reset') handleReset();
    else updateProject(pendingReplacement.values);
    replacementDialog.current?.close();
  }

  const copyToClipboard = async (promptId: string, text: string, button: HTMLButtonElement) => {
    // Prevent a slow earlier write from overwriting a later one in the actual clipboard.
    if (!projectReady || clipboardInFlight.current) return;
    const started=copyScope?.begin();
    if(copyScope&&!started)return;
    if(typeof started==="number")ownCopyGeneration.current=started;
    clipboardInFlight.current = true;
    setPendingPromptId(promptId);
    const id = ++copyAttempt.current;
    autoSelectFrom.current = null;
    setCopyStatus(null);
    try {
      await navigator.clipboard.writeText(text);
      if (id === copyAttempt.current) setCopyStatus({ promptId, outcome: 'copied' });
    } catch {
      if (id !== copyAttempt.current) return;
      autoSelectFrom.current = button;
      setExpandedPrompts(prev => ({ ...prev, [promptId]: true }));
      setCopyStatus({ promptId, outcome: 'manual' });
    } finally {
      clipboardInFlight.current = false;
      copyScope?.end();
      setPendingPromptId(null);
    }
  };

  function requestPrivateDownload(promptId: string, filename: string, rendered: string) {
    if (!projectReady || !rendered.trim()) return;
    let url: string | undefined;
    try {
      url = URL.createObjectURL(new Blob([rendered], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.append(link);
      try {
        link.click();
        setDownloadFeedback({ promptId, filename, outcome: 'requested' });
      } finally {
        link.remove();
      }
    } catch {
      setDownloadFeedback({ promptId, filename, outcome: 'error' });
    } finally {
      if (url) {
        const downloadUrl = url;
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 3000);
      }
    }
  }

  const togglePromptExpand = (id: string) => {
    clearCopyFeedback();
    setExpandedPrompts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const confirmReset = pendingReplacement === 'reset';
  const prompts = STUDENT_BACKEND_PROMPTS.map(template => ({ template, ...renderPrompt(template, variables) }));
  const readyCount = prompts.filter(prompt => prompt.missingVariables.length === 0 && prompt.unreplacedTokens.length === 0).length;

  return (
    <>
    <div className="no-print w-full rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 sm:p-8 text-[var(--text-main)] shadow-xl" dir="rtl">
      {/* Header */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[var(--border-color)] pb-6">
        <div>
          <div className="flex items-center gap-2 text-emerald-500 font-bold text-sm mb-1">
            <Sparkles className="h-5 w-5" />
            <span>السقالات التفاعلية للذكاء الاصطناعي (Interactive AI Scaffolding)</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black">
            مولّد برومبتات الباك إند المخصصة لمشروعك
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            أدخل تفاصيل مشروعك مرة واحدة لتظهر في البرومبتات التسعة. راجع النص قبل نسخه، ولا تدخل مفاتيح وصول أو بيانات شخصية.
            طباعة الصفحة تعرض القوالب الأصلية فقط، بدون قيم مشروعك. لطباعة نص مخصّص نزّله كملف خاص وراجعه أولًا.
          </p>
        </div>

        {/* Action Presets */}
        <div className="flex flex-wrap items-center gap-2" onKeyDownCapture={ignoreRepeatedDialogEnter}>
          <button
            type="button"
            disabled={!projectReady}
            aria-describedby={`${fieldPrefix}-project-storage-scope`}
            onClick={event => choosePreset(presetActions[0], event.currentTarget)}
            className="min-h-[44px] px-3 py-1.5 text-xs font-bold rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            {presetActions[0].label}
          </button>
          <button
            type="button"
            disabled={!projectReady}
            aria-describedby={`${fieldPrefix}-project-storage-scope`}
            onClick={event => choosePreset(presetActions[1], event.currentTarget)}
            className="min-h-[44px] px-3 py-1.5 text-xs font-bold rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/20 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
          >
            {presetActions[1].label}
          </button>
          <button
            type="button"
            disabled={!projectReady}
            aria-haspopup="dialog"
            onClick={event => openReset(event.currentTarget)}
            className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/30 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            title="مسح بيانات المولّد المحفوظة والرجوع إلى مثال BorrowHub"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>إعادة تعيين</span>
          </button>
        </div>
      </div>

      <p id={`${fieldPrefix}-project-storage-scope`} className="mb-3 text-xs leading-6 text-[var(--text-muted)]">
        حقول هالمولّد بتنحفظ تلقائيًا بهالمتصفح فقط، وبتتحدّث بين تبويباته. كل تعديل عادي بيحفظ الخانة اللي غيّرتها فقط، مش مسودة من تبويب قديم. اختيار مثال بغيّر الحقول، أما نسخ البرومبت فما بغيّرها. بعد تأكيد «إعادة تعيين»، بتنمسح نسخة المولّد المحلية وبترجع حقول مثال BorrowHub. حقول هذا المولّد مش ضمن حزم ZIP. للاحتفاظ بالنص المولّد، افتح معاينة البرومبت المطلوب واضغط «نزّل كملف خاص». التنزيل ما بيغيّر حقولك، وما بيضيف الملف لحزم ZIP.
      </p>
      <dialog ref={replacementDialog} onClose={closeReplacement} onKeyDownCapture={ignoreRepeatedDialogEnter} aria-labelledby={`${fieldPrefix}-preset-title`} aria-describedby={`${fieldPrefix}-preset-description`}
        className="m-auto w-[calc(100%_-_2rem)] max-w-sm rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-start text-[var(--text-main)] backdrop:bg-black/60">
        <h3 id={`${fieldPrefix}-preset-title`} className="font-black">{confirmReset ? 'تمسح حقول هذا المولّد؟' : 'تستبدل حقول مشروعك بالمثال؟'}</h3>
        <p id={`${fieldPrefix}-preset-description`} className="mt-2 text-sm leading-7 text-[var(--text-muted)]">
          {confirmReset
            ? 'التأكيد بيمسح حقول هذا المولّد المحفوظة في هذا المتصفح وبيرجع مثال BorrowHub. تخصيصات البرومبتات الأخرى ما بتتغيّر، لكن تبويبات هذا المولّد بتتحدّث.'
            : `التأكيد بيستبدل الحقول الحالية بـ «${pendingReplacement?.label ?? ''}» وبيحاول يحفظها بهالمتصفح بكل تبويباته.`}
          {' '}إذا تغيّرت النسخة المحفوظة أثناء فتح التأكيد، بتحتاج تراجعها وتفتح التأكيد من جديد. الإلغاء بيترك حقولك والنسخة المحفوظة زي ما هم.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button ref={replacementCancel} type="button" onClick={() => replacementDialog.current?.close()}
            className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">خلّي حقولي</button>
          <button type="button" onClick={confirmReplacement}
            className="min-h-[44px] rounded-lg bg-[var(--action-bg)] px-3 text-sm font-bold text-[var(--action-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{confirmReset ? 'امسح الحقول وارجع للمثال' : 'استبدل الحقول بالمثال'}</button>
        </div>
      </dialog>
      <p role="status" aria-label="حالة حفظ بيانات المشروع" className={storageStatus === 'normal' ? 'sr-only' : 'mb-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-6'}>
        {storageStatus === 'normal' ? '' : storageMessages[storageStatus]}
      </p>
      {hasPendingFields && <div className="mb-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-xs leading-6">
        <p id={`${fieldPrefix}-retry-scope`} className="text-[var(--text-muted)]">الحقول اللي ما انحفظت بقيت في هذا التبويب فقط. إعادة المحاولة تحفظ هذه الحقول، وقد تستبدل قيمة حُفظت في تبويب آخر لنفس الخانة. راجعها أو نزّل النص الخاص قبل مغادرة الصفحة.</p>
        <button type="button" onClick={retryPendingFields} aria-describedby={`${fieldPrefix}-retry-scope`}
          className="mt-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">أعد محاولة حفظ الحقول غير المحفوظة</button>
      </div>}

      {/* Variables Input Grid */}
      <div className="mb-8 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] p-5">
        <h3 className="text-base font-bold mb-4 flex items-center gap-2 text-[var(--accent)]">
          <Sliders className="h-4 w-4" />
          <span>بيانات مشروعك الخاصة (تُحقن تلقائياً في البرومبتات):</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projectFields.map(field => {
            const id = `${fieldPrefix}-${field}`;
            const helpId = `${id}-help`;
            const { labelAr, questionAr } = VARIABLE_PLACEHOLDERS[field];
            return <div key={field} className="min-w-0">
              <label htmlFor={id} className="mb-1 block text-xs font-bold text-[var(--text-main)]">{labelAr}</label>
              <input
                type="text"
                disabled={!projectReady}
                id={id}
                dir={field === 'appName' ? 'ltr' : 'auto'}
                aria-describedby={helpId}
                value={variables[field]}
                onChange={event => handleVariableChange(field, event.target.value)}
                placeholder={projectFieldExamples[field]}
                className="min-h-[44px] w-full min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2 text-start text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              />
              <p id={helpId} className="mt-1 text-xs leading-5 text-[var(--text-muted)]">{questionAr}</p>
            </div>;
          })}
        </div>
      </div>

      {/* Prompts Section */}
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-500" />
            <span>برومبتات مشروعك التسعة:</span>
          </h3>
          <p data-completeness-summary aria-live="polite" aria-atomic="true" className="text-xs leading-6 text-[var(--text-muted)]">
            مكتملة الحقول والرموز: {readyCount} / {prompts.length}. هذا الفحص لا يثبت صحة البرومبت أو ملاءمته لمشروعك.
          </p>
        </div>

        {waitingForOtherCopy&&<p id={clipboardWaitId} role="status" className="mb-2 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-7 text-[var(--text-muted)]">في عملية نسخ أخرى جارية من صفحات البرومبتات. انتظر انتهاءها ثم اضغط النسخ من جديد.</p>}
        <div className="space-y-4">
          {prompts.map(({ template, rendered, missingVariables, unreplacedTokens }) => {
            const status = copyStatus?.promptId === template.id ? copyStatus.outcome : null;
            const isCopied = status === 'copied';
            const isPending = pendingPromptId === template.id;
            const manualCopy = status === 'manual' || status === 'selected';
            const isReady = missingVariables.length === 0 && unreplacedTokens.length === 0;
            const isExpanded = expandedPrompts[template.id] ?? false;
            const panelId = `${fieldPrefix}-${template.id}`;
            const completenessId = panelId + '-completeness';
            const copyDescription = [completenessId, waitingForOtherCopy ? clipboardWaitId : null].filter(Boolean).join(' ');
            const filename = `backend-prompt-${String(template.number).padStart(2, '0')}-private.txt`;
            const download = downloadFeedback?.promptId === template.id ? downloadFeedback : null;

            return (
              <div
                key={template.id}
                data-backend-prompt={template.number}
                className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] overflow-hidden transition"
              >
                {/* Accordion / Prompt Header */}
                <div
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none hover:bg-[var(--bg-card)] transition"
                  onClick={() => togglePromptExpand(template.id)}
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="flex shrink-0 items-center justify-center w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs">
                      {template.number}
                    </span>
                    <div className="min-w-0 [overflow-wrap:anywhere]">
                      <h4 className="font-bold text-sm sm:text-base text-[var(--text-main)]">
                        {template.titleAr}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        المرحلة: <span className="font-semibold text-emerald-500">{template.stageAr}</span>
                      </p>
                      <p id={completenessId} data-prompt-completeness className="mt-2 flex items-start gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-2 text-xs leading-6 text-[var(--text-main)]">
                        {isReady ? (
                          <><CheckCircle2 aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" /><span>الحقول مكتملة، راجع النص</span></>
                        ) : (
                          <><AlertCircle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /><span>غير مكتمل{missingVariables.length ? `؛ حقول متبقية: ${missingVariables.length}` : ''}{unreplacedTokens.length ? `؛ رموز غير مستبدلة: ${unreplacedTokens.length}` : ''}</span></>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex min-w-0 flex-wrap items-center justify-end gap-2 self-end sm:shrink-0 sm:self-auto" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={event => copyToClipboard(template.id, rendered, event.currentTarget)} onKeyDown={event=>{if(event.key==='Enter'&&event.repeat)event.preventDefault();}}
                      aria-disabled={!projectReady || pendingPromptId !== null || waitingForOtherCopy || undefined}
                      aria-describedby={copyDescription}
                      className={`flex min-h-[44px] items-center aria-disabled:opacity-60 gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        isCopied
                          ? 'bg-emerald-600 text-white'
                          : 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30'
                      }`}
                      aria-label={`نسخ البرومبت ${template.number}`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>✓ تم النسخ!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>نسخ البرومبت</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => togglePromptExpand(template.id)}
                      className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-card)] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                      aria-label={isExpanded ? 'إخفاء النص' : 'عرض النص'}
                      aria-describedby={completenessId}
                      aria-expanded={isExpanded}
                      aria-controls={isExpanded ? panelId : undefined}
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <p role="status" aria-label={`حالة نسخ البرومبت ${template.number}`} className={manualCopy || isPending ? 'px-4 pb-3 text-sm leading-6 text-[var(--text-main)]' : 'sr-only'}>
                  {isPending ? 'جارٍ نسخ النص الذي اخترته. يمكنك تعديل الحقول، وانتظر انتهاء النسخ قبل نسخ نص آخر.' : status === 'selected' ? 'تعذّر النسخ التلقائي. النص محدد لتنسخه يدويًا.' : manualCopy ? 'تعذّر النسخ التلقائي. حدّد النص أدناه وانسخه يدويًا.' : isCopied ? 'تم نسخ النص إلى الحافظة.' : ''}
                </p>

                {/* Collapsible Content */}
                {isExpanded && (
                  <div id={panelId} className="border-t border-[var(--border-color)] p-4 sm:p-5 bg-[var(--bg-card)]">
                    <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-6 mb-3">
                      🎯 <strong>الهدف:</strong> {template.goalAr}
                    </p>

                    {/* Pre-formatted Prompt Box */}
                    {!isReady && (
                      <p className="mb-3 text-sm leading-6 text-[var(--text-muted)]">
                        هذا النص قابل للنسخ، لكن أكمل الحقول أو الرموز المتبقية قبل استخدامه.
                      </p>
                    )}
                    {manualCopy ? (
                      <>
                      <button type="button" className="mb-2 min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                        onClick={() => setCopyStatus({ promptId: template.id, outcome: selectManualSource() ? 'selected' : 'manual' })}>
                        تحديد نص البرومبت {template.number}
                      </button>
                      <textarea
                        ref={manualSource}
                        value={rendered}
                        readOnly
                        spellCheck={false}
                        dir="auto"
                        rows={10}
                        aria-label={`نص البرومبت ${template.number} للنسخ اليدوي`}
                        className="w-full resize-y rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4 font-mono text-sm leading-6"
                      />
                      </>
                    ) : (
                      <div className="relative rounded-xl border border-[var(--border-color)] bg-[#0d1117] p-4" dir="ltr">
                        <pre className="font-mono text-xs sm:text-sm leading-6 text-slate-100 whitespace-pre-wrap overflow-x-auto max-h-[350px]">
                          <code>{rendered}</code>
                        </pre>
                      </div>
                    )}

                    <div className="mt-3 space-y-2 text-xs text-[var(--text-muted)]">
                      <p>الحقول المطلوبة: {template.requiredVariables.map((v) => VARIABLE_PLACEHOLDERS[v].labelAr).join('، ')}</p>
                      <p id={panelId + '-private-download-help'} className="leading-6">
                        الملف فيه النص الظاهر حاليًا كما هو، وقد يتضمّن تفاصيل مشروعك الخاصة. راجعه قبل المشاركة. {isReady ? 'التنزيل لا يثبت تنفيذ البرومبت أو صحة المشروع.' : 'النص لسه فيه حقول أو رموز غير مكتملة؛ التنزيل لا يكملها.'} اسم الملف: <bdi dir="ltr" className="[overflow-wrap:anywhere]">{filename}</bdi>.
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => requestPrivateDownload(template.id, filename, rendered)}
                          disabled={!projectReady || !rendered.trim()} aria-label={`نزّل البرومبت ${template.number} كملف خاص`} aria-describedby={panelId + '-private-download-help'}
                          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] disabled:opacity-60">
                          <Download className="h-4 w-4 shrink-0" aria-hidden="true" /> نزّل كملف خاص
                        </button>
                        <button type="button" onClick={event => copyToClipboard(template.id, rendered, event.currentTarget)} onKeyDown={event=>{if(event.key==='Enter'&&event.repeat)event.preventDefault();}}
                          aria-disabled={!projectReady || pendingPromptId !== null || waitingForOtherCopy || undefined}
                      aria-describedby={copyDescription}
                          className="min-h-[44px] rounded-lg px-2 text-[var(--primary)] hover:underline font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] aria-disabled:opacity-60">
                          نسخ هذا البرومبت
                        </button>
                      </div>
                      <p role="status" aria-label={`حالة تنزيل البرومبت ${template.number}`} className={download ? 'leading-6' : 'sr-only'}>
                        {download?.outcome === 'requested' ? <>طلبت تنزيل <bdi dir="ltr">{download.filename}</bdi>. تأكّد من اكتماله في قائمة تنزيلات المتصفح.</> : download?.outcome === 'error' ? 'تعذّر بدء التنزيل. النص لسه ظاهر؛ استخدم النسخ إذا بدك تحتفظ فيه.' : ''}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
    <BackendOriginalPrint />
    </>
  );
}
