import { authoredLabFileSource, authoredLabDataUrl } from './authoredLabFileSource';

// Reviewed single-file exercises using synthetic records, hashes, SQLite and
// explicitly isolated temporary SQLite/Git fixtures. No arbitrary project files
// or inherited Git configuration are used.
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
  { slug: 'screen-inventory', anchor: 'screen-inventory-local-lab', filename: 'screen_inventory_lab.py' },
  { slug: 'stitch-reference-screen', anchor: 'reference-refinement-local-lab', filename: 'reference_refinement_lab.py' },
  { slug: 'agent-skills', anchor: 'skill-version-evidence-local-lab', filename: 'skill_evidence_lab.py' },
  { slug: 'mcp-protocol', anchor: 'mcp-tool-result-local-lab', filename: 'mcp_evidence_lab.py' },
  { slug: 'stitch-mcp-integration', anchor: 'stitch-handoff-local-lab', filename: 'stitch_handoff_lab.py' },
  { slug: 'frontend-architecture-planning', anchor: 'frontend-task-readiness-example', filename: 'task_readiness_lab.py' },
  { slug: 'spec-kit-workflow', anchor: 'spec-trace-local-lab', filename: 'spec_trace_lab.py' },
  { slug: 'python-backend-foundation', anchor: 'python-type-hints-lab', filename: 'quantity_lab.py' },
  { slug: 'postgresql-database-setup', anchor: 'migration-unique-local-lab', filename: 'unique_migration_lab.py' },
  { slug: 'backend-architecture-api-contracts', anchor: 'api-pagination-tie-local-lab', filename: 'pagination_lab.py' },
  { slug: 'auth-permissions', anchor: 'auth-current-role-local-lab', filename: 'auth_policy_lab.py' },
  { slug: 'services-selectors', anchor: 'services-transaction-rollback-lab', filename: 'transaction_lab.py' },
  { slug: 'full-stack-journey-testing', anchor: 'test-rejection-snapshot-proof', filename: 'rejection_snapshot_lab.py' },
  { slug: 'database-performance-engineering', anchor: 'db-query-count-lab', filename: 'query_count_lab.py' },
  { slug: 'redis-optional-infrastructure', anchor: 'cache-aside-clock-local-lab', filename: 'cache_clock_lab.py' },
  { slug: 'project-operations-runbook', anchor: 'operations-restore-local-lab', filename: 'restore_lab.py' },
  { slug: 'project-handoff-package', anchor: 'handoff-clean-clone-proof', filename: 'handoff_clone_lab.py' },
  { slug: 'project-portfolio-entry', anchor: 'portfolio-latency-correctness-proof', filename: 'portfolio_metric_lab.py' },
] as const;

export function standalonePythonLab(slug: string | undefined, html: string) {
  const entry = STANDALONE_PYTHON_LABS.find(item => item.slug === slug);
  if (!entry) return null;
  const source = authoredLabFileSource(entry, html);
  if (!source || !/^(?:#|import |from |def |request_id = )/.test(source)) return null;
  return { ...entry, source, dataUrl: authoredLabDataUrl(source) };
}

export function standalonePythonLabArchivePath(file: Pick<typeof STANDALONE_PYTHON_LABS[number], 'slug' | 'filename'>) {
  return `course/topics/${file.slug}/labs/${file.filename}`;
}

// Extra setup for the two file-creating labs, distinct from in-memory exercises.
export function standalonePythonLabSetup(slug: string) {
  if (slug === 'project-operations-runbook') return 'ينشئ ثلاث قواعد SQLite تعليمية داخل مجلد مؤقت ويزيله عند انتهاء التجربة. لا تضف مسارًا لقاعدة مشروعك.';
  if (slug === 'project-handoff-package') return 'يحتاج Git 2.32+ على Linux/macOS/WSL أيضًا. ينشئ مستودعًا ونسختين في مجلد مؤقت مستقل، بدون اتصال خارجي أو push؛ لا تستخدم مستودع مشروعك ولا تشغّله إذا كان Python -O أو متغير PYTHONOPTIMIZE يعطّل فحوص assert؛ يتوقف الملف قبل إنشاء المستودع في هذه الحالة.';
  return '';
}
