import { documentGuidanceDestination, isExactPromptOutputPath, type OutputTopic } from './promptOutputRoutes';

// Explicit authored input labels only. A name such as PRD identifies the
// reference concept, not a repository-relative filename in the learner's project.
export const PROMPT_INPUT_LABELS = [
  ['PRD', 'docs/PRD.md'],
  ['PRD معتمد', 'docs/PRD.md'],
  ['PRD المعتمد', 'docs/PRD.md'],
  ['PRD.md', 'docs/PRD.md'],
  ['User Flow', 'docs/user-flow.md'],
  ['User Flow معتمد', 'docs/user-flow.md'],
  ['User Flow للمشروع', 'docs/user-flow.md'],
  ['Use Case documents', 'docs/diagrams/use-case.md'],
  ['Domain Model', 'docs/diagrams/domain-model.md'],
  ['Domain Model معتمد', 'docs/diagrams/domain-model.md'],
  ['ERD', 'docs/ERD.md'],
  ['Sequence Diagrams ذات الصلة', 'docs/diagrams/sequence-diagrams.md'],
  ['UX Blueprint', 'docs/UX_BLUEPRINT.md'],
  ['UX_BLUEPRINT', 'docs/UX_BLUEPRINT.md'],
  ['UX_BLUEPRINT.md', 'docs/UX_BLUEPRINT.md'],
  ['SCREEN_INVENTORY', 'docs/SCREEN_INVENTORY.md'],
  ['SCREEN_INVENTORY.md', 'docs/SCREEN_INVENTORY.md'],
  ['FRONTEND_PLAN.md', 'docs/FRONTEND_PLAN.md'],
  ['FRONTEND_TASKS.md', 'docs/FRONTEND_TASKS.md'],
  ['PROJECT_CONTEXT.md', 'docs/PROJECT_CONTEXT.md'],
  ['SRS', 'docs/SRS.md'],
  ['STITCH_SCREEN_REFERENCES.md', 'docs/STITCH_SCREEN_REFERENCES.md'],
] as const;

export type PromptInputMatch = 'exact-path' | 'optional-path' | 'named-reference';

export function promptInputFileReference(input: string) {
  // A single explicitly reviewed optional expression. Never strip arbitrary
  // suffixes, parse composite prose, or decide the approval state for the user.
  const optional = input === 'docs/user-flow.md عند توفره';
  const named = PROMPT_INPUT_LABELS.find(([label]) => label === input);
  const path = optional ? 'docs/user-flow.md' : named?.[1] ?? input;
  const match: PromptInputMatch = optional ? 'optional-path' : named ? 'named-reference' : 'exact-path';
  return isExactPromptOutputPath(path) ? { path, match } : null;
}

export function promptInputDestination(input: string, available: readonly OutputTopic[]) {
  const reference = promptInputFileReference(input);
  if (!reference) return null;
  const destination = documentGuidanceDestination(reference.path, available, true);
  return destination ? { ...destination, match: reference.match } : null;
}
