import {BORROWHUB_ACCEPTANCE_PACK_RESOURCE,scenarioAcceptancePack} from "@/src/app/borrowhub/scenarioDraft";
import {ACCEPTANCE_SCENARIOS} from "@/src/app/borrowhub/scenarioLab";
import { MODEL_COMPARISON_MATERIALS, MODEL_COMPARISON_RESOURCES } from '@/src/data/modelComparisonMaterials';
import { PRODUCTION_CSV_GUIDE_PATH, PRODUCTION_CSV_GUIDE_TITLE, PRODUCTION_CSV_SAMPLES, PRODUCTION_CSV_SAMPLE_RESOURCES } from '@/src/data/productionCsvSamples';
import { renderProductionCsvGuide } from './productionCsvGuide';
import { rubricPrintSheet } from './rubricPrintSheet';
import { rubricEvidenceWorksheet } from './rubricEvidenceWorksheet';
import { RUBRIC_WORKSHEET_INDEX_PATH, rubricWorksheetEntryId, renderArchiveRubricWorksheetIndex } from './archiveRubricWorksheetIndex';
import { ARCHIVE_EXAMPLE_DIRECTORY_PATH, archiveExampleDirectoryInventory, renderArchiveExampleDirectory } from './archiveExampleDirectory';
import { exampleDirectory, exampleDirectoryTopicId } from './exampleDirectory';
import { pythonDataPracticeExamples, PYTHON_DATA_PRACTICE_CANDIDATES, PYTHON_DATA_PRACTICE_ID, PYTHON_DATA_PRACTICE_LINK, PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID } from './pythonDataPracticeExamples';
import { sqlitePracticeExamples, SQLITE_PRACTICE_CANDIDATES, SQLITE_PRACTICE_ID, SQLITE_PRACTICE_LINK, SQLITE_PRACTICE_ARCHIVE_ENTRY_ID } from './sqlitePracticeExamples';
import { frameworkPracticeExamples, FRAMEWORK_PRACTICE_CANDIDATES, FRAMEWORK_PRACTICE_ID, FRAMEWORK_PRACTICE_LINK } from './frameworkPracticeExamples';
import { postgresPracticeExamples, POSTGRES_PRACTICE_CANDIDATES, POSTGRES_PRACTICE_ID, POSTGRES_PRACTICE_LINK } from './postgresPracticeExamples';
import {cachePracticeExamples,CACHE_PRACTICE_CANDIDATES,CACHE_PRACTICE_ID,CACHE_PRACTICE_LINK,CACHE_PRACTICE_ARCHIVE_ENTRY_ID} from './cachePracticeExamples';
import {typescriptPracticeExamples,TYPESCRIPT_PRACTICE_CANDIDATES,TYPESCRIPT_PRACTICE_ID,TYPESCRIPT_PRACTICE_LINK,TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID} from './typescriptPracticeExamples';
import { nodePracticeExamples, NODE_PRACTICE_CANDIDATES, NODE_PRACTICE_ID, NODE_PRACTICE_LINK } from './nodePracticeExamples';
import {gitPracticeExamples,GIT_PRACTICE_CANDIDATES,GIT_PRACTICE_ID,GIT_PRACTICE_LINK,GIT_PRACTICE_ARCHIVE_ENTRY_ID} from './gitPracticeExamples';
import { browserPracticeExamples, BROWSER_PRACTICE_CANDIDATES, BROWSER_PRACTICE_ID, BROWSER_PRACTICE_LINK } from './browserPracticeExamples';
import { PROMPT_DOCUMENT_INDEX_PATH, archivePromptDocumentInventory, promptDocumentGroupId, renderArchivePromptDocuments } from './archivePromptDocuments';
import { topicPromptRelations, type TopicPromptFileReference } from './topicPromptRelations';
import { promptInputDestination } from '@/src/data/promptInputRoutes';
import { promptOutputDestination } from '@/src/data/promptOutputRoutes';
import { referencePromptRouteForOutline } from '@/src/data/referencePromptRoutes';
import { renderQuantityEvidence } from './quantityEvidenceMarkup';
import { QUANTITY_LAB_EVIDENCE } from '@/src/data/quantityLabEvidence';
import { LOCAL_LAB_LOG_RESOURCE } from '@/src/data/sharedTrainingResources';
import { COURSE_NEXT_ACTION_RESOURCE, COURSE_NEXT_ACTION_TEXT, COURSE_NEXT_ACTION_READER_ID } from '@/src/data/courseNextAction';
import { outputReviewUses } from './outputReviewUses';
import { prerequisiteDocumentReferences } from './prerequisiteDocuments';
import { prerequisiteReferences } from './prerequisiteReferences';
import { TRAINING_FILE_INDEX_PATH, renderTrainingFileIndex, trainingFileEntryId, type TrainingFileIndexEntry, type SupplementalTrainingEntry } from './trainingFileIndex';
import { diagramDownloadFiles } from '@/src/data/diagramDownloadLookup';
import { PRODUCTION_SUPPLEMENT_READER_PATH, PRODUCTION_SUPPLEMENT_READER_RESOURCE, PRODUCTION_SUPPLEMENT_READER_ENTRIES, productionSupplementReaderAnchor, renderProductionSupplementReader } from './productionSupplementReader';
import { ARCHIVE_PRODUCTION_SUPPLEMENT_ID, PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES } from '@/src/data/productionSupplementDirectory';
import { PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS, PROMPT_ARCHIVE_KEEP_TEXT, PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS, PROMPT_ARCHIVE_RECORD_EVIDENCE, WORKSHOP_ARCHIVE_EXCLUSION, promptArchiveScope } from './promptArchiveScope';
import { AGENT_TASK_PRINT_FILENAME, renderAgentTaskPrintSheet } from './agentTaskPrintSheet';
import { getAllProposedGroups } from '@/src/lib/educationalRoadmap';
import { prepareStandaloneLessonMarkup, standaloneLessonCss } from '@/src/lib/standaloneLessonPresentation';
import { supplementalExampleSources, supplementalExampleSourcePath, supplementalExampleSetup } from '@/src/data/supplementalExampleSources';
import { LEARNER_EXPORT_READ_ONLY_NOTICE } from '@/src/lib/learningArchiveScope';
import { addSupplementalTrainingLogs, supplementalTrainingLogSections } from './supplementalTrainingLog';
import { exampleIndexHints, exampleIndexHintId, EXAMPLE_INDEX_HINT_LABELS, type ExampleFileKind } from './exampleIndexHints';
import { exampleNeighborNavigation } from './exampleNeighborNavigation';
import { authoredHeadingSections, focusReaderHeadings, supplementaryExampleEvidenceIds } from '@/src/lib/readerPlace';
import { normalizeTopicNumber } from '@/src/utils/searchUtils';
import { AUTHORED_PROJECT_DRAFTS, PROJECT_TEST_RESULTS_DRAFT } from '@/src/data/projectStarterDrafts';
import { formatPortfolioEvidenceSheet, PORTFOLIO_SHEET_FILENAME } from '@/src/data/productionTrack';
import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { AGENT_TASK_REVIEW_FILENAME, AGENT_TASK_REVIEW_TEXT, AGENT_TASK_STUDENT_FILENAME, AGENT_TASK_STUDENT_TEXT, AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT, hasAgentTaskReviewLabs, isAgentTaskReviewLab } from '@/src/data/agentTaskReview';
import { LAB_EVIDENCE_ACTIVITY_FILENAME, LAB_EVIDENCE_HOST_TEXT, LAB_EVIDENCE_STUDENT_FILENAME, LAB_EVIDENCE_STUDENT_TEXT, hasLabEvidenceRounds, labEvidenceRoundFor } from '@/src/data/labEvidenceActivity';
import { includedLocalLabs, LOCAL_LABS, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, LAB_RUNTIME_READINESS_HELP, PYTHON_ASSERT_MODE_HELP, hasPythonAssertModeCheck, LOCAL_LAB_BEFORE_RUN_GUIDE, LOCAL_LAB_AFTER_RUN_GUIDE, localLabRuntimeGroups, localLabStartingQuestions, localLabQuestionGroups, localLabsByTopicNumber, localLabStarterOptions } from '@/src/data/localLabs';
import { PRODUCTION_WORKSHEETS, TEST_EVIDENCE_WORKSHEET_ID } from '@/src/lib/productionAnchors';
import { archivePracticeSheet, renderArchivePracticeSheet } from '@/src/lib/archivePracticeSheet';
import { LAB_EVIDENCE_PRINT_FILENAME, renderLabEvidencePrintSheet } from '@/src/lib/labEvidencePrintSheet';
import type { PracticalAssessmentRecord, QuizAttemptRecord, TopicLearningContent } from '@/src/types/learning';
import type { TopicItem } from '@/src/types/topic';
import type { PromptCustomizationRecord, PromptCustomizationStorageStatus, PromptCustomizationExportEvidence } from '@/src/lib/promptCustomization';
import { promptSourceRevision } from '@/src/lib/promptCustomization';
import type { PromptLibraryRecord } from '@/src/lib/promptLibrary';
import type { DashboardChecklistSnapshot } from '@/src/lib/dashboardRecords';
import type { BadgeAwardEvent, BadgeAwardStorageStatus } from '@/src/lib/badgeAwards';
import { createStoredZip, type ZipArchiveFile } from '@/src/lib/zipArchive';
import { DIAGRAM_PERSPECTIVES, getTopicMermaidDiagram } from '@/src/utils/diagramEngine';
import { MERMAID_MEANING_TOPIC, MERMAID_MEANING_EXAMPLES, mermaidMeaningArchivePath, mermaidMeaningDataUrl } from '@/src/data/mermaidMeaningExamples';
import { PLANTUML_TRAINING_SOURCES, plantUmlSourceArchivePath, plantUmlSourceDataUrl } from '@/src/data/plantumlTrainingSources';
import { includedDiagramSourceExercises, includedRelatedDiagramSources } from '@/src/data/diagramSourceExercises';
import { standaloneBrowserLab, standaloneBrowserLabArchivePath } from '@/src/data/standaloneBrowserLabs';
import { standaloneComposeLab, standaloneComposeLabArchivePath, COMPOSE_LAB_SETUP } from '@/src/data/standaloneComposeLab';
import { buildLabSourcePack, buildLabSourcePackFiles, buildLabSourcePackArchiveRoot } from '@/src/data/buildLabSourcePacks';
import { standaloneFrameworkLab, standaloneFrameworkLabArchivePath, standaloneFrameworkLabSetup } from '@/src/data/standaloneFrameworkLabs';
import { standaloneBashLab, standaloneBashLabArchivePath, standaloneBashLabSetup } from '@/src/data/standaloneBashLabs';
import { standaloneNodeLab, standaloneNodeLabArchivePath, standaloneNodeLabSetup } from '@/src/data/standaloneNodeLabs';
import { standalonePythonLab, standalonePythonLabArchivePath, standalonePythonLabSetup } from '@/src/data/standalonePythonLabs';

export interface LearningExportSnapshot {
  schemaVersion: 1;
  generatedAt: string;
  scope: 'this-browser-and-device';
  storageStatus: {
    bookmarks: string;
    recentlyViewed: string;
    checklists: string;
    learningRecords: string;
    quizAttempts: string;
    practicalAssessments: string;
    badgeAwards: BadgeAwardStorageStatus;
    promptCustomizations: PromptCustomizationStorageStatus;
  };
  bookmarks: string[];
  recentlyViewed: string[];
  unresolvedBookmarks: string[];
  unresolvedRecentlyViewed: string[];
  checklistActivity: DashboardChecklistSnapshot;
  quizAttempts: QuizAttemptRecord[];
  practicalAssessments: PracticalAssessmentRecord[];
  badgeAwardEvents: BadgeAwardEvent[];
  promptCustomizations: Record<string, PromptCustomizationRecord>;
  promptCustomizationExportEvidence?: PromptCustomizationExportEvidence;
};

export interface ExportReferenceTemplate {
  name: string;
  fields: string;
  topic: string;
  input: string;
  output: string;
  lifecycle: string;
}

function safeFileSlug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'item';
}

