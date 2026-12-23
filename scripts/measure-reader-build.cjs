#!/usr/bin/env node
const { readFileSync } = require('node:fs');
const { resolve, relative, isAbsolute, join } = require('node:path');
const { gzipSync } = require('node:zlib');

const ROUTES = ['', 'learn/project-idea-mvp', 'learn/user-flow-modeling', 'learn/diagram-lab', 'saved', 'dashboard'];

function measure(root, route) {
  const next = resolve(root, '.next');
  const chunks = join(next, 'static/chunks');
  const html = readFileSync(join(next, 'server/app', (route || 'index') + '.html'));
  const urls = new Set(Array.from(
    html.toString('utf8').matchAll(/(?:src|href)="(\/_next\/static\/chunks\/[^"]+?\.js)"/g),
    match => match[1],
  ));
  if (!urls.size) throw new Error('No initial JavaScript references found in /' + route);
  let javascript = 0;
  let javascriptGzip = 0;
  for (const url of urls) {
    const file = resolve(next, decodeURIComponent(url.slice('/_next/'.length)));
    const where = relative(chunks, file);
    if (isAbsolute(where) || where === '..' || where.startsWith('../') || where.startsWith('..\\')) {
      throw new Error('Initial script is outside the build chunks directory.');
    }
    const script = readFileSync(file);
    javascript += script.byteLength;
    javascriptGzip += gzipSync(script).byteLength;
  }
  return {
    route: '/' + route,
    scripts: urls.size,
    'JS bytes': javascript,
    'JS gzip estimate': javascriptGzip,
    'HTML gzip estimate': gzipSync(html).byteLength,
  };
}

const roots = process.argv.slice(2);
try {
  for (const root of roots.length ? roots : ['.']) {
    console.log('Production build: ' + resolve(root));
    console.table(ROUTES.map(route => measure(root, route)));
  }
} catch (error) {
  console.error('Run a production build in each supplied directory first. ' + error.message);
  process.exitCode = 1;
}
