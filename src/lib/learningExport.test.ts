import { rubricPrintSheet } from './rubricPrintSheet';
import { rubricEvidenceWorksheet } from '@/src/lib/rubricEvidenceWorksheet';
import { getTopicLearningContent } from '@/src/lib/learningContent';
import { PROMPT_DOCUMENT_INDEX_PATH, promptDocumentGroupId } from '@/src/lib/archivePromptDocuments';
import { buildPromptFileIndex } from '@/src/lib/promptFileSearch';
import { referencePromptRoute } from '@/src/data/referencePromptRoutes';
import { createHash } from 'node:crypto';
import { QUANTITY_LAB_EVIDENCE, QUANTITY_LAB_PREVIOUS_REFERENCE, QUANTITY_RUBRIC_BRIDGE, QUANTITY_LAB_MODE_REFERENCE } from '@/src/data/quantityLabEvidence';
import { COURSE_NEXT_ACTION_RESOURCE, COURSE_NEXT_ACTION_READER_ID, COURSE_NEXT_ACTION_TEXT } from '@/src/data/courseNextAction';
import { TRAINING_FILE_INDEX_PATH, trainingFileEntryId } from '@/src/lib/trainingFileIndex';
import { PRODUCTION_SUPPLEMENT_READER_PATH, PRODUCTION_SUPPLEMENT_READER_RESOURCE } from '@/src/lib/productionSupplementReader';
import { PRODUCTION_HANDOFF_LAB_RESOURCE, PRODUCTION_HANDOFF_LAB_SOURCE } from '@/src/data/productionHandoffLab';
import { PRODUCTION_INCIDENT_LAB_RESOURCE, PRODUCTION_INCIDENT_LAB_SOURCE } from '@/src/data/productionIncidentLab';
import { PRODUCTION_ROLLBACK_LAB_RESOURCE, PRODUCTION_ROLLBACK_LAB_SOURCE } from '@/src/data/productionRollbackLab';
import { PRODUCTION_CLEAN_START_LAB_RESOURCE, PRODUCTION_CLEAN_START_LAB_SOURCE } from '@/src/data/productionCleanStartLab';
import { PRODUCTION_DRAFT_LAB_RESOURCE, PRODUCTION_DRAFT_LAB_SOURCE } from '@/src/data/productionDraftLab';
import { PRODUCTION_ASSERTION_LAB_RESOURCE, PRODUCTION_ASSERTION_LAB_SOURCE } from '@/src/data/productionAssertionLab';
import { PRODUCTION_VERSION_LAB_RESOURCE, PRODUCTION_VERSION_LAB_SOURCE } from '@/src/data/productionVersionLab';
import { PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS, PROMPT_ARCHIVE_KEEP_TEXT, PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS, PROMPT_ARCHIVE_RECORD_EVIDENCE, WORKSHOP_ARCHIVE_EXCLUSION, promptArchiveScope } from './promptArchiveScope';
import { AGENT_TASK_PRINT_FILENAME, renderAgentTaskPrintSheet } from './agentTaskPrintSheet';
import { LAB_EVIDENCE_PRINT_FILENAME, renderLabEvidencePrintSheet } from './labEvidencePrintSheet';
import { STANDALONE_FRAMEWORK_LABS, standaloneFrameworkLab, standaloneFrameworkLabArchivePath } from '@/src/data/standaloneFrameworkLabs';
import { STANDALONE_BASH_LABS, standaloneBashLab, standaloneBashLabArchivePath } from '@/src/data/standaloneBashLabs';
import { STANDALONE_NODE_LABS, standaloneNodeLab, standaloneNodeLabArchivePath } from '@/src/data/standaloneNodeLabs';
import { STANDALONE_PYTHON_LABS, standalonePythonLab, standalonePythonLabArchivePath } from '@/src/data/standalonePythonLabs';
import { STANDALONE_BROWSER_LABS, standaloneBrowserLab, standaloneBrowserLabArchivePath } from '@/src/data/standaloneBrowserLabs';
import { AGENT_TASK_REVIEW_FILENAME, AGENT_TASK_REVIEW_STEPS, AGENT_TASK_REVIEW_TEXT, AGENT_TASK_REVIEW_SCENARIO, AGENT_TASK_REVIEW_DECISION, AGENT_TASK_STUDENT_FILENAME, AGENT_TASK_STUDENT_TEXT, AGENT_TASK_PROJECT_FILENAME, AGENT_TASK_PROJECT_TEXT } from '../data/agentTaskReview';
import { LAB_EVIDENCE_ACTIVITY_FILENAME, LAB_EVIDENCE_HOST_TEXT, LAB_EVIDENCE_ROUNDS, LAB_EVIDENCE_STUDENT_FILENAME, LAB_EVIDENCE_STUDENT_TEXT } from '../data/labEvidenceActivity';
import { formatPortfolioEvidenceSheet } from '../data/productionTrack';
import assert from 'node:assert/strict';
import test from 'node:test';
import { getAllTopics } from '@/src/lib/topicRegistry';
import { buildCourseMaterialsExportFiles, buildLearningExportFiles, createLearningExportArchive, summarizeTopicLearning, type LearningExportSnapshot } from './learningExport';
import type { TopicLearningContent } from '@/src/types/learning';
import { prepareStandaloneLessonMarkup } from './standaloneLessonPresentation';
import { PROMPT_LIBRARY } from './promptLibrary';
import { PRODUCTION_WORKSHEETS } from './productionAnchors';
import { PRODUCTION_WORKSHEET_TEXT } from '@/src/data/productionWorksheets';
import { AUTHORED_PROJECT_DRAFTS } from '@/src/data/projectStarterDrafts';
import { REFERENCE_TEMPLATES } from '@/src/data/reference-templates';
import { LOCAL_LABS, LAB_RUNTIME_GROUPS, LAB_RUNTIME_READINESS_HELP, PYTHON_ASSERT_MODE_HELP, LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME, LOCAL_LAB_BEFORE_RUN_GUIDE, LOCAL_LAB_AFTER_RUN_GUIDE } from '@/src/data/localLabs';
import { authoredHeadingSections, supplementaryExampleEvidenceIds } from './readerPlace';
import { MERMAID_MEANING_TOPIC, MERMAID_MEANING_EXAMPLES, mermaidMeaningArchivePath, mermaidMeaningCodeHtml, mermaidMeaningDataUrl } from '@/src/data/mermaidMeaningExamples';
import { PLANTUML_TRAINING_SOURCES, plantUmlSourceArchivePath, plantUmlSourceDataUrl, plantUmlSourceHtml } from '@/src/data/plantumlTrainingSources';

const topic = getAllTopics().find((item) => item.slug === 'user-flow-modeling')!;

function snapshot(): LearningExportSnapshot {
  return {
    schemaVersion: 1,
    generatedAt: '2026-10-20T10:00:00.000Z',
    scope: 'this-browser-and-device',
    storageStatus: {
      bookmarks: 'available', recentlyViewed: 'available', checklists: 'available', learningRecords: 'available',
      quizAttempts: 'available', practicalAssessments: 'available',
      badgeAwards: 'available', promptCustomizations: 'available',
    },
    bookmarks: [], recentlyViewed: [], unresolvedBookmarks: [], unresolvedRecentlyViewed: [],
    checklistActivity: { entries: [], storageStatus: 'available', unresolvedHistoricalKeys: [] },
    quizAttempts: [], practicalAssessments: [], badgeAwardEvents: [], promptCustomizations: {},
  };
}

function learningContent(): TopicLearningContent {
  const approval = { state: 'proposed' as const, approvedBy: null, approvedAt: null, decisionReference: null };
  return {
    topicSlug: topic.slug,
    contentVersion: 4,
    reviewState: 'review-ready',
    objectives: [{ id: 'flow-objective', text: 'Write a documented success and failure flow.' }],
    sections: [{ id: 'flow-section', heading: 'Decision paths', body: 'Mark each confirmed decision and unresolved rule.' }],
    practicalSteps: [{ id: 'flow-step', instruction: 'Draft the diagram.', expectedOutput: 'A Mermaid flowchart.' }],
    workedExamples: [],
    candidateVideos: [],
    reviewEvidence: [],
    quiz: {
      id: 'flow-quiz', version: 3, title: 'Flow review', instructions: 'Choose the supported response.',
      questions: [{
        id: 'decision-question', version: 2, objectiveId: 'flow-objective', prompt: 'What should an unresolved rule become?',
        options: [{ id: 'open-question', text: 'An explicit open question' }, { id: 'invented-rule', text: 'An assumed rule' }],
        correctOptionId: 'open-question', explanation: 'Unresolved requirements stay open until confirmed.', reviewEvidence: [],
      }],
      scoringPolicy: {
        id: 'flow-score', version: 2, correctAnswerPoints: 1, incorrectAnswerPoints: 0, unansweredAnswerPoints: 0,
        retryPolicy: 'unlimited', feedbackTiming: 'after-submit', retainedAttempts: 'all',
        summary: 'Descriptive self-check, with no mastery threshold.', approval,
      },
      reviewEvidence: [],
    },
    practicalAssessment: {
      id: 'flow-rubric', version: 5, title: 'Flow quality review',
      outputs: [{ id: 'diagram-output', description: 'A Mermaid diagram grounded in confirmed requirements.' }],
      scale: {
        id: 'three-level', version: 2,
        levels: [{ id: 'clear', label: 'Clear', description: 'Every confirmed path is described.' }],
        completionRule: 'no-mastery-threshold', summary: 'Descriptive levels only.', approval,
      },
      criteria: [{
        id: 'failure-paths', version: 3, outputId: 'diagram-output', name: 'Failure paths',
        description: 'Failure behavior has an explicit response and recovery path.',
        evidencePrompt: 'Point to the failure branch and recovery step.', reviewEvidence: [],
      }],
      reviewEvidence: [],
    },
  };
}

function readTextFile(files: ReturnType<typeof buildLearningExportFiles>, path: string) {
  const contents = files.find((file) => file.path === path)!.contents;
  return typeof contents === 'string' ? contents : new TextDecoder().decode(contents);
}

test('export includes every application Mermaid perspective and a readable course summary', () => {
  const files = buildLearningExportFiles(snapshot(), [topic], [], [], []);
  const paths = new Set(files.map((file) => file.path));
  for (const perspective of ['architecture', 'flow', 'sequence']) {
    assert.ok(paths.has(`course/topics/${topic.slug}/diagrams/${perspective}.mmd`));
  }
  assert.match(readTextFile(files, `course/topics/${topic.slug}/diagrams/flow.mmd`), /flowchart TD/);
  const summary = readTextFile(files, `course/topics/${topic.slug}/learning-summary.md`);
  assert.match(summary, /نمذجة مسارات تدفق المستخدم/);
  assert.match(summary, /المتطلبات السابقة/);
  assert.match(summary, /قائمة|مسار|مخرج/);
  const availability = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
  assert.equal(availability.renderedDiagramFilesIncluded, false);
  assert.equal(availability.includedDiagramSources.length, 3);
  assert.ok(availability.includedDiagramSources.every((entry: { path: string }) => paths.has(entry.path)));
});

test('archive lessons link only to packaged diagram source files', () => {
  const noDiagram = getAllTopics().find(item => item.slug === 'discovery-grill-me')!;
  assert.equal(noDiagram.diagramCount, 0);
  const files = buildLearningExportFiles(snapshot(), [topic, noDiagram], [], [], []);
  const lessonPath = `course/topics/${topic.slug}/`;
  const html = readTextFile(files, lessonPath + 'lesson.html');
  const paths = [...html.matchAll(/href="\.\/(diagrams\/[a-z]+\.mmd)"/g)].map(match => match[1]);
  assert.deepEqual(paths, ['diagrams/architecture.mmd', 'diagrams/flow.mmd', 'diagrams/sequence.mmd']);
  assert.ok(paths.every(path => files.some(file => file.path === lessonPath + path)));
  const plain = readTextFile(files, `course/topics/${noDiagram.slug}/lesson.html`);
  assert.doesNotMatch(plain, /archive-mermaid-title|href="\.\/diagrams\//);
});

test('authored Mermaid exercise files match the lesson and each archive without replacing perspective sources', () => {
  const mermaid = getAllTopics().find(item => item.slug === MERMAID_MEANING_TOPIC)!;
  const lessonPath = `course/topics/${MERMAID_MEANING_TOPIC}/lesson.html`;
  const exports = [
    buildCourseMaterialsExportFiles(snapshot().generatedAt, [mermaid], [], [], []),
    buildLearningExportFiles(snapshot(), [mermaid], [], [], []),
  ];
  for (const files of exports) {
    const lesson = readTextFile(files, lessonPath);
    for (const example of MERMAID_MEANING_EXAMPLES) {
      assert.ok(mermaid.htmlContent.includes(mermaidMeaningCodeHtml(example)));
      assert.ok(mermaid.htmlContent.includes(`href="${mermaidMeaningDataUrl(example)}" download="${example.filename}"`));
      assert.equal(readTextFile(files, mermaidMeaningArchivePath(example)), example.source);
      assert.ok(lesson.includes(`href="./examples/${example.filename}" data-archive-source="true"`));
      assert.ok(!lesson.includes(mermaidMeaningDataUrl(example)));
    }
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.equal(manifest.includedDiagramSources.length, 3);
    assert.deepEqual(manifest.includedAuthoredMermaidExercises.map((entry: { path: string }) => entry.path),
      MERMAID_MEANING_EXAMPLES.map(mermaidMeaningArchivePath));
    assert.equal(manifest.renderedDiagramFilesIncluded, false);
  }
  const subset = buildCourseMaterialsExportFiles(snapshot().generatedAt, [topic], [], [], []);
  assert.ok(!subset.some(file => file.path.startsWith(`course/topics/${MERMAID_MEANING_TOPIC}/examples/`)));
  assert.deepEqual(JSON.parse(readTextFile(subset, 'resources/availability-manifest.json')).includedAuthoredMermaidExercises, []);
});

test('PlantUML sources ship with the matching topic and retain the exact displayed UTF-8 source', () => {
  const topics = getAllTopics().filter(item => PLANTUML_TRAINING_SOURCES.some(example => example.topicSlug === item.slug));
  for (const build of [
    (included: typeof topics) => buildCourseMaterialsExportFiles(snapshot().generatedAt, included, [], [], []),
    (included: typeof topics) => buildLearningExportFiles(snapshot(), included, [], [], []),
  ]) {
    const files = build(topics);
    for (const example of PLANTUML_TRAINING_SOURCES) {
      const topic = topics.find(item => item.slug === example.topicSlug)!;
      assert.ok(topic.htmlContent.includes(plantUmlSourceHtml(example)));
      assert.ok(topic.htmlContent.includes(`href="${plantUmlSourceDataUrl(example)}" download="${example.filename}"`));
      assert.equal(readTextFile(files, plantUmlSourceArchivePath(example)), example.source);
      const lesson = readTextFile(files, `course/topics/${example.topicSlug}/lesson.html`);
      assert.ok(lesson.includes(`href="./examples/${example.filename}" data-archive-source="true"`));
      assert.ok(!lesson.includes(plantUmlSourceDataUrl(example)));
    }
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedPlantUmlTrainingSources.map((entry: { path: string }) => entry.path),
      PLANTUML_TRAINING_SOURCES.map(plantUmlSourceArchivePath));
    assert.equal(manifest.renderedDiagramFilesIncluded, false);
    const subset = build([topics[0]]);
    assert.ok(!subset.some(file => file.path === plantUmlSourceArchivePath(PLANTUML_TRAINING_SOURCES[1])));
    assert.equal(JSON.parse(readTextFile(subset, 'resources/availability-manifest.json')).includedPlantUmlTrainingSources.length, 1);
  }
});

test('readable learning summary includes versioned questions, scoring policy and self-assessment rubric', () => {
  const summary = summarizeTopicLearning(topic, learningContent());
  assert.match(summary, /إصدار محتوى التعلم: 4/);
  assert.match(summary, /Flow review · version 3/);
  assert.match(summary, /مقترح التصحيح: flow-score · الإصدار 2/);
  assert.match(summary, /What should an unresolved rule become\?/);
  assert.match(summary, /An explicit open question \(الإجابة الصحيحة\)/);
  assert.match(summary, /Flow quality review · version 5/);
  assert.match(summary, /سلم التقدير: three-level · الإصدار 2/);
  assert.match(summary, /Failure paths/);
  assert.match(summary, /لا يمثل مراجعة مستقلة/);
});

test('export availability lists all expected topic outputs and labels unavailable record counts', () => {
  const files = buildLearningExportFiles({
    ...snapshot(),
    storageStatus: { ...snapshot().storageStatus, recentlyViewed: 'read-error', quizAttempts: 'invalid' },
  }, [topic], [], PROMPT_LIBRARY, []);
  const availability = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
  assert.ok(availability.learnerProjectOutputsNotIncluded.some((entry: { name: string; sourceTopicSlugs: string[] }) =>
    entry.name === topic.outputs[0] && entry.sourceTopicSlugs.includes(topic.slug)));
  const activity = readTextFile(files, 'learner-data/activity-summary.md');
  assert.match(activity, /غير مؤكدة \(read-error\)/);
  assert.match(activity, /غير مؤكدة \(invalid\)/);
});