function escapeHtmlAttribute(text: string) {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeHtmlText(text: string) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const draftReaderPath = 'resources/project-drafts/read.html';
const agentTaskReviewResource = { filename: AGENT_TASK_REVIEW_FILENAME, path: `resources/local-labs/${AGENT_TASK_REVIEW_FILENAME}` };
const agentTaskStudentResource = { filename: AGENT_TASK_STUDENT_FILENAME, path: `resources/local-labs/${AGENT_TASK_STUDENT_FILENAME}` };
const agentTaskPrintResource = { filename: AGENT_TASK_PRINT_FILENAME, path: `resources/local-labs/${AGENT_TASK_PRINT_FILENAME}` };
const agentTaskProjectResource = { filename: AGENT_TASK_PROJECT_FILENAME, path: `resources/local-labs/${AGENT_TASK_PROJECT_FILENAME}` };
const agentTaskReadmeLines = [
  '- مراجعة مهمة وكيل واحدة: شارك ورقة الطالب وحدها للأسئلة قبل الكشف في ' + agentTaskStudentResource.path + '. المفتاح المنفصل في ' + agentTaskReviewResource.path + '؛ الحزمة الكاملة تشمل المفتاح.',
  '- نسخة طالب للطباعة على A4، ثلاث صفحات للشواهد وصفحة للقرار، دون الإجابات: ' + agentTaskPrintResource.path + '.',
  '- قالب فارغ لمهمة مشروعك الفعلي، بدون بيانات الحالة أو نتائج مفترضة: ' + agentTaskProjectResource.path + '.',
];
const labEvidenceHostResource = { filename: LAB_EVIDENCE_ACTIVITY_FILENAME, path: `resources/local-labs/${LAB_EVIDENCE_ACTIVITY_FILENAME}` };
const labEvidenceStudentResource = { filename: LAB_EVIDENCE_STUDENT_FILENAME, path: `resources/local-labs/${LAB_EVIDENCE_STUDENT_FILENAME}` };
const labEvidencePrintResource = { filename: LAB_EVIDENCE_PRINT_FILENAME, path: `resources/local-labs/${LAB_EVIDENCE_PRINT_FILENAME}` };
const labEvidenceArchiveReadmeLines = [
  '- نشاط مزاد الدليل: ورقة الطالب بأسئلة وحقول فارغة بدون مفتاح الإجابة في ' + labEvidenceStudentResource.path + '. وزّع هذا الملف وحده إذا أردت تمرينًا قبل كشف الإجابات.',
  '- نسخة الطباعة للطالب في ' + labEvidencePrintResource.path + '؛ افتح HTML واختر طباعة A4، صفحة لكل جولة دون الإجابات.',
  '- بطاقة المدرب لمزاد الدليل منفصلة وتشمل مفتاح الإجابة في ' + labEvidenceHostResource.path + '. الحزمة الكاملة تضمّ الملفين، ونسخة الطباعة أيضًا.',
];
const localLabLogResource = { filename: LOCAL_LAB_LOG_RESOURCE.filename, path: LOCAL_LAB_LOG_RESOURCE.path };
type TrainingInventory = {
  coreExamples: number;
  coreStandaloneFiles: number;
  coreSourcePacks: number;
  coreExamplesWithoutSeparateDownload: number;
  productionSupplementFiles: number;
  productionWorksheetFiles: number;
  sharedTrainingLogFiles: number;
};

function trainingInventoryLines(inventory: TrainingInventory) {
  return [
    ['coreExamples', 'أمثلة المختبرات الأساسية المرفقة', inventory.coreExamples],
    ['coreStandaloneFiles', 'ملفات تدريب أساسية مستقلة', inventory.coreStandaloneFiles],
    ['coreSourcePacks', 'حزم مصادر تحتاج مشروع تدريب مهيأ', inventory.coreSourcePacks],
    ['coreExamplesWithoutSeparateDownload', 'أمثلة أساسية بدون ملف مستقل أو حزمة؛ راجع الشرح', inventory.coreExamplesWithoutSeparateDownload],
    ['productionSupplementFiles', 'ملفات مختبرات الإنتاج الإضافية', inventory.productionSupplementFiles],
    ['productionWorksheetFiles', 'قوالب محاضرات الإنتاج الفارغة', inventory.productionWorksheetFiles],
    ['sharedTrainingLogFiles', 'سجل تدريب فارغ مشترك', inventory.sharedTrainingLogFiles],
  ] as const;
}

const trainingInventoryNote = 'الملفات المستقلة وحزم المصادر جزء من أمثلة المختبرات الأساسية وليست أمثلة إضافية. عدد الحزم لا يعني عدد الملفات داخلها. قوالب المحاضرات والسجل ليست اختبارات منجَزة. أدوات التشغيل والاعتماديات غير مرفقة.';
function trainingInventoryReadme(inventory: TrainingInventory) {
  return [
    '## محتويات التدريب في هذه الحزمة',
    '',
    ...trainingInventoryLines(inventory).map(([, label, count]) => `- ${label}: ${count}`),
    '',
    trainingInventoryNote,
    '',
  ];
}

const supplementReadmeLines = PRODUCTION_SUPPLEMENT_READER_ENTRIES.map(item =>
  `- مختبر المحاضرة ${item.resource.lesson} (${item.title}): \`${item.resource.path}\`. Python 3.11+ · ${item.library}، تشغيل يدوي. ${item.activity} ${item.limit} ${item.archiveNote}`,
);

const portfolioEvidenceResource = {
  filename: PORTFOLIO_SHEET_FILENAME,
  path: `resources/portfolio/${PORTFOLIO_SHEET_FILENAME}`,
};
const productionWorksheetResources = PRODUCTION_WORKSHEETS.map(item => ({
  lesson: item.lesson,
  title: item.title,
  filename: item.artifact,
  path: `resources/production-worksheets/${item.artifact}`,
}));

function routeArchivedLessonLinks(html: string, included: ReadonlyMap<string, TopicItem>) {
  return html.replace(/(<a\b[^>]*\shref=)(["'])(\/(?!\/)[^"'<>]*)\2([^>]*>)([\s\S]*?)<\/a>/gi,
    (_link, opening, quote, path: string, attrs, label) => {
      const match = path.match(/^\/learn\/([a-z0-9-]+)\/?(?:#([a-z0-9_-]+))?$/i);
      if (match) {
        const [, slug, fragment] = match;
        const target = included.get(slug);
        const targetHasFragment = !fragment || Array.from(target?.htmlContent.matchAll(/\sid=(["'])([^"'<>]+)\1/gi) ?? [])
          .some((entry) => entry[2] === fragment);
        if (target && targetHasFragment) {
          const href = `../${encodeURIComponent(slug)}/lesson.html${fragment ? `#${encodeURIComponent(fragment)}` : ''}`;
          return `${opening}${quote}${href}${quote}${attrs}${label}</a>`;
        }
      }
      return `<span class="archive-online-reference">${label} <small>على الموقع: <bdi dir="ltr">${escapeHtmlText(path)}</bdi></small></span>`;
    });
}

function courseArchiveGroups(topics: TopicItem[]) {
  const remaining = new Map(topics.map(topic => [topic.slug, topic]));
  const groups = getAllProposedGroups().flatMap(group => {
    const included = group.topicSlugs.flatMap(slug => {
      const topic = remaining.get(slug);
      remaining.delete(slug);
      return topic ? [topic] : [];
    });
    return included.length ? [{ id: group.id, number: group.number, title: group.titleAr, topics: included }] : [];
  });
  if (remaining.size) {
    groups.push({ id: 'other-topics', number: '', title: 'دروس إضافية مرفقة', topics: [...remaining.values()] });
  }
  return groups;
}

type CourseArchiveGroup = ReturnType<typeof courseArchiveGroups>[number];

function archiveLessonRowId(slug: string) {
  return `archive-lesson-${encodeURIComponent(slug)}`;
}

function archiveLabRowId(slug: string) {
  return `archive-lab-${encodeURIComponent(slug)}`;
}

function standaloneLesson(topic: TopicItem, included: ReadonlyMap<string, TopicItem>, prompts: readonly PromptLibraryRecord[], rubricWorksheet: ReturnType<typeof rubricEvidenceWorksheet>, printWorksheet: ReturnType<typeof rubricPrintSheet>, previous?: TopicItem, next?: TopicItem, group?: CourseArchiveGroup) {
  const adjacent = [
    previous && { item: previous, label: 'الدرس السابق' },
    next && { item: next, label: 'الدرس التالي' },
  ].filter(entry => entry !== undefined);
  const navigation = adjacent.length ? `<nav class="archive-adjacent" aria-label="التنقل بين الدروس المرفقة">${adjacent.map(({ item, label }) =>
    `<a href="../${encodeURIComponent(item.slug)}/lesson.html"><span>${label}</span><strong>${escapeHtmlText(item.title)}</strong></a>`).join('')}</nav>` : '';
  const groupLink = group ? `<nav class="archive-adjacent archive-group-return" aria-label="فهرس الحزمة">`
    + `<a href="../../../index.html#${escapeHtmlAttribute(group.id)}"><span>ارجع لمجموعة الدرس في الفهرس</span><strong>${escapeHtmlText(group.title)}</strong></a>`
    + `<a href="../../../index.html#${escapeHtmlAttribute(archiveLessonRowId(topic.slug))}"><span>ارجع لنفس الدرس في الفهرس</span><strong>${escapeHtmlText(topic.title)}</strong></a></nav>` : '';
  const prerequisiteTopics = [...included.values()];
  const prerequisiteRows = (topic.prerequisites ?? []).map((text, index) => {
    const refs = prerequisiteReferences(text, prerequisiteTopics, topic.number);
    const links = refs.length ? `<ul class="archive-adjacent" aria-label="مراجع البند ${index + 1}">${refs.map(ref => ref.topic
      ? `<li><a href="../${encodeURIComponent(ref.topic.slug)}/lesson.html"><bdi dir="ltr">${ref.number}</bdi> · ${escapeHtmlText(ref.topic.title)}</a></li>`
      : `<li>الموضوع <bdi dir="ltr">${ref.number}</bdi> · غير مرفق في هذه الحزمة</li>`).join('')}</ul>` : '';
    const references = refs.length > 4 ? `<details><summary>افتح مراجع البند ${index + 1} (${refs.length} موضوعًا)</summary>${links}</details>` : links;
    const documents = prerequisiteDocumentReferences(text, prerequisiteTopics, topic.number);
    const documentLinks = documents.length ? `<ul class="archive-adjacent" aria-label="وثائق البند ${index + 1}">${documents.map(ref => ref.topic
      ? `<li><a href="../${encodeURIComponent(ref.topic.slug)}/learning-summary.md"><span>راجع مخرج موضوع <bdi dir="ltr">${ref.number}</bdi></span><bdi dir="ltr">${escapeHtmlText(ref.path)}</bdi></a></li>`
      : `<li><bdi dir="ltr">${escapeHtmlText(ref.path)}</bdi> · شرح مخرج الموضوع <bdi dir="ltr">${ref.number}</bdi> غير مرفق في هذه الحزمة</li>`).join('')}</ul>` : '';
    return { markup: `<li><p>${escapeHtmlText(text)}</p>${references}${documentLinks}</li>`, hasDocuments: documents.length > 0 };
  });
  const documentGuide = prerequisiteRows.some(row => row.hasDocuments)
    ? '<p>روابط «راجع مخرج» تفتح ملخص الدرس: هاي مخرجات بتجهّزها في مشروعك، وليست ملفات مشروع مرفقة.</p>' : '';
  const prerequisites = prerequisiteRows.length ? `<aside aria-labelledby="archive-prerequisites-title"><h2 id="archive-prerequisites-title">المتطلبات السابقة (إرشادات استرشادية)</h2><p>مراجع للمراجعة حسب النص، وليست شروطًا لإكمال الدرس. إذا ذكر بدائل اختَر المناسب لمشروعك. الروابط تفتح فقط الدروس المرفقة في هذه الحزمة.</p><details><summary id="archive-prerequisites">افتح المتطلبات ومراجعها</summary>${documentGuide}<ol class="archive-prerequisite-rows">${prerequisiteRows.map(row => row.markup).join('')}</ol></details></aside>` : '';
  const outputUses = outputReviewUses(topic, prerequisiteTopics);
  const laterUses = outputUses.length ? `<aside aria-labelledby="archive-output-uses-title"><h2 id="archive-output-uses-title">وين تُذكر مخرجات الدرس لاحقًا؟</h2><details><summary>افتح مراجع المخرجات (${outputUses.length})</summary><p>هذه الدروس المرفقة تذكر اسم الملف صراحةً في متطلباتها. مراجع اختيارية لا تُلزم بترتيب، ولا تثبت وجود الملف أو اعتماده. إذا كانت الحزمة جزئية، المراجع المفقودة لا تظهر هنا. افتح المتطلبات في الدرس المقصود للمراجعة.</p>${outputUses.map(group => `<details><summary>مراجع <bdi dir="ltr">${escapeHtmlText(group.path)}</bdi> (${group.lessons.length})</summary><ul class="archive-adjacent archive-output-use-links" aria-label="الدروس التي تذكر ${escapeHtmlAttribute(group.path)}">${group.lessons.map(lesson => `<li><a href="../${encodeURIComponent(lesson.slug)}/lesson.html#archive-prerequisites"><bdi dir="ltr">${lesson.number}</bdi> · ${escapeHtmlText(lesson.title)}</a></li>`).join('')}</ul></details>`).join('')}</details></aside>` : '';
  const promptFileGroups = topicPromptRelations(topic, prompts);
  const promptGroupMarkup = (role: 'input' | 'output', rows: TopicPromptFileReference[]) => rows.length ? `<div data-prompt-relation-role="${role}"><p><strong>${role === 'output' ? 'برومبتات تسميه مخرجًا' : 'برومبتات تذكره مدخلًا'} (${rows.length})</strong></p><ul class="archive-adjacent">${rows.map(row => `<li><a href="../../../prompts/original/${encodeURIComponent(row.slug)}.txt">${escapeHtmlText(row.title)} — افتح النص الأصلي</a><p>العملية: ${escapeHtmlText(row.operation)}</p><p>النص الأصلي: ${escapeHtmlText(row.label)}</p>${row.match === 'optional-path' ? '<p>عند توفره فقط.</p>' : row.match === 'named-reference' ? '<p>اسم مرجع، مش مسار مشروع مؤكد.</p>' : ''}</li>`).join('')}</ul></div>` : '';
  const promptFileRelations = promptFileGroups.length ? `<aside aria-label="علاقة مخرجات الدرس بالبرومبتات المرفقة"><details><summary id="archive-prompt-file-relations">وين تظهر مخرجات الدرس في البرومبتات المرفقة؟ (${promptFileGroups.length} ملفات)</summary><p>هذه مطابقة لنصوص البرومبتات المرفقة فقط. الملف المذكور قد يكون مخرجًا للتوليد أو المراجعة أو مدخلًا مطلوبًا. لا يعني ذلك أنه موجود أو معتمد في مشروعك؛ فتح النص لا يرسله ولا يشغّله. لا تظهر البرومبتات الغائبة في الحزمة الجزئية.</p>${promptFileGroups.map(file => `<details data-prompt-file-relations="${escapeHtmlAttribute(file.path)}"><summary>اعرض البرومبتات (${file.inputs.length + file.outputs.length}) <bdi dir="ltr">${escapeHtmlText(file.path)}</bdi></summary><a class="back-link" href="../../../${PROMPT_DOCUMENT_INDEX_PATH}#${escapeHtmlAttribute(promptDocumentGroupId(file.path))}">افتح فهرس هذه الوثيقة والبرومبتات</a>${promptGroupMarkup('output', file.outputs)}${promptGroupMarkup('input', file.inputs)}</details>`).join('')}</details></aside>` : '';
  const diagramSources = topic.diagramCount > 0 ? `<aside aria-labelledby="archive-mermaid-title">
    <h2 id="archive-mermaid-title">مصادر مخططات الدرس</h2>
    <p>هذه ملفات Mermaid نصية مرفقة بالحزمة، وليست صورًا جاهزة. افتح المصدر في محرر يدعم Mermaid إذا بدك تعدّله أو تعرضه.</p>
    <nav class="archive-adjacent" aria-label="ملفات Mermaid المرفقة">${DIAGRAM_PERSPECTIVES.map(({ id, label }) =>
      `<a href="./diagrams/${id}.mmd">افتح مصدر ${escapeHtmlText(label)} <bdi dir="ltr">(${id}.mmd)</bdi></a>`).join('')}</nav>
    </aside>` : '';
  const localDraftLink = (id: string) => `../../../${draftReaderPath}#${encodeURIComponent(id)}`;
  const lab = includedLocalLabs([topic])[0];
  const labJump = lab ? `<div class="archive-local-lab-jump"><nav class="archive-adjacent" aria-label="اختصار المختبر"><a id="archive-local-lab-jump" href="#${escapeHtmlAttribute(lab.anchor)}" aria-describedby="archive-local-lab-scope">انتقل لمختبر التشغيل المحلي</a></nav><p id="archive-local-lab-scope">بيئة المختبر: <bdi dir="ltr">${escapeHtmlText(lab.runtime)}</bdi>. فتح الرابط للشرح والكود فقط؛ لا يشغّل شيئًا ولا يحفظ موضع القراءة.</p></div>` : '';
  // Index only headings actually shipped as authored HTML; reader-only
  // interactive widgets (such as the React search simulation) are excluded.
  const exampleSections = authoredHeadingSections(topic.htmlContent);
  const exampleIds = new Set(exampleSections.map(([id]) => id));
  const exampleNeighbors = exampleNeighborNavigation(topic.htmlContent, exampleSections, 'archive');
  const hasLabEvidence = Boolean(lab && exampleIds.has(lab.anchor) && topic.htmlContent.includes(`<!-- reader-example-return:${lab.anchor} -->`));
  const supplementalEvidence = new Set(rubricWorksheet ? supplementaryExampleEvidenceIds(topic.htmlContent, exampleSections, lab?.anchor) : []);
  const entryId = (id: string) => `archive-example-link-${id}`;
  const returnToExample = (id: string) => `<a class="archive-example-return" aria-describedby="${escapeHtmlAttribute(id)}" href="#${escapeHtmlAttribute(entryId(id))}">ارجع لنفس المثال في فهرس هذا الملف</a>`;
  const exampleFooter = exampleSections.length ? '<a class="archive-example-return" href="#archive-example-index">ارجع لفهرس أمثلة هذا الملف</a>' : '';
  const trainingFileReturn = (path: string, filename: string) => '<a class="back-link worksheet-file-link" data-training-file-return="true" href="../../../' +
    TRAINING_FILE_INDEX_PATH + '#' + escapeHtmlAttribute(trainingFileEntryId(path)) + '" aria-label="ارجع لمدخل الملف في فهرس التدريب: ' +
    escapeHtmlAttribute(filename) + '">ارجع لمدخل الملف في فهرس التدريب</a>';
  let authoredMarkup = focusReaderHeadings(topic.htmlContent, exampleSections);
  const standalone = standaloneBrowserLab(topic.slug, topic.htmlContent);
  if (standalone && exampleIds.has(standalone.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + standalone.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const launch = '<aside aria-label="ملف المختبر المرفق"><p>هذا ملف HTML تدريبي مستقل مطابق للكود أدناه. فتح الملف يدويًا في المتصفح يعرض العينة وقد يشغّل JavaScript المحلية إذا كانت مفعّلة؛ قراءة الشرح وحدها لا تشغّل المختبر.</p>' +
      '<a data-archive-source="true" class="back-link worksheet-file-link" href="./labs/' + escapeHtmlAttribute(standalone.filename) + '" aria-label="افتح ملف المختبر المرفق: ' + escapeHtmlAttribute(standalone.filename) + '">افتح ملف التدريب: <bdi dir="ltr">' + escapeHtmlText(standalone.filename) + '</bdi></a>' + trainingFileReturn(standaloneBrowserLabArchivePath(standalone), standalone.filename) + '</aside>';
    authoredMarkup = authoredMarkup.replace(heading, (_, original: string) => original + launch);
  }
  const python = standalonePythonLab(topic.slug, topic.htmlContent);
  if (python && exampleIds.has(python.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + python.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const link = '<aside aria-label="مصدر Python المرفق"><p>هذا ملف Python تدريبي مستقل مطابق للكود أدناه. فتح المصدر لا ينفّذه؛ اقرأ الكود وانسخ الملف إلى مجلد تدريب منفصل، ثم نفّذ أمر التشغيل في الشرح بنفسك. ' + standalonePythonLabSetup(python.slug) + '</p>' +
      '<a data-archive-source="true" class="back-link worksheet-file-link" href="./labs/' + escapeHtmlAttribute(python.filename) + '" aria-label="افتح مصدر Python المرفق: ' + escapeHtmlAttribute(python.filename) + '">افتح مصدر التدريب: <bdi dir="ltr">' + escapeHtmlText(python.filename) + '</bdi></a>' + trainingFileReturn(standalonePythonLabArchivePath(python), python.filename) + '</aside>';
    authoredMarkup = authoredMarkup.replace(heading, (_, original: string) => original + link);
  }
  const node = standaloneNodeLab(topic.slug, topic.htmlContent);
  if (node && exampleIds.has(node.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + node.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const link = '<aside aria-label="مصدر Node.js المرفق"><p>هذا ملف Node.js تدريبي مستقل مطابق للكود أدناه. فتح المصدر لا ينفّذه؛ اقرأ الكود وانسخ الملف إلى مجلد تدريب منفصل، ثم نفّذ أمر التشغيل في الشرح بنفسك. ' + standaloneNodeLabSetup(node.setup) + '</p>' +
      '<a data-archive-source="true" class="back-link worksheet-file-link" href="./labs/' + escapeHtmlAttribute(node.filename) + '" aria-label="افتح مصدر Node.js المرفق: ' + escapeHtmlAttribute(node.filename) + '">افتح مصدر التدريب: <bdi dir="ltr">' + escapeHtmlText(node.filename) + '</bdi></a>' + trainingFileReturn(standaloneNodeLabArchivePath(node), node.filename) + '</aside>';
    authoredMarkup = authoredMarkup.replace(heading, (_, original: string) => original + link);
  }
  const bash = standaloneBashLab(topic.slug, topic.htmlContent);
  if (bash && exampleIds.has(bash.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + bash.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const link = '<aside aria-label="مصدر Bash المرفق"><p>هذا ملف Bash تدريبي مستقل مطابق للكود أدناه. فتح المصدر لا ينفّذه؛ اقرأ الكود وانسخ الملف إلى مجلد تدريب منفصل، ثم نفّذ أمر التشغيل في الشرح بنفسك. ' + standaloneBashLabSetup(bash.setup) + '</p>' +
      '<a data-archive-source="true" class="back-link worksheet-file-link" href="./labs/' + escapeHtmlAttribute(bash.filename) + '" aria-label="افتح مصدر Bash المرفق: ' + escapeHtmlAttribute(bash.filename) + '">افتح مصدر التدريب: <bdi dir="ltr">' + escapeHtmlText(bash.filename) + '</bdi></a>' + trainingFileReturn(standaloneBashLabArchivePath(bash), bash.filename) + '</aside>';
    authoredMarkup = authoredMarkup.replace(heading, (_, original: string) => original + link);
  }
  const framework = standaloneFrameworkLab(topic.slug, topic.htmlContent);
  if (framework && exampleIds.has(framework.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + framework.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const link = '<aside aria-label="مصدر Python للإطار المرفق"><p>هذا ملف Python تدريبي يحتاج الاعتماديات مطابق للكود أدناه. فتح المصدر لا ينفّذه؛ اقرأ الكود وانسخ الملف إلى مجلد تدريب منفصل، ثم نفّذ أمر التشغيل في الشرح بنفسك. ' + standaloneFrameworkLabSetup(framework.setup) + '</p>' +
      '<a data-archive-source="true" class="back-link worksheet-file-link" href="./labs/' + escapeHtmlAttribute(framework.filename) + '" aria-label="افتح مصدر Python للإطار المرفق: ' + escapeHtmlAttribute(framework.filename) + '">افتح مصدر التدريب: <bdi dir="ltr">' + escapeHtmlText(framework.filename) + '</bdi></a>' + trainingFileReturn(standaloneFrameworkLabArchivePath(framework), framework.filename) + '</aside>';
    authoredMarkup = authoredMarkup.replace(heading, (_, original: string) => original + link);
  }
  const compose = standaloneComposeLab(topic.slug, topic.htmlContent);
  if (compose && exampleIds.has(compose.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + compose.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const link = '<aside aria-label="مصدر Compose المرفق"><p>هذا ملف Compose تدريبي يحتاج الأداة مطابق للكود أدناه. فتح المصدر لا ينفّذه؛ اقرأ الكود وانسخ الملف إلى مجلد تدريب منفصل، ثم نفّذ أمر التشغيل في الشرح بنفسك. ' + COMPOSE_LAB_SETUP + '</p>' +
      '<a data-archive-source="true" class="back-link worksheet-file-link" href="./labs/' + escapeHtmlAttribute(compose.filename) + '" aria-label="افتح مصدر Compose المرفق: ' + escapeHtmlAttribute(compose.filename) + '">افتح مصدر التدريب: <bdi dir="ltr">' + escapeHtmlText(compose.filename) + '</bdi></a>' + trainingFileReturn(standaloneComposeLabArchivePath(compose), compose.filename) + '</aside>';
    authoredMarkup = authoredMarkup.replace(heading, (_, original: string) => original + link);
  }
  for(const example of supplementalExampleSources(topic.slug, topic.htmlContent)) {
    if(!exampleIds.has(example.anchor)) continue;
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + example.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const link = '<aside data-supplemental-source-link="true" aria-label="مصدر المثال الإضافي المرفق"><p>ملف مثال إضافي مطابق للكود أدناه، وليس مختبر الموضوع الأساسي أو نتيجة في مشروعك. ' + escapeHtmlText(supplementalExampleSetup(example.runtime)) + ' افتح أو انسخ المصدر النصي إلى مجلد تدريب؛ لا يشغّل نفسه.</p>' +
      '<nav class="archive-adjacent"><a data-archive-source="true" href="./examples/' + escapeHtmlAttribute(example.filename) + '" aria-label="افتح مصدر المثال الإضافي: ' + escapeHtmlAttribute(example.filename) + '">افتح المصدر المرفق <bdi dir="ltr">' + escapeHtmlText(example.filename) + '</bdi></a><a href="../../../' + TRAINING_FILE_INDEX_PATH + '#' + escapeHtmlAttribute(trainingFileEntryId(supplementalExampleSourcePath(example))) + '" aria-label="ارجع لمدخل المصدر الإضافي في الفهرس: ' + escapeHtmlAttribute(example.filename) + '">ارجع لمدخل المصدر الإضافي في الفهرس</a></nav></aside>';
    authoredMarkup = authoredMarkup.replace(heading, (_,original:string)=>original+link);
  }
  const pack = buildLabSourcePack(topic.slug, topic.htmlContent);
  if (pack && exampleIds.has(pack.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + pack.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const links = '<aside aria-label="مصادر مشروع التدريب المرفقة"><p>هذه ' + pack.sources.length + ' من ملفات JSX وتعليمات؛ ليست مشروعًا جاهزًا للتشغيل. تحتاج مشروع تدريب جديدًا وRoot Layout واعتماديات مثبتة.</p>' +
      buildLabSourcePackFiles(pack).map(file => '<a data-archive-source="true" class="back-link worksheet-file-link" href="./build-sources/' + escapeHtmlAttribute(file.path) + '" aria-label="افتح مصدر المختبر المرفق: ' + escapeHtmlAttribute(file.path) + '"><bdi dir="ltr">' + escapeHtmlText(file.path) + '</bdi></a>').join(' ') + trainingFileReturn(buildLabSourcePackArchiveRoot(pack) + '/README.md', pack.filename) + '</aside>';
    authoredMarkup = authoredMarkup.replace(heading, (_, original: string) => original + links);
  }
  if (lab && exampleIds.has(lab.anchor)) {
    const heading = new RegExp('(<h4\\b[^>]*\\sid="' + lab.anchor + '"[^>]*>[\\s\\S]*?<\\/h4>)');
    const guide = `<aside aria-label="جهّز سجل التدريب قبل التشغيل"><strong>قبل التشغيل: حضّر توقعك</strong><p>${escapeHtmlText(LOCAL_LAB_BEFORE_RUN_GUIDE)}</p><p><strong>شو تقيس:</strong> ${escapeHtmlText(lab.evidence)}</p><p><strong>حدود التدريب:</strong> ${escapeHtmlText(lab.limit)}</p><nav class="archive-adjacent" aria-label="قالب التوقع قبل التشغيل"><a href="../../../${localLabLogResource.path}">افتح سجل المختبر قبل التشغيل</a></nav><p>احتفظ بنسخة للعمل عليها خارج محتويات الحزمة، وارجع لهذا الموضع بعد فتح القالب.</p></aside>`;
    authoredMarkup = authoredMarkup.replace(heading, (_, original: string) => original + guide);
  }
  if (lab && hasLabEvidence) {
    const directoryReturn = group ? `<a href="../../../index.html#${archiveLabRowId(topic.slug)}">ارجع لنفس المختبر في فهرس الحزمة</a>` : '';
    const agentReview = isAgentTaskReviewLab(topic.slug, lab.anchor) && hasAgentTaskReviewLabs(includedLocalLabs([...included.values()]))
      ? `<aside aria-label="مراجعة مهمة وكيل من مشروعك"><p>سجلّ المختبر للتدريب، وقالب مراجعة المهمة الفعلية منفصل؛ اكتب الإذن والنسخة والفرق والفحص والقرار، ولا تنقل معطيات الحالة التدريبية كأنها نتائجك.</p><nav class="archive-adjacent" aria-label="ملفات مراجعة المهمة"><a href="../../../${agentTaskProjectResource.path}">افتح قالب مراجعة مهمة مشروعك الفعلي</a>${group ? '<a href="../../../index.html#archive-agent-task-review">افتح أوراق الحالة المتكاملة من فهرس الحزمة</a>' : ''}</nav></aside>` : '';
    const evidenceRound = labEvidenceRoundFor(topic.slug, lab.anchor);
    const evidenceRoundLink = evidenceRound ? (hasLabEvidenceRounds(includedLocalLabs([...included.values()]))
      ? '<aside aria-label="جولة مزاد الدليل المرتبطة بالمختبر"><p>افتح نفس الجولة في ورقة الطالب المرفقة، قبل كشف مفتاح المدرب. هذه نسخة خالية من الإجابات؛ لا تحتاج اتصالًا ولا تمثل نتيجة تشغيل.</p><nav class="archive-adjacent"><a href="../../../' + labEvidencePrintResource.path + '#' + evidenceRound.printAnchor + '">افتح جولة مزاد الدليل ' + evidenceRound.position + ' في ورقة الطالب</a></nav></aside>'
      : '<aside aria-label="جولة مزاد الدليل المرتبطة بالمختبر"><p>ورقة مزاد الدليل غير مرفقة هنا؛ تحتاج الحزمة التي تضم المختبرات الثلاثة.</p></aside>') : '';
    const referenceRun = python?.slug === QUANTITY_LAB_EVIDENCE.slug && python.anchor === lab.anchor
      ? renderQuantityEvidence('archive', Boolean(rubricWorksheet)) : '';
    const rubricLink = rubricWorksheet ? '<aside aria-label="من المختبر لمعايير الدرس"><p>سجل المختبر يخص التجربة فقط. اربط دليل مشروعك الفعلي بمعايير ورقة الدرس الفارغة؛ لا تحسب نجاح المختبر حكمًا على مشروعك.</p><nav class="archive-adjacent" aria-label="الانتقال لورقة الدليل"><a href="#archive-rubric-worksheet">افتح ورقة دليل هذا الدرس</a></nav></aside>' : '';
    authoredMarkup = authoredMarkup.replace(`<!-- reader-example-return:${lab.anchor} -->`,
      `<div id="archive-lab-evidence" tabindex="-1" role="group" aria-label="بعد المختبر: سجّل الدليل وراجع المعايير"><p>${escapeHtmlText(LOCAL_LAB_AFTER_RUN_GUIDE)}</p><nav class="archive-adjacent archive-group-return" aria-label="سجل المختبر والفهرس"><a href="../../../${localLabLogResource.path}">افتح سجل المختبر الفارغ المرفق</a>${directoryReturn}<a href="#archive-local-lab-jump">ارجع لاختصار المختبر أعلى الدرس</a></nav><aside aria-label="خطوتك في مشروعك بعد التدريب"><strong>خطوتك في مشروعك بعد التدريب</strong><p>${escapeHtmlText(lab.projectNext)}</p><p>مخرج الدرس المرتبط: <bdi dir="auto"><code>${escapeHtmlText(lab.projectOutput)}</code></bdi>. مخرج تجهّزه أنت؛ التجربة بالمختبر ليست دليل تنفيذ. إذا لم تُنفّذ الفحص سجّل ذلك.</p><nav class="archive-adjacent"><a href="./learning-summary.md">اقرأ مخرجات وخطوات الدرس من الملخص المرفق</a></nav></aside>${rubricLink}${agentReview}${evidenceRoundLink}${referenceRun}</div>${exampleIds.has(lab.anchor) ? returnToExample(lab.anchor) + (exampleNeighbors.get(lab.anchor) ?? '') : ''}`);
  }
  const catalogLab = LOCAL_LABS.find(item => item.slug === topic.slug);
  const trainingLogs = addSupplementalTrainingLogs(authoredMarkup, catalogLab
    ? supplementalTrainingLogSections(topic.htmlContent, exampleSections, catalogLab.anchor) : [], 'archive');
  authoredMarkup = trainingLogs.markup;
  authoredMarkup = authoredMarkup.replace(/<!-- reader-example-return:([a-z][a-z0-9_-]*) -->/g,
    (slot, id: string) => exampleIds.has(id) ? returnToExample(id) + (trainingLogs.returns.get(id) ?? '') + (supplementalEvidence.has(id)
      ? '<aside data-supplemental-example-evidence="' + escapeHtmlAttribute(id) + '"><p>بعد المثال: جرّب الفكرة على مخرج مشروعك الفعلي. نتيجة التدريب أو قراءة المثال ليست دليل تنفيذ ولا حكم تقييم. سجّل ما شاهدته أو «لم يُنفّذ».</p><nav class="archive-adjacent" aria-label="الانتقال لورقة الدليل"><a href="#archive-rubric-worksheet">افتح معايير مشروعك وورقة الدليل الفارغة</a></nav></aside>' : '') + (exampleNeighbors.get(id) ?? '') : slot);
  // Authored example sources are separate from the three application perspectives.
  // Replace only our exact native URLs with matching files shipped in this archive.
  if (topic.slug === MERMAID_MEANING_TOPIC) {
    for (const example of MERMAID_MEANING_EXAMPLES) {
      authoredMarkup = authoredMarkup.replace(
        `href="${mermaidMeaningDataUrl(example)}" download="${example.filename}" aria-label="تنزيل مصدر المثال ${example.id}: ${example.filename}"`,
        `href="./examples/${example.filename}" data-archive-source="true" aria-label="فتح مصدر المثال ${example.id}: ${example.filename}"`,
      ).replace(`نزّل مصدر المثال ${example.id} <bdi`, `افتح مصدر المثال ${example.id} <bdi`);
    }
  }
  for (const example of PLANTUML_TRAINING_SOURCES.filter(source => source.topicSlug === topic.slug)) {
    authoredMarkup = authoredMarkup.replace(
      `href="${plantUmlSourceDataUrl(example)}" download="${example.filename}" aria-label="تنزيل مصدر PlantUML: ${example.filename}"`,
      `href="./examples/${example.filename}" data-archive-source="true" aria-label="فتح مصدر PlantUML: ${example.filename}"`,
    ).replace('نزّل مصدر PlantUML <bdi', 'افتح مصدر PlantUML <bdi');
  }
  for (const file of diagramDownloadFiles(topic)) {
    // The native source was just routed to its exact example file. Append the
    // reciprocal link beside it, without creating a second rendering action.
    const prefix = `href="./examples/${file.filename}" data-archive-source="true"`;
    const start = authoredMarkup.indexOf(prefix);
    const end = start < 0 ? -1 : authoredMarkup.indexOf('</a>', start);
    if (end < 0) continue;
    const path = `course/topics/${topic.slug}/examples/${file.filename}`;
    authoredMarkup = authoredMarkup.slice(0, end + 4) + trainingFileReturn(path, file.filename) + authoredMarkup.slice(end + 4);
  }
  const hintFiles: {anchor:string;kind:ExampleFileKind}[] = [];
  for (const file of [standalone,python,node,bash,framework,compose]) {
    if (file && exampleIds.has(file.anchor) && authoredMarkup.includes('href="./labs/'+file.filename+'"')) {
      hintFiles.push({anchor:file.anchor,kind:'core-files'});
    }
  }
  if (pack && exampleIds.has(pack.anchor) && authoredMarkup.includes('href="./build-sources/README.md"')) hintFiles.push({anchor:pack.anchor,kind:'core-packs'});
  for(const file of diagramDownloadFiles(topic)) {
    if (authoredMarkup.includes('href="./examples/'+file.filename+'" data-archive-source="true"')) hintFiles.push({anchor:file.anchor,kind:'diagram-files'});
  }
  for(const file of supplementalExampleSources(topic.slug, topic.htmlContent)) {
    if (exampleIds.has(file.anchor) && authoredMarkup.includes('href="./examples/'+file.filename+'"')) hintFiles.push({anchor:file.anchor,kind:'supplemental-examples'});
  }
  const rubricAnchors = new Set(rubricWorksheet ? [...supplementalEvidence, ...(hasLabEvidence && lab ? [lab.anchor] : [])] : []);
  const indexHints = exampleIndexHints(topic.htmlContent, exampleSections, hintFiles, rubricAnchors);
  const codeNames = new Map(exampleDirectory([topic]).flatMap(group=>group.entries.filter(entry=>entry.codeFilenames.length>0).map(entry=>[entry.anchor,entry.codeFilenames] as const)));
  const examples = exampleSections.length ? `<aside class="archive-example-index" aria-labelledby="archive-example-index">
<h2 id="archive-example-index" tabindex="-1">أمثلة وتمارين مرفقة (${exampleSections.length})</h2>
<p>هاي روابط داخل نفس الملف المحلي. اختَر مثالًا واقرأ الشرح؛ فتح الرابط لا يشغّل كودًا أو يحفظ موضع القراءة. أوصاف المواد تبيّن ما هو مرفق أو قابل للنسخ، لا نتيجة تشغيل أو تقييم. ابحث في الصفحة باسم الكود الظاهر في القائمة؛ الاسم من رأس الكود وليس رابط تنزيل.</p>
<p><a class="back-link" href="../../../${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${escapeHtmlAttribute(exampleDirectoryTopicId(topic.slug))}">افتح مجموعة هذا الموضوع في فهرس أمثلة الحزمة</a></p>
<nav class="archive-adjacent" aria-label="أمثلة هذا الملف">${exampleSections.map(([id, name]) =>
    `<div class="archive-example-entry"><a id="${escapeHtmlAttribute(entryId(id))}" href="#${escapeHtmlAttribute(id)}"${(indexHints.has(id) || codeNames.has(id)) ? ' aria-describedby="' + escapeHtmlAttribute(exampleIndexHintId(id, 'archive')) + '"' : ''}>${escapeHtmlText(name)}</a>${(indexHints.has(id) || codeNames.has(id)) ? `<p id="${escapeHtmlAttribute(exampleIndexHintId(id, 'archive'))}" class="archive-example-hints">${(indexHints.get(id)??[]).map(kind=>'<span data-example-hint-kind="'+kind+'">'+escapeHtmlText(EXAMPLE_INDEX_HINT_LABELS[kind])+'</span>').join(' · ')}${codeNames.has(id)?'<span class="archive-example-code-label">اسم في رأس الكود (ليس رابط تنزيل): '+codeNames.get(id)!.map(name=>'<bdi data-example-code-filename dir="ltr">'+escapeHtmlText(name)+'</bdi>').join('')+'</span>':''}</p>` : ''}</div>`).join('')}</nav></aside>` : '';
  const content = routeArchivedLessonLinks(prepareStandaloneLessonMarkup(authoredMarkup)
    .replace(/(إذا كنت متصلًا، افتح )?(<a\b[^>]*\shref=")\/templates#(starter-[a-z-]+)("[^>]*>[\s\S]*?<\/a>)( عند الاتصال)?/gi,
      (original, lead, start, id, tail) => projectDraftResources.some(draft => draft.id === id)
        ? `${lead ? 'افتح ' : ''}${start}${localDraftLink(id)}${tail}`
        : original), included);
  const related = projectDraftResources.filter(draft => draft.topic === topic.slug);
  const drafts = related.length ? `<aside aria-label="مسودات الدرس في الحزمة"><ul>${related.map(draft =>
    `<li><a href="${localDraftLink(draft.id)}">اقرأ مسودة ${escapeHtmlText(draft.title)} من الحزمة</a></li>`).join('')}</ul></aside>` : '';
  const nextActionCard = `<aside class="archive-project-next-card" aria-labelledby="archive-project-next-card">
    <h2 id="archive-project-next-card" tabindex="-1">خطوة واحدة بعد شرح الدرس</h2>
    <p id="archive-project-next-card-help">لو بدك توقف هون أو تختار تجربة واحدة على مشروعك، افتح البطاقة النصية الفارغة. اكتب الإجراء والدليل المتوقع والعائق إن وُجد. ليست سجلاً محفوظًا ولا استعادة لبياناتك؛ احتفظ بنسخة خاصة خارج الحزمة ودوّن النتيجة الفعلية لما تجرّب.</p>
    <nav class="archive-adjacent" aria-label="بطاقة الخطوة الجاية"><a href="../../../${escapeHtmlAttribute(COURSE_NEXT_ACTION_RESOURCE.path)}" aria-describedby="archive-project-next-card-help">افتح بطاقة خطوتك الجاية الفارغة: <bdi dir="ltr">${escapeHtmlText(COURSE_NEXT_ACTION_RESOURCE.filename)}</bdi></a>
    <a href="../../../${escapeHtmlAttribute(draftReaderPath)}#${COURSE_NEXT_ACTION_READER_ID}">اقرأ شرح البطاقة في الحزمة</a></nav></aside>`;
  const referenceQuantityLink = python?.slug === QUANTITY_LAB_EVIDENCE.slug && lab?.anchor === QUANTITY_LAB_EVIDENCE.anchor
    && authoredMarkup.includes('id="archive-quantity-evidence"')
    ? '<a class="back-link" href="#archive-quantity-evidence">راجع المثال المرجعي لحدود دليل التقييم</a>' : '';
  return `<!doctype html>\n<html lang="ar" dir="rtl">\n<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtmlAttribute(topic.title)}</title><style>${standaloneLessonCss}</style></head>\n<body><main><header class="archive-lesson-header"><span class="archive-label">درس من الحزمة المحلية</span><h1>${escapeHtmlText(topic.title)}</h1><p>${escapeHtmlText(topic.summary)}</p>${labJump}</header>${rubricWorksheet ? `<aside id="archive-rubric-worksheet" tabindex="-1" aria-label="ورقة دليل التقييم الذاتي الفارغة"><p>هاي نسخة فارغة من معايير الدرس وأسئلة الدليل؛ ما فيها اختياراتك الشخصية. احتفظ بنسخة للعمل عليها خارج الحزمة، مع مرجع دليل آمن. التقييم ليس تحققًا مستقلاً.</p><nav class="archive-adjacent" aria-label="ملف ورقة الدليل"><a href="./${escapeHtmlAttribute(rubricWorksheet.filename)}">افتح ورقة دليل التقييم الذاتي: <bdi dir="ltr">${escapeHtmlText(rubricWorksheet.filename)}</bdi></a>${printWorksheet ? '<a href="./' + escapeHtmlAttribute(printWorksheet.filename) + '" aria-label="افتح ورقة دليل التقييم للطباعة: ' + escapeHtmlAttribute(printWorksheet.filename) + '">افتح نسخة HTML للطباعة</a>' : ''}</nav>${hasLabEvidence ? '<p>إذا جاي من مختبر التشغيل المحلي الأساسي، ارجع للسجل والخطوة الجاية في مشروعك.</p><nav class="archive-adjacent" aria-label="الرجوع لسجل المختبر"><a href="#archive-lab-evidence">ارجع لسجل المختبر وخطوة مشروعك</a></nav>' : ''}${supplementalEvidence.size ? '<div class="archive-supplemental-evidence-return"><p>إذا وصلت من مثال إضافي، اختَر المثال من فهرسه. هذه الورقة تخص مشروعك، مش نتيجة جاهزة من التدريب.</p><nav class="archive-adjacent"><a href="#archive-example-index">ارجع لفهرس أمثلة هذا الملف من ورقة الدليل</a></nav></div>' : ''}</aside>${referenceQuantityLink}<a class="back-link" href="../../../${RUBRIC_WORKSHEET_INDEX_PATH}#${escapeHtmlAttribute(rubricWorksheetEntryId(topic.slug))}">ارجع لمدخل الورقة في الفهرس</a>` : ''}${laterUses}${promptFileRelations}${prerequisites}${examples}${diagramSources}${drafts}<article>${content}${exampleFooter}</article>${nextActionCard}${navigation}${groupLink}</main></body>\n</html>\n`;
}

function approvalSummary(approval: TopicLearningContent['quiz']['scoringPolicy']['approval']) {
  if (approval.state !== 'approved') return `لم يعتمدها صاحب المقرر؛ حالة المراجعة: ${approval.state}.`;
  return `اعتمدها ${approval.approvedBy} في ${approval.approvedAt}؛ مرجع القرار: ${approval.decisionReference}.`;
}

function listMarkdown(values: string[], empty: string) {
  return values.length ? values.map((value) => `- ${value}`).join('\n') : `- ${empty}`;
}

export function summarizeTopicLearning(topic: TopicItem, content?: TopicLearningContent) {
  const lines = [
    `# ${topic.title}`,
    '',
    `- المعرّف الثابت للموضوع: \`${topic.slug}\``,
    `- ترتيبه في المسار: ${topic.sequencePosition ?? 'غير محدد'}`,
    '',
    '## الهدف والمخرجات المتوقعة',
    '',
    topic.goal || topic.summary,
    '',
    '### المتطلبات السابقة',
    '',
    listMarkdown(topic.prerequisites, 'لا توجد متطلبات سابقة مسجلة.'),
    '',
    '### خطوات التطبيق',
    '',
    listMarkdown(topic.steps, 'لا توجد خطوات تطبيق منظمة مسجلة.'),
    '',
    '### المخرجات',
    '',
    listMarkdown(topic.outputs, 'لا توجد مخرجات مسجلة.'),
    '',
    '### قائمة تحقق المتعلم',
    '',
    listMarkdown(topic.checklist, 'لا توجد قائمة تحقق للموضوع.'),
  ];

  if (topic.diagramCount > 0) {
    lines.push(
      '',
      '### المخططات التوضيحية',
      '',
      '- يحتوي هذا الموضوع على مخططات Mermaid لثلاث زوايا متوفرة في مجلد `diagrams/`:',
      '  - بنية المكونات: `diagrams/architecture.mmd`',
      '  - مسار التدفق: `diagrams/flow.mmd`',
      '  - تتابع العمليات: `diagrams/sequence.mmd`',
      '- نصوص Mermaid مضمنة كمصدر نصي قابل للقراءة والتحرير والمعاينة؛ ولا يتم توليد رسوم SVG داخل الحزمة.',
    );
  } else {
    lines.push(
      '',
      '### المخططات التوضيحية',
      '',
      '- لا يعرض هذا الموضوع مخططات توضيحية داخل صفحة الدرس.',
    );
  }

  if (!content) {
    lines.push('', '## محتوى التعلم والتقييم بإصدارات محددة', '', 'لا يوجد حاليًا اختبار أو تعريف معايير تقييم بإصدار محدد لهذا الموضوع داخل التطبيق.');
    return `${lines.join('\n')}\n`;
  }

  const rubricWorksheet = rubricEvidenceWorksheet(topic, content);
  const objectiveNames = new Map(content.objectives.map((objective) => [objective.id, objective.text]));
  const outputNames = new Map(content.practicalAssessment.outputs.map((output) => [output.id, output.description]));
  const answerKey = new Map(content.quiz.questions.map((question) => [question.id, question.correctOptionId]));
  lines.push(
    '',
    '## الدرس بإصدار محدد',
    '',
    `- إصدار محتوى التعلم: ${content.contentVersion}`,
    `- حالة المراجعة: ${content.reviewState}`,
    '',
    '### الأهداف',
    '',
    listMarkdown(content.objectives.map((objective) => objective.text), 'لا توجد أهداف مسجلة.'),
    '',
    '### أقسام الدرس',
    '',
    content.sections.length ? content.sections.flatMap((section) => [`#### ${section.heading}`, '', section.body, '']).join('\n') : '- لا توجد أقسام درس مسجلة.',
    '',
    '## الاختبار المعرفي',
    '',
    `- ${content.quiz.title} · version ${content.quiz.version}`,
    content.quiz.instructions,
    '',
    `- مقترح التصحيح: ${content.quiz.scoringPolicy.id} · الإصدار ${content.quiz.scoringPolicy.version}`,
    `- ملخص السياسة: ${content.quiz.scoringPolicy.summary}`,
    `- اعتماد السياسة: ${approvalSummary(content.quiz.scoringPolicy.approval)}`,
    `- حالة مراجعة الاختبار: ${content.reviewState}`,
    `- عناصر أدلة مراجعة الاختبار: ${content.quiz.reviewEvidence.length}`,
    '',
  );
  if (content.quiz.questions.length) {
    content.quiz.questions.forEach((question, index) => {
      const objective = objectiveNames.get(question.objectiveId);
      lines.push(
        `### السؤال ${index + 1} · الإصدار ${question.version}`,
        '',
        question.prompt,
        objective ? `الهدف: ${objective}` : `مرجع الهدف: ${question.objectiveId}`,
        '',
        ...question.options.map((option) => `- ${option.text}${option.id === answerKey.get(question.id) ? ' (الإجابة الصحيحة)' : ''}`),
        '',
        `التفسير: ${question.explanation}`,
        `عناصر أدلة مراجعة السؤال: ${question.reviewEvidence.length}`,
        '',
      );
    });
  } else lines.push('لا توجد أسئلة اختبار مسجلة.', '');

  lines.push(
    '## التقييم العملي الذاتي',
    '',
    ...(rubricWorksheet ? ['- ورقة دليل فارغة مرفقة: [افتح ورقة الدليل](./' + rubricWorksheet.filename + ')؛ عبّئ نسخة محلية، بلا استيراد أو اختيارات محفوظة.', ''] : []),
    `- ${content.practicalAssessment.title} · version ${content.practicalAssessment.version}`,
    `- عناصر أدلة مراجعة المعايير: ${content.practicalAssessment.reviewEvidence.length}`,
    `- سلم التقدير: ${content.practicalAssessment.scale.id} · الإصدار ${content.practicalAssessment.scale.version}`,
    `- قاعدة الإكمال: ${content.practicalAssessment.scale.completionRule}`,
    `- ملخص السلم: ${content.practicalAssessment.scale.summary}`,
    `- اعتماد السلم: ${approvalSummary(content.practicalAssessment.scale.approval)}`,
    '',
    '### مستويات التقدير الوصفية',
    '',
    content.practicalAssessment.scale.levels.length
      ? content.practicalAssessment.scale.levels.map((level) => `- ${level.label}: ${level.description}`).join('\n')
      : '- لا توجد مستويات تقدير مسجلة.',
    '',
    '### مخرجات التقييم',
    '',
    listMarkdown(content.practicalAssessment.outputs.map((output) => `${output.id}: ${output.description}`), 'لا توجد مخرجات تقييم مسجلة.'),
    '',
    '### المعايير',
    '',
  );
  if (content.practicalAssessment.criteria.length) {
    content.practicalAssessment.criteria.forEach((criterion, index) => {
      lines.push(
        `#### المعيار ${index + 1} · الإصدار ${criterion.version}: ${criterion.name}`,
        '',
        criterion.description,
        `سؤال الدليل: ${criterion.evidencePrompt}`,
        `المخرج المتوقع: ${outputNames.get(criterion.outputId) ?? criterion.outputId}`,
        `عناصر أدلة مراجعة المعيار: ${criterion.reviewEvidence.length}`,
        '',
      );
    });
  } else lines.push('لا توجد معايير تقييم مسجلة.', '');
  lines.push(
    'التقييم الذاتي وصف لما سجله المتعلم؛ ولا يمثل مراجعة مستقلة أو قرار إتقان أو شهادة إكمال.',
    '',
  );
  return `${lines.join('\n')}\n`;
}

export function summarizeLearningExport(snapshot: LearningExportSnapshot) {
  const unavailable = Object.entries(snapshot.storageStatus).filter(([, status]) => status !== 'available');
  const unresolvedCount = snapshot.unresolvedBookmarks.length + snapshot.unresolvedRecentlyViewed.length
    + snapshot.checklistActivity.unresolvedHistoricalKeys.length;
  return [
    '# ملخص حزمة التعلم المحلية',
    '',
    `تاريخ إنشاء اللقطة: ${snapshot.generatedAt}`,
    'النطاق: سجلات المتصفح الحالي على هذا الجهاز فقط. لا تتضمن هذه الحزمة مزامنة أو استعادة لجهاز آخر.',
    LEARNER_EXPORT_READ_ONLY_NOTICE,
    '',
    '## السجلات المتاحة',
    '',
    `- قائمة الموضوعات التي زرتها مؤخرًا: ${activityCount(snapshot.recentlyViewed.length, snapshot.storageStatus.recentlyViewed)} معرّفًا. القائمة تحتفظ بآخر خمسة موضوعات معروفة ولا تحتوي على وقت أو مدة قراءة.`,
    `- الموضوعات المفضلة: ${activityCount(snapshot.bookmarks.length, snapshot.storageStatus.bookmarks)} معرّفًا.`,
    `- محاولات الاختبار المسجلة: ${activityCount(snapshot.quizAttempts.length, snapshot.storageStatus.quizAttempts ?? snapshot.storageStatus.learningRecords)}. نتائج الفحص الذاتي التي تسبق اعتماد السياسة تظهر كمعاينة.`,
    `- تقييمات عملية ذاتية: ${activityCount(snapshot.practicalAssessments.length, snapshot.storageStatus.practicalAssessments ?? snapshot.storageStatus.learningRecords)}. أحكام المتعلم منفصلة عن التحقق المستقل.`,
    `- أحداث الشارات المحفوظة: ${activityCount(snapshot.badgeAwardEvents.length, snapshot.storageStatus.badgeAwards)}. تعرضها اللوحة فقط عند وجود سياسة معتمدة بقرار موثق.`,
    `- مجموعات قوائم التحقق التي تحتوي على اختيارات: ${activityCount(snapshot.checklistActivity.entries.length, snapshot.storageStatus.checklists)}. الاختيارات لا تثبت صحة مخرج المشروع.`,
    `- تخصيصات البرومبتات اليدوية في اللقطة: ${activityCount(Object.keys(snapshot.promptCustomizations).length, snapshot.storageStatus.promptCustomizations)}.`,
    '',
    PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS,
    WORKSHOP_ARCHIVE_EXCLUSION,
    PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS,
    PROMPT_ARCHIVE_RECORD_EVIDENCE,
    '',
    '## حالة التخزين المحلي وقت إنشاء الحزمة',
    '',
    ...Object.entries(snapshot.storageStatus).map(([key, status]) => `- ${key}: ${status}`),
    unavailable.length
      ? '- بعض السجلات لم يتسنّ تأكيد قراءتها أو حفظها؛ راجع الحالة أعلاه. قد لا تمثل الحزمة كامل البيانات الموجودة في المتصفح.'
      : '- أمكن قراءة مصادر السجلات المحلية. يظل هذا تصديرًا من الجهاز الحالي فقط.',
    unresolvedCount
      ? `- توجد ${unresolvedCount} معرّفات تاريخية غير محسومة. أُبقيت منفصلة ولم تُنسب إلى موضوع حديث.`
      : '- لا توجد معرّفات تاريخية غير محسومة ضمن السجلات المعروضة.',
    '',
    '## تفسير النتائج',
    '',
    '- فتح الموضوع يسجل زيارة فقط؛ لا يحسب وقت القراءة ولا إكمال الموضوع.',
    '- نتائج الاختبار تُحفظ كسجل فحص ذاتي بإجابات وإصدارات الأسئلة. لا تعني اعتماد الإتقان.',
    '- قوائم التحقق ومعايير التقييم العملي أحكام ذاتية للمتعلم، ولا تقدم تقييمًا مستقلًا لمشروعه.',
    '- لا تتضمن ملفات Learner Project الموجودة خارج التطبيق على جهاز المتعلم.',
    '',
  ].join('\n');
}

function uniqueUnavailableLearnerOutputs(topics: TopicItem[], prompts: PromptLibraryRecord[]) {
  const byName = new Map<string, { topicSlugs: Set<string>; promptSlugs: Set<string> }>();
  for (const topic of topics) {
    for (const name of topic.outputs) {
      const sources = byName.get(name) ?? { topicSlugs: new Set<string>(), promptSlugs: new Set<string>() };
      sources.topicSlugs.add(topic.slug);
      byName.set(name, sources);
    }
  }
  for (const prompt of prompts) {
    for (const name of prompt.outputFiles) {
      const sources = byName.get(name) ?? { topicSlugs: new Set<string>(), promptSlugs: new Set<string>() };
      sources.promptSlugs.add(prompt.slug);
      byName.set(name, sources);
    }
  }
  return [...byName.entries()].map(([name, sources]) => ({
    name,
    sourceTopicSlugs: [...sources.topicSlugs],
    sourcePromptSlugs: [...sources.promptSlugs],
    status: 'not-included',
    reason: 'مخرج متوقع لمشروع المتعلم؛ التطبيق لا يملك ملفًا صادرًا من مشروع المتعلم لإدراجه.',
  }));
}

function activityCount(count: number, status: string) {
  if (status === 'available') return String(count);
  return `${count} في اللقطة الحالية؛ غير مؤكدة (${status})`;
}

const projectDraftResources = AUTHORED_PROJECT_DRAFTS.map(draft => ({
  ...draft,
  archivePath: `resources/project-drafts/${draft.path.split('/').at(-1)}`,
}));

function standaloneDraftReader(topics: TopicItem[], includeCourseIndex: boolean) {
  const includedTopics = new Map(topics.map(topic => [topic.slug, topic]));
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>قراءة مسودات Markdown</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 1rem/1.8 system-ui, sans-serif; margin: 0; padding: 1rem; }
  main { margin: auto; max-width: 48rem; }
  section { border-block-start: 1px solid GrayText; margin-block-start: 2rem; }
  .draft-links { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 12rem), 1fr)); gap: .4rem; list-style: none; padding: 0; }
  .draft-links a, .draft-return, .draft-file-link, .draft-related-link { display: inline-flex; flex-wrap: wrap; align-items: center; min-block-size: 44px; min-inline-size: 44px; max-inline-size: 100%; overflow-wrap: anywhere; box-sizing: border-box; }
  .draft-file-link, .draft-related-link { border: 1px solid GrayText; border-radius: .45rem; padding: .25rem .6rem; column-gap: .25rem; }
  .draft-file-link bdi, .draft-related-link span { min-inline-size: 0; overflow-wrap: anywhere; }
  .draft-links a { display: flex; padding: .15rem .6rem; border: 1px solid GrayText; border-radius: .45rem; box-sizing: border-box; }
  h2:target, :focus-visible { outline: 2px solid currentColor; outline-offset: .2rem; }
  pre, code { overflow-wrap: anywhere; }
  pre { white-space: pre-wrap; padding: .75rem; border: 1px solid GrayText; border-radius: .6rem; }
  .resume-card summary { min-block-size: 44px; box-sizing: border-box; padding-block: .35rem; cursor: pointer; }
  .resume-card pre { font: inherit; }
  @media print { .draft-picker, .draft-return { display: none; } }
</style>
</head>
<body><main><h1>قراءة مسودات Markdown</h1>
<p>هذه نصوص تعليمية قابلة للتحديد والنسخ من الحزمة، وليست ملفات قادمة من مشروعك. انسخ المسودة اللي تحتاجها لملف مشروعك وعبّي النسخة هناك.</p>
<nav class="draft-picker" aria-labelledby="draft-picker-title">
  <h2 id="draft-picker-title" tabindex="-1">فهرس مسودات المشروع</h2>
  <ul class="draft-links">${projectDraftResources.map(draft =>
    `<li><a href="#${escapeHtmlAttribute(draft.id)}">${escapeHtmlText(draft.title)}</a></li>`).join('')}</ul>
</nav>
${includeCourseIndex ? '<a class="draft-return" href="../../index.html#drafts">ارجع لقسم المسودات في فهرس الحزمة</a>' : ''}
<p><a class="draft-file-link" href="#${COURSE_NEXT_ACTION_READER_ID}">افتح بطاقة خطوتك الجاية (ملف نصي فارغ)</a></p>
<section class="resume-card" aria-labelledby="${COURSE_NEXT_ACTION_READER_ID}">
  <h2 id="${COURSE_NEXT_ACTION_READER_ID}" tabindex="-1">بطاقة خطوتي الجاية</h2>
  <p>إذا توقّفت فترة أو فقدت الاتصال، اكتب آخر نتيجة تأكدت منها ونسختها، وحدّد إجراءً واحدًا والدليل اللي رح تراجعه بعده. البطاقة نفسها فارغة دائمًا؛ ما بترجع سجلات المتصفح ولا تحفظها أو تزامنها. احتفظ بنسخة خاصة خارج الحزمة قبل تعبئتها، ولا تعدّها تقرير اختبار.</p>
  <a class="draft-file-link" href="./${COURSE_NEXT_ACTION_RESOURCE.filename}">افتح بطاقة الاستئناف: <bdi dir="ltr">${COURSE_NEXT_ACTION_RESOURCE.filename}</bdi></a>
  <details><summary>اقرأ النص الفارغ هنا</summary><pre tabindex="0" dir="auto" aria-label="نص بطاقة خطوتي الجاية">${escapeHtmlText(COURSE_NEXT_ACTION_TEXT)}</pre></details>
  <a class="draft-return" href="../training-files.html#${escapeHtmlAttribute(trainingFileEntryId(COURSE_NEXT_ACTION_RESOURCE.path))}" aria-label="ارجع لمدخل الملف في فهرس التدريب: ${COURSE_NEXT_ACTION_RESOURCE.filename}">ارجع لمدخل البطاقة في فهرس التدريب</a>
</section>

${projectDraftResources.map(draft => {
  const topic = includedTopics.get(draft.topic);
  return `<section aria-labelledby="${draft.id}">
  <h2 id="${draft.id}" tabindex="-1">${escapeHtmlText(draft.title)}</h2>
  <p>${escapeHtmlText(draft.guidance)}</p>
  <p>الملف داخل الحزمة: <code dir="ltr">${escapeHtmlText(draft.archivePath)}</code></p>
  <p>المسار المقترح لنسختك داخل مشروعك: <code dir="ltr">${escapeHtmlText(draft.path)}</code>. انسخ الملف المرفق أولًا وعبّئ النسخة، واترك أصل الحزمة كما هو.</p>
  <a class="draft-file-link" href="./${encodeURIComponent(draft.archivePath.split('/').at(-1)!)}">افتح الملف المرفق: <bdi dir="ltr">${escapeHtmlText(draft.archivePath.split('/').at(-1)!)}</bdi></a>
  <pre tabindex="0" dir="auto" aria-label="نص مسودة ${escapeHtmlAttribute(draft.title)}">${escapeHtmlText(draft.markdown)}</pre>
  ${topic ? `<p><a class="draft-related-link" href="../../course/topics/${encodeURIComponent(topic.slug)}/lesson.html"><span>الدرس المرتبط: ${escapeHtmlText(topic.title)}</span></a></p>` : '<p>الدرس المرتبط غير مرفق في هذه الحزمة؛ المسودة نفسها متاحة.</p>'}
  <a class="draft-return" href="#draft-picker-title">ارجع لفهرس المسودات ↑</a>
</section>`}).join('\n')}
</main></body></html>
`;
}

/** Shared authored resources. No learner snapshot or browser storage enters this path. */
function buildCourseMaterialContents(
  topics: TopicItem[],
  learningContents: TopicLearningContent[],
  prompts: PromptLibraryRecord[],
  referenceTemplates: readonly ExportReferenceTemplate[],
  groups?: CourseArchiveGroup[],
) {
  const files: ZipArchiveFile[] = [];
  const groupByTopic = new Map((groups ?? []).flatMap(group => group.topics.map(topic => [topic.slug, group] as const)));
  const includedTopics = new Map(topics.map(topic => [topic.slug, topic]));
  const labs = includedLocalLabs(topics);
  const standaloneFiles = topics.flatMap(topic => { const file = standaloneBrowserLab(topic.slug, topic.htmlContent); return file ? [file] : []; });
  const pythonFiles = topics.flatMap(topic => { const file = standalonePythonLab(topic.slug, topic.htmlContent); return file ? [file] : []; });
  const nodeFiles = topics.flatMap(topic => { const file = standaloneNodeLab(topic.slug, topic.htmlContent); return file ? [file] : []; });
  const bashFiles = topics.flatMap(topic => { const file = standaloneBashLab(topic.slug, topic.htmlContent); return file ? [file] : []; });
  const frameworkFiles = topics.flatMap(topic => { const file = standaloneFrameworkLab(topic.slug, topic.htmlContent); return file ? [file] : []; });
  const supplementalFiles = topics.flatMap(topic => {
    const anchors = new Set(authoredHeadingSections(topic.htmlContent).map(([id]) => id));
    return supplementalExampleSources(topic.slug, topic.htmlContent).filter(file => anchors.has(file.anchor));
  });
  const composeFiles = topics.flatMap(topic => { const file = standaloneComposeLab(topic.slug, topic.htmlContent); return file ? [file] : []; });
  const sourcePacks = topics.flatMap(topic => {
    const pack = buildLabSourcePack(topic.slug, topic.htmlContent);
    return pack ? [pack] : [];
  });
  // Also used by the seven production supplement labs, even in a partial core-topic archive.
  files.push({ path: localLabLogResource.path, contents: LOCAL_LAB_LOG });
  if (hasLabEvidenceRounds(labs)) {
    files.push({ path: labEvidenceHostResource.path, contents: LAB_EVIDENCE_HOST_TEXT });
    files.push({ path: labEvidenceStudentResource.path, contents: LAB_EVIDENCE_STUDENT_TEXT });
    files.push({ path: labEvidencePrintResource.path, contents: renderLabEvidencePrintSheet() });
  }
  if (hasAgentTaskReviewLabs(labs)) {
    files.push({ path: agentTaskReviewResource.path, contents: AGENT_TASK_REVIEW_TEXT });
    files.push({ path: agentTaskStudentResource.path, contents: AGENT_TASK_STUDENT_TEXT });
    files.push({ path: agentTaskPrintResource.path, contents: renderAgentTaskPrintSheet() });
    files.push({ path: agentTaskProjectResource.path, contents: AGENT_TASK_PROJECT_TEXT });
  }
  const rubricEvidenceWorksheets: Omit<NonNullable<ReturnType<typeof rubricEvidenceWorksheet>>, 'text'>[] = [];
  const rubricPrintWorksheets: Omit<NonNullable<ReturnType<typeof rubricPrintSheet>>, 'html'>[] = [];
  for (const [index, topic] of topics.entries()) {
    const content = learningContents.find((item) => item.topicSlug === topic.slug);
    const rubricWorksheet = rubricEvidenceWorksheet(topic, content);
    const printWorksheet = rubricPrintSheet(topic, content);
    files.push({
      path: `course/topics/${topic.slug}/lesson.html`,
      contents: standaloneLesson(topic, includedTopics, prompts, rubricWorksheet, printWorksheet, topics[index - 1], topics[index + 1], groupByTopic.get(topic.slug)),
    });
    files.push({ path: `course/topics/${topic.slug}/learning-summary.md`, contents: summarizeTopicLearning(topic, content) });
    if (rubricWorksheet) {
      const { text, ...metadata } = rubricWorksheet;
      files.push({ path: rubricWorksheet.path, contents: text });
      rubricEvidenceWorksheets.push(metadata);
    }
    if (printWorksheet) {
      const { html, ...metadata } = printWorksheet;
      files.push({ path: printWorksheet.path, contents: html });
      rubricPrintWorksheets.push(metadata);
    }
    for (const example of PLANTUML_TRAINING_SOURCES.filter(source => source.topicSlug === topic.slug)) {
      files.push({ path: plantUmlSourceArchivePath(example), contents: example.source });
    }
    if (topic.slug === MERMAID_MEANING_TOPIC) {
      for (const example of MERMAID_MEANING_EXAMPLES) {
        files.push({ path: mermaidMeaningArchivePath(example), contents: example.source });
      }
    }
    if (topic.diagramCount > 0) {
      for (const perspective of DIAGRAM_PERSPECTIVES) {
        files.push({
          path: `course/topics/${topic.slug}/diagrams/${perspective.id}.mmd`,
          contents: `%% ${topic.title} — ${perspective.label}\n${getTopicMermaidDiagram(topic, perspective.id)}\n`,
        });
      }
    }
  }
  for (const file of standaloneFiles) files.push({ path: standaloneBrowserLabArchivePath(file), contents: file.source });
  for (const file of pythonFiles) files.push({ path: standalonePythonLabArchivePath(file), contents: file.source });
  for (const file of nodeFiles) files.push({ path: standaloneNodeLabArchivePath(file), contents: file.source });
  for (const file of bashFiles) files.push({ path: standaloneBashLabArchivePath(file), contents: file.source });
  for (const file of frameworkFiles) files.push({ path: standaloneFrameworkLabArchivePath(file), contents: file.source });
  for (const file of supplementalFiles) files.push({ path: supplementalExampleSourcePath(file), contents: file.source });
  for (const file of composeFiles) files.push({ path: standaloneComposeLabArchivePath(file), contents: file.source });
  for (const pack of sourcePacks) {
    for (const file of buildLabSourcePackFiles(pack)) files.push({ path: buildLabSourcePackArchiveRoot(pack) + '/' + file.path, contents: file.contents });
  }
  for (const content of learningContents) {
    files.push({ path: `course/learning-content/${content.topicSlug}.json`, contents: JSON.stringify(content, null, 2) });
  }

  files.push({ path: draftReaderPath, contents: standaloneDraftReader(topics, groups !== undefined) });
  files.push({ path: COURSE_NEXT_ACTION_RESOURCE.path, contents: COURSE_NEXT_ACTION_TEXT });
  files.push({path:BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path,contents:scenarioAcceptancePack(ACCEPTANCE_SCENARIOS)});
  for (const draft of projectDraftResources) {
    files.push({ path: draft.archivePath, contents: draft.markdown });
  }
  files.push({ path: portfolioEvidenceResource.path, contents: formatPortfolioEvidenceSheet() });
  for (const item of PRODUCTION_SUPPLEMENT_READER_ENTRIES) {
    files.push({ path: item.resource.path, contents: item.source });
  }
  files.push({ path: PRODUCTION_SUPPLEMENT_READER_PATH, contents: renderProductionSupplementReader(groups !== undefined, topics.some(topic=>topic.slug==='project-operations-runbook'&&authoredHeadingSections(topic.htmlContent).some(([id])=>id==='restore-id-history-proof'))) });
  for(const material of MODEL_COMPARISON_MATERIALS)files.push({path:material.path,contents:material.contents});
  for(const sample of PRODUCTION_CSV_SAMPLES)files.push({path:sample.path,contents:sample.contents});
  files.push({path:PRODUCTION_CSV_GUIDE_PATH,contents:renderProductionCsvGuide(groups!==undefined,topics.some(topic=>topic.slug==='python-backend-foundation'&&authoredHeadingSections(topic.htmlContent).some(([id])=>id==='python-csv-roundtrip-proof')),topics.some(topic=>topic.slug==='python-backend-foundation'&&authoredHeadingSections(topic.htmlContent).some(([id])=>id==='python-csv-null-contract-proof')))});
  for (const worksheet of productionWorksheetResources) {
    files.push({ path: worksheet.path, contents: PRODUCTION_WORKSHEET_TEXT[worksheet.lesson] });
  }
  const referencePromptLinks = referenceTemplates.flatMap(template => {
    const route = referencePromptRouteForOutline(template);
    const prompt = route && prompts.find(item => item.slug === route.promptSlug);
    return route && prompt ? [{ template, route, prompt, outlinePath: `resources/reference-guides/${safeFileSlug(template.name)}.md` }] : [];
  });
  for (const template of referenceTemplates) {
    const path = `resources/reference-guides/${safeFileSlug(template.name)}.md`;
    const link = referencePromptLinks.find(item => item.template === template);
    files.push({
      path,
      contents: [
        `# ${template.name}`,
        '',
        '**نوع المادة: مخطط حقول مرجعي فقط؛ ملف القالب الكامل غير متاح للتنزيل.**',
        '',
        `- الموضوع المرتبط: \`${template.topic}\``,
        `- المدخلات: ${template.input}`,
        `- المخرجات المقصودة: ${template.output}`,
        `- دورة الحياة: ${template.lifecycle}`,
        '',
        '## الحقول المتاحة في التطبيق',
        '',
        template.fields,
        '',
        ...(link ? [
          '## برومبت مرتبط، مش ملف قالب',
          '',
          link.route.guidance,
          'العملية: ' + link.prompt.operation,
          'اقرأ النص الأصلي المرفق في [ملف البرومبت](../../prompts/original/' + link.prompt.slug + '.txt). فتح النص لا يرسل البرومبت ولا ينشئ وثيقة.',
          '',
        ] : []),
      ].join('\n'),
    });
  }

  for (const prompt of prompts) {
    const outputLessonReferences = prompt.outputFiles.flatMap(path => {
      const destination = promptOutputDestination(path, topics);
      return destination?.status === 'linked' ? [{ path, topicSlug: destination.slug, topicNumber: destination.number, lessonSummaryPath: `course/topics/${destination.slug}/learning-summary.md`, scope: 'authored-output-guidance-only' }] : [];
    });
    const inputLessonReferences = prompt.inputFiles.flatMap(input => {
      const destination = promptInputDestination(input, topics);
      return destination?.status === 'linked' ? [{ input, match: destination.match, guidancePath: destination.path, topicSlug: destination.slug, topicNumber: destination.number, lessonSummaryPath: `course/topics/${destination.slug}/learning-summary.md`, scope: 'authored-input-guidance-only' }] : [];
    });
    const promptPath = `prompts/original/${prompt.slug}`;
    files.push({ path: `${promptPath}.txt`, contents: prompt.body });
    files.push({
      path: `${promptPath}.json`,
      contents: JSON.stringify({
        slug: prompt.slug,
        number: prompt.number,
        title: prompt.title,
        category: prompt.category,
        difficulty: prompt.difficulty,
        operation: prompt.operation,
        inputFiles: prompt.inputFiles,
        outputFiles: prompt.outputFiles,
        purpose: prompt.purpose,
        benefit: prompt.benefit,
        buildOrder: prompt.buildOrder,
        sourceGroup: prompt.sourceGroup,
        sourceLabel: prompt.sourceLabel,
        topicRefs: prompt.topicRefs,
        sourceRevision: promptSourceRevision(prompt.body),
        ...(outputLessonReferences.length ? { outputLessonReferences } : {}),
        ...(inputLessonReferences.length ? { inputLessonReferences } : {}),
        ...(referencePromptLinks.some(item => item.prompt.slug === prompt.slug) ? {
          relatedReferenceOutlines: referencePromptLinks.filter(item => item.prompt.slug === prompt.slug).map(item => ({
            referenceId: item.route.referenceId,
            name: item.template.name,
            path: item.outlinePath,
            guidance: item.route.guidance,
            scope: 'reference-outline-only',
          })),
        } : {}),
      }, null, 2),
    });
  }

  const templateAvailability = referenceTemplates.map((template) => ({
    name: template.name,
    topic: template.topic,
    includedReferenceOutline: `resources/reference-guides/${safeFileSlug(template.name)}.md`,
    completeTemplateFile: 'not-available',
    reason: 'The application exposes field descriptions only; it does not contain a complete downloadable template file.',
  }));
  const externalVideos = learningContents.flatMap((content) => content.candidateVideos.map((video) => ({
    id: video.id,
    topicSlug: content.topicSlug,
    title: video.title,
    url: video.url,
    availability: video.availability,
    approval: video.approval.state,
    included: false,
    reason: 'External video content is not embedded in the application export.',
  })));
  const standaloneLabFiles = [...standaloneFiles, ...pythonFiles, ...nodeFiles, ...bashFiles, ...frameworkFiles, ...composeFiles];
  const separateDownloadKeys = new Set([...standaloneLabFiles, ...sourcePacks].map(item => `${item.slug}#${item.anchor}`));
  const trainingInventory: TrainingInventory = {
    coreExamples: labs.length,
    coreStandaloneFiles: standaloneLabFiles.length,
    coreSourcePacks: sourcePacks.length,
    coreExamplesWithoutSeparateDownload: labs.filter(lab => !separateDownloadKeys.has(`${lab.slug}#${lab.anchor}`)).length,
    productionSupplementFiles: PRODUCTION_SUPPLEMENT_READER_ENTRIES.length,
    productionWorksheetFiles: productionWorksheetResources.length,
    sharedTrainingLogFiles: files.filter(file => file.path === localLabLogResource.path).length,
  };
  const availability = {
    trainingInventory,
    includedCourseLessons: topics.map((topic) => ({ topicSlug: topic.slug, path: `course/topics/${topic.slug}/lesson.html` })),
    includedTopicSummaries: topics.map((topic) => ({ topicSlug: topic.slug, path: `course/topics/${topic.slug}/learning-summary.md` })),
    includedDiagramSources: topics.flatMap((topic) => topic.diagramCount > 0 ? DIAGRAM_PERSPECTIVES.map((perspective) => ({
      topicSlug: topic.slug,
      perspective: perspective.id,
      path: `course/topics/${topic.slug}/diagrams/${perspective.id}.mmd`,
    })) : []),
    includedAuthoredMermaidExercises: includedTopics.has(MERMAID_MEANING_TOPIC)
      ? MERMAID_MEANING_EXAMPLES.map(example => ({
        topicSlug: MERMAID_MEANING_TOPIC, example: example.id, path: mermaidMeaningArchivePath(example),
        purpose: 'training-example-source',
      })) : [],
    includedPlantUmlTrainingSources: PLANTUML_TRAINING_SOURCES.filter(source => includedTopics.has(source.topicSlug)).map(example => ({
      topicSlug: example.topicSlug, path: plantUmlSourceArchivePath(example), purpose: 'training-example-source',
    })),
    renderedDiagramFilesIncluded: false,
    renderedDiagramAvailabilityNote: 'Mermaid perspectives and authored training sources are included as listed; the ZIP exporter neither runs PlantUML nor generates SVG renders.',
    topicsWithoutApplicationDiagram: topics.filter((topic) => topic.diagramCount <= 0).map((topic) => ({
      topicSlug: topic.slug,
      status: 'not-rendered-by-topic-page',
      reason: 'The current topic does not expose the Mermaid viewer in its page data.',
    })),
    includedLearningContent: learningContents.map((content) => ({ topicSlug: content.topicSlug, path: `course/learning-content/${content.topicSlug}.json` })),
    includedRubricEvidenceWorksheets: rubricEvidenceWorksheets,
    includedRubricPrintWorksheets: rubricPrintWorksheets,
    projectDraftReaderPath: draftReaderPath,
    includedBorrowHubAcceptancePack: {filename:BORROWHUB_ACCEPTANCE_PACK_RESOURCE.filename,path:BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path,scenarioCount:ACCEPTANCE_SCENARIOS.length,scope:'original-case-study-drafts-not-run',interactivePageIncluded:false},
    includedCourseNextActionCard: { ...COURSE_NEXT_ACTION_RESOURCE, scope: 'blank-authored-resume-plan' },
    includedProjectDrafts: projectDraftResources.map(draft => ({
      title: draft.title, topicSlug: draft.topic, path: draft.archivePath, suggestedProjectPath: draft.path,
    })),
    includedLocalLabWorksheet: localLabLogResource,
    includedLabEvidenceHostCard: hasLabEvidenceRounds(labs) ? labEvidenceHostResource : null,
    includedLabEvidenceStudentWorksheet: hasLabEvidenceRounds(labs) ? labEvidenceStudentResource : null,
    includedLabEvidencePrintWorksheet: hasLabEvidenceRounds(labs) ? labEvidencePrintResource : null,
    includedAgentTaskReview: hasAgentTaskReviewLabs(labs) ? agentTaskReviewResource : null,
    includedAgentTaskStudentWorksheet: hasAgentTaskReviewLabs(labs) ? agentTaskStudentResource : null,
    includedAgentTaskPrintWorksheet: hasAgentTaskReviewLabs(labs) ? agentTaskPrintResource : null,
    includedAgentTaskProjectWorksheet: hasAgentTaskReviewLabs(labs) ? agentTaskProjectResource : null,
    includedLocalLabExamples: labs.map(lab => ({ topicSlug: lab.slug, title: lab.name, path: lab.path, anchor: lab.anchor, source: "inside-included-lesson" })),
    includedStandaloneBrowserLabs: standaloneFiles.map(file => ({
      topicSlug: file.slug, anchor: file.anchor, filename: file.filename, path: standaloneBrowserLabArchivePath(file),
      source: 'exact-authored-lesson-code', runtime: 'browser', execution: 'manual-open',
    })),
    includedStandalonePythonLabs: pythonFiles.map(file => ({
      topicSlug: file.slug, anchor: file.anchor, filename: file.filename, path: standalonePythonLabArchivePath(file),
      source: 'exact-authored-lesson-code', runtime: 'python', execution: 'manual-terminal',
    })),
    includedStandaloneNodeLabs: nodeFiles.map(file => ({
      topicSlug: file.slug, anchor: file.anchor, filename: file.filename, path: standaloneNodeLabArchivePath(file),
      source: 'exact-authored-lesson-code', runtime: 'node', setup: file.setup, execution: 'manual-terminal',
    })),
    includedStandaloneBashLabs: bashFiles.map(file => ({
      topicSlug: file.slug, anchor: file.anchor, filename: file.filename, path: standaloneBashLabArchivePath(file),
      source: 'exact-authored-lesson-code', runtime: 'bash', setup: file.setup, execution: 'manual-terminal',
    })),
    includedStandaloneFrameworkLabs: frameworkFiles.map(file => ({
      topicSlug: file.slug, anchor: file.anchor, filename: file.filename, path: standaloneFrameworkLabArchivePath(file),
      source: 'exact-authored-lesson-code', runtime: 'python-framework', setup: file.setup, execution: 'manual-terminal',
    })),
    includedStandaloneComposeLabs: composeFiles.map(file => ({
      topicSlug: file.slug, anchor: file.anchor, filename: file.filename, path: standaloneComposeLabArchivePath(file),
      source: 'exact-authored-lesson-code', runtime: 'python-compose', setup: 'compose-cli', execution: 'manual-terminal',
    })),
    includedBuildLabSourcePacks: sourcePacks.map(pack => ({
      topicSlug: pack.slug, anchor: pack.anchor, root: buildLabSourcePackArchiveRoot(pack),
      files: buildLabSourcePackFiles(pack).map(file => file.path),
      source: 'exact-authored-lesson-code-and-instructions', execution: 'requires-prepared-next-project',
    })),
    includedSupplementalExampleSources: supplementalFiles.map(file => ({
      topicSlug: file.slug, anchor: file.anchor, filename: file.filename,
      path: supplementalExampleSourcePath(file), runtime: file.runtime,
      source: 'exact-authored-additional-example', execution: 'manual-terminal',
    })),
    includedProductionWorksheets: productionWorksheetResources,
    includedProductionSupplementLabs: PRODUCTION_SUPPLEMENT_READER_ENTRIES.map(({ resource }) => resource),
    includedProductionSupplementReader: PRODUCTION_SUPPLEMENT_READER_RESOURCE,
    includedModelComparisonMaterials: MODEL_COMPARISON_RESOURCES,
    includedProductionCsvSamples: PRODUCTION_CSV_SAMPLE_RESOURCES,
    productionCsvGuide: {path:PRODUCTION_CSV_GUIDE_PATH,scope:'synthetic-data-inputs-not-learner-evidence'},
    includedPortfolioEvidenceIndex: portfolioEvidenceResource,
    referenceTemplates: templateAvailability,
    learnerProjectOutputsNotIncluded: uniqueUnavailableLearnerOutputs(topics, prompts),
    externalVideosNotDownloaded: externalVideos,
    learnerProjectFilesNotAccessible: true,
  };
  // Project a compact filename list strictly from material paths already
  // assembled. Pack labels lead to their included README, never a fictitious ZIP.
  const actualPaths = new Set(files.map(file => file.path));
  const topicLabel = (slug: string) => {
    const topic = includedTopics.get(slug);
    return topic ? `موضوع ${topic.number}: ${topic.title}` : slug;
  };
  const explanation = (slug: string, anchor?: string) => ({
    path: `course/topics/${slug}/lesson.html${anchor ? '#' + anchor : ''}`,
    label: 'افتح شرح: ' + topicLabel(slug),
  });
  const entries: TrainingFileIndexEntry[] = [
    ...[...availability.includedStandaloneBrowserLabs, ...availability.includedStandalonePythonLabs, ...availability.includedStandaloneNodeLabs,
      ...availability.includedStandaloneBashLabs, ...availability.includedStandaloneFrameworkLabs, ...availability.includedStandaloneComposeLabs].map(file => ({
      kind: 'core-files' as const, filename: file.filename, path: file.path, label: topicLabel(file.topicSlug),
      explanation: explanation(file.topicSlug, file.anchor),
    })),
    ...sourcePacks.map(pack => ({
      kind: 'core-packs' as const, filename: pack.filename, path: buildLabSourcePackArchiveRoot(pack) + '/README.md',
      label: topicLabel(pack.slug), explanation: explanation(pack.slug, pack.anchor),
    })),
    ...[...availability.includedAuthoredMermaidExercises, ...availability.includedPlantUmlTrainingSources].map(file => {
      const filename = file.path.split('/').at(-1)!;
      const topic = includedTopics.get(file.topicSlug);
      const target = topic ? diagramDownloadFiles(topic).find(item => item.filename === filename)?.anchor : undefined;
      return { kind: 'diagram-files' as const, filename, path: file.path, label: topicLabel(file.topicSlug), explanation: explanation(file.topicSlug, target) };
    }),
    ...PRODUCTION_SUPPLEMENT_READER_ENTRIES.map(item => ({
      kind: 'production-files' as const, filename: item.resource.filename, path: item.resource.path,
      label: `محاضرة ${item.resource.lesson}: ${item.title}`,
      explanation: { path: PRODUCTION_SUPPLEMENT_READER_PATH + '#' + item.readerAnchor, label: 'اقرأ دليل مختبر المحاضرة ' + item.resource.lesson },
    })),
    ...productionWorksheetResources.map(item => ({
      kind: 'production-worksheets' as const, filename: item.filename, path: item.path, label: `محاضرة ${item.lesson}: ${item.title}`,
    })),
    { kind: 'training-log', filename: localLabLogResource.filename, path: localLabLogResource.path, label: 'نسخة فارغة لكل تجربة' },
    { kind: 'next-action-card', ...COURSE_NEXT_ACTION_RESOURCE, label: 'بطاقة فارغة لاستئناف خطوة واحدة، لا سجلات محفوظة',
      explanation: { path: draftReaderPath + '#' + COURSE_NEXT_ACTION_READER_ID, label: 'افتح شرح بطاقة خطوتي الجاية' } },

  ];
  const directoryEntries = entries.filter(entry => actualPaths.has(entry.path)).map(entry =>
    entry.explanation && !actualPaths.has(entry.explanation.path.split('#')[0]) ? { ...entry, explanation: undefined } : entry);
  const supplementalDirectory: SupplementalTrainingEntry[] = supplementalFiles.flatMap(file => {
    const path = supplementalExampleSourcePath(file);
    const reader = explanation(file.slug, file.anchor);
    return actualPaths.has(path) && actualPaths.has(reader.path.split('#')[0])
      ? [{ kind: 'supplemental-examples' as const, filename: file.filename, path, label: topicLabel(file.slug), explanation: reader }]
      : [];
  });
  files.push({ path: TRAINING_FILE_INDEX_PATH, contents: renderTrainingFileIndex(directoryEntries, groups !== undefined, supplementalDirectory, true, actualPaths.has(BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path), MODEL_COMPARISON_RESOURCES.every(item=>actualPaths.has(item.path))) });
  files.push({ path: PROMPT_DOCUMENT_INDEX_PATH, contents: renderArchivePromptDocuments(prompts, topics, groups !== undefined) });
  files.push({ path: RUBRIC_WORKSHEET_INDEX_PATH, contents: renderArchiveRubricWorksheetIndex(rubricEvidenceWorksheets, topics, groups !== undefined, rubricPrintWorksheets) });
  const authoredExamples = exampleDirectory(topics);
  files.push({ path: ARCHIVE_EXAMPLE_DIRECTORY_PATH, contents: renderArchiveExampleDirectory(authoredExamples, groups !== undefined, {framework:labs.some(lab=>lab.family==='framework'),node:labs.some(lab=>lab.family==='node')}) });
  return { files, availability: { ...availability, rubricWorksheetIndex: { path: RUBRIC_WORKSHEET_INDEX_PATH, entries: rubricEvidenceWorksheets.length, scope: 'blank-authored-rubric-evidence' }, trainingFileIndex: { path: TRAINING_FILE_INDEX_PATH, entries: directoryEntries.length, scope: 'authored-training-file-shortcuts' }, promptDocumentIndex: archivePromptDocumentInventory(prompts), exampleDirectory: archiveExampleDirectoryInventory(authoredExamples) } };
}

function worksheetSummaryId(lesson: number) {
  return `production-worksheet-${lesson}`;
}

function renderRuntimeReadiness(group: { id: string; readiness: { observation: string; decision: string } }) {
  return `<div data-runtime-readiness-example="${escapeHtmlAttribute(group.id)}"><p><strong>مثال افتراضي:</strong> <bdi dir="auto">${escapeHtmlText(group.readiness.observation)}</bdi></p><p><strong>شو تسجّل؟</strong> ${escapeHtmlText(group.readiness.decision)}</p></div>`;
}

function courseArchiveIndex(groups: CourseArchiveGroup[], includePracticeSheet: boolean, prompts: readonly PromptLibraryRecord[], inventory: TrainingInventory) {
  const label = (group: typeof groups[number]) => `${group.number ? `<bdi>${escapeHtmlText(group.number)}</bdi> · ` : ''}${escapeHtmlText(group.title)}`;
  const labs = includedLocalLabs(groups.flatMap(group => group.topics));
  const diagramSources = includedDiagramSourceExercises(groups.flatMap(group => group.topics));
  const relatedDiagramSources = includedRelatedDiagramSources(groups.flatMap(group => group.topics));
  const diagramDirectoryCards = [...diagramSources, ...relatedDiagramSources];
  const standaloneFiles = new Map<string, NonNullable<ReturnType<typeof standaloneBrowserLab>>>(groups.flatMap(group => group.topics).flatMap(topic => {
    const file = standaloneBrowserLab(topic.slug, topic.htmlContent);
    return file ? [[file.slug, file] as const] : [];
  }));
  const pythonFiles = new Map<string, NonNullable<ReturnType<typeof standalonePythonLab>>>(groups.flatMap(group => group.topics).flatMap(topic => {
    const file = standalonePythonLab(topic.slug, topic.htmlContent);
    return file ? [[file.slug, file] as const] : [];
  }));
  const nodeFiles = new Map<string, NonNullable<ReturnType<typeof standaloneNodeLab>>>(groups.flatMap(group => group.topics).flatMap(topic => {
    const file = standaloneNodeLab(topic.slug, topic.htmlContent);
    return file ? [[file.slug, file] as const] : [];
  }));
  const bashFiles = new Map<string, NonNullable<ReturnType<typeof standaloneBashLab>>>(groups.flatMap(group => group.topics).flatMap(topic => {
    const file = standaloneBashLab(topic.slug, topic.htmlContent);
    return file ? [[file.slug, file] as const] : [];
  }));
  const frameworkFiles = new Map<string, NonNullable<ReturnType<typeof standaloneFrameworkLab>>>(groups.flatMap(group => group.topics).flatMap(topic => {
    const file = standaloneFrameworkLab(topic.slug, topic.htmlContent);
    return file ? [[file.slug, file] as const] : [];
  }));
  const composeFiles = new Map<string, NonNullable<ReturnType<typeof standaloneComposeLab>>>(groups.flatMap(group => group.topics).flatMap(topic => {
    const file = standaloneComposeLab(topic.slug, topic.htmlContent);
    return file ? [[file.slug, file] as const] : [];
  }));
  const sourcePacks = new Map(groups.flatMap(group => group.topics).flatMap(topic => {
    const pack = buildLabSourcePack(topic.slug, topic.htmlContent);
    return pack ? [[pack.slug as string, pack] as const] : [];
  }));
  const runtimeGroups = localLabRuntimeGroups(labs);
  const pythonDataPracticeCount=pythonDataPracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>PYTHON_DATA_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const sqlitePracticeCount=sqlitePracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>SQLITE_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const cachePracticeCount=cachePracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>CACHE_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const frameworkPracticeCount=frameworkPracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>FRAMEWORK_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const postgresPracticeCount=postgresPracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>POSTGRES_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const nodePracticeCount=nodePracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>NODE_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const typescriptPracticeCount=typescriptPracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>TYPESCRIPT_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const gitPracticeCount=gitPracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>GIT_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const browserPracticeCount=browserPracticeExamples(exampleDirectory(groups.flatMap(group=>group.topics).filter(topic=>BROWSER_PRACTICE_CANDIDATES.some(candidate=>candidate.slug===topic.slug)))).length;
  const starterLabs = localLabStarterOptions(labs);
  const startingQuestions = localLabStartingQuestions(labs);
  const questionGroups = localLabQuestionGroups(startingQuestions);
  const numberedLabs = localLabsByTopicNumber(labs);
  // Only actual included topics with unambiguous numbers get shortcuts.
  // Keep all lesson cards in the group index even if numbers conflict.
  const numberedTopics = groups.flatMap(group => group.topics)
    .map(topic => ({ topic, number: normalizeTopicNumber(topic.number) }))
    .filter((entry): entry is { topic: TopicItem; number: string } => entry.number !== null);
  const numberCounts = new Map<string, number>();
  for (const entry of numberedTopics) numberCounts.set(entry.number, (numberCounts.get(entry.number) ?? 0) + 1);
  const numberLinks = numberedTopics.filter(entry => numberCounts.get(entry.number) === 1)
    .sort((a, b) => Number(a.number) - Number(b.number));
  const returnToSections = '<a class="back-link" href="#archive-section-nav">ارجع لاختصارات أقسام الحزمة</a>';
  const numberIndex = numberLinks.length ? `<details class="archive-number-index">
<summary id="archive-number-index">بعرف رقم الموضوع (${numberLinks.length})</summary>
<p id="archive-number-help">هاي أرقام مواضيع المسار الأساسية المرفقة ذات الرقم غير المكرر، مش أرقام محاضرات الإنتاج. الرقم بيوصلك لبطاقة الدرس حتى تختار الشرح أو الملخص؛ ما بيفتح ملف لحاله.</p>
<nav aria-label="اختصارات أرقام المواضيع المرفقة" aria-describedby="archive-number-help" class="archive-number-grid">${numberLinks.map(({ topic }) =>
    `<a href="#${escapeHtmlAttribute(archiveLessonRowId(topic.slug))}" aria-label="موضوع ${escapeHtmlAttribute(topic.number)}: ${escapeHtmlAttribute(topic.title)}"><bdi dir="ltr">${escapeHtmlText(topic.number)}</bdi></a>`).join('')}</nav>
${returnToSections}
</details>` : '';

  const groupLinks = groups.map(group => `<li><a href="#${escapeHtmlAttribute(group.id)}">${label(group)}</a></li>`).join('\n');
  const corePromptLinks = prompts.filter(prompt => prompt.sourceGroup === 'cheatsheet-core').map(prompt =>
    `<li><a class="back-link worksheet-file-link" href="./prompts/original/${encodeURIComponent(prompt.slug)}.txt"><bdi dir="ltr">Prompt ${escapeHtmlText(prompt.number)}</bdi> · ${escapeHtmlText(prompt.titleAr)}</a></li>`,
  );
  const sections = groups.map(group => `<section class="archive-group" aria-labelledby="${escapeHtmlAttribute(group.id)}">
<h3 tabindex="-1" id="${escapeHtmlAttribute(group.id)}">${label(group)}</h3>
<ul>${group.topics.map(topic => {
    const folder = `course/topics/${encodeURIComponent(topic.slug)}`;
    return `<li class="archive-lesson-links"><bdi dir="ltr" aria-hidden="true">${escapeHtmlText(topic.number)}</bdi>
<a id="${escapeHtmlAttribute(archiveLessonRowId(topic.slug))}" href="${folder}/lesson.html">${escapeHtmlText(topic.title)}</a>
<a href="${folder}/learning-summary.md" aria-label="ملخص Markdown: ${escapeHtmlAttribute(topic.title)}">ملخص <bdi dir="ltr">Markdown</bdi></a>
</li>`;
  }).join('\n')}</ul>
<a class="back-link" href="#lessons">ارجع لفهرس المجموعات ↑</a>
${numberIndex ? '<a class="back-link" href="#archive-number-index">ارجع لفهرس أرقام المواضيع</a>' : ''}
</section>`).join('\n');
  const drafts = projectDraftResources.map(draft => `
<details>
  <summary>${escapeHtmlText(draft.title)} <code dir="ltr">${escapeHtmlText(draft.path)}</code></summary>
  <p>${escapeHtmlText(draft.guidance)}</p>
  <p>الملف داخل الحزمة: <code dir="ltr">${escapeHtmlText(draft.archivePath)}</code></p>
  <a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(draft.archivePath)}">افتح الملف المرفق: <bdi dir="ltr">${escapeHtmlText(draft.archivePath.split('/').at(-1)!)}</bdi></a>
  <pre tabindex="0" dir="auto" aria-label="نص مسودة ${escapeHtmlAttribute(draft.title)}">${escapeHtmlText(draft.markdown)}</pre>
</details>`).join('\n');
  const practiceWorksheet = PRODUCTION_WORKSHEETS.find(item => item.id === TEST_EVIDENCE_WORKSHEET_ID);
  const projectDraft = projectDraftResources.find(draft => draft.id === PROJECT_TEST_RESULTS_DRAFT.id);
  const evidenceChoice = practiceWorksheet && projectDraft ? `<aside aria-labelledby="test-evidence-choice">
  <h3 id="test-evidence-choice">أي قالب فحص أستخدم؟</h3>
  <ul>
    <li><strong>للتدريب:</strong> انتقل إلى <a href="#${worksheetSummaryId(practiceWorksheet.lesson)}">قالب المحاضرة ١٥</a> وافتحه. اختار مستوى الفحص واكتب شو بيثبت وشو ما بيثبت.</li>
    <li><strong>للتسليم:</strong> افتح <a href="${draftReaderPath}#${escapeHtmlAttribute(projectDraft.id)}">مسودة نتائج الاختبارات للمشروع</a>. سجّل معيار القبول، النسخة اللي فحصتها، ومعرّف المحاولة ودليلها.</li>
  </ul>
  <p>مش لازم تعبّي الملفين لنفس النتيجة. إذا وثّقتها بتقرير المشروع، اربط بطاقة الحالة بدل ما تنسخ النتيجة مرة ثانية.</p>
</aside>` : '';
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>فهرس مواد المسار</title>
<style>
  :root { color-scheme: light dark; }
  body { font: 1rem/1.8 system-ui, sans-serif; margin: 0; padding: 1rem; }
  main { margin: auto; max-width: 48rem; }
  a { overflow-wrap: anywhere; }
  li { margin: .25rem 0; }
  .section-links { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.25rem), 1fr)); gap: .5rem; padding: 0; list-style: none; }
  .section-links li { min-inline-size: 0; margin: 0; }
  .section-links a { display: flex; flex-wrap: wrap; align-content: center; align-items: center; justify-content: center; column-gap: .25rem; box-sizing: border-box; min-block-size: 44px; min-inline-size: 44px; block-size: 100%; padding: .35rem .5rem; text-align: center; border: 1px solid GrayText; border-radius: .5rem; }
  .archive-section-nav:target { outline: 2px solid currentColor; outline-offset: .2rem; }
  .group-links { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr)); gap: .5rem; padding: 0; list-style: none; }
  .group-links a, .back-link { display: flex; align-items: center; min-block-size: 44px; padding: .25rem .65rem; }
  .worksheet-file-link { flex-wrap: wrap; gap: .35rem; }
  .supplement-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 19rem), 1fr)); gap: .65rem; margin-block: .85rem; }
  .supplement-card { display: flex; flex-direction: column; min-inline-size: 0; border: 1px solid GrayText; border-radius: .6rem; padding: .6rem; }
  .supplement-card h3 { margin: 0; font-size: 1rem; }
  .supplement-card p { margin-block: .3rem; }
  .supplement-card .supplement-note { flex: 1; }
  .supplement-card .supplement-file { display: flex; flex-direction: column; align-items: flex-start; justify-content: center; box-sizing: border-box; min-block-size: 44px; gap: .15rem; border: 1px solid GrayText; border-radius: .45rem; padding: .35rem .4rem; }
  .supplement-card .supplement-file bdi { font-family: monospace; font-size: .75rem; max-inline-size: 100%; overflow-wrap: anywhere; }
  .supplement-command { font-size: .9rem; }
  .supplement-command code { display: block; box-sizing: border-box; max-inline-size: 100%; overflow-x: auto; white-space: pre; overflow-wrap: normal; text-align: left; font-size: .8rem; border: 1px solid GrayText; border-radius: .35rem; padding: .25rem; margin-block: .15rem; }
  .group-links a { display: block; border: 1px solid GrayText; border-radius: .5rem; }
  .archive-group { margin-block: 1.25rem; padding: .25rem .75rem; border: 1px solid GrayText; border-radius: .6rem; overflow-wrap: anywhere; }
  .archive-group ul { padding-inline-start: 1.25rem; }
  .archive-group .training-inventory { list-style: none; padding: 0; margin-block: .5rem; display: grid; gap: .35rem; }
  .training-inventory li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: start; gap: .5rem; border: 1px solid GrayText; border-radius: .35rem; margin: 0; padding: .35rem .5rem; }
  .training-inventory li bdi { min-inline-size: 2rem; text-align: center; font-variant-numeric: tabular-nums; }
  .archive-lesson-links { display: flex; align-items: baseline; flex-wrap: wrap; gap: .15rem .6rem; padding: .1rem 0; }
  .archive-lesson-links a { display: inline-flex; align-items: center; min-block-size: 44px; max-inline-size: 100%; gap: .25rem; }
  .archive-number-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(44px, 1fr)); gap: .4rem; padding-block-end: .75rem; }
  .archive-number-grid a { display: flex; align-items: center; justify-content: center; min-block-size: 44px; min-inline-size: 44px; border: 1px solid GrayText; border-radius: .45rem; font-weight: 700; }
  .archive-lesson-links a[id]:target { outline: 2px solid currentColor; outline-offset: .2rem; }

  :target { scroll-margin-block-start: .5rem; }
  :focus-visible, h3:target, summary:target { outline: 2px solid currentColor; outline-offset: .2rem; }
  details { border: 1px solid GrayText; border-radius: .6rem; padding-inline: .75rem; margin-block: .5rem; }
  summary { cursor: pointer; min-block-size: 44px; padding-block: .45rem; }
  code, pre { overflow-wrap: anywhere; }
  pre { white-space: pre-wrap; max-block-size: 18rem; overflow: auto; padding: .5rem; border: 1px solid GrayText; }
