// Explicit allowlist of already-authored, single-file HTML training exercises.
// No links are generated for arbitrary code, multi-file projects or user data.
export const STANDALONE_BROWSER_LABS = [
  { slug: 'ui-ux-roles-navigation', anchor: 'role-navigation-local-lab', filename: 'role_navigation_lab.html' },
  { slug: 'ux-blueprint', anchor: 'ux-recovery-local-lab', filename: 'ux_recovery_lab.html' },
  { slug: 'design-system-rules', anchor: 'design-token-local-lab', filename: 'design_tokens_lab.html' },
  { slug: 'interactive-prototype', anchor: 'prototype-return-local-lab', filename: 'prototype_return_lab.html' },
  { slug: 'design-md-spec', anchor: 'design-contrast-local-lab', filename: 'design_contrast_lab.html' },
  { slug: 'tailwind-css-responsive', anchor: 'tailwind-focus-order-proof', filename: 'focus_order_lab.html' },
  { slug: 'frontend-incremental-implementation', anchor: 'frontend-catalog-local-lab', filename: 'catalog_states_lab.html' },
  { slug: 'integrated-project-qa', anchor: 'qa-row-action-name-proof', filename: 'qa_button_names.html' },
  { slug: 'project-demo-day', anchor: 'demo-repeatable-fixture-proof', filename: 'demo_rehearsal_lab.html' },
] as const;

/** Decode only the known authored code block, once, like reading its textContent. */
export function standaloneBrowserLab(slug: string | undefined, html: string) {
  const entry = STANDALONE_BROWSER_LABS.find(item => item.slug === slug);
  if (!entry) return null;
  const id = `id="${entry.anchor}"`;
  const slot = `<!-- reader-example-return:${entry.anchor} -->`;
  if (html.split(id).length !== 2 || html.split(slot).length !== 2) return null;
  if (!new RegExp('<h4\\b[^>]*\\s' + id + '[^>]*>').test(html)) return null;
  const start = html.indexOf(id);
  const end = html.indexOf(slot);
  if (end <= start) return null;
  const section = html.slice(start, end);
  if (!section.includes(`>${entry.filename}<`)) return null;
  const blocks = [...section.matchAll(/<pre\b[^>]*>\s*<code\b[^>]*>([\s\S]*?)<\/code>\s*<\/pre>/g)];
  if (blocks.length !== 1) return null;
  const encoded = blocks[0][1];
  // Fail closed if the snippet is not encoded text or if a new entity form
  // requires an explicit reviewed adjustment. Preserve amp-escaped literals.
  if (encoded.includes('<') || /&(?!(?:amp|lt|gt|quot|apos|#39);)[a-zA-Z#][a-zA-Z0-9#]*;/.test(encoded)) return null;
  const values: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'" };
  const source = encoded.replace(/&(amp|lt|gt|quot|apos|#39);/g, entity => values[entity]);
  if (!/^<!doctype html>\s*<html\b/i.test(source) || !/<\/html>\s*$/i.test(source)) return null;
  return { ...entry, source, dataUrl: 'data:application/octet-stream;charset=utf-8,' + encodeURIComponent(source) };
}

export function standaloneBrowserLabArchivePath(file: Pick<typeof STANDALONE_BROWSER_LABS[number], 'slug' | 'filename'>) {
  return `course/topics/${file.slug}/labs/${file.filename}`;
}
