export const SAVE_PREVIEW_ID = 'save-preview-title';
export const SAVE_VALUE_WITHOUT_REQUEST_ID = 'save-value-without-request';
export const SAVE_RESPONSE_AFTER_EDIT_ID = 'save-response-after-edit';
export const RECORD_VERSION_GLOSSARY_ID = 'term-record-version';
export const INTEGRATION_WORKSHEET_ID = 'integration-review-worksheet';
export const INTEGRATION_FIRST_REPORT_ID = 'integration-first-report';
export const INTEGRATION_BLANK_ID = 'integration-review-blank';
export const INTEGRATION_FIELD_PATCH_ID = 'integration-field-patch-sequence';
export const INTEGRATION_TEMPLATE_EXAMPLES_ID = 'integration-template-example-index';
export const SAVE_OTHER_CACHED_RECORD_ID = 'save-cached-other-record';
export const SAVE_OTHER_CACHED_RECORD_INDEX_ID = `integration-entry-${SAVE_OTHER_CACHED_RECORD_ID}`;
export const QA_STUB_EXAMPLE_ID = 'qa-proof-stubbed-response';
export const QA_BLOCKED_SETUP_EXAMPLE_ID = 'qa-proof-blocked-setup';
export const QA_STUB_GLOSSARY_ID = 'term-test-stub';
export const QA_CASE_INDEX_ID = 'qa-evidence-example-index';
export const QA_SORT_LATE_RESULT_ID = 'qa-proof-sort-late-result';
export const QA_SORT_STABILITY_ID = 'qa-proof-sort-tie-reload';
export const TEST_EVIDENCE_WORKSHEET_ID = 'qa-evidence-worksheet';
export const QA_FIRST_CARD_ID = 'qa-first-card-plan';
export const QA_CANCEL_RETRY_ID = 'qa-proof-cancel-retry-pending';
export const QA_ASSERTION_EXAMPLE_ID = 'qa-proof-unreached-assertion';
export const QA_ASSERTION_GLOSSARY_ID = 'term-test-assertion';
export const QA_LOCALE_SWITCH_ID = 'qa-proof-switch-locale-draft';
export const RELEASE_EXPORT_DAY_ID = 'release-export-day-boundary';
export const RELEASE_MISSING_INTERVAL_ID = 'release-report-missing-interval';
export const QA_RETEST_EXAMPLE_ID = 'starter-qa-retest-example';
export const QA_RETEST_EXAMPLE_PATH = `/templates#${QA_RETEST_EXAMPLE_ID}`;
export const DRAFT_CASE_INDEX_ID = 'draft-case-index';
export const AI_COMPARISON_INPUT_REVISION_ID = 'draft-comparison-input-revision';
export const DRAFT_STALE_RESPONSE_ID = 'draft-case-stale';
export const NO_MODEL_DECISION_ID = 'draft-no-model-decision';
export const NO_MODEL_ATTACHMENT_ID = 'no-model-attachment-routing';
export const AI_EVALUATION_WORKSHEET_ID = 'ai-evaluation-worksheet';
export const AI_FIRST_CARD_ID = 'ai-first-review-card';
export const AI_EVALUATION_BLANK_ID = 'ai-evaluation-blank';
export const CLEAN_START_CASE_INDEX_ID = 'clean-start-cases';
export const CLEAN_START_WORKSHEET_ID = 'clean-start-worksheet';
export const CLEAN_START_FIRST_REPORT_ID = 'clean-start-first-report';
export const CLEAN_START_BLANK_ID = 'clean-start-blank';
export const RELEASE_CODE_ROLLBACK_ID = 'release-code-rollback';
export const CODE_ROLLBACK_GLOSSARY_ID = 'term-code-rollback';
export const RELEASE_FLAG_EXAMPLE_ID = 'release-feature-flag';
export const RELEASE_FLAG_GLOSSARY_ID = 'term-feature-flag';
export const RELEASE_SIDE_EFFECT_ID = 'release-side-effect-rollback';
export const RELEASE_CASE_INDEX_ID = 'release-case-index';
export const RELEASE_WORKSHEET_ID = 'release-decision-worksheet';
export const RELEASE_FIRST_DECISION_ID = 'release-first-decision-card';
export const RELEASE_BLANK_ID = 'release-checklist-blank';
export const RELEASE_COMPATIBILITY_STATUS_ID = 'release-compatibility-status';
export const INCIDENT_CASE_INDEX_ID = 'incident-case-index';
export const INCIDENT_WORKSHEET_ID = 'incident-runbook-worksheet';
export const INCIDENT_RESTORE_CLOCK_ID = 'incident-restore-clock';
export const INCIDENT_FIRST_REPORT_ID = 'incident-first-report';
export const INCIDENT_BLANK_ID = 'incident-runbook-blank';
export const INCIDENT_COVERAGE_EXAMPLE_ID = 'incident-coverage-example';
export const INCIDENT_VISIBILITY_EXAMPLE_ID = 'incident-example-visibility';
export const DEMO_EXAMPLES_ID = 'demo-case-index';
export const DEMO_REHEARSAL_ID = 'demo-rehearsal-title';
export const HANDOFF_ACCESS_EXAMPLE_ID = 'handoff-access-example';
export const HANDOFF_ACCESS_EXAMPLE_PATH = `/templates#${HANDOFF_ACCESS_EXAMPLE_ID}`;
export const DEMO_REPLACED_EVIDENCE_ID = 'demo-replaced-evidence-file';
export const DEMO_FINAL_PAGE_NUMBER_ID = 'demo-final-page-number';
export const DEMO_CASE_STUDY_ID = 'demo-case-study-worksheet';
export const DEMO_FIRST_CARD_ID = 'demo-first-case-study';
export const DEMO_BLANK_ID = 'demo-case-study-blank';
export const DEMO_STATUS_WITHOUT_COLOR_ID = 'demo-status-without-color';
export const PORTFOLIO_EVIDENCE_ID = 'portfolio-evidence';
export const PORTFOLIO_EVIDENCE_PATH = `/learn/production#${PORTFOLIO_EVIDENCE_ID}`;
export const productionLessonCardId = (number: number) => `production-lecture-${number}`;
export const productionLessonCardPath = (number: number) => `/learn/production#${productionLessonCardId(number)}`;
export const CORE_TOPIC_NUMBER_INDEX_ID = 'learn-topic-number-index';
export const CORE_TOPIC_NUMBER_INDEX_PATH = `/learn#${CORE_TOPIC_NUMBER_INDEX_ID}`;
export const PRODUCTION_LECTURE_INDEX_ID = 'lectures';
export const PRODUCTION_LAB_ID = 'lab-title';
export const PRODUCTION_GATE_ID = 'gate-title';
export const PRODUCTION_OUTPUT_ID = 'evidence-title';
export const PRODUCTION_LECTURE_INDEX_PATH = `/learn/production#${PRODUCTION_LECTURE_INDEX_ID}`;
export const PRODUCTION_NUMBERING_ID = 'production-numbering';
export const PRODUCTION_NUMBERING_PATH = `/learn/production#${PRODUCTION_NUMBERING_ID}`;
export const PRODUCTION_WORKSHEET_DIRECTORY_ID = 'production-worksheets';
export const PRODUCTION_WORKSHEET_DIRECTORY_PATH = `/templates#${PRODUCTION_WORKSHEET_DIRECTORY_ID}`;
export const productionWorksheetCardId = (lesson: number) => `production-worksheet-card-${lesson}`;
export const productionWorksheetCardPath = (lesson: number) => `/templates#${productionWorksheetCardId(lesson)}`;
export const productionWorksheetContentsId = (lesson: number) => `production-contents-worksheet-${lesson}`;
export const PORTFOLIO_SHEET_ID = 'portfolio-sheet-source';
export const PORTFOLIO_SHEET_PATH = `/learn/production#${PORTFOLIO_SHEET_ID}`;
export const COURSE_MATERIALS_DOWNLOAD_ID = 'course-materials-download';
export const LEARN_MATERIALS_LINK_ID = 'learn-materials-link';
export const COURSE_MATERIALS_DOWNLOAD_PATH = `/dashboard#${COURSE_MATERIALS_DOWNLOAD_ID}`;

