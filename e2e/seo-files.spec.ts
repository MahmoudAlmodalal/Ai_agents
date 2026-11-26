import { test, expect } from '@playwright/test';

test.describe('SEO support files', () => {
  test('robots.txt allows crawling and references the sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.ok()).toBe(true);
    const body = await response.text();
    expect(body).toContain('Allow: /');
    expect(body).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  });

  test('sitemap.xml lists canonical topics and no redirect routes', async ({ request }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('xml');
    const body = await response.text();
    // A canonical topic and a prompt page are present...
    expect(body).toContain('/learn/project-idea-mvp');
    expect(body).toContain('/prompts/prompt-01-grill-me-product-discovery');
    // ...while redirect-only routes stay out.
    expect(body).not.toMatch(/\/roadmap\/\d+</);
    expect(body).not.toContain('/lectures/04-pending');
    // Every entry is an absolute URL.
    const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    expect(locs.length).toBeGreaterThan(100);
    for (const loc of locs) expect(loc).toMatch(/^https?:\/\//);
  });
});
