import { chromium } from '@playwright/test';
const b = await chromium.launch();
const pg = await (await b.newContext()).newPage();
await pg.goto('http://127.0.0.1:3100/learn/mermaid-syntax', { waitUntil: 'networkidle' });
await pg.waitForTimeout(6000);
const out = await pg.evaluate(() => {
  const section = document.querySelector('section[aria-label="المخطط الهندسي التفاعلي"]');
  const svg = section?.querySelector('svg');
  if (!svg) return 'no svg';
  const fo = svg.querySelector('foreignObject');
  const label = svg.querySelector('.nodeLabel, .label');
  const sample = fo ? fo.outerHTML.slice(0, 500) : (label ? label.outerHTML.slice(0,300) : 'none');
  const computed = fo ? getComputedStyle(fo.querySelector('span,div,p') || fo).color : null;
  return JSON.stringify({ hasForeignObject: !!fo, computedColor: computed, sample }, null, 1);
});
console.log(out);
await b.close();
