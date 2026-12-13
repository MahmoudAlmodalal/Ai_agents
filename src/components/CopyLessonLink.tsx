import { CopyPageLink } from '@/src/components/CopyPageLink';

export function CopyLessonLink({ slug, buttonClass }: { slug: string; buttonClass: string }) {
  return <CopyPageLink path={`/learn/${encodeURIComponent(slug)}`} label="رابط الدرس" buttonClass={buttonClass} />;
}
