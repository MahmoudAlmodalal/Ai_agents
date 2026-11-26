import { test, expect } from '@playwright/test';

// Representative key pages across the app's page types.
const PAGES: { path: string; name: string }[] = [
  { path: '/', name: 'home' },
  { path: '/start', name: 'start' },
  { path: '/learn', name: 'learn-index' },
  { path: '/learn/project-idea-mvp', name: 'topic' },
  { path: '/learn/backend-to-production', name: 'session' },
  { path: '/learn/idea-to-documented-plan', name: 'session-idea' },
  { path: '/prompts', name: 'prompts' },
  { path: '/prompts/prompt-01-grill-me-product-discovery', name: 'prompt-detail' },
  { path: '/dashboard', name: 'dashboard' },
  { path: '/tools', name: 'tools' },
  { path: '/glossary', name: 'glossary' },
  { path: '/faq', name: 'faq' },
  { path: '/cheatsheet', name: 'cheatsheet' },
  { path: '/saved', name: 'saved' },
  { path: '/about', name: 'about' },
  { path: '/templates', name: 'templates' },
  { path: '/diagrams', name: 'diagrams' },
  { path: '/borrowhub', name: 'borrowhub' },
  { path: '/models', name: 'models' },
  { path: '/roadmap', name: 'roadmap' },
];

for (const { path, name } of PAGES) {
  test.describe(`a11y: ${name} (${path})`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(path, { waitUntil: 'networkidle' });
    });

    test('has exactly one main landmark', async ({ page }) => {
      await expect(page.getByRole('main')).toHaveCount(1);
    });

    test('has exactly one h1', async ({ page }) => {
      await expect(page.locator('h1')).toHaveCount(1);
    });

    test('heading levels do not skip', async ({ page }) => {
      const skips = await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5,h6'));
        const problems: string[] = [];
        let prev = 0;
        for (const h of headings) {
          const level = Number(h.tagName[1]);
          if (prev > 0 && level > prev + 1) {
            problems.push(`${h.tagName} after h${prev}: "${(h.textContent ?? '').trim().slice(0, 60)}"`);
          }
          prev = level;
        }
        return problems;
      });
      expect(skips, `heading skips on ${path}`).toEqual([]);
    });

    test('images have alt text', async ({ page }) => {
      const missing = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img'))
          .filter(img => !img.hasAttribute('alt'))
          .map(img => img.getAttribute('src') ?? '(no src)')
      );
      expect(missing, `images without alt on ${path}`).toEqual([]);
    });

    test('interactive controls have accessible names', async ({ page }) => {
      const unnamed = await page.evaluate(() => {
        const problems: string[] = [];
        // Form fields are covered by the label test; here only buttons and links.
        const controls = Array.from(document.querySelectorAll('button, a[href], [role="button"]'));
        for (const el of controls) {
          if (el.getAttribute('aria-hidden') === 'true') continue;
          const style = window.getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') continue;
          const name = (
            el.getAttribute('aria-label') ??
            el.getAttribute('aria-labelledby') ??
            el.getAttribute('title') ??
            (el as HTMLInputElement).placeholder ??
            el.textContent ??
            ''
          ).trim();
          if (!name) {
            problems.push(`<${el.tagName.toLowerCase()}> class="${(el.getAttribute('class') ?? '').slice(0, 60)}"`);
          }
        }
        return problems;
      });
      expect(unnamed, `unnamed controls on ${path}`).toEqual([]);
    });

    test('form fields have labels', async ({ page }) => {
      const unlabeled = await page.evaluate(() => {
        const problems: string[] = [];
        const fields = Array.from(document.querySelectorAll('input:not([type="hidden"]):not([type="submit"]):not([type="button"]), select, textarea'));
        for (const el of fields) {
          const id = el.getAttribute('id');
          const hasLabel =
            el.getAttribute('aria-label') ||
            el.getAttribute('aria-labelledby') ||
            (id && document.querySelector(`label[for="${id}"]`)) ||
            el.closest('label');
          if (!hasLabel) {
            problems.push(`<${el.tagName.toLowerCase()} type="${el.getAttribute('type') ?? ''}" id="${id ?? ''}">`);
          }
        }
        return problems;
      });
      expect(unlabeled, `unlabeled fields on ${path}`).toEqual([]);
    });
  });
}
