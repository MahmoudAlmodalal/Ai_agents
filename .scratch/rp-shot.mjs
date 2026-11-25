import { chromium } from '@playwright/test';
const b = await chromium.launch();
const pg = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
await pg.goto('http://127.0.0.1:3100/learn/mermaid-syntax', { waitUntil: 'networkidle' });
await pg.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight * 0.45));
await pg.waitForTimeout(1200);
await pg.screenshot({ path: '/home/sandbox/shots/reading-progress-390.png' });
await b.close();
