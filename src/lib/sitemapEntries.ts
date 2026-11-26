/* =========================================================================
 * Sitemap entries. Lists only canonical, indexable teaching content:
 * canonical topic slugs (never legacy ids or aliases, which redirect),
 * prompt library slugs, session routes and the public static pages.
 * Redirect routes (/roadmap itself, /roadmap/[number], /lectures/04-pending)
 * are excluded, and so are the personal local-state screens /saved and
 * /dashboard: they render visitor-specific browser data, not public content.
 * ========================================================================= */

import { getAllTopics } from './topicRegistry.ts';
import { PROMPT_LIBRARY } from './promptLibrary.ts';

export const SITEMAP_STATIC_ROUTES: readonly string[] = [
  '/',
  '/about',
  '/borrowhub',
  '/cheatsheet',
  '/diagrams',
  '/faq',
  '/glossary',
  '/learn',
  '/learn/backend-to-production',
  '/learn/diagram-lab',
  '/learn/idea-to-documented-plan',
  '/learn/stitch-to-frontend',
  '/models',
  '/prompts',
  '/start',
  '/templates',
  '/tools',
];

export interface SitemapEntry {
  url: string;
}

export function buildSitemapEntries(baseUrl: string): SitemapEntry[] {
  const base = baseUrl.replace(/\/+$/, '');
  const paths = [
    ...SITEMAP_STATIC_ROUTES,
    ...getAllTopics().map((topic) => `/learn/${topic.slug}`),
    ...PROMPT_LIBRARY.map((prompt) => `/prompts/${prompt.slug}`),
  ];
  return Array.from(new Set(paths)).map((path) => ({ url: `${base}${path}` }));
}

export function buildSitemapUrl(baseUrl: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/sitemap.xml`;
}
