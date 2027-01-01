import React from 'react';
import Link from 'next/link';
import { 
  ArrowLeft, 
  BookOpen, 
  Workflow, 
  Sparkles,
  Clock,
  GraduationCap
} from 'lucide-react';
import { getLearningStageSummaries, projectGroupAnchor, stageTopicAnchor, stageTopicListAnchor } from '@/src/lib/learningStageMap';
import { getAllProposedGroups } from '@/src/lib/educationalRoadmap';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { AgentTaskReview } from '@/src/components/AgentTaskReview';
import { AGENT_TASK_REVIEW_ID } from '@/src/data/agentTaskReview';
import { LabEvidenceAuction } from '@/src/components/LabEvidenceAuction';
import { LAB_EVIDENCE_ACTIVITY_ID } from '@/src/data/labEvidenceActivity';
import { PRODUCTION_SUPPLEMENT_DIRECTORY_PATH } from '@/src/data/productionSupplement';
import { ProductionTrackCallout } from '@/src/components/ProductionTrackCallout';
import { BidiText } from '@/src/components/BidiText';
import { OpenDetailsFragment } from '@/src/components/OpenDetailsFragment';
import { coursePageMetadata } from '@/src/app/metadata';
import { PROJECT_DESIGN_EVIDENCE_DRAFT, PROJECT_STARTER_DRAFTS, PROJECT_TEST_RESULTS_DRAFT } from '@/src/data/projectStarterDrafts';
import { CORE_TOPIC_NUMBER_INDEX_ID, CORE_TOPIC_NUMBER_INDEX_OPEN_ID, numberedTopicAnchor, COURSE_MATERIALS_DOWNLOAD_PATH, LEARN_MATERIALS_LINK_ID, PORTFOLIO_SHEET_PATH, PRODUCTION_LECTURE_INDEX_ID, TEST_EVIDENCE_WORKSHEET_ID, productionWorksheetPath } from '@/src/lib/productionAnchors';
import { referenceCardId } from '@/src/lib/templateStages';
import { READER_ANCHORS } from '@/src/lib/readerAnchors';
import { HOME_TOPIC_SEARCH_ID } from '@/src/lib/homeCatalog';
import { includedLocalLabs, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, LAB_RUNTIME_READINESS_HELP, PYTHON_ASSERT_MODE_HELP, hasPythonAssertModeCheck, localLabDirectoryLinkId, localLabRuntimeGroups, localLabStartingQuestions, localLabQuestionGroups, localLabsByTopicNumber, localLabStarterOptions } from '@/src/data/localLabs';

import { QUANTITY_LAB_EVIDENCE, QUANTITY_LAB_PREVIOUS_REFERENCE, QUANTITY_RUBRIC_BRIDGE, quantityRubricParts } from '@/src/data/quantityLabEvidence';
import { renderQuantityModeReference } from '@/src/lib/quantityEvidenceMarkup';
import { buildLabSourcePack } from '@/src/data/buildLabSourcePacks';
import { standaloneLabAvailability } from '@/src/data/standaloneLabAvailability';
import { LabFileAvailability } from '@/src/components/LabFileAvailability';
import { includedDiagramSourceExercises, includedRelatedDiagramSources } from '@/src/data/diagramSourceExercises';
import { LEARN_TRAINING_FILES_LINK_ID, ONLINE_TRAINING_FILES_PATH } from '@/src/lib/onlineTrainingFiles';
import { LEARN_EXAMPLE_DIRECTORY_LINK_ID, EXAMPLE_DIRECTORY_PATH, exampleDirectory } from '@/src/lib/exampleDirectory';

import {pythonDataPracticeExamples,PYTHON_DATA_PRACTICE_CANDIDATES,PYTHON_DATA_PRACTICE_ID,PYTHON_DATA_PRACTICE_LINK} from '@/src/lib/pythonDataPracticeExamples';
import {sqlitePracticeExamples,SQLITE_PRACTICE_CANDIDATES,SQLITE_PRACTICE_ID,SQLITE_PRACTICE_LINK} from '@/src/lib/sqlitePracticeExamples';
import {frameworkPracticeExamples,FRAMEWORK_PRACTICE_CANDIDATES,FRAMEWORK_PRACTICE_ID,FRAMEWORK_PRACTICE_LINK} from '@/src/lib/frameworkPracticeExamples';
import {postgresPracticeExamples,POSTGRES_PRACTICE_CANDIDATES,POSTGRES_PRACTICE_ID,POSTGRES_PRACTICE_LINK} from '@/src/lib/postgresPracticeExamples';
import {cachePracticeExamples,CACHE_PRACTICE_CANDIDATES,CACHE_PRACTICE_ID,CACHE_PRACTICE_LINK} from '@/src/lib/cachePracticeExamples';
import {typescriptPracticeExamples,TYPESCRIPT_PRACTICE_CANDIDATES,TYPESCRIPT_PRACTICE_ID,TYPESCRIPT_PRACTICE_LINK} from '@/src/lib/typescriptPracticeExamples';
import {nodePracticeExamples,NODE_PRACTICE_CANDIDATES,NODE_PRACTICE_ID,NODE_PRACTICE_LINK} from '@/src/lib/nodePracticeExamples';
import {browserPracticeExamples,BROWSER_PRACTICE_CANDIDATES,BROWSER_PRACTICE_ID,BROWSER_PRACTICE_LINK} from '@/src/lib/browserPracticeExamples';

import {gitPracticeExamples,GIT_PRACTICE_CANDIDATES,GIT_PRACTICE_ID,GIT_PRACTICE_LINK} from '@/src/lib/gitPracticeExamples';

export const metadata = coursePageMetadata(
  'مسار التعلم الشامل',
  'خارطة طريق تعليمية توضح المراحل الـ 6 لبناء وبرمجة المشاريع ونمذجة الأنظمة بالذكاء الاصطناعي من الفكرة إلى الإنتاج.',
  'مسار التعلم الشامل: رحلة المهندس من الفكرة إلى الإنتاج',
);

const stageWorkingResources: Record<string, { href: string; action: string; detail: string }> = {
  '01': { href: `/templates#${PROJECT_STARTER_DRAFTS[0].id}`, action: 'افتح مسودة سياق المشروع', detail: 'مسودة فارغة لكتابة المشكلة والنطاق، مش وثيقة متطلبات جاهزة.' },
  '02': { href: `/templates#${referenceCardId('user-flow')}`, action: 'راجع حقول مرجع تدفق المستخدم', detail: 'حقول مرجعية لترتيب المسار والفروع. بطاقة للقراءة، مش ملفًا للتنزيل.' },
  '03': { href: `/templates#${referenceCardId('erd-review')}`, action: 'راجع حقول مرجع فحص ERD', detail: 'حقول لمراجعة العلاقات والقيود. بطاقة للقراءة، مش مخطط قاعدة بيانات جاهز.' },
  '04': { href: `/templates#${PROJECT_DESIGN_EVIDENCE_DRAFT.id}`, action: 'افتح مسودة توثيق أدلة التصميم', detail: 'مسودة فارغة لتحديد مصدر قيم التصميم قبل نقلها للملف النهائي.' },
  '05': { href: `/templates#${PROJECT_TEST_RESULTS_DRAFT.id}`, action: 'افتح مسودة نتائج الاختبار', detail: 'مسودة فارغة لتكتب شو توقّعت، وشو شفت، وشو ما جرّبته.' },
  '06': { href: PORTFOLIO_SHEET_PATH, action: 'افتح قالب فهرس أدلة التسليم', detail: 'قالب فارغ لجمع روابط أدلتك، مش إثبات نشر أو تسليم.' },
};

