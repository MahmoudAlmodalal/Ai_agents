// Reviewed full paths, not basenames or words in prose. This list is validated
// against the complete course catalog, so a partial archive cannot invent a
// unique owner for an ambiguous file.
export const PROMPT_OUTPUT_SOURCES = [
  ['docs/PRD.md', '03', 'prd-specification'],
  ['docs/user-flow.md', '08', 'user-flow-modeling'],
  ['docs/diagrams/domain-model.md', '09', 'conceptual-domain-model'],
  ['docs/diagrams/domain-model.mmd', '09', 'conceptual-domain-model'],
  ['docs/diagrams/use-case.puml', '11', 'use-case-diagram'],
  ['docs/diagrams/use-case.md', '11', 'use-case-diagram'],
  ['docs/diagrams/activity-diagram.md', '12', 'activity-diagram'],
  ['docs/diagrams/state-diagrams.md', '13', 'state-diagram'],
  ['docs/diagrams/sequence-diagrams.md', '16', 'sequence-diagram-modeling'],
  ['docs/diagrams/class-diagram.md', '17', 'class-diagram-design'],
  ['docs/diagrams/class-diagram.mmd', '17', 'class-diagram-design'],
  ['docs/database.dbml', '15', 'dbml-dbdiagram-io'],
  ['docs/ERD.md', '14', 'relational-erd-design'],
  ['docs/database-review.md', '14', 'relational-erd-design'],
  ['docs/UI_UX_REQUIREMENTS.md', '18', 'ui-ux-roles-navigation'],
  ['docs/UX_BLUEPRINT.md', '19', 'ux-blueprint'],
  ['docs/SCREEN_INVENTORY.md', '20', 'screen-inventory'],
  ['docs/STITCH_MASTER_PROMPT.md', '21', 'stitch-reference-screen'],
  ['docs/STITCH_SCREEN_PROMPTS.md', '22', 'design-system-rules'],
  ['DESIGN.md', '29', 'design-md-spec'],
  ['docs/FRONTEND_PLAN.md', '34', 'frontend-architecture-planning'],
  ['docs/FRONTEND_TASKS.md', '34', 'frontend-architecture-planning'],
  ['docs/ROUTES_MAP.md', '34', 'frontend-architecture-planning'],
  ['docs/COMPONENT_ARCHITECTURE.md', '34', 'frontend-architecture-planning'],
  ['docs/FRONTEND_DATA_CONTRACTS.md', '34', 'frontend-architecture-planning'],
] as const;

// These two files are named as prompt inputs but not as exact output rows.
export const PROMPT_INPUT_ONLY_SOURCES = [
  ['docs/PROJECT_CONTEXT.md', '01', 'project-idea-mvp'],
  ['docs/SRS.md', '04', 'srs'],
] as const;

const GUIDANCE_SOURCES = [...PROMPT_OUTPUT_SOURCES, ...PROMPT_INPUT_ONLY_SOURCES] as const;

export type OutputTopic = { slug: string; number: string; title: string; outputs: readonly string[] };

export function isExactPromptOutputPath(value: string) {
  return /^(?:docs\/[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_-]+)*\.(?:md|mmd|puml|dbml)|DESIGN\.md)$/.test(value);
}

function rowNamesExactPath(row: string, path: string) {
  return row === path || row.startsWith(path + ' ');
}

export function promptOutputAnchor(path: string) {
  return 'reader-output-file-' + path.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}

export function reviewedOutputAnchorForRow(topic: OutputTopic, row: string) {
  const source = GUIDANCE_SOURCES.find(([path, number, slug]) => slug === topic.slug && number === topic.number
    && rowNamesExactPath(row, path)
    && topic.outputs.filter(output => rowNamesExactPath(output, path)).length === 1);
  return source ? promptOutputAnchor(source[0]) : undefined;
}

export function documentGuidanceDestination(path: string, available: readonly OutputTopic[], includeInputOnly = false) {
  if (!isExactPromptOutputPath(path)) return null;
  if (path === 'docs/STITCH_SCREEN_REFERENCES.md') return { status: 'ambiguous' } as const;
  const source = (includeInputOnly ? GUIDANCE_SOURCES : PROMPT_OUTPUT_SOURCES).find(entry => entry[0] === path);
  if (!source) return { status: 'unmapped' } as const;
  const [file, number, slug] = source;
  const topic = available.find(item => item.slug === slug && item.number === number
    && item.outputs.filter(row => rowNamesExactPath(row, file)).length === 1);
  return topic ? { status: 'linked', path: file, number, slug, title: topic.title, anchor: promptOutputAnchor(file) } as const
    : { status: 'unavailable' } as const;
}

export function promptOutputDestination(path: string, available: readonly OutputTopic[]) {
  return documentGuidanceDestination(path, available);
}
