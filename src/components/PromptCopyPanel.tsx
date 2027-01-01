'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, FileText, Globe, RotateCcw, Save, Sparkles } from 'lucide-react';
import { CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import {useCopyTextScope} from './CopyTextScope';
import {
  announcePromptCustomizationChange,
  getBrowserPromptCustomizationStore,
  promptSourceRevision,
  samePromptCustomization,
  type PromptCustomizationRecord,
  type PromptCustomizationSnapshot,
} from '@/src/lib/promptCustomization';
import {
  getBrowserPromptVariablesStore,
  getPromptVariableSchema,
  hasDedicatedVariableSchema,
  LEARNER_PROFILE_STORAGE_KEY,
  PROMPT_VARIABLES_STORAGE_KEY,
  PROMPT_VARIABLES_CHANGE_EVENT,
  type PromptVariableReadStatus,
} from '@/src/lib/promptVariables';

const EMPTY_SNAPSHOT: PromptCustomizationSnapshot = { records: {}, status: 'loading' };

function tryLegacyClipboardCopy(text: string) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  textarea.style.pointerEvents = 'none';
  document.body.append(textarea);
  try {
    textarea.select();
    textarea.setSelectionRange(0, textarea.value.length);
    return typeof document.execCommand === 'function' && document.execCommand('copy');
  } finally {
    textarea.remove();
  }
}

