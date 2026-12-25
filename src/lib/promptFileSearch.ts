import { promptInputFileReference, type PromptInputMatch } from '@/src/data/promptInputRoutes';
import { isExactPromptOutputPath } from '@/src/data/promptOutputRoutes';
import { normalizePastedFilename } from '@/src/utils/searchUtils';

type PromptFileRecord = { slug: string; inputFiles: readonly string[]; outputFiles: readonly string[] };
export type PromptFileRole = 'both' | 'input' | 'output' | 'text';
type Match = { label: string; match: PromptInputMatch };
export type PromptFileMatches = { inputs: Match[]; outputs: Match[] };

export function buildPromptFileIndex(prompts: readonly PromptFileRecord[]) {
  const index = new Map<string, { path: string; prompts: Map<string, PromptFileMatches> }>();
  function row(path: string, slug: string) {
    const key = path.toLowerCase();
    let entry = index.get(key);
    if (!entry) {
      entry = { path, prompts: new Map() };
      index.set(key, entry);
    }
    let result = entry.prompts.get(slug);
    if (!result) {
      result = { inputs: [], outputs: [] };
      entry.prompts.set(slug, result);
    }
    return result;
  }
  for (const prompt of prompts) {
    for (const label of prompt.inputFiles) {
      const ref = promptInputFileReference(label);
      if (ref) row(ref.path, prompt.slug).inputs.push({ label, match: ref.match });
    }
    for (const label of prompt.outputFiles) {
      if (isExactPromptOutputPath(label)) row(label, prompt.slug).outputs.push({ label, match: 'exact-path' });
    }
  }
  return index;
}

export function resolvePromptFileQuery(query: string, index: ReturnType<typeof buildPromptFileIndex>) {
  const normalizedName = normalizePastedFilename(query);
  if (!normalizedName || !/\.(md|mmd|puml|dbml)$/.test(normalizedName)) return null;
  const exact = index.get(normalizedName);
  if (exact) return { ...exact, normalizedName, match: 'path' as const };
  // A bare filename is allowed only if one indexed path owns that filename.
  // Never strip arbitrary directories, suffixes or URLs from a pasted query.
  if (normalizedName.includes('/')) return null;
  const matches = [...index.entries()].filter(([path]) => path.split('/').at(-1) === normalizedName);
  return matches.length === 1 ? { ...matches[0][1], normalizedName, match: 'filename' as const } : null;
}

export function matchesPromptFileRole(matches: PromptFileMatches | undefined, role: Exclude<PromptFileRole, 'text'>) {
  if (!matches) return false;
  if (role === 'input') return matches.inputs.length > 0;
  if (role === 'output') return matches.outputs.length > 0;
  return matches.inputs.length > 0 || matches.outputs.length > 0;
}
