/* =========================================================================
 * Deployed-origin resolution shared by metadata (layout), sitemap and robots.
 * NEXT_PUBLIC_SITE_URL first, then Vercel's VERCEL_URL, then localhost for
 * local/test builds. RELEASE PREREQUISITE: run `npm run check:site-url`
 * against the deploy environment before publishing; it fails unless a real
 * public origin is configured (see .env.example).
 * ========================================================================= */

export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
  );
}
