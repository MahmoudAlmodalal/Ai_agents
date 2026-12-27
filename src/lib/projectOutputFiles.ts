import { normalizePastedFilename } from '@/src/utils/searchUtils';

// These are the literal file kinds named by the course's authored output rows.
// Treat wildcard examples, directories and arbitrary paths as non-destinations.
const outputLeaf = /^(?:[a-z0-9_.-]+\.(?:md|mmd|puml|dbml|sql|ts|tsx|css|json|py|ya?ml)|dockerfile|\.env\.example|\.gitignore|\.dockerignore)$/i;
const outputPath = /(?:^|[^a-z0-9_./*?\\-])([a-z0-9_.-]+(?:\/[a-z0-9_.-]+)*)(?![a-z0-9_./*?\\-])/gi;

function isOutputFile(name: string) {
  const segments = name.split('/');
  return segments.every(segment => segment && segment !== '.' && segment !== '..') &&
    outputLeaf.test(segments[segments.length - 1]);
}

export function projectOutputName(query: string) {
  const name = normalizePastedFilename(query);
  return name && isOutputFile(name) ? name : null;
}

/** All distinct literal paths in authored output rows; preserve their spelling and order. */
export function matchingProjectOutputPaths(query: string, rows: readonly string[]) {
  const name = projectOutputName(query);
  if (!name) return [];
  const seen = new Set<string>();
  const hits: string[] = [];
  for (const row of rows) {
    for (const match of row.matchAll(outputPath)) {
      const filename = match[1];
      const path = filename.toLowerCase();
      if (!isOutputFile(path) || seen.has(path)) continue;
      if (path === name || (!name.includes('/') && path.split('/').at(-1) === name)) {
        seen.add(path);
        hits.push(filename);
      }
    }
  }
  return hits;
}