export function PromptCopyPanel({
  promptSlug,
  body,
  titleAr = 'برومبت',
}: {
  promptSlug: string;
  body: string;
  titleAr?: string;
}) {
  const copyScopeGuard=useCopyTextScope();
  const [snapshot, setSnapshot] = useState(EMPTY_SNAPSHOT);
  const [mode, setMode] = useState<'original' | 'variables' | 'custom'>('original');
  const [draft, setDraft] = useState(body);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [variableReadStatus, setVariableReadStatus] = useState<PromptVariableReadStatus | null>(null);
  const [hasUnsavedVariables, setHasUnsavedVariables] = useState(false);
  const unsavedVariables = useRef<Record<string, string>>({});
  const [copyInProgress, setCopyInProgress] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState<{ revision: object; outcome: 'success' | 'error'; notice: string } | null>(null);
  const [notice, setNotice] = useState<{ text: string; savedRecord?: PromptCustomizationRecord }>({ text: '' });
  function setMessage(text: string, savedRecord?: PromptCustomizationRecord) {
    setNotice({ text, savedRecord });
  }
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmAdopt, setConfirmAdopt] = useState<PromptCustomizationRecord | null>(null);
  const adoptTrigger = useRef<HTMLButtonElement>(null);
  const cancelAdoptButton = useRef<HTMLButtonElement>(null);
  const [confirmTransfer, setConfirmTransfer] = useState(false);
  const [confirmVariableReset, setConfirmVariableReset] = useState(false);
  const variableResetTrigger = useRef<HTMLButtonElement>(null);
  const cancelVariableResetButton = useRef<HTMLButtonElement>(null);
  const transferButton = useRef<HTMLButtonElement>(null);
  const cancelTransferButton = useRef<HTMLButtonElement>(null);
  const manualEditor = useRef<HTMLTextAreaElement>(null);
  const focusManualEditorOnOpen = useRef(false);
  const resetTrigger = useRef<HTMLButtonElement>(null);
  const cancelResetButton = useRef<HTMLButtonElement>(null);
  const originalButton = useRef<HTMLButtonElement>(null);

  const storeRef = useRef<ReturnType<typeof getBrowserPromptCustomizationStore> | null>(null);
  const varsStoreRef = useRef<ReturnType<typeof getBrowserPromptVariablesStore> | null>(null);
  const initializedKey = useRef('');
  const savedEditingBase = useRef<PromptCustomizationRecord | undefined>(undefined);
  const queuedLocalMutation = useRef<{ expectedResult?: PromptCustomizationRecord } | undefined>(undefined);
  const activeCopy = useRef(false);
  const ownCopyGeneration = useRef(0);
  const mountedRevision = useRef<object | null>(null);

  const sourceRevision = promptSourceRevision(body);
  const ready = snapshot.status !== 'loading';
  const customization = snapshot.records[promptSlug];
  const savedInAnotherTab = Boolean(snapshot.conflicts?.includes(promptSlug)
    || (ready && snapshot.status === 'available' && initializedKey.current && !samePromptCustomization(customization, savedEditingBase.current)));
  const conflictId = `prompt-concurrent-change-${promptSlug}`;
  const staleCustomization = Boolean(customization && customization.sourceRevision !== sourceRevision);
  const draftChanged = draft !== (customization?.text ?? body);
  const confirmedSaveNoticeCurrent = !notice.savedRecord || (mode === 'custom' && snapshot.status === 'available'
    && !savedInAnotherTab && !draftChanged && samePromptCustomization(notice.savedRecord, customization));
  const message = confirmedSaveNoticeCurrent ? notice.text : '';

  const draftSaveNote = draftChanged
    ? 'في تعديلات غير محفوظة. نسخها للحافظة ما بيحفظها.'
    : snapshot.status !== 'available'
      ? 'الحفظ المحلي غير مؤكّد. احتفظ بنسخة من نصّك إذا احتجته.'
      : customization
        ? 'المسودة الحالية تطابق التخصيص المحفوظ على هذا المتصفح.'
        : 'ما في تخصيص محفوظ لهذا البرومبت حتى الآن.';
  const privateFilename = `${promptSlug}-private.txt`;
  const originalFilename = `${promptSlug}.txt`;
  const downloadVersionLabel = mode === 'variables'
    ? 'سينزل النص بعد تعبئة المتغيّرات بقيمها الحالية.'
    : draftChanged
      ? 'سينزل تعديلك الحالي، حتى لو لسه ما حفظته.'
      : snapshot.status !== 'available'
        ? 'سينزل النص الظاهر الآن؛ ما بنقدر نؤكّد حالة حفظه.'
        : customization ? 'سينزل النص المطابق لتخصيصك المحفوظ.' : 'النص الحالي مطابق للأصل؛ لا يوجد تخصيص محفوظ.';
  const copyScopeId = `prompt-copy-scope-${promptSlug}`;
  const offEditorDraftId = `prompt-pending-custom-draft-${promptSlug}`;
  const showOffEditorDraft = ready && mode !== 'custom' && draftChanged;
  const offEditorConflictId = `prompt-pending-custom-conflict-${promptSlug}`;
  const showOffEditorConflict = ready && mode !== 'custom' && savedInAnotherTab;
  const copyScope = mode === 'variables'
    ? 'بينسخ المعاينة بقيم الحقول الحالية. راجع أمثلة القالب اللي ظهرت بدل الخانات الفارغة.'
    : mode === 'custom'
      ? 'بينسخ النص الحالي من المحرّر، بما فيه التعديلات غير المحفوظة. النسخ ما بيحفظ التخصيص.'
      : 'بينسخ النص الأصلي كما هو، بدون مدخلات مشروعك أو تخصيصك.';
  const hasDedicated = hasDedicatedVariableSchema(promptSlug);

  const schema = getPromptVariableSchema(promptSlug, titleAr);
  const hasLocalVariables = schema.variables.some(variable => !variable.isGlobal);
  const resetScopeId = `prompt-variable-reset-scope-${promptSlug}`;
  const generatedPrompt = schema.interpolate(body, variableValues);
  const selectedText = mode === 'original' ? body : mode === 'variables' ? generatedPrompt : draft;
  // Changing versions, even A → B → A during a copy, invalidates its feedback.
  const copyRevision = useMemo(() => ({ promptSlug, mode, selectedText }), [mode, promptSlug, selectedText]);
  const feedback = copyFeedback?.revision === copyRevision ? copyFeedback : null;
  const waitingForOtherCopy=Boolean(copyScopeGuard?.busy&&!copyInProgress);
  const copyStatus = copyInProgress ? 'copying' : waitingForOtherCopy ? 'idle' : feedback?.outcome ?? 'idle';
  const clipboardWaitId=copyScopeId+'-waiting';
  useEffect(()=>{
    if(waitingForOtherCopy || (copyFeedback?.outcome==="success" && copyScopeGuard && ownCopyGeneration.current!==copyScopeGuard.generation))setCopyFeedback(null);
  },[waitingForOtherCopy,copyScopeGuard,copyFeedback?.outcome]);

  // Once invalidated, a previous save confirmation must not reappear if the
  // same text or storage state comes back later.
  useEffect(() => {
    if (notice.savedRecord && !confirmedSaveNoticeCurrent) {
      setNotice(current => current === notice ? { text: '' } : current);
    }
  }, [notice, confirmedSaveNoticeCurrent]);

  useLayoutEffect(() => {
    if (confirmReset) cancelResetButton.current?.focus();
  }, [confirmReset]);

  useLayoutEffect(() => {
    if (confirmTransfer) cancelTransferButton.current?.focus();
  }, [confirmTransfer]);

  useLayoutEffect(() => {
    if (confirmAdopt) cancelAdoptButton.current?.focus();
  }, [confirmAdopt]);

  useLayoutEffect(() => {
    if (confirmVariableReset) cancelVariableResetButton.current?.focus();
  }, [confirmVariableReset]);

  useLayoutEffect(() => {
    if (mode === 'custom' && focusManualEditorOnOpen.current) {
      focusManualEditorOnOpen.current = false;
      // The download details can move the editor farther down a narrow screen.
      const editor = manualEditor.current;
      editor?.focus({ preventScroll: true });
      editor?.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }, [mode]);

  useLayoutEffect(() => {
    mountedRevision.current = copyRevision;
    return () => { mountedRevision.current = null; };
  }, [copyRevision]);


  useEffect(() => {
    const varsStore = getBrowserPromptVariablesStore();
    varsStoreRef.current = varsStore;
    unsavedVariables.current = {};
    setHasUnsavedVariables(false);
    const initial = varsStore.getEffectiveVariables(promptSlug, titleAr);
    setVariableValues(initial.values);
    setVariableReadStatus(initial.readStatus);

    const onVarsChange = () => {
      applyVariableRead(varsStore.getEffectiveVariables(promptSlug, titleAr));
    };

    const onStorage = (event: StorageEvent) => {
      // Read only the two localStorage namespaces (or a deliberate clear).
      // Never write in response to a storage event; preserve pending edits in
      // this tab even if another tab saved that same field.
      if (event.key !== null && event.key !== LEARNER_PROFILE_STORAGE_KEY && event.key !== PROMPT_VARIABLES_STORAGE_KEY) return;
      try {
        if (event.storageArea !== window.localStorage) return;
      } catch {
        return;
      }
      onVarsChange();
    };

    window.addEventListener(PROMPT_VARIABLES_CHANGE_EVENT, onVarsChange);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(PROMPT_VARIABLES_CHANGE_EVENT, onVarsChange);
      window.removeEventListener('storage', onStorage);
    };
  }, [promptSlug, titleAr]);

  useEffect(() => {
    const store = getBrowserPromptCustomizationStore();
    storeRef.current = store;
    let initialized = false;
    const update = () => {
      const next = store.getSnapshot();
      setSnapshot(next);
      if (next.status === 'loading') return;
      const queued = queuedLocalMutation.current;
      if (queued && next.status === 'available') {
        queuedLocalMutation.current = undefined;
        if (!next.conflicts?.includes(promptSlug) && samePromptCustomization(queued.expectedResult, next.records[promptSlug])) {
          savedEditingBase.current = next.records[promptSlug];
        }
      }
      const key = `${promptSlug}:${sourceRevision}`;
      if (initializedKey.current !== key && !initialized) {
        initializedKey.current = key;
        initialized = true;
        const saved = next.records[promptSlug];
        savedEditingBase.current = saved;
        setDraft(saved?.text ?? body);
        setMode(saved ? 'custom' : 'original');
        setCopyFeedback(null);
      }
    };
    const unsubscribe = store.subscribe(update);
    update();
    store.refresh();
    return () => {
      unsubscribe();
    };
  }, [body, promptSlug, sourceRevision]);

  const copyPrompt = async () => {
    if (!ready || !selectedText.length || activeCopy.current) return;
    const started=copyScopeGuard?.begin();
    if(copyScopeGuard&&!started)return;
    if(typeof started==="number")ownCopyGeneration.current=started;
    activeCopy.current = true;
    setCopyInProgress(true);
    setCopyFeedback(null);
    setMessage('');
    const isCurrent = () => mountedRevision.current === copyRevision;
    try {
      if (!navigator.clipboard?.writeText) {
        if (!tryLegacyClipboardCopy(selectedText)) throw new Error('Clipboard API unavailable');
      } else {
        try {
          await navigator.clipboard.writeText(selectedText);
        } catch {
          if (!isCurrent()) return;
          if (!tryLegacyClipboardCopy(selectedText)) throw new Error('Clipboard write failed');
        }
      }
      if (!isCurrent()) return;
      setCopyFeedback({
        revision: copyRevision,
        outcome: 'success',
        notice: mode === 'variables'
          ? 'تم نسخ البرومبت المخصص لمشروعك بنجاح.'
          : 'تم نسخ النص الكامل للنسخة المحددة.',
      });
    } catch {
      if (!isCurrent()) return;
      setCopyFeedback({
        revision: copyRevision,
        outcome: 'error',
        notice: 'تعذر النسخ من هذا المتصفح. النص الكامل ظاهر؛ حدده وانسخه يدويًا.',
      });
    } finally {
      activeCopy.current = false;
      copyScopeGuard?.end();
      if (mountedRevision.current) setCopyInProgress(false);
    }
  };

  const downloadEditedText = () => {
    if (!ready || mode === 'original' || !selectedText.trim()) return;
    let url: string | undefined;
    try {
      url = URL.createObjectURL(new Blob([selectedText], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = privateFilename;
      document.body.append(link);
      try {
        link.click();
        setMessage('');
      } finally {
        link.remove();
      }
    } catch {
      setMessage('تعذّر بدء التنزيل. النص لسه ظاهر؛ انسخه إذا بدك تحتفظ فيه.');
    } finally {
      if (url) {
        const downloadUrl = url;
        window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 3000);
      }
    }
  };

  function applyVariableRead(next: ReturnType<ReturnType<typeof getBrowserPromptVariablesStore>['getEffectiveVariables']>) {
    setVariableReadStatus(next.readStatus);
    setVariableValues(previous => {
      // A failed read cannot prove previous values disappeared. Retain the
      // displayed values for that scope until a read succeeds; pending edits win.
      const kept = Object.fromEntries(next.schema.variables.flatMap(variable => {
        const status = variable.isGlobal ? next.readStatus.shared : next.readStatus.local;
        return status === 'read-error' && previous[variable.key] !== undefined
          ? [[variable.key, previous[variable.key]]] : [];
      }));
      return { ...next.values, ...kept, ...unsavedVariables.current };
    });
  }

  const variableReadIssues = ([
    ['shared', 'المدخلات المشتركة'],
    ['local', 'مدخلات هذا البرومبت الخاصة'],
  ] as const).filter(([scope]) => variableReadStatus?.[scope] === 'read-error' || variableReadStatus?.[scope] === 'invalid');

  const retryVariableRead = () => {
    const store = varsStoreRef.current;
    if (!store) return;
    const next = store.getEffectiveVariables(promptSlug, titleAr);
    applyVariableRead(next);
    if (Object.values(next.readStatus).some(status => status === 'invalid' || status === 'read-error')) return;
    setMessage('تمت إعادة قراءة المدخلات. التعديلات غير المحفوظة في هذا التبويب بقيت كما هي؛ ما كتبنا شي بالتخزين.');
    const field = next.schema.variables.find(variable => variable.isGlobal === (variableReadIssues[0]?.[0] === 'shared'));
    if (field) document.getElementById(`prompt-var-${promptSlug}-${field.key}`)?.focus();
  };

  const handleVariableChange = (key: string, value: string) => {
    setConfirmVariableReset(false);
    if (!varsStoreRef.current) return;
    const saved = varsStoreRef.current.setVariable(promptSlug, titleAr, key, value);
    if (saved) delete unsavedVariables.current[key];
    else unsavedVariables.current[key] = value;
    setHasUnsavedVariables(Object.keys(unsavedVariables.current).length > 0);
    applyVariableRead(varsStoreRef.current.getEffectiveVariables(promptSlug, titleAr));
    setVariableValues(previous => ({ ...previous, [key]: value }));
    setCopyFeedback(null);
    setMessage('');
  };

  const retryVariableSaves = () => {
    const store = varsStoreRef.current;
    const pending = Object.entries(unsavedVariables.current);
    if (!store || pending.length === 0) return;

    for (const [key, value] of pending) {
      if (store.setVariable(promptSlug, titleAr, key, value)) delete unsavedVariables.current[key];
    }
    const remaining = Object.keys(unsavedVariables.current).length;
    setHasUnsavedVariables(remaining > 0);
    applyVariableRead(store.getEffectiveVariables(promptSlug, titleAr));
    setMessage(remaining ? 'بعض المدخلات لسه مش محفوظة. المعاينة ما تغيّرت.' : 'تم حفظ المدخلات المتبقية في هذا المتصفح.');
    if (remaining === 0) document.getElementById(`prompt-var-${promptSlug}-${pending[0][0]}`)?.focus();
  };

  const closeVariableReset = () => {
    setConfirmVariableReset(false);
    variableResetTrigger.current?.focus();
  };

  const resetVariables = () => {
    if (!confirmVariableReset || !varsStoreRef.current) return;
    closeVariableReset();
    if (!varsStoreRef.current.resetPromptOverrides(promptSlug)) {
      setMessage('تعذّر إعادة ضبط المدخلات المحفوظة. بقي النص الحالي كما هو.');
      return;
    }
    for (const variable of schema.variables) {
      if (!variable.isGlobal) delete unsavedVariables.current[variable.key];
    }
    setHasUnsavedVariables(Object.keys(unsavedVariables.current).length > 0);
    applyVariableRead(varsStoreRef.current.getEffectiveVariables(promptSlug, titleAr));
    setCopyFeedback(null);
    setMessage('رجعت الخانات الخاصة بهذا البرومبت لأمثلة القالب. الحقول المشتركة والتخصيص اليدوي ما تغيّروا.');
  };

  function openManualEditor(focusEditor = false) {
    setConfirmAdopt(null);
    setConfirmTransfer(false);
    setConfirmVariableReset(false);
    focusManualEditorOnOpen.current = focusEditor;
    setMode('custom');
    setCopyFeedback(null);
    setMessage('');
  }

  const transferToManualDraft = () => {
    setConfirmTransfer(false);
    focusManualEditorOnOpen.current = true;
    setDraft(generatedPrompt);
    setMode('custom');
    setCopyFeedback(null);
    setMessage('تم نقل المعاينة إلى المحرّر فقط. النسخة المحفوظة ما بتتغيّر إلا إذا ضغطت «حفظ التخصيص».');
  };

  const closeTransfer = () => {
    setConfirmTransfer(false);
    transferButton.current?.focus();
  };

  const saveCustomization = () => {
    if (!storeRef.current || savedInAnotherTab) return;
    setConfirmReset(false);
    if (!draft.trim()) {
      setMessage('أضف نصًا إلى التخصيص قبل حفظه.');
      return;
    }
    if (snapshot.status === 'available' && customization && !draftChanged) {
      // An unchanged, confirmed record does not adopt the current original's revision.
      // Storage-error states still take the normal retry path.
      setMessage('التخصيص محفوظ من قبل. ما تغيّر النص ولا مرجع الأصل.', customization);
      return;
    }
    const result = storeRef.current.save(promptSlug, draft, sourceRevision, { expected: savedEditingBase.current });
    if (result.conflicts?.includes(promptSlug)) {
      setSnapshot(result);
      setMessage('');
      return;
    }
    if (result.status === 'available') savedEditingBase.current = result.records[promptSlug];
    else queuedLocalMutation.current = { expectedResult: result.records[promptSlug] };
    announcePromptCustomizationChange();
    setSnapshot(result);
    setMessage(
      result.status === 'available'
        ? 'حُفظ هذا التخصيص محليًا في المتصفح على هذا الجهاز.'
        : result.status === 'write-error'
          ? 'التخصيص متاح في هذه الجلسة، لكن تعذر حفظه محليًا.'
          : result.status === 'invalid'
            ? 'بيانات التخصيص المحفوظة غير صالحة؛ تُركت دون تغيير.'
            : 'تعذرت قراءة التخزين المحلي؛ بقي التخصيص في هذه الجلسة فقط.',
      result.status === 'available' ? result.records[promptSlug] : undefined,
    );
  };

  const resumeAfterReview = () => {
    setConfirmAdopt(null);
    const store = storeRef.current;
    if (!store || !savedInAnotherTab || snapshot.status !== 'available') return;
    if (!store.acknowledgeReviewedRecord(promptSlug, customization)) {
      setMessage('ما قدرنا نؤكّد إن النسخة اللي راجعتها لسه هي المحفوظة. راجع الحالة مرة ثانية. مسودتك بقيت زي ما هي.');
      return;
    }
    savedEditingBase.current = customization;
    queuedLocalMutation.current = undefined;
    setSnapshot(store.getSnapshot());
    setConfirmReset(false);
    setMessage('رجع الحفظ متاح. مسودتك كما هي؛ النسخة المحفوظة ما بتتغيّر إلا إذا ضغطت «حفظ التخصيص».');
    manualEditor.current?.focus();
  };

  const closeAdopt = () => {
    setConfirmAdopt(null);
    (adoptTrigger.current ?? manualEditor.current)?.focus();
  };

  const adoptReviewedCustomization = () => {
    const expected = confirmAdopt;
    const store = storeRef.current;
    if (!expected || !store) return;
    // The visible preview can update while this confirmation is open.
    // Re-read and acknowledge precisely the record that was reviewed,
    // without writing or replaying a pending mutation.
    if (!savedInAnotherTab || snapshot.status !== 'available' ||
        !samePromptCustomization(expected, customization) ||
        !store.acknowledgeReviewedRecord(promptSlug, expected)) {
      setSnapshot(store.getSnapshot());
      setConfirmAdopt(null);
      setMessage('ما قدرنا نؤكّد إن النسخة اللي راجعتها لسه هي المحفوظة. راجع الحالة مرة ثانية. مسودتك بقيت زي ما هي.');
      manualEditor.current?.focus();
      return;
    }
    savedEditingBase.current = expected;
    queuedLocalMutation.current = undefined;
    setSnapshot(store.getSnapshot());
    setDraft(expected.text);
    setConfirmAdopt(null);
    setConfirmReset(false);
    setCopyFeedback(null);
    setMessage('تم استخدام النص المحفوظ في المحرّر بدون كتابة جديدة أو تغيير مرجع الأصل المحفوظ.');
    manualEditor.current?.focus();
  };

  const closeReset = () => {
    setConfirmReset(false);
    resetTrigger.current?.focus();
  };

  const resetCustomization = () => {
    if (!storeRef.current || !confirmReset || savedInAnotherTab) return;
    setConfirmReset(false);
    const result = storeRef.current.remove(promptSlug, { expected: savedEditingBase.current });
    if (result.conflicts?.includes(promptSlug)) {
      setSnapshot(result);
      setMessage('');
      return;
    }
    if (result.status === 'available') savedEditingBase.current = undefined;
    else queuedLocalMutation.current = { expectedResult: undefined };
    announcePromptCustomizationChange();
    setSnapshot(result);
    setDraft(body);
    setMode('original');
    originalButton.current?.focus();
    setCopyFeedback(null);
    setMessage(
      result.status === 'available'
        ? 'عادت النسخة المحددة إلى النص الأصلي وحُذف تخصيص هذا البرومبت.'
        : result.status === 'write-error'
          ? 'عادت النسخة إلى الأصل في هذه الجلسة، لكن تعذر حفظ إعادة الضبط.'
          : result.status === 'invalid'
            ? 'تم اختيار النص الأصلي لهذه الجلسة؛ تعذر تغيير بيانات التخزين غير الصالحة.'
            : 'تم اختيار النص الأصلي لهذه الجلسة؛ تعذر قراءة التخزين المحلي.',
    );
  };

  const storageStatusText =
    snapshot.status === 'invalid'
      ? 'بيانات التخصيص المحلية غير صالحة؛ لم تُستبدل.'
      : snapshot.status === 'read-error'
        ? 'تعذرت قراءة التخزين المحلي؛ لا يمكن تأكيد حفظ التخصيصات السابقة.'
        : snapshot.status === 'write-error'
          ? 'هناك تخصيصات في الجلسة لم يتم حفظها على هذا الجهاز.'
          : '';

  return (
    <section id="prompt-text-tools" tabIndex={-1} aria-label="نص البرومبت وأدواته" className="no-print mt-8 scroll-mt-28 overflow-hidden rounded-3xl border border-slate-700 bg-slate-950 text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 px-4 py-3 text-sm text-slate-300">
        <span className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-emerald-400" aria-hidden="true" />
          {mode === 'variables'
            ? 'برومبت مخصص لمشروعك عبر المتغيرات'
            : mode === 'custom'
              ? 'محرر تخصيص يدوي حر'
              : 'النص الأصلي محفوظ كما ورد في المصدر'}
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            ref={originalButton}
            type="button"
            onClick={() => {
              setConfirmReset(false);
              setConfirmTransfer(false);
              setConfirmVariableReset(false);
              setConfirmAdopt(null);
              setMode('original');
              setCopyFeedback(null);
              setMessage('');
            }}
            disabled={!ready}
            aria-pressed={mode === 'original'}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-600 px-3 py-2 text-xs font-bold aria-pressed:border-emerald-400 aria-pressed:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            الأصل
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              setConfirmTransfer(false);
              setConfirmVariableReset(false);
              setConfirmAdopt(null);
              setMode('variables');
              setCopyFeedback(null);
              setMessage('');
            }}
            disabled={!ready}
            aria-pressed={mode === 'variables'}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-600 px-3 py-2 text-xs font-bold aria-pressed:border-emerald-400 aria-pressed:bg-emerald-950/40 aria-pressed:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            تخصيص بالمتغيرات
            {hasDedicated && (
              <span className="mr-1 rounded bg-emerald-500/20 px-1 py-0.2 text-[10px] text-emerald-300">
                مخصص
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => openManualEditor()}
            disabled={!ready}
            aria-pressed={mode === 'custom'}
            aria-describedby={[showOffEditorDraft ? offEditorDraftId : null, showOffEditorConflict ? offEditorConflictId : null].filter(Boolean).join(' ') || undefined}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-600 px-3 py-2 text-xs font-bold aria-pressed:border-emerald-400 aria-pressed:text-emerald-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            تخصيصي
          </button>
          <button
            onClick={copyPrompt} onKeyDown={event=>{if(event.key==='Enter'&&event.repeat)event.preventDefault();}}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 aria-disabled:cursor-wait aria-disabled:opacity-70 disabled:cursor-not-allowed disabled:opacity-60"
            type="button"
            aria-describedby={ready ? [copyScopeId,waitingForOtherCopy?clipboardWaitId:null].filter(Boolean).join(' ') : undefined}
            aria-disabled={copyInProgress || waitingForOtherCopy || undefined}
            disabled={!ready || !selectedText.length}
          >
            {copyStatus === 'success' ? (
              <Check className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Copy className="h-4 w-4" aria-hidden="true" />
            )}
            {copyStatus === 'copying'
              ? 'جارٍ النسخ…'
              : copyStatus === 'success'
                ? 'تم النسخ'
                : 'نسخ النسخة المحددة'}
          </button>
        </div>
      </div>

      {ready && <div className="border-b border-slate-800 px-4 py-2 text-xs leading-6 text-slate-300">
        <p id={copyScopeId}>{copyScope}</p>
        {waitingForOtherCopy&&<p id={clipboardWaitId} role="status" className="mt-1 font-bold">في عملية نسخ أخرى جارية. انتظر انتهاءها ثم اضغط النسخ من جديد.</p>}
        {mode !== 'original' && <p className="mt-1">
          النص ممكن يحتوي تفاصيل مشروعك. للمشاركة بدونها،
          {' '}<a href="#prompt-public-sharing" className="inline-flex min-h-[44px] items-center rounded px-1 font-bold text-emerald-300 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">انتقل لنسخ الرابط العام</a>.
        </p>}
      </div>}

      {showOffEditorConflict && <div className="border-b border-amber-800/70 bg-amber-950/40 px-4 py-2 text-xs leading-6 text-amber-200">
        <p id={offEditorConflictId} role="status">النسخة المحفوظة في «تخصيصي» تغيّرت من تبويب آخر. ارجع للمحرّر لمراجعتها؛ التبديل بين النسخ ما بيستبدل مسودتك أو يحفظها.</p>
        <button type="button" onClick={() => openManualEditor(true)} aria-describedby={offEditorConflictId}
          className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">راجع تعارض التخصيص</button>
      </div>}

      {showOffEditorDraft && <div className="border-b border-amber-800/70 bg-amber-950/40 px-4 py-2 text-xs leading-6 text-amber-200">
        <p id={offEditorDraftId} role="status">في تعديلات غير محفوظة في «تخصيصي». التبديل بين النسخ ما بحفظها. ارجع للمسودة واحفظها إذا بدك تضلّ موجودة بعد مغادرة الصفحة أو تحديثها.</p>
        <button type="button" onClick={() => openManualEditor(true)} aria-describedby={offEditorDraftId}
          className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">ارجع لمسودتي غير المحفوظة</button>
      </div>}

      {ready && mode !== 'original' && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-b border-slate-800 px-4 py-3">
        <button type="button" disabled={!selectedText.trim()} onClick={downloadEditedText}
          aria-describedby="prompt-private-file-version prompt-private-file-scope prompt-private-filename"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-600 px-3 text-xs font-bold focus-visible:ring-2 focus-visible:ring-emerald-300 disabled:opacity-60">
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" /> نزّل النص المعدّل (خاص)
        </button>
        <a download={originalFilename} href={`data:text/plain;charset=utf-8,${encodeURIComponent(body)}`}
          aria-describedby="original-prompt-file-scope"
          className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-600 px-3 text-xs font-bold underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-emerald-300">
          نزّل الأصل بدل النص المعدّل
        </a>
        <p id="prompt-private-file-version" className="basis-full text-xs font-bold leading-6 text-slate-100">{downloadVersionLabel}</p>
        <p id="prompt-private-file-scope" className="text-xs leading-6 text-slate-300">ملف النص المعدّل يتضمن النص الحالي وقد يحتوي تفاصيل مشروعك. راجعه قبل المشاركة. التنزيل ما بيحفظ التخصيص بالمتصفح ولا بيرسله لحدا.</p>
        <ul aria-label="أسماء ملفات التنزيل" className="basis-full min-w-0 text-xs leading-6 text-slate-300">
          <li id="prompt-private-filename">النص المعدّل: <bdi dir="ltr" className="font-mono [overflow-wrap:anywhere]">{privateFilename}</bdi></li>
          <li>النص الأصلي: <bdi dir="ltr" className="font-mono [overflow-wrap:anywhere]">{originalFilename}</bdi></li>
        </ul>
      </div>}

      {!ready && <p className="border-b border-slate-800 px-4 py-3 text-sm leading-7 text-slate-300">
        النص الأصلي متاح للقراءة والتحديد. أزرار التخصيص والنسخ تحتاج تحميل JavaScript.
      </p>}

      {mode === 'variables' ? (
        <div className="p-4 sm:p-6">
          <div className="mb-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-100">
                <Sparkles className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                تخصيص البرومبت لمشروعك بالمتغيرات
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <span className="flex items-center gap-1 text-emerald-300">
                  <Globe className="h-3 w-3" aria-hidden="true" />
                  {variableReadIssues.length || hasUnsavedVariables ? 'حالة التخزين غير مؤكّدة' : 'تُحفظ المدخلات في هذا المتصفح'}
                </span>
              </div>
            </div>
            <p className="mt-1 text-xs leading-6 text-slate-300">
              المعاينة بتتحدّث مع كل تعديل. القيم الجاهزة أمثلة من القالب، مش معلومات عن مشروعك. راجع النص قبل النسخ: الخانة الفارغة بتستخدم مثال القالب بدل ما تحذف السطر. لو بدك تشيل السطر، انقل النص للتخصيص الحر.
            </p>
            <p className="mt-1 text-xs leading-6 text-slate-300">المدخلات المحفوظة بتتحدّث كمان في تبويبات هذا الموقع بنفس المتصفح؛ الحقول الخاصة بتضل لنفس البرومبت. ما في مزامنة بين الأجهزة.</p>
            <p className="mt-1 text-xs leading-6 text-slate-300">قيم هذه الحقول مش ضمن حزم ZIP. للاحتفاظ بالمعاينة نفسها، استخدم «نزّل النص المعدّل (خاص)»، أو انقلها للتخصيص الحر واحفظه صراحةً حتى يدخل النص المحفوظ في حزمة سجلاتك.</p>
            {variableReadIssues.length > 0 && <section aria-labelledby="prompt-variable-read-title" className="mt-2 rounded-lg border border-amber-500/50 p-3 text-xs leading-6 text-amber-200">
              <h3 id="prompt-variable-read-title" className="font-bold">ما قدرنا نؤكّد قراءة كل المدخلات المحفوظة</h3>
              <ul role="status" aria-atomic="true" className="mt-1 space-y-1">
                {variableReadIssues.map(([scope, label]) => <li key={scope}>{label}: {variableReadStatus?.[scope] === 'invalid' ? 'بعض بيانات التخزين غير صالحة.' : 'تعذّرت القراءة من التخزين.'}</li>)}
              </ul>
              <p id="prompt-variable-read-scope" className="mt-1">القيم الظاهرة قد تكون أمثلة القالب أو آخر قيم قرأناها في الجلسة، مش تأكيدًا للمحفوظات الحالية. راجعها قبل النسخ. إعادة القراءة ما بتكتب شي بالتخزين وبتحافظ على تعديلاتك غير المحفوظة.</p>
              <button type="button" onClick={retryVariableRead} aria-describedby="prompt-variable-read-scope" className="mt-2 min-h-[44px] rounded-md border border-current px-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">أعد قراءة المدخلات</button>
            </section>}
            {hasUnsavedVariables && <div className="mt-2 rounded-lg border border-amber-500/50 p-2 text-xs leading-6 text-amber-200">
              <p role="alert">تعذّر حفظ بعض المدخلات. تعديلاتك ظاهرة في المعاينة، لكن ممكن تختفي بعد إعادة التحميل. انسخ النص إذا بدك تحتفظ فيه.</p>
              <p id="prompt-variable-retry-scope" className="mt-1">إعادة المحاولة تحفظ قيمك غير المحفوظة في هذا التبويب، وقد تستبدل قيمة حُفظت في تبويب آخر لنفس الخانة.</p>
              <button type="button" onClick={retryVariableSaves} aria-describedby="prompt-variable-retry-scope" className="mt-2 min-h-[44px] rounded-md border border-current px-3 font-bold focus-visible:outline-2 focus-visible:outline-offset-2">
                أعد محاولة حفظ المدخلات
              </button>
            </div>}

            <div className="mt-5 space-y-4">
              {schema.variables.map((variable) => {
                const inputId = `prompt-var-${promptSlug}-${variable.key}`;
                const currentValue = variableValues[variable.key] ?? variable.defaultValue;
                const usesExample = !currentValue.trim();
                const fieldHelp = inputId + '-help';
                const emptyHelp = inputId + '-empty';
                return (
                  <div
                    key={variable.key}
                    className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5 transition-colors focus-within:border-emerald-500/50"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor={inputId} className="text-xs font-bold text-slate-200">
                        {variable.label}
                      </label>
                      <span id={inputId + '-scope'} className={variable.isGlobal
                        ? 'inline-flex items-center gap-1 rounded-full border border-emerald-600/40 bg-emerald-950/50 px-2 py-0.5 text-[10px] font-bold text-emerald-300'
                        : 'text-[11px] font-semibold text-slate-300'}>
                        {variable.isGlobal ? <><Globe className="h-2.5 w-2.5" aria-hidden="true" />مشترك بين برومبتات هذا المتصفح</> : 'خاص بهذا البرومبت'}
                      </span>
                    </div>
                    <p id={fieldHelp} className="mt-1 text-[11px] leading-5 text-slate-400">{variable.question}</p>
                    {variable.multiline ? (
                      <textarea
                        id={inputId}
                        aria-describedby={[fieldHelp, inputId + '-scope', usesExample ? emptyHelp : null].filter(Boolean).join(' ')}
                        value={currentValue}
                        onChange={(e) => handleVariableChange(variable.key, e.target.value)}
                        placeholder={variable.placeholder}
                        rows={2}
                        dir="auto"
                        className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs leading-6 text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      />
                    ) : (
                      <input
                        id={inputId}
                        aria-describedby={[fieldHelp, inputId + '-scope', usesExample ? emptyHelp : null].filter(Boolean).join(' ')}
                        type="text"
                        value={currentValue}
                        onChange={(e) => handleVariableChange(variable.key, e.target.value)}
                        placeholder={variable.placeholder}
                        dir="auto"
                        className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs leading-6 text-slate-100 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                      />
                    )}
                    {usesExample && <p id={emptyHelp} className="mt-1 text-xs leading-5 text-amber-200">هذه الخانة فارغة؛ المعاينة تستخدم مثال القالب لهذا السطر: <bdi dir="auto" className="mt-1 block [overflow-wrap:anywhere] font-semibold">{variable.defaultValue}</bdi></p>}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-4">
              {hasLocalVariables && <div className="min-w-0 basis-full">
                <button type="button" ref={variableResetTrigger} onClick={() => {
                  setConfirmTransfer(false);
                  setConfirmVariableReset(true);
                }} aria-describedby={resetScopeId} aria-expanded={confirmVariableReset}
                  aria-controls={confirmVariableReset ? `prompt-variable-reset-${promptSlug}` : undefined}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-300 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300">
                  <RotateCcw className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  إعادة ضبط مدخلات هذا البرومبت
                </button>
                <p id={resetScopeId} className="mt-1 text-xs leading-6 text-slate-300">بيرجّع الخانات المعلّمة «خاص بهذا البرومبت» لأمثلة القالب. الحقول المشتركة ونص «تخصيصي» ما بيتغيّروا.</p>
                {confirmVariableReset && <section id={`prompt-variable-reset-${promptSlug}`} aria-labelledby={`prompt-variable-reset-title-${promptSlug}`}
                  className="mt-2 rounded-xl border border-amber-500/70 bg-amber-950/20 p-3 text-sm"
                  onKeyDown={event => {
                    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;
                    event.preventDefault();
                    event.stopPropagation();
                    closeVariableReset();
                  }}>
                  <h3 id={`prompt-variable-reset-title-${promptSlug}`} className="font-bold text-amber-200">ترجّع الخانات الخاصة لأمثلة القالب؟</h3>
                  <p className="mt-1 text-xs leading-6">القيم الحالية للخانات الخاصة بهذا البرومبت رح تنمسح من المعاينة ومن حفظها المحلي، إذا كانت محفوظة. القيم المشتركة ونص التخصيص اليدوي رح يضلّوا.</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <button ref={cancelVariableResetButton} type="button" onClick={closeVariableReset}
                      className="min-h-[44px] rounded-lg border border-slate-500 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">خلّي الخانات زي ما هي</button>
                    <button type="button" onClick={resetVariables}
                      className="min-h-[44px] rounded-lg border border-amber-500 px-3 text-sm font-bold text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">رجّع الخانات الخاصة</button>
                  </div>
                </section>}
              </div>}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  ref={transferButton}
                  onClick={() => {
                    setConfirmVariableReset(false);
                    if (draftChanged && draft !== generatedPrompt) setConfirmTransfer(true);
                    else transferToManualDraft();
                  }}
                  aria-expanded={confirmTransfer}
                  aria-controls={confirmTransfer ? `prompt-transfer-${promptSlug}` : undefined}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 hover:border-slate-500 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                >
                  نقل إلى التخصيص الحر للتعديل اليدوي
                </button>
                <button
                  type="button"
                  onClick={copyPrompt} onKeyDown={event=>{if(event.key==='Enter'&&event.repeat)event.preventDefault();}}
                  aria-describedby={[copyScopeId,waitingForOtherCopy?clipboardWaitId:null].filter(Boolean).join(' ')}
                  aria-disabled={copyInProgress || waitingForOtherCopy || undefined}
                  disabled={!selectedText.length}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 aria-disabled:cursor-wait aria-disabled:opacity-70 disabled:opacity-60"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  نسخ البرومبت المخصص
                </button>
              </div>
            </div>
            {confirmTransfer && <section id={`prompt-transfer-${promptSlug}`} aria-labelledby={`prompt-transfer-title-${promptSlug}`}
              onKeyDown={event => { if (event.key === 'Escape') { event.preventDefault(); closeTransfer(); } }}
              className="mt-3 rounded-xl border border-amber-600/60 bg-amber-950/50 p-3">
              <h3 id={`prompt-transfer-title-${promptSlug}`} className="text-sm font-bold text-amber-200">استبدال المسودة غير المحفوظة؟</h3>
              <p id={`prompt-transfer-note-${promptSlug}`} className="mt-1 text-sm leading-7 text-slate-200">نقل المعاينة بيستبدل نص المحرّر غير المحفوظ. النسخة المحفوظة، إن وُجدت، ما بتتغيّر قبل ما تضغط «حفظ التخصيص».</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button ref={cancelTransferButton} type="button" onClick={closeTransfer} aria-describedby={`prompt-transfer-note-${promptSlug}`}
                  className="min-h-[44px] rounded-lg border border-slate-500 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">إلغاء النقل</button>
                <button type="button" onClick={transferToManualDraft} aria-describedby={`prompt-transfer-note-${promptSlug}`}
                  className="min-h-[44px] rounded-lg border border-amber-500 px-3 text-sm font-bold text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">استبدل المسودة بالمعاينة</button>
              </div>
            </section>}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-slate-300">
              <span className="font-bold">المعاينة الفورية للنص المولد (جاهز للنسخ):</span>
              <span className="text-slate-400">تحديث تلقائي مع كل حرف</span>
            </div>
            <pre
              dir="auto"
              role="region"
              aria-label="معاينة النص المولّد بالمتغيرات"
              tabIndex={0}
              className="max-h-[50vh] overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-2xl border border-slate-800 bg-slate-900 p-5 font-mono text-sm leading-7 text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300 sm:p-6"
            >
              {generatedPrompt}
            </pre>
          </div>
        </div>
      ) : mode === 'custom' ? (
        <div className="p-4 sm:p-6">
          <label
            htmlFor={`prompt-customization-${promptSlug}`}
            className="mb-2 block text-sm font-bold text-slate-200"
          >
            تخصيص منفصل؛ يمكنك الرجوع إلى النص الأصلي في أي وقت
          </label>
          <textarea
            id={`prompt-customization-${promptSlug}`}
            ref={manualEditor}
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setConfirmAdopt(null);
              setConfirmReset(false);
              setCopyFeedback(null);
              setMessage('');
            }}
            dir="auto"
            spellCheck={false}
            className="min-h-72 w-full rounded-xl border border-slate-700 bg-slate-900 p-4 font-mono text-sm leading-7 text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            aria-describedby={`prompt-customization-help-${promptSlug} prompt-customization-state-${promptSlug}`}
          />
          <p
            id={`prompt-customization-help-${promptSlug}`}
            className="mt-2 text-xs leading-6 text-slate-400"
          >
            يُحفظ هذا النص لهذا البرومبت فقط في المتصفح على هذا الجهاز عند الضغط على حفظ.
          </p>
          <p id={`prompt-customization-state-${promptSlug}`} aria-live="polite" className="mt-1 text-xs font-semibold leading-6 text-slate-200">
            {draftSaveNote}
          </p>
          {savedInAnotherTab && <div className="mt-2 rounded-lg border border-amber-600/60 bg-amber-950/50 p-2 text-sm leading-7 text-amber-200">
            <p id={conflictId} role="status">
              النسخة المحفوظة تغيّرت من تبويب آخر. وقفنا الحفظ والحذف هون حتى ما تستبدلها. قبل تحديث الصفحة، انسخ مسودتك أو نزّلها إذا بدك تحتفظ فيها.
            </p>
            {snapshot.status !== 'available' ? <p className="mt-2 text-slate-200">ما قدرنا نتحقّق من النص المحفوظ حاليًا، عشان هيك ما عرضنا نسخة للمقارنة.</p>
              : customization ? <details className="mt-2 rounded-lg border border-amber-500/60 px-2">
                <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">راجع النص المحفوظ من التبويب الثاني</summary>
                <p id={conflictId + '-preview-note'} className="text-xs leading-6 text-slate-200">للقراءة فقط. فتح المعاينة ما بيغيّر مسودتك، وزر النسخ الرئيسي لسه بينسخ نص المحرّر.</p>
                <textarea aria-label="النص المحفوظ الآن (للقراءة فقط)" aria-describedby={conflictId + '-preview-note'}
                  readOnly value={customization.text} dir="auto" rows={5}
                  className="my-2 block w-full min-w-0 rounded-md border border-slate-600 bg-slate-900 p-2 font-mono text-xs leading-6 text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300" />
                <button type="button" onClick={resumeAfterReview} aria-describedby={conflictId + '-resume-note'}
                    className="mt-1 min-h-[44px] rounded-lg border border-amber-500 px-2 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">كمّل بمسودتي بعد المراجعة</button>
                  <p id={conflictId + '-resume-note'} className="pb-2 text-xs leading-6 text-slate-200">بيرجّع إمكانية الحفظ؛ ما بيدمج النصين ولا بيكتب شي بالمحفوظات. راجع مسودتك قبل ما تحفظها بدل النسخة الموجودة.</p>
                <button ref={adoptTrigger} type="button" onClick={() => setConfirmAdopt(customization)}
                    aria-expanded={Boolean(confirmAdopt)} aria-controls={confirmAdopt ? conflictId+'-adopt' : undefined}
                    aria-describedby={conflictId + '-adopt-note'}
                    className="min-h-[44px] rounded-lg border border-amber-500 px-2 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">استخدم النص المحفوظ في المحرّر</button>
                <p id={conflictId+'-adopt-note'} className="pb-2 text-xs leading-6 text-slate-200">هذا خيار بديل عن مسودتك الحالية، ويتطلب تأكيدًا. ما بيغيّر النسخة المحفوظة نفسها.</p>
              </details> : <div>
                <p className="mt-2 text-slate-200">ما في تخصيص محفوظ حاليًا لهذا البرومبت. النص اللي بالمحرّر ما انحذف.</p>
                <button type="button" onClick={resumeAfterReview} aria-describedby={conflictId + '-resume-note'}
                    className="mt-1 min-h-[44px] rounded-lg border border-amber-500 px-2 text-xs font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">كمّل بمسودتي رغم حذف النسخة السابقة</button>
                  <p id={conflictId + '-resume-note'} className="pb-2 text-xs leading-6 text-slate-200">بيرجّع إمكانية الحفظ؛ ما بيدمج النصين ولا بيكتب شي بالمحفوظات. راجع مسودتك قبل ما تحفظها كتخصيص جديد.</p>
              </div>}
          </div>}
          {confirmAdopt && <section id={conflictId+'-adopt'} aria-labelledby={conflictId+'-adopt-title'} className="mt-3 rounded-xl border border-amber-600/60 bg-amber-950/50 p-3"
            onKeyDown={event => {
              if (event.key === 'Escape') { event.preventDefault(); if(!event.repeat)closeAdopt(); }
              if (event.key === 'Enter' && event.repeat) event.preventDefault();
            }}>
            <h3 id={conflictId+'-adopt-title'} className="text-sm font-bold text-amber-200">تأكيد استبدال المسودة</h3>
            <p id={conflictId+'-adopt-description'} className="mt-1 text-sm leading-7 text-slate-200">ستفقد نص المسودة الحالية في هذا المحرّر. إذا بقيت النسخة اللي راجعتها هي المحفوظة، يرجع نصّها إلى المحرّر بدون تعديل النسخة المحفوظة أو حفظ جديد.</p>
            {!samePromptCustomization(confirmAdopt,customization) && <p role="status" className="mt-1 text-sm font-bold text-amber-200">النص المحفوظ تغيّر مرة ثانية. التأكيد لن يستبدل مسودتك قبل مراجعة النسخة الأحدث.</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              <button ref={cancelAdoptButton} type="button" onClick={closeAdopt} aria-describedby={conflictId+'-adopt-description'}
                className="min-h-[44px] rounded-lg border border-slate-500 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">احتفظ بمسودتي</button>
              <button type="button" onClick={adoptReviewedCustomization} aria-describedby={conflictId+'-adopt-description'}
                className="min-h-[44px] rounded-lg border border-amber-500 px-3 text-sm font-bold text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">استبدل المسودة فقط</button>
            </div>
          </section>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={savedInAnotherTab}
              aria-describedby={`prompt-customization-help-${promptSlug}${savedInAnotherTab ? ` ${conflictId}` : ''}`}
              onClick={saveCustomization}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-sm font-bold text-white hover:bg-emerald-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              <Save className="h-4 w-4" aria-hidden="true" />
              حفظ التخصيص
            </button>
            {customization && (
              <button
                ref={resetTrigger}
                type="button"
                aria-expanded={confirmReset && !savedInAnotherTab}
                disabled={savedInAnotherTab}
                aria-controls={confirmReset ? `prompt-reset-${promptSlug}` : undefined}
                onClick={() => setConfirmReset(true)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-600 px-3 py-2 text-sm font-bold text-slate-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                إعادة إلى الأصل وحذف التخصيص
              </button>
            )}
          </div>
          {confirmReset && customization && !savedInAnotherTab && (
            <section id={`prompt-reset-${promptSlug}`} aria-labelledby={`prompt-reset-heading-${promptSlug}`}
              onKeyDown={event => {
                if (event.key === 'Escape') {
                  event.preventDefault();
                  closeReset();
                }
              }}
              className="mt-3 rounded-xl border border-amber-600/60 bg-amber-950/50 p-3">
              <h3 id={`prompt-reset-heading-${promptSlug}`} className="text-sm font-bold text-amber-200">تأكيد حذف التخصيص</h3>
              <p id={`prompt-reset-description-${promptSlug}`} className="mt-1 text-sm leading-7 text-slate-200">
                هذا بيحذف تخصيص هذا البرومبت فقط من المتصفح. كمان بتفقد أي تعديل غير محفوظ في هالمحرّر. النص الأصلي ما بيتغيّر.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button ref={cancelResetButton} type="button" onClick={closeReset} aria-describedby={`prompt-reset-description-${promptSlug}`}
                  className="min-h-[44px] rounded-lg border border-slate-500 px-3 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">إلغاء الحذف</button>
                <button type="button" onClick={resetCustomization}
                  className="min-h-[44px] rounded-lg border border-amber-500 px-3 text-sm font-bold text-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300">احذف التخصيص الآن</button>
              </div>
            </section>
          )}
          {staleCustomization && (
            <div className="mt-3 rounded-lg border border-amber-600/60 bg-amber-950/50 p-3 text-sm leading-6 text-amber-200">
              <p role="status">تغير النص الأصلي منذ حفظ هذا التخصيص. بقي نصك محفوظًا كما هو؛ راجع النسخة الأصلية الحالية ثم عدّل تخصيصك أو أعد ضبطه يدويًا.</p>
            </div>
          )}
          {(customization || draft !== body) && (
            <details className="mt-3 rounded-lg border border-slate-600 px-3">
              <summary className="min-h-[44px] cursor-pointer rounded-md py-2 font-bold text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">اعرض الأصل الحالي بجانب تخصيصك</summary>
              <p className="text-xs leading-6 text-slate-200">زر «نسخ الأصل» هون بينسخ المعاينة بدون تعديل أو حفظ مسودتك. زر «نسخ النسخة المحددة» فوق بيظل ينسخ من المحرّر.</p>
              <pre dir="auto" tabIndex={0} aria-label="معاينة الأصل الحالي للمقارنة" className="my-2 max-h-64 overflow-auto whitespace-pre-wrap [overflow-wrap:anywhere] rounded-lg bg-slate-900 p-3 font-mono text-sm text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300">{body}</pre>
              <div className="flex min-w-0 flex-wrap items-start gap-2 pb-3 [&>p]:text-slate-200">
                <CopyTextWithFallback text={body} copyOriginalPrompt contextLabel="معاينة المقارنة" />
              </div>
            </details>
          )}
        </div>
      ) : (
        <pre
          dir="auto"
          tabIndex={0}
          aria-label="نص البرومبت الأصلي"
          className="max-h-[65vh] overflow-auto whitespace-pre-wrap p-5 font-mono text-sm leading-7 text-slate-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald-400 sm:p-8"
        >
          {body}
        </pre>
      )}

      <p
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`min-h-7 px-4 pb-3 text-xs leading-6 ${
          copyStatus === 'error' ||
          snapshot.status === 'write-error' ||
          snapshot.status === 'invalid'
            ? 'text-amber-300'
            : 'text-emerald-300'
        }`}
      >
        {message || feedback?.notice || ''}
      </p>
      {storageStatusText && (
        <p
          role="status"
          className="border-t border-slate-800 px-4 py-3 text-xs leading-6 text-amber-300"
        >
          {storageStatusText}
        </p>
      )}
      <div className="border-t border-slate-800 px-4 py-2">
        <a href="#prompt-use-details" className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-sm font-bold text-emerald-300 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400">راجع المدخلات والمخرجات</a>
      </div>
    </section>
  );
}