</style>
</head>
<body><main><h1>فهرس مواد المسار</h1>
<p>فكّ ضغط الحزمة أولًا واترك المجلدات في أماكنها. هذه روابط لقراءة الدروس من الملفات المحلية. ما هو مرفق في الحزمة يفتح كملف محلي. إذا ظهر «على الموقع» داخل درس، افتح المسار المذكور من موقع المسار.</p>
${includePracticeSheet ? `<aside class="archive-group" aria-label="بداية اختيارية"><a class="back-link" href="${archivePracticeSheet.path}">${archivePracticeSheet.title}</a><p>تمرين قصير على دليل اختبار واحد، مع مساحة للكتابة على الورق.</p></aside>` : ''}
${starterLabs.length ? '<aside class="archive-group" aria-label="أول مختبر"><a class="back-link" href="#archive-first-lab">ابدأ بمختبر صغير حسب الأداة المتوفرة</a><p>اختَر تجربة واحدة من المختبرات المرفقة. ما بتحتاج مشروعًا كاملًا للبدء.</p></aside>' : ''}
<p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}">افتح فهرس أمثلة وأقسام الشرح المرفقة</a> للوصول إلى العنوان المطلوب مباشرة داخل الدروس المحلية.</p>
${pythonDataPracticeCount?`<p><a id="${PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID}" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${PYTHON_DATA_PRACTICE_ID}">${escapeHtmlText(PYTHON_DATA_PRACTICE_LINK)}</a> · ${pythonDataPracticeCount} تجربة Python للنسخ من الشرح؛ بيانات اصطناعية دون قاعدة أو خادم أو حزم خارجية.</p>`:''}
${sqlitePracticeCount?`<p><a id="${SQLITE_PRACTICE_ARCHIVE_ENTRY_ID}" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${SQLITE_PRACTICE_ID}">${escapeHtmlText(SQLITE_PRACTICE_LINK)}</a> · ${sqlitePracticeCount} تجربة Python وSQLite للنسخ من الشرح؛ لا حزم إضافية أو خادم قاعدة بيانات.</p>`:''}
${cachePracticeCount?`<p><a id="${CACHE_PRACTICE_ARCHIVE_ENTRY_ID}" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${CACHE_PRACTICE_ID}">${escapeHtmlText(CACHE_PRACTICE_LINK)}</a> · ${cachePracticeCount} تجربة محاكاة Cache والصلاحيات للنسخ من الشرح؛ تحتاج Python القياسي فقط، لا Redis أو تنزيل مستقل.</p>`:''}
${frameworkPracticeCount&&!runtimeGroups.some(group=>group.id==='framework')?`<p><a id="archive-framework-practice-entry" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${FRAMEWORK_PRACTICE_ID}">${escapeHtmlText(FRAMEWORK_PRACTICE_LINK)}</a> · ${frameworkPracticeCount} ${frameworkPracticeCount===1?'تجربة إضافية':'تجارب إضافية'} من الشرح؛ راجع الاعتماديات المكتوبة على بطاقة كل مثال. لا توجد مختبرات أساسية لأطر Python في هذه الحزمة.</p>`:''}
${postgresPracticeCount&&!runtimeGroups.some(group=>group.id==='node')?`<p><a id="archive-postgres-practice-entry" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${POSTGRES_PRACTICE_ID}">${escapeHtmlText(POSTGRES_PRACTICE_LINK)}</a> · ${postgresPracticeCount} ${postgresPracticeCount===1?'تجربة':'تجارب'} PostgreSQL مضمّنة للنسخ من الشرح؛ تحتاج Node.js 24 وPGlite 0.6.4 (التثبيت الأول يحتاج إنترنت). لا يوجد تنزيل مستقل لهذه الأمثلة ولا خادم قاعدة بيانات خارجي؛ لا توجد مختبرات Node.js أساسية في هذه الحزمة.</p>`:''}
${nodePracticeCount?`<p><a id="archive-node-practice-entry" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${NODE_PRACTICE_ID}">${escapeHtmlText(NODE_PRACTICE_LINK)}</a> · ${nodePracticeCount} تجربة Node.js للنسخ من الشرح؛ راجع البطاقة لمعرفة إن كان يلزم Playwright وChromium.</p>`:''}
${typescriptPracticeCount?`<p><a id="${TYPESCRIPT_PRACTICE_ARCHIVE_ENTRY_ID}" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${TYPESCRIPT_PRACTICE_ID}">${escapeHtmlText(TYPESCRIPT_PRACTICE_LINK)}</a> · ${typescriptPracticeCount} تجربة TypeScript للنسخ من الشرح؛ تحتاج مترجم TypeScript محليًا وNode.js. لا تنزيل مستقل.</p>`:''}
${gitPracticeCount?`<p><a id="${GIT_PRACTICE_ARCHIVE_ENTRY_ID}" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${GIT_PRACTICE_ID}">${escapeHtmlText(GIT_PRACTICE_LINK)}</a> · ${gitPracticeCount} تجربة Git للنسخ من الشرح؛ تحتاج Python 3.11+ وGit 2.32+ في مجلدات مؤقتة، لا تنزيل مستقل ولا GitHub.</p>`:''}
${browserPracticeCount?`<p><a id="archive-browser-practice-entry" class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${BROWSER_PRACTICE_ID}">${escapeHtmlText(BROWSER_PRACTICE_LINK)}</a> · ${browserPracticeCount} تجربة HTML للنسخ من الشرح، وليست ملفات تنزيل مستقلة.</p>`:''}
<p><a class="back-link" href="./${TRAINING_FILE_INDEX_PATH}">افتح اختصار أسماء ملفات التدريب</a> للوصول لاسم ملف محدد بلا فتح الشروحات واحدًا واحدًا.</p>
<p><a class="back-link" href="./${RUBRIC_WORKSHEET_INDEX_PATH}">افتح فهرس أوراق دليل التقييم المرفقة</a> للوصول للورقة حسب اسمها أو رقم موضوعها.</p>
<p><a class="back-link" href="./${PROMPT_DOCUMENT_INDEX_PATH}">افتح فهرس وثائق البرومبتات المرفقة</a> لاختيار مدخل أو مخرج حسب الاسم.</p>
<nav id="archive-section-nav" class="archive-section-nav" tabindex="-1" aria-label="أقسام الحزمة">
<ul class="section-links"><li><a href="#archive-resource-scope">شو بيفتح بدون نت؟</a></li>
<li><a href="#drafts">مسودات <bdi dir="ltr">Markdown</bdi></a></li>
<li><a href="#production-worksheets">قوالب محاضرات الإنتاج</a></li>
<li><a href="#${ARCHIVE_PRODUCTION_SUPPLEMENT_ID}">مختبرات الإنتاج الإضافية</a></li>
${labs.length ? '<li><a href="#archive-local-labs">مختبرات التشغيل المحلي</a></li>' : ''}
${diagramDirectoryCards.length ? `<li><a href="#archive-diagram-sources">${diagramSources.length ? 'تمارين مصادر المخططات' : 'مصادر مخططات من دروس أخرى'}</a></li>` : ''}
${corePromptLinks.length ? '<li><a href="#original-core-prompts">البرومبتات الأصلية الأساسية</a></li>' : ''}
<li><a href="#lessons">الدروس</a></li>
${numberIndex ? '<li><a href="#archive-number-index">أرقام المواضيع</a></li>' : ''}
</ul></nav>
${numberIndex}
<aside class="archive-group" aria-labelledby="archive-resource-scope">
<h2 id="archive-resource-scope" tabindex="-1">شو بيفتح بدون نت؟</h2>
<ul>
  <li><strong>من الملفات المرفقة:</strong> شروحات الدروس وملخّصاتها، مسودات وقوالب للتعبئة، ونصوص البرومبتات. إذا في مخطط للدرس، افتح مصدر <bdi dir="ltr">.mmd</bdi> كنص. الحزمة ما بتولّد صور <bdi dir="ltr">SVG</bdi> من هالمصادر.</li>
  <li><strong>بدّه اتصال:</strong> فيديو خارجي أو محرّر على الإنترنت، وأي جزء مكتوب عليه «على الموقع». وجود رابط أو عنوان فيديو ما يعني إن المحتوى نفسه مرفق.</li>
  <li><strong>مش ضمن الحزمة:</strong> القوالب المرجعية الكاملة وملفات مشروعك وسجلات تقدّمك. قوالب محاضرات الإنتاج مرفقة للتعبئة، وملفات المختبرات الإضافية السبعة مرفقة في فهرس منفصل؛ لكن المحاضرات التفاعلية نفسها بتفتح على الموقع.</li>
