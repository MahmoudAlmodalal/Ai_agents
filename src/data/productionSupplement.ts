export const PRODUCTION_VERSION_LAB_FILENAME = 'version_guard_lab.py';
export const PRODUCTION_VERSION_LAB_ID = 'integration-version-guard-lab';
export const PRODUCTION_VERSION_LAB_RESOURCE = {
  lesson: 14,
  filename: PRODUCTION_VERSION_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_VERSION_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (sqlite3 standard library)',
  scope: 'in-memory-sequential-version-and-record-identity',
  execution: 'manual-terminal',
} as const;

export const PRODUCTION_VERSION_LAB_LOOKUP = {
  number: String(PRODUCTION_VERSION_LAB_RESOURCE.lesson),
  title: PRODUCTION_VERSION_LAB_FILENAME,
  href: `/learn/production/${PRODUCTION_VERSION_LAB_RESOURCE.lesson}#${PRODUCTION_VERSION_LAB_ID}`,
} as const;

export const PRODUCTION_ASSERTION_LAB_FILENAME = 'assertion_reach_lab.py';
export const PRODUCTION_ASSERTION_LAB_ID = 'qa-assertion-reach-lab';
export const PRODUCTION_ASSERTION_LAB_RESOURCE = {
  lesson: 15,
  filename: PRODUCTION_ASSERTION_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_ASSERTION_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (unittest standard library)',
  scope: 'in-memory-synthetic-read-result-and-assertion-reach',
  execution: 'manual-terminal',
} as const;

export const PRODUCTION_ASSERTION_LAB_LOOKUP = {
  number: String(PRODUCTION_ASSERTION_LAB_RESOURCE.lesson),
  title: PRODUCTION_ASSERTION_LAB_FILENAME,
  href: `/learn/production/${PRODUCTION_ASSERTION_LAB_RESOURCE.lesson}#${PRODUCTION_ASSERTION_LAB_ID}`,
} as const;

export const PRODUCTION_DRAFT_LAB_FILENAME = 'draft_source_lab.py';
export const PRODUCTION_DRAFT_LAB_ID = 'draft-source-validation-lab';
export const PRODUCTION_DRAFT_LAB_RESOURCE = {
  lesson: 16,
  filename: PRODUCTION_DRAFT_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_DRAFT_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (json and datetime standard library)',
  scope: 'synthetic-draft-contract-and-reviewed-source-facts',
  execution: 'manual-terminal',
} as const;

export const PRODUCTION_DRAFT_LAB_LOOKUP = {
  number: String(PRODUCTION_DRAFT_LAB_RESOURCE.lesson),
  title: PRODUCTION_DRAFT_LAB_FILENAME,
  href: `/learn/production/${PRODUCTION_DRAFT_LAB_RESOURCE.lesson}#${PRODUCTION_DRAFT_LAB_ID}`,
} as const;

export const PRODUCTION_CLEAN_START_LAB_FILENAME = 'clean_guide_lab.py';
export const PRODUCTION_CLEAN_START_LAB_ID = 'clean-start-guide-lab';
export const PRODUCTION_CLEAN_START_LAB_RESOURCE = {
  lesson: 17,
  filename: PRODUCTION_CLEAN_START_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_CLEAN_START_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (tempfile, subprocess and json standard library)',
  scope: 'temporary-cli-fixture-and-guide-reproduction',
  execution: 'manual-terminal',
} as const;

export const PRODUCTION_CLEAN_START_LAB_LOOKUP = {
  number: String(PRODUCTION_CLEAN_START_LAB_RESOURCE.lesson),
  title: PRODUCTION_CLEAN_START_LAB_FILENAME,
  href: `/learn/production/${PRODUCTION_CLEAN_START_LAB_RESOURCE.lesson}#${PRODUCTION_CLEAN_START_LAB_ID}`,
} as const;

export const PRODUCTION_ROLLBACK_LAB_FILENAME = 'rollback_compatibility_lab.py';
export const PRODUCTION_ROLLBACK_LAB_ID = 'release-rollback-compatibility-lab';
export const PRODUCTION_ROLLBACK_LAB_RESOURCE = {
  lesson: 18,
  filename: PRODUCTION_ROLLBACK_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_ROLLBACK_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (sqlite3 standard library)',
  scope: 'five-isolated-in-memory-schema-compatibility-scenarios',
  execution: 'manual-terminal',
} as const;

