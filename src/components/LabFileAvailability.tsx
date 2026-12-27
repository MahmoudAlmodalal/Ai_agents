export function LabFileAvailability({ filename, packName }: { filename?: string; packName?: string }) {
  if (packName) return <p data-lab-file-kind="pack" className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-1 py-1 sm:px-2"><strong className="text-[var(--text-main)]">حزمة مصادر داخل الدرس:</strong>{' '}<bdi dir="ltr" className="block font-mono text-left text-sm leading-6 [overflow-wrap:anywhere]">{packName}</bdi><span className="block">ملفات تحتاج مشروع تدريب مهيأ، وليست ملفًا مستقلًا يعمل وحده.</span></p>;
  if (!filename) return <p data-lab-file-kind="copy"><strong className="text-[var(--text-main)]">الكود:</strong> انسخه من الشرح واتبع خطوات التجهيز؛ لا يوجد ملف مستقل للتنزيل لهذا المختبر.</p>;
  return <p data-lab-file-kind="download" className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-1 py-1 sm:px-2 text-[var(--text-main)]">
    <strong>ملف مستقل قابل للتنزيل داخل الدرس:</strong>{' '}
    <bdi dir="ltr" className="block font-mono text-left text-sm leading-6 [overflow-wrap:anywhere]">{filename}</bdi>
    <span className="block text-[var(--text-muted)]">اقرأ متطلبات التشغيل قبل تنزيله؛ التشغيل يدوي.</span>
  </p>;
}
