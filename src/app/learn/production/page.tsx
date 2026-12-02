import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Clock3, Layers3, ShieldCheck, Sparkles, Container, GitBranch, Activity, Presentation } from 'lucide-react';
import { PRODUCTION_AGENDA, PRODUCTION_LESSONS, PRODUCTION_STACK, productionLessonPath } from '@/src/data/productionTrack';
import styles from './production.module.css';

export const metadata: Metadata = {
  title: 'سلاح العصر: من الكود إلى الإنتاج',
  description: 'المحاضرات ١٤–٢٠ من سلاح العصر: راجع واختبر وانشر وشغّل TaskFlow، ثم اعرضه بأدلة من مشروعك.',
};

const icons = [Layers3, ShieldCheck, Sparkles, Container, GitBranch, Activity, Presentation];
const arc = [
  ['اربط واختبر', '١٤–١٥'],
  ['أضف قيمة', '١٦'],
  ['انشر وشغّل', '١٧–١٩'],
  ['اعرض ما أنجزت', '٢٠'],
];

export default function ProductionTrackPage() {
  return (
    <div className={styles.shell}>
      <nav aria-label="مسار التنقل" className={styles.breadcrumb}>
        <Link href="/learn">مسار التعلم</Link><span aria-hidden="true">/</span><span aria-current="page">مسار الإنتاج</span>
      </nav>

      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>سلاح العصر · المرحلة المتقدمة</p>
          <h1>من مشروع يعمل<br /> إلى منتج جاهز للإطلاق</h1>
          <p className={styles.english} lang="en" dir="ltr">From AI-Assisted Coding to Production-Ready Products</p>
          <p className={styles.lead}>كمّلت أول ١٣ محاضرة وبنيت تطبيقًا؟ الآن نتتبّع رحلة مهمة واحدة في <bdi dir="ltr">TaskFlow</bdi>، من أول طلب إلى المراقبة بعد النشر. كل محاضرة تنتهي بمخرج يمكنك تسليمه ودليل يمكنك شرحه.</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href={productionLessonPath(14)}>ابدأ بالمحاضرة ١٤ <ArrowLeft size={17} aria-hidden="true" /></Link>
            <a className={styles.secondary} href="#lectures">تصفّح المحاضرات</a>
          </div>
          <p className={styles.byline}>إعداد وتقديم: محمود المدلل</p>
        </div>

        <div className={styles.board}>
          <div className={styles.boardBar}><span>خريطة الرحلة</span><bdi dir="ltr">TASKFLOW</bdi></div>
          <ol className={styles.arc}>
            {arc.map(([title, numbers]) => <li key={numbers}><i aria-hidden="true" /><span>{title}</span><bdi dir="ltr">{numbers}</bdi></li>)}
          </ol>
          <ul className={styles.stack} aria-label="تقنيات المشروع">
            {PRODUCTION_STACK.map(tech => <li key={tech}><bdi dir="ltr">{tech}</bdi></li>)}
          </ul>
        </div>
      </header>

      <section className={styles.agenda} aria-labelledby="agenda-title">
        <div><p className={styles.eyebrow}>طريقة العمل</p><h2 id="agenda-title">١٢٠ دقيقة لكل محاضرة</h2></div>
        <ol>{PRODUCTION_AGENDA.map(({ label, minutes }) => <li key={label}><strong>{minutes}</strong><span>{label}</span></li>)}</ol>
      </section>

      <section id="lectures" aria-labelledby="lectures-title" className={styles.lectures}>
        <div className={styles.sectionHead}>
          <p className={styles.eyebrow}>٧ محاضرات · ١٤ ساعة</p>
          <h2 id="lectures-title">سبع خطوات لتسليم منتج</h2>
          <p>ابدأ من الربط إذا عندك تطبيق يعمل محليًا. تابع بالترتيب حتى تجمع أدلة الاختبار والنشر والتشغيل في عرضك النهائي.</p>
        </div>
        <ol className={styles.lessonList}>
          {PRODUCTION_LESSONS.map((lesson, index) => {
            const Icon = icons[index];
            return (
              <li key={lesson.number}>
                <Link href={productionLessonPath(lesson.number)} className={styles.lessonCard}>
                  <div className={styles.cardTop}>
                    <Icon size={20} aria-hidden="true" />
                    <span>محاضرة <bdi dir="ltr">{lesson.number}</bdi></span>
                  </div>
                  <h3>{lesson.title}</h3>
                  <p className={styles.english} lang="en" dir="ltr">{lesson.english}</p>
                  <p>{lesson.question}</p>
                  <div className={styles.cardBottom}>
                    <span><Clock3 size={14} aria-hidden="true" /> ١٢٠ دقيقة</span>
                    <span className={styles.cardLink}>افتح المحاضرة <ArrowLeft size={15} aria-hidden="true" /></span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
