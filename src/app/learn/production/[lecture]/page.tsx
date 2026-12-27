import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { PRODUCTION_CHECKPOINTS } from '@/src/data/learning/checkpoints';
import { LessonCheckpoint } from '@/src/components/LessonCheckpoint';
import { getTopicBySlug } from '@/src/lib/topicRegistry';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList, FileText, Workflow } from 'lucide-react';
import { ASSIGNMENT_SAVE_EXAMPLE, PRODUCTION_ENTRY_CHECKS, PRODUCTION_EXAMPLES, PRODUCTION_LESSONS, productionLessonCardPath, productionLessonPath } from '@/src/data/productionTrack';
import styles from '../production.module.css';
import { LECTURE_PROMPTS } from '@/src/data/projectPrompts';
import { ProjectPromptWorkshop } from '../ProjectPromptWorkshop';
import { TestLevelPractice } from '../TestLevelPractice';
import { TestEvidenceTemplate } from '../TestEvidenceTemplate';
import { DraftReviewExample } from '../DraftReviewExample';
import { NoModelRoutingExample } from '../NoModelRoutingExample';
import { NoModelRedeliveryExample } from '../NoModelRedeliveryExample';
import { AiEvaluationTemplate } from '../AiEvaluationTemplate';
import { SourceFamilyAuditExample } from '../SourceFamilyAuditExample';
import { CleanStartExample } from '../CleanStartExample';
import { ReleaseDecisionPractice } from '../ReleaseDecisionPractice';
import { IncidentRateExample } from '../IncidentRateExample';
import { RecoveryPointExample } from '../RecoveryPointExample';
import { RecoveryClockExample } from '../RecoveryClockExample';
import { RecoveryWriteExample } from '../RecoveryWriteExample';
import { IncidentRunbookTemplate } from '../IncidentRunbookTemplate';
import { ThreeMinuteDemo } from '../ThreeMinuteDemo';
import { DemoCaseStudyTemplate } from '../DemoCaseStudyTemplate';
import { AI_EVALUATION_WORKSHEET_ID, CLEAN_START_WORKSHEET_ID, DEMO_CASE_STUDY_ID, DEMO_REHEARSAL_ID, INCIDENT_WORKSHEET_ID, INTEGRATION_WORKSHEET_ID, PORTFOLIO_SHEET_PATH, PRODUCTION_GATE_ID, PRODUCTION_LAB_ID, PRODUCTION_OUTPUT_ID, PRODUCTION_WORKSHEETS, productionWorksheetContentsId, RELEASE_WORKSHEET_ID, SAVE_PREVIEW_ID, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { coursePageMetadata } from '@/src/app/metadata';
import { SavePreviewPractice } from '../SavePreviewPractice';
import { IntegrationReviewTemplate } from '../IntegrationReviewTemplate';
import { PRODUCTION_SUPPLEMENT_CATALOG } from '@/src/data/productionSupplement';
import { AssertionReachLab } from '../AssertionReachLab';
import { DraftSourceLab } from '../DraftSourceLab';
import { CleanGuideLab } from '../CleanGuideLab';
import { RollbackCompatibilityLab } from '../RollbackCompatibilityLab';
import { IncidentCoverageLab } from '../IncidentCoverageLab';
import { HandoffEvidenceLab } from '../HandoffEvidenceLab';

type Props = { params: Promise<{ lecture: string }> };

const indexFor = (lecture: string) => PRODUCTION_LESSONS.findIndex(item => String(item.number) === lecture);
const lessonSections = [
  ['lesson-entry', 'من وين أبدأ؟'],
  ['lesson-checkpoint', 'من الفكرة إلى التطبيق'],
  ['lesson-concepts', 'المفاهيم'],
  ['lesson-example', 'المثال والتمرين'],
  [PRODUCTION_LAB_ID, 'التطبيق'],
  [PRODUCTION_GATE_ID, 'قبل أن تسلّم'],
  [PRODUCTION_OUTPUT_ID, 'مخرج المحاضرة'],
  ['project-prompts-title', 'البرومبتات'],
] as const;
export const dynamicParams = false;
export function generateStaticParams() {
  return PRODUCTION_LESSONS.map(lesson => ({ lecture: String(lesson.number) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const lesson = PRODUCTION_LESSONS[indexFor((await params).lecture)];
  if (!lesson) return {};
  return coursePageMetadata(`المحاضرة ${lesson.number}: ${lesson.title}`, lesson.scenario);
}

export default async function ProductionLessonPage({ params }: Props) {
  const index = indexFor((await params).lecture);
  const lesson = PRODUCTION_LESSONS[index];
  if (!lesson) notFound();
  const checkpoint = PRODUCTION_CHECKPOINTS[lesson.number];
  const topic = getTopicBySlug(checkpoint.topic);
  const example = PRODUCTION_EXAMPLES[lesson.number];
  const entry = PRODUCTION_ENTRY_CHECKS[lesson.number];
  const worksheet = PRODUCTION_WORKSHEETS.find(item => item.lesson === lesson.number);
  const supplement = PRODUCTION_SUPPLEMENT_CATALOG.find(({ resource }) => resource.lesson === lesson.number);
  const previous = PRODUCTION_LESSONS[index - 1];
  const next = PRODUCTION_LESSONS[index + 1];

  return (
    <article className={`${styles.shell} ${styles.lecture}`}>
      <nav aria-label="مسار التنقل" className={styles.breadcrumb}>
        <Link href={productionLessonCardPath(lesson.number)}>مسار الإنتاج</Link><span aria-hidden="true">/</span><span aria-current="page">المحاضرة <bdi dir="ltr">{lesson.number}</bdi></span>
      </nav>

      <header className={styles.lessonHero}>
        <p className={styles.eyebrow}>سلاح العصر · المحاضرة {lesson.number} · ١٢٠ دقيقة</p>
        <h1>{lesson.title}</h1>
        <p className={styles.english} lang="en" dir="ltr">{lesson.english}</p>
        <p className={styles.lessonQuestion}>{lesson.question}</p>
        <p className={styles.lead}>{lesson.scenario}</p>
        <p className={styles.byline}>إعداد وتقديم: محمود المدلل</p>
      </header>

      <nav aria-labelledby="production-lesson-contents" className={styles.lessonContents}>
        <h2 id="production-lesson-contents" tabIndex={-1} className={styles.jumpTarget}>داخل المحاضرة</h2>
        <ul>
          {lessonSections.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
          {worksheet && <li className="min-w-0">
            <a id={productionWorksheetContentsId(lesson.number)} href={`#${worksheet.id}`} className={`${styles.jumpTarget} flex-wrap gap-x-1.5`}>
              <span>قالب المحاضرة:</span> <bdi dir="ltr" className="min-w-0 break-all">{worksheet.artifact}</bdi>
            </a>
          </li>}
          {supplement && <li className="min-w-0"><a href={`#${supplement.id}`} className="flex-wrap gap-x-1.5">مختبر إضافي: <bdi dir="ltr" className="min-w-0 break-all">{supplement.resource.filename}</bdi></a></li>}
          {lesson.number === 20 && <li><a href={`#${DEMO_REHEARSAL_ID}`}>مؤقّت التدريب</a></li>}
          {worksheet && <li><a href={`#${worksheet.examplesId}`}>{lesson.number === 20 ? 'أمثلة قرارات العرض' : 'أمثلة تطبيقية من المحاضرة'}</a></li>}
        </ul>
      </nav>

      <section className={styles.workedTrace} aria-labelledby="lesson-entry">
        <h2 id="lesson-entry" tabIndex={-1} className={styles.jumpTarget}>من وين أبدأ؟</h2>
        <p><strong>جهّز أولًا:</strong> {entry.bring}</p>
        <p><strong>إذا لسه ما عندك:</strong> {entry.recover}</p>
        {lesson.number === 14 && <div className={styles.traceTakeaways}>
          <p><strong>عندك مواصفة وخطة ومهام، بس لسه ما في كود؟</strong> خُد متطلبًا واحدًا وتتبّعه من المواصفة للمهمة اللي رح تنفّذه. إذا المهمة ناقصة، سجّلها كملاحظة على الخطة، مش كعطل في التطبيق.</p>
          <p>دوّن «مراجعة الوثائق: تمت» بس بعد المقارنة. فحص الربط يظل «لم يُنفّذ» لحد ما تجرّب الإجراء في تطبيق شغّال.</p>
          <a className={styles.secondary} href="/learn/spec-kit-workflow#spec-kit-analysis-example-title">شوف مثال المتطلّب الناقص من المهام</a>
        </div>}
        <div className={styles.actions}>
          {previous ? <a className={`${styles.secondary} min-w-0 flex-wrap justify-start`} href={`${productionLessonPath(previous.number)}#${PRODUCTION_OUTPUT_ID}`}>
            {lesson.number === 17 ? 'راجع قرار الميزة السابق (اختياري)' : 'راجع مخرج المحاضرة السابقة'}
            <code dir="ltr" className="min-w-0 break-all">{previous.artifact}</code>
          </a> : <a className={styles.secondary} href="/learn/production/start">افتح خطوات بناء أول ميزة</a>}
          {lesson.number === 14 && <a className={styles.secondary} href={`#${SAVE_PREVIEW_ID}`}>جرّب الفرق بين ظهور الصف وتأكيد الحفظ</a>}
          <a className={styles.secondary} href={`#${PRODUCTION_GATE_ID}`}>شوف شروط التسليم</a>
        </div>
      </section>

      <LessonCheckpoint entry={checkpoint}>
        {topic && <Link className="inline-flex min-h-11 items-center font-bold text-[var(--primary)] underline" href={'/learn/' + topic.slug + '#' + READER_ANCHORS.outputs}>راجع مخرجات موضوع {topic.title}</Link>}
      </LessonCheckpoint>

      <section className={styles.detailSection} aria-labelledby="lesson-concepts">
        <h2 id="lesson-concepts" tabIndex={-1} className={styles.jumpTarget}><Workflow size={21} aria-hidden="true" /> ما الذي نتعلّمه؟</h2>
        <dl className={styles.concepts}>
          {lesson.concepts.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}
        </dl>
      </section>

      <section id="lesson-example" tabIndex={-1} className={styles.jumpTarget} aria-label="مثال المحاضرة والتمرين">
        <figure className={styles.example}>
          <figcaption>{example.title}</figcaption>
          <ol aria-label="تسلسل المثال" dir="ltr">
            {example.flow.map(step => <li key={step}>{step}</li>)}
          </ol>
          <p>{example.evidence}</p>
        </figure>

        {lesson.number === 14 && <section className={styles.workedTrace} aria-labelledby="worked-trace-title">
          <p className={styles.eyebrow}>مثال محلول</p>
          <h2 id="worked-trace-title">{ASSIGNMENT_SAVE_EXAMPLE.title}</h2>
          <p>{ASSIGNMENT_SAVE_EXAMPLE.intro}</p>
          <div className={styles.traceCases}>
            {ASSIGNMENT_SAVE_EXAMPLE.cases.map(item => <div key={item.title}>
              <h3>{item.title}</h3>
              <dl>
                <div><dt>المدخل</dt><dd>{item.input}</dd></div>
                <div><dt>المتوقّع</dt><dd>{item.expected}</dd></div>
                <div><dt>الملاحظ في المثال</dt><dd>{item.observed}</dd></div>
              </dl>
            </div>)}
          </div>
          <div className={styles.traceTakeaways}>
            <p><strong>وين تبدأ؟</strong> {ASSIGNMENT_SAVE_EXAMPLE.diagnosis}</p>
            <p><strong>شو توثّق؟</strong> {ASSIGNMENT_SAVE_EXAMPLE.evidence}</p>
          </div>
        </section>}

        {lesson.number === 14 && <><SavePreviewPractice /><IntegrationReviewTemplate /></>}
        {lesson.number === 15 && <><TestLevelPractice /><AssertionReachLab /><TestEvidenceTemplate /></>}
        {lesson.number === 16 && <><DraftReviewExample /><NoModelRoutingExample /><NoModelRedeliveryExample /><DraftSourceLab /><SourceFamilyAuditExample /><AiEvaluationTemplate /></>}
        {lesson.number === 17 && <><CleanStartExample /><CleanGuideLab /></>}
        {lesson.number === 18 && <><ReleaseDecisionPractice /><RollbackCompatibilityLab /></>}
        {lesson.number === 19 && <><IncidentRateExample /><IncidentCoverageLab /><RecoveryClockExample /><RecoveryPointExample /><RecoveryWriteExample /><IncidentRunbookTemplate /></>}
        {lesson.number === 20 && <><ThreeMinuteDemo /><HandoffEvidenceLab /><DemoCaseStudyTemplate /></>}

        {worksheet && <div className={`${styles.actions} mt-3 no-print`}>
          <a href={`#${PRODUCTION_LAB_ID}`} className={styles.secondary}>بعد المثال: طبّق على مشروعك</a>
        </div>}
      </section>

      <div className={styles.detailGrid}>
        <section className={styles.panel} aria-labelledby={PRODUCTION_LAB_ID}>
          <h2 id={PRODUCTION_LAB_ID} tabIndex={-1} className={styles.jumpTarget}><ClipboardList size={21} aria-hidden="true" /> طبّق على مشروعك</h2>
          <ol>{lesson.lab.map(step => <li key={step}>{step}</li>)}</ol>
          {worksheet && <div className="mt-3 no-print">
            <a href={`#${worksheet.examplesId}`} aria-describedby="production-lab-example-scope" className={styles.secondary}>راجع مثالًا قبل التطبيق</a>
            <p id="production-lab-example-scope" className="mt-1 text-sm">المثال للتدريب. بعده سجّل النتيجة اللي شفتها أنت على مشروعك، أو اكتب إن الفحص لم يُنفّذ.</p>
          </div>}
          <p className="mt-3 text-sm">قبل ما تسلّم، راجع شو نفّذت وشو ظلّ بدون فحص. فتح شروط التسليم ما بيسجّل إنك أنجزتها.</p>
          <div className={`${styles.actions} mt-3 no-print`}>
            {worksheet && <a href={`#${worksheet.id}`} className={`${styles.secondary} min-w-0 flex-wrap gap-x-1.5`}>
              <span>افتح قالب التطبيق:</span> <bdi dir="ltr" className="min-w-0 break-all">{worksheet.artifact}</bdi>
            </a>}
            <a href={`#${PRODUCTION_GATE_ID}`} className={styles.secondary}>راجع شروط التسليم</a>
            <a href={productionLessonCardPath(lesson.number)} className={styles.secondary}>ارجع للخريطة عند محاضرة <bdi dir="ltr">{lesson.number}</bdi></a>
          </div>
        </section>
        <section className={styles.panel} aria-labelledby={PRODUCTION_GATE_ID}>
          <h2 id={PRODUCTION_GATE_ID} tabIndex={-1} className={styles.jumpTarget}><CheckCircle2 size={21} aria-hidden="true" /> قبل أن تسلّم</h2>
          <ul>{lesson.gate.map(check => <li key={check}>{check}</li>)}</ul>
          <div className={`${styles.actions} mt-3 no-print`}>
            {worksheet && <a href={`#${worksheet.id}`} className={`${styles.secondary} min-w-0 flex-wrap gap-x-1.5`}>
              <span>وثّق اللي تحقّقت منه في:</span> <bdi dir="ltr" className="min-w-0 break-all">{worksheet.artifact}</bdi>
            </a>}
            <a href={`#${PRODUCTION_LAB_ID}`} className={styles.secondary}>ارجع لخطوات التطبيق</a>
          </div>
        </section>
      </div>

      <section className={styles.evidence} aria-labelledby={PRODUCTION_OUTPUT_ID}>
        <FileText size={23} aria-hidden="true" />
        <div>
          <h2 id={PRODUCTION_OUTPUT_ID} tabIndex={-1} className={styles.jumpTarget}>مخرج المحاضرة: <code><bdi dir="ltr">{lesson.artifact}</bdi></code></h2>
          <p className={styles.artifactSummary}>{lesson.artifactSummary}</p>
          <p><strong>شو بتسلّم؟</strong> نسخة من الملف فيها نتيجة شغلك أنت: شو نفّذت، وكيف تحقّقت منه، وشو بقي غير مؤكّد. إذا ما شغّلت الفحص، اكتب «لم يُنفّذ» بدل ما تملأ النتيجة من المثال. لو استخدمت <bdi dir="ltr">AI Agent</bdi>، اطلب منه مراجعة الدليل فقط وتحديد ما ينقصه. راجع ملاحظاته بنفسك قبل تغيير مشروعك أو نسب أي نتيجة للاختبار.</p>
          <div role="group" aria-label="القالب الفارغ لهذه المحاضرة" className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
            <p><strong>وين تبدأ؟</strong> افتح القالب الفارغ، وبعدين انسخه أو نزّله وعبّيه بدليل مشروعك. القالب بدون تعبئة مش ملف تسليم، وفتحه ما بيبدأ تنزيل.</p>
            {lesson.number === 14 && <a href={`#${INTEGRATION_WORKSHEET_ID}`} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline`}>افتح قالب مراجعة الربط</a>}
            {lesson.number === 15 && <a href={`#${TEST_EVIDENCE_WORKSHEET_ID}`} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline`}>افتح قالب أدلة الاختبار</a>}
            {lesson.number === 16 && <a href={`#${AI_EVALUATION_WORKSHEET_ID}`} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline`}>افتح قالب تقييم الميزة</a>}
            {lesson.number === 17 && <a href={`#${CLEAN_START_WORKSHEET_ID}`} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline`}>افتح قالب تجربة التشغيل</a>}
            {lesson.number === 18 && <a href={`#${RELEASE_WORKSHEET_ID}`} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline`}>افتح قالب قرار الإصدار</a>}
            {lesson.number === 19 && <a href={`#${INCIDENT_WORKSHEET_ID}`} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline`}>افتح قالب سجلّ الملاحظة</a>}
            {lesson.number === 20 && <a href={`#${DEMO_CASE_STUDY_ID}`} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline`}>افتح مسودة عرض مشروعك</a>}
          </div>
          <div className="mt-3 border-t border-[var(--border-color)] pt-3">
            <p>قالب المحاضرة لتوثيق تمرينك. فهرس ملف الإنجاز اختياري، وبيجمع روابط الأدلة من كل المحاضرات بدون ما يرفع ملفاتك.</p>
            <a href={PORTFOLIO_SHEET_PATH} className={`${styles.cardLink} inline-flex min-h-[44px] items-center underline`}>افتح فهرس أدلة ملف الإنجاز</a>
          </div>
        </div>
      </section>

      <ProjectPromptWorkshop prompts={LECTURE_PROMPTS[lesson.number]} />

      <nav aria-label="بعد برومبتات المحاضرة" className={`${styles.actions} no-print`}>
        {worksheet && <a href={'#' + worksheet.id} className={`${styles.secondary} min-w-0 flex-wrap gap-x-1.5`}>
          <span>افتح قالب هالمحاضرة:</span> <bdi dir="ltr" className="min-w-0 break-all">{worksheet.artifact}</bdi>
        </a>}
        <a href="#production-lesson-contents" className={styles.secondary}>ارجع لفهرس المحاضرة الحالية</a>
      </nav>

      <nav className={styles.lessonNav} aria-label="التنقل بين المحاضرات">
        <p>{lesson.next}</p>
        <div className={styles.actions}>
          {previous && <Link className={styles.secondary} href={productionLessonPath(previous.number)}><ArrowRight size={16} aria-hidden="true" />{`المحاضرة السابقة · ${previous.number}`}</Link>}
          {next && <a className={styles.secondary} href={productionLessonCardPath(lesson.number)}>ارجع لبطاقة المحاضرة في الخريطة</a>}
          <Link className={styles.primary} href={next ? productionLessonPath(next.number) : productionLessonCardPath(lesson.number)}>{next ? `المحاضرة التالية · ${next.number}` : 'العودة إلى المحاضرات'} <ArrowLeft size={16} aria-hidden="true" /></Link>
        </div>
      </nav>
    </article>
  );
}
