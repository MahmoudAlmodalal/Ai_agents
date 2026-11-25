import { chromium } from '@playwright/test';
const b = await chromium.launch();
const pg = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
await pg.goto('http://127.0.0.1:3100/learn/project-idea-mvp', { waitUntil: 'networkidle' });
await pg.waitForTimeout(5000);
const info = await pg.evaluate(() => {
  const svgs = Array.from(document.querySelectorAll('svg')).filter(s => s.getBoundingClientRect().height > 50);
  const big = svgs.map(s => ({ h: Math.round(s.getBoundingClientRect().height), top: Math.round(s.getBoundingClientRect().top + window.scrollY) }));
  return { count: svgs.length, big };
});
console.log('largeSvgs:', JSON.stringify(info));
if (info.big.length) {
  await pg.evaluate((top) => window.scrollTo(0, top - 200), info.big[0].top);
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: '/home/sandbox/shots/topic-diagram-scrolled.png' });
  console.log('screenshot saved');
}
await b.close();
