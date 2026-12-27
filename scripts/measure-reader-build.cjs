#!/usr/bin/env node
const { readFileSync } = require('node:fs');
const { resolve, relative, isAbsolute, join } = require('node:path');
const { gzipSync } = require('node:zlib');

const ROUTES = ['', 'learn/project-idea-mvp', 'learn/user-flow-modeling', 'learn/project-portfolio-entry', 'learn/diagram-lab', 'saved', 'dashboard'];

// Distinct public catalog prose from separate labs. The full directory should
// not be shipped in initial JS just to read a lesson or a saved reading place.
// The HTML of the selected lesson and the on-demand archive module may contain it.
const LAB_CATALOG_MARKERS = [
  'اختَر ادعاء أداء لمشروعك',
  'إذا اخترت Compose، راجع تعريفًا تدريبيًا موثوقًا',
  'اختَر رحلة رفض واحدة في مشروعك',
];
// Distinct prose from the production catalog (not lookup titles).
const PRODUCTION_CATALOG_MARKERS = [
  'افترض حدوث تأخير بعد إصدار تجريبي لمشروعك',
  'النسخة الاحتياطية وحدها لا تكفي',
  'اكتب README يوضح التشغيل والمعمارية والاختبارات والقيود',
];
const GUARDED_ROUTES = new Set(['learn/project-idea-mvp', 'learn/user-flow-modeling', 'learn/project-portfolio-entry', 'saved', 'dashboard']);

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
  const catalogMarkers = new Set();
  const productionMarkers = new Set();
  let motionFiles = 0;
  for (const url of urls) {
    const file = resolve(next, decodeURIComponent(url.slice('/_next/'.length)));
    const where = relative(chunks, file);
    if (isAbsolute(where) || where === '..' || where.startsWith('../') || where.startsWith('..\\')) {
      throw new Error('Initial script is outside the build chunks directory.');
    }
    const script = readFileSync(file);
    javascript += script.byteLength;
    javascriptGzip += gzipSync(script).byteLength;
    if (script.includes(Buffer.from("MotionValue"))) motionFiles += 1;
    for (const marker of PRODUCTION_CATALOG_MARKERS) {
      if (script.includes(Buffer.from(marker, 'utf8'))) productionMarkers.add(marker);
    }
    for (const marker of LAB_CATALOG_MARKERS) {
      if (script.includes(Buffer.from(marker, 'utf8'))) catalogMarkers.add(marker);
    }
  }
  return {
    route: '/' + route,
    scripts: urls.size,
    'JS bytes': javascript,
    'JS gzip estimate': javascriptGzip,
    'HTML gzip estimate': gzipSync(html).byteLength,
    'lab catalog markers in JS': catalogMarkers.size,
    'MotionValue in JS files': motionFiles,
    'production catalog markers in JS': productionMarkers.size,
  };
}

const args = process.argv.slice(2);
const check = args.includes('--check-no-lab-catalog');
const checkHomeMotion = args.includes('--check-home-no-motion');
const checkProduction = args.includes('--check-no-production-catalog');
const roots = args.filter(arg => !['--check-no-lab-catalog', '--check-home-no-motion', '--check-no-production-catalog'].includes(arg));
try {
  for (const root of roots.length ? roots : ['.']) {
    console.log('Production build: ' + resolve(root));
    const measurements = ROUTES.map(route => measure(root, route));
    console.table(measurements);
    if (check && measurements.some(row => GUARDED_ROUTES.has(row.route.slice(1)) && row['lab catalog markers in JS'] > 0)) {
      throw new Error('Initial JavaScript contains local lab catalog prose on a guarded route.');
    }
    if (checkProduction && measurements.some(row => row['production catalog markers in JS'] > 0)) {
      throw new Error('Initial JavaScript contains production lesson prose; pass compact public lookup metadata instead.');
    }
    if (checkHomeMotion && measurements.some(row => row.route === '/' && row['MotionValue in JS files'] > 0)) {
      throw new Error('Initial home JavaScript includes the motion runtime marker; keep preview animation in the deferred module.');
    }
  }
} catch (error) {
  console.error('Run a production build in each supplied directory first. ' + error.message);
  process.exitCode = 1;
}
