import { authoredLabDataUrl, authoredLabFileSource } from './authoredLabFileSource';

// Explicitly reviewed self-contained subshell exercises. Every script creates
// a unique training directory and leaves it for inspection, not automatic cleanup.
export const STANDALONE_BASH_LABS = [
  { slug: 'git-project-docs', anchor: 'git-ignore-history-local-lab', filename: 'git_ignore_history_lab.sh', setup: 'git' },
  { slug: 'github-docs-collaboration', anchor: 'github-local-remote-lab', filename: 'git_local_lab.sh', setup: 'git' },
  { slug: 'ai-coding-agent', anchor: 'agent-staged-review-local-lab', filename: 'agent_staged_review_lab.sh', setup: 'git' },
  { slug: 'linux-server-operations', anchor: 'linux-umask-local-lab', filename: 'linux_umask_lab.sh', setup: 'gnu-stat' },
] as const;

export function standaloneBashLab(slug: string | undefined, html: string) {
  const entry = STANDALONE_BASH_LABS.find(item => item.slug === slug);
  if (!entry) return null;
  const source = authoredLabFileSource(entry, html);
  if (!source || !source.startsWith('(\nset -eu\n') || !source.trimEnd().endsWith('\n)')) return null;
  return { ...entry, source, dataUrl: authoredLabDataUrl(source) };
}

export function standaloneBashLabArchivePath(file: Pick<typeof STANDALONE_BASH_LABS[number], 'slug' | 'filename'>) {
  return `course/topics/${file.slug}/labs/${file.filename}`;
}

export function standaloneBashLabSetup(setup: typeof STANDALONE_BASH_LABS[number]['setup']) {
  return (setup === 'git'
    ? 'يحتاج Bash وGit 2.32+؛ البيانات والمستودعات تدريبية محلية، ولا رفع إلى GitHub.'
    : 'يحتاج Bash على Linux وأمر GNU stat؛ لا تستخدم sudo ولا تغيّر أذونات ملفات موجودة.')
    + ' يُنشئ مجلدًا مؤقتًا جديدًا ويتركه للفحص بعد التشغيل.';
}
