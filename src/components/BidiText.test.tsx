import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { formatBidiString, splitBidi, BidiText } from './BidiText.tsx';

test('formatBidiString separates waw from attached Latin words', () => {
  assert.equal(formatBidiString('GitHubو Git'), 'GitHub و Git');
  assert.equal(formatBidiString('Git وGitHub'), 'Git و GitHub');
  assert.equal(formatBidiString('مثل Google Stitch وMermaid وGitHub'), 'مثل Google Stitch و Mermaid و GitHub');
  assert.equal(formatBidiString('Failed وNot Run'), 'Failed و Not Run');
  assert.equal(formatBidiString('Agent وSkill وMCP وPRD'), 'Agent و Skill و MCP و PRD');
});

test('formatBidiString preserves purely Arabic text without alteration', () => {
  const arabic = 'مسار عملي متدرج من الفكرة إلى الواجهات والخادم';
  assert.equal(formatBidiString(arabic), arabic);
});

test('splitBidi isolates Latin segments correctly', () => {
  const parts = splitBidi('مثل Google Stitch وMermaid وGitHub');
  assert.deepEqual(parts, [
    { type: 'ar', text: 'مثل ' },
    { type: 'en', text: 'Google Stitch' },
    { type: 'ar', text: ' و ' },
    { type: 'en', text: 'Mermaid' },
    { type: 'ar', text: ' و ' },
    { type: 'en', text: 'GitHub' },
  ]);
});

test('splitBidi isolates terms with hyphens, dots, and slashes', () => {
  const parts = splitBidi('تكامل CI/CD وبناء Full-Stack في Node.js 18');
  assert.deepEqual(parts, [
    { type: 'ar', text: 'تكامل ' },
    { type: 'en', text: 'CI/CD' },
    { type: 'ar', text: ' وبناء ' },
    { type: 'en', text: 'Full-Stack' },
    { type: 'ar', text: ' في ' },
    { type: 'en', text: 'Node.js 18' },
  ]);
});

test('BidiText renders isolated <bdi dir="ltr"> tags for English terms', () => {
  const html = renderToStaticMarkup(<BidiText text="GitHubو Git وMCP" />);
  assert.ok(html.includes('<bdi dir="ltr"'));
  assert.ok(html.includes('GitHub'));
  assert.ok(html.includes(' و '));
  assert.ok(html.includes('MCP'));
});

test('separates adjacent reference codes without splitting a slash inside a path', () => {
  const phrase = 'مرجع: BH-041 / LAB-A12';
  assert.deepEqual(splitBidi(phrase), [
    { type: 'ar', text: 'مرجع: ' },
    { type: 'en', text: 'BH-041' },
    { type: 'ar', text: ' / ' },
    { type: 'en', text: 'LAB-A12' },
  ]);
  const rendered = renderToStaticMarkup(<BidiText text={phrase} />);
  assert.match(rendered, /<bdi[^>]+dir="ltr"[^>]*>BH-041<\/bdi> \/ <bdi[^>]+dir="ltr"[^>]*>LAB-A12<\/bdi>/);
  assert.deepEqual(splitBidi('المخرج: docs/SRS.md'), [
    { type: 'ar', text: 'المخرج: ' },
    { type: 'en', text: 'docs/SRS.md' },
  ]);
});

test('keeps an underscore-delimited path intact inside Arabic punctuation', () => {
  const text = 'وثّق القرار في docs/DATABASE_PERFORMANCE_REPORT.md، وبعدين راجعه.';
  assert.deepEqual(splitBidi(text), [
    { type: 'ar', text: 'وثّق القرار في ' },
    { type: 'en', text: 'docs/DATABASE_PERFORMANCE_REPORT.md' },
    { type: 'ar', text: '، وبعدين راجعه.' },
  ]);
});
