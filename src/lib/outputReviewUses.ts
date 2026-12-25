import { PREREQUISITE_DOCUMENT_SOURCES } from './prerequisiteDocuments';
import type { TopicItem } from '@/src/types/topic';

// Additional reviewed exact outputs named by later numbered prerequisites.
// Ambiguous artifacts (e.g. README, .gitignore, STITCH_SCREEN_REFERENCES)
// are intentionally absent even if a partial ZIP happens to have one producer.
export const REVIEWED_OUTPUT_USE_SOURCES = [
  ...PREREQUISITE_DOCUMENT_SOURCES,
  ['docs/PRD_REVIEW.md', '03', 'prd-specification'],
  ['docs/SRS.md', '04', 'srs'],
  ['docs/database.dbml', '15', 'dbml-dbdiagram-io'],
  ['DESIGN.md', '29', 'design-md-spec'],
  ['src/types/project.ts', '30', 'typescript-types'],
  ['docs/API_CONTRACTS.md', '40', 'backend-architecture-api-contracts'],
  ['docs/PERMISSIONS_MATRIX.md', '40', 'backend-architecture-api-contracts'],
] as const;

export function outputPathTokens(prose: string): string[] {
  return [...new Set([...prose.matchAll(/(?:^|[^A-Za-z0-9_./\\-])((?:docs\/[A-Za-z0-9_./-]+\.(?:md|dbml)|DESIGN\.md|src\/types\/project\.ts))(?![A-Za-z0-9_./\\-])/g)].map(match => match[1]))];
}

type UseTopic = Pick<TopicItem, 'number' | 'slug' | 'title' | 'outputs' | 'prerequisites'>;

/** Only later, included lessons explicitly naming the actual reviewed output path.
 *  The references are examples of reuse, not an inferred required dependency graph.
 */
export function outputReviewUses(source: UseTopic, available: readonly UseTopic[]) {
  const outputOrder = [...new Set(source.outputs.flatMap(outputPathTokens))];
  return outputOrder.flatMap(path => {
    if (!REVIEWED_OUTPUT_USE_SOURCES.some(([file, number, slug]) => file === path && number === source.number && slug === source.slug)) return [];
    const lessons = available.filter(topic => Number(topic.number) > Number(source.number)
      && topic.prerequisites.some(prose => outputPathTokens(prose).includes(path)))
      .map(({ number, slug, title }) => ({ number, slug, title }))
      .sort((a, b) => Number(a.number) - Number(b.number));
    return lessons.length ? [{ path, lessons }] : [];
  });
}
