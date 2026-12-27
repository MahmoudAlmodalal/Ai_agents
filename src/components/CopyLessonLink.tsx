import { CopyPageLink } from '@/src/components/CopyPageLink';

export function CopyLessonLink({ slug, buttonClass }: { slug: string; buttonClass: string }) {
  const helpId = 'reader-copy-lesson-help';
  return <>
    <p id={helpId} className="basis-full text-xs leading-6 text-[var(--text-muted)]">رابط الدرس بيفتح من بداية الصفحة، حتى لو أنت فاتح قسم معيّن.</p>
    <CopyPageLink path={`/learn/${encodeURIComponent(slug)}`} label="رابط الدرس" buttonClass={buttonClass} describedBy={helpId} />
  </>;
}
