export type OfflineSaveRecovery = 'reload' | 'storage' | 'retry';

export function offlineSaveFailure(error: unknown): { error: string; recovery: OfflineSaveRecovery } {
  if (error instanceof Error && error.name === 'QuotaExceededError') {
    return {
      recovery: 'storage',
      error: 'مساحة التخزين المتاحة ما كفت لحفظ الدرس. افتح المحفوظات لإزالة نسخ ما عاد تحتاجها، ثم جرّب مرة ثانية.',
    };
  }
  if (error instanceof Error && [
    'The app was updated after this lesson was opened.',
    'The loaded lesson and fetched page use different content versions.',
    'تغير إصدار الدرس بعد فتحه.',
  ].some((prefix) => error.message.startsWith(prefix))) {
    return {
      recovery: 'reload',
      error: 'نسخة الدرس المفتوحة تختلف عن النسخة المتاحة للحفظ. أعد تحميل الصفحة وأنت متصل، ثم جرّب مرة ثانية.',
    };
  }
  return {
    recovery: 'retry',
    error: 'تعذّر إكمال الحفظ بدون إنترنت. تحقّق من الاتصال، ثم جرّب مرة ثانية.',
  };
}