export const productionWorksheetPath = (lesson: number, id: string) => `/learn/production/${lesson}#${id}`;
export const NO_MODEL_DECISION_PATH = productionWorksheetPath(16, NO_MODEL_DECISION_ID);
export const DRAFT_STALE_RESPONSE_PATH = productionWorksheetPath(16, DRAFT_STALE_RESPONSE_ID);
export const QA_LOCALE_SWITCH_PATH = productionWorksheetPath(15, QA_LOCALE_SWITCH_ID);
export const RELEASE_EXPORT_DAY_PATH = productionWorksheetPath(18, RELEASE_EXPORT_DAY_ID);
export const RELEASE_MISSING_INTERVAL_PATH = productionWorksheetPath(18, RELEASE_MISSING_INTERVAL_ID);
export const INCIDENT_COVERAGE_EXAMPLE_PATH = productionWorksheetPath(19, INCIDENT_COVERAGE_EXAMPLE_ID);
export const DEMO_REHEARSAL_PATH = productionWorksheetPath(20, DEMO_REHEARSAL_ID);
export const DEMO_CASE_STUDY_PATH = productionWorksheetPath(20, DEMO_CASE_STUDY_ID);

export const PRODUCTION_WORKSHEETS = [
  { lesson: 14, id: INTEGRATION_WORKSHEET_ID, firstCardId: INTEGRATION_FIRST_REPORT_ID, title: 'مراجعة ربط الواجهة', artifact: 'integration-review.md', detail: 'قارن ما ظهر قبل رد الخدمة وبعده.', examplesId: SAVE_PREVIEW_ID, examplesLabel: 'راجع مثال تأكيد الحفظ', worksheetExamplesId: INTEGRATION_TEMPLATE_EXAMPLES_ID },
  { lesson: 15, id: TEST_EVIDENCE_WORKSHEET_ID, firstCardId: QA_FIRST_CARD_ID, title: 'توثيق أدلة الاختبار', artifact: 'qa-evidence.md', detail: 'اكتب ما أثبته الاختبار وما لم يُنفّذ.', examplesId: QA_CASE_INDEX_ID, examplesLabel: 'افتح أمثلة أدلة الاختبار' },
  { lesson: 16, id: AI_EVALUATION_WORKSHEET_ID, firstCardId: AI_FIRST_CARD_ID, title: 'تقييم اقتراح الذكاء أو الحل الأبسط', artifact: 'ai-evaluation.md', detail: 'سجّل ما جرّبته، حتى لو اخترت عدم إضافة نموذج.', examplesId: DRAFT_CASE_INDEX_ID, examplesLabel: 'افتح أمثلة مراجعة اقتراح الذكاء' },
  { lesson: 17, id: CLEAN_START_WORKSHEET_ID, firstCardId: CLEAN_START_FIRST_REPORT_ID, title: 'تجربة التشغيل من نسخة نظيفة', artifact: 'local-deployment.md', detail: 'وثّق البيئة والخطوات والنتيجة التي رأيتها.', examplesId: CLEAN_START_CASE_INDEX_ID, examplesLabel: 'ارجع لفهرس أمثلة التشغيل' },
  { lesson: 18, id: RELEASE_WORKSHEET_ID, firstCardId: RELEASE_FIRST_DECISION_ID, title: 'قرار الإصدار والتراجع', artifact: 'release-checklist.md', detail: 'سجّل شروط النشر، ومتى تؤجّله أو تتراجع.', examplesId: RELEASE_CASE_INDEX_ID, examplesLabel: 'افتح أمثلة قرار الإصدار' },
  { lesson: 19, id: INCIDENT_WORKSHEET_ID, firstCardId: INCIDENT_FIRST_REPORT_ID, title: 'سجلّ ملاحظة الفشل', artifact: 'runbook.md', detail: 'افصل القياس عن السبب الذي لم تتأكد منه.', examplesId: INCIDENT_CASE_INDEX_ID, examplesLabel: 'ارجع لفهرس أمثلة الأعطال' },
  { lesson: 20, id: DEMO_CASE_STUDY_ID, firstCardId: DEMO_FIRST_CARD_ID, title: 'عرض الثلاث دقائق', artifact: 'case-study.md', detail: 'افصل الخطة عن اللي عُرض فعلًا وطريقة عرضه.', examplesId: DEMO_EXAMPLES_ID, examplesLabel: 'افتح أمثلة قرارات العرض' },
] as const;
