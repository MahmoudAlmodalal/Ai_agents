import { explicitPrerequisiteTopics, type PrerequisiteTopic } from './prerequisiteReferences';

// Reviewed exact paths mentioned in unnumbered prerequisites, with one
// canonical output lesson. Never infer ownership from a partial ZIP or a
// basename (several lessons produce README.md / STITCH_SCREEN_REFERENCES.md).
export const PREREQUISITE_DOCUMENT_SOURCES = [
  ['docs/PROJECT_CONTEXT.md', '01', 'project-idea-mvp'],
  ['docs/DECISIONS_LOG.md', '02', 'discovery-grill-me'],
  ['docs/PRD.md', '03', 'prd-specification'],
  ['docs/user-flow.md', '08', 'user-flow-modeling'],
  ['docs/diagrams/domain-model.md', '09', 'conceptual-domain-model'],
  ['docs/diagrams/use-case.md', '11', 'use-case-diagram'],
  ['docs/diagrams/activity-diagram.md', '12', 'activity-diagram'],
  ['docs/ERD.md', '14', 'relational-erd-design'],
  ['docs/diagrams/sequence-diagrams.md', '16', 'sequence-diagram-modeling'],
  ['docs/UI_UX_REQUIREMENTS.md', '18', 'ui-ux-roles-navigation'],
  ['docs/UX_BLUEPRINT.md', '19', 'ux-blueprint'],
  ['docs/SCREEN_INVENTORY.md', '20', 'screen-inventory'],
  ['docs/STITCH_MASTER_PROMPT.md', '21', 'stitch-reference-screen'],
] as const;

// Exact repository-relative paths; do not turn arbitrary prose into URLs.
export function explicitDocumentPaths(prose: string): string[] {
  return [...new Set([...prose.matchAll(/(?:^|[^A-Za-z0-9_./\\-])(docs\/[A-Za-z0-9_./-]+\.md)(?![A-Za-z0-9_./\\-])/g)].map(match => match[1]))];
}

export type PrerequisiteDocumentTopic = PrerequisiteTopic & { outputs: readonly string[] };

export function prerequisiteDocumentReferences(prose: string, available: readonly PrerequisiteDocumentTopic[], current: string) {
  if (explicitPrerequisiteTopics(prose).length) return [];
  const paths = explicitDocumentPaths(prose);
  return paths.flatMap(path => {
    const source = PREREQUISITE_DOCUMENT_SOURCES.find(entry => entry[0] === path);
    if (!source || Number(source[1]) === Number(current)) return [];
    const [, number, slug] = source;
    const topic = available.find(t => t.slug === slug && t.number === number
      && t.outputs.some(output => explicitDocumentPaths(output).includes(path))) ?? null;
    return [{ path, number, topic }];
  });
}
