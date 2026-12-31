import { expect, test } from '@playwright/test';
import { observeWorkerReadiness } from './support/worker-readiness';

for (const mode of ['document', 'dependency'] as const) test('a stalled optional home '+mode+' does not block the required saved reader', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const observed = observeWorkerReadiness(page, origin);
  let entered = false;
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await context.route(url => url.origin === origin && (mode === 'document' ? url.pathname === '/' : /\/_next\/static\/chunks\/app\/page(?:-[a-f0-9]+)?\.js$/.test(url.pathname)), async route => {
    if (!route.request().serviceWorker()) {
      await route.continue();
      return;
    }
    entered = true;
    await gate;
    await route.abort().catch(() => {});
  });
  try {
    await page.goto('/learn/ai-coding-agent#agent-test-contract-proof');
    await expect.poll(() => entered, { timeout: 20000 }).toBe(true);
    await observed.wait(12000);
    expect(entered).toBe(true);
    expect(await page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
    const shell = await page.evaluate(async () => {
      const index = await caches.open('ai-agents-shell-index-v2');
      const pointer = await (await index.match('/__ai_agents_offline_v2__/shell-active'))!.json();
      const cache = await caches.open(pointer.cacheName);
      const manifest = await (await cache.match('/__ai_agents_offline_v2__/shell/' + pointer.bundleId + '/manifest.json'))!.json();
      return {
        routes: manifest.routes,
        saved: Boolean(await cache.match('/saved')),
        home: Boolean(await cache.match('/')),
      };
    });
    expect(shell).toEqual({ routes: ['/saved'], saved: true, home: false });
    await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
    await expect(page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })).toBeVisible({timeout:90000});
    const fresh=await context.newPage();
    const cdp=await context.newCDPSession(fresh);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
    await context.setOffline(true);
    expect((await fresh.goto('/saved#saved-lesson-ai-coding-agent'))?.fromServiceWorker()).toBe(true);
    await expect(fresh.locator('#saved-lesson-ai-coding-agent')).toBeVisible();
  } finally {
    release();
    await context.unrouteAll({ behavior: 'wait' });
  }
});

test('a failed required saved document does not publish a ready shell', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  let rejected = false;
  await context.route(url => url.origin === origin && url.pathname === '/saved', async route => {
    if (!route.request().serviceWorker()) {
      await route.continue();
      return;
    }
    rejected = true;
    await route.fulfill({ status: 503, body: 'synthetic required shell failure' });
  });
  try {
    await page.goto('/learn/ai-coding-agent#agent-test-contract-proof');
    await expect.poll(() => rejected, { timeout: 20000 }).toBe(true);
    await expect.poll(() => page.evaluate(async () => {
      const registration = await navigator.serviceWorker.getRegistration('/');
      const names = await caches.keys();
      const index = await caches.open('ai-agents-shell-index-v2');
      return {
        controlled: Boolean(navigator.serviceWorker.controller),
        installing: Boolean(registration?.installing),
        active: Boolean(registration?.active),
        published: Boolean(await index.match('/__ai_agents_offline_v2__/shell-active')),
        partial: names.some(name => name.startsWith('ai-agents-shell-stage-v2-') || name.startsWith('ai-agents-shell-bundle-v2-')),
      };
    }), { timeout: 15000 }).toEqual({
      controlled: false, installing: false, active: false, published: false, partial: false,
    });
  } finally {
    await context.unrouteAll({ behavior: 'wait' });
  }
});

test('cold shell caches the shared saved and home graph once and retains every asset', async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const observed = observeWorkerReadiness(page, origin);
  const requested = new Map<string, number>();
  context.on('request', request => {
    const url = request.url();
    if (request.serviceWorker() && new URL(url).origin === origin) {
      requested.set(url, (requested.get(url) ?? 0) + 1);
    }
  });
  await page.goto('/learn/ai-coding-agent#agent-test-contract-proof');
  await observed.wait();
  const shell = await page.evaluate(async () => {
    const index = await caches.open('ai-agents-shell-index-v2');
    const pointer = await (await index.match('/__ai_agents_offline_v2__/shell-active'))!.json();
    const cache = await caches.open(pointer.cacheName);
    const manifest = await (await cache.match('/__ai_agents_offline_v2__/shell/' + pointer.bundleId + '/manifest.json'))!.json();
    const assets = manifest.assets as string[];
    const missing = (await Promise.all(assets.map(async url => await cache.match(url) ? null : url))).filter(Boolean);
    return { routes: manifest.routes, assets, missing };
  });
  expect(shell.routes).toEqual(['/saved', '/']);
  expect(shell.assets.length).toBeGreaterThan(0);
  expect(shell.missing).toEqual([]);
  // Request counts are for worker-owned fetches in this fresh installation,
  // not the initial reader's own normal network requests.
  const repeatedOrMissing = shell.assets.filter(url => requested.get(url) !== 1);
  expect(repeatedOrMissing.map(url => ({ path: new URL(url).pathname, count: requested.get(url) ?? 0 }))).toEqual([]);
  await context.setOffline(true);
  for (const path of ['/saved', '/']) {
    const fresh = await context.newPage();
    const cdp = await context.newCDPSession(fresh);
    await cdp.send('Network.enable');
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
    expect((await fresh.goto(path))?.fromServiceWorker()).toBe(true);
    await expect(fresh.getByRole('heading', { level: 1 })).toBeVisible();
    await fresh.close();
  }
});
