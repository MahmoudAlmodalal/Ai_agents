import { chromium } from '@playwright/test';
const b = await chromium.launch();
const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = [];
pg.on('pageerror', e => errs.push(String(e).slice(0,150)));
await pg.goto('http://127.0.0.1:3100/learn/mermaid-syntax', { waitUntil: 'networkidle' });
await pg.waitForTimeout(6000);
const info = await pg.evaluate(() => {
  const section = document.querySelector('section[aria-label="المخطط الهندسي التفاعلي"]');
  const svg = section?.querySelector('svg');
  return { hasSection: !!section, hasSvg: !!svg, svgH: svg ? Math.round(svg.getBoundingClientRect().height) : 0, errorText: section?.textContent?.includes('فشل') ?? false };
});
console.log(JSON.stringify(info), 'pageerrors=' + (errs.join('|') || 'none'));
if (info.hasSvg) {
  await pg.evaluate(() => document.querySelector('section[aria-label="المخطط الهندسي التفاعلي"]')?.scrollIntoView({ block: 'center' }));
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: '/home/sandbox/shots/mermaid-topic-after-lazy.png' });
  console.log('screenshot saved');
}
await b.close();
