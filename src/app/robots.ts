import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/src/lib/siteUrl';
import { buildSitemapUrl } from '@/src/lib/sitemapEntries';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: buildSitemapUrl(getSiteUrl()),
  };
}
