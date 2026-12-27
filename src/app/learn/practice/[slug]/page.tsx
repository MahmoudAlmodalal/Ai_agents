import Link from 'next/link';
import { notFound } from 'next/navigation';
import { coursePageMetadata } from '@/src/app/metadata';
import { LessonText } from '@/src/components/LessonText';
import { CopyTextDirectoryScope, CopyTextWithFallback } from '@/src/components/CopyTextWithFallback';
import { PRACTICE_INDEX } from '@/src/data/sessions/practiceIndex';
import { PRACTICE_LESSONS } from '@/src/data/sessions/practiceLessons';
import { getPracticeSession } from '@/src/lib/learningSessions';
import { getAllTopics } from '@/src/lib/topicRegistry';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return PRACTICE_INDEX.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = PRACTICE_INDEX.find(entry => entry.slug === slug);
  return item ? coursePageMetadata(item.title, PRACTICE_LESSONS[item.slug].goal) : {};
}

const jumps = [
  ['idea', 'الفكرة'], ['try', 'خطوة بخطوة'], ['example', 'المثال المحلول'],
  ['exercise', 'جرّب بنفسك'], ['project', 'طبّق على مشروعك'],
] as const;
const link = 'inline-flex min-h-11 items-center rounded-lg px-2 py-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';
const card = 'space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-7';
const heading = 'scroll-mt-28 text-xl font-black text-[var(--text-main)]';
const summary = 'min-h-11 cursor-pointer py-2 font-bold text-[var(--primary)]';

export default async function PracticePage({ params }: Props) {
  const session = getPracticeSession((await params).slug, getAllTopics());
  if (!session) notFound();
  const { previous, next, slug } = session;
  const lesson = PRACTICE_LESSONS[slug];
  return (
    <article dir="rtl" className="mx-auto w-full min-w-0 max-w-3xl space-y-5 px-4 py-8 leading-8 text-[var(--text-muted)] [overflow-wrap:anywhere]">
      <Link className={link} href="/learn#guided-practice">كل الدروس التطبيقية</Link>
      <header className={card + " studio-heading"}>
        <p className="text-sm font-bold text-[var(--primary)]">{previous ? 'تطبيق بعد الموضوع ' + previous.number : 'تمهيد قبل الموضوع الأول'}</p>
        <h1 className="text-3xl font-black leading-snug text-[var(--text-main)] sm:text-4xl"><LessonText text={session.title} /></h1>
        <p><LessonText text={lesson.goal} /></p>
        <p className="rounded-xl bg-[var(--bg-card-subtle)] p-3"><strong>قبل أن تبدأ · </strong><LessonText text={lesson.need} /></p>
        <nav aria-label="داخل الدرس التطبيقي" className="flex flex-wrap gap-1">
          {jumps.map(([id, label]) => <a className={link} key={id} href={'#' + id}>{label}</a>)}
        </nav>
      </header>
      <section className={card}>
        <h2 id="idea" tabIndex={-1} className={heading}><LessonText text={lesson.question} /></h2>
        <p><LessonText text={lesson.concept} /></p>
      </section>
      <CopyTextDirectoryScope>
        <section className={card}>
          <h2 id="try" tabIndex={-1} className={heading}>خطوة بخطوة</h2>
          <ol className="list-decimal space-y-3 ps-5 marker:font-bold marker:text-[var(--primary)]">
            {lesson.steps.map(step => <li key={step}><LessonText text={step} /></li>)}
          </ol>
          {lesson.sample && <div className="min-w-0 overflow-hidden rounded-xl border border-[var(--border-color)]">
            <div className="flex flex-wrap items-center justify-between gap-2 p-3">
              <bdi dir="ltr" className="font-mono text-sm">{lesson.sample.file}</bdi>
              <CopyTextWithFallback kind="code" contextLabel={lesson.sample.file} text={lesson.sample.code} />
            </div>
            <pre dir="ltr" tabIndex={0} aria-label={lesson.sample.file} className="max-w-full overflow-x-auto bg-slate-950 p-4 text-left text-sm leading-7 text-slate-100"><code>{lesson.sample.code}</code></pre>
          </div>}
          {lesson.prompt && <div className="space-y-2 rounded-xl bg-[var(--bg-card-subtle)] p-4">
            <strong>برومبت للتجربة</strong>
            <p><LessonText text={lesson.prompt} /></p>
            <CopyTextWithFallback text={lesson.prompt} />
          </div>}
        </section>
      </CopyTextDirectoryScope>
      <section className={card}>
        <h2 id="example" tabIndex={-1} className={heading}>مثال محلول</h2>
        <p><LessonText text={lesson.example} /></p>
        <p className="border-s-4 border-amber-500 ps-4"><strong>انتبه · </strong><LessonText text={lesson.mistake} /></p>
      </section>
      <section className={card}>
        <h2 id="exercise" tabIndex={-1} className={heading}>جرّب بنفسك</h2>
        <p><LessonText text={lesson.exercise} /></p>
        {slug === 'first-screen' && <a className={link} href="/examples/first-screen/index.html">
          افتح محرّر أول شاشة للتجربة المعزولة
        </a>}
        <details className="rounded-xl bg-[var(--bg-card-subtle)] px-4">
          <summary className={summary}>قارن إجابتك بالحل بعد المحاولة</summary>
          <p className="pb-4"><LessonText text={lesson.solution} /></p>
        </details>
      </section>
      <section className={card}>
        <h2 id="project" tabIndex={-1} className={heading}>طبّق على مشروعك</h2>
        <p><LessonText text={lesson.transfer} /></p>
        <p><strong>راجع مخرجك · </strong><LessonText text={lesson.check} /></p>
        <details><summary className={summary}>للتعمّق</summary><p><LessonText text={lesson.deeper} /></p></details>
      </section>
      <nav className="grid gap-2 sm:grid-cols-2" aria-label="متابعة مسار المشروع">
        <Link className={link} href={previous ? '/learn/' + previous.slug : '/start'}><LessonText text={previous ? 'السابق · ' + previous.title : 'ابدأ هنا'} /></Link>
        <Link className={link} href={'/learn/' + next.slug}><LessonText text={'التالي · ' + next.title} /></Link>
      </nav>
    </article>
  );
}
