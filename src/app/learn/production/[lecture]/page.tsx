import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, FileText, Workflow } from 'lucide-react';
import { PRODUCTION_EXAMPLES, PRODUCTION_LESSONS, productionLessonPath } from '@/src/data/productionTrack';
import styles from '../production.module.css';
import { LECTURE_PROMPTS } from '@/src/data/projectPrompts';
import { ProjectPromptWorkshop } from '../ProjectPromptWorkshop';

type Props = { params: Promise<{ lecture: string }> };

const indexFor = (lecture: string) => PRODUCTION_LESSONS.findIndex(item => String(item.number) === lecture);
export const dynamicParams = false;
export function generateStaticParams() {
  return PRODUCTION_LESSONS.map(lesson => ({ lecture: String(lesson.number) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lesson = PRODUCTION_LESSONS[indexFor((await params).lecture)];
  if (!lesson) return {};
  return { title: `المحاضرة ${lesson.number}: ${lesson.title}`, description: lesson.scenario };
}

export default async function ProductionLessonPage({ params }: Props) {
  const index = indexFor((await params).lecture);
  const lesson = PRODUCTION_LESSONS[index];
  if (!lesson) notFound();
  const example = PRODUCTION_EXAMPLES[lesson.number];
  const previous = PRODUCTION_LESSONS[index - 1];
  const next = PRODUCTION_LESSONS[index + 1];

  return (
    <article className={styles.shell}>
      <nav aria-label="مسار التنقل" className={styles.breadcrumb}>
        <Link href="/learn/production">مسار الإنتاج</Link><span aria-hidden="true">/</span><span aria-current="page">المحاضرة <bdi dir="ltr">{lesson.number}</bdi></span>
      </nav>

      <header className={styles.lessonHero}>
        <p className={styles.eyebrow}>سلاح العصر · المحاضرة {lesson.number} · ١٢٠ دقيقة</p>
        <h1>{lesson.title}</h1>
        <p className={styles.english} lang="en" dir="ltr">{lesson.english}</p>
        <p className={styles.lessonQuestion}>{lesson.question}</p>
        <p className={styles.lead}>{lesson.scenario}</p>
        <p className={styles.byline}>إعداد وتقديم: محمود المدلل</p>
      </header>

      <section className={styles.detailSection} aria-labelledby="lesson-concepts">
        <h2 id="lesson-concepts"><Workflow size={21} aria-hidden="true" /> ما الذي نتعلّمه؟</h2>
        <dl className={styles.concepts}>
          {lesson.concepts.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}
        </dl>
      </section>

      <figure className={styles.example}>
        <figcaption>{example.title}</figcaption>
        <ol aria-label="تسلسل المثال" dir="ltr">
          {example.flow.map(step => <li key={step}>{step}</li>)}
        </ol>
        <p>{example.evidence}</p>
      </figure>

      <div className={styles.detailGrid}>
        <section className={styles.panel} aria-labelledby="lab-title">
          <h2 id="lab-title"><ClipboardList size={21} aria-hidden="true" /> طبّق على مشروعك</h2>
          <ol>{lesson.lab.map(step => <li key={step}>{step}</li>)}</ol>
        </section>
        <section className={styles.panel} aria-labelledby="gate-title">
          <h2 id="gate-title"><CheckCircle2 size={21} aria-hidden="true" /> قبل أن تسلّم</h2>
          <ul>{lesson.gate.map(check => <li key={check}>{check}</li>)}</ul>
        </section>
      </div>

      <section className={styles.evidence} aria-labelledby="evidence-title">
        <FileText size={23} aria-hidden="true" />
        <div>
          <h2 id="evidence-title">مخرج المحاضرة: <code dir="ltr">{lesson.artifact}</code></h2>
          <p>اكتب ما نفّذته، وكيف تحققت منه، وما بقي غير مؤكد. لو استخدمت <bdi dir="ltr">AI Agent</bdi>، اطلب منه مراجعة الدليل فقط وتحديد ما ينقصه. راجع ملاحظاته بنفسك قبل تغيير مشروعك أو نسب أي نتيجة للاختبار.</p>
        </div>
      </section>

      <ProjectPromptWorkshop prompts={LECTURE_PROMPTS[lesson.number]} />

      <nav className={styles.lessonNav} aria-label="التنقل بين المحاضرات">
        <p>{lesson.next}</p>
        <div className={styles.actions}>
          <Link className={styles.secondary} href={previous ? productionLessonPath(previous.number) : '/learn/production'}><ArrowRight size={16} aria-hidden="true" />{previous ? `المحاضرة السابقة · ${previous.number}` : 'خريطة مسار الإنتاج'}</Link>
          <Link className={styles.primary} href={next ? productionLessonPath(next.number) : '/learn/production'}>{next ? `المحاضرة التالية · ${next.number}` : 'العودة إلى المحاضرات'} <ArrowLeft size={16} aria-hidden="true" /></Link>
        </div>
      </nav>
    </article>
  );
}
