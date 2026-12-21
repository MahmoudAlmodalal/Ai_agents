'use client';

import React, { useState, useEffect, useRef, useId } from 'react';
import { createBackendPromptProjectStorage, EMPTY_BACKEND_PROMPT_PROJECT } from '@/src/lib/backendPromptProjectStorage';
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
};
type StorageStatus = keyof typeof storageMessages | 'normal';
const projectFields = Object.keys(VARIABLE_PLACEHOLDERS) as ProjectVariableKey[];
const sameProjectFields = (first: ProjectVariables, second: ProjectVariables) =>
  projectFields.every(key => first[key] === second[key]);
const presetActions = [
  { label: 'مثال منصة BorrowHub', values: BORROWHUB_PRESET },
  { label: 'مثال متجر Candy Loz', values: CANDYLOZ_PRESET },
] as const;

export function PromptCustomizerWidget() {
  const [variables, setVariables] = useState<ProjectVariables>(BORROWHUB_PRESET);
  const [copyStatus, setCopyStatus] = useState<{ promptId: string; outcome: 'copied' | 'manual' | 'selected' } | null>(null);
  const copyAttempt = useRef(0);
  const clipboardInFlight = useRef(false);
  const [pendingPromptId, setPendingPromptId] = useState<string | null>(null);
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

  useEffect(() => {
    const saved = projectStorage.read();
    if (saved.status === 'restored') {
      setVariables(saved.variables);
    } else if (saved.status === 'invalid' || saved.status === 'read-error') {
      setVariables(EMPTY_BACKEND_PROMPT_PROJECT);
      setStorageStatus(saved.status);
    }
    setProjectReady(true);
  }, []);

  const updateProject = (updated: ProjectVariables) => {
    clearCopyFeedback();
    setVariables(updated);
    const result = projectStorage.save(updated);
    setStorageStatus(result === 'saved' ? 'normal' : result);
  };

  const handleVariableChange = (key: ProjectVariableKey, value: string) => {
    updateProject({ ...variables, [key]: value });
  };

  const choosePreset = (preset: typeof presetActions[number], opener: HTMLButtonElement) => {
    if (sameProjectFields(variables, preset.values)) return;
    if (presetActions.some(example => sameProjectFields(variables, example.values))) {
      updateProject(preset.values);
      return;
    }
    replacementOpener.current = opener;
    setPendingReplacement(preset);
  };

  const closeReplacement = () => {
    setPendingReplacement(null);
    replacementOpener.current?.focus();
    replacementOpener.current = null;
  };

  const handleReset = () => {
    const result = projectStorage.reset();
    setStorageStatus(result);
    if (result === 'cleared') {
      clearCopyFeedback();
      setVariables(BORROWHUB_PRESET);
    }
  };

  const copyToClipboard = async (promptId: string, text: string, button: HTMLButtonElement) => {
    // Prevent a slow earlier write from overwriting a later one in the actual clipboard.
    if (clipboardInFlight.current) return;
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
      setPendingPromptId(null);
    }
  };

  const togglePromptExpand = (id: string) => {
    clearCopyFeedback();
    setExpandedPrompts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const confirmReset = pendingReplacement === 'reset';
  const prompts = STUDENT_BACKEND_PROMPTS.map(template => ({ template, ...renderPrompt(template, variables) }));
  const readyCount = prompts.filter(prompt => prompt.missingVariables.length === 0 && prompt.unreplacedTokens.length === 0).length;

  return (
    <div className="w-full rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 sm:p-8 text-[var(--text-main)] shadow-xl" dir="rtl">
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
          </p>
        </div>

        {/* Action Presets */}
        <div className="flex flex-wrap items-center gap-2">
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
            onClick={event => { replacementOpener.current = event.currentTarget; setPendingReplacement('reset'); }}
            className="inline-flex min-h-[44px] items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-lg border border-[var(--border-color)] text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/30 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            title="مسح بيانات المولّد المحفوظة والرجوع إلى مثال BorrowHub"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>إعادة تعيين</span>
          </button>
        </div>
      </div>

      <p id={`${fieldPrefix}-project-storage-scope`} className="mb-3 text-xs leading-6 text-[var(--text-muted)]">
        حقول هالمولّد بتنحفظ تلقائيًا بهالمتصفح فقط. اختيار مثال بغيّر الحقول، أما نسخ البرومبت فما بغيّرها. بعد تأكيد «إعادة تعيين»، بتنمسح نسخة المولّد المحلية وبترجع حقول مثال BorrowHub.
      </p>
      <dialog ref={replacementDialog} onClose={closeReplacement} aria-labelledby={`${fieldPrefix}-preset-title`} aria-describedby={`${fieldPrefix}-preset-description`}
        className="m-auto w-[calc(100%_-_2rem)] max-w-sm rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-start text-[var(--text-main)] backdrop:bg-black/60">
        <h3 id={`${fieldPrefix}-preset-title`} className="font-black">{confirmReset ? 'تمسح حقول هذا المولّد؟' : 'تستبدل حقول مشروعك بالمثال؟'}</h3>
        <p id={`${fieldPrefix}-preset-description`} className="mt-2 text-sm leading-7 text-[var(--text-muted)]">
          {confirmReset
            ? 'التأكيد بيمسح حقول هذا المولّد المحفوظة في هذا المتصفح وبيرجع مثال BorrowHub. تخصيصات البرومبتات الأخرى ما بتتغيّر.'
            : `التأكيد بيستبدل الحقول الحالية بـ «${pendingReplacement?.label ?? ''}» وبيحاول يحفظها بهالمتصفح.`}
          {' '}الإلغاء بيترك حقولك والنسخة المحفوظة زي ما هم.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button ref={replacementCancel} type="button" onClick={() => replacementDialog.current?.close()}
            className="min-h-[44px] rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">خلّي حقولي</button>
          <button type="button" onClick={() => {
            if (pendingReplacement === 'reset') handleReset();
            else if (pendingReplacement) updateProject(pendingReplacement.values);
            replacementDialog.current?.close();
          }}
            className="min-h-[44px] rounded-lg bg-[var(--action-bg)] px-3 text-sm font-bold text-[var(--action-text)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{confirmReset ? 'امسح الحقول وارجع للمثال' : 'استبدل الحقول بالمثال'}</button>
        </div>
      </dialog>
      <p role="status" aria-label="حالة حفظ بيانات المشروع" className={storageStatus === 'normal' ? 'sr-only' : 'mb-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 text-sm leading-6'}>
        {storageStatus === 'normal' ? '' : storageMessages[storageStatus]}
      </p>

      {/* Variables Input Grid */}
      <div className="mb-8 rounded-2xl bg-[var(--bg-card-subtle)] border border-[var(--border-color)] p-5">
        <h3 className="text-base font-bold mb-4 flex items-center gap-2 text-[var(--accent)]">
          <Sliders className="h-4 w-4" />
          <span>بيانات مشروعك الخاصة (تُحقن تلقائياً في البرومبتات):</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Project Name */}
          <div>
            <label htmlFor={`${fieldPrefix}-projectName`} className="block text-xs font-bold mb-1 text-[var(--text-main)]">
              {VARIABLE_PLACEHOLDERS.projectName.labelAr}
            </label>
            <input
              type="text"
              id={`${fieldPrefix}-projectName`}
              value={variables.projectName}
              onChange={(e) => handleVariableChange('projectName', e.target.value)}
              placeholder="مثال: BorrowHub أو متجر السعادة"
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-emerald-500 transition"
            />
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              {VARIABLE_PLACEHOLDERS.projectName.questionAr}
            </span>
          </div>

          {/* Domain Summary */}
          <div>
            <label htmlFor={`${fieldPrefix}-domainSummary`} className="block text-xs font-bold mb-1 text-[var(--text-main)]">
              {VARIABLE_PLACEHOLDERS.domainSummary.labelAr}
            </label>
            <input
              type="text"
              id={`${fieldPrefix}-domainSummary`}
              value={variables.domainSummary}
              onChange={(e) => handleVariableChange('domainSummary', e.target.value)}
              placeholder="مثال: منصة استعارة أجهزة أو متجر إلكتروني"
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-emerald-500 transition"
            />
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              {VARIABLE_PLACEHOLDERS.domainSummary.questionAr}
            </span>
          </div>

          {/* Target Users */}
          <div>
            <label htmlFor={`${fieldPrefix}-targetUsers`} className="block text-xs font-bold mb-1 text-[var(--text-main)]">
              {VARIABLE_PLACEHOLDERS.targetUsers.labelAr}
            </label>
            <input
              type="text"
              id={`${fieldPrefix}-targetUsers`}
              value={variables.targetUsers}
              onChange={(e) => handleVariableChange('targetUsers', e.target.value)}
              placeholder="مثال: طالب، مشرف، مدير"
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-emerald-500 transition"
            />
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              {VARIABLE_PLACEHOLDERS.targetUsers.questionAr}
            </span>
          </div>

          {/* Core Entities */}
          <div>
            <label htmlFor={`${fieldPrefix}-coreEntities`} className="block text-xs font-bold mb-1 text-[var(--text-main)]">
              {VARIABLE_PLACEHOLDERS.coreEntities.labelAr}
            </label>
            <input
              type="text"
              id={`${fieldPrefix}-coreEntities`}
              value={variables.coreEntities}
              onChange={(e) => handleVariableChange('coreEntities', e.target.value)}
              placeholder="مثال: مستخدمين، منتجات، طلبات، فواتير"
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-emerald-500 transition"
            />
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              {VARIABLE_PLACEHOLDERS.coreEntities.questionAr}
            </span>
          </div>

          {/* State Entity */}
          <div>
            <label htmlFor={`${fieldPrefix}-stateEntity`} className="block text-xs font-bold mb-1 text-[var(--text-main)]">
              {VARIABLE_PLACEHOLDERS.stateEntity.labelAr}
            </label>
            <input
              type="text"
              id={`${fieldPrefix}-stateEntity`}
              value={variables.stateEntity}
              onChange={(e) => handleVariableChange('stateEntity', e.target.value)}
              placeholder="مثال: الطلب (Order) أو الإعارة (Loan)"
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-emerald-500 transition"
            />
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              {VARIABLE_PLACEHOLDERS.stateEntity.questionAr}
            </span>
          </div>

          {/* Django App Name */}
          <div>
            <label htmlFor={`${fieldPrefix}-appName`} className="block text-xs font-bold mb-1 text-[var(--text-main)]">
              {VARIABLE_PLACEHOLDERS.appName.labelAr}
            </label>
            <input
              type="text"
              id={`${fieldPrefix}-appName`}
              value={variables.appName}
              onChange={(e) => handleVariableChange('appName', e.target.value)}
              placeholder="مثال: loans أو orders أو catalog"
              className="w-full px-3 py-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] text-sm focus:outline-none focus:border-emerald-500 transition"
            />
            <span className="text-[10px] text-[var(--text-muted)] mt-1 block">
              {VARIABLE_PLACEHOLDERS.appName.questionAr}
            </span>
          </div>
        </div>
      </div>

      {/* Prompts Section */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Layers className="h-5 w-5 text-emerald-500" />
            <span>برومبتات مشروعك التسعة:</span>
          </h3>
          <span className="text-xs text-[var(--text-muted)]">
            مكتملة الحقول: {readyCount} / {prompts.length}
          </span>
        </div>

        <div className="space-y-4">
          {prompts.map(({ template, rendered, missingVariables, unreplacedTokens }) => {
            const status = copyStatus?.promptId === template.id ? copyStatus.outcome : null;
            const isCopied = status === 'copied';
            const isPending = pendingPromptId === template.id;
            const manualCopy = status === 'manual' || status === 'selected';
            const isReady = missingVariables.length === 0 && unreplacedTokens.length === 0;
            const isExpanded = expandedPrompts[template.id] ?? false;
            const panelId = `${fieldPrefix}-${template.id}`;

            return (
              <div
                key={template.id}
                className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] overflow-hidden transition"
              >
                {/* Accordion / Prompt Header */}
                <div
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none hover:bg-[var(--bg-card)] transition"
                  onClick={() => togglePromptExpand(template.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex items-center justify-center w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 font-bold text-xs">
                      {template.number}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm sm:text-base text-[var(--text-main)]">
                        {template.titleAr}
                      </h4>
                      <p className="text-xs text-[var(--text-muted)]">
                        المرحلة: <span className="font-semibold text-emerald-500">{template.stageAr}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
                    {isReady ? (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>جاهز ومخصص</span>
                      </span>
                    ) : (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        <AlertCircle className="h-3 w-3" />
                        <span>{missingVariables.length ? `حقول متبقية: ${missingVariables.length}` : `رموز غير مستبدلة: ${unreplacedTokens.length}`}</span>
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={event => copyToClipboard(template.id, rendered, event.currentTarget)}
                      aria-disabled={pendingPromptId !== null || undefined}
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
                      className="p-1.5 rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-card)] transition"
                      aria-label={isExpanded ? 'إخفاء النص' : 'عرض النص'}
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

                    <div className="mt-3 flex items-center justify-between text-xs text-[var(--text-muted)]">
                      <span>
                        الحقول المطلوبة: {template.requiredVariables.map((v) => VARIABLE_PLACEHOLDERS[v].labelAr).join('، ')}
                      </span>
                      <button
                        type="button"
                        onClick={event => copyToClipboard(template.id, rendered, event.currentTarget)}
                        className="text-emerald-400 hover:underline font-bold"
                      >
                        نسخ هذا البرومبت
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
