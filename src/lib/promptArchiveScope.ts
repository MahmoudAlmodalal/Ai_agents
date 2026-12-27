// These are intentional export boundaries, not measurements of storage
// availability. Neither ZIP reads raw project-variable stores or unsubmitted editor drafts.
export const PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS =
  'الحزمتان لا تضمّان قيم حقول المتغيرات المشتركة أو الخاصة بالبرومبت، ولا حقول مولّد الباك إند، ولا المسودات غير المحفوظة التي لم تطلب حفظها.';

export const PROMPT_ARCHIVE_KEEP_TEXT =
  'إذا بدك تحتفظ بالنص المولّد، نزّله من صفحة البرومبت عبر «نزّل النص المعدّل (خاص)»، أو انقله للتخصيص الحر واحفظه يدويًا وتأكد من نجاح الحفظ قبل تنزيل حزمة سجلاتك. ومن مولّد الباك إند افتح معاينة البرومبت واضغط «نزّل كملف خاص».';

export const PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS =
  'إذا ضغطت «حفظ التخصيص» وفشل الحفظ، قد يُرفق النص الباقي في الجلسة مع وسم غير مؤكد. التصدير لا يعيد حفظه أو يستبدل نصًا محفوظًا أحدث منه.';

export const PROMPT_ARCHIVE_RECORD_EVIDENCE =
  'في prompts/customizations.json، حقل storageEvidence يميّز النص المقروء من التخزين (durable-read)، عن طلب حفظ معلّق (pending-save-unconfirmed)، أو نص بقي في الجلسة دون قراءة مؤكدة (retained-unconfirmed). not-recorded يعني أن الدليل غير مسجّل. قائمة pendingRemovalSlugs تشير إلى طلب إزالة لم يتأكد حفظه، وconflictSlugs لتعارض يحتاج مراجعة؛ لا يعني أي منهما أن التخزين تغيّر.';

export const WORKSHOP_ARCHIVE_GUIDE_PATH = '/learn/production/start#workshop-export-guide';
export const WORKSHOP_ARCHIVE_EXCLUSION =
  'الحزمتان لا تضمّان فكرة ورشة البداية أو تقنياتها أو آخر خطوة أو اختيارات التحقق الذاتي فيها، حتى لو طلبت حفظها في المتصفح. للاحتفاظ بالنص واختيارات التحقق الظاهرة، نزّل ملخّص الورشة النصي من تبويب الورشة نفسه قبل إغلاقه؛ فتح الورشة من جديد لا يسترجع مسودة غير محفوظة.';

export function promptArchiveScope(mode: 'materials' | 'personal') {
  return {
    originalPrompts: 'included-as-listed',
    savedManualCustomizations: mode === 'personal' ? 'included-if-readable' : 'not-exported',
    pendingManualCustomizationSaveRequests: mode === 'personal' ? 'included-if-retained-and-compatible-unconfirmed' : 'not-exported',
    sharedProjectVariableValues: 'not-exported',
    promptSpecificVariableValues: 'not-exported',
    backendGeneratorFieldValues: 'not-exported',
    workshopDraftAndSelfChecks: 'not-exported',
    unsavedPromptDrafts: 'not-exported',
    generatedPromptText: mode === 'personal' ? 'included-only-after-explicit-manual-customization-save-request' : 'not-exported',
  } as const;
}
