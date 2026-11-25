import { chromium } from '@playwright/test';
const b = await chromium.launch();
const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
for (const slug of ['conceptual-domain-model', 'user-flow-modeling', 'erd-database-design']) {
  await pg.goto('http://127.0.0.1:3100/learn/' + slug, { waitUntil: 'networkidle' });
  await pg.waitForTimeout(5000);
  const r = await pg.evaluate(() => {
    const svg = Array.from(document.querySelectorAll('svg')).find(s => !(s.getAttribute('class') || '').includes('lucide') && s.querySelectorAll('text').length > 3);
    if (!svg) return { found: false };
    const fills = [...new Set(Array.from(svg.querySelectorAll('text')).map(t => getComputedStyle(t).fill))];
    return { found: true, texts: svg.querySelectorAll('text').length, fills };
  });
  console.log(slug, JSON.stringify(r));
}
await pg.goto('http://127.0.0.1:3100/learn/diagram-lab', { waitUntil: 'networkidle' });
await pg.waitForTimeout(6000);
await pg.evaluate(() => document.querySelector('svg:not(.lucide)')?.scrollIntoView({ block: 'center' }));
await pg.waitForTimeout(500);
await pg.screenshot({ path: '/home/sandbox/shots/diagram-lab-light-fixed.png' });
console.log('diagram-lab shot saved');
await b.close();
