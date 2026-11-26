import test from 'node:test';
import assert from 'node:assert/strict';
import { SITEMAP_STATIC_ROUTES, buildSitemapEntries, buildSitemapUrl } from './sitemapEntries';
import { getAllTopics, getAllTopicSlugs } from './topicRegistry.ts';
import { PROMPT_LIBRARY } from './promptLibrary.ts';

const BASE = 'https://learning.example';

test('sitemap lists every canonical topic exactly once', () => {
  const urls = buildSitemapEntries(BASE).map((entry) => entry.url);
  for (const topic of getAllTopics()) {
    const expected = `${BASE}/learn/${topic.slug}`;
    assert.equal(urls.filter((url) => url === expected).length, 1, `missing or duplicated ${expected}`);
  }
});

test('sitemap never lists legacy ids or aliases, which redirect', () => {
  const canonical = new Set(getAllTopics().map((topic) => topic.slug));
  const redirecting = getAllTopicSlugs().filter((slug) => !canonical.has(slug));
  assert.ok(redirecting.length > 0, 'precondition: the site has legacy/alias topic routes');
  const urls = new Set(buildSitemapEntries(BASE).map((entry) => entry.url));
  for (const slug of redirecting) {
    assert.ok(!urls.has(`${BASE}/learn/${slug}`), `redirecting slug must stay out of the sitemap: ${slug}`);
  }
});

test('sitemap lists every prompt library record and every static route', () => {
  const urls = buildSitemapEntries(BASE).map((entry) => entry.url);
  for (const prompt of PROMPT_LIBRARY) {
    assert.ok(urls.includes(`${BASE}/prompts/${prompt.slug}`), `missing prompt ${prompt.slug}`);
  }
  for (const route of SITEMAP_STATIC_ROUTES) {
    assert.ok(urls.includes(`${BASE}${route}`), `missing static route ${route}`);
  }
});

test('sitemap contains no duplicates and no redirect-only legacy routes', () => {
  const urls = buildSitemapEntries(BASE).map((entry) => entry.url);
  assert.equal(new Set(urls).size, urls.length);
  assert.ok(!urls.some((url) => /\/roadmap(\/\d+)?$/.test(url)), '/roadmap and its number pages redirect');
  assert.ok(!urls.some((url) => url.includes('/lectures/')), 'legacy lecture route redirects');
});

test('personal local-state screens stay out of the sitemap', () => {
  const urls = new Set(buildSitemapEntries(BASE).map((entry) => entry.url));
  assert.ok(!urls.has(`${BASE}/saved`), '/saved renders visitor-specific browser data');
  assert.ok(!urls.has(`${BASE}/dashboard`), '/dashboard renders visitor-specific browser data');
});

test('entries are absolute URLs on the configured origin, tolerating a trailing slash', () => {
  const entries = buildSitemapEntries('https://learning.example/');
  assert.ok(entries.length > 0);
  for (const entry of entries) {
    assert.ok(entry.url.startsWith(`${BASE}/`), `entry must be absolute on the origin: ${entry.url}`);
  }
});

test('robots sitemap reference points at /sitemap.xml on the same origin', () => {
  assert.equal(buildSitemapUrl(BASE), `${BASE}/sitemap.xml`);
  assert.equal(buildSitemapUrl(`${BASE}/`), `${BASE}/sitemap.xml`);
});
