import { authoredLabFileSource, authoredLabDataUrl } from './authoredLabFileSource';

// Reviewed first-phase exercises: synthetic records and one in-memory SQLite
// exercise. No code for arbitrary user files or multi-file projects is extracted.
export const STANDALONE_PYTHON_LABS = [
  { slug: 'project-idea-mvp', anchor: 'mvp-journey-local-lab', filename: 'mvp_journey_lab.py' },
  { slug: 'discovery-grill-me', anchor: 'discovery-decision-local-lab', filename: 'decision_review_lab.py' },
  { slug: 'prd-specification', anchor: 'prd-acceptance-local-lab', filename: 'prd_acceptance_lab.py' },
  { slug: 'srs', anchor: 'srs-active-limit-local-lab', filename: 'srs_active_limit_lab.py' },
  { slug: 'user-flow-modeling', anchor: 'user-flow-coverage-local-lab', filename: 'user_flow_coverage_lab.py' },
  { slug: 'conceptual-domain-model', anchor: 'domain-multiplicity-local-lab', filename: 'domain_multiplicity_lab.py' },
  { slug: 'use-case-diagram', anchor: 'use-case-relations-local-lab', filename: 'use_case_relations_lab.py' },
  { slug: 'activity-diagram', anchor: 'activity-join-local-lab', filename: 'activity_join_lab.py' },
  { slug: 'state-diagram', anchor: 'state-transition-local-lab', filename: 'state_transition_lab.py' },
  { slug: 'relational-erd-design', anchor: 'erd-foreign-key-local-lab', filename: 'fk_lab.py' },
  { slug: 'sequence-diagram-modeling', anchor: 'sequence-message-local-lab', filename: 'sequence_message_lab.py' },
  { slug: 'class-diagram-design', anchor: 'class-operation-local-lab', filename: 'class_operation_lab.py' },
] as const;

export function standalonePythonLab(slug: string | undefined, html: string) {
  const entry = STANDALONE_PYTHON_LABS.find(item => item.slug === slug);
  if (!entry) return null;
  const source = authoredLabFileSource(entry, html);
  if (!source || !/^(?:#|import |from |def )/.test(source)) return null;
  return { ...entry, source, dataUrl: authoredLabDataUrl(source) };
}

export function standalonePythonLabArchivePath(file: Pick<typeof STANDALONE_PYTHON_LABS[number], 'slug' | 'filename'>) {
  return `course/topics/${file.slug}/labs/${file.filename}`;
}
