import { chromium } from '@playwright/test';
const b = await chromium.launch();
const pg = await (await b.newContext()).newPage();
await pg.goto('http://127.0.0.1:3100/learn/mermaid-syntax', { waitUntil: 'networkidle' });
await pg.waitForTimeout(6000);
const out = await pg.evaluate(() => {
  const svgs = Array.from(document.querySelectorAll('svg')).filter(s => !(s.getAttribute('class') || '').includes('lucide'));
  const big = svgs.map(s => ({
    texts: s.querySelectorAll('text').length,
    fos: s.querySelectorAll('foreignObject').length,
    h: Math.round(s.getBoundingClientRect().height),
    firstTextFill: s.querySelector('text') ? getComputedStyle(s.querySelector('text')).fill : null,
    firstFoColor: s.querySelector('foreignObject span, foreignObject div') ? getComputedStyle(s.querySelector('foreignObject span, foreignObject div')).color : null,
  }));
  return JSON.stringify(big, null, 1);
});
console.log(out);
await b.close();