test('course-only files are authored resources with no learner-record paths or metadata', () => {
  const files = buildCourseMaterialsExportFiles('2026-12-01T00:00:00Z', [topic], [learningContent()], PROMPT_LIBRARY, REFERENCE_TEMPLATES);
  assert.ok(files.some(file => file.path === `course/topics/${topic.slug}/lesson.html`));
  assert.ok(files.some(file => file.path.startsWith('prompts/original/') && file.path.endsWith('.txt')));
  assert.ok(files.every(file => /^(README\.md$|index\.html$|manifest\.json$|course\/|prompts\/original\/|resources\/)/.test(file.path)));
  const manifest = JSON.parse(readTextFile(files, 'manifest.json'));
  assert.equal(manifest.scope, 'course-materials-only');
  assert.deepEqual(manifest.promptDataScope, promptArchiveScope('materials'));
  assert.equal(manifest.promptDataScope.savedManualCustomizations, 'not-exported');
  assert.equal(manifest.promptDataScope.pendingManualCustomizationSaveRequests, 'not-exported');
  assert.equal(manifest.promptDataScope.workshopDraftAndSelfChecks, 'not-exported');
  assert.ok(readTextFile(files, 'README.md').includes(WORKSHOP_ARCHIVE_EXCLUSION));
  assert.equal(manifest.fileCount, files.length);
  assert.deepEqual(manifest.files, files.map(file => file.path));
  assert.equal('recordsStatus' in manifest, false);
  assert.equal('recordStorageStatus' in manifest, false);
  const readme = readTextFile(files, 'README.md');
  assert.match(readme, /course\/topics\/<topic-slug>\//);
  assert.match(readTextFile(files, 'index.html'), /href="course\/topics\/user-flow-modeling\/lesson\.html"/);
  assert.match(readme, /prompts\/original\//);
  assert.match(readme, /ليست نسخة لاستيراد التقدّم أو مزامنته/);
  assert.ok(readme.includes(PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS));
  const availability = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
  assert.equal('savedCustomizationsWithUnavailableSource' in availability, false);
});

test('createLearningExportArchive produces a valid non-empty PK zip buffer', () => {
  const archive = createLearningExportArchive(snapshot(), [topic], [learningContent()], PROMPT_LIBRARY, REFERENCE_TEMPLATES);
  assert.ok(archive.length > 0);
  assert.equal(archive[0], 0x50); // 'P'
  assert.equal(archive[1], 0x4b); // 'K'
  assert.equal(archive[2], 0x03);
  assert.equal(archive[3], 0x04);
});

test('empty learner snapshot produces accurate zero-activity records and honest available status', () => {
  const files = buildLearningExportFiles(snapshot(), [topic], [learningContent()], PROMPT_LIBRARY, REFERENCE_TEMPLATES);
  const manifest = JSON.parse(readTextFile(files, 'manifest.json'));
  assert.equal(manifest.recordsStatus, 'readable-from-current-browser');
  assert.deepEqual(manifest.promptDataScope, promptArchiveScope('personal'));
  assert.equal(manifest.promptDataScope.savedManualCustomizations, 'included-if-readable');
  assert.equal(manifest.promptDataScope.pendingManualCustomizationSaveRequests, 'included-if-retained-and-compatible-unconfirmed');
  assert.equal(manifest.promptDataScope.workshopDraftAndSelfChecks, 'not-exported');
  for (const part of [PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS, PROMPT_ARCHIVE_KEEP_TEXT, PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS]) assert.ok(readTextFile(files, 'README.md').includes(part));
  assert.equal(manifest.recordStorageStatus.quizAttempts, 'available');
  assert.equal(manifest.recordStorageStatus.practicalAssessments, 'available');
  assert.equal(manifest.recordStorageStatus.checklists, 'available');

  const records = JSON.parse(readTextFile(files, 'learner-data/records.json'));
  assert.deepEqual(records.quizAttempts, []);
  assert.deepEqual(records.practicalAssessments, []);
  assert.deepEqual(records.bookmarks, []);
  assert.deepEqual(records.recentlyViewed, []);
  assert.deepEqual(records.checklistActivity.entries, []);
  assert.deepEqual(records.promptCustomizations, {});

  const summary = readTextFile(files, 'learner-data/activity-summary.md');
  assert.ok(summary.includes(PROMPT_ARCHIVE_VARIABLE_EXCLUSIONS));
  assert.ok(summary.includes(PROMPT_ARCHIVE_PENDING_CUSTOMIZATIONS));
  assert.ok(summary.includes(WORKSHOP_ARCHIVE_EXCLUSION));
  assert.match(summary, /الموضوعات التي زرتها مؤخرًا: 0 معرّفًا/);
  assert.match(summary, /الموضوعات المفضلة: 0 معرّفًا/);
  assert.match(summary, /محاولات الاختبار المسجلة: 0/);
  assert.match(summary, /تقييمات عملية ذاتية: 0/);
});

test('customized prompt without library source is preserved in export and marked unavailable in manifest', () => {
  const customSnapshot: LearningExportSnapshot = {
    ...snapshot(),
    promptCustomizations: {
      'orphaned-custom-prompt': {
        promptSlug: 'orphaned-custom-prompt',
        text: 'Custom prompt text for retired prompt',
        sourceRevision: 'rev-historical',
        updatedAt: '2026-10-20T10:00:00.000Z',
      },
    },
  };
  const files = buildLearningExportFiles(customSnapshot, [topic], [], PROMPT_LIBRARY, REFERENCE_TEMPLATES);
  const paths = new Set(files.map((file) => file.path));
  assert.ok(paths.has('prompts/customized/orphaned-custom-prompt.txt'));
  assert.ok(paths.has('prompts/customized/orphaned-custom-prompt.json'));
  assert.equal(readTextFile(files, 'prompts/customized/orphaned-custom-prompt.txt'), 'Custom prompt text for retired prompt');

  const orphanedMeta = JSON.parse(readTextFile(files, 'prompts/customized/orphaned-custom-prompt.json'));
  assert.equal(orphanedMeta.sourcePromptAvailable, false);
  assert.equal(orphanedMeta.storageEvidence, 'not-recorded');

  const availability = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
  assert.ok(availability.savedCustomizationsWithUnavailableSource.some((entry: { promptSlug: string; includedTextPath: string }) =>
    entry.promptSlug === 'orphaned-custom-prompt' && entry.includedTextPath === 'prompts/customized/orphaned-custom-prompt.txt'));
});

test('individual prompt export evidence distinguishes the durable, pending, and omitted records without guessing', () => {
  const [first, second] = PROMPT_LIBRARY;
  const record = (slug: string, text: string) => ({promptSlug: slug, text, sourceRevision: 'rev', updatedAt: '2026-12-01T09:00:00.000Z'});
  const customSnapshot: LearningExportSnapshot = {
    ...snapshot(),
    storageStatus: { ...snapshot().storageStatus, promptCustomizations: 'write-error' },
    promptCustomizations: {
      [first.slug]: record(first.slug, 'confirmed text'),
      [second.slug]: record(second.slug, 'pending text'),
    },
    promptCustomizationExportEvidence: {
      records: { [first.slug]: 'durable-read', [second.slug]: 'pending-save-unconfirmed' },
      pendingRemovalSlugs: ['removed-slug'],
      conflictSlugs: [first.slug],
    },
  };
  const files = buildLearningExportFiles(customSnapshot, [], [], [first, second], []);
  const details = JSON.parse(readTextFile(files, 'prompts/customizations.json'));
  assert.equal(details.storageStatus, 'write-error');
  assert.deepEqual(details.records.map((item: { storageEvidence: string }) => item.storageEvidence), ['durable-read', 'pending-save-unconfirmed']);
  assert.deepEqual(details.pendingRemovalSlugs, ['removed-slug']);
  assert.deepEqual(details.conflictSlugs, [first.slug]);
  assert.ok(!files.some(file => file.path.includes('removed-slug')));
  assert.equal(readTextFile(files, 'prompts/customized/' + second.slug + '.txt'), 'pending text');
  assert.ok(readTextFile(files, 'README.md').includes(PROMPT_ARCHIVE_RECORD_EVIDENCE));
  assert.ok(readTextFile(files, 'learner-data/activity-summary.md').includes(PROMPT_ARCHIVE_RECORD_EVIDENCE));
  const publicFiles = buildCourseMaterialsExportFiles(customSnapshot.generatedAt, [], [], [first, second], []);
  assert.ok(!publicFiles.some(file => file.path === 'prompts/customizations.json'));
});

test('availability manifest explicitly disclaims external videos, complete templates, and learner project files', () => {
  const files = buildLearningExportFiles(snapshot(), [topic], [learningContent()], PROMPT_LIBRARY, REFERENCE_TEMPLATES);
  const availability = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
  assert.equal(availability.learnerProjectFilesNotAccessible, true);
  assert.ok(availability.referenceTemplates.length > 0);
  assert.ok(availability.referenceTemplates.every((item: { completeTemplateFile: string }) => item.completeTemplateFile === 'not-available'));
  assert.ok(availability.externalVideosNotDownloaded !== undefined);

  const readme = readTextFile(files, 'README.md');
  assert.match(readme, /ليست أداة استيراد أو استعادة أو مزامنة/);
  assert.match(readme, /لا تحتوي على ملفات Learner Project/);
});


test('the offline prompt index links only to original core records actually in the archive', () => {
  const core = PROMPT_LIBRARY.filter(prompt => prompt.sourceGroup === 'cheatsheet-core');
  assert.equal(core.length, 4);
  const files = buildCourseMaterialsExportFiles(snapshot().generatedAt, [], [], [core[1]], []);
  const index = readTextFile(files, 'index.html');
  assert.match(index, /href="#original-core-prompts"/);
  assert.ok(index.includes(`href="./prompts/original/${core[1].slug}.txt"`));
  assert.equal(readTextFile(files, `prompts/original/${core[1].slug}.txt`), core[1].body);
  assert.ok(!index.includes(core[0].slug));
  const empty = buildCourseMaterialsExportFiles(snapshot().generatedAt, [], [], [], []);
  assert.doesNotMatch(readTextFile(empty, 'index.html'), /original-core-prompts/);
});

test('both archives include the exact blank course drafts separately from reference outlines and learner outputs', () => {
  const exports = [
    buildCourseMaterialsExportFiles(snapshot().generatedAt, getAllTopics(), [], [], REFERENCE_TEMPLATES),
    buildLearningExportFiles(snapshot(), getAllTopics(), [], [], REFERENCE_TEMPLATES),
  ];
  for (const files of exports) {
    const drafts = files.filter(file => file.path.startsWith('resources/project-drafts/') && file.path.endsWith('.md'));
    assert.equal(drafts.length, AUTHORED_PROJECT_DRAFTS.length);
    const availability = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.equal(availability.includedProjectDrafts.length, drafts.length);
    assert.deepEqual(availability.trainingInventory, {
      coreExamples: 56, coreStandaloneFiles: 53, coreSourcePacks: 3,
      coreExamplesWithoutSeparateDownload: 0, productionSupplementFiles: 7,
      productionWorksheetFiles: 7, sharedTrainingLogFiles: 1,
    });
    assert.equal(files.filter(file => /^course\/topics\/[^/]+\/labs\/[^/]+$/.test(file.path)).length, 53);
    const worksheetPath = 'resources/local-labs/' + LOCAL_LAB_LOG_FILENAME;
    assert.equal(files.filter(file => file.path === worksheetPath).length, 1);
    assert.equal(readTextFile(files, worksheetPath), LOCAL_LAB_LOG);
    for (const topic of getAllTopics()) {
      const lab = LOCAL_LABS.find(item => item.slug === topic.slug);
      const html = readTextFile(files, 'course/topics/' + topic.slug + '/lesson.html');
      const before = html.indexOf('aria-label="جهّز سجل التدريب قبل التشغيل"');
      if (!lab) {
        assert.equal(before, -1, topic.slug);
        continue;
      }
      const source = html.indexOf('data-archive-source="true"', before);
      assert.ok(before > html.indexOf('id="' + lab.anchor + '"') && source > before, topic.slug);
      assert.ok(html.slice(before, source).includes(LOCAL_LAB_BEFORE_RUN_GUIDE));
      assert.ok(html.slice(before, source).includes('href="../../../' + worksheetPath + '">افتح سجل المختبر قبل التشغيل'));
      assert.ok(html.slice(source).includes(LOCAL_LAB_AFTER_RUN_GUIDE));
      assert.ok(html.slice(source).includes('href="../../../' + worksheetPath + '">افتح سجل المختبر الفارغ المرفق'));
    }

    assert.equal(new Set(files.filter(file => /^course\/topics\/[^/]+\/build-sources\//.test(file.path)).map(file => file.path.split('/').slice(0, 4).join('/'))).size, 3);
    const finder = readTextFile(files, TRAINING_FILE_INDEX_PATH);
    assert.deepEqual(availability.trainingFileIndex, { path: TRAINING_FILE_INDEX_PATH, entries: 77, scope: 'authored-training-file-shortcuts' });
    assert.equal((finder.match(/data-training-kind=/g) ?? []).length, 77);
    for (const [kind, count] of Object.entries({ 'core-files': 53, 'core-packs': 3, 'diagram-files': 5, 'production-files': 7, 'production-worksheets': 7, 'training-log': 1, 'next-action-card': 1 })) {
      assert.equal(finder.match(new RegExp(`data-training-kind="${kind}"`, 'g'))?.length, count);
    }
    assert.doesNotMatch(finder, /<script\b|<form\b|href="https?:|learner-data\/|prompts\/customized\//);
    assert.equal(finder.includes('../index.html'), files.some(file => file.path === 'index.html'));
    const hrefs = [...finder.matchAll(/href="\.\.\/([^"#]+)(?:#[^"]+)?"/g)].map(match => match[1]);
    const filenameIds = [...finder.matchAll(/<li data-training-kind="[^"]+">([\s\S]*?)<\/li>/g)].flatMap(([,row]) => [...row.matchAll(/class="action filename" id="([^"]+)"/g)].map(match=>match[1]));
    assert.equal(new Set(filenameIds).size, 77);
    let reciprocal = 0;
    for (const [, row] of finder.matchAll(/<li data-training-kind="[^"]+">([\s\S]*?)<\/li>/g)) {
      const file = row.match(/class="action filename" id="([^"]+)" href="\.\.\/([^"]+)"/);
      assert.ok(file);
      assert.equal(file[1], trainingFileEntryId(file[2]));
      const explanation = row.match(/class="action context" href="\.\.\/([^"#]+)(?:#[^"]+)?"/);
      if (!explanation) continue;
      const reader = readTextFile(files, explanation[1]);
      const relative = explanation[1].startsWith('course/') ? '../../../' + TRAINING_FILE_INDEX_PATH : '../training-files.html';
      assert.ok(reader.includes(`href="${relative}#${file[1]}"`), file[2]);
      reciprocal++;
    }
    assert.equal(reciprocal, 69);
    assert.notEqual(trainingFileEntryId('course/topics/a/build-sources/README.md'), trainingFileEntryId('course/topics/b/build-sources/README.md'));
    assert.notEqual(trainingFileEntryId('a/b'), trainingFileEntryId('a_2f_b'));

    for (const path of hrefs) assert.ok(files.some(file => file.path === path), path);
    assert.match(finder, /href="\.\.\/course\/topics\/nextjs-app-router\/build-sources\/README\.md" aria-label="افتح تعليمات حزمة المصادر: next-layout-lab-sources\.zip"/);
    const readme = readTextFile(files, 'README.md');
    assert.ok(readme.includes(TRAINING_FILE_INDEX_PATH));
    assert.match(readme, /أمثلة المختبرات الأساسية المرفقة: 56/);
    assert.match(readme, /ملفات تدريب أساسية مستقلة: 53/);
    assert.match(readme, /حزم مصادر تحتاج مشروع تدريب مهيأ: 3/);
    assert.match(readme, /ملفات مختبرات الإنتاج الإضافية: 7/);
    if (files.some(file => file.path === 'index.html')) {
      const index = readTextFile(files, 'index.html');
      for (const [key, count] of Object.entries(availability.trainingInventory)) {
        assert.match(index, new RegExp(`data-training-inventory="${key}"><span>[^<]+</span><bdi dir="ltr"><strong>${count}</strong>`));
      }
    }
    assert.equal(availability.includedProductionWorksheets.length, 7);
    assert.deepEqual(availability.includedProductionSupplementLabs, [PRODUCTION_VERSION_LAB_RESOURCE, PRODUCTION_ASSERTION_LAB_RESOURCE, PRODUCTION_DRAFT_LAB_RESOURCE, PRODUCTION_CLEAN_START_LAB_RESOURCE, PRODUCTION_ROLLBACK_LAB_RESOURCE, PRODUCTION_INCIDENT_LAB_RESOURCE, PRODUCTION_HANDOFF_LAB_RESOURCE]);
    assert.deepEqual(availability.includedProductionSupplementReader, PRODUCTION_SUPPLEMENT_READER_RESOURCE);
    const guide = readTextFile(files, PRODUCTION_SUPPLEMENT_READER_PATH);
    assert.ok(guide.includes('المخرجات المتوقعة'));
    assert.match(guide, /id="read-production-lab-20" tabindex="-1"/);
    assert.equal(guide.includes('../../index.html#archive-production-supplements'), files.some(file => file.path === 'index.html'));
    assert.ok(readTextFile(files, 'README.md').includes(PRODUCTION_SUPPLEMENT_READER_PATH));
    assert.equal(readTextFile(files, PRODUCTION_VERSION_LAB_RESOURCE.path), PRODUCTION_VERSION_LAB_SOURCE);
    assert.ok(readTextFile(files, 'README.md').includes(PRODUCTION_VERSION_LAB_RESOURCE.path));
    assert.equal(readTextFile(files, PRODUCTION_ASSERTION_LAB_RESOURCE.path), PRODUCTION_ASSERTION_LAB_SOURCE);
    assert.ok(readTextFile(files, 'README.md').includes(PRODUCTION_ASSERTION_LAB_RESOURCE.path));
    assert.equal(readTextFile(files, PRODUCTION_DRAFT_LAB_RESOURCE.path), PRODUCTION_DRAFT_LAB_SOURCE);
    assert.ok(readTextFile(files, 'README.md').includes(PRODUCTION_DRAFT_LAB_RESOURCE.path));
    assert.equal(readTextFile(files, PRODUCTION_CLEAN_START_LAB_RESOURCE.path), PRODUCTION_CLEAN_START_LAB_SOURCE);
    assert.ok(readTextFile(files, 'README.md').includes(PRODUCTION_CLEAN_START_LAB_RESOURCE.path));
    assert.equal(readTextFile(files, PRODUCTION_ROLLBACK_LAB_RESOURCE.path), PRODUCTION_ROLLBACK_LAB_SOURCE);
    assert.ok(readTextFile(files, 'README.md').includes(PRODUCTION_ROLLBACK_LAB_RESOURCE.path));
    assert.equal(readTextFile(files, PRODUCTION_INCIDENT_LAB_RESOURCE.path), PRODUCTION_INCIDENT_LAB_SOURCE);
    assert.ok(readTextFile(files, 'README.md').includes(PRODUCTION_INCIDENT_LAB_RESOURCE.path));
    assert.equal(readTextFile(files, PRODUCTION_HANDOFF_LAB_RESOURCE.path), PRODUCTION_HANDOFF_LAB_SOURCE);
    assert.ok(readTextFile(files, 'README.md').includes(PRODUCTION_HANDOFF_LAB_RESOURCE.path));
    assert.deepEqual(availability.includedPortfolioEvidenceIndex, {
      filename: 'portfolio-evidence.md', path: 'resources/portfolio/portfolio-evidence.md',
    });
    const portfolio = readTextFile(files, 'resources/portfolio/portfolio-evidence.md');
    assert.equal(portfolio, formatPortfolioEvidenceSheet());
    assert.equal(portfolio.match(/: لم يُشغّل/g)?.length, 7);
    for (const item of PRODUCTION_WORKSHEETS) {
      const path = `resources/production-worksheets/${item.artifact}`;
      assert.equal(readTextFile(files, path), PRODUCTION_WORKSHEET_TEXT[item.lesson]);
      assert.ok(availability.includedProductionWorksheets.some((entry: { lesson: number; path: string }) =>
        entry.lesson === item.lesson && entry.path === path));
    }
    assert.match(readTextFile(files, 'resources/project-drafts/TEST_RESULTS.md'), /معيار القبول ونسخته/);
    assert.equal(availability.referenceTemplates.length, REFERENCE_TEMPLATES.length);
    assert.ok(availability.referenceTemplates.every((entry: { completeTemplateFile: string }) => entry.completeTemplateFile === 'not-available'));
    for (const draft of AUTHORED_PROJECT_DRAFTS) {
      const path = `resources/project-drafts/${draft.path.split('/').at(-1)}`;
      assert.equal(readTextFile(files, path), draft.markdown);
      assert.ok(availability.includedProjectDrafts.some((entry: { suggestedProjectPath: string; path: string }) => (
        entry.suggestedProjectPath === draft.path && entry.path === path
      )));
      assert.ok(!files.some(file => file.path === draft.path));
    }
  }
  const index = readTextFile(exports[0], 'index.html');
  assert.match(index, /href="#drafts">مسودات <bdi dir="ltr">Markdown<\/bdi>/);
  assert.match(index, /لا تستبدل مجلدًا فيه ملاحظاتك أو قوالب عبّيتها/);
  assert.match(index, /href="#lessons">ارجع لقائمة الدروس المرفقة/);
  assert.match(index, /href="#production-worksheets">قوالب محاضرات الإنتاج/);
  assert.match(index, /href="#production-worksheet-15">قالب المحاضرة ١٥/);
  assert.match(index, /<summary id="production-worksheet-15">[^<]+<bdi dir="ltr">qa-evidence\.md/);
  assert.match(index, /href="resources\/project-drafts\/read\.html#starter-test-results">مسودة نتائج الاختبارات للمشروع/);
  assert.match(index, /اربط بطاقة الحالة بدل ما تنسخ النتيجة/);
  assert.match(index, /<code dir="ltr">resources\/production-worksheets\/qa-evidence.md<\/code>/);
  assert.match(index, /href="\.\/resources\/production-worksheets\/qa-evidence\.md"/);
  assert.match(index, /نص مسودة نتائج الاختبارات/);
  assert.match(index, /resources\/project-drafts\/TEST_RESULTS\.md/);
  assert.match(index, /resources\/project-drafts\/DESIGN_TOKENS\.md/);
});


test('exported lesson links to its bundled drafts and the reader links back only to included lessons', () => {
  const testing = getAllTopics().find(topic => topic.slug === 'full-stack-journey-testing')!;
  const files = buildCourseMaterialsExportFiles(snapshot().generatedAt, [testing], [], [], []);
  const lesson = readTextFile(files, 'course/topics/full-stack-journey-testing/lesson.html');
  const reader = readTextFile(files, 'resources/project-drafts/read.html');
  assert.match(lesson, /href="\.\.\/\.\.\/\.\.\/resources\/project-drafts\/read\.html#starter-test-results"/);
  assert.doesNotMatch(lesson, /href="\/templates#starter-test-results"/);
  assert.doesNotMatch(lesson, /TEST_RESULTS\.md\)<\/a> عند الاتصال/);
  assert.match(reader, /id="starter-test-results" tabindex="-1"/);
  assert.match(reader, /id="draft-picker-title" tabindex="-1"/);
  for (const draft of AUTHORED_PROJECT_DRAFTS) {
    assert.ok(reader.includes(`href="#${draft.id}"`));
    assert.ok(reader.includes(`id="${draft.id}" tabindex="-1"`));
  }
  assert.equal([...reader.matchAll(/href="#draft-picker-title"/g)].length, AUTHORED_PROJECT_DRAFTS.length);
  assert.match(reader, /href="\.\.\/\.\.\/course\/topics\/full-stack-journey-testing\/lesson\.html"/);
  assert.doesNotMatch(reader, /href="[^"]*\/project-handoff-package\/lesson\.html"/);
  assert.match(reader, /الدرس المرتبط: /);
  assert.match(reader, /المسار المقترح لنسختك داخل مشروعك: <code dir="ltr">docs\/TEST_RESULTS\.md/);
  assert.match(reader, /الدرس المرتبط غير مرفق في هذه الحزمة؛ المسودة نفسها متاحة/);
  assert.match(reader, /href="\.\.\/\.\.\/index\.html#drafts"/);
  assert.match(readTextFile(files, 'index.html'), /href="resources\/project-drafts\/read\.html#draft-picker-title"/);
  const personal = buildLearningExportFiles(snapshot(), [testing], [], [], []);
  const personalReader = readTextFile(personal, 'resources/project-drafts/read.html');
  assert.doesNotMatch(personalReader, /href="[^"]*index\.html#drafts"/);
  assert.match(personalReader, /الدرس المرتبط: /);
  const emptyMaterials = buildCourseMaterialsExportFiles(snapshot().generatedAt, [], [], [], []);
  assert.match(readTextFile(emptyMaterials, 'resources/project-drafts/read.html'), /href="\.\.\/\.\.\/index\.html#drafts"/);
  assert.doesNotMatch(readTextFile(emptyMaterials, 'resources/project-drafts/read.html'), /class="draft-related-link"/);

});

test('archive HTML keeps native lesson content but replaces the online-only copy actions', () => {
  const testing = getAllTopics().find(topic => topic.slug === 'full-stack-journey-testing')!;
  const typescript = getAllTopics().find(topic => topic.slug === 'typescript-types')!;
  const files = buildCourseMaterialsExportFiles(snapshot().generatedAt, [testing, typescript], [], [], []);
  const testingHtml = readTextFile(files, 'course/topics/full-stack-journey-testing/lesson.html');
  const typescriptHtml = readTextFile(files, 'course/topics/typescript-types/lesson.html');
  for (const html of [testingHtml, typescriptHtml]) {
    assert.match(html, /lang="ar" dir="rtl"/);
    assert.match(html, /class="archive-copy-note" dir="rtl">حدّد النص لنسخه يدويًا/);
    assert.match(html, /<pre tabindex="0"/);
    assert.doesNotMatch(html, /<button[^>]*copy-btn|\sonclick=|<script\b|<link[^>]*stylesheet/);
  }
  assert.match(testingHtml, /id="archive-table-1-title" class="archive-table-title">جدول 1 · <bdi dir="auto">المستوى · ما الذي يشغله؟<\/bdi>/);
  assert.match(testingHtml, /class="archive-table-scroll" tabindex="0" role="region" aria-labelledby="archive-table-1-title" aria-describedby="archive-table-1-help"><table/);
  assert.match(testingHtml, /<details[\s\S]*?<summary/);
  assert.match(testingHtml, /page\.route/);
  assert.match(typescriptHtml, /<svg viewBox="0 0 820 260"[^>]+role="img"/);
  assert.match(typescriptHtml, /type EquipmentSummary =/);
});

test('archive table reader uses actual caption or headed columns, unique names and honest conditional guidance', () => {
  const captioned = '<table><caption>مراجعة &amp; "نسخة أ"</caption><thead><tr><th>حقل</th><th>حالة</th></tr></thead><tbody><tr><td>أ</td><td>معلوم</td></tr></tbody></table>';
  const headers = '<table><thead><tr><th>السؤال</th><th>الحالة</th><th>الدليل</th></tr></thead><tbody><tr><td>?</td><td>unknown</td><td>—</td></tr></tbody></table>';
  const unheaded = '<table><tbody><tr><td>ليس عنوانًا</td></tr></tbody></table>';
  const html = prepareStandaloneLessonMarkup(captioned + headers + headers + unheaded);
  assert.match(html, /id="archive-table-1-title"[^>]*>جدول 1 · <bdi dir="auto">مراجعة &amp; "نسخة أ"<\/bdi>/);
  assert.match(html, /id="archive-table-2-title"[^>]*>جدول 2 · <bdi dir="auto">السؤال · الحالة<\/bdi>/);
  assert.match(html, /id="archive-table-3-title"[^>]*>جدول 3 · <bdi dir="auto">السؤال · الحالة<\/bdi>/);
  assert.match(html, /id="archive-table-4-title"[^>]*>جدول 4<\/p>/);
  assert.equal((html.match(/إذا لم تظهر كل الأعمدة/g) ?? []).length, 4);
  for (const index of [1, 2, 3, 4]) {
    assert.ok(html.includes('aria-labelledby="archive-table-' + index + '-title" aria-describedby="archive-table-' + index + '-help"'));
  }
  assert.deepEqual([...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)].map(match => match[0]), [captioned, headers, headers, unheaded]);
});

test('local course index links each bundled lesson once and only shows non-empty groups', () => {
  const topics = getAllTopics();
  const all = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  const index = readTextFile(all, 'index.html');
  assert.match(index, /href="#archive-resource-scope"/);
  assert.match(index, /href="\.\/resources\/availability-manifest\.json"/);
  assert.ok(all.some(file => file.path === 'resources/availability-manifest.json'));
  const hrefs = Array.from(index.matchAll(/href="(course\/topics\/[^"]+\/lesson\.html)"/g), match => match[1]);
  assert.equal(hrefs.length, topics.length);
  assert.equal(new Set(hrefs).size, topics.length);
  assert.ok(hrefs.every(href => all.some(file => file.path === href)));
  const summaries = Array.from(index.matchAll(/href="(course\/topics\/[^"]+\/learning-summary\.md)"/g), match => match[1]);
  assert.deepEqual(summaries, hrefs.map(href => href.replace('lesson.html', 'learning-summary.md')));
  assert.ok(summaries.every(href => all.some(file => file.path === href)));
  assert.equal(Array.from(index.matchAll(/<section class="archive-group" aria-labelledby="(?:group-|other-topics)/g)).length, 19);
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [topics[0]], [], [], []);
  const partialIndex = readTextFile(partial, 'index.html');
  assert.equal(Array.from(partialIndex.matchAll(/<section class="archive-group" aria-labelledby="(?:group-|other-topics)/g)).length, 1);
  assert.doesNotMatch(partialIndex, /href="#group-19"/);
  const onlyLesson = readTextFile(partial, `course/topics/${topics[0].slug}/lesson.html`);
  assert.doesNotMatch(onlyLesson, /التنقل بين الدروس المرفقة/);
  assert.match(onlyLesson, /href="\.\.\/\.\.\/\.\.\/index\.html#group-01"/);
  for (const href of hrefs) {
    const html = readTextFile(all, href);
    const fragment = html.match(/href="\.\.\/\.\.\/\.\.\/index\.html#(group-[0-9]+|other-topics)"/)?.[1];
    assert.ok(fragment, `missing return for ${href}`);
    const section = index.split(`aria-labelledby="${fragment}">`)[1]?.split('</section>')[0];
    assert.ok(section?.includes(`href="${href}"`), `${href} returns to the wrong group`);
    const rowId = `archive-lesson-${href.split('/')[2]}`;
    assert.ok(section?.includes(`id="${rowId}" href="${href}"`), `${href} has no exact lesson row inside its group`);
    assert.ok(html.includes(`href="../../../index.html#${rowId}"`), `${href} cannot return to its own row`);
  }
  const ungrouped = { ...topics[0], slug: 'unlisted-test-topic' };
  const fallback = buildCourseMaterialsExportFiles(snapshot().generatedAt, [ungrouped], [], [], []);
  assert.match(readTextFile(fallback, 'index.html'), /id="other-topics"/);
  assert.match(readTextFile(fallback, 'course/topics/unlisted-test-topic/lesson.html'), /index\.html#other-topics/);
  const firstLesson = readTextFile(all, `course/topics/${topics[0].slug}/lesson.html`);
  assert.match(firstLesson, /href="\.\.\/discovery-grill-me\/lesson\.html"/);
  assert.doesNotMatch(firstLesson, /<span>الدرس السابق<\/span>/);
  const lastLesson = readTextFile(all, `course/topics/${topics.at(-1)!.slug}/lesson.html`);
  assert.doesNotMatch(lastLesson, /<span>الدرس التالي<\/span>/);
});


test('archive strips actual event attributes without treating content as markup or damaging code', () => {
  const src = 'REQUESTS = ("request-A", "request-B")\nONE = ("request-A", "camera")\nconst online = true;\nconst text = &quot;onchange = x&quot;;';
  const html = prepareStandaloneLessonMarkup('<div title="example onclick = x" onclick="if (1 > 0) alert(1)" onmouseover=demo()>text</div><pre><code>' + src + '</code></pre>');
  assert.match(html, /<div title="example onclick = x">text<\/div>/);
  assert.ok(html.includes('<code>' + src + '</code>'));
  assert.ok(html.includes(src + '</textarea>'));
  // Verify every canonical source block, not just the new Python example.
  const codeBlocks = (markup: string) => Array.from(markup.matchAll(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/gi), match => match[1]);
  for (const topic of getAllTopics()) {
    assert.deepEqual(codeBlocks(prepareStandaloneLessonMarkup(topic.htmlContent)), codeBlocks(topic.htmlContent), topic.slug);
  }
});

test('offline keyboard fields retain escaped code, line breaks and actual text without syntax markup', () => {
  const code = '<pre dir="ltr"><code>\n<span>const</span> closing = &quot;&lt;/textarea&gt;&quot;;<br>النتيجة &amp; السجل</code></pre>';
  const html = prepareStandaloneLessonMarkup(code);
  assert.match(html, /<span>const<\/span>/);
  assert.match(html, /<label class="archive-code-wrap" dir="rtl"><input type="checkbox" checked><span>لفّ سطور المقطع 1 للقراءة<\/span><\/label><pre/);
  assert.match(prepareStandaloneLessonMarkup(code + code), /لفّ سطور المقطع 2 للقراءة/);
  assert.match(html, /<details class="archive-keyboard-copy" dir="rtl">/);
  assert.match(html, /<summary>تحديد المقطع 1 للنسخ بالكيبورد<\/summary>/);
  assert.match(prepareStandaloneLessonMarkup(code + code), /aria-label="نص المقطع 2 للنسخ اليدوي"/);

  assert.match(html, /<textarea readonly rows="5" dir="ltr" aria-label="نص المقطع 1 للنسخ اليدوي">/);
  assert.match(html, /<label class="archive-copy-direction"><input type="checkbox"><span>اعرض النص من اليمين إلى اليسار \(المقطع 1\)/);
  assert.match(prepareStandaloneLessonMarkup(code + code), /اعرض النص من اليمين إلى اليسار \(المقطع 2\)/);
  assert.ok(html.includes('aria-label="نص المقطع 1 للنسخ اليدوي">\n\nconst closing = &quot;&lt;/textarea&gt;&quot;;\nالنتيجة &amp; السجل</textarea>'));
  assert.equal(Array.from(html.matchAll(/<\/textarea>/g)).length, 1);
});


test('archive manual copy labels use adjacent authored plain-text titles, preserve entities and fall back to position', () => {
  const header = (label: string) => '<div class="code-header"><span class="code-lang">' + label + '</span><button class="copy-btn">نسخ</button></div>';
  const pre = '<pre><code>const value = &quot;&lt;/textarea&gt;&quot;;</code></pre>';
  const html = prepareStandaloneLessonMarkup(header('app/layout-lab/one/page.jsx') + pre +
    header('A "quoted" &amp; B') + pre + pre + header('not adjacent') + '<p>شرح</p>' + pre +
    header('<b>marked up</b>') + pre);
  assert.match(html, /<summary>تحديد المقطع 1 للنسخ بالكيبورد · <bdi dir="auto">app\/layout-lab\/one\/page\.jsx<\/bdi><\/summary>/);
  assert.match(html, /aria-label="نص المقطع 1 للنسخ اليدوي · app\/layout-lab\/one\/page\.jsx"/);
  assert.match(html, /aria-label="نص المقطع 2 للنسخ اليدوي · A &quot;quoted&quot; &amp; B"/);
  for (const position of [3, 4, 5]) {
    assert.ok(html.includes('aria-label="نص المقطع ' + position + ' للنسخ اليدوي"'));
  }
  assert.equal([...html.matchAll(/<\/textarea>/g)].length, 5);
  assert.equal([...html.matchAll(/\nconst value = &quot;&lt;\/textarea&gt;&quot;;<\/textarea>/g)].length, 5);
});

test('archive lesson references open only included pages or authored fragments and label site-only paths', () => {
  const [reference, target] = getAllTopics().slice(0, 2);
  const targetTopic = { ...target, htmlContent: '<section id="archived-example">Example</section>' };
  const sourceTopic = {
    ...reference,
    htmlContent: `<p><a href="/learn/${target.slug}">included</a>
      <a href="/learn/${target.slug}#archived-example">included fragment</a>
      <a href="/learn/${target.slug}#quiz">live fragment</a>
      <a href="/learn/production/18">live route</a>
      <a href="https://example.invalid/guide">external reference</a></p>`,
  };
  let files = buildCourseMaterialsExportFiles(snapshot().generatedAt, [sourceTopic, targetTopic], [], [], []);
  const path = `course/topics/${sourceTopic.slug}/lesson.html`;
  const html = readTextFile(files, path);
  assert.ok(html.includes(`href="../${target.slug}/lesson.html">included</a>`));
  assert.ok(html.includes(`href="../${target.slug}/lesson.html#archived-example">included fragment</a>`));
  assert.ok(html.includes(`live fragment <small>على الموقع: <bdi dir="ltr">/learn/${target.slug}#quiz</bdi>`));
  assert.ok(html.includes('live route <small>على الموقع: <bdi dir="ltr">/learn/production/18</bdi>'));
  assert.ok(html.includes('href="https://example.invalid/guide">external reference</a>'));
  files = buildCourseMaterialsExportFiles(snapshot().generatedAt, [sourceTopic], [], [], []);
  assert.ok(!readTextFile(files, path).includes(`href="../${target.slug}/lesson.html"`));
});

test('the public five-minute exercise ships only with its exact local lesson and draft', () => {
  const qa = getAllTopics().find(item => item.slug === 'integrated-project-qa')!;
  const generate = (topics: typeof qa[]) => buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  const files = generate([qa]);
  const sheet = readTextFile(files, 'first-five-minutes.html');
  assert.match(readTextFile(files, 'index.html'), /href="first-five-minutes.html"/);
  assert.match(sheet, /href="course\/topics\/integrated-project-qa\/lesson.html#qa-filtered-test-evidence"/);
  assert.match(readTextFile(files, 'course/topics/integrated-project-qa/lesson.html'), /id="qa-filtered-test-evidence"/);
  assert.match(sheet, /href="resources\/project-drafts\/read.html#starter-test-results"/);
  assert.match(readTextFile(files, 'resources/project-drafts/read.html'), /id="starter-test-results"/);
  assert.match(sheet, /QA-07: Not Run/);
  assert.doesNotMatch(sheet, /<(script|form)\b|localStorage|https?:/i);
  assert.equal(JSON.parse(readTextFile(files, 'manifest.json')).files.includes('first-five-minutes.html'), true);

  const missingAnchor = { ...qa, htmlContent: qa.htmlContent.replace('id="qa-filtered-test-evidence"', '') };
  for (const partial of [generate([topic]), generate([missingAnchor])]) {
    assert.equal(partial.some(file => file.path === 'first-five-minutes.html'), false);
    assert.doesNotMatch(readTextFile(partial, 'index.html'), /first-five-minutes\.html/);
  }
});

test('local lab indexes reference included lesson targets and only reviewed standalone files', () => {
  const all = getAllTopics();
  const git = all.find(item => item.slug === 'github-docs-collaboration')!;
  const python = all.find(item => item.slug === 'python-backend-foundation')!;
  const materials = buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [git, python], [], [], []);
  const index = readTextFile(materials, 'index.html');
  assert.match(index, /مختبرات التشغيل المحلي \(2\)/);
  const sections = index.match(/<nav id="archive-section-nav"[^>]*>(.*?)<\/nav>/s)?.[1];
  assert.ok(sections);
  assert.deepEqual([...sections.matchAll(/<li><a href="#([^"]+)"/g)].map(match => match[1]),
    ['archive-resource-scope', 'drafts', 'production-worksheets', 'archive-production-supplements', 'archive-local-labs', 'lessons', 'archive-number-index']);
  assert.match(index, /id="archive-section-nav"[^>]*tabindex="-1"/);

  const starterSection = index.match(/<section class="archive-group" aria-labelledby="archive-first-lab">(.*?)<\/section>/s)?.[1];
  assert.ok(starterSection);
  assert.match(index, /href="#archive-first-lab"/);
  assert.deepEqual([...starterSection.matchAll(/href="#archive-lab-([^"]+)"/g)].map(match => match[1])
    .filter(slug => slug !== 'log-title'), [git.slug, 'runtime-bash', python.slug, 'runtime-python']);
  assert.match(starterSection, /href="#archive-lab-log-title"/);
  assert.doesNotMatch(starterSection, /https?:|href="\//);
  assert.match(readTextFile(materials, 'README.md'), /ابدأ بمختبر صغير حسب الأداة المتوفرة/);

  const picker = index.match(/<nav aria-label="اختَر المختبر حسب رقم الموضوع"[^>]*>(.*?)<\/nav>/s)?.[1];
  assert.ok(picker);
  assert.deepEqual([...picker.matchAll(/href="#archive-lab-([^"]+)"/g)].map(match => match[1]), [git.slug, python.slug]);
  assert.match(index, /بتعرف رقم الموضوع؟ اختَر من \(2\) مختبر/);

  assert.match(index, /عندك مشكلة محددة؟ اختَر سؤالًا من \(1\)/);
  assert.match(index, /id="archive-lab-question-work"/);
  assert.doesNotMatch(index, /id="archive-lab-question-(interface|backend|delivery)"/);

  assert.match(index, /href="#archive-lab-github-docs-collaboration"/);
  assert.doesNotMatch(index, /href="#archive-lab-auth-permissions"/);
  const noSuggested = buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [python], [], [], []);
  assert.doesNotMatch(readTextFile(noSuggested, 'index.html'), /اختَر المختبر من المشكلة/);

  assert.match(index, /id="archive-lab-runtime-python"/);
  assert.match(index, /id="archive-lab-runtime-bash"/);
  assert.doesNotMatch(index, /archive-lab-runtime-node/);
  assert.doesNotMatch(index, /archive-lab-runtime-browser/);
  assert.doesNotMatch(index, /archive-lab-runtime-framework/);
  assert.doesNotMatch(index, /archive-lab-runtime-build/);
  const buildLab = all.find(item => item.slug === 'vercel-frontend-deployment')!;
  const buildOnly = readTextFile(buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [buildLab], [], [], []), 'index.html');
  assert.match(buildOnly, /id="archive-lab-runtime-build"/);
  assert.doesNotMatch(buildOnly, /archive-first-lab/);
  assert.match(buildOnly, /مشروع App Router تدريبيًا مستقلًا/);
  assert.doesNotMatch(buildOnly, /data-python-assert-mode-help|docker compose version/);
  const composeLab = all.find(item => item.slug === 'docker-container-workflow')!;
  const composeOnly = readTextFile(buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [composeLab], [], [], []), 'index.html');
  assert.match(composeOnly, /data-python-assert-mode-help/);
  assert.match(composeOnly, /docker compose version/);
  assert.doesNotMatch(composeOnly, /npm ls next react react-dom/);
  assert.doesNotMatch(buildOnly, /archive-lab-runtime-(python|framework|bash|node|browser)/);
  assert.match(buildOnly, /lesson\.html#next-public-build-proof/);

  const frameworkLab = all.find(item => item.slug === 'django-backend')!;
  const frameworkOnly = readTextFile(buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [frameworkLab], [], [], []), 'index.html');
  assert.match(frameworkOnly, /id="archive-lab-runtime-framework"/);
  assert.match(frameworkOnly, /لا تحتاج FastAPI أو قاعدة بيانات خارجية/);
  assert.doesNotMatch(frameworkOnly, /import fastapi, pydantic, httpx/);
  assert.doesNotMatch(frameworkOnly, /archive-lab-runtime-(python|bash|node|browser)/);
  assert.match(frameworkOnly, /lesson\.html#django-choices-constraint-proof/);
  const firstBrowser = all.find(item => item.slug === 'project-demo-day')!;
  const firstBrowserIndex = readTextFile(buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [firstBrowser], [], [], []), 'index.html');
  assert.match(firstBrowserIndex, /قراءة أم تشغيل؟/);
  assert.match(firstBrowserIndex, /demo_rehearsal_lab\.html/);
  assert.match(firstBrowserIndex, /JavaScript مفعّلة/);
  assert.match(starterSection, /bash git_local_lab\.sh/);
  assert.match(starterSection, /python quantity_lab\.py/);
  assert.doesNotMatch(starterSection, /focus_order_lab\.html|demo_rehearsal_lab\.html|json_list_lab\.mjs/);
  const browserLab = all.find(item => item.slug === 'integrated-project-qa')!;
  const browserOnly = readTextFile(buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [browserLab], [], [], []), 'index.html');
  assert.match(browserOnly, /id="archive-lab-runtime-browser"/);
  assert.match(browserOnly, /لا تحتاج Terminal أو Node.js/);
  assert.doesNotMatch(browserOnly, /archive-lab-runtime-(python|bash|node)/);
  assert.doesNotMatch(browserOnly, /أوامر التحقق من Browser/);
  assert.match(browserOnly, /lesson\.html#qa-row-action-name-proof/);
  const cssLab = all.find(item => item.slug === 'tailwind-css-responsive')!;
  const cssOnly = readTextFile(buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [cssLab], [], [], []), 'index.html');
  assert.match(cssOnly, /مختبرات التشغيل المحلي \(1\)/);
  assert.match(cssOnly, /lesson\.html#tailwind-focus-order-proof/);
  assert.match(cssOnly, /HTML\/CSS دون JavaScript/);
  assert.match(cssOnly, /id="archive-first-lab"/);
  assert.match(cssOnly, /focus_order_lab\.html/);
  assert.match(cssOnly, /لا تحتاج JavaScript أو Node.js أو إنترنت/);
  assert.doesNotMatch(cssOnly, /archive-lab-project-demo-day|archive-lab-integrated-project-qa|demo_rehearsal_lab\.html/);

  assert.match(index, /يتوفر أيضًا 1 ملف Python تدريبي مستقل/);
  assert.match(index, /href="\.\/course\/topics\/github-docs-collaboration\/lesson\.html#github-local-remote-lab"/);
  const pythonHtml = readTextFile(materials, 'course/topics/python-backend-foundation/lesson.html');
  assert.match(pythonHtml, /id="archive-local-lab-jump" href="#python-type-hints-lab"/);
  assert.match(pythonHtml, /href="#archive-local-lab-jump"/);
  assert.match(pythonHtml, /id="archive-local-lab-scope"/);
  assert.match(pythonHtml, /<h4[^>]*id="python-type-hints-lab"[^>]*tabindex="-1"/);
  assert.match(pythonHtml, /href="\.\.\/\.\.\/\.\.\/index\.html#archive-lab-python-backend-foundation"/);
  assert.deepEqual(materials.filter(file => /\.(sh|py|mjs)$/.test(file.path)).map(file => file.path), ['course/topics/python-backend-foundation/labs/quantity_lab.py', 'course/topics/github-docs-collaboration/labs/git_local_lab.sh', PRODUCTION_VERSION_LAB_RESOURCE.path, PRODUCTION_ASSERTION_LAB_RESOURCE.path, PRODUCTION_DRAFT_LAB_RESOURCE.path, PRODUCTION_CLEAN_START_LAB_RESOURCE.path, PRODUCTION_ROLLBACK_LAB_RESOURCE.path, PRODUCTION_INCIDENT_LAB_RESOURCE.path, PRODUCTION_HANDOFF_LAB_RESOURCE.path]);
  const availability = JSON.parse(readTextFile(materials, 'resources/availability-manifest.json'));
  assert.deepEqual(availability.includedLocalLabExamples.map((lab: { topicSlug: string }) => lab.topicSlug), [git.slug, python.slug]);
  const worksheetPath = `resources/local-labs/${LOCAL_LAB_LOG_FILENAME}`;
  assert.deepEqual(availability.includedLocalLabWorksheet, { filename: LOCAL_LAB_LOG_FILENAME, path: worksheetPath });
  assert.equal(readTextFile(materials, worksheetPath), LOCAL_LAB_LOG);
  assert.match(LOCAL_LAB_LOG, /حالة التنفيذ: لم يُنفّذ/);
  assert.match(LOCAL_LAB_LOG, /المخرجات الفعلية: \[اتركها فارغة/);
  assert.ok(index.includes(`href="./${worksheetPath}"`));
  assert.ok(pythonHtml.includes(`href="../../../${worksheetPath}"`));
  for (const lab of availability.includedLocalLabExamples) {
    assert.equal(lab.source, 'inside-included-lesson');
    assert.ok(materials.some(file => file.path === lab.path));
  }
  const partial = buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', [
    { ...python, htmlContent: python.htmlContent.replace('id="python-type-hints-lab"', 'id="removed-lab-target"') },
  ], [], [], []);
  assert.doesNotMatch(readTextFile(partial, 'index.html'), /archive-local-labs|archive-first-lab/);
  assert.doesNotMatch(readTextFile(partial, 'README.md'), /ابدأ بمختبر صغير حسب الأداة المتوفرة/);
  const partialAvailability = JSON.parse(readTextFile(partial, 'resources/availability-manifest.json'));
  assert.deepEqual(partialAvailability.includedLocalLabExamples, []);
  assert.deepEqual(partialAvailability.trainingInventory, {
    coreExamples: 0, coreStandaloneFiles: 0, coreSourcePacks: 0,
    coreExamplesWithoutSeparateDownload: 0, productionSupplementFiles: 7,
    productionWorksheetFiles: 7, sharedTrainingLogFiles: 1,
  });
  assert.deepEqual(partialAvailability.trainingFileIndex, { path: TRAINING_FILE_INDEX_PATH, entries: 16, scope: 'authored-training-file-shortcuts' });
  const partialFinder = readTextFile(partial, TRAINING_FILE_INDEX_PATH);
  assert.doesNotMatch(partialFinder, /data-training-kind="core-files"|quantity_lab.py/);
  assert.doesNotMatch(readTextFile(partial, 'course/topics/python-backend-foundation/lesson.html'), /<a\b[^>]*data-training-file-return/);

  assert.equal((partialFinder.match(/data-training-kind=/g) ?? []).length, 16);
  assert.match(readTextFile(partial, 'README.md'), /أمثلة المختبرات الأساسية المرفقة: 0/);
  assert.match(readTextFile(partial, 'README.md'), /ملفات مختبرات الإنتاج الإضافية: 7/);
  const missingFile = { ...python, htmlContent: python.htmlContent.replace('>quantity_lab.py<', '>unreviewed.py<') };
  const absent = buildCourseMaterialsExportFiles(snapshot().generatedAt, [missingFile], [], [], []);
  const absentInventory = JSON.parse(readTextFile(absent, 'resources/availability-manifest.json')).trainingInventory;
  assert.deepEqual(absentInventory, {
    coreExamples: 1, coreStandaloneFiles: 0, coreSourcePacks: 0,
    coreExamplesWithoutSeparateDownload: 1, productionSupplementFiles: 7,
    productionWorksheetFiles: 7, sharedTrainingLogFiles: 1,
  });
  assert.ok(!absent.some(file => file.path.endsWith('/labs/quantity_lab.py')));
  assert.match(readTextFile(absent, 'index.html'), /data-training-inventory="coreExamplesWithoutSeparateDownload"><span>[^<]+<\/span><bdi dir="ltr"><strong>1<\/strong>/);

  assert.deepEqual(partialAvailability.includedLocalLabWorksheet, { filename: LOCAL_LAB_LOG_FILENAME, path: worksheetPath });
  assert.equal(readTextFile(partial, worksheetPath), LOCAL_LAB_LOG);
  assert.ok(readTextFile(partial, PRODUCTION_SUPPLEMENT_READER_PATH).includes(`../local-labs/${LOCAL_LAB_LOG_FILENAME}`));
  const partialLesson=readTextFile(partial, 'course/topics/python-backend-foundation/lesson.html');
  assert.doesNotMatch(partialLesson,/id="archive-lab-evidence"|aria-label="جهّز سجل التدريب قبل التشغيل"/);
  assert.deepEqual([...partialLesson.matchAll(/data-supplemental-training-log="([^"]+)"/g)].map(m=>m[1]),['python-decimal-policy-proof','python-unicode-search-proof','python-key-identity-proof','python-csv-roundtrip-proof','python-csv-literal-cells-proof','python-csv-null-contract-proof','python-iterator-validation-proof','python-async-task-scope-proof','python-task-context-proof','python-zip-identity-proof','python-mutable-default-proof','python-assert-optimization-proof','python-runtime-mode-proof']);
  assert.equal(partialLesson.split('href="../../../'+worksheetPath+'"').length-1,13);
  const personal = buildLearningExportFiles(snapshot(), [python], [], [], []);
  assert.ok(!personal.some(file => file.path === 'index.html'));
  assert.doesNotMatch(readTextFile(personal, 'course/topics/python-backend-foundation/lesson.html'), /index\.html#archive-lab-/);
  assert.equal(JSON.parse(readTextFile(personal, 'resources/availability-manifest.json')).includedLocalLabExamples.length, 1);
  assert.equal(readTextFile(personal, worksheetPath), LOCAL_LAB_LOG);
  assert.ok(readTextFile(personal, 'course/topics/python-backend-foundation/lesson.html').includes(`href="../../../${worksheetPath}"`));
});

test('both evidence-auction handouts are included only when all three source examples are present', () => {
  const all = getAllTopics();
  const topics = LAB_EVIDENCE_ROUNDS.map(round => all.find(item => item.slug === round.slug)!);
  const path = 'resources/local-labs/' + LAB_EVIDENCE_ACTIVITY_FILENAME;
  const studentPath = 'resources/local-labs/' + LAB_EVIDENCE_STUDENT_FILENAME;
  const printPath = 'resources/local-labs/' + LAB_EVIDENCE_PRINT_FILENAME;
  const material = buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', topics, [], [], []);
  const personal = buildLearningExportFiles(snapshot(), topics, [], [], []);
  for (const files of [material, personal]) {
    assert.equal(readTextFile(files, path), LAB_EVIDENCE_HOST_TEXT);
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedLabEvidenceHostCard, { filename: LAB_EVIDENCE_ACTIVITY_FILENAME, path });
    assert.deepEqual(manifest.includedLabEvidenceStudentWorksheet, { filename: LAB_EVIDENCE_STUDENT_FILENAME, path: studentPath });
    assert.equal(readTextFile(files, studentPath), LAB_EVIDENCE_STUDENT_TEXT);
    assert.deepEqual(manifest.includedLabEvidencePrintWorksheet, { filename: LAB_EVIDENCE_PRINT_FILENAME, path: printPath });
    assert.equal(readTextFile(files, printPath), renderLabEvidencePrintSheet());
    assert.ok(readTextFile(files, 'README.md').includes(printPath));
    assert.ok(readTextFile(files, 'README.md').includes(studentPath));
    assert.match(readTextFile(files, 'README.md'), /الحزمة الكاملة تضمّ الملفين/);
    for(const round of LAB_EVIDENCE_ROUNDS){
      const lesson=readTextFile(files,'course/topics/'+round.slug+'/lesson.html');
      assert.ok(lesson.includes('href="../../../'+printPath+'#'+round.printAnchor+'"'));
      assert.ok(readTextFile(files,printPath).includes('id="'+round.printAnchor+'" tabindex="-1"'));
    }
  }
  assert.ok(readTextFile(material, 'index.html').includes(`href="./${path}"`));
  assert.ok(readTextFile(material, 'index.html').includes(`href="./${studentPath}"`));
  assert.ok(readTextFile(material, 'index.html').includes(`href="./${printPath}"`));
  const partialMaterial = buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', topics.slice(1), [], [], []);
  const partialPersonal = buildLearningExportFiles(snapshot(), topics.slice(1), [], [], []);
  for (const partial of [partialMaterial, partialPersonal]) {
    assert.ok(!partial.some(file => file.path === path || file.path === studentPath || file.path === printPath));
    const availability = JSON.parse(readTextFile(partial, 'resources/availability-manifest.json'));
    assert.equal(availability.includedLabEvidenceHostCard, null);
    assert.equal(availability.includedLabEvidenceStudentWorksheet, null);
    assert.equal(availability.includedLabEvidencePrintWorksheet, null);
    assert.ok(!readTextFile(partial, 'README.md').includes(studentPath));
    for(const round of LAB_EVIDENCE_ROUNDS.slice(1)){
      const lesson=readTextFile(partial,'course/topics/'+round.slug+'/lesson.html');
      assert.ok(lesson.includes('ورقة مزاد الدليل غير مرفقة هنا'));
      assert.ok(!lesson.includes(printPath));
    }
  }
  assert.ok(!readTextFile(partialMaterial, 'index.html').includes(path));
  assert.ok(!readTextFile(partialMaterial, 'index.html').includes(studentPath));
  assert.ok(!readTextFile(partialMaterial, 'index.html').includes(printPath));
  const printHtml = renderLabEvidencePrintSheet();
  assert.equal(printHtml.split('class="round"').length - 1, 3);
  assert.doesNotMatch(printHtml, /<script\b|<form\b|https?:\/\//i);
  assert.match(printHtml, /@page \{ size: A4;/);
  for (const round of LAB_EVIDENCE_ROUNDS) {
    const topic = all.find(item => item.slug === round.slug)!;
    assert.equal(String(topic.number), round.number);
    assert.ok(topic.htmlContent.includes(`id="${round.anchor}"`));
    assert.ok(LAB_EVIDENCE_STUDENT_TEXT.includes(round.situation));
    assert.ok(LAB_EVIDENCE_STUDENT_TEXT.includes(round.question));
    assert.ok(!LAB_EVIDENCE_STUDENT_TEXT.includes(round.observation));
    assert.ok(!LAB_EVIDENCE_STUDENT_TEXT.includes(round.limitation));
    assert.ok(!printHtml.includes(round.observation));
    assert.ok(!printHtml.includes(round.limitation));
  }
  assert.ok(!LAB_EVIDENCE_STUDENT_TEXT.includes('## مفتاح المدرب'));
  for (const field of ['المعلومة المحددة من الحالة التي أستند إليها', 'ادّعائي المدعوم', 'الفحص الإضافي المطلوب قبل ادّعاء أقوى']) {
    assert.equal(LAB_EVIDENCE_STUDENT_TEXT.split(field + ': [ ]').length - 1, 3);
  }
  assert.ok(LAB_EVIDENCE_HOST_TEXT.indexOf('## مفتاح المدرب') > LAB_EVIDENCE_HOST_TEXT.indexOf(LAB_EVIDENCE_ROUNDS[2].question));
});

test('the coherent agent task review is packaged only with all three source labs', () => {
  const all = getAllTopics();
  const topics = AGENT_TASK_REVIEW_STEPS.map(step => all.find(item => item.slug === step.slug)!);
  const path = 'resources/local-labs/' + AGENT_TASK_REVIEW_FILENAME;
  const studentPath = 'resources/local-labs/' + AGENT_TASK_STUDENT_FILENAME;
  const printPath = 'resources/local-labs/' + AGENT_TASK_PRINT_FILENAME;
  const projectPath = 'resources/local-labs/' + AGENT_TASK_PROJECT_FILENAME;
  const material = buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', topics, [], [], []);
  const personal = buildLearningExportFiles(snapshot(), topics, [], [], []);
  for (const files of [material, personal]) {
    assert.equal(readTextFile(files, path), AGENT_TASK_REVIEW_TEXT);
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedAgentTaskReview, { filename: AGENT_TASK_REVIEW_FILENAME, path });
    assert.deepEqual(manifest.includedAgentTaskStudentWorksheet, { filename: AGENT_TASK_STUDENT_FILENAME, path: studentPath });
    assert.deepEqual(manifest.includedAgentTaskPrintWorksheet, { filename: AGENT_TASK_PRINT_FILENAME, path: printPath });
    assert.equal(readTextFile(files, printPath), renderAgentTaskPrintSheet());
    assert.deepEqual(manifest.includedAgentTaskProjectWorksheet, { filename: AGENT_TASK_PROJECT_FILENAME, path: projectPath });
    assert.equal(readTextFile(files, studentPath), AGENT_TASK_STUDENT_TEXT);
    assert.equal(readTextFile(files, projectPath), AGENT_TASK_PROJECT_TEXT);
    for (const step of AGENT_TASK_REVIEW_STEPS) {
      const page = readTextFile(files, 'course/topics/' + step.slug + '/lesson.html');
      assert.ok(page.includes(`href="../../../${projectPath}"`));
      assert.equal(page.includes('href="../../../index.html#archive-agent-task-review"'), files === material);
      assert.ok(!page.includes(`href="../../../${studentPath}"`));
    }
    for (const filePath of [path, studentPath, printPath, projectPath]) assert.ok(readTextFile(files, 'README.md').includes(filePath));
  }
  for (const filePath of [path, studentPath, printPath, projectPath]) assert.ok(readTextFile(material, 'index.html').includes(`href="./${filePath}"`));
  const partial = buildCourseMaterialsExportFiles('2026-12-23T00:00:00Z', topics.slice(1), [], [], []);
  const partialPersonal = buildLearningExportFiles(snapshot(), topics.slice(1), [], [], []);
  for (const files of [partial, partialPersonal]) {
    assert.ok(!files.some(file => [path, studentPath, printPath, projectPath].includes(file.path)));
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.equal(manifest.includedAgentTaskReview, null);
    assert.equal(manifest.includedAgentTaskStudentWorksheet, null);
    assert.equal(manifest.includedAgentTaskPrintWorksheet, null);
    assert.equal(manifest.includedAgentTaskProjectWorksheet, null);
    for (const topic of topics.slice(1)) {
      const page = readTextFile(files, 'course/topics/' + topic.slug + '/lesson.html');
      assert.ok(!page.includes(projectPath));
      assert.ok(!page.includes('index.html#archive-agent-task-review'));
    }
  }
  for (const filePath of [path, studentPath, printPath, projectPath]) assert.ok(!readTextFile(partial, 'index.html').includes(filePath));
  assert.ok(AGENT_TASK_REVIEW_TEXT.indexOf('## مفتاح المراجعة') > AGENT_TASK_REVIEW_TEXT.indexOf(AGENT_TASK_REVIEW_STEPS[2].question));
  assert.ok(AGENT_TASK_STUDENT_TEXT.includes(AGENT_TASK_REVIEW_SCENARIO));
  assert.ok(!AGENT_TASK_PROJECT_TEXT.includes(AGENT_TASK_REVIEW_SCENARIO));
  assert.doesNotMatch(AGENT_TASK_PROJECT_TEXT, /BorrowHub|TOKEN_UNDECIDED|notes\.txt|V1|V2/);
  for (const step of AGENT_TASK_REVIEW_STEPS) {
    assert.ok(AGENT_TASK_STUDENT_TEXT.includes(step.observation));
    assert.ok(AGENT_TASK_STUDENT_TEXT.includes(step.question));
    assert.ok(!AGENT_TASK_STUDENT_TEXT.includes(step.answer));
    assert.ok(!AGENT_TASK_PROJECT_TEXT.includes(step.observation));
    assert.ok(!AGENT_TASK_PROJECT_TEXT.includes(step.answer));
  }
  for (const text of [AGENT_TASK_STUDENT_TEXT, AGENT_TASK_PROJECT_TEXT]) {
    assert.ok(!text.includes(AGENT_TASK_REVIEW_DECISION));
    assert.doesNotMatch(text, /^## مفتاح المراجعة/m);
  }
  assert.match(AGENT_TASK_PROJECT_TEXT, /نسخة الفحص والبيئة والمدخلات التدريبية أو المأذونة: \[ \]/);
  assert.match(AGENT_TASK_PROJECT_TEXT, /قراري .* وسببه: \[ \]/);
});

test('extracted example indexes address only authored headings in each shipped file', () => {
  const all = getAllTopics();
  const topics = all.filter(item => ['srs', 'react-components-state', 'postgresql-database-setup'].includes(item.slug));
  const archive = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  for (const topic of topics) {
    const html = readTextFile(archive, `course/topics/${topic.slug}/lesson.html`);
    const expected = authoredHeadingSections(topic.htmlContent).map(([id]) => id);
    const targets = [...html.matchAll(/id="archive-example-link-([a-z0-9_-]+)" href="#([a-z0-9_-]+)"/g)];
    assert.deepEqual(targets.map(match => match[1]), expected);
    assert.deepEqual(targets.map(match => match[2]), expected);
    for (const id of expected) {
      assert.equal([...html.matchAll(new RegExp('id="' + id + '"', 'g'))].length, 1);
      assert.match(html, new RegExp('<h[34][^>]*id="' + id + '"[^>]*tabindex="-1"'));
    }
    if (topic.slug === 'srs') assert.match(html, /href="#archive-example-link-srs-trace-evidence-title">ارجع لنفس المثال/);
    for (const [id] of authoredHeadingSections(topic.htmlContent)) {
      if (!topic.htmlContent.includes('<!-- reader-example-return:' + id + ' -->')) continue;
      assert.match(html, new RegExp('aria-describedby="' + id + '" href="#archive-example-link-' + id + '"'));
    }
    if (topic.slug === 'postgresql-database-setup') assert.match(html, /href="#archive-example-link-migration-unique-local-lab">ارجع لنفس المثال/);
    if (topic.slug === 'react-components-state') assert.doesNotMatch(html, /id="archive-example-link-react-search-practice"/);
  }
  const srs = topics.find(item => item.slug === 'srs')!;
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [{
    ...srs, htmlContent: '<h3 id="dup">one</h3><div id="dup">two</div><h4>No stable ID</h4>',
  }], [], [], []);
  assert.doesNotMatch(readTextFile(partial, 'course/topics/srs/lesson.html'), /id="archive-example-index"/);
});

test('archive number shortcuts jump to real included lesson cards, never guessing duplicate numbers', () => {
  const topics = getAllTopics();
  const files = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  const index = readTextFile(files, 'index.html');
  const shortcuts = (html: string) => [...html.matchAll(/<a href="#archive-lesson-([^"]+)" aria-label="موضوع ([^:]+):/g)]
    .map(match => [match[1], match[2]]);
  assert.deepEqual(shortcuts(index), topics.map(topic => [topic.slug, topic.number]));
  assert.match(index, /بعرف رقم الموضوع \(58\)/);
  for (const [slug] of shortcuts(index)) assert.match(index, new RegExp('id="archive-lesson-' + slug + '"'));
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [topics[39], topics[5]], [], [], []);
  assert.deepEqual(shortcuts(readTextFile(partial, 'index.html')), [[topics[5].slug, topics[5].number], [topics[39].slug, topics[39].number]]);
  const duplicate = { ...topics[0], id: 'duplicate-number', slug: 'duplicate-number', number: '٠١' };
  const collision = buildCourseMaterialsExportFiles(snapshot().generatedAt, [topics[0], duplicate, topics[5]], [], [], []);
  const collisionIndex = readTextFile(collision, 'index.html');
  assert.deepEqual(shortcuts(collisionIndex), [[topics[5].slug, topics[5].number]]);
  // Both ambiguous cards are still readable in their own groups.
  assert.match(collisionIndex, /id="archive-lesson-project-idea-mvp"/);
  assert.match(collisionIndex, /id="archive-lesson-duplicate-number"/);
  const onlyCollision = buildCourseMaterialsExportFiles(snapshot().generatedAt, [topics[0], duplicate], [], [], []);
  assert.doesNotMatch(readTextFile(onlyCollision, 'index.html'), /id="archive-number-index"/);
});

test('diagram source exercise directory only lists included exact lesson anchors, separate from runnable labs', () => {
  const topics = getAllTopics();
  const mermaid = topics.find(item => item.slug === MERMAID_MEANING_TOPIC)!;
  const plantuml = topics.find(item => item.slug === 'plantuml')!;
  const make = (included: typeof topics) => buildCourseMaterialsExportFiles(snapshot().generatedAt, included, [], [], []);
  const both = make([mermaid, plantuml]);
  const index = readTextFile(both, 'index.html');
  assert.match(index, /تمارين مصادر المخططات \(2\)/);
  assert.match(index, /href="\.\/course\/topics\/mermaid-syntax\/lesson\.html#mermaid-meaning-review-example"/);
  assert.match(index, /href="\.\/course\/topics\/plantuml\/lesson\.html#plantuml-role-review-example"/);
  for (const example of MERMAID_MEANING_EXAMPLES) {
    const path = mermaidMeaningArchivePath(example);
    assert.ok(index.includes(`href="./${path}"`));
    assert.equal(readTextFile(both, path), example.source);
  }
  const plantSource = PLANTUML_TRAINING_SOURCES[0];
  const path = plantUmlSourceArchivePath(plantSource);
  assert.ok(index.includes(`href="./${path}"`));
  assert.equal(readTextFile(both, path), plantSource.source);
  assert.doesNotMatch(index, /archive-local-labs|borrowhub-use-case\.puml/);
  const partial = readTextFile(make([mermaid]), 'index.html');
  assert.match(partial, /تمارين مصادر المخططات \(1\)/);
  assert.doesNotMatch(partial, /plantuml-role-review-example|plantuml-intro\.puml/);
  const withoutAnchor = readTextFile(make([{ ...mermaid, htmlContent: mermaid.htmlContent.replace('id="mermaid-meaning-review-example"', 'id="removed-example"') }]), 'index.html');
  assert.doesNotMatch(withoutAnchor, /archive-diagram-sources/);
  const missingMermaidLink = readTextFile(make([{ ...mermaid, htmlContent: mermaid.htmlContent.replace('download="broken.mmd"', 'data-unavailable="broken.mmd"') }]), 'index.html');
  assert.match(missingMermaidLink, /تمارين مصادر المخططات \(1\)/);
  assert.doesNotMatch(missingMermaidLink, /href="\.\/course\/topics\/mermaid-syntax\/examples\/broken\.mmd"/);
  assert.match(missingMermaidLink, /expected-meaning\.mmd/);
});

test('the related Use Case source is discoverable even in a partial materials archive without inflating either exercise count', () => {
  const topics = getAllTopics();
  const useCase = topics.find(topic => topic.slug === 'use-case-diagram')!;
  const source = PLANTUML_TRAINING_SOURCES.find(item => item.topicSlug === useCase.slug)!;
  const path = plantUmlSourceArchivePath(source);
  const make = (included: typeof topics) => buildCourseMaterialsExportFiles(snapshot().generatedAt, included, [], [], []);
  const onlyRelated = make([useCase]);
  const index = readTextFile(onlyRelated, 'index.html');
  assert.match(index, /id="archive-diagram-sources"[^>]*>مصادر مخططات من دروس أخرى/);
  assert.match(index, /مصدر إضافي · ليس تمرينًا مستقلًا جديدًا/);
  assert.match(index, /href="\.\/course\/topics\/use-case-diagram\/lesson\.html#borrowhub-use-case-source"/);
  assert.ok(index.includes(`href="./${path}"`));
  assert.equal(readTextFile(onlyRelated, path), source.source);
  assert.match(index, /مختبرات التشغيل المحلي \(1\)/);
  assert.doesNotMatch(index, /تمارين مصادر المخططات \(/);
  const full = readTextFile(make(topics), 'index.html');
  assert.match(full, /تمارين مصادر المخططات \(2\)/);
  assert.match(full, /مختبرات التشغيل المحلي \(56\)/);
  assert.ok(full.includes(`href="./${path}"`));
  for (const htmlContent of [
    useCase.htmlContent.replace('id="borrowhub-use-case-source"', 'id="removed-example"'),
    useCase.htmlContent.replace('download="borrowhub-use-case.puml"', 'data-unavailable="borrowhub-use-case.puml"'),
  ]) {
    const absentLink = readTextFile(make([{ ...useCase, htmlContent }]), 'index.html');
    assert.doesNotMatch(absentLink, /archive-diagram-sources/);
    assert.doesNotMatch(absentLink, /borrowhub-use-case\.puml/);
    assert.match(absentLink, /مختبرات التشغيل المحلي \(1\)/);
  }
});

test('both archives include only exact validated standalone browser HTML files and matching local links', () => {
  const topics = getAllTopics().filter(topic => STANDALONE_BROWSER_LABS.some(lab => lab.slug === topic.slug));
  const publicFiles = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  const personalFiles = buildLearningExportFiles(snapshot(), topics, [], [], []);
  const entries = topics.map(topic => standaloneBrowserLab(topic.slug, topic.htmlContent)!);
  const expected = entries.map(file => ({
    topicSlug: file.slug, anchor: file.anchor, filename: file.filename,
    path: standaloneBrowserLabArchivePath(file), source: 'exact-authored-lesson-code', runtime: 'browser', execution: 'manual-open',
  }));
  for (const files of [publicFiles, personalFiles]) {
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedStandaloneBrowserLabs, expected);
    assert.equal(manifest.includedLocalLabExamples.length, entries.length);
    for (const file of entries) {
      const path = standaloneBrowserLabArchivePath(file);
      assert.equal(readTextFile(files, path), file.source);
      const reader = readTextFile(files, `course/topics/${file.slug}/lesson.html`);
      assert.ok(reader.includes(`href="./labs/${file.filename}"`));
      assert.match(reader, /فتح الملف يدويًا في المتصفح/);
      assert.doesNotMatch(reader, /<script\b/);
    }
  }
  const index = readTextFile(publicFiles, 'index.html');
  assert.match(index, /يتوفر أيضًا 9 ملف HTML تدريبي مستقل/);
  for (const file of entries) assert.ok(index.includes(`href="./${standaloneBrowserLabArchivePath(file)}"`));
  assert.ok(!personalFiles.some(file => file.path === 'index.html'));
  const one = topics[0];
  const file = entries[0];
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [{ ...one, htmlContent: one.htmlContent.replace(`id="${file.anchor}"`, 'id="missing"') }], [], [], []);
  assert.deepEqual(JSON.parse(readTextFile(partial, 'resources/availability-manifest.json')).includedStandaloneBrowserLabs, []);
  assert.ok(!partial.some(item => item.path === standaloneBrowserLabArchivePath(file)));
  assert.doesNotMatch(readTextFile(partial, 'index.html'), /افتح ملف المختبر المرفق/);
});

test('both archives package reviewed Python files separately from HTML and other copied labs', () => {
  const topics = getAllTopics().filter(topic => STANDALONE_PYTHON_LABS.some(lab => lab.slug === topic.slug));
  const publicFiles = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  const personalFiles = buildLearningExportFiles(snapshot(), topics, [], [], []);
  const entries = topics.map(topic => standalonePythonLab(topic.slug, topic.htmlContent)!);
  const expected = entries.map(file => ({
    topicSlug: file.slug, anchor: file.anchor, filename: file.filename,
    path: standalonePythonLabArchivePath(file), source: 'exact-authored-lesson-code', runtime: 'python', execution: 'manual-terminal',
  }));
  for (const files of [publicFiles, personalFiles]) {
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedStandalonePythonLabs, expected);
    assert.deepEqual(manifest.includedStandaloneBrowserLabs, []);
    assert.equal(manifest.includedLocalLabExamples.length, entries.length);
    for (const file of entries) {
      assert.equal(readTextFile(files, standalonePythonLabArchivePath(file)), file.source);
      const reader = readTextFile(files, `course/topics/${file.slug}/lesson.html`);
      assert.ok(reader.includes(`href="./labs/${file.filename}"`));
      assert.match(reader, /فتح المصدر لا ينفّذه/);
      assert.doesNotMatch(reader, /<script\b/);
    }
  }
  const index = readTextFile(publicFiles, 'index.html');
  assert.match(index, /يتوفر أيضًا 30 ملف Python تدريبي مستقل/);
  for (const file of entries) assert.ok(index.includes(`href="./${standalonePythonLabArchivePath(file)}"`));
  const one = topics[0];
  const file = entries[0];
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [
    { ...one, htmlContent: one.htmlContent.replace(`id="${file.anchor}"`, 'id="missing"') },
  ], [], [], []);
  assert.deepEqual(JSON.parse(readTextFile(partial, 'resources/availability-manifest.json')).includedStandalonePythonLabs, []);
  assert.ok(!partial.some(item => item.path === standalonePythonLabArchivePath(file)));
  assert.doesNotMatch(readTextFile(partial, 'index.html'), /افتح مصدر Python المرفق/);
});

test('both archives package reviewed Node files separately from HTML and other copied labs', () => {
  const topics = getAllTopics().filter(topic => STANDALONE_NODE_LABS.some(lab => lab.slug === topic.slug));
  const publicFiles = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  const personalFiles = buildLearningExportFiles(snapshot(), topics, [], [], []);
  const entries = topics.map(topic => standaloneNodeLab(topic.slug, topic.htmlContent)!);
  const expected = entries.map(file => ({
    topicSlug: file.slug, anchor: file.anchor, filename: file.filename,
    path: standaloneNodeLabArchivePath(file), source: 'exact-authored-lesson-code', runtime: 'node', setup: file.setup, execution: 'manual-terminal',
  }));
  for (const files of [publicFiles, personalFiles]) {
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedStandaloneNodeLabs, expected);
    assert.deepEqual(manifest.includedStandaloneBrowserLabs, []);
    assert.deepEqual(manifest.includedStandalonePythonLabs, []);
    assert.equal(manifest.includedLocalLabExamples.length, entries.length);
    for (const file of entries) {
      assert.equal(readTextFile(files, standaloneNodeLabArchivePath(file)), file.source);
      const reader = readTextFile(files, `course/topics/${file.slug}/lesson.html`);
      assert.ok(reader.includes(`href="./labs/${file.filename}"`));
      assert.match(reader, /فتح المصدر لا ينفّذه/);
      assert.doesNotMatch(reader, /<script\b/);
    }
  }
  const index = readTextFile(publicFiles, 'index.html');
  assert.match(index, /يتوفر أيضًا 6 ملف Node.js تدريبي مستقل/);
  for (const file of entries) assert.ok(index.includes(`href="./${standaloneNodeLabArchivePath(file)}"`));
  const one = topics[0];
  const file = entries[0];
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [
    { ...one, htmlContent: one.htmlContent.replace(`id="${file.anchor}"`, 'id="missing"') },
  ], [], [], []);
  assert.deepEqual(JSON.parse(readTextFile(partial, 'resources/availability-manifest.json')).includedStandaloneNodeLabs, []);
  assert.ok(!partial.some(item => item.path === standaloneNodeLabArchivePath(file)));
  assert.doesNotMatch(readTextFile(partial, 'index.html'), /افتح مصدر Node.js المرفق/);
});

test('both archives package reviewed Bash files separately from HTML and other copied labs', () => {
  const topics = getAllTopics().filter(topic => STANDALONE_BASH_LABS.some(lab => lab.slug === topic.slug));
  const publicFiles = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  const personalFiles = buildLearningExportFiles(snapshot(), topics, [], [], []);
  const entries = topics.map(topic => standaloneBashLab(topic.slug, topic.htmlContent)!);
  const expected = entries.map(file => ({
    topicSlug: file.slug, anchor: file.anchor, filename: file.filename,
    path: standaloneBashLabArchivePath(file), source: 'exact-authored-lesson-code', runtime: 'bash', setup: file.setup, execution: 'manual-terminal',
  }));
  for (const files of [publicFiles, personalFiles]) {
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedStandaloneBashLabs, expected);
    assert.deepEqual(manifest.includedStandaloneBrowserLabs, []);
    assert.deepEqual(manifest.includedStandalonePythonLabs, []);
    assert.deepEqual(manifest.includedStandaloneNodeLabs, []);
    assert.equal(manifest.includedLocalLabExamples.length, entries.length);
    for (const file of entries) {
      assert.equal(readTextFile(files, standaloneBashLabArchivePath(file)), file.source);
      const reader = readTextFile(files, `course/topics/${file.slug}/lesson.html`);
      assert.ok(reader.includes(`href="./labs/${file.filename}"`));
      assert.match(reader, /فتح المصدر لا ينفّذه/);
      assert.doesNotMatch(reader, /<script\b/);
    }
  }
  const index = readTextFile(publicFiles, 'index.html');
  assert.match(index, /يتوفر أيضًا 4 ملف Bash تدريبي مستقل/);
  for (const file of entries) assert.ok(index.includes(`href="./${standaloneBashLabArchivePath(file)}"`));
  const one = topics[0];
  const file = entries[0];
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [
    { ...one, htmlContent: one.htmlContent.replace(`id="${file.anchor}"`, 'id="missing"') },
  ], [], [], []);
  assert.deepEqual(JSON.parse(readTextFile(partial, 'resources/availability-manifest.json')).includedStandaloneBashLabs, []);
  assert.ok(!partial.some(item => item.path === standaloneBashLabArchivePath(file)));
  assert.doesNotMatch(readTextFile(partial, 'index.html'), /افتح مصدر Bash المرفق/);
});

test('both archives package reviewed Framework files separately from HTML and other copied labs', () => {
  const topics = getAllTopics().filter(topic => STANDALONE_FRAMEWORK_LABS.some(lab => lab.slug === topic.slug));
  const publicFiles = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []);
  const personalFiles = buildLearningExportFiles(snapshot(), topics, [], [], []);
  const entries = topics.map(topic => standaloneFrameworkLab(topic.slug, topic.htmlContent)!);
  const expected = entries.map(file => ({
    topicSlug: file.slug, anchor: file.anchor, filename: file.filename,
    path: standaloneFrameworkLabArchivePath(file), source: 'exact-authored-lesson-code', runtime: 'python-framework', setup: file.setup, execution: 'manual-terminal',
  }));
  for (const files of [publicFiles, personalFiles]) {
    const manifest = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedStandaloneFrameworkLabs, expected);
    assert.deepEqual(manifest.includedStandaloneBrowserLabs, []);
    assert.deepEqual(manifest.includedStandalonePythonLabs, []);
    assert.deepEqual(manifest.includedStandaloneNodeLabs, []);
    assert.deepEqual(manifest.includedStandaloneBashLabs, []);
    assert.equal(manifest.includedLocalLabExamples.length, entries.length);
    for (const file of entries) {
      assert.equal(readTextFile(files, standaloneFrameworkLabArchivePath(file)), file.source);
      const reader = readTextFile(files, `course/topics/${file.slug}/lesson.html`);
      assert.ok(reader.includes(`href="./labs/${file.filename}"`));
      assert.match(reader, /فتح المصدر لا ينفّذه/);
      assert.doesNotMatch(reader, /<script\b/);
    }
  }
  const index = readTextFile(publicFiles, 'index.html');
  assert.match(index, /يتوفر أيضًا 3 ملف Python لإطار عمل تدريبي/);
  for (const file of entries) assert.ok(index.includes(`href="./${standaloneFrameworkLabArchivePath(file)}"`));
  const one = topics[0];
  const file = entries[0];
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [
    { ...one, htmlContent: one.htmlContent.replace(`id="${file.anchor}"`, 'id="missing"') },
  ], [], [], []);
  assert.deepEqual(JSON.parse(readTextFile(partial, 'resources/availability-manifest.json')).includedStandaloneFrameworkLabs, []);
  assert.ok(!partial.some(item => item.path === standaloneFrameworkLabArchivePath(file)));
  assert.doesNotMatch(readTextFile(partial, 'index.html'), /افتح مصدر Python للإطار المرفق/);
});

