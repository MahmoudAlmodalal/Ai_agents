import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/src/lib/siteUrl';
import { buildSitemapEntries } from '@/src/lib/sitemapEntries';

export default function sitemap(): MetadataRoute.Sitemap {
  return buildSitemapEntries(getSiteUrl());
}
