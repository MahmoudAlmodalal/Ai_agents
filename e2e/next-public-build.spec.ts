import { expect, test } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { once } from 'node:events';

const route = '/learn/vercel-frontend-deployment';
const id = 'next-public-build-proof';
const title = 'مختبر Next.js: غيّرت متغير البيئة، ليش المتصفح لسه شايف القديم؟';

for (const javaScriptEnabled of [true, false]) {
  test(`public build variable reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').first().textContent();
      expect(source).toContain('setSeen(process.env.NEXT_PUBLIC_LAB_TARGET');
      await expect(lab.locator('pre code').last()).toContainText('NEXT_PUBLIC_LAB_TARGET=preview-v2 npm run build');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('ليست قيمة أمر التشغيل');
      await expect(lab.locator('details')).toContainText('لا يثبت أن كل متغيرات خادم Next.js تُحسَم وقت البناء');
      await expect(lab).toContainText('تشغيل Next محليًا ليس نشرًا على Vercel');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ صفحة فحص قيمة البناء' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

async function freeLoopbackPort(): Promise<number> {
  const listener = createServer();
  listener.listen(0, '127.0.0.1');
  await once(listener, 'listening');
  const address = listener.address();
  if (!address || typeof address === 'string') throw new Error('No TCP address');
  const port = address.port;
  await new Promise<void>((resolveClose, reject) => listener.close(err => err ? reject(err) : resolveClose()));
  return port;
}

test('build exact downloaded Next client twice and read the browser value after each start', async ({ page, browser }) => {
  test.skip(process.env.AI_NEXT_BUILD_LAB !== '1', 'Opt in to two isolated Next production builds.');
  test.setTimeout(210000);
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').first().textContent();
  const root = mkdtempSync(join(tmpdir(), 'course-next-public-'));
  const modules = resolve(process.cwd(), 'node_modules');
  const next = join(modules, 'next', 'dist', 'bin', 'next');
  const dependencies = Object.fromEntries(['next','react','react-dom'].map(name => [
    name, JSON.parse(readFileSync(join(modules, name, 'package.json'), 'utf8')).version,
  ]));
  const environment = (value: string): NodeJS.ProcessEnv => ({
    PATH: process.env.PATH!, HOME: root, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1', NEXT_PUBLIC_LAB_TARGET: value,
  });
  try {
    const downloadLink = page.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: next-public-build-sources.zip', exact: true });
    const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
    expect(extracted.status, extracted.stderr).toBe(0);
    symlinkSync(modules, join(root, 'node_modules'), 'dir');
    writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, dependencies }));
    writeFileSync(join(root, 'next.config.mjs'), 'export default { experimental: { cpus: 2 } };\n');
    writeFileSync(join(root, 'app', 'layout.jsx'), 'export default function Layout({children}) { return <html lang="ar" dir="rtl"><body>{children}</body></html> }\n');
    expect(readFileSync(join(root, 'app', 'page.jsx'), 'utf8')).toBe(source);
    let previousBuildId: string | undefined;
    for (const value of ['preview-v1', 'preview-v2']) {
      const build = spawnSync(process.execPath, [next, 'build'], {
        cwd: root, env: environment(value), encoding: 'utf8', timeout: 75000,
      });
      expect(build.status, build.stdout + '\n' + build.stderr).toBe(0);
      const buildId = readFileSync(join(root, '.next', 'BUILD_ID'), 'utf8').trim();
      expect(buildId).toBeTruthy();
      expect(buildId).not.toBe(previousBuildId);
      previousBuildId = buildId;
      const port = await freeLoopbackPort();
      const url = 'http://127.0.0.1:' + port;
      const server = spawn(process.execPath, [next, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
        cwd: root, env: environment('preview-v2'), stdio: ['ignore','pipe','pipe'],
      });
      let logs = '';
      server.stdout.on('data', chunk => logs += String(chunk));
      server.stderr.on('data', chunk => logs += String(chunk));
      const exited = once(server, 'exit');
      const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
      try {
        await expect.poll(async () => {
          if (server.exitCode !== null) throw new Error(logs);
          try { return (await fetch(url)).status; } catch { return 0; }
        }, { timeout: 20000 }).toBe(200);
        const fixture = await context.newPage();
        await fixture.goto(url);
        await expect(fixture.getByRole('status')).toHaveText('Not checked');
        await fixture.getByRole('button', { name: 'اعرض قيمة المتصفح' }).press('Enter');
        await expect(fixture.getByRole('status')).toHaveText(value);
      } finally {
        await context.close();
        if (server.exitCode === null) server.kill('SIGTERM');
        let timer: ReturnType<typeof setTimeout> | undefined;
        try {
          await Promise.race([exited, new Promise<void>(resolveWait => {
            timer = setTimeout(resolveWait, 4000);
          })]);
        } finally { clearTimeout(timer); }
        if (server.exitCode === null && server.signalCode === null) {
          server.kill('SIGKILL');
          await exited;
        }
      }
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});
