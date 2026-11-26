/* =========================================================================
 * Release prerequisite check: social-preview (OG/Twitter) image URLs are
 * absolute, so a deploy must have a real public origin configured before
 * publishing. Run against the deploy environment:
 *
 *   NEXT_PUBLIC_SITE_URL=https://your-domain.example npm run check:site-url
 *
 * Exits 0 when the origin is valid, 1 with an explicit reason otherwise.
 * ========================================================================= */

const raw =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined);

function fail(reason: string): never {
  console.error(`check:site-url FAILED: ${reason}`);
  console.error(
    'Set NEXT_PUBLIC_SITE_URL to the deployed origin (e.g. https://your-domain.example) before publishing; see .env.example.',
  );
  process.exit(1);
}

if (!raw) {
  fail('no origin configured (NEXT_PUBLIC_SITE_URL and VERCEL_URL are both unset)');
}

let url: URL;
try {
  url = new URL(raw);
} catch {
  fail(`unparseable origin: ${JSON.stringify(raw)}`);
}

if (url.protocol !== 'https:') {
  fail(`origin must use https, got ${url.protocol}// (${raw})`);
}
const host = url.hostname.toLowerCase();
if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') {
  fail(`origin points at a loopback host (${raw}), which social platforms cannot reach`);
}
if (url.username || url.password) {
  fail('origin must not contain credentials');
}
if (url.pathname !== '/' || url.search || url.hash) {
  fail(`origin must be a bare origin without path/query/fragment, got ${raw}`);
}

console.log(`check:site-url OK: social-preview URLs will resolve against ${url.origin}`);
