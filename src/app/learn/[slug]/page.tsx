import { exampleIndexHints, exampleIndexHintId, EXAMPLE_INDEX_HINT_LABELS, type ExampleFileKind } from '@/src/lib/exampleIndexHints';
import { EXAMPLE_DIRECTORY_PATH, EXAMPLE_DIRECTORY_SEARCH_ID, exampleDirectory, exampleDirectoryTopicId } from '@/src/lib/exampleDirectory';
import { ReaderExampleDirectoryLink } from '@/src/components/ReaderExampleDirectoryLink';
import { ReaderOnlineDestinations, ReaderOnlineDestinationLink } from '@/src/components/ReaderOnlineDestinations';
import { supplementalExampleSources, supplementalExampleLinkId, supplementalExampleIndexId } from '@/src/data/supplementalExampleSources';
import { TopicPromptFileRelations } from '@/src/components/TopicPromptFileRelations';
import { reviewedOutputAnchorForRow } from '@/src/data/promptOutputRoutes';
import Link from 'next/link';
import { ReaderGlossaryTermLink, ReaderGlossaryTerms } from '@/src/components/ReaderGlossaryTerms';
import { ReaderPromptIndexJump, ReaderPromptReferenceLink, ReaderPromptReferences, ReaderPromptShortcut } from '@/src/components/ReaderPromptReferences';
import { OutputReviewUses } from '@/src/components/OutputReviewUses';
import { PrerequisiteLinks } from '@/src/components/PrerequisiteLinks';
import { BidiText } from '@/src/components/BidiText';
import { ApplicationChecklist } from '@/src/components/ApplicationChecklist';
import { SearchReplyPractice } from '@/src/components/SearchReplyPractice';
import { ReactSubscriptionPractice } from '@/src/components/ReactSubscriptionPractice';
import { ReactDerivedSelectionPractice } from '@/src/components/ReactDerivedSelectionPractice';
import { ReactStateQueuePractice } from '@/src/components/ReactStateQueuePractice';
import { ReactNestedStatePractice } from '@/src/components/ReactNestedStatePractice';
import { ReaderExampleQuickFind } from '@/src/components/ReaderExampleQuickFind';
import { ReactRowKeyPractice } from '@/src/components/ReactRowKeyPractice';
import { FrontendCatalogPractice } from '@/src/components/FrontendCatalogPractice';
import { TopicLearningActivities } from '@/src/components/TopicLearningActivities';
import { TopicHtmlContent } from '@/src/components/TopicHtmlContent';
import { ReaderPlacePicker } from '@/src/components/ReaderPlacePicker';
import { TopicReaderTools } from '@/src/components/TopicReaderTools';
import { PrintLessonControl } from '@/src/components/PrintLessonControl';
import { LessonNeighbors } from '@/src/components/LessonNeighbors';
import { getTopicDiagramSources } from '@/src/utils/diagramEngine';
import { MermaidViewer } from '@/src/components/MermaidViewer';
import { LessonDiagramWithoutScripts } from '@/src/components/LessonDiagramWithoutScripts';
import { notFound, redirect } from 'next/navigation';
import { ArrowDown, ArrowLeft, ArrowUp, Clock, FileText, Map, Wrench, CheckSquare, ListOrdered, BarChart3 } from 'lucide-react';
import {
  getTopicBySlug,
  getAllTopics,
  getAllTopicSlugs,
  LEGACY_ROUTE_DESTINATIONS,
} from '@/src/lib/topicRegistry';
import { getGroupForTopic, getTopicImprovementStatus } from '@/src/lib/educationalRoadmap';
import { getLearningStageForTopic, projectGroupAnchor, stageTopicAnchor } from '@/src/lib/learningStageMap';
import { projectLessonAnchor } from '@/src/lib/projectGroupFinder';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { getSessionForTopic } from '@/src/lib/learningSessions';
import { authoredHeadingSections, readerPlacesForTopic, readerSectionsForTopic, supplementaryExampleEvidenceIds } from '@/src/lib/readerPlace';
import { rubricEvidenceWorksheet } from '@/src/lib/rubricEvidenceWorksheet';
import { withReaderHeadingTargets } from '@/src/lib/readerHeadingTargets';
import { onlineTopicTrainingFiles } from '@/src/lib/onlineTrainingFiles';
import { addReaderTrainingFileLinks, readerTrainingFileIndexId, readerTrainingFileLinkId } from '@/src/lib/readerTrainingFileLinks';
import { READER_ANCHORS, readerExampleIndexEntryId } from '@/src/lib/readerAnchors';
import { formatReadingTime } from '@/src/utils/searchUtils';
import { getPromptLibraryRecord, PROMPT_LIBRARY } from '@/src/lib/promptLibrary';
import { includedLocalLabs } from '@/src/data/localLabs';
import { getGlossaryForLesson } from '@/src/data/courseGlossary';
import { coursePageMetadata } from '@/src/app/metadata';
import { AUTHORED_PROJECT_DRAFTS, PROJECT_STARTER_DRAFTS } from '@/src/data/projectStarterDrafts';
import { COURSE_NEXT_ACTION_FILENAME, COURSE_NEXT_ACTION_TEXT } from '@/src/data/courseNextAction';

// The registry includes aliases and retired routes. Unknown slugs should use
// the server-rendered 404 rather than a streamed fallback that needs JavaScript.
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTopicSlugs().map((slug) => ({ slug }));
}

function BackToReaderContents() {
  return (
    <a href={`#${READER_ANCHORS.contents}`} className="no-print inline-flex min-h-[44px] items-center gap-2 rounded-lg px-2 text-sm font-bold text-[var(--text-main)] underline decoration-[var(--border-color)] underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
      <ArrowUp className="h-4 w-4" aria-hidden="true" />
      <span>الرجوع إلى فهرس الدرس</span>
    </a>
  );
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (Object.hasOwn(LEGACY_ROUTE_DESTINATIONS, slug)) redirect(LEGACY_ROUTE_DESTINATIONS[slug]);
  const topic = getTopicBySlug(slug);
  return topic ? coursePageMetadata(`${topic.title} — ${topic.categoryName}`, topic.summary, topic.title) : {};
}

