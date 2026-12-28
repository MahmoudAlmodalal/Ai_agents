// Small public metadata only: filenames are course templates, not learner files.
export const COURSE_NEXT_ACTION_RESOURCE = {
  filename: 'course-next-action.txt',
  path: 'resources/project-drafts/course-next-action.txt',
  href: '/start#start-next-action',
  title: 'بطاقة خطوتي الجاية',
  label: 'بطاقة استئناف خطوة واحدة',
} as const;

export const LOCAL_LAB_LOG_RESOURCE = {
  filename: 'local-lab-evidence.md',
  path: 'resources/local-labs/local-lab-evidence.md',
  href: '/learn#learn-local-lab-log-title',
  title: 'سجل المختبر الفارغ',
  label: 'سجل التدريب المشترك',
} as const;

export const SHARED_TRAINING_RESOURCES = [COURSE_NEXT_ACTION_RESOURCE, LOCAL_LAB_LOG_RESOURCE] as const;

// Original worked case-study drafts, not a blank generic template or learner data.
export const BORROWHUB_ACCEPTANCE_PACK_RESOURCE = {
  filename: 'borrowhub-acceptance-drafts.md',
  path: 'resources/case-studies/borrowhub-acceptance-drafts.md',
  href: '/borrowhub#borrowhub-acceptance-pack',
  title: 'ملف مسودات قبول BorrowHub المجمّع',
  label: 'BorrowHub · مسودات حالات القبول الأصلية، لم تُنفّذ',
} as const;
