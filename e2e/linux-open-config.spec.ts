import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug = 'linux-server-operations';
const route = '/learn/' + slug;
const id = 'linux-open-config-proof';
const title = 'مختبر Linux: الملف على القرص صار جديد، ليش العملية لسه معها القيمة القديمة؟';

function run(source: string) {
  return spawnSync('python3', ['-I', '-c', source], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
}

function verify(source: string) {
  const result = run(source);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'replace: same-file=False opened=REV-A new-open=REV-B loaded=REV-A',
    'in-place: same-file=True opened=REV-B new-open=REV-B loaded=REV-A',
    'unlinked: name=MISSING held=REV-A links=0',
    'recreated: same-file=False held=REV-A new-open=REV-C',
    'Closed old descriptor; new file still REV-C',
    'Sequential local files only; live service reload NOT RUN',
  ]);
  for (const [before, after, failure] of [
    ['os.replace(staged, path)', 'path.write_bytes(staged.read_bytes())', "AssertionError: ('replace'"],
    ['held_now = held.read().decode("ascii")', 'held_now = path.read_bytes().decode("ascii")', "AssertionError: ('replace'"],
    ['observed = (same, held_now, fresh, loaded)', 'observed = (same, held_now, fresh, fresh)', "AssertionError: ('replace'"],
    ['if not sys.platform.startswith("linux"):', 'if True:', 'NOT RUN: use a Linux training environment'],
    ['        path.unlink()', '        pass', 'AssertionError'],
    ['        old_links = os.fstat(held.fileno()).st_nlink', '        old_links = 1', 'AssertionError'],
    ['        path.write_bytes(b"REV-C")', '        path.write_bytes(b"REV-A")', 'AssertionError'],
  ]) {
    const changed = source.replace(before, after);
    expect(changed).not.toBe(source);
    const bad = run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(failure);
    expect(bad.stdout).not.toContain('Sequential local files only');
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual Linux file replacement distinguishes open descriptor, new open and loaded value scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      verify(source);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('same-file=False');
      await expect(lab.locator('details')).toContainText('same-file=True');
      await expect(lab.locator('details')).toContainText('القيمة المحمّلة سابقًا تبقى A أيضًا');
      await expect(lab.locator('details')).toContainText('عدد الروابط الصلبة للملف القديم يساوي صفرًا');
      await expect(lab).toContainText('لا يثبت إعادة تحميل تطبيق أو systemd أو Docker');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر ملف الإعداد المفتوح' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع فحص هوية المسار قبل تعديل أي ملف' }).press('Enter');
      await expect(page.locator('#linux-resolved-path-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('both extracted archives preserve temporary Linux descriptor experiment and scope', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const network: string[] = [];
    reader.on('request', r => { if (/^https?:/.test(r.url())) network.push(r.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unpacked = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], { encoding: 'utf8' });
      expect(unpacked.status, unpacked.stderr).toBe(0);
      const folder = root + '/course/topics/' + slug + '/';
      await reader.goto(pathToFileURL(folder + 'lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const lab = reader.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual = (await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('القيمة المحمّلة سابقًا تبقى A أيضًا');
      await expect(lab).toContainText('لم نقس مساحة القرص');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('قارن هوية الملف المفتوح والفتح الجديد وما حمّلته العملية في الذاكرة');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  } finally { await context.close(); }
});
