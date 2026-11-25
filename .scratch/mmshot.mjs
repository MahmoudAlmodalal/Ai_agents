import { chromium } from '@playwright/test';
const b = await chromium.launch();
for (const dark of [false, true]) {
  const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 }, colorScheme: dark ? 'dark' : 'light' })).newPage();
  if (dark) await pg.addInitScript(() => { try { localStorage.setItem('theme', 'dark'); } catch {} });
  await pg.goto('http://127.0.0.1:3100/learn/mermaid-syntax', { waitUntil: 'networkidle' });
  await pg.waitForTimeout(6000);
  if (dark) await pg.evaluate(() => { document.documentElement.classList.add('dark'); window.dispatchEvent(new Event('storage')); });
  await pg.waitForTimeout(2500);
  await pg.evaluate(() => document.querySelector('section[aria-label="المخطط الهندسي التفاعلي"]')?.scrollIntoView({ block: 'center' }));
  await pg.waitForTimeout(600);
  const labelColors = await pg.evaluate(() => {
    const svg = Array.from(document.querySelectorAll('svg')).find(s => !(s.getAttribute('class') || '').includes('lucide') && (s.querySelector('text') || s.querySelector('foreignObject')));
    if (!svg) return 'none';
    return Array.from(svg.querySelectorAll('text')).slice(0, 6).map(t => ({ fill: getComputedStyle(t).fill, text: (t.textContent || '').trim().slice(0, 18) }));
  });
  console.log(dark ? 'DARK' : 'LIGHT', JSON.stringify(labelColors));
  await pg.screenshot({ path: `/home/sandbox/shots/mermaid-${dark ? 'dark' : 'light'}-fixed.png` });
  await pg.close();
}
await b.close();
