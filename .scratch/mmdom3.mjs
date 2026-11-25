import { chromium } from '@playwright/test';
const b = await chromium.launch();
const pg = await (await b.newContext()).newPage();
await pg.goto('http://127.0.0.1:3100/learn/mermaid-syntax', { waitUntil: 'networkidle' });
await pg.waitForTimeout(6000);
const out = await pg.evaluate(() => {
  const svg = Array.from(document.querySelectorAll('svg')).find(s => !(s.getAttribute('class') || '').includes('lucide') && s.querySelector('text, foreignObject'));
  if (!svg) return 'no mermaid svg';
  const texts = Array.from(svg.querySelectorAll('text')).slice(0, 5).map(t => ({ fillAttr: t.getAttribute('fill'), style: (t.getAttribute('style') || '').slice(0, 80), computed: getComputedStyle(t).fill, text: (t.textContent || '').trim().slice(0, 25) }));
  const fos = Array.from(svg.querySelectorAll('foreignObject')).slice(0, 2).map(fo => {
    const inner = fo.querySelector('span, div');
    return { innerStyle: (inner?.getAttribute('style') || '').slice(0, 120), computed: inner ? getComputedStyle(inner).color : null, text: (fo.textContent || '').trim().slice(0, 25) };
  });
  return JSON.stringify({ textCount: svg.querySelectorAll('text').length, foCount: svg.querySelectorAll('foreignObject').length, texts, fos }, null, 1);
});
console.log(out);
await b.close();
