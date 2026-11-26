/* =========================================================================
 * Content-free topic identity maps and slug resolution.
 * Safe to import from client bundles: no lesson htmlContent is reachable
 * from this module (unlike topicRegistry, which statically imports content).
 * ========================================================================= */

import { TOPIC_METADATA } from '@/src/data/topicMetadata.generated.ts';

/** Only unambiguous historical source identities become active topic saves.
 * Composite source lessons remain preserved identifiers with explicit choices.
 */
export const LEGACY_TOPIC_ID_MAP: Record<string, string> = {
  'topic-01': 'project-idea-mvp',
  'topic-03': 'user-flow-modeling',
  'topic-07': 'git-project-docs',
};

export const HISTORICAL_TOPICS: Record<string, { title: string; choices: string[] }> = {
  'topic-02': { title: 'Grill Me وصياغة PRD ومراجعتها', choices: ['discovery-grill-me', 'prd-specification'] },
  'topic-04': { title: 'مخططات UML والنمذجة المعمارية', choices: ['conceptual-domain-model', 'use-case-diagram', 'activity-diagram', 'sequence-diagram-modeling', 'state-diagram', 'class-diagram-design'] },
  'topic-05': { title: 'ERD وDBML وأداء قاعدة البيانات', choices: ['relational-erd-design', 'dbml-dbdiagram-io', 'database-performance-engineering'] },
  'topic-06': { title: 'طبقات النظام وServices وSelectors وRedis', choices: ['backend-architecture-api-contracts', 'services-selectors', 'redis-optional-infrastructure'] },
  'topic-08': { title: 'UI/UX وGoogle Stitch ونظام التصميم', choices: ['ui-ux-roles-navigation', 'stitch-reference-screen', 'design-system-rules'] },
  'topic-09': { title: 'Stitch MCP وDESIGN.md', choices: ['stitch-mcp-integration', 'design-md-spec'] },
  'topic-10': { title: 'Frontend وSpec Kit وUI/UX Pro Max', choices: ['frontend-architecture-planning', 'spec-kit-workflow', 'ui-ux-pro-max-review'] },
  'topic-11': { title: 'مكتبة البرومبتات', choices: [] },
  'topic-12': { title: 'الأسئلة الشائعة والقواعد والقاموس', choices: [] },
};

/** Intended route names keep their meaning; mismatched old card slugs follow source content. */
export const TOPIC_SLUG_ALIASES: Record<string, string> = {
  'fundamentals-ai-agents': 'project-idea-mvp',
  'requirements-discovery': 'discovery-grill-me',
  'grill-me': 'discovery-grill-me',
  'prd': 'prd-specification',
  'github': 'git-project-docs',
  'user-flow': 'user-flow-modeling',
  'requirements-prd': 'user-flow-modeling',
  'database-analysis-erd': 'relational-erd-design',
  'domain-model': 'conceptual-domain-model',
  'ui-ux': 'ui-ux-roles-navigation',
  'ui-ux-discovery': 'ui-ux-roles-navigation',
  'google-stitch': 'stitch-reference-screen',
  'google-ai-studio-stitch-workflow': 'google-ai-studio',
  'design-md': 'design-md-spec',
  'stitch-mcp': 'stitch-mcp-integration',
  'frontend-planning': 'frontend-architecture-planning',
  'ui-ux-pro-max': 'ui-ux-pro-max-review',
  'spec-kit': 'spec-kit-workflow',
  'incremental-implementation': 'frontend-incremental-implementation',
};

// Composite identifiers stay unresolved in storage, while their historical URLs
// lead to the single active index or an appropriate reference page.
export const LEGACY_ROUTE_DESTINATIONS: Record<string, string> = {
  'requirements-grill-me': '/#topics',
  'git-github-user-flow': '/diagrams',
  'database-erd': '/#topics',
  'diagrams-lab': '/#topics',
  'lecture-04-pending': '/learn/git-project-docs',
  'ux-discovery-stitch': '/#topics',
  'stitch-mcp-design-md': '/#topics',
  'frontend-planning-spec-kit': '/#topics',
  'prompt-library': '/prompts',
  'borrowhub-reference': '/faq',
  'testing-qa': '/prompts',
  'diagrams': '/diagrams',
  ...Object.fromEntries(Object.keys(HISTORICAL_TOPICS).map((id) => [id, id === 'topic-11' ? '/prompts' : id === 'topic-12' ? '/faq' : '/#topics'])),
};

// Old slug saves carry the identity of the original HTML, even when the card title was wrong.
export const HISTORICAL_SAVED_IDENTITIES: Record<string, string> = {
  'requirements-grill-me': 'topic-02',
  'git-github-user-flow': 'topic-04',
  'database-erd': 'topic-05',
  'diagrams-lab': 'topic-06',
  'lecture-04-pending': 'git-project-docs',
  'ux-discovery-stitch': 'topic-08',
  'stitch-mcp-design-md': 'topic-09',
  'frontend-planning-spec-kit': 'topic-10',
  'prompt-library': 'topic-11',
  'borrowhub-reference': 'topic-12',
  'testing-qa': 'topic-11',
};


/**
 * Resolves any topic identifier (legacy ID, current topic ID, route alias, or canonical slug)
 * to its stable canonical slug.
 */
export function resolveCanonicalSlug(identifier: string): string {
  if (!identifier) return '';
  const trimmed = identifier.trim();
  if (Object.hasOwn(LEGACY_TOPIC_ID_MAP, trimmed)) {
    return LEGACY_TOPIC_ID_MAP[trimmed];
  }
  if (Object.hasOwn(HISTORICAL_SAVED_IDENTITIES, trimmed)) {
    return HISTORICAL_SAVED_IDENTITIES[trimmed];
  }
  if (Object.hasOwn(TOPIC_SLUG_ALIASES, trimmed)) {
    return TOPIC_SLUG_ALIASES[trimmed];
  }
  return TOPIC_METADATA.find((topic) => topic.id === trimmed)?.slug ?? trimmed;
}