const starterFileLessons = [
  { file: PROJECT_STARTER_DRAFTS[0].path, type: 'project-output', href: `/learn/${PROJECT_STARTER_DRAFTS[0].topic}`, purpose: 'تحديد المشكلة والمستخدم وأصغر نسخة' },
  { file: 'docs/user-flow.md', type: 'project-output', href: '/learn/user-flow-modeling', purpose: 'رسم رحلة واحدة وفروعها' },
  { file: 'docs/FRONTEND_TASKS.md', type: 'project-output', href: '/learn/frontend-architecture-planning', purpose: 'كتابة أول مهمة واجهة قابلة للفحص' },
  { file: 'qa-evidence.md', type: 'worksheet', href: productionWorksheetPath(15, TEST_EVIDENCE_WORKSHEET_ID), purpose: 'فتح قالب المحاضرة ١٥ لتوثيق فحص واحد' },
] as const;

const NUMBERED_RANGE_SIZE = 10;

function StageDeliverable({ text }: { text: string }) {
  // Only a real document path is code. Keep learner-facing prose in RTL and
  // isolate the English filename or technical terms instead of flipping the row.
  const file = text.match(/^(docs\/[A-Za-z0-9_./-]+) \((.+)\)$/);
  return <span className="min-w-0 [overflow-wrap:anywhere]" dir="rtl">
    {file ? <>
      <code dir="ltr" className="font-mono text-[11px] text-[var(--text-main)] bg-[var(--bg-surface)] px-1.5 py-0.5 rounded border border-[var(--border-color)] [overflow-wrap:anywhere]">{file[1]}</code>
      {' '}<BidiText text={`(${file[2]})`} />
    </> : <BidiText text={text} />}
  </span>;
}

