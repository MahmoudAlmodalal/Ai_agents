// Used only with explicit, reviewed source entries from the authored course.
export function authoredLabFileSource(entry: { anchor: string; filename: string }, html: string) {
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
  return decodeAuthoredCode(blocks[0][1]);
}

// Decode the exact authored text of an already identified code block.
export function decodeAuthoredCode(encoded: string) {
  // Fail closed if the snippet is not encoded text or if a new entity form
  // requires an explicit reviewed adjustment. Preserve amp-escaped literals.
  if (encoded.includes('<') || /&(?!(?:amp|lt|gt|quot|apos|#39);)[a-zA-Z#][a-zA-Z0-9#]*;/.test(encoded)) return null;
  const values: Record<string, string> = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'", '&#39;': "'" };
  const source = encoded.replace(/&(amp|lt|gt|quot|apos|#39);/g, entity => values[entity]);
  return source;
}

export function authoredLabDataUrl(source: string) {
  return 'data:application/octet-stream;charset=utf-8,' + encodeURIComponent(source);
}

// Verify the early assertion guard before validating the reviewed source prefix.
// Return only the body for recognition; downloads always use the unchanged
// source, including the guard and any leading instructional comment.
export function guardedPythonBody(source: string) {
  const match = /^((?:#[^\n]*\n|\n)*)if not __debug__:\n    raise SystemExit\("Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun\."\)\n\n/.exec(source);
  return match ? match[1] + source.slice(match[0].length) : null;
}
