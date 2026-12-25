export const PRODUCTION_VERSION_LAB_FILENAME = 'version_guard_lab.py';
export const PRODUCTION_VERSION_LAB_ID = 'integration-version-guard-lab';
export const PRODUCTION_VERSION_LAB_RESOURCE = {
  lesson: 14,
  filename: PRODUCTION_VERSION_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_VERSION_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (sqlite3 standard library)',
  scope: 'in-memory-sequential-synthetic-record',
  execution: 'manual-terminal',
} as const;

export const PRODUCTION_VERSION_LAB_LOOKUP = {
  number: String(PRODUCTION_VERSION_LAB_RESOURCE.lesson),
  title: PRODUCTION_VERSION_LAB_FILENAME,
  href: `/learn/production/${PRODUCTION_VERSION_LAB_RESOURCE.lesson}#${PRODUCTION_VERSION_LAB_ID}`,
} as const;
