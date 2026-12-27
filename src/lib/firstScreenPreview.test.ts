import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initialHtml, initialCss, renderExercise } from '../../public/examples/first-screen/preview.js';

test('first screen emits encoded content, allowlisted styles and restrictive CSP', () => {
  const result = renderExercise(initialHtml.replace('مهامي', '&lt;script&gt; &'), initialCss);
  assert.equal(result.ok, true);
  assert.match(result.srcdoc!, /&amp;lt;script&amp;gt; &amp;/);
  assert.match(result.srcdoc!, /button\{background-color:#1855ba;color:#ffffff;padding:12px\}/);
  assert.ok(result.srcdoc!.includes("default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"));
});

test('first screen rejects external resources, markup and invalid numeric values with line numbers', () => {
  for (const element of ['<img src="https://example.org/">', '<form></form>', '<p onclick="alert()">x</p>', '<script>1</script>', '<p><a>link</a></p>']) {
    const result = renderExercise(initialHtml.replace(/<p>.*<\/p>/, element), initialCss);
    assert.equal(result.ok, false);
    assert.equal(result.line, 2);
    assert.equal(result.srcdoc, undefined);
  }
  for (const rule of ['font-size: 11px', 'font-size: 49px', 'margin: 41px', 'color: red', 'padding: -1px', 'position: fixed', 'color: url(https://example.org)', 'color: #ff88ff } </style><img>']) {
    const result = renderExercise(initialHtml, '\n\nbutton { ' + rule + ' }');
    assert.equal(result.ok, false);
    assert.equal(result.line, 3);
    assert.equal(result.srcdoc, undefined);
  }
  assert.equal(renderExercise(initialHtml, 'h1 { font-size: 12px; padding: 0px }\np { font-size: 48px; margin: 40px }').ok, true);
});

test('first screen counts bytes across both fields, allowing exactly 16 KiB', () => {
  const css = initialCss + ' '.repeat(16 * 1024 - Buffer.byteLength(initialHtml + initialCss));
  assert.equal(renderExercise(initialHtml, css).ok, true);
  assert.equal(renderExercise(initialHtml, css + ' ').ok, false);
});
