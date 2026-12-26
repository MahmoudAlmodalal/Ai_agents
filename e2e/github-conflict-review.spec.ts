import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug = 'github-docs-collaboration';
const route = '/learn/' + slug;
const id = 'github-conflict-review-proof';
const title = 'مختبر Git: التعارض اختفى، بس هل النسخة المجهّزة تطابق القرار؟';
const expected = [
  'merge exit: 1 unmerged stages: [1, 2, 3]',
  'contradictory resolution: unmerged=0 diff-check=0 staged-decision=FAIL working-decision=FAIL',
  'working copy corrected: unmerged=0 diff-check=0 staged-decision=FAIL working-decision=PASS',
  'reviewed and restaged: unmerged=0 diff-check=0 staged-decision=PASS working-decision=PASS',
  'merge commit=NOT CREATED; push=NOT RUN; product tests=NOT RUN',
];
const run = (source: string, extra: Record<string, string> = {}) => spawnSync('python3', ['-I', '-c', source], {
  env: { NODE_ENV: 'test', PATH: process.env.PATH!, ...extra }, encoding: 'utf8', timeout: 30000,
});
function verify(source: string, env?: Record<string, string>) {
  const result = run(source, env);
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual(expected);
  for (const [from, to, diagnostic] of [
    ['valid = staged == approved', 'valid = all(line in staged for line in approved)', 'contradictory resolution'],
    ['staged = git("show", ":docs/SRS.md").stdout.splitlines()', 'staged = srs.read_text(encoding="utf-8").splitlines()', 'working copy corrected'],
  ]) {
    const changed = source.replace(from, to);
    expect(changed).not.toBe(source);
    const bad = run(changed, env);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain("AssertionError: ('" + diagnostic);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('real Git conflict review distinguishes syntax and staged decision (scripts ' + javaScriptEnabled + ')', async ({ browser, baseURL }) => {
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
      await expect(lab.locator('details')).toContainText('وجود السطر الصحيح بين نصوص متناقضة لا يكفي');
      await expect(lab.locator('details')).toContainText('لا يزال يقرأ النص المجهز القديم ويفشل');
      await expect(lab).toContainText('المثال لا ينشئ merge commit');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر مراجعة التعارض' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع مثال قرار DEC-014 قبل المختبر' }).press('Enter');
      await expect(page.locator('#github-pr-conflict-title')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('conflict exercise ignores inherited Git config, directory and template and cleans only its temporary repository', async ({ page }, testInfo) => {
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
    GIT_WORK_TREE: root, GIT_OBJECT_DIRECTORY: root + '/no-objects',
    GIT_CONFIG_GLOBAL: root + '/config', GIT_TEMPLATE_DIR: root + '/template',
    GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'core.hooksPath',
    GIT_CONFIG_VALUE_0: root + '/template/hooks', GIT_ALLOW_PROTOCOL: 'none',
  });
  expect(readdirSync(root + '/tmp')).toEqual([]);
  expect(readdirSync(root).sort()).toEqual(['config', 'sentinel.txt', 'template', 'tmp']);
  expect(readFileSync(root + '/sentinel.txt', 'utf8')).toBe('synthetic parent unchanged');
  expect(readFileSync(root + '/config', 'utf8')).toBe('[user]\n\tname = Synthetic Parent\n');
  expect(readFileSync(root + '/template/hooks/pre-commit', 'utf8')).toBe('#!/bin/sh\nexit 91\n');
});

test('both extracted archives preserve real Git conflict review and its scope', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const requests: string[] = [];
    reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unpack = spawnSync('python3', ['-m', 'zipfile', '-e', await file.path(), root], { encoding: 'utf8' });
      expect(unpack.status, unpack.stderr).toBe(0);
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
      await expect(lab).toContainText('وجود السطر الصحيح بين نصوص متناقضة لا يكفي');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('تصحيح ملف العمل لا يصحح المرحلة');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(requests).toEqual([]);
    }
  } finally {
    await context.close();
  }
});
