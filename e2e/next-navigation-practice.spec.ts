import { expect, test } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { once } from 'node:events';

const lesson = '/learn/nextjs-app-router#next-navigation-state-example';
const one = '/learn/nextjs-navigation-practice/one';
const two = '/learn/nextjs-navigation-practice/two';
const files = [
  ['app/layout-lab/Counter.jsx', 'نسخ مكوّن العداد'],
  ['app/layout-lab/layout.jsx', 'نسخ التخطيط المشترك'],
  ['app/layout-lab/one/page.jsx', 'نسخ صفحة التنقل الأولى'],
  ['app/layout-lab/two/page.jsx', 'نسخ صفحة التنقل الثانية'],
] as const;

test('actual Next Link keeps the shared layout counter while a sibling page starts fresh', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(lesson);
  const example = page.getByRole('region', { name: 'مثال: أي عداد يبقى بعد التنقل بين الصفحات؟' });
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  const code = example.locator('.code-container');
  await expect(code).toHaveCount(files.length);
  for (const [i, [file, label]] of files.entries()) {
    await expect(code.nth(i).locator('.code-lang')).toHaveText(file);
    const source = await code.nth(i).locator('pre code').textContent();
    await code.nth(i).getByRole('button', { name: label }).press('Enter');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  }
  await example.getByRole('link', { name: 'افتح مختبر التنقل الفعلي (يحتاج اتصالًا)' }).press('Enter');
  await expect(page).toHaveURL(one);
  await expect(page.getByRole('heading', { name: 'الصفحة الأولى', exact: true })).toBeVisible();
  const layoutCount = page.getByRole('status', { name: 'عداد التخطيط' });
  const pageCount = page.getByRole('status', { name: 'عداد الصفحة' });
  const incrementLayout = page.getByRole('button', { name: 'زِد عداد التخطيط' });
  const incrementPage = page.getByRole('button', { name: 'زِد عداد الصفحة' });
  await expect(incrementLayout).toBeEnabled();
  await expect(incrementPage).toBeEnabled();
  await expect(layoutCount).toContainText('0');
  await expect(pageCount).toContainText('0');
  await incrementLayout.press('Enter');
  await incrementPage.press('Enter');
  await expect(layoutCount).toContainText('1');
  await expect(pageCount).toContainText('1');
  // A marker in the real document distinguishes client routing from reload.
  await page.evaluate(() => Reflect.set(window, 'practiceNavigationMarker', 'same-document'));
  const clientLink = page.getByRole('link', { name: 'افتح الصفحة الثانية باستخدام Link' });
  expect((await clientLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await clientLink.press('Enter');
  await expect(page).toHaveURL(two);
  await expect(page.getByRole('heading', { name: 'الصفحة الثانية', exact: true })).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, 'practiceNavigationMarker'))).toBe('same-document');
  await expect(layoutCount).toContainText('1');
  await expect(pageCount).toContainText('0');
  await incrementPage.press('Enter');
  await expect(pageCount).toContainText('1');
  const native = page.getByRole('link', { name: 'افتح الصفحة الأولى برابط HTML عادي' });
  await native.press('Enter');
  await expect(page).toHaveURL(one);
  await expect(page.getByRole('heading', { name: 'الصفحة الأولى', exact: true })).toBeVisible();
  await expect(incrementPage).toBeEnabled();
  expect(await page.evaluate(() => Reflect.get(window, 'practiceNavigationMarker'))).toBeUndefined();
  await expect(layoutCount).toContainText('0');
  await expect(pageCount).toContainText('0');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.getByRole('link', { name: 'ارجع للمثال المكتوب في درس Next.js' }).press('Enter');
  await expect(page).toHaveURL(lesson);
  await expect(page.locator('#next-navigation-state-example')).toBeFocused();
});

