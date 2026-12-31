// Keep the alternative a real link. A delayed client transition might still
// finish; opening this link is a separate, explicit browser action.
export function PendingReaderAlternative({href, directory, actionClassName}:{
  href: string;
  directory: 'example' | 'example-static' | 'training-code';
  actionClassName: string;
}){
  return <div
    data-example-pending={directory==='example'?'':undefined}
    data-example-static-pending={directory==='example-static'?'':undefined}
    data-training-code-pending={directory==='training-code'?'':undefined}
    className="mx-2 my-1 min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2">
    <p role="status" className="text-xs leading-6 text-[var(--text-muted)]">طلب فتح المثال بدأ. إذا ما فتح بعد، تقدر تفتح الدرس من رابط مباشر في تبويب جديد؛ الانتقال الأول ممكن يكتمل لاحقًا.</p>
    <a href={href} target="_blank" rel="noopener noreferrer" className={actionClassName+' max-w-full [overflow-wrap:anywhere]'}>افتح الدرس مباشرةً في تبويب جديد</a>
  </div>;
}