test('archive prerequisite references respect the authored alternatives and only link included lessons', () => {
  const all = getAllTopics();
  const auth = all.find(t => t.slug === 'auth-permissions')!;
  const django = all.find(t => t.slug === 'django-backend')!;
  const fastapi = all.find(t => t.slug === 'fastapi-backend')!;
  const file = 'course/topics/auth-permissions/lesson.html';
  for (const build of [
    (topics: typeof all) => buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []),
    (topics: typeof all) => buildLearningExportFiles(snapshot(), topics, [], [], []),
  ]) {
    const both = readTextFile(build([auth, django, fastapi]), file);
    const section = both.match(/<aside aria-labelledby="archive-prerequisites-title">([\s\S]*?)<\/aside>/)?.[1];
    assert.ok(section);
    assert.ok(section.includes(auth.prerequisites[0]));
    assert.match(section, /href="..\/django-backend\/lesson.html"/);
    assert.match(section, /href="..\/fastapi-backend\/lesson.html"/);
    assert.match(section, /الموضوع <bdi dir="ltr">40<\/bdi> · غير مرفق/);
    const partial = readTextFile(build([auth, fastapi]), file);
    const partialSection = partial.match(/<aside aria-labelledby="archive-prerequisites-title">([\s\S]*?)<\/aside>/)?.[1];
    assert.ok(partialSection);
    assert.match(partialSection, /الموضوع <bdi dir="ltr">41<\/bdi> · غير مرفق/);
    assert.doesNotMatch(partialSection, /href="[^"]*django-backend/);
    assert.match(partialSection, /href="..\/fastapi-backend\/lesson.html"/);
    assert.doesNotMatch(partialSection, /https?:|href="\/learn\//);
  }
});

