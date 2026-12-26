import Link from 'next/link';
import { ArrowLeft, Clock3, Layers3, ShieldCheck, Sparkles, Container, GitBranch, Activity, Presentation } from 'lucide-react';
import { PRODUCTION_AGENDA, PRODUCTION_LESSONS, PRODUCTION_LAYERS, formatPortfolioEvidenceSheet, productionLessonCardId, productionLessonPath } from '@/src/data/productionTrack';
import styles from './production.module.css';
import { PortfolioEvidenceSheet } from './PortfolioEvidenceSheet';
import { ProductionSupplementDirectory } from './ProductionSupplementDirectory';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_ID } from '@/src/data/productionSupplement';
import { coursePageMetadata } from '@/src/app/metadata';
import { CORE_TOPIC_NUMBER_INDEX_PATH, DEMO_REHEARSAL_PATH, PRODUCTION_LAB_ID, PRODUCTION_LECTURE_INDEX_ID, PRODUCTION_NUMBERING_ID, PRODUCTION_WORKSHEET_DIRECTORY_PATH, PRODUCTION_WORKSHEETS, productionWorksheetPath } from '@/src/lib/productionAnchors';

export const metadata = coursePageMetadata(
  'سلاح العصر: من الكود إلى الإنتاج',
  'المحاضرات ١٤–٢٠ من سلاح العصر: راجع واختبر وانشر مشروعك، ثم اعرضه بأدلة من عملك.',
);

const icons = [Layers3, ShieldCheck, Sparkles, Container, GitBranch, Activity, Presentation];
const arc = [
  ['اربط واختبر', '١٤–١٥', 14],
  ['أضف قيمة', '١٦', 16],
  ['انشر وشغّل', '١٧–١٩', 17],
  ['اعرض ما أنجزت', '٢٠', 20],
] as const;