</ul>
<h3 id="archive-training-inventory-title">محتويات التدريب في هذه الحزمة</h3>
<ul class="training-inventory" aria-labelledby="archive-training-inventory-title">
${trainingInventoryLines(inventory).map(([id, label, count]) => `<li data-training-inventory="${id}"><span>${escapeHtmlText(label)}</span><bdi dir="ltr"><strong>${count}</strong></bdi></li>`).join('\n')}
</ul>
<p>${escapeHtmlText(trainingInventoryNote)}</p>
<a class="back-link" href="./resources/availability-manifest.json">افتح قائمة الملفات وحدود التوفّر (<bdi dir="ltr">JSON</bdi>)</a>
<details>
  <summary>فتح الفهرس، بس رابط الملف قال إنه مش موجود. شو أعمل؟</summary>
  <ol>
    <li><strong>إذا الرابط لملف مرفق:</strong> افتح <bdi dir="ltr"><code>index.html</code></bdi> من المجلد الناتج بعد فك الضغط، مش من معاينة ملف <bdi dir="ltr">ZIP</bdi>. تأكّد إن مجلدي <bdi dir="ltr"><code>course/</code></bdi> و<bdi dir="ltr"><code>resources/</code></bdi> موجودين جنب الفهرس.</li>
    <li><strong>إذا نقلت الفهرس لحاله:</strong> فكّ الحزمة كاملة في مجلد جديد وافتح الفهرس من هناك. لا تستبدل مجلدًا فيه ملاحظاتك أو قوالب عبّيتها. الملف المرفق ما بيحتاج إنترنت عشان يفتح.</li>
    <li><strong>إذا مكتوب «على الموقع»:</strong> المحتوى مش موجود بهالرابط المحلي. إعادة فك الضغط ما بتضيفه؛ افتح الجزء من موقع المسار لما يكون في اتصال.</li>
  </ol>
  <a class="back-link" href="#lessons">ارجع لقائمة الدروس المرفقة</a>
