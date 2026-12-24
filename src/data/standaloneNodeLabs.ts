import { authoredLabDataUrl, authoredLabFileSource } from './authoredLabFileSource';

// Reviewed single-file Node.js examples: synthetic data, fixed arithmetic,
// local-only ephemeral HTTP servers; DBML uses a pinned, manually installed tool.
export const STANDALONE_NODE_LABS = [
  { slug: 'dbml-dbdiagram-io', anchor: 'dbml-relationship-local-lab', filename: 'dbml_relation_lab.cjs', setup: 'dbml' },
  { slug: 'google-ai-studio', anchor: 'mock-data-review-local-lab', filename: 'mock_data_review_lab.mjs', setup: 'builtin' },
  { slug: 'typescript-types', anchor: 'ts-json-list-local-lab', filename: 'json_list_lab.mjs', setup: 'builtin' },
  { slug: 'ui-ux-pro-max-review', anchor: 'ux-contrast-rounding-proof', filename: 'contrast-check.mjs', setup: 'builtin' },
  { slug: 'frontend-backend-integration', anchor: 'fetch-status-local-lab', filename: 'fetch_lab.mjs', setup: 'loopback' },
  { slug: 'netlify-frontend-deployment', anchor: 'netlify-deploy-identity-proof', filename: 'deploy_identity_lab.mjs', setup: 'loopback' },
] as const;

export function standaloneNodeLab(slug: string | undefined, html: string) {
  const entry = STANDALONE_NODE_LABS.find(item => item.slug === slug);
  if (!entry) return null;
  const source = authoredLabFileSource(entry, html);
  if (!source || !/^(?:import |const assert = require\(|\/\/ contrast-check\.mjs)/.test(source)) return null;
  return { ...entry, source, dataUrl: authoredLabDataUrl(source) };
}

export function standaloneNodeLabArchivePath(file: Pick<typeof STANDALONE_NODE_LABS[number], 'slug' | 'filename'>) {
  return `course/topics/${file.slug}/labs/${file.filename}`;
}

export function standaloneNodeLabSetup(setup: typeof STANDALONE_NODE_LABS[number]['setup']) {
  return setup === 'dbml'
    ? 'يحتاج Node.js 22+ وتثبيت الحزمة المحددة في الشرح (أول تثبيت يحتاج اتصال npm؛ لا توجد قاعدة بيانات).'
    : setup === 'loopback'
      ? 'يحتاج Node.js 22+؛ يشغّل خادم تدريب مؤقتًا على 127.0.0.1 فقط ثم يغلقه. لا يتصل بخدمة خارجية.'
      : 'يحتاج Node.js 22+ دون حزم إضافية.';
}
