import { test, expect } from '@playwright/test';

/* Console health sweep: the main pages must load without console errors or
 * unhandled page errors (hydration failures, missing resources, client
 * exceptions) in either theme. */

const PAGES = [
  '/',
  '/about',
  '/borrowhub',
  '/cheatsheet',
  '/diagrams',
  '/faq',
  '/glossary',
  '/learn',
  '/models',
  '/prompts',
  '/start',
  '/templates',
  '/tools',
  '/saved',
  '/dashboard',
  '/learn/project-idea-mvp',
  '/learn/diagram-lab',
  '/prompts/prompt-01-grill-me-product-discovery',
];

for (const theme of ['light', 'dark'] as const) {
  test(`main pages load without console errors (${theme} theme)`, async ({ page }) => {
    await page.addInitScript((value) => localStorage.setItem('theme', value), theme);
    const failures: string[] = [];
    for (const path of PAGES) {
      const errors: string[] = [];
      const onConsole = (msg: import('@playwright/test').ConsoleMessage) => {
        if (msg.type() === 'error') errors.push(msg.text());
      };
      const onPageError = (error: Error) => errors.push(`pageerror: ${error.message}`);
      page.on('console', onConsole);
      page.on('pageerror', onPageError);
      await page.goto(path, { waitUntil: 'networkidle' });
      page.off('console', onConsole);
      page.off('pageerror', onPageError);
      for (const error of errors) failures.push(`${path}: ${error}`);
    }
    expect(failures, 'pages must load without console errors').toEqual([]);
  });
}
