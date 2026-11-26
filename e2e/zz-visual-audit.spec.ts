import { test } from '@playwright/test';

const pages = ['/', '/start', '/learn', '/learn/project-idea-mvp', '/learn/backend-to-production', '/learn/idea-to-documented-plan', '/prompts', '/prompts/prompt-01-grill-me-product-discovery', '/dashboard', '/tools', '/glossary', '/faq', '/cheatsheet', '/saved', '/about', '/roadmap', '/templates', '/diagrams', '/models', '/borrowhub'];

for (const w of [390, 1440]) {
  test.describe(`audit-${w}`, () => {
    for (const p of pages) {
      test(`${p} @${w}`, async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('pageerror', e => consoleErrors.push('PAGEERROR: ' + String(e).slice(0, 150)));
        await page.setViewportSize({ width: w, height: 900 });
        await page.goto(p, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        const h1 = await page.evaluate(() => document.querySelectorAll('h1').length);
        const name = (p === '/' ? 'home' : p.slice(1).replace(/\//g, '_')) + '-' + w;
        await page.screenshot({ path: `/home/sandbox/shots/${name}.png` });
        console.log(`AUDIT ${name} overflow=${overflow} h1=${h1} errors=${consoleErrors.length ? consoleErrors.join('|') : 'none'}`);
      });
    }
  });
}