export const PRODUCTION_ROLLBACK_LAB_LOOKUP = {
  number: String(PRODUCTION_ROLLBACK_LAB_RESOURCE.lesson),
  title: PRODUCTION_ROLLBACK_LAB_FILENAME,
  href: `/learn/production/${PRODUCTION_ROLLBACK_LAB_RESOURCE.lesson}#${PRODUCTION_ROLLBACK_LAB_ID}`,
} as const;

export const PRODUCTION_INCIDENT_LAB_FILENAME = 'incident_coverage_lab.py';
export const PRODUCTION_INCIDENT_LAB_ID = 'incident-coverage-local-lab';
export const PRODUCTION_INCIDENT_LAB_RESOURCE = {
  lesson: 19,
  filename: PRODUCTION_INCIDENT_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_INCIDENT_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (standard library)',
  scope: 'synthetic-intake-id-and-outcome-reconciliation',
  execution: 'manual-terminal',
} as const;

export const PRODUCTION_INCIDENT_LAB_LOOKUP = {
  number: String(PRODUCTION_INCIDENT_LAB_RESOURCE.lesson),
  title: PRODUCTION_INCIDENT_LAB_FILENAME,
  href: `/learn/production/${PRODUCTION_INCIDENT_LAB_RESOURCE.lesson}#${PRODUCTION_INCIDENT_LAB_ID}`,
} as const;

export const PRODUCTION_HANDOFF_LAB_FILENAME = 'handoff_evidence_lab.py';
export const PRODUCTION_HANDOFF_LAB_ID = 'demo-handoff-evidence-lab';
export const PRODUCTION_HANDOFF_LAB_RESOURCE = {
  lesson: 20,
  filename: PRODUCTION_HANDOFF_LAB_FILENAME,
  path: `resources/production-labs/${PRODUCTION_HANDOFF_LAB_FILENAME}`,
  runtime: 'Python 3.11+ (hashlib, io, json and zipfile standard library)',
  scope: 'synthetic-in-memory-zip-byte-and-evidence-reference-check',
  execution: 'manual-terminal',
} as const;

export const PRODUCTION_HANDOFF_LAB_LOOKUP = {
  number: String(PRODUCTION_HANDOFF_LAB_RESOURCE.lesson),
  title: PRODUCTION_HANDOFF_LAB_FILENAME,
  href: `/learn/production/${PRODUCTION_HANDOFF_LAB_RESOURCE.lesson}#${PRODUCTION_HANDOFF_LAB_ID}`,
} as const;

export const PRODUCTION_SUPPLEMENT_CATALOG = [
  { resource: PRODUCTION_VERSION_LAB_RESOURCE, lookup: PRODUCTION_VERSION_LAB_LOOKUP, id: PRODUCTION_VERSION_LAB_ID },
  { resource: PRODUCTION_ASSERTION_LAB_RESOURCE, lookup: PRODUCTION_ASSERTION_LAB_LOOKUP, id: PRODUCTION_ASSERTION_LAB_ID },
  { resource: PRODUCTION_DRAFT_LAB_RESOURCE, lookup: PRODUCTION_DRAFT_LAB_LOOKUP, id: PRODUCTION_DRAFT_LAB_ID },
  { resource: PRODUCTION_CLEAN_START_LAB_RESOURCE, lookup: PRODUCTION_CLEAN_START_LAB_LOOKUP, id: PRODUCTION_CLEAN_START_LAB_ID },
  { resource: PRODUCTION_ROLLBACK_LAB_RESOURCE, lookup: PRODUCTION_ROLLBACK_LAB_LOOKUP, id: PRODUCTION_ROLLBACK_LAB_ID },
  { resource: PRODUCTION_INCIDENT_LAB_RESOURCE, lookup: PRODUCTION_INCIDENT_LAB_LOOKUP, id: PRODUCTION_INCIDENT_LAB_ID },
  { resource: PRODUCTION_HANDOFF_LAB_RESOURCE, lookup: PRODUCTION_HANDOFF_LAB_LOOKUP, id: PRODUCTION_HANDOFF_LAB_ID },
] as const;

// Stable public entry point; paths remain available without source payloads.
export const PRODUCTION_SUPPLEMENT_DIRECTORY_ID = 'production-supplement-directory';
export const PRODUCTION_SUPPLEMENT_DIRECTORY_PATH = `/learn/production#${PRODUCTION_SUPPLEMENT_DIRECTORY_ID}`;

// Local archival reading guide; metadata only, not the authored code payload.
export const PRODUCTION_SUPPLEMENT_READER_PATH = 'resources/production-labs/read.html';
export const productionSupplementReaderAnchor = (lesson: number) => `read-production-lab-${lesson}`;