</details>
${returnToSections}
</aside>
<section aria-labelledby="drafts">
<h2 id="drafts" tabindex="-1">مسودات Markdown</h2>
<a class="back-link" href="${draftReaderPath}#draft-picker-title">افتح قارئ مسودات المشروع المرفق</a>
<a class="back-link worksheet-file-link" href="${draftReaderPath}#${COURSE_NEXT_ACTION_READER_ID}">افتح بطاقة خطوتك الجاية المرفقة: <bdi dir="ltr">${COURSE_NEXT_ACTION_RESOURCE.filename}</bdi></a>
<p>مسودات تعليمية فارغة وليست ملفات مشروعك أو القوالب المرجعية الأربعة عشر. ملف الحزمة هو نقطة البداية؛ انسخ منه لملف مشروعك قبل التعبئة. إذا بدك تشارك المواد، شارك ملف <bdi dir="ltr">ZIP</bdi> الأصلي من لوحة تعلّمي، مش مجلدًا فكّيت ضغطه وضفت فيه ملاحظات أو أدلة خاصة.</p>
${drafts}
${returnToSections}
</section>
<section class="archive-group" aria-labelledby="production-worksheets">
<h2 id="production-worksheets" tabindex="-1">قوالب محاضرات الإنتاج</h2>
<p>هاي ملفات Markdown جاهزة للتعبئة بعد فك الضغط. ما فيها نتائج اختبارات أو سجلات خاصة. المحاضرات التفاعلية نفسها مش مرفقة مع هالقوالب.</p>
${evidenceChoice}
${productionWorksheetResources.map(item => `<details>
  <summary id="${worksheetSummaryId(item.lesson)}">المحاضرة ${item.lesson}: ${escapeHtmlText(item.title)} · <bdi dir="ltr">${escapeHtmlText(item.filename)}</bdi></summary>
  <p>الملف داخل الحزمة: <code dir="ltr">${escapeHtmlText(item.path)}</code></p>
  <a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(item.path)}">افتح الملف المرفق: <bdi dir="ltr">${escapeHtmlText(item.filename)}</bdi></a>
  <pre tabindex="0" dir="auto" aria-label="نص قالب ${escapeHtmlAttribute(item.title)}">${escapeHtmlText(PRODUCTION_WORKSHEET_TEXT[item.lesson])}</pre>
</details>`).join('\n')}
<aside aria-label="ملفات التدريب منفصلة عن قوالب المحاضرات">
<p>إذا بدك كود تدريب فعلي بدل قالب فارغ، انتقل للفهرس المستقل.</p>
<a class="back-link" href="#${ARCHIVE_PRODUCTION_SUPPLEMENT_ID}">افتح مختبرات الإنتاج الإضافية السبعة</a>
<a class="back-link" href="./${PRODUCTION_CSV_GUIDE_PATH}">افتح ${PRODUCTION_CSV_GUIDE_TITLE}</a>
</aside>
<aside aria-labelledby="portfolio-evidence-index">
<h3 id="portfolio-evidence-index">فهرس أدلة ملف الإنجاز</h3>
<p>ملف فارغ تجمع فيه روابط أدلتك. هو منفصل عن قوالب المحاضرات السبعة، ولا يتضمن سجلاتك.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(portfolioEvidenceResource.path)}">افتح الفهرس المرفق: <bdi dir="ltr">${escapeHtmlText(portfolioEvidenceResource.filename)}</bdi></a>
</aside>
${returnToSections}
</section>
<section class="archive-group" aria-labelledby="${ARCHIVE_PRODUCTION_SUPPLEMENT_ID}">
<h2 id="${ARCHIVE_PRODUCTION_SUPPLEMENT_ID}" tabindex="-1">مختبرات الإنتاج الإضافية (${PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.length})</h2>
<p>مختبر واحد لكل محاضرة من 14 إلى 20. ملفات تدريب مستقلة، منفصلة عن مختبرات المواضيع الأساسية وقوالب المحاضرات السبعة الفارغة. كلها Python 3.11+ مع مكتبات قياسية؛ المفسّر نفسه غير مرفق. اقرأ المصدر، وانسخ الملف إلى مجلد تدريب مستقل، ثم شغّله يدويًا من ذلك المجلد. فتح الملف من الفهرس لا يُشغّله تلقائيًا.</p>
<p>كل تجربة ببيانات اصطناعية. شروحات المحاضرات التفاعلية نفسها غير مرفقة؛ نتائج التدريب ليست دليلًا على اختبار مشروعك. الفهرس يعمل بعد فك الضغط بلا شبكة أو JavaScript.</p>
<a class="back-link" href="./${PRODUCTION_SUPPLEMENT_READER_PATH}">افتح دليل قراءة الكود والمخرجات المتوقعة لكل المختبرات</a>
<p>اختَر مختبرًا واحدًا وسجّل المتوقع قبل التشغيل والمرصود بعده في نسخة من السجل الفارغ. إذا لم تشغّله، اترك «لم يُنفّذ».</p>
<a class="back-link worksheet-file-link" href="./${localLabLogResource.path}">افتح سجل المختبر الفارغ: <bdi dir="ltr">${localLabLogResource.filename}</bdi></a>
<div class="supplement-grid">
${PRODUCTION_SUPPLEMENT_DIRECTORY_ENTRIES.map(item => `<aside class="supplement-card" aria-labelledby="${escapeHtmlAttribute(item.archiveId)}">
<h3 id="${escapeHtmlAttribute(item.archiveId)}" tabindex="-1">مختبر إضافي للمحاضرة ${item.resource.lesson}: ${escapeHtmlText(item.title)}</h3>
<p><strong>${escapeHtmlText(item.question)}</strong></p>
<p>${escapeHtmlText(item.activity)}</p>
<p>المكتبة: <bdi dir="ltr">${escapeHtmlText(item.library)}</bdi></p>
<p class="supplement-note"><strong>حدّ الدليل:</strong> ${escapeHtmlText(item.limit)} ${escapeHtmlText(item.archiveNote)}</p>
<p class="supplement-command">أمر التشغيل اليدوي:<code dir="ltr" tabindex="0" aria-label="أمر تشغيل مختبر المحاضرة ${item.resource.lesson}">python3 ${escapeHtmlText(item.resource.filename)}</code></p>
<a class="supplement-file" href="./${escapeHtmlAttribute(item.resource.path)}"><span>${escapeHtmlText(item.archiveLinkTitle)}:</span> <bdi dir="ltr">${escapeHtmlText(item.resource.filename)}</bdi></a>
<a class="back-link" href="./${PRODUCTION_SUPPLEMENT_READER_PATH}#${productionSupplementReaderAnchor(item.resource.lesson)}">اقرأ الكود والمخرجات المتوقعة للمحاضرة ${item.resource.lesson}</a>
<p><strong>خطوتك في مشروعك:</strong> ${escapeHtmlText(item.projectNext)} النتيجة لا تُفترض مسبقًا.</p>
<a class="back-link" href="./resources/production-worksheets/${item.worksheet.artifact}">افتح قالب فحص المحاضرة ${item.resource.lesson}: <bdi dir="ltr">${item.worksheet.artifact}</bdi></a>
</aside>`).join('\n')}
</div>
<a class="back-link" href="#production-worksheets">ارجع لقوالب المحاضرات الفارغة</a>
${returnToSections}
</section>
${corePromptLinks.length ? `<section class="archive-group" aria-labelledby="original-core-prompts">
<h2 id="original-core-prompts" tabindex="-1">البرومبتات الأصلية الأساسية</h2>
<p>هاي نصوص البرومبتات من المكتبة كما وردت في المصدر، بدون تخصيصاتك أو تفاصيل مشروعك. افتح الملف من الفهرس ثم عدّل نسخة منه إذا احتجت.</p>
<ul>${corePromptLinks.join('\n')}</ul>
${returnToSections}
</section>` : ''}
 ${labs.length ? `<section class="archive-group" aria-labelledby="archive-local-labs">
<h2 id="archive-local-labs" tabindex="-1">مختبرات التشغيل المحلي (${labs.length})</h2>
<p>هاي أمثلة بكود كامل موجود داخل شروحات الدروس المرفقة. ${standaloneFiles.size || pythonFiles.size || nodeFiles.size || bashFiles.size || frameworkFiles.size || composeFiles.size || sourcePacks.size ? [
  standaloneFiles.size ? `يتوفر أيضًا ${standaloneFiles.size} ملف HTML تدريبي مستقل مطابق للكود؛ افتح الملف يدويًا بعد قراءة الشرح.` : '',
  pythonFiles.size ? `يتوفر أيضًا ${pythonFiles.size} ملف Python تدريبي مستقل مطابق للكود؛ انسخه إلى مجلد تدريب منفصل وشغّله يدويًا من Terminal بعد قراءة الشرح.` : '',
  nodeFiles.size ? `يتوفر أيضًا ${nodeFiles.size} ملف Node.js تدريبي مستقل مطابق للكود؛ انسخه إلى مجلد تدريب منفصل وشغّله يدويًا من Terminal بعد قراءة الشرح وتجهيز الاعتماديات المذكورة فيه.` : '',
  bashFiles.size ? `يتوفر أيضًا ${bashFiles.size} ملف Bash تدريبي مستقل مطابق للكود؛ انسخه إلى مجلد تدريب منفصل وشغّله يدويًا من Terminal بعد قراءة الشرح؛ ينشئ ملفاته التدريبية في مجلد مؤقت يتركه للفحص.` : '',
  frameworkFiles.size ? `يتوفر أيضًا ${frameworkFiles.size} ملف Python لإطار عمل تدريبي مطابق للكود؛ انسخه إلى مجلد تدريب منفصل وشغّله يدويًا من Terminal بعد قراءة الشرح؛ يتطلب الاعتماديات المذكورة في الدرس، ولا يضم الحزم نفسها.` : '',
  composeFiles.size ? `يتوفر أيضًا ${composeFiles.size} ملف Compose تدريبي مطابق للكود؛ انسخه إلى مجلد تدريب منفصل وشغّله يدويًا من Terminal بعد قراءة الشرح؛ يحتاج أداة Compose ولا يضمها. ينفّذ config فقط.` : '',
  sourcePacks.size ? `توجد ${sourcePacks.size} حزم مصادر تحتاج مشروع Next.js تدريبيًا مهيأ.` : '',
  labs.length > standaloneFiles.size + pythonFiles.size + nodeFiles.size + bashFiles.size + frameworkFiles.size + composeFiles.size + sourcePacks.size ? 'أما بقية المختبرات فانسخ الكود إلى ملف تدريبي جديد.' : '',
].filter(Boolean).join(' ') : 'ليست ملفات تنفيذ مستقلة. افتح الرابط واقرأ تعليمات المختبر وحدّد الكود للنسخ إلى ملف تدريبي جديد.'} لازم تكون الأداة المطلوبة مثبّتة على جهازك؛ بعض المختبرات تحتاج مشروع تدريب مهيأ بالاعتماديات. فتح رابط الشرح لا يشغّل شيئًا، والتجربة لا تثبت إنك اختبرت مشروعك.</p>
<a class="back-link" href="#${ARCHIVE_PRODUCTION_SUPPLEMENT_ID}">قصدي محاضرات الإنتاج: افتح المختبرات الإضافية السبعة</a>
${starterLabs.length ? `<section class="archive-group" aria-labelledby="archive-first-lab">
<h3 id="archive-first-lab" tabindex="-1">جرّب مختبرًا صغيرًا قبل مشروعك</h3>
<p>هاي خيارات بداية من الملفات المتوفرة في هذه الحزمة. اقرأ البطاقة والكود قبل التشغيل؛ اختَر الأداة المثبّتة عندك بدل تثبيت كل الأدوات.</p>
<ul class="group-links">${starterLabs.map(({ question, runNote, lab }) => `<li>
<strong>${escapeHtmlText(question)}</strong>
<div id="archive-starter-scope-${escapeHtmlAttribute(lab.number)}">
<p>البيئة: <bdi dir="ltr">${escapeHtmlText(lab.runtime)}</bdi></p>
<p>شو تقيس: ${escapeHtmlText(lab.evidence)}</p>
<p>حدود التجربة: ${escapeHtmlText(lab.limit)}</p>
${runNote ? `<p><strong>قراءة أم تشغيل؟</strong> ${escapeHtmlText(runNote)}</p>` : ''}</div>
<a class="back-link" href="#${escapeHtmlAttribute(archiveLabRowId(lab.slug))}" aria-describedby="archive-starter-scope-${escapeHtmlAttribute(lab.number)}"><bdi dir="ltr">${escapeHtmlText(lab.number)}</bdi> · ${escapeHtmlText(lab.name)}</a>
<a class="back-link" href="#archive-lab-runtime-${lab.family}" aria-describedby="archive-starter-scope-${escapeHtmlAttribute(lab.number)}" aria-label="افتح فحص التجهيز للموضوع ${escapeHtmlAttribute(lab.number)}">افتح فحص التجهيز</a>
</li>`).join('')}</ul>
<p>اكتب المتوقع، واستخدم مجلدًا وبيانات تدريب منفصلين. إذا تعذّر تشغيل الأداة سجّل «لم يُنفّذ». النجاح في المختبر مش دليل إن مشروعك نجح، والحزمة ليست مشروعًا قابلًا للتشغيل تلقائيًا.</p>
<a class="back-link" href="#archive-lab-log-title">افتح سجل أول تجربة</a>
<a class="back-link" href="#archive-local-labs">ارجع لكل المختبرات حسب البيئة</a>
</section>` : ''}
<nav aria-label="اختَر بيئة المختبر">${runtimeGroups.map(group => `<a class="back-link" href="#archive-lab-runtime-${group.id}"><bdi dir="ltr">${group.label}</bdi> (${group.members.length})</a>`).join('')}</nav>
<p>الفهرس لا يفحص الجهاز. أوامر الإصدارات للقراءة فقط، شغّل المناسب وقارن بالمتطلبات. إذا تعذّر التشغيل اقرأ الشرح وسجّل «لم يُنفّذ».</p>
${startingQuestions.length ? `<details>
<summary>عندك مشكلة محددة؟ اختَر سؤالًا من (${startingQuestions.length})</summary>
<p>هاي اقتراحات بداية للمختبرات المرفقة، مش كل المختبرات. اقرأ البطاقة أولًا لمعرفة البيئة وحدود الدليل؛ ما بيفحص جهازك أو يشغّل الكود.</p>
<nav aria-label="اختَر المختبر من المشكلة">${questionGroups.map(group => `<section aria-labelledby="archive-lab-question-${group.id}"><h3 id="archive-lab-question-${group.id}">${escapeHtmlText(group.label)} (${group.members.length})</h3><div class="group-links">${group.members.map(({ question, lab }) => `<a class="back-link" href="#${escapeHtmlAttribute(archiveLabRowId(lab.slug))}">${escapeHtmlText(question)}</a>`).join('')}</div></section>`).join('')}</nav>
</details>` : ''}

<details>
<summary>بتعرف رقم الموضوع؟ اختَر من (${numberedLabs.length}) مختبر</summary>
<p>أرقام المواضيع الأساسية، وليست أرقام محاضرات الإنتاج. فقط المختبرات المرفقة في هذه الحزمة. افتح البطاقة أولًا لمعرفة الأداة المطلوبة وحدود الدليل.</p>
<nav aria-label="اختَر المختبر حسب رقم الموضوع" class="group-links">${numberedLabs.map(lab => `<a class="back-link" href="#${escapeHtmlAttribute(archiveLabRowId(lab.slug))}"><bdi dir="ltr">${escapeHtmlText(lab.number)}</bdi> · ${escapeHtmlText(lab.name)}</a>`).join('')}</nav>
</details>
${runtimeGroups.map(group => `<section aria-labelledby="archive-lab-runtime-${group.id}">
<h3 id="archive-lab-runtime-${group.id}" tabindex="-1"><bdi dir="ltr">${group.label}</bdi> (${group.members.length})</h3>
<p>${escapeHtmlText(group.note)}</p>
${group.commands.length ? `<details><summary>كيف أتأكّد من أدوات <bdi dir="ltr">${group.label}</bdi>؟</summary><p>${escapeHtmlText(LAB_RUNTIME_READINESS_HELP)}</p><pre dir="ltr" tabindex="0" style="text-align:left" aria-label="أوامر التحقق من ${group.label}">${escapeHtmlText(group.commands.join('\n'))}</pre>${hasPythonAssertModeCheck(group.commands) ? `<div data-python-assert-mode-help><p>${escapeHtmlText(PYTHON_ASSERT_MODE_HELP)}</p></div>` : ''}${renderRuntimeReadiness(group)}</details>` : renderRuntimeReadiness(group)}
<ul class="group-links">${group.members.map(lab => `<li>
<a id="${archiveLabRowId(lab.slug)}" href="./${lab.path}#${lab.anchor}" aria-describedby="archive-lab-scope-${lab.number}"><bdi dir="ltr">${lab.number}</bdi> · ${escapeHtmlText(lab.name)}</a>
<div id="archive-lab-scope-${lab.number}"><p><strong>البيئة:</strong> <bdi dir="ltr">${escapeHtmlText(lab.runtime)}</bdi></p>
<p><strong>شو تقيس:</strong> ${escapeHtmlText(lab.evidence)}</p>
<p><strong>حدود الدليل:</strong> ${escapeHtmlText(lab.limit)}</p></div>
${standaloneFiles.has(lab.slug) ? (() => {
  const file = standaloneFiles.get(lab.slug)!;
  return `<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(standaloneBrowserLabArchivePath(file))}" aria-label="افتح ملف المختبر المرفق: ${escapeHtmlAttribute(file.filename)}">افتح ملف التدريب: <bdi dir="ltr">${escapeHtmlText(file.filename)}</bdi></a><p>يفتح ملف HTML نفسه؛ اقرأ الشرح أولًا.</p>`;
})() : ''}
${pythonFiles.has(lab.slug) ? (() => {
  const file = pythonFiles.get(lab.slug)!;
  return `<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(standalonePythonLabArchivePath(file))}" aria-label="افتح مصدر Python المرفق: ${escapeHtmlAttribute(file.filename)}">افتح مصدر التدريب: <bdi dir="ltr">${escapeHtmlText(file.filename)}</bdi></a><p>مصدر Python نصي لا ينفّذ نفسه؛ راجع تعليمات التشغيل أولًا. ${escapeHtmlText(standalonePythonLabSetup(file.slug))}</p>`;
})() : ''}
${nodeFiles.has(lab.slug) ? (() => {
  const file = nodeFiles.get(lab.slug)!;
  return `<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(standaloneNodeLabArchivePath(file))}" aria-label="افتح مصدر Node.js المرفق: ${escapeHtmlAttribute(file.filename)}">افتح مصدر التدريب: <bdi dir="ltr">${escapeHtmlText(file.filename)}</bdi></a><p>مصدر Node.js نصي لا ينفّذ نفسه؛ راجع تعليمات التشغيل أولًا. ${escapeHtmlText(standaloneNodeLabSetup(file.setup))}</p>`;
})() : ''}
${bashFiles.has(lab.slug) ? (() => {
  const file = bashFiles.get(lab.slug)!;
  return `<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(standaloneBashLabArchivePath(file))}" aria-label="افتح مصدر Bash المرفق: ${escapeHtmlAttribute(file.filename)}">افتح مصدر التدريب: <bdi dir="ltr">${escapeHtmlText(file.filename)}</bdi></a><p>مصدر Bash نصي لا ينفّذ نفسه؛ راجع تعليمات التشغيل أولًا. ${escapeHtmlText(standaloneBashLabSetup(file.setup))}</p>`;
})() : ''}
${frameworkFiles.has(lab.slug) ? (() => {
  const file = frameworkFiles.get(lab.slug)!;
  return `<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(standaloneFrameworkLabArchivePath(file))}" aria-label="افتح مصدر Python للإطار المرفق: ${escapeHtmlAttribute(file.filename)}">افتح مصدر التدريب: <bdi dir="ltr">${escapeHtmlText(file.filename)}</bdi></a><p>مصدر إطار Python نصي لا ينفّذ نفسه؛ راجع تعليمات التشغيل أولًا. ${escapeHtmlText(standaloneFrameworkLabSetup(file.setup))}</p>`;
})() : ''}
${composeFiles.has(lab.slug) ? (() => {
  const file = composeFiles.get(lab.slug)!;
  return `<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(standaloneComposeLabArchivePath(file))}" aria-label="افتح مصدر Compose المرفق: ${escapeHtmlAttribute(file.filename)}">افتح مصدر التدريب: <bdi dir="ltr">${escapeHtmlText(file.filename)}</bdi></a><p>مصدر Compose نصي لا ينفّذ نفسه؛ راجع تعليمات التشغيل أولًا. ${escapeHtmlText(COMPOSE_LAB_SETUP)}</p>`;
})() : ''}
${sourcePacks.has(lab.slug) ? (() => {
  const pack = sourcePacks.get(lab.slug)!;
  return `<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(buildLabSourcePackArchiveRoot(pack))}/README.md" aria-label="افتح تعليمات حزمة مصادر المختبر: ${escapeHtmlAttribute(pack.filename)}">افتح تعليمات حزمة المصادر <bdi dir="ltr">${escapeHtmlText(pack.filename)}</bdi></a><p>${pack.sources.length} من ملفات JSX مرفقة في build-sources؛ تحتاج مشروع Next.js تدريبيًا مجهزًا، وليست مشروعًا يعمل وحده.</p>`;
})() : ''}
</li>`).join('')}</ul>
 ${group.id==='python'&&pythonDataPracticeCount?`<p>${pythonDataPracticeCount} تجارب إضافية لمراجعة البيانات والإعداد بمكتبات Python القياسية؛ انسخ الكود من الشرح ولا تزيد عدّاد الملفات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${PYTHON_DATA_PRACTICE_ID}">${escapeHtmlText(PYTHON_DATA_PRACTICE_LINK)}</a>`:''}
 ${group.id==='python'&&sqlitePracticeCount?`<p>${sqlitePracticeCount} تجارب إضافية باستخدام Python وSQLite؛ راجع بطاقة الذاكرة أو الملفات المؤقتة ولا تزيد عدد ملفات المختبرات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${SQLITE_PRACTICE_ID}">${escapeHtmlText(SQLITE_PRACTICE_LINK)}</a>`:''}
 ${group.id==='python'&&cachePracticeCount?`<p>${cachePracticeCount} تجارب Cache والصلاحيات باستخدام Python القياسي دون Redis، للنسخ من الشرح ولا تزيد عدد الملفات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${CACHE_PRACTICE_ID}">${escapeHtmlText(CACHE_PRACTICE_LINK)}</a>`:''}
 ${group.id==='framework'&&frameworkPracticeCount?`<p>${frameworkPracticeCount} تجارب إضافية من الشرح؛ لا تزيد عدد ملفات المختبرات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${FRAMEWORK_PRACTICE_ID}">${escapeHtmlText(FRAMEWORK_PRACTICE_LINK)}</a>`:''}
 ${group.id==='node'&&postgresPracticeCount?`<p>${postgresPracticeCount} تجارب PostgreSQL مضمّنة تحتاج Node.js 24 وPGlite؛ انسخ الكود من الشرح ولا تزيد عدّاد ملفات المختبرات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${POSTGRES_PRACTICE_ID}">${escapeHtmlText(POSTGRES_PRACTICE_LINK)}</a>`:''}
 ${group.id==='node'&&nodePracticeCount?`<p>${nodePracticeCount} تجارب Node.js إضافية؛ بعضها دون حزم وبعضها يحتاج Playwright وChromium. انسخ الكود من الشرح ولا تزيد عدّاد الملفات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${NODE_PRACTICE_ID}">${escapeHtmlText(NODE_PRACTICE_LINK)}</a>`:''}
 ${group.id==='node'&&typescriptPracticeCount?`<p>${typescriptPracticeCount} تجارب TypeScript إضافية تحتاج مترجم TypeScript محليًا وNode.js. افصل الترجمة والتشغيل ولا تزيد عدد الملفات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${TYPESCRIPT_PRACTICE_ID}">${escapeHtmlText(TYPESCRIPT_PRACTICE_LINK)}</a>`:''}
 ${group.id==='bash'&&gitPracticeCount?`<p>${gitPracticeCount} تجربة Git إضافية تحتاج Python وGit؛ انسخ الكود من الشرح ولا يزيد عدد الملفات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${GIT_PRACTICE_ID}">${escapeHtmlText(GIT_PRACTICE_LINK)}</a>`:''}
 ${group.id==='browser'&&browserPracticeCount?`<p>${browserPracticeCount} تجربة HTML إضافية؛ انسخ الكود من الشرح ولا تزيد عدّاد ملفات المختبرات المرفقة.</p><a class="back-link" href="./${ARCHIVE_EXAMPLE_DIRECTORY_PATH}#${BROWSER_PRACTICE_ID}">${escapeHtmlText(BROWSER_PRACTICE_LINK)}</a>`:''}