export default function LearnOverviewPage() {
  const stages = getLearningStageSummaries();
  const groupCount = getAllProposedGroups().length;
  const topics = getAllTopics();
  const topicBySlug = new Map(topics.map(topic => [topic.slug, topic]));
  const localLabs = includedLocalLabs(topics);
  const runtimeGroups = localLabRuntimeGroups(localLabs);
  const pythonDataPracticeCount=pythonDataPracticeExamples(exampleDirectory(topics.filter(topic=>PYTHON_DATA_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const sqlitePracticeCount=sqlitePracticeExamples(exampleDirectory(topics.filter(topic=>SQLITE_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const cachePracticeCount=cachePracticeExamples(exampleDirectory(topics.filter(topic=>CACHE_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const frameworkPracticeCount=frameworkPracticeExamples(exampleDirectory(topics.filter(topic=>FRAMEWORK_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const postgresPracticeCount=postgresPracticeExamples(exampleDirectory(topics.filter(topic=>POSTGRES_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const nodePracticeCount=nodePracticeExamples(exampleDirectory(topics.filter(topic=>NODE_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const typescriptPracticeCount=typescriptPracticeExamples(exampleDirectory(topics.filter(topic=>TYPESCRIPT_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const gitPracticeCount=gitPracticeExamples(exampleDirectory(topics.filter(topic=>GIT_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const browserPracticeCount=browserPracticeExamples(exampleDirectory(topics.filter(topic=>BROWSER_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const labFiles = standaloneLabAvailability(topics);
  const availableFiles = localLabs.filter(lab => labFiles.get(lab.slug)?.anchor === lab.anchor).length;
  const sourcePacks = new Map<string, NonNullable<ReturnType<typeof buildLabSourcePack>>>(topics.flatMap(topic => { const pack = buildLabSourcePack(topic.slug, topic.htmlContent); return pack ? [[topic.slug, pack] as const] : []; }));
  const availablePacks = localLabs.filter(lab => sourcePacks.get(lab.slug)?.anchor === lab.anchor).length;
  const diagramSources = includedDiagramSourceExercises(topics);
  const relatedDiagramSources = includedRelatedDiagramSources(topics);
  const diagramDirectoryCards = [...diagramSources, ...relatedDiagramSources];
  const numberedLabs = localLabsByTopicNumber(localLabs);
  const startingQuestions = localLabStartingQuestions(localLabs);
  const questionGroups = localLabQuestionGroups(startingQuestions);
  const topicCount = topics.length;
  const quickRoutes = [
    { id: 'learn-quick-number', href: `#${CORE_TOPIC_NUMBER_INDEX_OPEN_ID}`, label: 'افتح فهرس أرقام المواضيع', detail: 'اختَر رقم الموضوع الأساسي؛ محاضرات الإنتاج إلها فهرس منفصل.' },
    { id: 'learn-quick-stage', href: '#learn-stage-index', label: 'انتقل مباشرة لاختصارات المراحل', detail: 'تصفّح المراحل الست بالترتيب.' },
    { id: 'learn-quick-start', href: '/start#start-route-title', label: 'اختَر نقطة البداية حسب مشروعك', detail: 'عندك فكرة أو مشروع بدأته؟ حدّد خطوتك الجاية.' },
    { id: 'learn-quick-files', href: '#learn-starter-files', label: 'روح للدرس حسب اسم ملف البداية', detail: 'إذا بتعرف اسم الملف المطلوب، افتح شرحه.' },
    { id: 'learn-quick-search', href: `/#${HOME_TOPIC_SEARCH_ID}`, label: 'ابحث باسم الدرس أو المصطلح', detail: 'إذا بتعرف الموضوع أو الكلمة، ابحث مباشرة.' },
    { id: LEARN_EXAMPLE_DIRECTORY_LINK_ID, href: EXAMPLE_DIRECTORY_PATH, label: 'ابحث في أمثلة وأقسام الشرح', detail: 'اختَر عنوانًا داخل أي موضوع أساسي؛ يصل بك مباشرة إلى مكانه في الشرح.' },
    { id: 'learn-local-labs-jump', href: '#learn-local-labs', label: 'جرّب مختبرات برمجية على جهازك', detail: `${localLabs.length} أمثلة بالكود حسب الأداة المتوفرة.` },
    { id: LEARN_TRAINING_FILES_LINK_ID, href: ONLINE_TRAINING_FILES_PATH, label: 'افتح فهرس أسماء ملفات التدريب', detail: 'اختصار للملفات الجاهزة للتنزيل من شروحها، حسب نوع الملف أو اسمه.' },
    ...(diagramDirectoryCards.length ? [{ id: 'learn-diagram-sources-jump', href: '#learn-diagram-sources', label: 'افتح تمارين مصادر المخططات', detail: `تمارين مستقلة (${diagramSources.length}) ومصادر مرتبطة (${relatedDiagramSources.length})؛ ملفات نصية لا تشمل محرك تصيير.` }] : []),
    { id: 'learn-rubric-worksheets', href: '/learn/rubric-worksheets', label: 'اختَر ورقة دليل التقييم', detail: 'حسب رقم الموضوع أو اسم الملف؛ أوراق فارغة وليست تقييمات محفوظة.' },
    { id: 'learn-quick-auction', href: `#${LAB_EVIDENCE_ACTIVITY_ID}`, label: 'راجع فهمك بمزاد الدليل', detail: 'ثلاث حالات ومفاتيح إجابة منفصلة.' },
    { id: 'learn-quick-production', href: '#production-callout-title', label: 'انتقل لخيارات مسار الإنتاج', detail: 'المحاضرات ١٤–٢٠: من الربط إلى العرض.' },
  ] as const;

  const numberedRanges = topics.flatMap((topic, index) => index % NUMBERED_RANGE_SIZE === 0 ? [{
    start: topic.number,
    end: topics[Math.min(index + NUMBERED_RANGE_SIZE, topicCount) - 1].number,
  }] : []);
  return (
    <div className="learn-overview-page min-h-screen bg-[var(--bg-body)] px-3 sm:px-6 lg:px-8 py-8 sm:py-12" dir="rtl">
      <div className="max-w-6xl mx-auto">
        
        {/* Navigation Breadcrumb */}
        <nav aria-label="مسار التنقل" className="mb-6 flex flex-wrap items-center gap-2 text-xs sm:text-sm font-bold text-[var(--text-muted)]">
          <Link href="/" className="inline-flex min-h-[44px] min-w-[44px] items-center rounded-md px-1 underline underline-offset-4 hover:text-[var(--primary)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
            الرئيسية
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-[var(--text-main)]" aria-current="page">
            مسار التعلم
          </span>
        </nav>

        {/* Hero Section */}
        <header className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-10 mb-8 sm:mb-12 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-xs font-bold mb-4">
                <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>البرنامج التدريبي · 40 ساعة</span>
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-[var(--text-main)] tracking-tight leading-tight">
                مسار التعلم الشامل: رحلة المهندس من الفكرة إلى الإنتاج
              </h1>
              <p className="mt-4 text-sm sm:text-base leading-7 sm:leading-8 text-[var(--text-muted)]">
                خارطة طريق تعليمية عملية منظمة عبر <strong className="text-[var(--text-main)]">{stages.length} مراحل عامة</strong> تغطي <strong className="text-[var(--text-main)]">{topicCount} موضوعًا</strong>. تبدأ معك من صياغة المشكلة وتحديد نطاق النسخة الأولى (MVP)، مروراً بالنمذجة المعمارية وتصميم قواعد البيانات وبناء واجهات المستخدم والخادم، وانتهاءً بضمان الجودة والنشر السحابي وملف الإنجاز.
              </p>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-[var(--text-muted)]">المراحل الست نظرة عامة. في خارطة المشروع ستجد {groupCount} مجموعة تفصيلية للمواضيع نفسها، مع مخرجات كل درس وترتيب الاعتماديات. الروابط متاحة من أي مرحلة؛ الترتيب إرشادي وليس شرطًا للفتح.</p>
              <nav aria-labelledby="learn-quick-routes" className="mt-5 border-t border-[var(--border-color)] pt-4">
                <h2 id="learn-quick-routes" tabIndex={-1} className="scroll-mt-28 rounded-md text-base font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">وين بدك تروح؟</h2>
                <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">اختَر حسب هدفك الآن. ما في شرط إنك تبدأ من أول درس.</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {quickRoutes.map(route => <div key={route.id} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-2">
                    <a id={route.id} href={route.href} aria-describedby={`${route.id}-help`} className="flex min-h-[44px] scroll-mt-28 items-center justify-between gap-2 rounded-md text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      <span className="min-w-0 [overflow-wrap:anywhere]">{route.label}</span>
                      <ArrowLeft className="size-4 shrink-0" aria-hidden="true" />
                    </a>
                    <p id={`${route.id}-help`} className="text-xs leading-6 text-[var(--text-muted)]">{route.detail}</p>
                  </div>)}
                </div>
              </nav>
              <div className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3 py-1">
                <a id={LEARN_MATERIALS_LINK_ID} href={COURSE_MATERIALS_DOWNLOAD_PATH} aria-describedby="learn-materials-scope" className="inline-flex min-h-[44px] scroll-mt-28 items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح خيار مواد المسار للمشاركة</a>
                <p id="learn-materials-scope" className="px-1 pb-2 text-xs leading-6 text-[var(--text-muted)]">حزمة الدروس والبرومبتات الأصلية والقوالب وملفات التدريب، بدون محاولاتك أو مفضّلتك أو تخصيصاتك. أدوات التشغيل والاعتماديات مش مرفقة. الرابط بيفتح الخيار؛ التنزيل ما ببلّش لحاله.</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
              <Link 
                href="/learn/project-idea-mvp" 
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl px-6 py-3.5 bg-[var(--action-bg)] text-[var(--action-text)] text-sm font-black shadow-sm hover:bg-[var(--action-bg-hover)] transition-all cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <BookOpen className="w-4 h-4" />
                <span>ابدأ بالموضوع الأول</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
              <Link 
                href="/start#project-path" 
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl px-6 py-3.5 border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)] text-sm font-bold hover:bg-[var(--border-color)] transition-colors cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
              >
                <Workflow className="w-4 h-4 text-[var(--primary)]" />
                <span>خارطة اعتماديات المشروع</span>
              </Link>
            </div>
          </div>

          <OpenDetailsFragment prefix={CORE_TOPIC_NUMBER_INDEX_ID} />
          <details className="mt-5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
            <summary id={CORE_TOPIC_NUMBER_INDEX_ID} className="min-h-[44px] cursor-pointer scroll-mt-28 rounded-md px-1 py-2.5 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">بعرف رقم الموضوع</summary>
            <nav aria-labelledby={CORE_TOPIC_NUMBER_INDEX_ID} className="border-t border-[var(--border-color)] py-3">
              <p id={CORE_TOPIC_NUMBER_INDEX_OPEN_ID} tabIndex={-1} className="scroll-mt-28 rounded-md px-1 text-sm leading-6 text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اختَر رقم الموضوع الأساسي لفتح درسه مباشرة. أرقام محاضرات الإنتاج إلها فهرس منفصل.</p>
              <a href={`/learn/production#${PRODUCTION_LECTURE_INDEX_ID}`} aria-describedby="learn-numbered-lecture-scope" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس محاضرات الإنتاج بدلًا منه</a>
              <p id="learn-numbered-lecture-scope" className="px-1 text-xs leading-6 text-[var(--text-muted)]">مثال: الموضوع ٢٠ عن جرد الشاشات، والمحاضرة ٢٠ عن يوم العرض. اختَر الفهرس حسب نوع الرقم.</p>
              <a href="#learn-stage-index" className="mt-1 flex min-h-[44px] w-fit items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">تصفّح المواضيع حسب المرحلة بدل الرقم</a>
              <h3 id="learn-numbered-ranges" tabIndex={-1} className="mt-3 scroll-mt-28 rounded-md px-1 text-xs font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اقفز لنطاق الأرقام</h3>
              <p className="px-1 text-xs leading-6 text-[var(--text-muted)]">الاختصار بيوصّلك لأول رقم في النطاق هون، بدون ما يفتح الدرس.</p>
              <ul aria-labelledby="learn-numbered-ranges" className="learn-overview-range-grid mt-1 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {numberedRanges.map(({ start, end }) => <li key={start} className="min-w-0">
                  <a id={`learn-numbered-range-${start}`} href={`#${numberedTopicAnchor(start)}`} className="flex scroll-mt-28 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[var(--border-color)] px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                    <span className="sr-only">انتقل إلى الأرقام </span><bdi dir="ltr">{start}–{end}</bdi>
                  </a>
                </li>)}
              </ul>
              {numberedRanges.map(({ start, end }, i) => (
                <section key={start} aria-labelledby={`learn-numbered-group-${start}`} className="mt-3 border-t border-[var(--border-color)] pt-2">
                  <h4 id={`learn-numbered-group-${start}`} className="px-1 text-xs font-bold">المواضيع <bdi dir="ltr">{start}–{end}</bdi></h4>
                  <ol className="learn-overview-number-grid mt-2 grid grid-cols-4 gap-1.5 min-[380px]:grid-cols-5 sm:grid-cols-8 lg:grid-cols-10">
                    {topics.slice(i * NUMBERED_RANGE_SIZE, (i + 1) * NUMBERED_RANGE_SIZE).map(topic => <li key={topic.slug} className="min-w-0">
                      <a id={numberedTopicAnchor(topic.number)} href={`/learn/${topic.slug}`} className="flex min-h-[44px] min-w-[44px] scroll-mt-28 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-1 text-sm font-bold text-[var(--primary)] hover:border-[var(--primary)] target:outline-2 target:outline-offset-2 target:outline-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                        <span className="sr-only">الموضوع </span><bdi dir="ltr" className="font-mono">{topic.number}</bdi>
                        <span className="sr-only">: {topic.title}</span>
                      </a>
                    </li>)}
                  </ol>
                  <a href={`#learn-numbered-range-${start}`} aria-describedby={`learn-numbered-group-${start}`} className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لنفس اختصار النطاق</a>
                </section>
              ))}
              <a href="#learn-quick-number" className="mt-2 me-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصار الأرقام أعلى الصفحة</a>
              <a href="#learn-numbered-ranges" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصارات الأرقام</a>
            </nav>
          </details>

          {/* Quick Metrics Bar */}
          <div className="learn-overview-responsive-cards mt-8 pt-6 border-t border-[var(--border-color)] grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
            <div className="p-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)]">
              <span className="block text-2xl font-black text-[var(--text-main)]">{stages.length}</span>
              <span className="text-xs text-[var(--text-muted)] font-semibold">مراحل هندسية</span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)]">
              <span className="block text-2xl font-black text-[var(--text-main)]">{topicCount}</span>
              <span className="text-xs text-[var(--text-muted)] font-semibold">موضوعاً تطبيقياً</span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)]">
              <span className="block text-2xl font-black text-[var(--text-main)]">40</span>
              <span className="text-xs text-[var(--text-muted)] font-semibold">ساعة تدريبية</span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--bg-body)] border border-[var(--border-color)]">
              <span className="block text-2xl font-black text-[var(--text-main)]">{groupCount}</span>
              <span className="text-xs text-[var(--text-muted)] font-semibold">مجموعة تفصيلية</span>
            </div>
          </div>
        </header>

        <ProductionTrackCallout returnToLearnOverview />

        <section aria-labelledby="learn-starter-files" className="mb-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <h2 id="learn-starter-files" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">دروس ملفات البداية الأربعة</h2>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">اختَر اسم الملف لتوصل للشرح، أو روح مباشرة لمخرجات الدرس إذا بتعرف الفكرة وبدك تعرف شو تكتب. الثلاثة الأولى ملفات بتجهّزها بمشروعك، والأخيرة قالب فارغ لمحاضرة. فتح أي رابط ما بينشئ ملف ولا ببلّش تنزيل.</p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {starterFileLessons.map(({ file, href, purpose, type }, index) => <li key={file} className="min-w-0 rounded-lg border border-[var(--border-color)]">
              <a href={href} className="flex min-h-[44px] min-w-0 flex-wrap items-baseline gap-x-2 rounded-lg px-3 py-2 text-sm font-bold text-[var(--primary)] underline underline-offset-4 [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <bdi id={`learn-starter-filename-${index}`} dir="ltr" className="min-w-0"><code>{file}</code></bdi>
                <span className="min-w-0">{purpose}</span>
              </a>
              {type === 'project-output' && (
                <a href={`${href}#${READER_ANCHORS.outputs}`} aria-labelledby={`learn-starter-action-${index} learn-starter-filename-${index}`}
                  className="mx-2 mb-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  <span id={`learn-starter-action-${index}`}>شوف مخرجات الدرس</span>
                </a>
              )}
            </li>)}
          </ul>
          <a href="#learn-quick-files" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصار ملفات البداية</a>
        </section>

        <section aria-labelledby="learn-local-labs" className="mb-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 sm:p-5">
          <h2 id="learn-local-labs" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">مختبرات برمجية للتشغيل المحلي ({localLabs.length})</h2>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">هاي مجموعة مختارة من أمثلة فيها كود كامل قابل للتشغيل خارج الموقع، باستخدام ملفات تدريبية جديدة؛ بعض المختبرات تحتاج مشروع تدريب مهيأ بالاعتماديات. اختَر المختبر حسب الأداة الموجودة عندك والفكرة اللي بدك تفهمها. الروابط بتفتح الشرح والكود فقط؛ ما بتشغّل أو تنزّل إشي تلقائيًا.</p>
          <p id="learn-lab-file-availability" className="mt-2 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-7 text-[var(--text-muted)]">
            <strong className="text-[var(--text-main)]">{availableFiles} من {localLabs.length} مختبرًا</strong> لها ملف تدريب مستقل قابل للتنزيل داخل الدرس. {availablePacks > 0 && <>{availablePacks} حزمة مصادر تحتاج مشروع تدريب مهيأ. </>}{localLabs.length > availableFiles + availablePacks ? <>{localLabs.length - availableFiles - availablePacks} مختبرًا: انسخ الكود من الشرح واتبع خطوات التجهيز.</> : <>كل المختبرات لها ملفات أو حزم مصادر.</>} وجود ملف لا يعني أن أداة التشغيل عندك جاهزة.
          </p>
          <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">هذا الفهرس للمواضيع الأساسية. إذا بدك تطبّق محاضرات الإنتاج 14–20، إلها سبعة مختبرات إضافية منفصلة.</p>
          <a href={PRODUCTION_SUPPLEMENT_DIRECTORY_PATH} className="mt-1 inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح فهرس مختبرات الإنتاج الإضافية</a>
          {localLabStarterOptions(localLabs).length > 0 && <a href="/start#start-local-lab" className="mt-2 inline-flex min-h-[44px] items-center rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">أول تجربة؟ اختَر مختبرًا صغيرًا حسب الأداة اللي عندك</a>}
          <nav aria-label="اختَر بيئة المختبر" className="mt-3 flex flex-wrap gap-2">
            {runtimeGroups.map(group => <a key={group.id} href={`#learn-lab-runtime-${group.id}`} className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[var(--border-color)] px-3 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><bdi dir="ltr">{group.label}</bdi> ({group.members.length})</a>)}
          </nav>
          <p className="mt-2 text-xs leading-6 text-[var(--text-muted)]">الفهرس ما بفحص جهازك تلقائيًا. أوامر الإصدارات للقراءة فقط؛ شغّل المناسب بنفسك وقارن بمتطلبات البطاقة. إذا الأداة مش موجودة، اختَر مختبرًا ثانيًا أو اقرأ الشرح وسجّل «لم يُنفّذ».</p>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">عندك مشكلة محددة؟ اختَر سؤالًا من ({startingQuestions.length})</summary>
            <p className="border-t border-[var(--border-color)] pt-2 text-xs leading-6 text-[var(--text-muted)]">هاي اقتراحات بداية، مش كل المختبرات. الرابط بيوصلك للبطاقة أولًا حتى تعرف بيئة التشغيل وحدود الدليل؛ ما بيفحص جهازك أو يشغّل الكود.</p>
            <nav aria-label="اختَر المختبر من المشكلة" className="space-y-3 py-3">
              {questionGroups.map(group => <section key={group.id} aria-labelledby={`learn-lab-question-${group.id}`}>
                <h3 id={`learn-lab-question-${group.id}`} className="mb-2 text-sm font-black text-[var(--text-main)]">{group.label} ({group.members.length})</h3>
                <div className="grid gap-2 sm:grid-cols-2">
                  {group.members.map(({ question, lab }) => <a key={lab.slug} href={`#${localLabDirectoryLinkId(lab.slug)}`} className="flex min-h-[44px] min-w-0 items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={question} /></span></a>)}
                </div>
              </section>)}
            </nav>
          </details>
          <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
            <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">بتعرف رقم الموضوع؟ اختَر من ({numberedLabs.length}) مختبر</summary>
            <p className="border-t border-[var(--border-color)] pt-2 text-xs leading-6 text-[var(--text-muted)]">أرقام المواضيع الأساسية، وليست أرقام محاضرات الإنتاج. فقط المواضيع التي لها مختبر في هذا الفهرس. افتح البطاقة أولًا لمعرفة الأداة المطلوبة وحدود الدليل.</p>
            <nav aria-label="اختَر المختبر حسب رقم الموضوع" className="grid gap-2 py-3 sm:grid-cols-2 lg:grid-cols-3">
              {numberedLabs.map(lab => <a key={lab.slug} href={`#${localLabDirectoryLinkId(lab.slug)}`} className="flex min-h-[44px] min-w-0 items-baseline gap-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-sm font-bold leading-6 text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><span className="shrink-0"><span className="sr-only">الموضوع </span><bdi dir="ltr" className="font-mono">{lab.number}</bdi></span><span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={lab.name} /></span></a>)}
            </nav>
          </details>
          {runtimeGroups.map(group => <section key={group.id} aria-labelledby={`learn-lab-runtime-${group.id}`} className="mt-4 rounded-xl border border-[var(--border-color)] p-2 sm:p-3">
            <h3 id={`learn-lab-runtime-${group.id}`} tabIndex={-1} className="scroll-mt-28 text-sm font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><bdi dir="ltr">{group.label}</bdi> ({group.members.length})</h3>
            <p className="mt-1 text-xs leading-6 text-[var(--text-muted)]">{group.note}</p>
            {group.commands.length > 0 ? <details className="mt-2 rounded-lg border border-[var(--border-color)] px-2">
              <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">كيف أتأكّد من أدوات <bdi dir="ltr">{group.label}</bdi>؟</summary>
              <p className="text-xs leading-6 text-[var(--text-muted)]">{LAB_RUNTIME_READINESS_HELP}</p>
              <pre dir="ltr" tabIndex={0} aria-label={`أوامر التحقق من ${group.label}`} className="my-2 whitespace-pre-wrap text-left text-sm leading-6 [overflow-wrap:anywhere]">{group.commands.join('\n')}</pre>
              {hasPythonAssertModeCheck(group.commands) && <div data-python-assert-mode-help className="mb-2 rounded-lg border border-[var(--border-color)] p-2 text-sm leading-7">
                <p><BidiText text={PYTHON_ASSERT_MODE_HELP} /></p>
                <a href="/faq#faq-question-python-checks-not-run" className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شو أعمل إذا ظهر <bdi dir="ltr">Checks not run</bdi>؟</a>
              </div>}
              <div className="mb-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-7" data-runtime-readiness-example={group.id}>
                <p><strong>مثال افتراضي:</strong> <bdi dir="auto" className="block [overflow-wrap:anywhere]">{group.readiness.observation}</bdi></p>
                <p className="mt-1"><strong>شو تسجّل؟</strong> <BidiText text={group.readiness.decision} /></p>
              </div>
            </details> : <div className="mt-2 rounded-lg border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 text-sm leading-7" data-runtime-readiness-example={group.id}>
              <p><strong>مثال افتراضي:</strong> {group.readiness.observation}</p>
              <p className="mt-1"><strong>شو تسجّل؟</strong> {group.readiness.decision}</p>
            </div>}
            <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.members.map(lab => {
              const topic = topicBySlug.get(lab.slug);
              if (!topic) throw new Error(`Unknown local-lab topic: ${lab.slug}`);
              const scope = `learn-lab-scope-${topic.number}`;
              const file = labFiles.get(lab.slug);
              const pack = sourcePacks.get(lab.slug);
              return <li key={lab.anchor} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-2 sm:p-3">
                <a id={localLabDirectoryLinkId(lab.slug)} href={`/learn/${topic.slug}#${lab.anchor}`} aria-describedby={scope}
                  className="flex min-h-[44px] min-w-0 scroll-mt-28 items-baseline gap-2 rounded-lg px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 target:outline-2 target:outline-offset-2 target:outline-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                  <span className="shrink-0"><span className="sr-only">الموضوع </span><bdi dir="ltr" className="font-mono">{topic.number}</bdi></span>
                  <span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={lab.name} /></span>
                </a>
                <div id={scope} className="space-y-1 sm:px-1 text-xs leading-6 text-[var(--text-muted)]">
                  <p><strong className="text-[var(--text-main)]">البيئة:</strong> <bdi dir="ltr" className="[overflow-wrap:anywhere]">{lab.runtime}</bdi></p>
                  <p><strong className="text-[var(--text-main)]">شو تقيس:</strong> {lab.evidence}</p>
                  <p><strong className="text-[var(--text-main)]">حدود الدليل:</strong> {lab.limit}</p>
                  <LabFileAvailability filename={file?.anchor === lab.anchor ? file.filename : undefined} packName={pack?.anchor === lab.anchor ? pack.filename : undefined} />
                </div>
              </li>;
            })}
            </ul>
            {group.id==='python'&&pythonDataPracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{pythonDataPracticeCount} تجارب إضافية عن التقريب والنصوص وCSV والتحقق قبل الربط وحدود المهام ونتائج الأوامر ومحتوى الحزم، بمكتبات Python القياسية فقط. أمثلة اصطناعية للنسخ من الشرح وليست ضمن عدّاد المختبرات الأساسية.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+PYTHON_DATA_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{PYTHON_DATA_PRACTICE_LINK}</a>
            </div>}
            {group.id==='python'&&sqlitePracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{sqlitePracticeCount} تجارب إضافية عن قيود العلاقات وسلامة الكتابة وصحة التقارير باستخدام Python وsqlite3 فقط؛ راجع البطاقة لمعرفة الذاكرة أو الملفات المؤقتة. انسخ الكود من الشرح، ولا تزيد عدّاد المختبرات الأساسية.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+SQLITE_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{SQLITE_PRACTICE_LINK}</a>
            </div>}
            {group.id==='python'&&cachePracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{cachePracticeCount} تجارب Cache والصلاحيات باستخدام Python القياسي فقط، دون تثبيت Redis. انسخ الكود من الشرح ولا تعتبرها تشغيلًا حقيقيًا للخدمة أو زيادة في عدّاد المختبرات الأساسية.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+CACHE_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{CACHE_PRACTICE_LINK}</a>
            </div>}
            {group.id==='framework'&&frameworkPracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{frameworkPracticeCount} تجارب إضافية من الشرح عن الحفظ والتعديل ودورة حياة الطلب وصلاحية الإجراء؛ منفصلة عن بطاقات المختبرات الأساسية أعلاه.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+FRAMEWORK_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{FRAMEWORK_PRACTICE_LINK}</a>
            </div>}
            {group.id==='node'&&postgresPracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{postgresPracticeCount} تجارب PostgreSQL إضافية عبر PGlite، تحتاج Node.js 24 وحزمة npm منفصلة؛ لا تحتاج خادمًا أو اتصالًا بقاعدة مشروع. انسخ الكود من شرحها، لا تزيد عدّاد المختبرات الأساسية.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+POSTGRES_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{POSTGRES_PRACTICE_LINK}</a>
            </div>}
            {group.id==='node'&&nodePracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{nodePracticeCount} تجارب إضافية عن JSON وردود HTTP وحالة الجلسة والاختبارات. بعضها Node.js وحده وبعضها يحتاج Playwright وChromium؛ بطاقة المثال تحدد البيئة. انسخ الكود من الشرح، ولا تزيد عدّاد المختبرات الأساسية.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+NODE_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{NODE_PRACTICE_LINK}</a>
            </div>}
            {group.id==='node'&&typescriptPracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{typescriptPracticeCount} تجارب TypeScript إضافية تحتاج مترجم TypeScript محليًا إلى جانب Node.js؛ افصل نتيجة الترجمة عن التشغيل. ليست ملفات تنزيل مستقلة ولا تزيد عدّاد المختبرات الأساسية.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+TYPESCRIPT_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{TYPESCRIPT_PRACTICE_LINK}</a>
            </div>}
            {group.id==='bash'&&gitPracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{gitPracticeCount} تجارب Git إضافية لمراجعة الفروع والوكلاء والتسليم تحتاج Python 3.11+ وGit 2.32+. أمثلة في مجلدات مؤقتة للنسخ من الشرح، ليست ضمن عدّاد المختبرات الأساسية.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+GIT_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{GIT_PRACTICE_LINK}</a>
            </div>}
            {group.id==='browser'&&browserPracticeCount>0&&<div className="mt-3 rounded-lg border border-[var(--border-color)] p-2 text-xs leading-6 text-[var(--text-muted)]">
              <p>{browserPracticeCount} تجربة إضافية عن التركيز والحقول والتحديد وعرض التصميم. انسخ الكود من الشرح؛ هذه ليست ملفات تنزيل مستقلة ولا تزيد عدّاد المختبرات الأساسية.</p>
              <a href={EXAMPLE_DIRECTORY_PATH+'#'+BROWSER_PRACTICE_ID} className="inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{BROWSER_PRACTICE_LINK}</a>
            </div>}
            <a href="#learn-local-labs" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختيار البيئة</a>
          </section>)}
          <p className="mt-3 text-xs leading-6 text-[var(--text-muted)]">بعد التشغيل سجّل المخرجات اللي ظهرت عندك. نجاح كود التدريب لا يعني أنك اختبرت مشروعك الحقيقي. من نهاية كل مختبر بتقدر تنزّل القالب مباشرة أو ترجع لنفس بطاقته هون عند الاتصال.</p>
          <aside aria-labelledby="learn-local-lab-log-title" className="mt-4 rounded-xl border border-[var(--border-color)] p-3">
            <h3 id="learn-local-lab-log-title" tabIndex={-1} className="scroll-mt-28 rounded-md text-sm font-bold text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">سجّل دليل مختبر واحد</h3>
            <p id="learn-local-lab-log-help" className="mt-1 text-xs leading-6 text-[var(--text-muted)]">ملف تدريب فارغ للتوقعات والمخرجات الفعلية والحدود. نزّل نسخة لكل تجربة واحتفظ بالسابقة عند إعادة المحاولة. مش تقرير مشروعك الحقيقي ومش سجل محفوظ في الموقع.</p>
            <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(LOCAL_LAB_LOG)}`} download={LOCAL_LAB_LOG_FILENAME}
              aria-label={`تنزيل سجل المختبر الفارغ: ${LOCAL_LAB_LOG_FILENAME}`} aria-describedby="learn-local-lab-log-help"
              className="mt-1 inline-flex min-h-[44px] items-center gap-2 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
              نزّل سجل المختبر الفارغ <bdi dir="ltr" className="[overflow-wrap:anywhere]"><code>{LOCAL_LAB_LOG_FILENAME}</code></bdi>
            </a>
            <details className="mt-2 rounded-lg border border-[var(--border-color)] px-3">
              <summary className="min-h-[44px] cursor-pointer py-2 text-sm font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">اقرأ القالب قبل التنزيل</summary>
              <pre dir="auto" tabIndex={0} aria-label="نص سجل المختبر الفارغ" className="mb-3 whitespace-pre-wrap [overflow-wrap:anywhere] text-xs leading-6">{LOCAL_LAB_LOG}</pre>
            </details>
            <details className="mt-3 min-w-0 border-t border-[var(--border-color)] pt-1">
              <summary id="learn-quantity-evidence" className="min-h-[44px] scroll-mt-28 cursor-pointer rounded-md py-2 text-sm font-bold text-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">شوف سجلًا معبّأ من تشغيل تدريبي فعلي (الموضوع 38)</summary>
              <div className="space-y-3 text-sm leading-7 text-[var(--text-muted)]">
                <p>{QUANTITY_LAB_EVIDENCE.scope}</p>
                <a href={`/learn/${QUANTITY_LAB_EVIDENCE.slug}#${QUANTITY_LAB_EVIDENCE.anchor}`} className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح المختبر المرجعي: <bdi dir="ltr">{QUANTITY_LAB_EVIDENCE.filename}</bdi></a>
                <div className="rounded-lg border border-[var(--border-color)] p-2">
                  <h4 className="font-bold text-[var(--text-main)]">قبل التشغيل</h4>
                  <p>{QUANTITY_LAB_EVIDENCE.inputs}</p>
                  <p>{QUANTITY_LAB_EVIDENCE.expected}</p>
                  <p><bdi dir="ltr" className="block [overflow-wrap:anywhere]">{QUANTITY_LAB_EVIDENCE.time}</bdi><bdi dir="ltr" className="block [overflow-wrap:anywhere]">{QUANTITY_LAB_EVIDENCE.runtime}</bdi></p>
                  <p>الأمر: <bdi dir="ltr" className="block font-mono [overflow-wrap:anywhere]">{QUANTITY_LAB_EVIDENCE.command}</bdi></p>
                  <p>بصمة المصدر <bdi dir="ltr">SHA-256</bdi>: <bdi dir="ltr" className="block font-mono text-xs [overflow-wrap:anywhere]">{QUANTITY_LAB_EVIDENCE.sourceSha256}</bdi></p>
                  <p>{QUANTITY_LAB_EVIDENCE.hashHelp}</p>
                  <pre dir="ltr" tabIndex={0} aria-label="أمر التحقق من بصمة المصدر" className="my-2 max-w-full whitespace-pre-wrap rounded-md bg-[var(--bg-card-subtle)] p-2 text-left text-xs leading-6 [overflow-wrap:anywhere]">{QUANTITY_LAB_EVIDENCE.hashCommand}</pre>
                </div>
                <div className="rounded-lg border border-[var(--border-color)] p-2">
                  <h4 className="font-bold text-[var(--text-main)]">بعد التشغيل: المخرجات المرصودة</h4>
                  <pre dir="ltr" tabIndex={0} aria-label="المخرجات المرصودة من تشغيل المرجع" className="my-2 whitespace-pre-wrap rounded-md bg-[var(--bg-card-subtle)] p-2 text-left text-xs leading-6 [overflow-wrap:anywhere]">{QUANTITY_LAB_EVIDENCE.observed}</pre>
                  <p>{QUANTITY_LAB_EVIDENCE.result}</p>
                  <p>بصمة سجل المخرجات <bdi dir="ltr">SHA-256</bdi>: <bdi dir="ltr" className="block font-mono text-xs [overflow-wrap:anywhere]">{QUANTITY_LAB_EVIDENCE.outputSha256}</bdi></p>
                </div>
                <div role="group" aria-label="مرجع التشغيل السابق" className="rounded-lg border border-[var(--border-color)] p-2">
                  <p className="font-bold text-[var(--text-main)]">مرجع سابق مستقل</p>
                  <p>{QUANTITY_LAB_PREVIOUS_REFERENCE.note}</p>
                  <p><bdi dir="ltr" className="block [overflow-wrap:anywhere]">{QUANTITY_LAB_PREVIOUS_REFERENCE.time}</bdi><bdi dir="ltr" className="block [overflow-wrap:anywhere]">{QUANTITY_LAB_PREVIOUS_REFERENCE.runtime}</bdi></p>
                  <p>بصمة المصدر السابق <bdi dir="ltr">SHA-256</bdi>: <bdi dir="ltr" className="block font-mono text-xs [overflow-wrap:anywhere]">{QUANTITY_LAB_PREVIOUS_REFERENCE.sourceSha256}</bdi></p>
                  <p>بصمة المخرجات السابقة: <bdi dir="ltr" className="block font-mono text-xs [overflow-wrap:anywhere]">{QUANTITY_LAB_PREVIOUS_REFERENCE.outputSha256}</bdi></p>
                </div>
                <div dangerouslySetInnerHTML={{ __html: renderQuantityModeReference('reader') }} />
                <p><strong className="text-[var(--text-main)]">الحدود:</strong> {QUANTITY_LAB_EVIDENCE.limit}</p>
                <p>{QUANTITY_LAB_EVIDENCE.next}</p>
                <div role="group" aria-label="ربط سجل التدريب بمعايير التقييم" className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] p-2">
                  <p className="font-bold text-[var(--text-main)]">{QUANTITY_RUBRIC_BRIDGE.heading}</p>
                  {QUANTITY_RUBRIC_BRIDGE.paragraphs.map(paragraph => <p key={paragraph} className="mt-2">{quantityRubricParts(paragraph).map((part,index) => part.technical ? <bdi key={index} dir="ltr" className="font-mono text-xs [overflow-wrap:anywhere]">{part.text}</bdi> : part.text)}</p>)}
                  <a href={`/learn/${QUANTITY_LAB_EVIDENCE.slug}#${READER_ANCHORS.rubric}`} className="inline-flex min-h-[44px] items-center rounded-md px-1 font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح معايير الدرس والورقة الفارغة</a>
                </div>
              </div>
            </details>
          </aside>
          <a href="#learn-local-labs-jump" className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصار المختبرات</a>
          <a href={`#${LAB_EVIDENCE_ACTIVITY_ID}`} className="mt-1 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جرّب مزاد الدليل: ثلاث جولات مراجعة</a>
          <a id="learn-agent-task-jump" href={`#${AGENT_TASK_REVIEW_ID}`} className="mt-1 inline-flex min-h-[44px] scroll-mt-28 items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">جرّب مراجعة مهمة وكيل كاملة</a>
        </section>

        {diagramDirectoryCards.length > 0 && <section aria-labelledby="learn-diagram-sources" className="mb-8 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 sm:p-5">
          <h2 id="learn-diagram-sources" tabIndex={-1} className="scroll-mt-28 rounded-md text-lg font-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{diagramSources.length ? `تمارين مصادر المخططات (${diagramSources.length})` : 'مصادر مخططات من دروس أخرى'}</h2>
          <p className="mt-1 text-sm leading-7 text-[var(--text-muted)]">التمارين المستقلة منفصلة عن فهرس المختبرات البرمجية. {relatedDiagramSources.length > 0 && 'وفي آخر الفهرس مصادر مرتبطة بدروس أخرى؛ لا تضيف مختبرًا برمجيًا جديدًا. '}افتح الشرح أولًا أو نزّل مصدرًا نصيًا مستقلًا؛ لا يوجد محرك تصيير مرفق بهذه الملفات. إذا تعذّر التصيير، راجع النص وسجّل «لم يُنفّذ». لا ترفع مخطط مشروع خاص لمحرر خارجي دون إذن.</p>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {diagramDirectoryCards.map(exercise => <li key={exercise.slug} className="min-w-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] p-3">
              {relatedDiagramSources.includes(exercise) && <p className="mb-1 px-1 text-xs font-bold text-[var(--text-muted)]">مصدر إضافي · ليس تمرينًا مستقلًا جديدًا</p>}
              <a href={`/learn/${exercise.slug}#${exercise.anchor}`} aria-describedby={`learn-diagram-scope-${exercise.number}`} className="flex min-h-[44px] items-baseline gap-2 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                <span className="shrink-0"><span className="sr-only">الموضوع </span><bdi dir="ltr">{exercise.number}</bdi></span><span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={exercise.name} /></span>
              </a>
              <div id={`learn-diagram-scope-${exercise.number}`} className="space-y-1 text-xs leading-6 text-[var(--text-muted)]">
                <p><strong>الصيغة:</strong> <bdi dir="ltr">{exercise.runtime}</bdi></p>
                <p>{exercise.evidence}</p><p>{exercise.limit}</p>
              </div>
              <ul className="mt-2 grid gap-1">
                {exercise.files.map(file => <li key={file.filename}><a href={file.dataUrl} download={file.filename} aria-label={`${relatedDiagramSources.includes(exercise) ? 'تنزيل المصدر المرتبط' : 'تنزيل مصدر التمرين'}: ${file.filename}`} className="inline-flex min-h-[44px] max-w-full items-center gap-1 rounded-md px-1 text-sm font-bold text-[var(--primary)] underline [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">نزّل <bdi dir="ltr">{file.filename}</bdi></a></li>)}
              </ul>
            </li>)}
          </ul>
          <a href="#learn-diagram-sources-jump" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصار مصادر المخططات</a>
        </section>}

        <AgentTaskReview />
        <LabEvidenceAuction />

        {/* The 6 Stages Grid */}
        <section aria-label="المراحل الست للمسار">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 id="learn-stage-index" tabIndex={-1} className="scroll-mt-28 rounded-md text-xl font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)] sm:text-2xl">
                المراحل التعليمية الست بالترتيب
              </h2>
              <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1">
                تدرج هندسي منطقي من الفكرة حتى إطلاق المنتج وتسليمه.
              </p>
            </div>
          </div>

          <nav aria-label="اختصارات المراحل الست" className="learn-overview-responsive-cards mb-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {stages.map((stage) => <a key={stage.overviewId} id={`learn-stage-shortcut-${stage.stageNumber}`} href={`#${stage.overviewId}`} className="inline-flex min-h-[44px] scroll-mt-28 items-center gap-1.5 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-bold hover:border-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"><bdi dir="ltr" className="font-mono text-[var(--primary)]">{stage.stageNumber}</bdi> {stage.shortTitle}</a>)}
          </nav>
          <a href={`#${CORE_TOPIC_NUMBER_INDEX_OPEN_ID}`} className="mb-5 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">انتقل لفهرس أرقام المواضيع</a>
          <a href="#learn-quick-stage" className="mb-5 ms-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصار المراحل أعلى الصفحة</a>
          <div className="space-y-6">
            {stages.map((stage) => {
              const resource = stageWorkingResources[stage.stageNumber];
              const stageTopics = stage.groups.flatMap(group => group.topicSlugs).map(slug => {
                const topic = topicBySlug.get(slug);
                if (!topic) throw new Error(`Unknown topic in stage overview: ${slug}`);
                return topic;
              });
              return (
                <article 
                  key={stage.stageNumber}
                  className="rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-8 hover:border-[var(--primary-border)] transition-colors shadow-xs"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    {/* Header: Number, Icon, Title, Duration */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-[var(--primary)] text-white font-mono text-sm font-black">
                          {stage.stageNumber}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[var(--bg-card-subtle)] text-[var(--primary)] border border-[var(--border-color)]">
                          المواضيع <bdi dir="ltr">{stage.firstTopic.number}–{stage.lastTopic.number}</bdi>
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] font-semibold">
                          <Clock className="w-3.5 h-3.5" />
                          <span>المدة التقديرية: {stage.duration}</span>
                        </span>
                      </div>

                      <h3 id={stage.overviewId} tabIndex={-1} className="mb-3 scroll-mt-28 text-lg font-black text-[var(--text-main)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--focus-ring)] sm:text-xl">
                        {stage.title}
                      </h3>

                      <p className="text-xs sm:text-sm leading-6 sm:leading-7 text-[var(--text-muted)] mb-5">
                        {stage.goal}
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[var(--border-color)]/70">
                        {/* What You Learn */}
                        <div className="rounded-2xl bg-[var(--bg-body)]/60 border border-[var(--border-color)] p-4 sm:p-5">
                          <h4 className="text-xs sm:text-sm font-black text-[var(--text-main)] mb-3 flex items-center gap-2">
                            <BookOpen className="w-4 h-4 text-[var(--primary)]" />
                            <span>ما ستتعلمه في هذه المرحلة:</span>
                          </h4>
                          <ul className="space-y-2 text-xs leading-6 text-[var(--text-muted)]">
                            {stage.whatYouLearn.map((item, i) => (
                              <li key={i} className="flex items-start gap-2">
                                <span className="text-[var(--primary)] font-bold mt-0.5 shrink-0">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Tangible Deliverables */}
                        <div className="rounded-2xl bg-[var(--bg-body)]/60 border border-[var(--border-color)] p-4 sm:p-5 flex flex-col justify-between">
                          <div>
                            <h4 className="text-xs sm:text-sm font-black text-[var(--text-main)] mb-3 flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                              <span>مخرجات تبنيها في مشروعك:</span>
                            </h4>
                            <ul className="space-y-2 text-xs leading-6 text-[var(--text-muted)]">
                              {stage.deliverables.map((item, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <span className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5 shrink-0">✓</span>
                                  <StageDeliverable text={item} />
                                </li>
                              ))}
                            </ul>
                          </div>

                          {resource && <div className="mt-3 border-t border-[var(--border-color)]/60 pt-2">
                            <p id={`${stage.overviewId}-resource-help`} className="text-xs leading-6 text-[var(--text-muted)]">{resource.detail}</p>
                            <a href={resource.href} aria-describedby={`${stage.overviewId}-resource-help`} className="inline-flex min-h-[44px] items-center rounded-lg px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">{resource.action}</a>
                          </div>}
                          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-color)]/60 pt-3">
                            <span className="text-[11px] text-[var(--text-muted)]">
                              أول موضوع: <bdi dir="ltr">{stage.firstTopic.number}</bdi> <strong className="text-[var(--text-main)]">{stage.startTopicTitle}</strong>
                            </span>
                            <Link
                              href={`/learn/${stage.startSlug}`}
                              aria-label={`افتح الموضوع ${stage.firstTopic.number}: ${stage.startTopicTitle}`}
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg text-xs font-bold text-[var(--primary)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
                            >
                              <span>افتح الموضوع</span>
                              <ArrowLeft className="w-3.5 h-3.5" />
                            </Link>
                            <a href={stage.projectPathHref} aria-label={`افتح بداية المرحلة في الخارطة: ${stage.shortTitle}`} className="inline-flex min-h-[44px] items-center rounded-lg px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح بداية المرحلة في الخارطة</a>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <details className="mt-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
                    <summary className="min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      مجموعات «{stage.shortTitle}» ({stage.groups.length})
                    </summary>
                    <ul className="grid gap-2 border-t border-[var(--border-color)] py-3 sm:grid-cols-2">
                      {stage.groups.map(group => <li key={group.id} className="min-w-0">
                        <a href={`/start#${projectGroupAnchor(group.id)}`} className="flex min-h-[44px] items-center gap-2 rounded-md px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                          <bdi dir="ltr" className="shrink-0 font-mono text-xs">{group.number}</bdi>
                          <span className="min-w-0 [overflow-wrap:anywhere]"><BidiText text={group.titleAr} /></span>
                        </a>
                      </li>)}
                    </ul>
                  </details>
                  <details className="mt-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card-subtle)] px-3">
                    <summary id={stageTopicListAnchor(stage.stageNumber)} className="scroll-mt-28 min-h-[44px] cursor-pointer rounded-md py-2 text-sm font-bold leading-6 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                      كل دروس «{stage.shortTitle}» ({stageTopics.length})
                    </summary>
                    <nav aria-label={`دروس مرحلة ${stage.shortTitle}`} className="border-t border-[var(--border-color)] py-3">
                      <p className="px-2 pb-2 text-xs leading-6 text-[var(--text-muted)]">اختَر درسًا من هذه المرحلة مباشرة، بدون ما تبدأ من أولها.</p>
                      <ol className="grid gap-1 sm:grid-cols-2">
                        {stageTopics.map(topic => <li key={topic.slug} className="min-w-0">
                          <Link id={stageTopicAnchor(topic.slug)} href={`/learn/${topic.slug}`} prefetch={false} className="group flex min-h-[44px] scroll-mt-28 items-baseline gap-2 rounded-md px-2 py-1.5 text-sm font-bold text-[var(--primary)] underline-offset-4 hover:underline target:bg-[var(--bg-surface)] target:outline-2 target:outline-offset-2 target:outline-[var(--primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">
                            <span className="sr-only">موضوع </span><bdi dir="ltr" className="shrink-0 font-mono text-xs">{topic.number}</bdi>
                            <span className="min-w-0 self-center [overflow-wrap:anywhere]">
                              <BidiText text={topic.title} />
                              <span className="mt-1 hidden w-fit rounded-md border border-[var(--border-color)] px-1.5 text-xs leading-5 text-[var(--text-main)] group-target:block">موضع الرابط في الفهرس</span>
                            </span>
                          </Link>
                        </li>)}
                      </ol>
                      <a href={`#${stage.overviewId}`} className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-2 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لبداية المرحلة</a>
                    </nav>
                  </details>
                  <a href={`#learn-stage-shortcut-${stage.stageNumber}`} className="mt-3 inline-flex min-h-[44px] items-center rounded-md px-1 text-xs font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">ارجع لاختصارات المراحل</a>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="learn-production-bridge" className="mt-10 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <h2 id="learn-production-bridge" className="text-lg font-black">عندك ميزة جاهزة للفحص؟</h2>
          <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--text-muted)]">خُد رحلة واحدة من نفس مشروعك للمحاضرة ١٤. مثلًا: جرّب حفظ واجب تجريبي وقارن اللي ظهر في الشاشة باللي رجع من الخادم. إذا اللي عندك مواصفة وخطة بس، راجع ارتباط المتطلب بمهمة التنفيذ وسجّل فحص الربط «لم يُنفّذ».</p>
          <a href="/learn/production/14#lesson-entry" className="mt-2 inline-flex min-h-[44px] items-center rounded-md px-1 text-sm font-bold text-[var(--primary)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]">افتح نقطة بداية المحاضرة ١٤</a>
        </section>

        {/* Footer Navigation CTA */}
        <div className="mt-12 rounded-3xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-6 sm:p-8 text-center">
          <h3 className="text-lg sm:text-xl font-black text-[var(--text-main)] mb-2">
            جاهز لبدء رحلتك الهندسية؟
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)] max-w-xl mx-auto mb-6 leading-relaxed">
            لا تحتاج لخبرة سابقة في وكلاء الذكاء الاصطناعي. ابدأ بالموضوع الأول وطبّق خطوة بخطوة مع نموذج مشروعك الخاص.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/learn/project-idea-mvp"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl px-6 py-3 bg-[var(--action-bg)] text-[var(--action-text)] text-xs sm:text-sm font-black shadow-sm hover:bg-[var(--action-bg-hover)] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <span>ابدأ الآن بالموضوع الأول (Topic 01)</span>
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <Link
              href="/#topics"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl px-6 py-3 border border-[var(--border-color)] bg-[var(--bg-card-subtle)] text-[var(--text-main)] text-xs sm:text-sm font-bold hover:bg-[var(--border-color)] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]"
            >
              <span>استعرض كافة المواضيع الـ 58</span>
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
}