export default async function LearningTopicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (Object.hasOwn(LEGACY_ROUTE_DESTINATIONS, slug)) redirect(LEGACY_ROUTE_DESTINATIONS[slug]);
  const topic = getTopicBySlug(slug);
  if (!topic) notFound();

  const allTopics = getAllTopics();
  const position = allTopics.findIndex((item) => item.slug === topic.slug || item.id === topic.id);
  const previous = position > 0 ? allTopics[position - 1] : undefined;
  const next = position >= 0 && position < allTopics.length - 1 ? allTopics[position + 1] : undefined;
  const status = getTopicImprovementStatus(topic.slug);
  const group = getGroupForTopic(topic.slug);
  const stage = getLearningStageForTopic(topic.slug);
  function stageChangeFor(neighbor: { slug: string }) {
    if (!stage) return undefined;
    const destination = getLearningStageForTopic(neighbor.slug);
    return destination && destination.stageNumber !== stage.stageNumber
      ? destination.shortTitle
      : undefined;
  }
  const learningContent = getTopicLearningContent(topic.slug);
  const projectDraft = AUTHORED_PROJECT_DRAFTS.find(draft => draft.topic === topic.slug);
  const relatedSession = getSessionForTopic(topic.slug);
  const linkedPrompts = [...new Set(topic.promptRefs ?? [])]
    .map(getPromptLibraryRecord)
    .filter((prompt) => prompt !== undefined);
  const glossary = getGlossaryForLesson(topic.slug);
  const diagramSources = topic.diagramCount > 0 ? getTopicDiagramSources(topic) : null;
  const hasChecklist = topic.checklist.length > 0;
  const jumpTarget = 'scroll-mt-24 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)]';
  const sections = readerSectionsForTopic(topic, Boolean(learningContent));
  const publicSections = readerPlacesForTopic(topic, Boolean(learningContent));
  const exampleSections = publicSections.slice(sections.length);
  const hasAuthoredExamples = authoredHeadingSections(topic.htmlContent).length > 0;
  // Navigation-only share destinations do not become saved reading places.
  const shareableSections = [
    ...publicSections,
    ...(topic.outputs?.length ? [[READER_ANCHORS.outputs, 'المخرجات المطلوبة'] as const] : []),
    ...(exampleSections.length ? [[READER_ANCHORS.exampleIndexOpen, 'فهرس أمثلة الدرس المفتوح'] as const] : []),
  ];
  const localLab = includedLocalLabs([topic])[0];
  const localExampleIds = new Set(exampleSections.map(([id]) => id));
  const hasRubricWorksheet = Boolean(rubricEvidenceWorksheet(topic, learningContent));
  const hasSupplementalExampleEvidence = hasRubricWorksheet && supplementaryExampleEvidenceIds(topic.htmlContent, exampleSections, localLab?.anchor).length > 0;
  const hasLabEvidence = Boolean(localLab && localExampleIds.has(localLab.anchor) && topic.htmlContent.includes(`<!-- reader-example-return:${localLab.anchor} -->`));
  const lessonExamplePath = `/learn/${topic.slug}#`;
  const hasProjectNext = Boolean(topic.steps?.length && learningContent);
  const hasContents = sections.length > 1 || exampleSections.length > 0 || glossary.length > 0;
  const lessonFiles = addReaderTrainingFileLinks(withReaderHeadingTargets(topic.htmlContent, exampleSections, topic.slug, hasRubricWorksheet), onlineTopicTrainingFiles([topic]));
  const supplementalFiles = supplementalExampleSources(topic.slug, topic.htmlContent)
    .filter(file => localExampleIds.has(file.anchor) && lessonFiles.html.includes('id="' + supplementalExampleLinkId(file.filename) + '"'));
  const hintFiles: {anchor: string; kind: ExampleFileKind}[] = [
    ...lessonFiles.entries.flatMap(file => (file.kind === 'core-files' || file.kind === 'core-packs' || file.kind === 'diagram-files')
      ? [{anchor: file.href.split('#')[1], kind: file.kind}] : []),
    ...supplementalFiles.map(file => ({anchor: file.anchor, kind: 'supplemental-examples' as const})),
  ];
  const rubricAnchors = new Set(hasRubricWorksheet ? [
    ...(hasLabEvidence && localLab ? [localLab.anchor] : []),
    ...supplementaryExampleEvidenceIds(topic.htmlContent, exampleSections, localLab?.anchor),
  ] : []);
  const indexHints = exampleIndexHints(topic.htmlContent, exampleSections, hintFiles, rubricAnchors);
  const codeNames = new globalThis.Map(exampleDirectory([topic]).flatMap(group=>group.entries.filter(entry=>entry.codeFilenames.length>0).map(entry=>[entry.anchor,entry.codeFilenames] as const)));
  const projectActionClass = 'inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]';

  return (
    <div className="reader-page-shell mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      {/* Breadcrumb Navigation */}
      <nav className="reader-intro-surface mb-6 text-sm text-[var(--text-muted)] flex items-center flex-wrap gap-2" aria-label="مسار الصفحة">
        <Link href="/" className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-1 font-medium underline underline-offset-4 hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">الرئيسية</Link>
        <span className="opacity-40" aria-hidden="true">/</span>
        <span>{topic.categoryName}</span>
        <span className="opacity-40" aria-hidden="true">/</span>
        <span className="text-[var(--text-main)] font-semibold" aria-current="page">{topic.title}</span>
      </nav>

      {/* Main Topic Header */}
      <header className="reader-intro-surface learning-reader-header rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-10">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-bold text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300">
            {topic.categoryName} · موضوع {topic.number}
          </span>
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            {topic.stageTag}
          </span>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            حالة التوفر: {status.availabilityLabel}
          </span>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            حالة التحسين: {status.improvementLabel}
          </span>
          <span className="rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-300">
            {status.groupProposalLabel}
          </span>
        </div>

        <h1 className="text-3xl font-black tracking-tight text-[var(--text-main)] sm:text-5xl">{topic.title}</h1>
        {learningContent && <p id="reader-opened-edition" className="no-print mt-2 text-xs leading-6 text-[var(--text-muted)]">
          إصدار محتوى التبويب المفتوح: <bdi dir="ltr">{learningContent.contentVersion}</bdi>. الرقم يخصّ اللي عم تقرأه، مش إثبات إن النسخة محفوظة أو إنها آخر إصدار على الموقع.
        </p>}
        <p className="mt-2 hidden break-words text-xs leading-6 text-slate-700 print:block">
          مرجع الدرس على الموقع: <a href={'/learn/' + topic.slug} className="underline underline-offset-2"><bdi dir="ltr" className="[overflow-wrap:anywhere]">{'/learn/' + topic.slug}</bdi></a>
          {learningContent && <> · إصدار محتوى الدرس: <bdi dir="ltr">{learningContent.contentVersion}</bdi></>}
        </p>
        <p className="mt-2 text-base font-semibold text-[var(--brand-primary)] sm:text-lg">{topic.subtitle}</p>
        <p className="mt-4 max-w-3xl text-base leading-8 text-[var(--text-muted)]">{topic.summary}</p>
        <p className="no-print mt-4 flex items-start gap-2.5 text-sm leading-6 text-[var(--text-muted)]">
          <Clock className="mt-1 h-4 w-4 shrink-0 text-[var(--primary)]" aria-hidden="true" />
          <span>
            <strong className="text-[var(--text-main)]">وقت قراءة الشرح: </strong>
            <time className="font-bold text-[var(--text-main)]" dateTime={`PT${topic.readingTimeMinutes}M`}>{formatReadingTime(topic.readingTimeMinutes)}</time>
            {' تقريبًا، غير وقت التطبيق أو الاختبار.'}
          </span>
        </p>

        <nav aria-label="اختصارات قراءة الدرس" className="no-print mt-2 flex flex-wrap gap-2">
          <a href={`#${READER_ANCHORS.explanation}`} className={`${projectActionClass} gap-2`}>
            <ArrowDown className="h-4 w-4 shrink-0" aria-hidden="true" />
            ابدأ قراءة الشرح
          </a>
          {hasContents && <a href={`#${READER_ANCHORS.contents}`} className={`${projectActionClass} gap-2`}>
            <ListOrdered className="h-4 w-4 shrink-0" aria-hidden="true" />
            افتح فهرس الدرس
          </a>}
          {exampleSections.length > 0 && <a href={`#${READER_ANCHORS.exampleIndexOpen}`} className={projectActionClass}>انتقل لفهرس أمثلة الدرس</a>}
          {localLab && <a id={READER_ANCHORS.localLabJump} href={`#${localLab.anchor}`} aria-describedby="reader-local-lab-scope" className={`${projectActionClass} scroll-mt-28`}>انتقل لمختبر التشغيل المحلي</a>}
        </nav>
        {localLab && <p id="reader-local-lab-scope" className="no-print mt-2 text-xs leading-6 text-[var(--text-muted)]">
          <strong className="text-[var(--text-main)]">بيئة المختبر:</strong>{' '}<bdi dir="ltr" className="[overflow-wrap:anywhere]">{localLab.runtime}</bdi>. فتح الرابط للشرح والكود فقط؛ لا يشغّل شيئًا ولا يحفظ موضع القراءة.
        </p>}

        {lessonFiles.entries.length > 0 && <nav aria-label="ملفات التدريب في هذا الدرس" className="no-print mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
          <h2 className="text-sm font-black">ملفات التدريب في هذا الدرس</h2>
          <p id="reader-training-files-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">اختَر الاسم للانتقال إلى خيار تنزيله داخل الشرح. لا يبدأ تنزيل أو تشغيل تلقائيًا. هذه ملفات تدريب، مش مخرجات مشروعك.</p>
          <ul className="mt-1 grid gap-2 sm:grid-cols-2">
            {lessonFiles.entries.map(file => <li key={file.path} className="min-w-0 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
              <span className="block text-xs font-bold text-[var(--text-muted)]">{file.kind === 'core-packs' ? 'حزمة مصادر تحتاج مشروعًا مهيّأ' : file.kind === 'diagram-files' ? 'مصدر مخطط نصي' : 'ملف مختبر مستقل'}</span>
              <a id={readerTrainingFileIndexId(file.filename)} href={`#${readerTrainingFileLinkId(file.filename)}`} aria-label={`اعرض خيار تنزيل: ${file.filename}`} aria-describedby="reader-training-files-scope" className="flex min-h-[44px] min-w-[44px] scroll-mt-28 items-center rounded-md text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere] font-mono">{file.filename}</bdi>
              </a>
            </li>)}
          </ul>
        </nav>}

        {supplementalFiles.length > 0 && <nav aria-label="مصادر أمثلة إضافية في هذا الدرس" className="no-print mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <h2 className="text-sm font-black">مصادر أمثلة إضافية</h2>
          <p id="reader-supplemental-files-scope" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">ملفات مختارة خارج قائمة المختبرات الأساسية. اختَر الاسم للانتقال لزر التنزيل داخل المثال؛ لا يبدأ التنزيل أو التشغيل بمجرد فتح الرابط.</p>
          <ul className="mt-1 grid gap-1">
            {supplementalFiles.map(file => <li key={file.filename} className="min-w-0">
              <a id={supplementalExampleIndexId(file.filename)} href={'#'+supplementalExampleLinkId(file.filename)} aria-label={'اعرض خيار تنزيل المصدر الإضافي: '+file.filename} aria-describedby="reader-supplemental-files-scope" className="inline-flex min-h-[44px] max-w-full min-w-[44px] scroll-mt-28 items-center rounded-md px-2 text-sm font-bold text-[var(--primary)] underline [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere] font-mono">{file.filename}</bdi>
              </a>
            </li>)}
          </ul>
        </nav>}

        {topic.goal && (
          <div className="mt-6 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 p-4 text-sm leading-7 text-emerald-950 dark:border-emerald-900/80 dark:bg-emerald-950/20 dark:text-emerald-200">
            <strong className="font-black">الهدف من الموضوع: </strong>
            <span>{topic.goal}</span>
          </div>
        )}

        {topic.outputs && topic.outputs.length > 0 && (
          <section id={READER_ANCHORS.outputs} aria-labelledby="reader-outputs-label" tabIndex={-1} className={`mt-6 rounded-md ${jumpTarget}`}>
            <div className="flex flex-wrap items-center gap-2">
              <span id="reader-outputs-label" className="text-xs font-bold text-[var(--text-muted)]">المخرجات المطلوبة:</span>
              {topic.outputs.map((output) => {
                const outputAnchor = reviewedOutputAnchorForRow(topic, output);
                return <code key={output} id={outputAnchor} tabIndex={outputAnchor ? -1 : undefined} dir="auto" className={`min-w-0 max-w-full [overflow-wrap:anywhere] rounded-lg bg-[var(--bg-card-subtle)] border border-[var(--border-color)] px-3 py-1.5 text-xs font-mono font-bold text-[var(--text-main)] ${outputAnchor ? 'scroll-mt-28 text-start target:outline-2 target:outline-offset-2 target:outline-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]' : ''}`}>
                  <BidiText text={output} />
                </code>;
              })}
            </div>
            <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هاي المخرجات اللي بتجهّزها في مشروعك. ظهور اسم ملف هون مش رابط لتنزيله.</p>
            {!!topic.steps?.length && (
              <a href={`#${READER_ANCHORS.steps}`} className={`no-print mt-2 ${projectActionClass}`}>افتح خطوات إعداد هالمخرجات</a>
            )}
            {localLab && <a href={`#${localLab.anchor}`} className={`no-print mt-2 ms-1 ${projectActionClass}`}>ارجع للمختبر التدريبي في الشرح</a>}
            <OutputReviewUses source={topic} topics={allTopics} />
            <TopicPromptFileRelations topic={topic} prompts={PROMPT_LIBRARY} />
          </section>
        )}
        <div id={READER_ANCHORS.saveTools} tabIndex={-1} className={jumpTarget} role="group" aria-label="قسم حفظ نسخة الدرس">
          <div role="group" aria-label="أدوات قراءة الموضوع">
            <TopicReaderTools key={topic.slug} topic={topic} learningContent={learningContent ?? null} diagramSources={diagramSources} publicSections={shareableSections} />
            <div id={READER_ANCHORS.print} tabIndex={-1} role="group" aria-label="طباعة هذا الدرس"
              className={`${jumpTarget} no-print mt-3 rounded-lg`}>
              <PrintLessonControl key={topic.slug} hasChecklist={hasChecklist} />
            </div>
          </div>
        </div>
      </header>

      {group && (
        <section aria-labelledby="reader-roadmap-heading" className="reader-intro-surface no-print mt-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3">
          <h2 id="reader-roadmap-heading" className="text-base font-black text-[var(--text-main)]">موقع الدرس في خارطة المشروع</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-muted)]"><BidiText text={group.titleAr} /></p>
          <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. خارطة المشروع وقائمة المرحلة ليستا جزءًا من النسخة المحفوظة؛ اقرأ الشرح وفهرس هذا الدرس هنا حتى يرجع الاتصال.">
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
              <ReaderOnlineDestinationLink
                href={`/start#${projectGroupAnchor(group.id)}`}
                describedBy="reader-stage-list-online"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <Map className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>افتح المجموعة <bdi dir="ltr">{group.number}</bdi> في الخارطة</span>
              </ReaderOnlineDestinationLink>
              <ReaderOnlineDestinationLink href={`/start#${projectLessonAnchor(projectGroupAnchor(group.id), topic.slug)}`} describedBy="reader-stage-list-online"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>اذهب لبطاقة هذا الدرس في الخارطة</span>
              </ReaderOnlineDestinationLink>
              {stage && <ReaderOnlineDestinationLink href={`/learn#${stageTopicAnchor(topic.slug)}`} describedBy="reader-stage-list-online"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <ListOrdered className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>اعرض مكان هذا الدرس في مرحلة {stage.shortTitle}</span>
              </ReaderOnlineDestinationLink>}
            </div>
            <p id="reader-stage-list-online" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">
              {stage ? 'فتح خارطة المشروع أو قائمة دروس المرحلة يحتاج اتصالًا بالإنترنت.' : 'فتح الخارطة يحتاج اتصالًا بالإنترنت.'}
            </p>
          </ReaderOnlineDestinations>
        </section>
      )}

      {hasContents && (
        <nav
          id={READER_ANCHORS.contents}
          tabIndex={-1}
          aria-label="داخل الموضوع"
          className={`reader-intro-surface no-print mt-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3 sm:p-4 ${jumpTarget}`}
        >
          <p className="mb-1 text-sm font-bold text-[var(--text-main)]">فهرس الدرس</p>
          <p className="mb-3 text-sm leading-6 text-[var(--text-muted)]">
            {learningContent
              ? 'ابدأ بالشرح، وارجع للتمرين أو فحص المفاهيم وقت ما يناسبك.'
              : 'ابدأ بالشرح أو افتح الجزء الذي تحتاجه مباشرةً.'}
          </p>
          {learningContent && (
            <ReaderPlacePicker key={`${topic.slug}:${learningContent.contentVersion}`} slug={topic.slug} contentVersion={learningContent.contentVersion} sections={publicSections} />
          )}
          <ul className="flex flex-wrap items-center gap-2">
            {sections.map(([id, label]) => (
              <li key={id}>
                <a href={`#${id}`} className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--text-main)] hover:border-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  {label}
                </a>
              </li>
            ))}
            {!!topic.prerequisites?.length && <li><a href={`#${READER_ANCHORS.prerequisites}`} className={projectActionClass}>راجع المتطلبات السابقة</a></li>}
            {glossary.length > 0 && <li>
              <a href={`#${READER_ANCHORS.glossary}`} className={projectActionClass}>مصطلحات هذا الدرس</a>
            </li>}
            {Boolean(learningContent?.candidateVideos.length) && <li>
              <a href={`#${READER_ANCHORS.videos}`} className={projectActionClass} aria-describedby="reader-video-index-scope">مراجع الفيديو وبدائلها</a>
              <span id="reader-video-index-scope" className="sr-only">بينقلك لقسم داخل هذا الدرس. ما بيفتح فيديو ولا موقع ثاني.</span>
            </li>}
            <li>
              <a href={`#${READER_ANCHORS.neighbors}`} className="inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold text-[var(--text-main)] hover:border-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                التنقّل بين الدروس
              </a>
            </li>
          </ul>
          {exampleSections.length > 0 && (
            <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3">
              <summary id={READER_ANCHORS.exampleIndex} className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-lg py-2 text-sm font-bold leading-6 text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                أمثلة وتمارين داخل الدرس <bdi dir="ltr">({exampleSections.length})</bdi>
              </summary>
              <p id={READER_ANCHORS.exampleIndexOpen} tabIndex={-1} className="scroll-mt-28 rounded-md border-t border-[var(--border-color)] pt-2 text-xs leading-6 text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><strong className="text-[var(--text-main)]">اختَر مثالًا من القائمة.</strong> هاي روابط مباشرة داخل الدرس. فتح الرابط ما بيحفظ موضع القراءة. أوصاف المواد تُبيّن ما هو موجود في الشرح، مش إن الكود اشتغل أو إن تقييمك محفوظ. إذا بتعرف اسم الكود، استخدم بحث المتصفح بعد فتح القائمة؛ الأسماء هنا من رؤوس الكود، مش روابط تنزيل.</p>
              {exampleSections.length>=10&&<ReaderExampleQuickFind key={topic.slug} courseDirectoryHref={EXAMPLE_DIRECTORY_PATH+'#'+EXAMPLE_DIRECTORY_SEARCH_ID} entries={exampleSections.map(([id,label])=>({id,label,codeNames:codeNames.get(id)??[]}))} files={[...lessonFiles.entries.map(file=>({filename:file.filename,href:'#'+readerTrainingFileLinkId(file.filename)})),...supplementalFiles.map(file=>({filename:file.filename,href:'#'+supplementalExampleLinkId(file.filename)}))]} />}
              <ul className="mb-2 mt-1 grid gap-1 sm:grid-cols-2">
                {exampleSections.map(([id, label]) => (
                  <li key={id} className="min-w-0">
                    <a id={readerExampleIndexEntryId(id)} href={`#${id}`} aria-describedby={indexHints.has(id) || codeNames.has(id) ? exampleIndexHintId(id, 'reader') : undefined} className="flex min-h-[44px] scroll-mt-28 items-center rounded-lg px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      <span className="min-w-0"><BidiText text={label} /></span>
                    </a>
                    {(indexHints.has(id)||codeNames.has(id)) && <p id={exampleIndexHintId(id, 'reader')} className="flex flex-wrap gap-1 px-2 pb-2 text-xs leading-6 text-[var(--text-muted)]">
                      {(indexHints.get(id)??[]).map(kind => <span key={kind} data-example-hint-kind={kind} className="min-w-0 rounded border border-[var(--border-color)] px-1.5 [overflow-wrap:anywhere]">{EXAMPLE_INDEX_HINT_LABELS[kind]}</span>)}
                      {codeNames.has(id)&&<span className="basis-full min-w-0">اسم في رأس الكود (ليس رابط تنزيل): {codeNames.get(id)!.map(name=><bdi key={name} data-example-code-filename dir="ltr" className="block font-mono [overflow-wrap:anywhere]">{name}</bdi>)}</span>}
                    </p>}
                  </li>
                ))}
              </ul>
              {hasAuthoredExamples && <ReaderExampleDirectoryLink href={EXAMPLE_DIRECTORY_PATH+'#'+exampleDirectoryTopicId(topic.slug)} />}
            </details>
          )}
        </nav>
      )}

      {/* Main Layout Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_300px]">
        <article className="reader-main-surface content-area min-w-0 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 shadow-sm sm:p-8 space-y-6">
          {/* Practical Steps for the Student's Project */}
          {topic.steps && topic.steps.length > 0 && (
            <section aria-labelledby={READER_ANCHORS.steps} className="rounded-2xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50/70 dark:bg-emerald-950/30 p-5 sm:p-7">
              <h2 id={READER_ANCHORS.steps} tabIndex={-1} className={`mb-4 text-lg sm:text-xl font-black text-emerald-950 dark:text-emerald-100 flex items-center gap-2 ${jumpTarget}`}>
                <ListOrdered className="w-5 h-5 text-emerald-600" />
                <span>خطوات التطبيق على مشروعك</span>
              </h2>
              <ol className="space-y-3 text-sm sm:text-base leading-7 text-slate-800 dark:text-slate-200">
                {topic.steps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-mono text-xs font-bold text-white mt-0.5 shadow-2xs">
                      {idx + 1}
                    </span>
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]"><BidiText text={step.replace(/^\d+\.\s*/, '')} /></span>
                  </li>
                ))}
              </ol>
              <nav aria-label="بعد خطوات التطبيق" className="no-print mt-3 flex flex-wrap gap-2">
                {hasChecklist && <a href={`#${READER_ANCHORS.checklist}`} className={projectActionClass}>افتح قائمة تحقق التطبيق</a>}
                {learningContent && <a href={`#${READER_ANCHORS.rubric}`} className={projectActionClass}>راجع ناتج الخطوات</a>}
                {hasContents && <BackToReaderContents />}
                {diagramSources && <a href={`#${READER_ANCHORS.diagram}`} className={projectActionClass}>ارجع لمعاينة المخطط</a>}
                {linkedPrompts.length === 1 ? (
                  <ReaderPromptShortcut href={`/prompts/${linkedPrompts[0].slug}`} className={projectActionClass}>
                    افتح برومبت التطبيق: <BidiText text={linkedPrompts[0].titleAr} />
                  </ReaderPromptShortcut>
                ) : linkedPrompts.length > 1 ? <ReaderPromptIndexJump className={projectActionClass} /> : null}
                {!!topic.outputs?.length && (
                  <a href={`#${READER_ANCHORS.outputs}`} className={projectActionClass}>شوف شو لازم تطلّع من الخطوات</a>
                )}
              </nav>
            </section>
          )}

          {/* Prerequisites are review links, never completion requirements. */}
          {!!topic.prerequisites?.length && <PrerequisiteLinks prerequisites={topic.prerequisites} allTopics={allTopics} current={topic.number} />}

          {/* Interactive Mermaid Diagram Section */}
          {diagramSources && (
            <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-6 shadow-xs space-y-3" aria-label="المخطط الهندسي التفاعلي">
              <div className="flex items-center justify-between gap-2 border-b border-[var(--border-color)] pb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-[var(--brand-primary)]" />
                  <h2 id={READER_ANCHORS.diagram} tabIndex={-1} className={`text-base font-black text-[var(--text-main)] sm:text-lg ${jumpTarget}`}>
                    المخطط الهندسي التفاعلي (Mermaid.js)
                  </h2>
                </div>
                <span className="rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  تصيير محلي
                </span>
              </div>
              {!!topic.steps?.length && <div className="no-print">
                <p id="reader-diagram-apply-help" className="text-sm leading-6 text-[var(--text-muted)]">المعاينة بتشرح الفكرة. اختَر حالة من مشروعك وراجع قرارًا أو علاقة في مخططك، بدل ما تعتبر ظهور الرسم دليلًا إن السلوك صحيح.</p>
                <a href={`#${READER_ANCHORS.steps}`} aria-describedby="reader-diagram-apply-help" className={`mt-2 ${projectActionClass}`}>افتح خطوات تطبيق المخطط</a>
              </div>}
              <LessonDiagramWithoutScripts slug={topic.slug} sources={diagramSources} />
              <div data-lesson-mermaid-interactive>
                <MermaidViewer key={topic.slug} topic={{ id: topic.id, slug: topic.slug }} sources={diagramSources} contentVersion={learningContent?.contentVersion ?? null} deferUntilVisible />
              </div>
              {hasContents && <BackToReaderContents />}
            </section>
          )}

          {/* Preserved HTML Content */}
          <section id={READER_ANCHORS.explanation} aria-label="الشرح الكامل" tabIndex={-1} className={jumpTarget}>
            <TopicHtmlContent key={topic.slug} html={lessonFiles.html} topic={topic} />
          </section>
          {topic.slug === 'react-components-state' && <><SearchReplyPractice /><ReactRowKeyPractice /><ReactStateQueuePractice /><ReactNestedStatePractice /><ReactDerivedSelectionPractice /><ReactSubscriptionPractice /></>}
          {topic.slug === 'frontend-incremental-implementation' && <FrontendCatalogPractice />}
          {exampleSections.length > 0 && (
            <a href={`#${READER_ANCHORS.exampleIndexOpen}`} className={`no-print ${projectActionClass}`}>ارجع لفهرس أمثلة الدرس</a>
          )}
          {glossary.length > 0 && (
            <a id="reader-terms-shortcut" href={`#${READER_ANCHORS.glossary}`} className={`no-print ${projectActionClass} ${jumpTarget}`}>راجع تعريفات الدرس هون</a>
          )}
          {hasProjectNext && (
            <nav aria-labelledby={READER_ANCHORS.projectNext} className="no-print space-y-3 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
              <h2 id={READER_ANCHORS.projectNext} tabIndex={-1} className={`text-base font-black text-[var(--text-main)] ${jumpTarget}`}>بعد الشرح: طبّق وراجع</h2>
              <p className="text-sm leading-7 text-[var(--text-muted)]">إذا لسه ما طبّقت، ارجع للخطوات ونفّذها على مشروعك. إذا بدك تتأكّد من فهمك للشرح، افتح فحص المفاهيم. وإذا عندك مخرج من التمرين، قارنه بمعايير المراجعة. إجابات فحص المفاهيم ما بتغني عن دليل من مشروعك.</p>
              <div className="flex flex-wrap gap-2">
                <a href={`#${READER_ANCHORS.steps}`} className={projectActionClass}>ارجع لخطوات تطبيق الدرس</a>
                <a href={`#${READER_ANCHORS.quiz}`} className={projectActionClass}>افتح فحص المفاهيم</a>
                <a href={`#${READER_ANCHORS.rubric}`} className={projectActionClass}>راجع مخرجات تمرينك</a>
                <a href={`#${next ? READER_ANCHORS.nextNeighbor : READER_ANCHORS.neighbors}`} className={projectActionClass}>{next ? 'شوف بطاقة الموضوع التالي' : 'شوف خيارات متابعة مشروعك'}</a>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
                <p id="reader-project-next-card-help" className="text-xs leading-6 text-[var(--text-muted)]">لو بدك توقف هون أو تختار تجربة واحدة على مشروعك، نزّل نفس البطاقة النصية الفارغة. اكتب الإجراء والدليل المتوقع والعائق إن وُجد. ما بتحفظ إجاباتك أو تستعيد سجلاتك؛ احتفظ بنسخة خاصة ودوّن النتيجة الفعلية لما تجرّب.</p>
                <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(COURSE_NEXT_ACTION_TEXT)}`} download={COURSE_NEXT_ACTION_FILENAME} aria-describedby="reader-project-next-card-help" className={`${projectActionClass} mt-2 min-w-0 flex-wrap gap-x-1.5`}>نزّل بطاقة خطوتك الجاية الفارغة <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{COURSE_NEXT_ACTION_FILENAME}</bdi></a>
              </div>
            </nav>
          )}
          {learningContent && (
            <div id={READER_ANCHORS.practice} tabIndex={-1} className={jumpTarget}>
              <TopicLearningActivities key={`${topic.slug}:${learningContent.contentVersion}`} topic={topic} content={learningContent} readerAnchors hasLabEvidence={hasLabEvidence} hasSupplementalExampleEvidence={hasSupplementalExampleEvidence} />
              {projectDraft && (
                <section aria-labelledby="reader-first-project-output" className="no-print mt-4 space-y-2 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-4">
                  <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. افتح المسودة عند رجوع الاتصال، أو استخدم معايير المراجعة المحلية في هذا الدرس.">
                    {projectDraft.id === PROJECT_STARTER_DRAFTS[0].id ? <>
                      <h2 id="reader-first-project-output" className="text-base font-black text-[var(--text-main)]">بعد مراجعة أول تمرين: وثّق فكرتك</h2>
                      <p className="text-sm leading-7 text-[var(--text-muted)]">اكتب مين المستخدم، شو المشكلة، وشو بتشمل أول نسخة. حدّد كيف رح تعرف إنها نفعت. إذا لسه ما جرّبتها أو سألت المستخدم، سجّلها كفرضية بدها تحقق، مش كنتيجة.</p>
                      <ReaderOnlineDestinationLink href={`/templates#${projectDraft.id}`} describedBy="reader-draft-connection" className={projectActionClass}>افتح مسودة سياق المشروع الفارغة</ReaderOnlineDestinationLink>
                    </> : <>
                      <h2 id="reader-first-project-output" className="text-base font-black text-[var(--text-main)]">بعد المراجعة: وثّق مخرج مشروعك</h2>
                      <p className="text-sm leading-7 text-[var(--text-muted)]">{projectDraft.guidance} هاي مسودة فارغة، مش نتيجة تقييم أو دليل جاهز.</p>
                      <ReaderOnlineDestinationLink href={`/templates#${projectDraft.id}`} describedBy="reader-draft-connection" className={`${projectActionClass} min-w-0 flex-wrap gap-x-1.5`}>
                        <span>افتح المسودة الفارغة:</span> <bdi dir="ltr" className="min-w-0 [overflow-wrap:anywhere]">{projectDraft.path}</bdi>
                      </ReaderOnlineDestinationLink>
                    </>}
                    <p id="reader-draft-connection" className="text-xs leading-6 text-[var(--text-muted)]">
                      فتح صفحة المسودة من هون يحتاج اتصالًا بالإنترنت؛ حفظ الدرس لحاله ما بحفظ المسودة. إذا سبق ونزّلت حزمة مواد المسار وفكّيت ضغطها، افتح <bdi dir="ltr"><code>index.html</code></bdi> واختَر «مسودات Markdown».
                    </p>
                  </ReaderOnlineDestinations>
                  <a href={`#${READER_ANCHORS.rubric}`} className={projectActionClass}>ارجع لمراجعة المخرجات داخل الدرس</a>
                </section>
              )}
            </div>
          )}
          {hasContents && <BackToReaderContents />}
        </article>

        {/* Aside Sidebar */}
        <aside className="reader-main-surface min-w-0 space-y-4">
          {hasChecklist && <section aria-labelledby={READER_ANCHORS.checklist} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
            <h2 id={READER_ANCHORS.checklist} tabIndex={-1} className={`mb-3 text-base font-black text-[var(--text-main)] flex items-center gap-2 ${jumpTarget}`}>
              <CheckSquare className="w-4 h-4 text-emerald-600" />
              <span>قائمة تحقق التطبيق</span>
            </h2>
            <ApplicationChecklist topic={topic} items={topic.checklist}
              evidenceHref={learningContent?.practicalAssessment ? `#${READER_ANCHORS.rubric}` : undefined} />
            {learningContent && (
              <div className="no-print mt-3 space-y-1 rounded-xl border border-[var(--border-color)] p-3">
                <p id="reader-checklist-review-help" className="text-xs leading-6 text-[var(--text-muted)]">
                  إذا عندك مخرج من مشروعك، اختَر ملفًا أو نتيجة شفتها وقارنها بالمعايير. مش لازم تحدّد كل البنود لتفتح المراجعة؛ علامات القائمة مش دليل.
                </p>
                <a href={`#${READER_ANCHORS.rubric}`} aria-describedby="reader-checklist-review-help" className={projectActionClass}>افتح معايير مراجعة مخرجك</a>
              </div>
            )}
            <div className="no-print mt-3 flex flex-wrap gap-2">
              <a href={`#${READER_ANCHORS.print}`} className={projectActionClass}>ارجع لخيارات طباعة الدرس</a>
              {!!topic.steps?.length && <a href={`#${READER_ANCHORS.steps}`} className={projectActionClass}>ارجع من القائمة لخطوات التطبيق</a>}
              {hasContents && <BackToReaderContents />}
            </div>
          </section>}

          {relatedSession && (
            <section className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 dark:border-emerald-900 dark:bg-emerald-950/20">
              <h2 className="mb-2 text-base font-black text-[var(--text-main)]">هذا الموضوع جزء من جلسة تطبيقية</h2>
              <p className="text-xs leading-6 text-[var(--text-muted)]">
                {relatedSession.title} — {relatedSession.durationLabel}. تجمع الجلسة هذا الموضوع مع بقية مسار
                التصميم والتنفيذ في قراءة واحدة، دون إلغاء التفصيل هنا.
              </p>
              <p id="reader-session-connection" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">فتح الجلسة الكاملة يحتاج اتصالًا بالإنترنت؛ حفظ هذا الدرس وحده ما بيحفظ الجلسة.</p>
              <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. تقدر تكمّل قراءة هذا الدرس لحد ما يرجع الاتصال وتفتح الجلسة.">
                <ReaderOnlineDestinationLink
                  href={relatedSession.route}
                  describedBy="reader-session-connection"
                  className={`mt-3 gap-1.5 ${projectActionClass}`}
                >
                  افتح الجلسة الكاملة
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </ReaderOnlineDestinationLink>
              </ReaderOnlineDestinations>
            </section>
          )}

          <section className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
            <h2 className="mb-3 text-base font-black text-[var(--text-main)]">روابط عملية</h2>
            {linkedPrompts.length > 0 && (
              <ReaderPromptReferences className="no-print mb-4 border-b border-[var(--border-color)] pb-4">
                <h3 id="reader-related-prompts" tabIndex={-1} className={`text-sm font-black text-[var(--text-main)] ${jumpTarget}`}>برومبتات مرتبطة بالدرس</h3>
                <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">الشرح والأمثلة بيوضّحوا الفكرة. البرومبت مسودة تعليمات بتكيّفها مع مشروعك: اختَر حسب المخرج اللي بدك تعمله وراجع النتيجة قبل اعتمادها.</p>
                <ul className="mt-2 space-y-2">
                  {linkedPrompts.map((prompt) => (
                    <li key={prompt.slug} className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-1.5">
                      <ReaderPromptReferenceLink
                        href={`/prompts/${prompt.slug}`}
                        describedBy={`reader-prompt-purpose-${prompt.slug} reader-prompt-connection`}
                        className="flex min-h-[44px] items-center gap-2 rounded-lg py-1 text-sm font-bold leading-6 text-[var(--text-main)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                      >
                        <FileText aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--primary)]" />
                        <span dir="auto">{prompt.titleAr}</span>
                      </ReaderPromptReferenceLink>
                      <p id={`reader-prompt-purpose-${prompt.slug}`} className="pb-2 text-xs leading-6 text-[var(--text-muted)]">{prompt.purpose}</p>
                    </li>
                  ))}
                </ul>
                <p id="reader-prompt-connection" className="mt-2 text-xs leading-6 text-[var(--text-muted)]">فتح صفحات البرومبتات يحتاج اتصالًا بالإنترنت. استخدم زر الرجوع في المتصفح للعودة للدرس.</p>
              </ReaderPromptReferences>
            )}
            {linkedPrompts.length > 1 && !!topic.steps?.length && (
              <a href={`#${READER_ANCHORS.steps}`} className={`no-print mb-3 ${projectActionClass}`}>ارجع من البرومبتات لخطوات التطبيق</a>
            )}
            <p id="reader-practical-connection" className="mb-2 text-xs leading-6 text-[var(--text-muted)]">فتح مكتبة البرومبتات أو دليل الأدوات يحتاج اتصالًا بالإنترنت؛ هالصفحات مش جزء من نسخة الدرس المحفوظة.</p>
            <ReaderOnlineDestinations offlineMessage="المتصفح بدون اتصال. الشرح والأمثلة المحلية متاحة هنا؛ افتح المكتبة أو الدليل بعد رجوع الاتصال.">
              <div className="flex flex-wrap gap-2">
                <ReaderOnlineDestinationLink href="/prompts" describedBy="reader-practical-connection" className={`${projectActionClass} gap-2`}>
                  <FileText aria-hidden="true" className="h-4 w-4 shrink-0" /> مكتبة البرومبتات
                </ReaderOnlineDestinationLink>
                <ReaderOnlineDestinationLink href="/tools" describedBy="reader-practical-connection" className={`${projectActionClass} gap-2`}>
                  <Wrench aria-hidden="true" className="h-4 w-4 shrink-0" /> دليل الأدوات
                </ReaderOnlineDestinationLink>
              </div>
            </ReaderOnlineDestinations>
          </section>

          {glossary.length > 0 && (
            <ReaderGlossaryTerms headingId={READER_ANCHORS.glossary} className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5">
              <h2 id={READER_ANCHORS.glossary} tabIndex={-1} className={`text-base font-black text-[var(--text-main)] ${jumpTarget}`}>مصطلحات هذا الدرس</h2>
              <p id="reader-glossary-connection" className="no-print mt-2 text-xs leading-6 text-[var(--text-muted)]">التعريفات هنا ضمن الدرس. رابط «في القاموس» يفتح صفحة ثانية ويحتاج اتصالًا. استخدم زر الرجوع في المتصفح للعودة للدرس. روابط الأمثلة، إذا ظهرت، بتنقلك داخل نفس الدرس.</p>
              <dl className="mt-3 space-y-3">
                {glossary.map(item => {
                  const exampleId = 'example' in item && item.example ? item.example.anchor
                    : 'href' in item && item.href.startsWith(lessonExamplePath) ? item.href.slice(lessonExamplePath.length)
                    : undefined;
                  return <div key={item.anchor}>
                    <dt>
                      <ReaderGlossaryTermLink
                        href={`/glossary#${item.anchor}`}
                        className="inline-flex min-h-[44px] max-w-full flex-wrap items-center gap-x-2 rounded-lg text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                      >
                        <bdi dir="ltr" lang="en" className="min-w-0 font-mono underline underline-offset-4 [overflow-wrap:anywhere]">{item.term}</bdi>
                        <span className="no-print shrink-0 rounded-md border border-[var(--border-color)] px-1.5 text-xs">في القاموس</span>
                      </ReaderGlossaryTermLink>
                    </dt>
                    <dd className="text-sm leading-7 text-[var(--text-muted)]">
                      <p>{item.meaning}</p>
                      {exampleId && localExampleIds.has(exampleId) && <a href={`#${exampleId}`}
                        className="no-print inline-flex min-h-[44px] max-w-full items-center rounded-md px-1 text-start text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                        <span className="min-w-0 [overflow-wrap:anywhere]">شوف المثال في هذا الدرس: <bdi dir="ltr">{item.term}</bdi></span>
                      </a>}
                    </dd>
                  </div>;
                })}
              </dl>
              <div className="no-print flex flex-wrap gap-2">
                <a href="#reader-terms-shortcut" className={projectActionClass}>ارجع لنهاية الشرح</a>
                {hasContents && <BackToReaderContents />}
              </div>
            </ReaderGlossaryTerms>
          )}

          <p className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 text-sm leading-7 text-[var(--text-muted)]">
            {next
              ? 'راجع مخرجاتك للتقييم الذاتي، وانتقل للموضوع التالي وقت ما يناسبك.'
              : 'راجع مخرجاتك للتقييم الذاتي. خيارات متابعة مشروعك موجودة في آخر الصفحة.'}
          </p>
        </aside>
      </div>

      <LessonNeighbors
        key={topic.slug}
        position={position + 1}
        total={allTopics.length}
        currentNumber={topic.number}
        hasContents={hasContents}
        hasProjectNext={hasProjectNext}
        currentStage={stage && { name: stage.shortTitle, href: `/learn#${stageTopicAnchor(topic.slug)}` }}
        previous={previous && { slug: previous.slug, title: previous.title, number: previous.number, stageChange: stageChangeFor(previous) }}
        next={next && { slug: next.slug, title: next.title, number: next.number, stageChange: stageChangeFor(next), legacyPending: next.publicationStatus === 'legacy-pending-migration' }}
      />
    </div>
  );
}
