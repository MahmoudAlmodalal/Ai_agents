import { chromium } from '@playwright/test';
const b = await chromium.launch();
const pg = await (await b.newContext()).newPage();
await pg.goto('http://127.0.0.1:3100/learn/mermaid-syntax', { waitUntil: 'networkidle' });
await pg.waitForTimeout(6000);
const out = await pg.evaluate(() => {
  const section = document.querySelector('section[aria-label="المخطط الهندسي التفاعلي"]');
  const svg = section?.querySelector('svg');
  if (!svg) return 'no svg';
  const textEls = Array.from(svg.querySelectorAll('text')).slice(0, 4).map(t => ({ fill: t.getAttribute('fill'), style: t.getAttribute('style'), computed: getComputedStyle(t).fill, cls: t.getAttribute('class'), parentCls: t.parentElement?.getAttribute('class'), text: t.textContent?.slice(0, 20) }));
  const spans = Array.from(svg.querySelectorAll('span')).slice(0, 3).map(s => ({ cls: s.getAttribute('class'), style: s.getAttribute('style'), computed: getComputedStyle(s).color, text: s.textContent?.slice(0, 20) }));
  return JSON.stringify({ svgCls: svg.getAttribute('class'), textCount: svg.querySelectorAll('text').length, spanCount: svg.querySelectorAll('span').length, textEls, spans }, null, 1);
});
console.log(out);
await b.close();