<a class="back-link" href="#archive-local-labs">ارجع لاختيار البيئة</a>
</section>`).join('')}
<aside aria-labelledby="archive-lab-log-title">
<h3 id="archive-lab-log-title" tabindex="-1">سجّل دليل مختبر واحد</h3>
<p>قالب تدريبي فارغ؛ انسخ الملف لكل تشغيل وسجّل توقعاتك والمخرجات الفعلية والحدود. ليس تقرير مشروعك أو سجلًا شخصيًا من المتصفح.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(localLabLogResource.path)}">افتح سجل المختبر المرفق: <bdi dir="ltr">${escapeHtmlText(localLabLogResource.filename)}</bdi></a>
<details><summary>اقرأ القالب قبل فتح الملف</summary><pre tabindex="0" dir="auto" aria-label="نص سجل المختبر الفارغ">${escapeHtmlText(LOCAL_LAB_LOG)}</pre></details>
${pythonFiles.has(QUANTITY_LAB_EVIDENCE.slug) ? `<a class="back-link" href="./course/topics/${escapeHtmlAttribute(QUANTITY_LAB_EVIDENCE.slug)}/lesson.html#archive-quantity-evidence">شوف سجلًا معبّأ من تشغيل تدريبي فعلي (الموضوع 38)</a>` : ''}
</aside>
${hasLabEvidenceRounds(labs) ? `<aside aria-labelledby="archive-lab-auction">
<h3 id="archive-lab-auction">مزاد الدليل — ورقة الطالب وبطاقة المدرب</h3>
<p>ثلاث حالات للمراجعة. ورقة الطالب فيها الأسئلة وحقول فارغة بدون مفتاح الإجابة؛ إذا بدك توزع النشاط للطلاب، شارك هذا الملف وحده، لا الحزمة كلها.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(labEvidenceStudentResource.path)}">افتح ورقة الطالب (بدون الإجابات)</a>
<p>نسخة الطباعة HTML مستقلة أيضًا وبدون الإجابات؛ افتحها بالمتصفح واطبع على A4، صفحة لكل جولة.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(labEvidencePrintResource.path)}">افتح ورقة الطالب للطباعة (HTML)</a>
<p>بطاقة المدرب منفصلة وتشمل مفتاح الإجابة بعد الأسئلة. لا تتضمن هذه الملفات علامات أو نتائج تشغيل شخصية.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(labEvidenceHostResource.path)}">افتح بطاقة المدرب (تشمل مفتاح الإجابة)</a>
</aside>` : ''}
${hasAgentTaskReviewLabs(labs) ? `<aside aria-labelledby="archive-agent-task-review">
<h3 id="archive-agent-task-review" tabindex="-1">راجع مهمة وكيل واحدة من الطلب إلى القرار</h3>
<p>ثلاثة شواهد مترابطة عن Agent وSkill وMCP. شارك ورقة الطالب وحدها قبل كشف المفتاح؛ فيها الحالة والأسئلة وخانات فارغة.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(agentTaskStudentResource.path)}">افتح ورقة الطالب لمراجعة المهمة (بدون الإجابات)</a>
<p>نسخة HTML للطباعة على A4، ثلاث صفحات للشواهد وصفحة للقرار، دون الإجابات.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(agentTaskPrintResource.path)}">افتح ورقة مراجعة المهمة للطباعة (HTML)</a>
<p>قالب المشروع الفعلي مستقل عن الحالة، لتوثيق مهمة مأذونة ونتائجها الحقيقية.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(agentTaskProjectResource.path)}">افتح قالب مراجعة مهمة مشروعك الفعلي</a>
<p>نسخة المراجعة تشمل الحالة ومفتاح الإجابة؛ الحزمة الكاملة تتضمن المفتاح.</p>
<a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(agentTaskReviewResource.path)}">افتح ورقة مراجعة المهمة (تشمل الإجابة)</a>
</aside>` : ''}
${returnToSections}
</section>` : ''}
${diagramDirectoryCards.length ? `<section class="archive-group" aria-labelledby="archive-diagram-sources">
<h2 id="archive-diagram-sources" tabindex="-1">${diagramSources.length ? `تمارين مصادر المخططات (${diagramSources.length})` : 'مصادر مخططات من دروس أخرى'}</h2>
<p>التمارين المستقلة منفصلة عن المختبرات البرمجية. ${relatedDiagramSources.length ? 'المصادر الإضافية مرتبطة بدروس أخرى ولا تضيف مختبرًا برمجيًا جديدًا. ' : ''}افتح الشرح أو المصدر بعد فك الضغط. لا يضم هذا القسم محرك تصيير؛ إذا تعذر التصيير سجّل «لم يُنفّذ» وافحص النص. نجاح الرسم لا يثبت تنفيذ المشروع.</p>
<ul class="group-links">${diagramDirectoryCards.map(exercise => `<li>${relatedDiagramSources.includes(exercise) ? '<p><strong>مصدر إضافي · ليس تمرينًا مستقلًا جديدًا</strong></p>' : ''}<a class="back-link" href="./${escapeHtmlAttribute(exercise.path)}#${escapeHtmlAttribute(exercise.anchor)}" aria-describedby="archive-diagram-scope-${escapeHtmlAttribute(exercise.number)}"><bdi dir="ltr">${escapeHtmlText(exercise.number)}</bdi> · ${escapeHtmlText(exercise.name)}</a>
<div id="archive-diagram-scope-${escapeHtmlAttribute(exercise.number)}"><p>الصيغة: <bdi dir="ltr">${escapeHtmlText(exercise.runtime)}</bdi></p><p>${escapeHtmlText(exercise.evidence)}</p><p>${escapeHtmlText(exercise.limit)}</p></div>
<ul>${exercise.files.map(file => `<li><a class="back-link worksheet-file-link" href="./${escapeHtmlAttribute(file.path)}">افتح المصدر: <bdi dir="ltr">${escapeHtmlText(file.filename)}</bdi></a></li>`).join('')}</ul></li>`).join('')}</ul>
${returnToSections}
</section>` : ''}
<section aria-labelledby="lessons"><h2 id="lessons" tabindex="-1">الدروس حسب مجموعات المسار</h2>
<p>اضغط عنوان الدرس عشان تقرأ الشرح. «ملخص Markdown» يفتح ملفًا نصيًا فيه الهدف وخطوات التطبيق والمخرجات، مش الشرح الكامل أو سجلاتك.</p>
<nav aria-label="اقفز إلى مجموعة دروس"><ul class="group-links">${groupLinks}</ul></nav>
${sections}
${returnToSections}
</section>
</main></body></html>
`;
}

export function buildCourseMaterialsExportFiles(
  generatedAt: string,
  topics: TopicItem[],
  learningContents: TopicLearningContent[],
  prompts: PromptLibraryRecord[],
  referenceTemplates: readonly ExportReferenceTemplate[],
): ZipArchiveFile[] {
  const groups = courseArchiveGroups(topics);
  const { files: materials, availability } = buildCourseMaterialContents(topics, learningContents, prompts, referenceTemplates, groups);
  // Include an entry point only if both its exact local resources shipped.
  const practiceTopic = topics.find(topic => topic.slug === archivePracticeSheet.topicSlug);
  const includePracticeSheet = Boolean(
    practiceTopic?.htmlContent.includes(`id="${archivePracticeSheet.topicAnchor}"`)
      && projectDraftResources.some(draft => draft.id === archivePracticeSheet.draftId)
      && materials.some(file => file.path === draftReaderPath),
  );
  const files: ZipArchiveFile[] = [
    {
      path: 'README.md',
      contents: [
        '# مواد المسار فقط',
        '',
        `تاريخ إنشاء الحزمة: ${generatedAt}`,
        '',
        'تتضمن مواد الدروس والبرومبتات الأصلية ومصادر المخططات والحقول المرجعية ومسودات Markdown التعليمية.',
        'لا تتضمن سجلات التعلّم أو المفضلة أو المحاولات أو تخصيصات البرومبت أو ملفات مشروعك.',
        PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS,
        WORKSHOP_ARCHIVE_EXCLUSION,
        'ليست نسخة لاستيراد التقدّم أو مزامنته.',
        '',
        ...trainingInventoryReadme(availability.trainingInventory),
        ...(availability.includedSupplementalExampleSources.length ? [`- مصادر أمثلة إضافية مختارة (${availability.includedSupplementalExampleSources.length}) بجانب الشرح داخل مجلدات examples: ليست ضمن عدد المختبرات الأساسية أو عدد الفهرس الأساسي. تجدها في قسم منفصل في اختصار أسماء ملفات التدريب وفي قائمة التوفر وفي كل شرح؛ الاعتماديات لا ترفق ولا يُشغّل الملف تلقائيًا.`] : []),
        '## من وين تبدأ؟',
        '',
        '- فهرس أمثلة وأقسام الشرح في `' + ARCHIVE_EXAMPLE_DIRECTORY_PATH + '`؛ افتحه بعد فك الحزمة كاملة، واستخدم بحث المتصفح بالعناوين أو رقم الموضوع. روابط للدروس المرفقة فقط، لا نتائج تشغيل أو سجلات.',
      '- اختصار أسماء ملفات التدريب في `' + TRAINING_FILE_INDEX_PATH + '`؛ استخدم بحث المتصفح باسم الملف بعد فك الضغط. هذه روابط محلية للملفات المرفقة فقط.',
        '- فكّ ضغط الحزمة وافتح `index.html` للتنقل بين مجموعات الدروس. داخل الدرس تلاقي روابط للدروس المرفقة قبله وبعده وروابط ترجعك لنفس الدرس أو لمجموعته في الفهرس. تجد `lesson.html` و`learning-summary.md` لكل موضوع داخل `course/topics/<topic-slug>/`.',
        ...(includePracticeSheet ? [`- إذا بدك تبدأ بتطبيق واحد، افتح \`${archivePracticeSheet.path}\`: تمرين قصير قابل للطباعة.`] : []),
        '- افتح مسودات Markdown من الفهرس أو في `resources/project-drafts/`. هي ملفات بداية فارغة من بيانات مشروعك، وليست القوالب المرجعية الأربعة عشر.',
        '- ملف مسودات القبول الأصلية في BorrowHub: `' + BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path + '`؛ 12 مسودة غير منفذة، منفصل عن عدد المختبرات الأساسية. صفحة الحالة التفاعلية مش مرفقة ولا يتضمن اختيارات الطالب.',
        '- بطاقة خطوتي الجاية (فارغة) في `' + COURSE_NEXT_ACTION_RESOURCE.path + '`؛ افتح قارئ المسودات أو فهرس أسماء ملفات التدريب. نسخة للتعبئة خارج الحزمة وليست استعادة أو مزامنة.',

        '- قوالب المحاضرات ١٤–٢٠ موجودة في الفهرس وفي `resources/production-worksheets/`، دون المحاضرات التفاعلية نفسها.',
        '- من `index.html` اختَر «مختبرات الإنتاج الإضافية» لمقارنة ملفات المحاضرات السبعة وحدودها وأوامر تشغيلها. هذه مصادر مستقلة في `resources/production-labs/`، لا تعمل تلقائيًا.',
        '- سجل المختبر الفارغ المشترك للتدريب الأساسي والإضافي في ' + localLabLogResource.path + '؛ سجّل المرصود مستقلًا عن دليل مشروعك.',
        '- دليل قراءة الكود والمخرجات المتوقعة للمختبرات السبعة: `' + PRODUCTION_SUPPLEMENT_READER_PATH + '`. افتحه بعد فك الضغط؛ لا يتطلب الاتصال أو JavaScript، وليس نسخة من المحاضرات التفاعلية.',
        ...supplementReadmeLines,
        '- عينات بيانات CSV الاصطناعية الثلاث للمحاضرة 18 مع دليل مقارنة محلي: `' + PRODUCTION_CSV_GUIDE_PATH + '`. منفصلة عن ملفات المختبرات والقوالب ودليل مشروعك.',
      '- مواد مقارنة الموديلات الأصلية تحت `resources/model-comparison/`: '+MODEL_COMPARISON_RESOURCES.map(item=>'`'+item.path+'`').join('، ')+'؛ مدخل ثابت وقالب فارغ، لا نتائج نموذج. افتح قسم المواد في اختصار أسماء الملفات بعد الفك؛ المحاضرة التفاعلية غير مرفقة.',
        '- فهرس أدلة ملف الإنجاز الفارغ ملف منفصل في ' + portfolioEvidenceResource.path + '، ويمكن فتحه من الفهرس قرب القوالب السبعة.',
        ...(availability.includedLocalLabExamples.length ? ['- فهرس مختبرات التشغيل المحلي يوصلك للكود داخل الدروس المرفقة. ' + (availability.includedStandaloneBrowserLabs.length || availability.includedStandalonePythonLabs.length || availability.includedStandaloneNodeLabs.length || availability.includedStandaloneBashLabs.length || availability.includedStandaloneFrameworkLabs.length || availability.includedStandaloneComposeLabs.length || availability.includedBuildLabSourcePacks.length ? [
          availability.includedStandaloneBrowserLabs.length ? `توجد ${availability.includedStandaloneBrowserLabs.length} ملفات HTML تدريبية مستقلة في مجلدات labs داخل الدروس؛ افتحها يدويًا بعد قراءة التعليمات.` : '',
          availability.includedStandalonePythonLabs.length ? `توجد ${availability.includedStandalonePythonLabs.length} ملفات Python تدريبية مستقلة في مجلدات labs؛ انسخها إلى مجلد تدريب وشغّلها يدويًا حسب تعليمات الدرس.` : '',
          availability.includedStandaloneNodeLabs.length ? `توجد ${availability.includedStandaloneNodeLabs.length} ملفات Node.js تدريبية مستقلة في مجلدات labs؛ انسخها إلى مجلد تدريب وشغّلها يدويًا حسب تعليمات الدرس؛ جهّز الاعتماديات المذكورة فيه.` : '',
          availability.includedStandaloneBashLabs.length ? `توجد ${availability.includedStandaloneBashLabs.length} ملفات Bash تدريبية مستقلة في مجلدات labs؛ انسخها إلى مجلد تدريب وشغّلها يدويًا حسب تعليمات الدرس؛ تنشئ مجلد تدريب مؤقتًا يبقى للفحص.` : '',
          availability.includedStandaloneFrameworkLabs.length ? `توجد ${availability.includedStandaloneFrameworkLabs.length} ملفات Python لإطارات العمل التدريبية في مجلدات labs؛ انسخها إلى مجلد تدريب وشغّلها يدويًا حسب تعليمات الدرس؛ تحتاج الاعتماديات الموضحة في الدرس ولا ترفق المكتبات.` : '',
          availability.includedStandaloneComposeLabs.length ? `توجد ${availability.includedStandaloneComposeLabs.length} ملفات Compose تدريبية في مجلدات labs؛ انسخها إلى مجلد تدريب وشغّلها يدويًا حسب تعليمات الدرس؛ تحتاج أداة Compose الرسمية وPython؛ config فقط.` : '',
          availability.includedLocalLabExamples.length > availability.includedStandaloneBrowserLabs.length + availability.includedStandalonePythonLabs.length + availability.includedStandaloneNodeLabs.length + availability.includedStandaloneBashLabs.length + availability.includedStandaloneFrameworkLabs.length + availability.includedStandaloneComposeLabs.length + availability.includedBuildLabSourcePacks.length ? 'انسخ كود المختبرات الأخرى إلى ملفات تدريبية جديدة.' : '',
        ].filter(Boolean).join(' ') : 'انسخ الكود إلى ملف تدريبي جديد بعد قراءة التعليمات؛ لا توجد ملفات تنفيذ مستقلة.') + ' قالب تسجيل التجربة الفارغ متاح في ' + localLabLogResource.path + '.'] : []),
        ...(availability.includedBuildLabSourcePacks.length ? ['- حزم مصادر مختبرات البناء: ملفات JSX وتعليمات في مجلد build-sources داخل كل درس؛ تحتاج مشروع Next.js تدريبيًا مهيأ، ولا تشمل الاعتماديات أو Root Layout.'] : []),
        ...(localLabStarterOptions(includedLocalLabs(topics)).length ? ['- افتح خيار «ابدأ بمختبر صغير حسب الأداة المتوفرة» في الفهرس؛ اختَر تجربة واحدة وسجّل المتوقع والمرصود أو لم يُنفّذ. لا تعتبر التدريب فحصًا لمشروعك.'] : []),
        ...(availability.includedLabEvidenceStudentWorksheet && availability.includedLabEvidenceHostCard ? labEvidenceArchiveReadmeLines : []),
        ...(availability.includedAgentTaskReview && availability.includedAgentTaskStudentWorksheet && availability.includedAgentTaskPrintWorksheet && availability.includedAgentTaskProjectWorksheet ? agentTaskReadmeLines : []),
        ...(availability.includedRubricEvidenceWorksheets.length ? [`- أوراق دليل تقييم ذاتي فارغة (${availability.includedRubricEvidenceWorksheets.length}) بجانب الدروس التي أُرفقت معاييرها. افتح الرابط داخل الدرس أو الملخص؛ المعايير وأسئلة الدليل من الدورة، بلا تقييمات شخصية. نسخ HTML للطباعة A4 متاحة في الفهرس بجانب Markdown.`] : []),
        '- افتح البرومبتات الأصلية الأساسية من الفهرس عند توفرها، أو افتح كل النصوص المرفقة في `prompts/original/`، من غير تعديلات المتعلّم.',
        '- فهرس أوراق دليل التقييم الفارغة في `' + RUBRIC_WORKSHEET_INDEX_PATH + '`؛ افتحه بعد فك الضغط لاختيار الورقة حسب اسمها أو رقم الموضوع، بلا سجلات شخصية.',
        '- فهرس مدخلات ومخرجات البرومبتات في `' + PROMPT_DOCUMENT_INDEX_PATH + '`: افتحه بعد فك الضغط، أسماء الوثائق وروابط النصوص الأصلية فقط وليست ملفات مشروعك.',
        '- مخططات Mermaid الموجودة تحت `diagrams/` مصادر نصية، وليست صورًا. `resources/reference-guides/` يلخّص الحقول ولا يحتوي ملفات القوالب المرجعية الكاملة.',
        '- راجع `resources/availability-manifest.json` لمعرفة ما لم يُضمّن، مثل مقاطع الفيديو الخارجية. الروابط الخارجية تحتاج اتصالًا.',
        '',
      ].join('\n'),
    },
    { path: 'index.html', contents: courseArchiveIndex(groups, includePracticeSheet, prompts, availability.trainingInventory) },
    ...(includePracticeSheet ? [{ path: archivePracticeSheet.path, contents: renderArchivePracticeSheet(draftReaderPath) }] : []),
    ...materials,
    { path: 'resources/availability-manifest.json', contents: JSON.stringify({ generatedAt, ...availability }, null, 2) },
  ];
  return [...files, {
    path: 'manifest.json',
    contents: JSON.stringify({
      packageSchemaVersion: 1,
      generatedAt,
      scope: 'course-materials-only',
      promptDataScope: promptArchiveScope('materials'),
      fileCount: files.length + 1,
      files: [...files.map(file => file.path), 'manifest.json'],
    }, null, 2),
  }];
}