test('unnumbered prerequisite documents link to included source summaries, not invented project files', () => {
  const all = getAllTopics();
  const source = all.find(t => t.slug === 'prd-specification')!;
  const flow = all.find(t => t.slug === 'user-flow-modeling')!;
  const domain = all.find(t => t.slug === 'conceptual-domain-model')!;
  for (const build of [
    (topics: typeof all) => buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []),
    (topics: typeof all) => buildLearningExportFiles(snapshot(), topics, [], [], []),
  ]) {
    const full = build([domain, source, flow]);
    const path = 'course/topics/conceptual-domain-model/lesson.html';
    const section = readTextFile(full, path).match(/<aside aria-labelledby="archive-prerequisites-title">([\s\S]*?)<\/aside>/)?.[1];
    assert.ok(section);
    assert.match(section, /ليست ملفات مشروع مرفقة/);
    assert.match(section, /href="..\/prd-specification\/learning-summary.md"/);
    assert.match(section, /href="..\/user-flow-modeling\/learning-summary.md"/);
    assert.ok(readTextFile(full, 'course/topics/prd-specification/learning-summary.md').includes('docs/PRD.md'));
    assert.ok(readTextFile(full, 'course/topics/user-flow-modeling/learning-summary.md').includes('docs/user-flow.md'));
    assert.doesNotMatch(section, /href="[^"]*docs\/(PRD|user-flow).md"|download=/);
    const partial = build([domain, flow]);
    const partialSection = readTextFile(partial, path).match(/<aside aria-labelledby="archive-prerequisites-title">([\s\S]*?)<\/aside>/)?.[1];
    assert.ok(partialSection);
    assert.match(partialSection, /docs\/PRD.md<\/bdi> · شرح مخرج الموضوع <bdi dir="ltr">03<\/bdi> غير مرفق/);
    assert.doesNotMatch(partialSection, /href="[^"]*prd-specification/);
    assert.match(partialSection, /href="..\/user-flow-modeling\/learning-summary.md"/);
  }
});

