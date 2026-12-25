// These are intentional export boundaries, not measurements of storage
// availability. Neither ZIP reads raw project-variable stores or unsaved edits.
export const PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS =
  'الحزمتان لا تضمّان قيم حقول المتغيرات المشتركة أو الخاصة بالبرومبت، ولا حقول مولّد الباك إند، ولا المسودات غير المحفوظة.';

export const PROMPT_ARCHIVE_KEEP_TEXT =
  'إذا بدك تحتفظ بالنص المولّد، نزّله من صفحة البرومبت عبر «نزّل النص المعدّل (خاص)»، أو انقله للتخصيص الحر واحفظه يدويًا قبل تنزيل حزمة سجلاتك. ومن مولّد الباك إند افتح معاينة البرومبت واضغط «نزّل كملف خاص».';

export function promptArchiveScope(mode: 'materials' | 'personal') {
  return {
    originalPrompts: 'included-as-listed',
    savedManualCustomizations: mode === 'personal' ? 'included-if-readable' : 'not-exported',
    sharedProjectVariableValues: 'not-exported',
    promptSpecificVariableValues: 'not-exported',
    backendGeneratorFieldValues: 'not-exported',
    unsavedPromptDrafts: 'not-exported',
    generatedPromptText: mode === 'personal' ? 'included-only-if-previously-saved-as-manual-customization' : 'not-exported',
  } as const;
}