export function createCourseMaterialsExportArchive(
  generatedAt: string,
  topics: TopicItem[],
  learningContents: TopicLearningContent[],
  prompts: PromptLibraryRecord[],
  referenceTemplates: readonly ExportReferenceTemplate[],
) {
  return createStoredZip(buildCourseMaterialsExportFiles(generatedAt, topics, learningContents, prompts, referenceTemplates), new Date(generatedAt));
}

export function buildLearningExportFiles(
  snapshot: LearningExportSnapshot,
  topics: TopicItem[],
  learningContents: TopicLearningContent[],
  prompts: PromptLibraryRecord[],
  referenceTemplates: readonly ExportReferenceTemplate[],
): ZipArchiveFile[] {
  const files: ZipArchiveFile[] = [];
  const currentPromptSlugs = new Set(prompts.map((prompt) => prompt.slug));
  const statuses = Object.values(snapshot.storageStatus);
  const hasUnavailableStorage = statuses.some((status) => status !== 'available');
  const promptCustomizations = Object.entries(snapshot.promptCustomizations).map(([slug, record]) => ({
    ...record,
    storageEvidence: snapshot.promptCustomizationExportEvidence?.records[slug] ?? 'not-recorded',
    sourcePromptAvailable: currentPromptSlugs.has(slug),
    sourceRevisionMatches: currentPromptSlugs.has(slug)
      ? record.sourceRevision === promptSourceRevision(prompts.find((prompt) => prompt.slug === slug)!.body)
      : false,
  }));

  const { files: materials, availability } = buildCourseMaterialContents(topics, learningContents, prompts, referenceTemplates);
  files.push({
    path: 'README.md',
    contents: [
      '# حزمة التعلم المحلية',
      '',
      `أُنشئت في ${snapshot.generatedAt} من سجلات هذا المتصفح على هذا الجهاز.`,
      '',
      'تتضمن السجلات كما أمكن قراءتها وقت التصدير، ومحتوى الدروس وملخصات الاختبارات ومعايير التقييم ومصادر Mermaid المتاحة، وملخصات القوالب المرجعية، ومسودات Markdown التعليمية في `resources/project-drafts/` وقوالب محاضرات الإنتاج في `resources/production-worksheets/`، والنصوص الأصلية للبرومبتات والتخصيصات اليدوية التي طُلِب حفظها وأمكن قراءتها.',
      LEARNER_EXPORT_READ_ONLY_NOTICE,
      '',
      PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS,
      WORKSHOP_ARCHIVE_EXCLUSION,
      PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS,
      PROMPT_ARCHIVE_RECORD_EVIDENCE,
      PROMPT_ARCHIVE_KEEP_TEXT,
      '',
      ...trainingInventoryReadme(availability.trainingInventory),
        ...(availability.includedSupplementalExampleSources.length ? [`- مصادر أمثلة إضافية مختارة (${availability.includedSupplementalExampleSources.length}) بجانب الشرح داخل مجلدات examples: ليست ضمن عدد المختبرات الأساسية أو عدد الفهرس الأساسي. تجدها في قسم منفصل في اختصار أسماء ملفات التدريب وفي قائمة التوفر وفي كل شرح؛ الاعتماديات لا ترفق ولا يُشغّل الملف تلقائيًا.`] : []),
      '## من وين تبدأ بعد فك الضغط؟',
      '',
      '- افتح `learner-data/activity-summary.md` لمراجعة ملخّص النشاط. تفاصيل السجلات وحالة قراءتها في `learner-data/records.json`؛ راجعها قبل مشاركة أي دليل.',
      '- ممكن تلاقي نص التخصيص نفسه في `prompts/customized/` وداخل `learner-data/records.json`. حذف ملف النص لا يزيله من السجلات. لمشاركة مواد الدورة، نزّل حزمة مواد المسار فقط من لوحة تعلّمي. لمشاركة دليل شغلك، افصل الملف المصرّح به وراجعه بدل إرسال الحزمة الخاصة.',
      ...supplementReadmeLines,
      '- عينات بيانات CSV الاصطناعية الثلاث للمحاضرة 18 مع دليل مقارنة محلي: `' + PRODUCTION_CSV_GUIDE_PATH + '`. منفصلة عن ملفات المختبرات والقوالب ودليل مشروعك.',
      '- مواد مقارنة الموديلات الأصلية تحت `resources/model-comparison/`: '+MODEL_COMPARISON_RESOURCES.map(item=>'`'+item.path+'`').join('، ')+'؛ مدخل ثابت وقالب فارغ، لا نتائج نموذج. افتح قسم المواد في اختصار أسماء الملفات بعد الفك؛ المحاضرة التفاعلية غير مرفقة.',
      '- ملف مسودات القبول الأصلية في BorrowHub: `' + BORROWHUB_ACCEPTANCE_PACK_RESOURCE.path + '`؛ 12 مسودة غير منفذة من المواد التعليمية، لا اختيارات أو نتائج شخصية.',
      '- بطاقة خطوتي الجاية (فارغة) في `' + COURSE_NEXT_ACTION_RESOURCE.path + '`؛ شرحها في `' + draftReaderPath + '#' + COURSE_NEXT_ACTION_READER_ID + '` وملفها في فهرس أسماء التدريب. لا تستعيد سجلاتك.',
      '- سجل المختبر الفارغ المشترك للتدريب الأساسي والإضافي في ' + localLabLogResource.path + '؛ سجّل المرصود مستقلًا عن دليل مشروعك.',
      '- دليل قراءة مختبرات الإنتاج السبعة: `' + PRODUCTION_SUPPLEMENT_READER_PATH + '`. فيه الكود والمخرجات المتوقعة فقط وفهرس داخلي، بدون سجلاتك أو تخصيصاتك. افتحه بلا شبكة بعد فك الضغط.',
      '- فهرس أمثلة وأقسام الشرح في `' + ARCHIVE_EXAMPLE_DIRECTORY_PATH + '`؛ افتحه بعد فك الحزمة كاملة، واستخدم بحث المتصفح بالعناوين أو رقم الموضوع. روابط للدروس المرفقة فقط، لا نتائج تشغيل أو سجلات.',
      '- اختصار أسماء ملفات التدريب في `' + TRAINING_FILE_INDEX_PATH + '`؛ فهرس أسماء الملفات المرفقة فقط، بلا سجلات شخصية. استخدم بحث المتصفح بعد فك الضغط.',
      '- فهرس أوراق دليل التقييم الفارغة في `' + RUBRIC_WORKSHEET_INDEX_PATH + '`؛ افتحه بعد فك الضغط لاختيار الورقة حسب اسمها أو رقم الموضوع، بلا سجلات شخصية.',
      '- فهرس مدخلات ومخرجات البرومبتات في `' + PROMPT_DOCUMENT_INDEX_PATH + '`: أسماء الوثائق وروابط النصوص الأصلية المرفقة فقط، دون تخصيصات أو سجلات.',
      ...(availability.includedRubricEvidenceWorksheets.length ? [`- أوراق دليل تقييم ذاتي فارغة (${availability.includedRubricEvidenceWorksheets.length}) بجانب الدروس التي أُرفقت معاييرها. لا تنسخ أو تستعيد اختيارات التقييم الشخصية من هذه الأوراق. نسخ HTML للطباعة A4 متاحة في الفهرس بجانب Markdown.`] : []),
      '- الدروس المرفقة مجمّعة داخل `course/topics/`. فهرس `index.html` خاص بحزمة مواد المسار فقط، ومش مرفق بهالحزمة.',
      '- ملفات التدريب المرفقة في مجلدات labs داخل الدروس، وحزم مصادر البناء في build-sources عند توفرها. اقرأ تعليمات الدرس وجهّز الأدوات قبل تشغيل أي ملف في مجلد تدريب مستقل. إذا لم يُرفق مصدر مستقل، اتبع تعليمات نسخ الكود من الشرح.',
      ...(availability.includedLabEvidenceStudentWorksheet && availability.includedLabEvidenceHostCard ? labEvidenceArchiveReadmeLines : []),
      ...(availability.includedAgentTaskReview && availability.includedAgentTaskStudentWorksheet && availability.includedAgentTaskPrintWorksheet && availability.includedAgentTaskProjectWorksheet ? agentTaskReadmeLines : []),
      '- راجع `resources/availability-manifest.json` لمعرفة المواد المتاحة والملفات غير المتوفرة.',
      '',
      `حالة سجلات التخزين: ${hasUnavailableStorage ? 'جزئية أو غير مؤكدة؛ راجع learner-data/records.json' : 'قُرئت مصادر السجلات المحلية'}.`,
      '',
      'هذه لقطة قابلة للقراءة وليست أداة استيراد أو استعادة أو مزامنة. لا تحتوي على ملفات Learner Project المخزنة خارج التطبيق أو مقاطع الفيديو الخارجية.',
      'نتائج الاختبار والتقييم العملي ظاهرة كما سجلها المتعلم؛ لا تعني شهادة أو تحققًا مستقلًا أو إتقانًا.',
      '',
    ].join('\n'),
  });
  files.push({ path: 'learner-data/records.json', contents: JSON.stringify(snapshot, null, 2) });
  files.push({ path: 'learner-data/activity-summary.md', contents: summarizeLearningExport(snapshot) });
  files.push({ path: 'prompts/customizations.json', contents: JSON.stringify({
    storageStatus: snapshot.storageStatus.promptCustomizations,
    records: promptCustomizations,
    pendingRemovalSlugs: snapshot.promptCustomizationExportEvidence?.pendingRemovalSlugs ?? null,
    conflictSlugs: snapshot.promptCustomizationExportEvidence?.conflictSlugs ?? null,
  }, null, 2) });

  files.push(...materials);
  for (const prompt of prompts) {
    const customized = snapshot.promptCustomizations[prompt.slug];
    if (customized) files.push({ path: `prompts/customized/${prompt.slug}.txt`, contents: customized.text });
  }

  const unmatchedCustomizations = Object.entries(snapshot.promptCustomizations).filter(([slug]) => !currentPromptSlugs.has(slug));
  for (const [slug, customization] of unmatchedCustomizations) {
    const safeSlug = safeFileSlug(slug);
    files.push({ path: `prompts/customized/${safeSlug}.txt`, contents: customization.text });
    files.push({ path: `prompts/customized/${safeSlug}.json`, contents: JSON.stringify({ ...customization, storageEvidence: snapshot.promptCustomizationExportEvidence?.records[slug] ?? 'not-recorded', sourcePromptAvailable: false }, null, 2) });
  }

  files.push({
    path: 'resources/availability-manifest.json',
    contents: JSON.stringify({
      generatedAt: snapshot.generatedAt,
      ...availability,
      savedCustomizationsWithUnavailableSource: unmatchedCustomizations.map(([slug, customization]) => ({
        promptSlug: slug,
        sourceRevision: customization.sourceRevision,
        includedTextPath: `prompts/customized/${safeFileSlug(slug)}.txt`,
        reason: 'تم الاحتفاظ بنص التخصيص، لكن لم يعد النص الأصلي بهذا المعرّف موجودًا في المكتبة الحالية.',
      })),
    }, null, 2),
  });

  files.push({
    path: 'manifest.json',
    contents: JSON.stringify({
      packageSchemaVersion: 1,
      generatedAt: snapshot.generatedAt,
      scope: snapshot.scope,
      promptDataScope: promptArchiveScope('personal'),
      recordsStatus: hasUnavailableStorage ? 'partial-or-unconfirmed' : 'readable-from-current-browser',
      recordStorageStatus: snapshot.storageStatus,
      fileCount: files.length + 1,
      files: files.map((file) => file.path),
    }, null, 2),
  });
  return files;
}

export function createLearningExportArchive(
  snapshot: LearningExportSnapshot,
  topics: TopicItem[],
  learningContents: TopicLearningContent[],
  prompts: PromptLibraryRecord[],
  referenceTemplates: readonly ExportReferenceTemplate[],
) {
  return createStoredZip(buildLearningExportFiles(snapshot, topics, learningContents, prompts, referenceTemplates), new Date(snapshot.generatedAt));
}