test('reverse output references show only actual later lessons and direct their native prerequisite summaries', () => {
  const all = getAllTopics();
  const prd = all.find(t => t.slug === 'prd-specification')!;
  const srs = all.find(t => t.slug === 'srs')!;
  const domain = all.find(t => t.slug === 'conceptual-domain-model')!;
  const path = 'course/topics/prd-specification/lesson.html';
  for (const build of [
    (topics: typeof all) => buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []),
    (topics: typeof all) => buildLearningExportFiles(snapshot(), topics, [], [], []),
  ]) {
    const partial = build([domain, prd, srs]);
    const section = readTextFile(partial, path).match(/<aside aria-labelledby="archive-output-uses-title">([\s\S]*?)<\/aside>/)?.[1];
    assert.ok(section);
    assert.match(section, /مراجع <bdi dir="ltr">docs\/PRD.md<\/bdi> \(2\)/);
    assert.match(section, /m?href="..\/srs\/lesson.html#archive-prerequisites"/);
    assert.match(section, /href="..\/conceptual-domain-model\/lesson.html#archive-prerequisites"/);
    assert.match(section, /مراجع <bdi dir="ltr">docs\/PRD_REVIEW.md<\/bdi> \(1\)/);
    assert.doesNotMatch(section, /href="[^"]*user-flow-modeling|https?:|href="\/learn/);
    assert.ok(readTextFile(partial, 'course/topics/srs/lesson.html').includes('<summary id="archive-prerequisites">'));
    assert.ok(readTextFile(partial, 'course/topics/conceptual-domain-model/lesson.html').includes('<summary id="archive-prerequisites">'));
    assert.doesNotMatch(readTextFile(build([prd]), path), /aria-labelledby="archive-output-uses-title"/);
  }
});

