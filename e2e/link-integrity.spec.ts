import { test, expect } from '@playwright/test';

/* Link and anchor integrity over the SSR HTML of the main pages: every
 * internal href must resolve (redirect routes are not linked internally),
 * same-page anchors must have matching ids, and the /roadmap redirect must
 * land on an anchor that exists on /start. */

const SEED_PAGES = [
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
  '/learn/project-idea-mvp',
  '/prompts/prompt-01-grill-me-product-discovery',
];

const ASSET = /\.(png|svg|webmanifest|json|js|css|ico|xml)$/;

test.describe('internal link integrity', () => {
  test('every internal href on the main pages resolves', async ({ request }) => {
    const hrefs = new Set<string>();
    for (const path of SEED_PAGES) {
      const response = await request.get(path);
      expect(response.ok(), `seed page ${path} must load`).toBe(true);
      const html = await response.text();
      for (const match of html.matchAll(/href="(\/[^"#]*)[^"]*"/g)) {
        const url = match[1].replace(/\/$/, '') || '/';
        if (!ASSET.test(url)) hrefs.add(url);
      }
    }
    expect(hrefs.size).toBeGreaterThan(50);
    const broken: string[] = [];
    for (const url of hrefs) {
      const response = await request.get(url, { maxRedirects: 0 });
      if (response.status() !== 200) broken.push(`${response.status()} ${url}`);
    }
    expect(broken, 'internal links must resolve without redirects').toEqual([]);
  });

  test('same-page and cross-page anchors point at existing ids', async ({ request }) => {
    const crossPage = new Set<string>();
    for (const path of SEED_PAGES) {
      const html = await (await request.get(path)).text();
      const ids = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
      const missing = [...new Set([...html.matchAll(/href="#([^"]+)"/g)].map((m) => m[1]))].filter(
        (anchor) => !ids.has(anchor),
      );
      expect(missing, `${path} has anchors without targets`).toEqual([]);
      for (const match of html.matchAll(/href="(\/[^"#]*)#([^"]+)"/g)) {
        crossPage.add(`${match[1]}#${match[2]}`);
      }
    }
    // The /roadmap compatibility redirect must land on a real anchor.
    const redirect = await request.get('/roadmap', { maxRedirects: 0 });
    expect([307, 308]).toContain(redirect.status());
    const location = redirect.headers()['location'];
    expect(location).toBeTruthy();
    crossPage.add(new URL(location, 'http://localhost').pathname + '#' + location.split('#')[1]);

    const pageCache = new Map<string, string>();
    const missing: string[] = [];
    for (const target of crossPage) {
      const [path, anchor] = target.split('#');
      if (!pageCache.has(path)) pageCache.set(path, await (await request.get(path)).text());
      if (!pageCache.get(path)!.includes(`id="${anchor}"`)) missing.push(target);
    }
    expect(missing, 'cross-page anchors must have targets').toEqual([]);
  });
});
