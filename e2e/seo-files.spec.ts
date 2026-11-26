import { test, expect } from '@playwright/test';

test.describe('SEO support files', () => {
  test('robots.txt allows crawling and references the sitemap', async ({ request }) => {
    const response = await request.get('/robots.txt');
    expect(response.ok()).toBe(true);
    const body = await response.text();
    expect(body).toContain('Allow: /');
    expect(body).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/);
  });

  test('PNG icons and apple touch icon are served for platforms without SVG support', async ({ request }) => {
    for (const path of ['/icon-192.png', '/icon-512.png', '/apple-touch-icon.png']) {
      const response = await request.get(path);
      expect(response.ok(), `${path} must be served`).toBe(true);
      expect(response.headers()['content-type']).toContain('image/png');
    }
    const manifest = await (await request.get('/manifest.webmanifest')).json();
    const iconSrcs = manifest.icons.map((icon: { src: string }) => icon.src);
    expect(iconSrcs).toContain('/icon-192.png');
    expect(iconSrcs).toContain('/icon-512.png');
    const home = await (await request.get('/')).text();
    expect(home).toContain('rel="apple-touch-icon"');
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
