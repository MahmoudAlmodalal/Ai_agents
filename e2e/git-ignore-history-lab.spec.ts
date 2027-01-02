import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

const route = '/learn/git-project-docs';
const anchor = 'git-ignore-history-local-lab';
const title = 'مختبر محلي: التجاهل والتتبع والتاريخ ثلاث حالات مختلفة';

for (const javaScriptEnabled of [true, false]) {
  test(`Git ignore history lab opens from the example and exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#git-ignore-tracked-title');
      const explanation = page.getByRole('region', { name: /هل الملف صار خارج Git/ });
      await explanation.getByRole('link', { name: 'جرّب الفرق في مستودع محلي جديد' }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab).toContainText('هذا لا يمحو التاريخ');
      await expect(lab).toContainText('رقم 0 مع -v هنا يعني أن هناك قاعدة مطابقة');
      await expect(lab).toContainText('لا تشغّل الأوامر منفردة في مشروع حقيقي');
      const code = lab.locator('pre code');
      await expect(code).toContainText('env -i PATH="$PATH"');
      await expect(code).toContainText('git rm -q --cached -- .env.production');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر تجاهل ملفات Git وتاريخها' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      const index = page.locator('#reader-example-index-link-' + anchor);
      await expect(index).toBeFocused();
      await index.press('Enter');
      await expect(page.locator('#' + anchor)).toBeFocused();
      await lab.getByRole('link', { name: 'ارجع إلى شرح الملفات المتجاهلة والمتتبّعة' }).press('Enter');
      await expect(page.locator('#git-ignore-tracked-title')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the actual extracted Git ignore lab proves the preserved old snapshot and catches missing untracking', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('git-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/git-project-docs/lesson.html').href + '#' + anchor);
    const lab = reader.getByRole('region', { name: title, exact: true });
    const code = (await lab.locator('pre code').textContent())!;
    const directory = testInfo.outputPath('isolated-git-training');
    mkdirSync(directory, { recursive: true });
    const env: NodeJS.ProcessEnv = { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, TMPDIR: directory, GIT_DIR: join(directory, 'unrelated'), GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'user.name', GIT_CONFIG_VALUE_0: 'not-for-training' };
    const run = (source: string) => spawnSync('bash', ['-s'], { input: source, cwd: directory, encoding: 'utf8', timeout: 10000, env });
    const result = run(code);
    expect(result.status, result.stderr).toBe(0);
    const lines = result.stdout.trim().split('\n');
    expect(lines[0]).toMatch(/^Training folder: /);
    const workspace = lines[0].replace('Training folder: ', '');
    expect(workspace.startsWith(directory + '/')).toBe(true);
    expect(lines.slice(1)).toEqual([
      'A: old file tracked; new file ignored',
      'B: old file now untracked; working file still present',
      'A\t.env.example',
      'D\t.env.production',
      'A\t.gitignore',
      'C: old snapshot still contains the filename',
      'D: excluding parent hides README despite file exception',
      'E1: verbose both exit 0; quiet README=1, cache=0',
      'E: ignore children; only README staged, cache still ignored',
      'F: tracked README verbose=1; no-index verbose=0, same exception',
      'No remote; no real project or credentials checked',
    ]);
    expect(result.stdout).not.toContain('synthetic old placeholder');
    expect(existsSync(join(directory, 'unrelated'))).toBe(false);
    expect(existsSync(join(workspace, 'work', '.env.production'))).toBe(true);
    const git = (...args: string[]) => spawnSync('git', ['-C', join(workspace, 'work'), ...args], { encoding: 'utf8', env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: '/dev/null' } });
    expect(git('ls-tree', '--name-only', 'HEAD^').stdout.trim()).toBe('.env.production');
    expect(git('ls-tree', '--name-only', 'HEAD').stdout.trim().split('\n')).toEqual(['.env.example', '.gitignore']);
    expect(git('remote').stdout.trim()).toBe('');
    expect(git('log', '-1', '--format=%an').stdout.trim()).toBe('Training Learner');
    const ruleRepo=join(workspace,'rule-test');
    const ruleGit=(...args:string[])=>spawnSync('git',['-C',ruleRepo,...args],{encoding:'utf8',env:{NODE_ENV:'test',PATH:process.env.PATH!,HOME:directory,GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'}});
    expect(ruleGit('ls-files','--','generated').stdout.trim()).toBe('generated/README.md');
    expect(ruleGit('check-ignore','-q','--','generated/cache.txt').status).toBe(0);
    const trackedVerbose=ruleGit('check-ignore','-v','--','generated/README.md');
    expect(trackedVerbose.status).toBe(1);
    expect(trackedVerbose.stdout).toBe('');
    const noIndex=ruleGit('check-ignore','-v','--no-index','--','generated/README.md');
    expect(noIndex.status).toBe(0);
    expect(noIndex.stdout.trim()).toBe('.gitignore:2:!generated/README.md\tgenerated/README.md');
    for(const [original,replacement,missing] of [
      ['readme_rule=$(git check-ignore -v -- generated/README.md)','readme_rule=$(git check-ignore -- generated/README.md)','E1: verbose both exit 0'],
      ['tracked_rule=$(git check-ignore -v --no-index -- generated/README.md)','tracked_rule=$(git check-ignore -v -- generated/README.md)','F: tracked README verbose=1'],
    ]){
      const invalid=code.replace(original,replacement);
      expect(invalid).not.toBe(code);
      const failed=run(invalid);
      expect(failed.status).not.toBe(0);
      expect(failed.stdout).not.toContain(missing);
    }

    expect(ruleGit('remote').stdout.trim()).toBe('');
    for(const wrong of [
      code.replace("'generated/*' '!generated/README.md'","'generated/' '!generated/README.md'"),
      code.replace("'generated/*' '!generated/README.md'","'generated/*'"),
    ]){
      expect(wrong).not.toBe(code);
      const invalid=run(wrong);
      expect(invalid.status).not.toBe(0);
      expect(invalid.stdout).toContain('D: excluding parent hides README despite file exception');
      expect(invalid.stdout).not.toContain('E: ignore children; only README staged');
      expect(invalid.stderr).toContain('README unexpectedly ignored');
    }
    const wrong = code.replace('git rm -q --cached -- .env.production', 'true');
    expect(wrong).not.toBe(code);
    const rejected = run(wrong);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stdout).toContain('A: old file tracked');
    expect(rejected.stdout).not.toContain('B: old file now untracked');
    await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
