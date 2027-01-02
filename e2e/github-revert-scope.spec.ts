import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug = 'github-docs-collaboration';
const route = '/learn/' + slug;
const id = 'github-revert-scope-proof';
const title = 'مختبر Git: ألغي تعديلًا غير معتمد، كيف أحافظ على شغل الفريق اللي بعده؟';

function run(source: string, overrides: Record<string, string> = {}) {
  return spawnSync('python3', ['-I', '-c', source], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH!, ...overrides }, encoding: 'utf8', timeout: 30000,
  });
}

function verify(source: string, overrides?: Record<string, string>) {
  const result = run(source, overrides);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'before: reminder=2 catalog=approved; old snapshot catalog=unresolved',
    'after: reminder=1 catalog=approved; changed=docs/SRS.md',
    'history: 4 commits; bad commit still reachable; parent=previous HEAD',
    'merge: two parents, feature and independent note present',
    'revert -m 1: feature absent, note retained, merge ancestry remains',
    'merge unchanged feature: HEAD unchanged, feature still absent',
    'later merge: follow-up present, original feature still absent',
    'revert of revert: feature restored, follow-up and note still present',
    'Local revert and synthetic merges only; push, deployment and product tests NOT RUN',
  ]);
  // These mutations execute only in the source's own fresh synthetic repo.
  for (const [after, failure] of [
    ['git("revert", "--no-edit", later)', 'AssertionError: SRS not restored'],
    ['git("restore", "--source=" + base, "--staged", "--worktree", "docs"); git("commit", "-m", "Restore whole snapshot")', 'AssertionError: later decision lost'],
  ]) {
    const changed = source.replace('git("revert", "--no-edit", bad)', after);
    expect(changed).not.toBe(source);
    const bad = run(changed, overrides);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(failure);
  }
  for (const [before,after,failure] of [
    ['git("revert", "--no-edit", "-m", "1", merged)','git("revert", "--no-edit", "-m", "2", merged)','AssertionError: wrong mainline'],
    ['git("merge", "--no-ff", "--no-edit", "training-feature")','git("merge", "--squash", "training-feature"); git("commit", "-m", "squashed")','AssertionError: merge parent order'],
    ['git("revert", "--no-edit", rolled)','pass','AssertionError: restoration scope'],
    ['git("merge", "--no-ff", "--no-edit", "training-feature")\n    next_merge','git("merge", "--no-ff", "--no-edit", feature)\n    next_merge','AssertionError: later merge scope'],
  ]) {
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed,overrides);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(failure);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual Git revert preserves subsequent independent decision and history scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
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
      await expect(lab.locator('details')).toContainText('لم نرجع كل الشجرة إلى الأصل');
      await expect(lab.locator('details')).toContainText('عكس التغيير ليس حذفًا للتاريخ');
      await expect(lab.locator('details')).toContainText('إعادة الدمج لا تستعيد الأثر المعكوس');
      await expect(lab.locator('details')).toContainText('تحديد الأب الأول كأساس للعكس');
      await expect(lab).toContainText('لا تثبت مراجعة GitHub أو التراجع عن نشر');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر عكس تغيير Git' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع فحص القرار عند تعارض النص' }).press('Enter');
      await expect(page.locator('#github-conflict-review-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('revert fixture ignores inherited Git configuration and leaves parent intact', async ({ page }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  const root = testInfo.outputPath('synthetic-parent');
  mkdirSync(root + '/tmp', { recursive: true });
  mkdirSync(root + '/template/hooks', { recursive: true });
  writeFileSync(root + '/template/hooks/pre-commit', '#!/bin/sh\nexit 91\n', { mode: 0o700 });
  writeFileSync(root + '/sentinel.txt', 'synthetic parent unchanged');
  writeFileSync(root + '/config', '[user]\n\tname = Synthetic Parent\n');
  verify(source, {
    TMPDIR: root + '/tmp', HOME: root, GIT_DIR: root + '/no-repo',
    GIT_WORK_TREE: root, GIT_CONFIG_GLOBAL: root + '/config',
    GIT_TEMPLATE_DIR: root + '/template', GIT_OBJECT_DIRECTORY: root + '/no-objects',
    GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.hooksPath',
    GIT_CONFIG_VALUE_0: root + '/template/hooks', GIT_ALLOW_PROTOCOL: 'none',
  });
  expect(readdirSync(root + '/tmp')).toEqual([]);
  expect(readdirSync(root).sort()).toEqual(['config','sentinel.txt','template','tmp']);
  expect(readFileSync(root + '/sentinel.txt','utf8')).toBe('synthetic parent unchanged');
  expect(readFileSync(root + '/config','utf8')).toBe('[user]\n\tname = Synthetic Parent\n');
  expect(readFileSync(root + '/template/hooks/pre-commit','utf8')).toBe('#!/bin/sh\nexit 91\n');
});

test('both extracted archives preserve the exact local revert fixture and limitations', async ({ page, browser }, testInfo) => {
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
      await expect(lab).toContainText('عكس التغيير ليس حذفًا للتاريخ');
      await expect(lab).toContainText('إعادة الدمج لا تستعيد الأثر المعكوس');
      expect(readFileSync(folder + 'learning-summary.md','utf8')).toContain('دمج commit لاحق مستقل يضيف FOLLOWUP فقط ولا يستعيد FEATURE');
      expect(readFileSync(folder + 'learning-summary.md','utf8')).toContain('عكس التغيير ليس حذفًا للتاريخ أو تراجعًا عن نشر');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  } finally { await context.close(); }
});