test('both archive variants keep the same authored blank next-action card, separate from project drafts and learner records', () => {
  const material = buildCourseMaterialsExportFiles(snapshot().generatedAt, [], [], [], []);
  const personal = buildLearningExportFiles(snapshot(), [], [], [], []);
  for (const files of [material, personal]) {
    assert.equal(files.filter(f => f.path === COURSE_NEXT_ACTION_RESOURCE.path).length, 1);
    assert.equal(readTextFile(files, COURSE_NEXT_ACTION_RESOURCE.path), COURSE_NEXT_ACTION_TEXT);
    assert.match(COURSE_NEXT_ACTION_TEXT, /ما شاهدته فعلًا: لم تُنفّذ الخطوة بعد/);
    assert.match(COURSE_NEXT_ACTION_TEXT, /آخر نتيجة تأكّدت منها ونسختها ومرجع دليلها: ____________________/);
    const availability = JSON.parse(readTextFile(files, 'resources/availability-manifest.json'));
    assert.deepEqual(availability.includedCourseNextActionCard, { ...COURSE_NEXT_ACTION_RESOURCE, scope: 'blank-authored-resume-plan' });
    assert.equal(availability.includedProjectDrafts.length, AUTHORED_PROJECT_DRAFTS.length);
    const reader = readTextFile(files, 'resources/project-drafts/read.html');
    assert.match(reader, /href="\.\/course-next-action.txt"/);
    assert.match(reader, /ما بترجع سجلات المتصفح/);
    assert.ok(reader.includes('href="../training-files.html#' + trainingFileEntryId(COURSE_NEXT_ACTION_RESOURCE.path) + '"'));
    const manifest = JSON.parse(readTextFile(files, 'manifest.json'));
    assert.equal(manifest.files.filter((path: string) => path === COURSE_NEXT_ACTION_RESOURCE.path).length, 1);
    assert.ok(readTextFile(files, 'README.md').includes(COURSE_NEXT_ACTION_RESOURCE.path));
  }
  assert.ok(readTextFile(material, 'index.html').includes('resources/project-drafts/read.html#' + COURSE_NEXT_ACTION_READER_ID));
  assert.ok(!material.some(file => file.path.startsWith('learner-data/') || file.path.startsWith('prompts/customized/')));
  assert.doesNotMatch(readTextFile(personal, 'resources/project-drafts/read.html'), /href="[^"]*index\.html#drafts"/);
});

test('each included reader can open the single blank next-action card without needing the course root index', () => {
  const topics = getAllTopics().filter(item => ['srs','project-portfolio-entry'].includes(item.slug));
  for (const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []),
    buildLearningExportFiles(snapshot(), topics, [], [], []),
  ]) {
    assert.equal(files.filter(file => file.path === COURSE_NEXT_ACTION_RESOURCE.path).length, 1);
    for (const item of topics) {
      const html = readTextFile(files, 'course/topics/' + item.slug + '/lesson.html');
      const card = html.match(/<aside class="archive-project-next-card"[^>]*>[\s\S]*?<\/aside>/)?.[0];
      assert.ok(card, item.slug);
      assert.match(card, /href="..\/..\/..\/resources\/project-drafts\/course-next-action\.txt"/);
      assert.match(card, /href="..\/..\/..\/resources\/project-drafts\/read\.html#course-next-action-card"/);
      assert.match(card, /ليست سجلاً محفوظًا/);
      assert.doesNotMatch(card, /href="(?:https?:|\/|[^"]*index\.html)/);
    }
  }
});

test('recorded quantity lab example pins the exact authored source and observed output without populating the blank log', () => {
  const evidence = QUANTITY_LAB_EVIDENCE;
  const quantity = getAllTopics().find(item => item.slug === evidence.slug)!;
  const file = standalonePythonLab(quantity.slug, quantity.htmlContent)!;
  assert.equal(file.filename, evidence.filename);
  assert.equal(createHash('sha256').update(file.source).digest('hex'), evidence.sourceSha256);
  assert.equal(createHash('sha256').update(evidence.observed).digest('hex'), evidence.outputSha256);
  assert.notEqual(evidence.sourceSha256,QUANTITY_LAB_PREVIOUS_REFERENCE.sourceSha256);
  assert.equal(evidence.outputSha256,QUANTITY_LAB_PREVIOUS_REFERENCE.outputSha256);
  assert.equal(QUANTITY_LAB_PREVIOUS_REFERENCE.sourceSha256,'a981ff00f152c56b4e2a4e25d5aa18afdd1cf22e4e12da944f8b81b579099bc6');
  assert.equal(QUANTITY_LAB_PREVIOUS_REFERENCE.time,'2026-12-25 06:41:20 UTC');
  assert.equal(evidence.observed.trimEnd().split('\n').length, 8);
  assert.equal(evidence.time, '2026-12-28 12:40:05 UTC');
  const modes = QUANTITY_LAB_MODE_REFERENCE;
  assert.equal(modes.sourceSha256, evidence.sourceSha256);
  assert.equal(modes.normalOutputSha256, evidence.outputSha256);
  assert.deepEqual(modes.rows.map(row => [row.preflight,row.exitCode,row.stdoutBytes,row.stderrBytes]), [
    ['0 True',0,106,0], ['1 False',1,0,65], ['1 False',1,0,65], ['2 False',1,0,65],
  ]);
  assert.equal(Buffer.byteLength(evidence.observed), modes.rows[0].stdoutBytes);
  assert.equal(Buffer.byteLength(modes.guardMessage+'\n'), modes.rows[1].stderrBytes);
  assert.ok(!LOCAL_LAB_LOG.includes(modes.guardMessage));
  assert.ok(modes.rows.every(row => !LOCAL_LAB_LOG.includes(row.preflight)));

  const build = (topics: typeof quantity[]) => [
    buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []),
    buildLearningExportFiles(snapshot(), topics, [], [], []),
  ];
  const lessonPath = 'course/topics/' + evidence.slug + '/lesson.html';
  for (const files of build([quantity])) {
    const html = readTextFile(files, lessonPath);
    assert.match(html, /id="archive-quantity-evidence"/);
    assert.ok(html.includes(evidence.sourceSha256));
    assert.ok(html.includes(evidence.outputSha256));
    assert.ok(html.includes(QUANTITY_LAB_PREVIOUS_REFERENCE.sourceSha256));
    assert.ok(html.includes(QUANTITY_LAB_PREVIOUS_REFERENCE.note));
    assert.ok(html.includes(evidence.scope));
    assert.ok(html.includes(evidence.next));
    assert.ok(html.includes(modes.time));
    assert.ok(html.includes(modes.decision));
    assert.equal((html.match(/data-quantity-mode-observation=/g)||[]).length,4);
    for (const paragraph of QUANTITY_RUBRIC_BRIDGE.paragraphs) assert.ok(html.replace(/<bdi[^>]*>|<\/bdi>/g, '').includes(paragraph));
    assert.doesNotMatch(html,/href="#archive-rubric-worksheet"/);
    assert.equal(readTextFile(files, 'resources/local-labs/' + LOCAL_LAB_LOG_FILENAME), LOCAL_LAB_LOG);
    assert.ok(!LOCAL_LAB_LOG.includes(evidence.sourceSha256));
    assert.ok(!LOCAL_LAB_LOG.includes(evidence.observed));
    assert.equal(readTextFile(files, standalonePythonLabArchivePath(file)), file.source);
    if (files.some(item => item.path === 'index.html')) assert.ok(readTextFile(files, 'index.html').includes(lessonPath + '#archive-quantity-evidence'));
  }
  for (const files of build([topic])) {
    assert.ok(!files.some(item => item.path === lessonPath));
    if (files.some(item => item.path === 'index.html')) assert.doesNotMatch(readTextFile(files, 'index.html'), /archive-quantity-evidence/);
  }
});


test('archive runtime readiness examples are limited to actually included families and preserve blank student records', () => {
  const topics = getAllTopics();
  const all = readTextFile(buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], [], []), 'index.html');
  for (const group of LAB_RUNTIME_GROUPS) {
    assert.ok(all.includes('data-runtime-readiness-example="' + group.id + '"'));
    assert.ok(all.includes(group.readiness.observation));
    assert.ok(all.includes(group.readiness.decision));
  }
  assert.ok(all.includes(LAB_RUNTIME_READINESS_HELP));
  assert.equal((all.match(/data-python-assert-mode-help/g) || []).length, 3);
  assert.ok(all.includes(PYTHON_ASSERT_MODE_HELP));

  const quantity = topics.find(item => item.slug === 'python-backend-foundation')!;
  const files = buildCourseMaterialsExportFiles(snapshot().generatedAt, [quantity], [], [], []);
  const partial = readTextFile(files, 'index.html');
  for (const group of LAB_RUNTIME_GROUPS) assert.equal(partial.includes('data-runtime-readiness-example="' + group.id + '"'), group.id === 'python');
  assert.equal((partial.match(/data-python-assert-mode-help/g) || []).length, 1);
  const browserOnly = readTextFile(buildCourseMaterialsExportFiles(snapshot().generatedAt, topics.filter(item => item.slug === 'tailwind-css-responsive'), [], [], []), 'index.html');
  assert.doesNotMatch(browserOnly, /data-python-assert-mode-help/);

  assert.equal(readTextFile(files, 'resources/local-labs/' + LOCAL_LAB_LOG_FILENAME), LOCAL_LAB_LOG);
});

test('archive reference outlines identify only included exact original prompts, with reciprocal metadata and no invented full templates', () => {
  const templates = REFERENCE_TEMPLATES;
  const prompts = PROMPT_LIBRARY;
  const material = buildCourseMaterialsExportFiles(snapshot().generatedAt, [], [], prompts, templates);
  const personal = buildLearningExportFiles(snapshot(), [], [], prompts, templates);
  for (const files of [material, personal]) {
    for (const template of templates) {
      const route = referencePromptRoute(template.id)!;
      const path = 'resources/reference-guides/' + template.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '.md';
      const outline = readTextFile(files, path);
      assert.ok(outline.includes('القالب الكامل غير متاح للتنزيل'));
      assert.ok(outline.includes('../../prompts/original/' + route.promptSlug + '.txt'));
      assert.ok(outline.includes(route.guidance));
      const promptMeta = JSON.parse(readTextFile(files, 'prompts/original/' + route.promptSlug + '.json'));
      assert.ok(promptMeta.relatedReferenceOutlines.some((entry: {path: string; scope: string}) => entry.path === path && entry.scope === 'reference-outline-only'));
      assert.equal(readTextFile(files, 'prompts/original/' + route.promptSlug + '.txt'), prompts.find(item => item.slug === route.promptSlug)!.body);
    }
  }
  const template = templates.find(item => item.id === 'prd')!;
  const templateOnly = buildCourseMaterialsExportFiles(snapshot().generatedAt, [], [], [], [template]);
  const path = 'resources/reference-guides/prd-template-27-sections.md';
  assert.doesNotMatch(readTextFile(templateOnly, path), /prompts\/original\//);
  const prompt = prompts.find(item => item.slug === 'prompt-02-generate-prd-after-grill-me')!;
  const promptOnly = buildCourseMaterialsExportFiles(snapshot().generatedAt, [], [], [prompt], []);
  assert.equal(JSON.parse(readTextFile(promptOnly, 'prompts/original/' + prompt.slug + '.json')).relatedReferenceOutlines, undefined);
});

test('prompt output paths refer only to included canonical lesson summaries, never a project document', () => {
  const topics = getAllTopics();
  const material = buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], PROMPT_LIBRARY, []);
  const personal = buildLearningExportFiles(snapshot(), topics, [], PROMPT_LIBRARY, []);
  for (const files of [material, personal]) {
    let count = 0;
    for (const prompt of PROMPT_LIBRARY) {
      const metadata = JSON.parse(readTextFile(files, 'prompts/original/' + prompt.slug + '.json'));
      for (const ref of metadata.outputLessonReferences ?? []) {
        count++;
        assert.ok(prompt.outputFiles.includes(ref.path));
        assert.equal(ref.scope, 'authored-output-guidance-only');
        assert.ok(ref.lessonSummaryPath.endsWith('/learning-summary.md'));
        assert.ok(readTextFile(files, ref.lessonSummaryPath).includes(ref.path));
      }
    }
    assert.equal(count, 31);
  }
  const prompt = PROMPT_LIBRARY.find(item => item.slug === 'prompt-12-erd-dbml-mermaid')!;
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [topics.find(item => item.slug === 'relational-erd-design')!], [], [prompt], []);
  const metadata = JSON.parse(readTextFile(partial, 'prompts/original/' + prompt.slug + '.json'));
  assert.deepEqual(metadata.outputLessonReferences.map((item: {path: string}) => item.path), ['docs/ERD.md', 'docs/database-review.md']);
  const none = buildCourseMaterialsExportFiles(snapshot().generatedAt, [], [], [prompt], []);
  assert.equal(JSON.parse(readTextFile(none, 'prompts/original/' + prompt.slug + '.json')).outputLessonReferences, undefined);
});

