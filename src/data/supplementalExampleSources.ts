import { authoredLabDataUrl, authoredLabFileSource, guardedPythonBody } from './authoredLabFileSource';

/** Explicitly reviewed additional examples, not the canonical local-lab
 * inventory or production lecture supplements. Only exact authored code. */
export const SUPPLEMENTAL_EXAMPLE_SOURCES = [
  { slug: 'auth-permissions', anchor: 'auth-response-fields-proof', filename: 'response_fields_lab.py', runtime: 'python' },
  { slug: 'frontend-backend-integration', anchor: 'integration-conditional-write-proof', filename: 'conditional_write_lab.mjs', runtime: 'node-loopback' },
  { slug: 'full-stack-journey-testing', anchor: 'test-row-identity-proof', filename: 'row_identity_lab.mjs', runtime: 'node-playwright' },
] as const;

type Entry = typeof SUPPLEMENTAL_EXAMPLE_SOURCES[number];

export function supplementalExampleSources(slug: string | undefined, html: string) {
  return SUPPLEMENTAL_EXAMPLE_SOURCES.filter(entry => entry.slug === slug).flatMap(entry => {
    const source = authoredLabFileSource(entry, html);
    const expectedPrefix = entry.runtime === 'python' ? 'import copy\nimport json' : 'import assert from "node:assert/strict";';
    const body = entry.runtime === 'python' && source ? guardedPythonBody(source) : source;
    return source && body?.startsWith(expectedPrefix) ? [{ ...entry, source, dataUrl: authoredLabDataUrl(source) }] : [];
  });
}

export function supplementalExampleSourcePath(file: { slug: string; filename: string }) {
  return `course/topics/${file.slug}/examples/${file.filename}`;
}

export function supplementalExampleSetup(runtime: Entry['runtime']) {
  if(runtime === 'python') return 'Python 3.11+ دون -O أو PYTHONOPTIMIZE؛ يتوقف قبل التجربة إذا كانت التأكيدات معطلة. لا يلزم خادم أو اعتماد خارجي.';
  if(runtime === 'node-loopback') return 'Node.js 22+؛ خادم تدريبي مؤقت على 127.0.0.1 فقط ثم يُغلق.';
  return 'Node.js 22+ وحزمة Playwright ومتصفح Chromium متوافق مثبتان في مجلد تدريب منفصل؛ الاعتماديات غير مرفقة.';
}
export const supplementalExampleLinkId = (filename: string) => 'reader-supplemental-source-' + filename;
export const supplementalExampleIndexId = (filename: string) => 'reader-supplemental-index-' + filename;
