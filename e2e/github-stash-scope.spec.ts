import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug = 'github-docs-collaboration';
const route = '/learn/' + slug;
const id = 'github-stash-scope-proof';
const title = 'مختبر Git: هل stash حفظ كل شيء وأعاد الملف المجهّز؟';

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
    'default stash: tracked removed; untracked and ignored remain',
    'apply: final text restored, staged boundary not restored',
    'apply --index: reviewed index and later draft restored separately',
    'stash -u: new note captured, ignored cache stays outside',
    'restored exact values and two stash entries; HEAD unchanged',
    'pathspec: plan reset; other index and working drafts untouched',
    'stash trees: other staged value included, unrelated unstaged value absent',
    'three entries; third inspected only, not applied',
    'Synthetic Git only; conflict recovery, remote and deployment NOT RUN',
  ]);
  for (const [from,after] of [
    ['git("stash", "push", "-m", "tracked only")','git("stash", "push", "-u", "-m", "tracked only")'],
    ['git("stash", "apply", first)','git("stash", "apply", "--index", first)'],
    ['git("stash", "apply", "--index", first)','git("stash", "apply", first)'],
    ['git("stash", "push", "-u", "-m", "tracked plus untracked")','git("stash", "push", "-a", "-m", "tracked plus untracked")'],
    ['git("stash", "apply", "--index", second)','git("stash", "pop", "--index", "stash@{0}")'],
    ['git("stash", "push", "-m", "plan path only", "--", "plan.txt")','git("stash", "push", "-m", "plan path only")'],
    ['git("stash", "push", "-m", "plan path only", "--", "plan.txt")','git("stash", "push", "-m", "plan path only", "--", "other.txt")'],
    ['git("add", "--", "other.txt")','pass'],
  ] as const) {
    const changed=source.replace(from,after);
    expect(changed).not.toBe(source);
    const bad=run(changed,overrides);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('conflict recovery, remote and deployment NOT RUN');
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual Git stash distinguishes index from worktree scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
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
      await expect(lab.locator('details')).toContainText('الملف عاد، لكن المرحلة لم تعد');
      await expect(lab.locator('details')).toContainText('stash ليس نسخة احتياطية كاملة');
      await expect(lab.locator('details')).toContainText('تحديد المسار لا يثبت عزل محتوى اللقطة');
      await expect(lab.locator('details')).toContainText('other-stage في كلتيهما، لا other-draft');
      await expect(lab).toContainText('لا تدّعِ نجاح استعادة متعارضة أو رفعًا أو نشرًا');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر نطاق stash' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'راجع أثر تبديل الفرع على مساحة العمل' }).press('Enter');
      await expect(page.locator('#github-detached-commit-proof')).toBeFocused();
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('stash fixture ignores inherited Git configuration and leaves parent intact', async ({ page }, testInfo) => {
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

test('both extracted archives preserve the exact local stash fixture and limitations', async ({ page, browser }, testInfo) => {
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
      await expect(lab).toContainText('stash ليس نسخة احتياطية كاملة');
      await expect(lab).toContainText('لا نشارك اللقطة ولا نطبّق stash الثالث');
      expect(readFileSync(folder + 'learning-summary.md','utf8')).toContain('apply العادي يعيد draft لكن المرحلة base');
      expect(readFileSync(folder + 'learning-summary.md','utf8')).toContain('لا يعني نطاق التراجع الحي نطاق محتوى السجل');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  } finally { await context.close(); }
});

test('a genuine saved Git stash lesson retains the exact source and content version',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);verify(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('الملف عاد، لكن المرحلة لم تعد');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