test('without JavaScript the navigation lab links work but the counters do not pretend to be active', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(one);
    await expect(page.getByRole('button', { name: 'زِد عداد التخطيط' })).toBeDisabled();
    await expect(page.getByRole('button', { name: 'زِد عداد الصفحة' })).toBeDisabled();
    await page.getByRole('link', { name: 'افتح الصفحة الثانية باستخدام Link' }).press('Enter');
    await expect(page).toHaveURL(two);
    await expect(page.getByRole('heading', { name: 'الصفحة الثانية', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'زِد عداد الصفحة' })).toBeDisabled();
    await page.getByRole('link', { name: 'افتح الصفحة الأولى برابط HTML عادي' }).press('Enter');
    await expect(page).toHaveURL(one);
    await page.getByRole('link', { name: 'ارجع للمثال المكتوب في درس Next.js' }).press('Enter');
    await expect(page).toHaveURL(lesson);
    const example = page.locator('#next-navigation-state-example').locator('..');
    await expect(example.locator('.code-container .code-lang')).toHaveText(files.map(([file]) => file));
    await expect(example).toContainText('لا تحذف ملفات مشروعك أو تستبدل تخطيطه');
    const answer = example.locator('summary');
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(example.locator('details ul')).toContainText('عداد التخطيط 1');
    await expect(example.locator('details ul')).toContainText('بدء العدادين من صفر');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the local navigation file map opens and returns to each exact file (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto(lesson);
      const example = page.locator('#next-navigation-state-example').locator('..');
      const map = example.getByRole('navigation', { name: 'خريطة ملفات مختبر التنقل' });
      await expect(map.getByRole('link')).toHaveCount(4);
      await expect(map).toContainText('لا ينشئ أو ينزّل ملفًا');
      for (const [i, key] of ['counter', 'layout', 'one', 'two'].entries()) {
        const [filename] = files[i];
        const link = map.getByRole('link', { name: filename, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).toHaveAttribute('href', '#next-layout-file-' + key);
        await link.press('Enter');
        await expect(page).toHaveURL(lesson.split('#')[0] + '#next-layout-file-' + key);
        const heading = page.locator('#next-layout-file-' + key);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect(heading).toContainText(filename);
        const block = heading.locator('xpath=following-sibling::div[contains(@class,"code-container")][1]');
        await expect(block.locator('.code-lang')).toHaveText(filename);
        const back = example.getByRole('link', { name: 'ارجع لنفس الملف في الخريطة: ' + filename, exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(lesson.split('#')[0] + '#next-layout-file-link-' + key);
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:nextjs-app-router'))).toBeNull();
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

test('four exact downloaded source files preserve layout state through a real local Next Link but not a document reload', async ({ page, browser }) => {
  test.skip(process.env.AI_NEXT_BUILD_LAB !== '1', 'Opt in to an isolated Next production build.');
  test.setTimeout(150000);
  await page.goto(lesson);
  const blocks = page.locator('#next-navigation-state-example').locator('..').locator('.code-container');
  await expect(blocks).toHaveCount(files.length);
  const root = mkdtempSync(join(tmpdir(), 'course-next-layout-lab-'));
  const modules = resolve(process.cwd(), 'node_modules');
  const next = join(modules, 'next', 'dist', 'bin', 'next');
  const dependencies = Object.fromEntries(['next', 'react', 'react-dom'].map(name => [
    name, JSON.parse(readFileSync(join(modules, name, 'package.json'), 'utf8')).version,
  ]));
  const env: NodeJS.ProcessEnv = { PATH: process.env.PATH!, HOME: root, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' };
  try {
    const downloadLink = page.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: next-layout-lab-sources.zip', exact: true });
    const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
    expect(extracted.status, extracted.stderr).toBe(0);
    symlinkSync(modules, join(root, 'node_modules'), 'dir');
    writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, dependencies }));
    writeFileSync(join(root, 'next.config.mjs'), 'export default { experimental: { cpus: 2 } };\n');
    writeFileSync(join(root, 'app', 'layout.jsx'), 'export default function Layout({children}) { return <html lang="ar" dir="rtl"><body>{children}</body></html> }\n');
    for (const [i, [file]] of files.entries()) {
      await expect(blocks.nth(i).locator('.code-lang')).toHaveText(file);
      const destination = join(root, file);
      expect(readFileSync(destination, 'utf8')).toBe(await blocks.nth(i).locator('pre code').textContent());
    }
    const build = spawnSync(process.execPath, [next, 'build'], { cwd: root, env, encoding: 'utf8', timeout: 75000 });
    expect(build.status, build.stdout + '\n' + build.stderr).toBe(0);
    const port = await freeLoopbackPort();
    const url = 'http://127.0.0.1:' + port;
    const server = spawn(process.execPath, [next, 'start', '--hostname', '127.0.0.1', '--port', String(port)], {
      cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'],
    });
    let logs = '';
    server.stdout.on('data', chunk => logs += String(chunk));
    server.stderr.on('data', chunk => logs += String(chunk));
    const exited = once(server, 'exit');
    const context = await browser.newContext({ viewport: { width: 320, height: 800 } });
    try {
      await expect.poll(async () => {
        if (server.exitCode !== null) throw new Error(logs);
        try { return (await fetch(url + '/layout-lab/one')).status; } catch { return 0; }
      }, { timeout: 20000 }).toBe(200);
      const fixture = await context.newPage();
      const documents: string[] = [];
      fixture.on('request', request => { if (request.resourceType() === 'document') documents.push(request.url()); });
      await fixture.goto(url + '/layout-lab/one');
      const layoutCount = fixture.getByRole('status', { name: 'عداد التخطيط' });
      const pageCount = fixture.getByRole('status', { name: 'عداد الصفحة' });
      const incrementLayout = fixture.getByRole('button', { name: 'زِد عداد التخطيط' });
      const incrementPage = fixture.getByRole('button', { name: 'زِد عداد الصفحة' });
      await expect(incrementLayout).toBeEnabled();
      await expect(incrementPage).toBeEnabled();
      await expect(layoutCount).toHaveText('0');
      await expect(pageCount).toHaveText('0');
      await incrementLayout.press('Enter');
      await incrementPage.press('Enter');
      await expect(layoutCount).toHaveText('1');
      await expect(pageCount).toHaveText('1');
      await fixture.evaluate(() => Reflect.set(window, 'labDocumentMarker', 'original'));
      await fixture.getByRole('link', { name: 'افتح الصفحة الثانية باستخدام Link' }).press('Enter');
      await expect(fixture).toHaveURL(url + '/layout-lab/two');
      await expect(fixture.getByRole('heading', { name: 'الصفحة الثانية' })).toBeVisible();
      expect(await fixture.evaluate(() => Reflect.get(window, 'labDocumentMarker'))).toBe('original');
      expect(documents).toEqual([url + '/layout-lab/one']);
      await expect(layoutCount).toHaveText('1');
      await expect(pageCount).toHaveText('0');
      await incrementPage.press('Enter');
      await expect(pageCount).toHaveText('1');
      await fixture.getByRole('link', { name: 'افتح الصفحة الأولى برابط HTML عادي' }).press('Enter');
      await expect(fixture).toHaveURL(url + '/layout-lab/one');
      await expect(incrementPage).toBeEnabled();
      await expect(layoutCount).toHaveText('0');
      await expect(pageCount).toHaveText('0');
      expect(await fixture.evaluate(() => Reflect.get(window, 'labDocumentMarker'))).toBeUndefined();
      expect(documents).toEqual([url + '/layout-lab/one', url + '/layout-lab/one']);
      expect(await fixture.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length, width: document.documentElement.scrollWidth }))).toEqual({ local: 0, session: 0, width: 320 });
      const noJS = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
      try {
        const plain = await noJS.newPage();
        await plain.goto(url + '/layout-lab/one');
        await expect(plain.getByRole('button', { name: 'زِد عداد التخطيط' })).toBeDisabled();
        await expect(plain.getByRole('button', { name: 'زِد عداد الصفحة' })).toBeDisabled();
        await plain.getByRole('link', { name: 'افتح الصفحة الثانية باستخدام Link' }).press('Enter');
        await expect(plain).toHaveURL(url + '/layout-lab/two');
        await expect(plain.getByRole('heading', { name: 'الصفحة الثانية' })).toBeVisible();
        await expect(plain.getByRole('button', { name: 'زِد عداد الصفحة' })).toBeDisabled();
      } finally { await noJS.close(); }
    } finally {
      await context.close();
      if (server.exitCode === null) server.kill('SIGTERM');
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        await Promise.race([exited, new Promise<void>(done => { timer = setTimeout(done, 4000); })]);
      } finally { clearTimeout(timer); }
      if (server.exitCode === null && server.signalCode === null) {
        server.kill('SIGKILL');
        await exited;
      }
    }
  } finally { rmSync(root, { recursive: true, force: true }); }
});
