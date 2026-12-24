import { expect, test } from '@playwright/test';
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createServer } from 'node:net';
import { once } from 'node:events';

const route = '/learn/react-components-state';
const title = 'جرّب تبديل الصفوف مع مفتاح React مختلف';

test('real row state follows position with index keys and item identity with stable keys', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#react-list-key-identity');
  const written = page.getByRole('region', { name: 'مثال: اختياري انتقل لمعدّة ثانية بعد تغيير الترتيب' });
  await expect(written.locator('details')).not.toHaveAttribute('open', '');
  const source = await written.locator('pre code').last().textContent();
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  await written.getByRole('button', { name: 'نسخ صفحة مختبر مفاتيح React' }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  await written.getByRole('link', { name: 'جرّب المفتاحين في الموقع' }).press('Enter');
  await expect(page).toHaveURL(route + '#react-row-key-practice');
  const practice = page.getByRole('region', { name: title });
  await expect(practice.getByRole('heading', { name: title })).toBeFocused();
  const position = practice.getByRole('region', { name: 'المفتاح حسب الموقع' });
  const identity = practice.getByRole('region', { name: 'المفتاح حسب المعرّف' });
  const camera = (group: typeof position) => group.getByRole('checkbox', { name: 'كاميرا BH-01', exact: true });
  const mic = (group: typeof position) => group.getByRole('checkbox', { name: 'ميكروفون BH-02', exact: true });
  for (const group of [position, identity]) {
    await expect(camera(group)).not.toBeChecked();
    await camera(group).press('Space');
    await expect(camera(group)).toBeChecked();
    await expect(mic(group)).not.toBeChecked();
    expect((await camera(group).locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  const swap = practice.getByRole('button', { name: 'بدّل ترتيب الصفوف' });
  expect((await swap.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await swap.press('Enter');
  await expect(swap).toBeFocused();
  await expect(practice.getByRole('status')).toContainText('ميكروفون ثم كاميرا');
  await expect(position.getByRole('checkbox').first()).toHaveAccessibleName('ميكروفون BH-02');
  await expect(identity.getByRole('checkbox').first()).toHaveAccessibleName('ميكروفون BH-02');
  await expect(mic(position)).toBeChecked();
  await expect(camera(position)).not.toBeChecked();
  await expect(camera(identity)).toBeChecked();
  await expect(mic(identity)).not.toBeChecked();
  await swap.press('Enter');
  await expect(camera(position)).toBeChecked();
  await expect(camera(identity)).toBeChecked();
  await swap.press('Enter');
  const reset = practice.getByRole('button', { name: 'أعد التجربة من البداية' });
  await reset.press('Enter');
  await expect(reset).toBeFocused();
  await expect(practice.getByRole('status')).toContainText('كاميرا ثم ميكروفون');
  for (const group of [position, identity]) {
    await expect(camera(group)).not.toBeChecked();
    await expect(mic(group)).not.toBeChecked();
    await camera(group).press('Space');
  }
  await page.reload();
  for (const group of [position, identity]) await expect(camera(group)).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:react-components-state'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the written key example and return remain usable without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(route + '#react-row-key-practice');
    const practice = page.getByRole('region', { name: title });
    await expect(practice.getByRole('heading', { name: title })).toBeFocused();
    await expect(practice.getByRole('button')).toHaveCount(0);
    await expect(practice.getByRole('checkbox')).toHaveCount(0);
    await expect(practice).toContainText('التفاعل يحتاج JavaScript');
    await practice.getByRole('link', { name: 'ارجع للمثال المكتوب' }).press('Enter');
    await expect(page).toHaveURL(route + '#react-list-key-identity');
    const written = page.locator('#react-list-key-identity').locator('..');
    await expect(written.locator('pre code').last()).toContainText('export default function Page()');
    await expect(written).toContainText('لا تستبدل صفحة مشروعك الحقيقي');
    await expect(written).toContainText('قراءة النسخة المستخرجة من ZIP لا تشغّل JSX');
    const question = written.locator('summary');
    await expect(written.locator('details ul')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(written.locator('details ul')).toContainText('صار يعرض الميكروفون BH-02');
    await expect(written.locator('details ul')).toContainText('BH-01 ينتقل مع حالته');
    await written.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
    await expect(page).toHaveURL(route + '#reader-example-index-link-react-list-key-identity');
    await expect(page.locator('#reader-example-index-link-react-list-key-identity')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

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

test('the exact downloaded React page runs in an isolated prepared Next training project', async ({ page, browser }) => {
  test.skip(process.env.AI_NEXT_BUILD_LAB !== '1', 'Opt in to an isolated Next production build.');
  test.setTimeout(150000);
  await page.goto(route + '#react-list-key-identity');
  const source = await page.locator('#react-list-key-identity').locator('..').locator('pre code').last().textContent();
  expect(source).toContain('export default function Page()');
  const root = mkdtempSync(join(tmpdir(), 'course-react-keys-'));
  const modules = resolve(process.cwd(), 'node_modules');
  const next = join(modules, 'next', 'dist', 'bin', 'next');
  const dependencies = Object.fromEntries(['next', 'react', 'react-dom'].map(name => [
    name, JSON.parse(readFileSync(join(modules, name, 'package.json'), 'utf8')).version,
  ]));
  const env: NodeJS.ProcessEnv = { PATH: process.env.PATH!, HOME: root, NODE_ENV: 'production', NEXT_TELEMETRY_DISABLED: '1' };
  try {
    const downloadLink = page.getByRole('link', { name: 'تنزيل حزمة مصادر المختبر: react-row-keys-sources.zip', exact: true });
    const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
    expect(extracted.status, extracted.stderr).toBe(0);
    symlinkSync(modules, join(root, 'node_modules'), 'dir');
    writeFileSync(join(root, 'package.json'), JSON.stringify({ private: true, dependencies }));
    writeFileSync(join(root, 'next.config.mjs'), 'export default { experimental: { cpus: 2 } };\n');
    writeFileSync(join(root, 'app', 'layout.jsx'), 'export default function Layout({children}) { return <html lang="ar" dir="rtl"><body>{children}</body></html> }\n');
    expect(readFileSync(join(root, 'app', 'page.jsx'), 'utf8')).toBe(source);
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
        try { return (await fetch(url)).status; } catch { return 0; }
      }, { timeout: 20000 }).toBe(200);
      const fixture = await context.newPage();
      await fixture.goto(url);
      // A controlled checkbox event must survive hydration before the test observes it.
      const position = fixture.getByRole('group', { name: 'الموقع', exact: true });
      const identity = fixture.getByRole('group', { name: 'المعرّف', exact: true });
      const camera = (group: typeof position) => group.getByRole('checkbox', { name: /BH-01/ });
      const mic = (group: typeof position) => group.getByRole('checkbox', { name: /BH-02/ });
      for (const group of [position, identity]) {
        await expect(camera(group)).not.toBeChecked();
        await camera(group).press('Space');
        await expect(camera(group)).toBeChecked();
      }
      const swap = fixture.getByRole('button', { name: 'بدّل الترتيب' });
      await swap.press('Enter');
      await expect(fixture.getByRole('status')).toContainText('BH-02 → BH-01');
      await expect(position.getByRole('checkbox').first()).toHaveAccessibleName(/BH-02/);
      await expect(identity.getByRole('checkbox').first()).toHaveAccessibleName(/BH-02/);
      await expect(mic(position)).toBeChecked();
      await expect(camera(position)).not.toBeChecked();
      await expect(camera(identity)).toBeChecked();
      await expect(mic(identity)).not.toBeChecked();
      await swap.press('Enter');
      await expect(camera(position)).toBeChecked();
      await expect(camera(identity)).toBeChecked();
      await swap.press('Enter');
      await fixture.getByRole('button', { name: 'ابدأ من جديد' }).press('Enter');
      await expect(fixture.getByRole('status')).toContainText('BH-01 → BH-02');
      for (const group of [position, identity]) {
        await expect(camera(group)).not.toBeChecked();
        await expect(mic(group)).not.toBeChecked();
      }
      expect(await fixture.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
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
