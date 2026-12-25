import { promptInputDestination, type PromptInputMatch } from '@/src/data/promptInputRoutes';
import { promptOutputDestination, type OutputTopic } from '@/src/data/promptOutputRoutes';

export type PromptFileRole = 'input' | 'output';
type PromptFileMetadata = { slug: string; titleAr: string; operation: string; inputFiles: readonly string[]; outputFiles: readonly string[] };

// Lossless escape of the exact row, not just the basename/path. If a prompt
// names the same document twice under different conditions, the rows stay distinct.
export function promptFileRowAnchor(role: PromptFileRole, label: string) {
  const suffix = Array.from(label, character => /^[A-Za-z0-9]$/.test(character)
    ? character : '_' + character.codePointAt(0)!.toString(16) + '_').join('');
  return 'prompt-' + role + '-file-' + suffix;
}

export type TopicPromptFileReference = {
  slug: string;
  title: string;
  operation: string;
  label: string;
  anchor: string;
  match: PromptInputMatch;
};

type FileRelations = { path: string; inputs: TopicPromptFileReference[]; outputs: TopicPromptFileReference[] };

/** Only currently supplied prompts and uniquely reviewed file destinations.
 * Roles describe the original prompt metadata, not an authorization to run it
 * or an assertion that it produced the file.
 */
export function topicPromptRelations(topic: OutputTopic, prompts: readonly PromptFileMetadata[]): FileRelations[] {
  const groups = new Map<string, FileRelations>();
  function group(path: string) {
    const existing = groups.get(path);
    if (existing) return existing;
    const next: FileRelations = { path, inputs: [], outputs: [] };
    groups.set(path, next);
    return next;
  }
  for (const prompt of prompts) {
    for (const label of prompt.outputFiles) {
      const destination = promptOutputDestination(label, [topic]);
      if (destination?.status !== 'linked') continue;
      const list = group(destination.path).outputs;
      if (!list.some(row => row.slug === prompt.slug && row.label === label)) list.push({
        slug: prompt.slug, title: prompt.titleAr, operation: prompt.operation, label,
        anchor: promptFileRowAnchor('output', label), match: 'exact-path',
      });
    }
    for (const label of prompt.inputFiles) {
      const destination = promptInputDestination(label, [topic]);
      if (destination?.status !== 'linked') continue;
      const list = group(destination.path).inputs;
      if (!list.some(row => row.slug === prompt.slug && row.label === label)) list.push({
        slug: prompt.slug, title: prompt.titleAr, operation: prompt.operation, label,
        anchor: promptFileRowAnchor('input', label), match: destination.match,
      });
    }
  }
  return [...groups.values()].sort((a, b) =>
    topic.outputs.findIndex(row => row === a.path || row.startsWith(a.path + ' ')) -
    topic.outputs.findIndex(row => row === b.path || row.startsWith(b.path + ' ')));
}