test('prompt input lesson guidance preserves original label and qualifier only for included summaries', () => {
  const topics = getAllTopics();
  const all = [
    buildCourseMaterialsExportFiles(snapshot().generatedAt, topics, [], PROMPT_LIBRARY, []),
    buildLearningExportFiles(snapshot(), topics, [], PROMPT_LIBRARY, []),
  ];
  for (const files of all) {
    let count = 0;
    for (const prompt of PROMPT_LIBRARY) {
      const metadata = JSON.parse(readTextFile(files, 'prompts/original/' + prompt.slug + '.json'));
      assert.deepEqual(metadata.inputFiles, prompt.inputFiles);
      assert.deepEqual(metadata.outputFiles, prompt.outputFiles);
      for (const ref of metadata.inputLessonReferences ?? []) {
        count++;
        assert.ok(prompt.inputFiles.includes(ref.input));
        assert.equal(ref.scope, 'authored-input-guidance-only');
        assert.ok(readTextFile(files, ref.lessonSummaryPath).includes(ref.guidancePath));
      }
    }
    assert.equal(count, 55);
  }
  const optional = PROMPT_LIBRARY.find(prompt => prompt.slug === 'prompt-06-conceptual-domain-model-not-uml')!;
  const partial = buildCourseMaterialsExportFiles(snapshot().generatedAt, [topics.find(item => item.slug === 'user-flow-modeling')!], [], [optional], []);
  const metadata = JSON.parse(readTextFile(partial, 'prompts/original/' + optional.slug + '.json'));
  assert.deepEqual(metadata.inputLessonReferences, [{ input: 'docs/user-flow.md عند توفره', match: 'optional-path', guidancePath: 'docs/user-flow.md', topicSlug: 'user-flow-modeling', topicNumber: '08', lessonSummaryPath: 'course/topics/user-flow-modeling/learning-summary.md', scope: 'authored-input-guidance-only' }]);
});

test('extracted lesson reverse prompt references are scoped to the included original prompt texts', () => {
  const all = getAllTopics();
  const flow = all.find(item => item.slug === 'user-flow-modeling')!;
  const optional = PROMPT_LIBRARY.find(item => item.slug === 'prompt-06-conceptual-domain-model-not-uml')!;
  const builds = (prompts: typeof PROMPT_LIBRARY) => [
    buildCourseMaterialsExportFiles(snapshot().generatedAt, [flow], [], prompts, []),
    buildLearningExportFiles(snapshot(), [flow], [], prompts, []),
  ];
  const path = 'course/topics/user-flow-modeling/lesson.html';
  for (const files of builds([optional])) {
    const html = readTextFile(files, path);
    assert.match(html, /id="archive-prompt-file-relations"/);
    assert.match(html, /data-prompt-file-relations="docs\/user-flow.md"/);
    assert.match(html, /data-prompt-relation-role="input"/);
    assert.doesNotMatch(html, /data-prompt-relation-role="output"/);
    assert.ok(html.includes('../../../prompts/original/' + optional.slug + '.txt'));
    assert.ok(html.includes('docs/user-flow.md عند توفره'));
    assert.ok(html.includes('عند توفره فقط'));
    assert.equal(readTextFile(files, 'prompts/original/' + optional.slug + '.txt'), optional.body);
  }
  for (const files of builds([])) assert.doesNotMatch(readTextFile(files,path), /archive-prompt-file-relations/);
});

test('both archives contain the same authored prompt-document index and no private customization data',()=>{
  const topics=getAllTopics();
  const prompts=PROMPT_LIBRARY;
  const marker='private-example-not-in-document-index-ZXY';
  const custom:LearningExportSnapshot={...snapshot(),promptCustomizations:{[prompts[0].slug]:{promptSlug:prompts[0].slug,text:marker,sourceRevision:'historical',updatedAt:'2026-12-25T00:00:00Z'}}};
  const archives=[
    buildCourseMaterialsExportFiles(snapshot().generatedAt,topics,[],prompts,[]),
    buildLearningExportFiles(custom,topics,[],prompts,[]),
  ];
  const index=buildPromptFileIndex(prompts);
  for(const files of archives){
    const html=readTextFile(files,PROMPT_DOCUMENT_INDEX_PATH);
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.deepEqual(manifest.promptDocumentIndex,{path:PROMPT_DOCUMENT_INDEX_PATH,documents:31,inputReferences:56,outputReferences:35,scope:'included-original-prompt-metadata-only'});
    assert.doesNotMatch(html,/<script\b|<form\b|href="https?:|learner-data\/|prompts\/customized\//);
    assert.ok(!html.includes(marker));
    assert.equal((html.match(/data-prompt-document=/g)||[]).length,31);
    assert.equal(html.includes('../index.html'),files.some(file=>file.path==='index.html'));
    for(const entry of index.values()){
      assert.ok(html.includes('id="'+promptDocumentGroupId(entry.path)+'"'));
      assert.ok(html.includes('data-prompt-document="'+entry.path+'"'));
    }
    for(const [,path] of html.matchAll(/href="\.\.\/([^"#]+)(?:#[^"]+)?"?/g)) assert.ok(files.some(file=>file.path===path),path);
    assert.ok(readTextFile(files,'README.md').includes(PROMPT_DOCUMENT_INDEX_PATH));
    assert.ok(readTextFile(files,TRAINING_FILE_INDEX_PATH).includes('./prompt-documents.html'));
    const prd=readTextFile(files,'course/topics/prd-specification/lesson.html');
    assert.ok(prd.includes('../../../'+PROMPT_DOCUMENT_INDEX_PATH+'#'+promptDocumentGroupId('docs/PRD.md')));
  }
  const one=prompts.find(prompt=>prompt.slug==='prompt-02-generate-prd-after-grill-me')!;
  const partial=buildCourseMaterialsExportFiles(snapshot().generatedAt,[],[],[one],[]);
  const partialHtml=readTextFile(partial,PROMPT_DOCUMENT_INDEX_PATH);
  assert.match(partialHtml,/مرجع شرح الملف غير مرفق في هذه الحزمة/);
  assert.doesNotMatch(partialHtml,/href="\.\.\/course\//);
  assert.equal((partialHtml.match(/data-prompt-document=/g)||[]).length,1);
  const empty=buildCourseMaterialsExportFiles(snapshot().generatedAt,[],[],[],[]);
  const emptyHtml=readTextFile(empty,PROMPT_DOCUMENT_INDEX_PATH);
  assert.match(emptyHtml,/لا أسماء وثائق مطابقة/);
  assert.doesNotMatch(emptyHtml,/data-prompt-document=|href="\.\.\/prompts\/original\//);
});

test('archives include only matching lesson rubric-evidence worksheets and the same blank authored bytes',()=>{
  const topics=getAllTopics();
  const contents=topics.map(topic=>getTopicLearningContent(topic.slug)!);
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,topics,contents,[],[]),
    buildLearningExportFiles(snapshot(),topics,contents,[],[]),
  ]){
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.equal(manifest.includedRubricEvidenceWorksheets.length,58);
    assert.equal(manifest.includedRubricEvidenceWorksheets.reduce((sum:number,row:{criteria:number})=>sum+row.criteria,0),116);
    for(const [index,topic] of topics.entries()){
      const worksheet=rubricEvidenceWorksheet(topic,contents[index])!;
      const {text,...metadata}=worksheet;
      assert.deepEqual(manifest.includedRubricEvidenceWorksheets[index],metadata);
      assert.equal(readTextFile(files,worksheet.path),text);
      assert.ok(readTextFile(files,'course/topics/'+topic.slug+'/lesson.html').includes('./'+worksheet.filename));
      assert.ok(readTextFile(files,'course/topics/'+topic.slug+'/learning-summary.md').includes('./'+worksheet.filename));
    }
    assert.match(readTextFile(files,'README.md'),/أوراق دليل تقييم ذاتي فارغة \(58\)/);
  }
  const one=topics[0];
  const absent=buildCourseMaterialsExportFiles(snapshot().generatedAt,[one],[],[],[]);
  assert.deepEqual(JSON.parse(readTextFile(absent,'resources/availability-manifest.json')).includedRubricEvidenceWorksheets,[]);
  assert.doesNotMatch(readTextFile(absent,'course/topics/'+one.slug+'/lesson.html'),/rubric-evidence-/);
});

test('rubric directory lists only actually packaged blank sheets and returns to the exact local lesson',()=>{
  const topics=getAllTopics();
  const selected=[topics[0],topics[57]];
  const contents=[getTopicLearningContent(selected[1].slug)!];
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,selected,contents,[],[]),
    buildLearningExportFiles(snapshot(),selected,contents,[],[]),
  ]){
    const index=readTextFile(files,'resources/rubric-worksheets.html');
    const sheet=rubricEvidenceWorksheet(selected[1],contents[0])!;
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.deepEqual(manifest.rubricWorksheetIndex,{path:'resources/rubric-worksheets.html',entries:1,scope:'blank-authored-rubric-evidence'});
    assert.equal((index.match(/data-rubric-topic=/g)||[]).length,1);
    assert.ok(index.includes('href="../'+sheet.path+'"'));
    assert.ok(index.includes('href="../course/topics/'+selected[1].slug+'/lesson.html#archive-rubric-worksheet"'));
    assert.ok(!index.includes(selected[0].slug));
    assert.ok(!index.includes('learner-data/'));
    assert.ok(readTextFile(files,'course/topics/'+selected[1].slug+'/lesson.html').includes('../../../resources/rubric-worksheets.html#rubric-worksheet-'+selected[1].slug));
    assert.ok(readTextFile(files,'resources/training-files.html').includes('href="./rubric-worksheets.html"'));
    assert.ok(readTextFile(files,'README.md').includes('resources/rubric-worksheets.html'));
  }
  const absent=buildCourseMaterialsExportFiles(snapshot().generatedAt,selected,[],[],[]);
  const empty=readTextFile(absent,'resources/rubric-worksheets.html');
  assert.match(empty,/لا توجد أوراق دليل تقييم مرفقة/);
  assert.doesNotMatch(empty,/data-rubric-topic=|href="\.\.\/course\/topics\//);
});

test('topic 38 historical run is a limited rubric teaching example rather than a filled learner worksheet',()=>{
  const topic=getAllTopics().find(item=>item.slug===QUANTITY_LAB_EVIDENCE.slug)!;
  const content=getTopicLearningContent(topic.slug)!;
  // The bridge was introduced in v7; independent later lesson edits need
  // not alter the historical source/observed bytes or freeze the lesson.
  assert.ok(content.contentVersion >= 7);
  assert.deepEqual(content.practicalAssessment.criteria.map(criterion=>criterion.name),['إعادة البيئة','حد الأسرار']);
  assert.equal(content.sections.find(section=>section.heading===QUANTITY_RUBRIC_BRIDGE.heading)?.body,QUANTITY_RUBRIC_BRIDGE.paragraphs.join('\n\n'));
  const sheet=rubricEvidenceWorksheet(topic,content)!;
  assert.ok(sheet.text.includes('لم يُفحص بعد'));
  assert.ok(sheet.text.includes('لم أحدد تقييمًا'));
  assert.ok(!sheet.text.includes(QUANTITY_LAB_EVIDENCE.sourceSha256));
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,[topic],[content],[],[]),
    buildLearningExportFiles(snapshot(),[topic],[content],[],[]),
  ]){
    const base='course/topics/'+topic.slug+'/';
    const html=readTextFile(files,base+'lesson.html');
    const summary=readTextFile(files,base+'learning-summary.md');
    for(const paragraph of QUANTITY_RUBRIC_BRIDGE.paragraphs){
      assert.ok(html.replace(/<bdi[^>]*>|<\/bdi>/g, '').includes(paragraph));
      assert.ok(summary.includes(paragraph));
    }
    assert.ok(html.includes('href="#archive-rubric-worksheet"'));
    assert.ok(html.includes('href="#archive-quantity-evidence"'));
    assert.equal(readTextFile(files,sheet.path),sheet.text);
  }
});

test('archive lab evidence and rubric have reciprocal same-file links only when both resources exist',()=>{
  const topics=getAllTopics();
  const content=topics.flatMap(topic=>{const item=getTopicLearningContent(topic.slug);return item?[item]:[];});
  const archives=[
    buildCourseMaterialsExportFiles(snapshot().generatedAt,topics,content,[],[]),
    buildLearningExportFiles(snapshot(),topics,content,[],[]),
  ];
  for(const files of archives){
    for(const lab of LOCAL_LABS){
      const topic=topics.find(item=>item.slug===lab.slug)!;
      const sheet=rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!;
      const html=readTextFile(files,'course/topics/'+lab.slug+'/lesson.html');
      assert.match(html,/id="archive-lab-evidence" tabindex="-1"/);
      assert.match(html,/href="#archive-rubric-worksheet">افتح ورقة دليل هذا الدرس/);
      assert.match(html,/href="#archive-lab-evidence">ارجع لسجل المختبر وخطوة مشروعك/);
      assert.equal(readTextFile(files,sheet.path),sheet.text);
    }
  }
  const topic=topics.find(item=>item.slug===LOCAL_LABS[0].slug)!;
  const withNoWorksheet=buildCourseMaterialsExportFiles(snapshot().generatedAt,[topic],[],[],[]);
  const path='course/topics/'+topic.slug+'/lesson.html';
  assert.doesNotMatch(readTextFile(withNoWorksheet,path),/href="#archive-rubric-worksheet">افتح ورقة دليل هذا الدرس/);
  const missingSlot={...topic,htmlContent:topic.htmlContent.replace(`<!-- reader-example-return:${LOCAL_LABS[0].anchor} -->`,'')};
  const withNoFooter=buildCourseMaterialsExportFiles(snapshot().generatedAt,[missingSlot],[getTopicLearningContent(topic.slug)!],[],[]);
  assert.doesNotMatch(readTextFile(withNoFooter,path),/href="#archive-lab-evidence"|id="archive-lab-evidence"/);
});

test('both ZIPs include exact blank print formats as a separate representation, never another rubric or lab',()=>{
  const topics=getAllTopics();
  const contents=topics.map(topic=>getTopicLearningContent(topic.slug)!);
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,topics,contents,[],[]),
    buildLearningExportFiles(snapshot(),topics,contents,[],[]),
  ]){
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.equal(manifest.includedRubricPrintWorksheets.length,58);
    assert.equal(manifest.includedRubricEvidenceWorksheets.length,58);
    assert.equal(manifest.trainingFileIndex.entries,77);
    const directory=readTextFile(files,'resources/rubric-worksheets.html');
    for(const [i,topic] of topics.entries()){
      const print=rubricPrintSheet(topic,contents[i])!;
      const {html,...meta}=print;
      assert.deepEqual(manifest.includedRubricPrintWorksheets[i],meta);
      assert.equal(readTextFile(files,print.path),html);
      assert.ok(directory.includes('href="../'+print.path+'"'));
      assert.ok(readTextFile(files,'course/topics/'+topic.slug+'/lesson.html').includes('./'+print.filename));
    }
  }
  const one=topics[0];
  const missing=buildCourseMaterialsExportFiles(snapshot().generatedAt,[one],[],[],[]);
  assert.deepEqual(JSON.parse(readTextFile(missing,'resources/availability-manifest.json')).includedRubricPrintWorksheets,[]);
  assert.ok(!readTextFile(missing,'resources/rubric-worksheets.html').includes('rubric-evidence-'));
});

test('supplemental example-to-worksheet links and return index require actual included worksheet in either archive',()=>{
  const topics=getAllTopics();
  const contents=topics.map(topic=>getTopicLearningContent(topic.slug)!);
  const modes=[
    (included:typeof topics,content:typeof contents)=>buildCourseMaterialsExportFiles(snapshot().generatedAt,included,content,[],[]),
    (included:typeof topics,content:typeof contents)=>buildLearningExportFiles(snapshot(),included,content,[],[]),
  ];
  for(const build of modes){
    const files=build(topics,contents);
    for(const topic of topics){
      const lab=LOCAL_LABS.find(item=>item.slug===topic.slug);
      const expected=supplementaryExampleEvidenceIds(topic.htmlContent,authoredHeadingSections(topic.htmlContent),lab?.anchor);
      const path='course/topics/'+topic.slug+'/lesson.html';
      const markup=readTextFile(files,path);
      assert.deepEqual([...markup.matchAll(/data-supplemental-example-evidence="([^"]+)"/g)].map(m=>m[1]).sort(),[...expected].sort());
      assert.equal(markup.includes('href="#archive-example-index">ارجع لفهرس أمثلة هذا الملف من ورقة الدليل'),expected.length>0);
      if(expected.length){
        assert.match(markup,/href="#archive-rubric-worksheet">افتح معايير مشروعك وورقة الدليل الفارغة/);
        assert.equal(readTextFile(files,rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!.path),rubricEvidenceWorksheet(topic,getTopicLearningContent(topic.slug))!.text);
      }
    }
    const auth=topics.find(t=>t.slug==='auth-permissions')!;
    const missing=readTextFile(build([auth],[]),'course/topics/auth-permissions/lesson.html');
    assert.doesNotMatch(missing,/data-supplemental-example-evidence="/);
    assert.doesNotMatch(missing,/href="#archive-rubric-worksheet"/);
    assert.doesNotMatch(missing,/href="#archive-example-index">ارجع لفهرس أمثلة هذا الملف من ورقة الدليل/);
  }
});

test('selected supplementary sources ship exact bytes and links in both archives, outside the core training inventory', async()=>{
  const {supplementalExampleSources,supplementalExampleSourcePath}=await import('@/src/data/supplementalExampleSources');
  const topics=getAllTopics();
  const selected=topics.flatMap(topic=>supplementalExampleSources(topic.slug,topic.htmlContent));
  assert.equal(selected.length,3);
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,topics,[],[],[]),
    buildLearningExportFiles(snapshot(),topics,[],[],[]),
  ]){
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.equal(manifest.includedSupplementalExampleSources.length,3);
    assert.equal(manifest.trainingFileIndex.entries,77);
    assert.equal(manifest.includedLocalLabExamples.length,56);
    for(const source of selected){
      const path=supplementalExampleSourcePath(source);
      assert.equal(readTextFile(files,path),source.source);
      const reader=readTextFile(files,'course/topics/'+source.slug+'/lesson.html');
      assert.ok(reader.includes('href="./examples/'+source.filename+'"'));
      assert.ok(reader.includes('ملف مثال إضافي مطابق للكود أدناه'));
      const index = readTextFile(files, TRAINING_FILE_INDEX_PATH);
      assert.equal((index.match(/data-supplemental-training-path=/g)??[]).length,3);
      assert.ok(index.includes('data-supplemental-training-path="'+path+'"'));
      assert.ok(index.includes('id="'+trainingFileEntryId(path)+'" href="../course/topics/'+source.slug+'/lesson.html#'+source.anchor+'"'));
      assert.ok(reader.includes('href="../../../'+TRAINING_FILE_INDEX_PATH+'#'+trainingFileEntryId(path)+'"'));
      assert.ok(manifest.includedSupplementalExampleSources.some((x:{path:string})=>x.path===path));
      assert.ok(readTextFile(files,'README.md').includes('مصادر أمثلة إضافية مختارة (3)'));
    }
  }
  const topic=topics.find(t=>t.slug===selected[0].slug)!;
  const broken={...topic,htmlContent:topic.htmlContent.replace('<!-- reader-example-return:'+selected[0].anchor+' -->','')};
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,[broken],[],[],[]),
    buildLearningExportFiles(snapshot(),[broken],[],[],[]),
  ]){
    assert.ok(!files.some(file=>file.path===supplementalExampleSourcePath(selected[0])));
    assert.ok(!readTextFile(files,'course/topics/'+topic.slug+'/lesson.html').includes('href="./examples/'+selected[0].filename+'"'));
    assert.doesNotMatch(readTextFile(files,TRAINING_FILE_INDEX_PATH),/data-supplemental-training-path=|id="supplemental-example-sources"/);
  }
});

