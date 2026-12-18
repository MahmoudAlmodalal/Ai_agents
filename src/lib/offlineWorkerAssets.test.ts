import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { runInNewContext } from 'node:vm';

function workerAssetScanner() {
  const origin = 'http://localhost:3000';
  const worker = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
  const scan = runInNewContext(`${worker}\nassetsFromJavaScript;`, {
    URL,
    self: { addEventListener() {}, location: new URL(origin) },
  }) as (source: string, from: string) => Set<string>;
  return { origin, scan };
}

test('the offline worker ignores compiled navigation links without dropping real static assets', () => {
  const { origin, scan } = workerAssetScanner();
  const contents = [
    // Webpack's emitted string opens a template link before concatenation.
    `'<a href="../'.concat(topicSlug,'/lesson.html">next</a>')`,
    `'<script src="./helper.js"></script>'`,
    `const chart = "static/chunks/255.chart.css";`,
    `'<img src="/_next/static/media/readme.svg">'`,
    `'<a href="/_next/static/chunks/">folder</a>'`,
    `'<a href="index.html">archive index</a>'`,
    `'<a href="./resources/availability-manifest.json">archive manifest</a>'`,
    `'<script src="/_next/static/chunks/data.json"></script>'`,
    `'<a href=")//templates">compiled pattern</a>'`,
  ].join(';');
  assert.deepEqual([...scan(contents, origin + '/_next/static/chunks/4445.archive.js')].sort(), [
    '/_next/static/chunks/255.chart.css',
    '/_next/static/chunks/data.json',
    '/_next/static/chunks/helper.js',
    '/_next/static/media/readme.svg',
  ].map(path => origin + path));
});

test('shell reuse accepts only listed immutable hashed files of the expected type', async () => {
  const origin = 'http://localhost:3000';
  const worker = readFileSync(new URL('../../public/sw.js', import.meta.url), 'utf8');
  const read = runInNewContext(`${worker}\nreadReusableShellAsset;`, {
    URL,
    self: { addEventListener() {}, location: new URL(origin) },
  }) as (source: { assets: Set<string>; cache: { match(url: string): Promise<Response | undefined> } } | null, url: string) => Promise<Response | null>;

  const valid = origin + '/_next/static/chunks/webpack-0123456789abcdef.js';
  const css = origin + '/_next/static/css/1720aabbccddeeff.css';
  const versionedQuery = valid + '?old=true';
  const unhashed = origin + '/_next/static/chunks/page.js';
  const otherOrigin = 'https://example.test/_next/static/chunks/webpack-0123456789abcdef.js';
  const payload = origin + '/learn/user-flow-modeling';
  const source = {
    assets: new Set([valid, css, versionedQuery, unhashed, otherOrigin, payload]),
    cache: { match: async (url: string) => new Response('cached', { headers: {
      'cache-control': 'public, max-age=31536000, immutable',
      'content-type': url === css ? 'text/css; charset=utf-8' : 'application/javascript',
    } }) },
  };

  assert.equal(await (await read(source, valid))?.text(), 'cached');
  assert.equal(await (await read(source, css))?.text(), 'cached');
  for (const url of [versionedQuery, unhashed, otherOrigin, payload, origin + '/_next/static/chunks/other-0123456789abcdef.js']) {
    assert.equal(await read(source, url), null, url);
  }
  for (const response of [
    new Response('not immutable', { headers: { 'content-type': 'application/javascript' } }),
    new Response('not js', { headers: { 'cache-control': 'immutable', 'content-type': 'text/html' } }),
    new Response('unavailable', { status: 503, headers: { 'cache-control': 'immutable', 'content-type': 'application/javascript' } }),
    undefined,
  ]) {
    assert.equal(await read({ ...source, cache: { match: async () => response } }, valid), null);
  }
  assert.equal(await read({ ...source, cache: { match: async () => { throw new Error('cache unavailable'); } } }, valid), null);
});