export default function ProductionTrackPage() {
  return (
    <div className={`${styles.shell} ${styles.overview}`}>
      <nav aria-label="مسار التنقل" className={styles.breadcrumb}>
        <Link href="/learn">مسار التعلم</Link><span aria-hidden="true">/</span><span aria-current="page">مسار الإنتاج</span>
      </nav>

      <header className={styles.hero}>
        <div className={styles.heroCopy}>
          <p className={styles.eyebrow}>سلاح العصر · المرحلة المتقدمة</p>
          <h1>من مشروع يعمل<br /> إلى منتج جاهز للإطلاق</h1>
          <p className={styles.english} lang="en" dir="ltr">From AI-Assisted Coding to Production-Ready Products</p>
          <p className={styles.lead}>اشتغل على فكرتك وتقنياتك. إذا تبدأ من الصفر، استخدم برومبتات البداية لبناء أول ميزة. وإذا عندك تطبيق يعمل محليًا، انتقل إلى المحاضرة ١٤ لتهيئته للإطلاق.</p>
          <div className={styles.actions}>
            <Link className={styles.primary} href={productionLessonPath(14)}>ابدأ بالمحاضرة ١٤ <ArrowLeft size={17} aria-hidden="true" /></Link>
            <Link className={styles.secondary} href="/learn/production/start">ابدأ مشروعك من الصفر</Link>
            <a className={styles.secondary} href={`#${PRODUCTION_LECTURE_INDEX_ID}`}>تصفّح المحاضرات السبع</a>
            <a className={styles.secondary} href={PRODUCTION_WORKSHEET_DIRECTORY_PATH}>تصفّح قوالب المحاضرات</a>
            <a className={styles.secondary} href={`#${PRODUCTION_SUPPLEMENT_DIRECTORY_ID}`}>تصفّح المختبرات الإضافية السبعة</a>
          </div>
          <p id="production-plan-only-help" className={styles.arcHint}>إذا المواصفة والخطة جاهزات بس ما عندك كود شغّال، راجع الربط بين المتطلب ومهمة التنفيذ أولًا. فحص التطبيق بظلّ «لم يُنفّذ».</p>
          <a href={`${productionLessonPath(14)}#lesson-entry`} aria-describedby="production-plan-only-help" className={styles.secondary}>عندي مواصفة وخطة بدون كود</a>
          <p className={styles.byline}>إعداد وتقديم: محمود المدلل</p>
        </div>

        <div className={styles.board}>
          <nav aria-labelledby="production-map-title">
            <div className={styles.boardBar}><span id="production-map-title">خريطة الرحلة</span><span>مشروعك أنت</span></div>
            <p className={styles.arcHint}>أول مرة؟ امشِ بالترتيب. للمراجعة، اختَر مرحلة لتشوف أول محاضرة فيها والملف اللي رح تكتبه.</p>
            <ol className={styles.arc}>
              {arc.map(([title, numbers, first]) => <li key={first}>
                <a id={`production-map-step-${first}`} href={`#${productionLessonCardId(first)}`} className={styles.jumpTarget}><i aria-hidden="true" /><span>{title}</span><bdi dir="ltr">{numbers}</bdi></a>
              </li>)}
            </ol>
          </nav>
          <ul className={styles.stack} aria-label="مكوّنات المشروع">
            {PRODUCTION_LAYERS.map(tech => <li key={tech}>{tech}</li>)}
          </ul>
        </div>
      </header>

      <section className={styles.agenda} aria-labelledby="agenda-title">
        <div><p className={styles.eyebrow}>طريقة العمل</p><h2 id="agenda-title">١٢٠ دقيقة لكل محاضرة</h2></div>
        <ol>{PRODUCTION_AGENDA.map(({ label, minutes }) => <li key={label}><strong>{minutes}</strong><span>{label}</span></li>)}</ol>
      </section>

      <section className={styles.workedTrace} aria-labelledby={PRODUCTION_NUMBERING_ID}>
        <p className={styles.eyebrow}>اختَر الرابط الصح</p>
        <h2 id={PRODUCTION_NUMBERING_ID} tabIndex={-1} className={styles.jumpTarget}>رقم الموضوع مش رقم المحاضرة</h2>
        <p>فهرس التعلّم فيه ٥٨ موضوعًا. مسار الإنتاج مكمّل إله، ومحاضراته ١٤–٢٠ إلها ترتيب مستقل. إذا وصلك رقم بدون عنوان، تأكّد هل المقصود موضوع من الفهرس ولا محاضرة من مسار الإنتاج.</p>
        <p>مثال: موضوع ٢٠ عن جرد الشاشات قبل التنفيذ. محاضرة ٢٠ عن ملف الإنجاز ويوم العرض بعد الاختبار والتشغيل.</p>
        <div className={styles.actions}>
          <Link href="/learn/screen-inventory" className={styles.secondary}>موضوع ٢٠: جرد الشاشات</Link>
          <Link href={productionLessonPath(20)} className={styles.secondary}>محاضرة ٢٠: يوم العرض</Link>
        </div>
      </section>

      <section id={PRODUCTION_LECTURE_INDEX_ID} aria-labelledby="lectures-title" tabIndex={-1} className={`${styles.lectures} ${styles.jumpTarget}`}>
        <div className={styles.sectionHead}>
          <p className={styles.eyebrow}>٧ محاضرات · ١٤ ساعة</p>
          <h2 id="lectures-title">سبع خطوات لتسليم منتج</h2>
          <p>ابدأ من الربط إذا عندك تطبيق يعمل محليًا. تابع بالترتيب حتى تجمع أدلة الاختبار والنشر والتشغيل في عرضك النهائي. كل بطاقة بتوضح الملف اللي رح تكتبه بنفسك. للمراجعة السريعة، «أمثلة المحاضرة» بيفتح الشرح التطبيقي، و«طبّق المحاضرة» بيفتح خطوات التطبيق.</p>
          <p id="production-index-worksheet-help">رابط القالب بيفتح نسخة فارغة تكتب فيها، بدون تنزيل تلقائي.</p>
        </div>
        <a className={`${styles.secondary} mb-3`} href={CORE_TOPIC_NUMBER_INDEX_PATH}>قصدي رقم موضوع أساسي: افتح فهرس المواضيع</a>
        <ol className={styles.lessonList}>
          {PRODUCTION_LESSONS.map((lesson, index) => {
            const Icon = icons[index];
            const worksheet = PRODUCTION_WORKSHEETS.find(item => item.lesson === lesson.number);
            const cardId = productionLessonCardId(lesson.number);
            const stage = arc.find(step => step[2] === lesson.number);
            return (
              <li key={lesson.number} className={styles.lessonEntry}>
                <Link id={cardId} href={productionLessonPath(lesson.number)} className={styles.lessonCard}
                  aria-labelledby={`${cardId}-action ${cardId}-number ${cardId}-title`}
                  aria-describedby={`${cardId}-deliverable ${cardId}-filename`}>
                  <div className={styles.cardTop}>
                    <Icon size={20} aria-hidden="true" />
                    <span>محاضرة <bdi id={`${cardId}-number`} dir="ltr">{lesson.number}</bdi></span>
                  </div>
                  <h3 id={`${cardId}-title`}>{lesson.title}</h3>
                  <p className={styles.english} lang="en" dir="ltr">{lesson.english}</p>
                  <p>{lesson.question}</p>
                  <div className={styles.cardArtifact}>
                    <span id={`${cardId}-deliverable`}>شو رح تسلّم؟</span>
                    <code id={`${cardId}-filename`} dir="ltr">{lesson.artifact}</code>
                    <p>{lesson.artifactSummary}</p>
                  </div>
                  <div className={styles.cardBottom}>
                    <span><Clock3 size={14} aria-hidden="true" /> ١٢٠ دقيقة</span>
                    <span id={`${cardId}-action`} className={styles.cardLink}>افتح المحاضرة <ArrowLeft size={15} aria-hidden="true" /></span>
                  </div>
                </Link>
                <a className={styles.secondary} href={`${productionLessonPath(lesson.number)}#${PRODUCTION_LAB_ID}`} aria-describedby={`${cardId}-title`}>
                  طبّق المحاضرة <bdi dir="ltr">{lesson.number}</bdi>
                </a>
                {worksheet && <>
                  <a className={styles.secondary} href={productionWorksheetPath(lesson.number, worksheet.examplesId)} aria-describedby={`${cardId}-title`}>
                    أمثلة المحاضرة <bdi dir="ltr">{lesson.number}</bdi>
                  </a>
                  <a className={`${styles.secondary} min-w-0 flex-wrap`} href={productionWorksheetPath(lesson.number, worksheet.id)} aria-describedby={`${cardId}-title production-index-worksheet-help`}>
                    <span>قالب المحاضرة:</span> <bdi dir="ltr" className="min-w-0 break-all">{worksheet.artifact}</bdi>
                  </a>
                </>}
                {stage && <a className={styles.secondary} href={`#production-map-step-${stage[2]}`}
                  aria-describedby={`production-map-step-${stage[2]}`}>ارجع لنفس المرحلة بخريطة الرحلة</a>}
              </li>
            );
          })}
        </ol>
      </section>

      <ProductionSupplementDirectory />

      <section className={styles.workedTrace} aria-labelledby="production-rehearsal">
        <h2 id="production-rehearsal">بتحضّر ليوم العرض؟</h2>
        <p>تدرّب على تقسيم الدقائق الثلاث قبل عرض مشروعك. فتح المؤقّت ما بيشغّله تلقائيًا.</p>
        <a href={DEMO_REHEARSAL_PATH} className={`${styles.secondary} mt-2`}>افتح مؤقّت التدريب على العرض</a>
      </section>

      <PortfolioEvidenceSheet template={formatPortfolioEvidenceSheet()} />
    </div>
  );
}