test('example adjacency in both archives follows actual opted-in authored headings and omits a removed target',async()=>{
  const {navigableExampleSections}=await import('./exampleNeighborNavigation');
  const topic=getAllTopics().find(item=>item.slug==='database-performance-engineering')!;
  const omitted='db-null-exclusion-proof';
  const partial={...topic,htmlContent:topic.htmlContent.replace('<!-- reader-example-return:'+omitted+' -->','')};
  const expected=navigableExampleSections(partial.htmlContent,authoredHeadingSections(partial.htmlContent));
  assert.deepEqual(expected.map(([id])=>id),[
    'db-query-count-lab','db-django-prefetch-filter-proof','db-index-plan-proof','db-date-range-index-proof','db-join-aggregate-proof','db-union-event-identity-proof',
    'db-coverage-aggregate-proof','db-weighted-mean-proof','db-left-join-filter-proof','db-literal-like-proof','db-sort-field-proof','db-latest-reading-proof','db-order-contract-proof','db-postgres-running-total-proof','db-pooled-percentile-proof',
  ]);
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,[partial],[],[],[]),
    buildLearningExportFiles(snapshot(),[partial],[],[],[]),
  ]){
    const html=readTextFile(files,'course/topics/'+topic.slug+'/lesson.html');
    const navs=[...html.matchAll(/<nav\b[^>]*data-example-neighbors="([^"]+)"[^>]*>([\s\S]*?)<\/nav>/g)];
    assert.deepEqual(navs.map(match=>match[1]),expected.map(([id])=>id));
    for(const [position,match] of navs.entries()){
      const actual=[...match[2].matchAll(/data-example-direction="(prev|next)" href="#([^"]+)"/g)].map(m=>[m[1],m[2]]);
      const adjacent=[...(expected[position-1]?[['prev',expected[position-1][0]]]:[]),...(expected[position+1]?[['next',expected[position+1][0]]]:[])];
      assert.deepEqual(actual,adjacent);
      assert.ok(!match[2].includes('href="#'+omitted+'"'));
    }
  }
});

test('archive example index labels distinguish actual attached sources and blank project evidence from copy-only text',()=>{
  const topics=getAllTopics().filter(topic=>['database-performance-engineering','auth-permissions','mermaid-syntax','nextjs-app-router'].includes(topic.slug));
  const cases=[
    ['database-performance-engineering','db-query-count-lab',['core-files']],
    ['database-performance-engineering','db-left-join-filter-proof',['copy']],
    ['auth-permissions','auth-response-fields-proof',['supplemental-examples']],
    ['mermaid-syntax','mermaid-meaning-review-example',['diagram-files']],
    ['nextjs-app-router','next-navigation-state-example',['core-packs']],
  ] as const;
  const files=buildCourseMaterialsExportFiles(snapshot().generatedAt,topics,[],[],[]);
  for(const [slug,id,kinds] of cases){
    const html=readTextFile(files,'course/topics/'+slug+'/lesson.html');
    const match=html.match(new RegExp('id="archive-example-hint-'+id+'"[^>]*>([\\s\\S]*?)<\\/p>'));
    assert.ok(match,id);
    assert.deepEqual([...match[1].matchAll(/data-example-hint-kind="([^"]+)"/g)].map(m=>m[1]),kinds);
    assert.ok(html.includes('aria-describedby="archive-example-hint-'+id+'"'));
  }
  const topic=topics.find(t=>t.slug==='auth-permissions')!;
  const broken={...topic,htmlContent:topic.htmlContent.replace('<!-- reader-example-return:auth-response-fields-proof -->','')};
  const partial=buildCourseMaterialsExportFiles(snapshot().generatedAt,[broken],[],[],[]);
  const html=readTextFile(partial,'course/topics/auth-permissions/lesson.html');
  assert.ok(!html.includes('id="archive-example-hint-auth-response-fields-proof"'));
});

test('supplemental example logs point to the shared blank file even in a partial archive without rubric', async()=>{
  const {supplementalTrainingLogSections,supplementalTrainingLogId}=await import('./supplementalTrainingLog');
  const topic=getAllTopics().find(t=>t.slug==='database-performance-engineering')!;
  const lab=LOCAL_LABS.find(l=>l.slug===topic.slug)!;
  const omitted='db-null-exclusion-proof';
  const partial={...topic,htmlContent:topic.htmlContent.replace('<!-- reader-example-return:'+omitted+' -->','')};
  const expected=supplementalTrainingLogSections(partial.htmlContent,authoredHeadingSections(partial.htmlContent),lab.anchor);
  assert.deepEqual(expected.map(([id])=>id),[
    'db-django-prefetch-filter-proof','db-index-plan-proof','db-date-range-index-proof','db-join-aggregate-proof','db-union-event-identity-proof','db-coverage-aggregate-proof','db-weighted-mean-proof',
    'db-left-join-filter-proof','db-literal-like-proof','db-sort-field-proof','db-latest-reading-proof','db-order-contract-proof','db-postgres-running-total-proof','db-pooled-percentile-proof',
  ]);
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,[partial],[],[],[]),
    buildLearningExportFiles(snapshot(),[partial],[],[],[]),
  ]){
    const html=readTextFile(files,'course/topics/'+topic.slug+'/lesson.html');
    assert.deepEqual([...html.matchAll(/data-supplemental-training-log="([^"]+)"/g)].map(m=>m[1]),expected.map(([id])=>id));
    assert.deepEqual([...html.matchAll(/data-supplemental-training-return="([^"]+)"/g)].map(m=>m[1]),expected.map(([id])=>id));
    assert.equal(readTextFile(files,'resources/local-labs/'+LOCAL_LAB_LOG_FILENAME),LOCAL_LAB_LOG);
    for(const [id] of expected)assert.ok(html.includes('href="#'+supplementalTrainingLogId(id,'archive')+'"'));
    assert.doesNotMatch(html,/data-supplemental-training-log="db-null-exclusion-proof"|data-supplemental-training-log="db-query-count-lab"/);
  }
});

test('ZIP example directory is a native index of actually included authored heading targets, not learner records',()=>{
  const topics=getAllTopics();
  const contents=topics.flatMap(topic=>{const learning=getTopicLearningContent(topic.slug);return learning?[learning]:[];});
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,topics,contents,[],[]),
    buildLearningExportFiles(snapshot(),topics,contents,[],[]),
  ]){
    const path='resources/examples.html';
    const index=readTextFile(files,path);
    const expected=topics.flatMap(topic=>authoredHeadingSections(topic.htmlContent).map(([anchor])=>topic.slug+'#'+anchor));
    const actual=[...index.matchAll(/data-archive-authored-example="([^"]+)" href="\.\.\/course\/topics\/([^/]+)\/lesson\.html#([^"]+)"/g)];
    assert.deepEqual(actual.map(match=>match[1]),expected);
    assert.equal(new Set(actual.map(match=>match[1])).size,expected.length);
    const groupIndexes=[...index.matchAll(/data-archive-topic-example-index="([^"]+)" href="\.\.\/course\/topics\/([^/]+)\/lesson\.html#archive-example-index"/g)];
    assert.deepEqual(groupIndexes.map(match=>match[1]),topics.map(topic=>topic.slug));
    for(const [,slug,pathSlug] of groupIndexes){
      assert.equal(slug,pathSlug);
      assert.match(readTextFile(files,'course/topics/'+slug+'/lesson.html'),/<h2 id="archive-example-index" tabindex="-1">/);
    }

    assert.ok(expected.length>=209);
    assert.equal(files.filter(file=>file.path===path).length,1);
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.deepEqual(manifest.exampleDirectory,{path,topics:58,entries:expected.length,scope:'authored-heading-shortcuts'});
    assert.equal(manifest.trainingFileIndex.entries,77);
    assert.doesNotMatch(index,/<script\b|<form\b|href="https?:|learner-data\/|prompts\/customized\//);
    assert.equal(index.includes('../index.html'),files.some(file=>file.path==='index.html'));
    if(files.some(file=>file.path==='index.html'))assert.ok(readTextFile(files,'index.html').includes('./'+path));
    assert.ok(readTextFile(files,'README.md').includes('resources/examples.html'));
    assert.ok(readTextFile(files,'resources/training-files.html').includes('href="./examples.html"'));
    for(const [,key,slug,anchor] of actual){
      assert.equal(key,slug+'#'+anchor);
      const html=readTextFile(files,'course/topics/'+slug+'/lesson.html');
      assert.match(html,new RegExp('<h[34][^>]*id="'+anchor+'"[^>]*tabindex="-1"'));
      assert.ok(html.includes('href="../../../'+path+'#examples-topic-'+slug+'"'));
    }
  }
});

test('partial and empty ZIP example indexes never infer missing or duplicate authored destinations',()=>{
  const all=getAllTopics();
  const first={...all[0],htmlContent:'<h4 id="only-real">Only real</h4><h3 id="duplicate">No</h3><div id="duplicate"></div><p id="not-heading">No</p>'};
  const last={...all.at(-1)!,htmlContent:'<p id="unindexed">Plain text</p>'};
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,[first,last],[],[],[]),
    buildLearningExportFiles(snapshot(),[first,last],[],[],[]),
    buildCourseMaterialsExportFiles(snapshot().generatedAt,[],[],[],[]),
  ]){
    const path='resources/examples.html';
    const index=readTextFile(files,path);
    const included=files.some(file=>file.path==='course/topics/'+first.slug+'/lesson.html');
    assert.equal((index.match(/data-archive-authored-example=/g)||[]).length,included?1:0);
    assert.equal((index.match(/data-archive-topic-example-index=/g)||[]).length,included?1:0);
    if(included)assert.ok(index.includes('data-archive-topic-example-index="'+first.slug+'" href="../course/topics/'+first.slug+'/lesson.html#archive-example-index"'));

    assert.doesNotMatch(index,/duplicate|not-heading|unindexed|examples-topic-project-portfolio-entry/);
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.deepEqual(manifest.exampleDirectory,{path,topics:included?1:0,entries:included?1:0,scope:'authored-heading-shortcuts'});
    if(included){
      assert.ok(index.includes('../course/topics/'+first.slug+'/lesson.html#only-real'));
      assert.ok(readTextFile(files,'course/topics/'+first.slug+'/lesson.html').includes('../../../'+path+'#examples-topic-'+first.slug));
      assert.ok(!readTextFile(files,'course/topics/'+last.slug+'/lesson.html').includes('../../../'+path+'#'));
    }else{
      assert.match(index,/لا توجد عناوين مؤلفة مرفقة/);
      assert.doesNotMatch(index,/#examples-range-/);
    }
  }
});

test('CSV input samples and guide remain separate from the seven labs and blank worksheets in an archive without Topic38',async()=>{
  const {PRODUCTION_CSV_SAMPLES,PRODUCTION_CSV_GUIDE_PATH}=await import('@/src/data/productionCsvSamples');
  const files=buildCourseMaterialsExportFiles(snapshot().generatedAt,[],[],[],[]);
  for(const sample of PRODUCTION_CSV_SAMPLES)assert.equal(readTextFile(files,sample.path),sample.contents);
  const guide=readTextFile(files,PRODUCTION_CSV_GUIDE_PATH);
  assert.doesNotMatch(guide,/href="[^"]*python-backend-foundation\/lesson.html/);
  assert.match(guide,/الموضوع 38 غير مرفق/);
  assert.match(guide,/مختبر القيم المجهولة في الموضوع 38 غير مرفق/);
  assert.match(guide,/فحص الملف نجح وشرط الاستعادة فشل/);
  assert.doesNotMatch(guide,/href="[^"]*#python-csv-null-contract-proof/);
  assert.match(guide,/\.\.\/production-worksheets\/release-checklist.md/);
  assert.doesNotMatch(readTextFile(files,'resources/production-worksheets/release-checklist.md'),/00017|HW-21/);
  const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
  assert.equal(manifest.includedProductionCsvSamples.length,3);
  assert.equal(manifest.includedProductionSupplementLabs.length,7);
});

test('archive lecture 19 recovery guidance only links a genuinely included Topic55 heading',()=>{
  const topic=getAllTopics().find(item=>item.slug==='project-operations-runbook')!;
  const href='../../course/topics/project-operations-runbook/lesson.html#restore-id-history-proof';
  for(const topics of [[topic],[],[{...topic,htmlContent:'<h3 id="old-restore">Older topic fixture</h3>'}]]){
    for(const files of [
      buildCourseMaterialsExportFiles(snapshot().generatedAt,topics,[],[],[]),
      buildLearningExportFiles(snapshot(),topics,[],[],[]),
    ]){
      const guide=readTextFile(files,PRODUCTION_SUPPLEMENT_READER_PATH);
      const expected=topics[0]===topic;
      assert.equal(guide.includes('href="'+href+'"'),expected);
      assert.equal(guide.includes('مختبر تاريخ المعرّفات في الموضوع 55 غير مرفق'),!expected);
      assert.match(guide,/افتح قالب توثيق الكتابة بعد الاستعادة الفارغ/);
      assert.match(readTextFile(files,'resources/production-worksheets/runbook.md'),/إذا كانت الكتابة بعد الاستعادة شرطًا للتعافي/);
      assert.doesNotMatch(readTextFile(files,'resources/production-worksheets/runbook.md'),/R-81|R-82|R-83|R-84/);
      assert.equal(JSON.parse(readTextFile(files,'resources/availability-manifest.json')).includedProductionSupplementLabs.length,7);
    }
  }
});

test('framework practice counts and return links match the included examples even without a core framework lab',()=>{
  const all=getAllTopics();
  const auth=all.find(item=>item.slug==='auth-permissions')!;
  const django=all.find(item=>item.slug==='django-backend')!;
  for(const [topics,count,hasCore] of [[[auth],1,false],[[auth,django],10,true]] as const){
    const files=buildCourseMaterialsExportFiles(snapshot().generatedAt,[...topics],[],[],[]);
    const index=readTextFile(files,'index.html');
    const examples=readTextFile(files,'resources/examples.html');
    assert.match(index,new RegExp(count+' تجارب إضافية من الشرح|'+count+' تجربة إضافية من الشرح'));
    assert.equal((examples.match(/data-framework-practice="/g)||[]).length,count);
    assert.match(examples,/data-framework-practice="auth-permissions#auth-action-scope-proof"/);
    assert.match(examples,new RegExp('id="example-framework-practice"[^>]*>[^<]*\\('+count+'\\)'));
    const target=hasCore?'archive-lab-runtime-framework':'archive-framework-practice-entry';
    assert.ok(index.includes('id="'+target+'"'));
    assert.ok(examples.includes('href="../index.html#'+target+'"'));
    if(!hasCore){
      assert.doesNotMatch(index,/id="archive-lab-runtime-framework"/);
      assert.doesNotMatch(examples,/href="..\/index\.html#archive-lab-runtime-framework"/);
      assert.match(index,/href="\.\/resources\/examples\.html#example-framework-practice"/);
    }
  }
});

test('PostgreSQL examples have a direct landing shortcut in a partial pack without Node.js core labs',()=>{
  const all=getAllTopics();
  const database=all.find(item=>item.slug==='postgresql-database-setup')!;
  const integration=all.find(item=>item.slug==='frontend-backend-integration')!;
  const erd=all.find(item=>item.slug==='relational-erd-design')!;
  for(const [topics,count,hasNode] of [[[database],5,false],[[erd],2,false],[[database,integration],5,true]] as const){
    const files=buildCourseMaterialsExportFiles(snapshot().generatedAt,[...topics],[],[],[]);
    const index=readTextFile(files,'index.html');
    const examples=readTextFile(files,'resources/examples.html');
    assert.equal((examples.match(/data-postgres-practice="/g)||[]).length,count);
    assert.match(examples,new RegExp('id="example-postgres-practice"[^>]*>[^<]*\\('+count+'\\)'));
    assert.match(index,new RegExp(count+' (?:تجربة|تجارب) PostgreSQL مضمّنة'));
    assert.match(index,/href="\.\/resources\/examples\.html#example-postgres-practice"/);
    if(hasNode){
      assert.match(index,/id="archive-lab-runtime-node"/);
      assert.doesNotMatch(index,/id="archive-postgres-practice-entry"/);
      assert.match(examples,/href="..\/index\.html#archive-local-labs"/);
    }else{
      assert.doesNotMatch(index,/id="archive-lab-runtime-node"/);
      assert.match(index,/id="archive-postgres-practice-entry"/);
      assert.match(index,/Node.js 24 وPGlite 0.6.4/);
      assert.match(index,/التثبيت الأول يحتاج إنترنت/);
      assert.match(examples,/href="..\/index\.html#archive-postgres-practice-entry"/);
    }
    const personal=readTextFile(buildLearningExportFiles(snapshot(),[...topics],[],[],[]),'resources/examples.html');
    assert.doesNotMatch(personal,/href="..\/index\.html#/);
  }
});

test('the BorrowHub acceptance draft pack belongs to public training materials in both archives', async () => {
  const {BORROWHUB_ACCEPTANCE_PACK_RESOURCE:resource,scenarioAcceptancePack}=await import('../app/borrowhub/scenarioDraft');
  const {ACCEPTANCE_SCENARIOS}=await import('../app/borrowhub/scenarioLab');
  const {onlineCaseStudyTrainingFiles,onlineTrainingFiles}=await import('./onlineTrainingFiles');
  const {searchTrainingFiles}=await import('./trainingFileSearch');
  const reference=onlineCaseStudyTrainingFiles();
  assert.deepEqual(searchTrainingFiles(resource.filename,reference),{mode:'exact-name',files:reference});
  assert.deepEqual(searchTrainingFiles(resource.path,reference),{mode:'exact-path',files:reference});
  assert.equal(onlineTrainingFiles(getAllTopics()).some(file=>file.filename===resource.filename),false);
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,[topic],[],[],[]),
    buildLearningExportFiles(snapshot(),[topic],[],[],[]),
  ]){
    assert.equal(readTextFile(files,resource.path),scenarioAcceptancePack(ACCEPTANCE_SCENARIOS));
    assert.match(readTextFile(files,resource.path),/الحالة: لم يُنفّذ/);
    assert.doesNotMatch(readTextFile(files,resource.path),/اختيارك يطابق القاعدة/);
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedBorrowHubAcceptancePack,{filename:resource.filename,path:resource.path,scenarioCount:12,scope:'original-case-study-drafts-not-run',interactivePageIncluded:false});
    const html=readTextFile(files,TRAINING_FILE_INDEX_PATH);
    assert.ok(html.includes('href="../'+resource.path+'"'));
    assert.ok(html.includes('data-case-study-training-path="'+resource.path+'"'));
    assert.match(html,/صفحة الحالة التفاعلية نفسها ليست مرفقة/);
    assert.equal((html.match(/data-training-kind=/g)||[]).length,manifest.trainingFileIndex.entries);
    assert.ok(readTextFile(files,'README.md').includes(resource.path));
  }
});


test('public model comparison inputs and blank templates survive both archives without becoming learner evidence',async()=>{
  const {MODEL_COMPARISON_MATERIALS,MODEL_COMPARISON_RESOURCES}=await import('../data/modelComparisonMaterials');
  const {FAQ_EVALUATION_INPUT}=await import('../data/productionFaqBaseline');
  for(const files of [
    buildCourseMaterialsExportFiles(snapshot().generatedAt,[topic],[],[],[]),
    buildLearningExportFiles(snapshot(),[topic],[],[],[]),
  ]){
    const manifest=JSON.parse(readTextFile(files,'resources/availability-manifest.json'));
    assert.deepEqual(manifest.includedModelComparisonMaterials,MODEL_COMPARISON_RESOURCES);
    const index=readTextFile(files,TRAINING_FILE_INDEX_PATH);
    assert.equal((index.match(/data-model-comparison-path=/g)||[]).length,2);
    assert.equal((index.match(/data-training-kind=/g)||[]).length,manifest.trainingFileIndex.entries);
    for(const item of MODEL_COMPARISON_MATERIALS){
      assert.equal(readTextFile(files,item.path),item.contents);
      assert.ok(index.includes('href="../'+item.path+'" aria-label="افتح مادة المقارنة المرفقة:'));
      assert.ok(readTextFile(files,'README.md').includes(item.path));
    }
    assert.equal(MODEL_COMPARISON_MATERIALS[0].contents,FAQ_EVALUATION_INPUT);
    assert.doesNotMatch(readTextFile(files,MODEL_COMPARISON_MATERIALS[0].path),/Q5|Q6|ما لقيت مطابقة/);
    assert.match(readTextFile(files,MODEL_COMPARISON_MATERIALS[1].path),/نتيجة التجربة: لم يُختبر/);
  }
});
