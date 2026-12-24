export function LabFileAvailability({ filename }: { filename?: string }) {
  if (!filename) return <p data-lab-file-kind="copy"><strong className="text-[var(--text-main)]">الكود:</strong> انسخه من الشرح واتبع خطوات التجهيز؛ لا يوجد ملف مستقل للتنزيل لهذا المختبر.</p>;
  return <p data-lab-file-kind="download" className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2 py-1 text-[var(--text-main)]">
    <strong>ملف مستقل قابل للتنزيل داخل الدرس:</strong>{' '}
    <bdi dir="ltr" className="font-mono [overflow-wrap:anywhere]">{filename}</bdi>
    <span className="block text-[var(--text-muted)]">اقرأ متطلبات التشغيل قبل تنزيله؛ التشغيل يدوي.</span>
  </p>;
}
