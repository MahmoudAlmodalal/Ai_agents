import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const route = '/learn/docker-container-workflow';
const id = 'docker-compose-config-proof';
const title = 'مختبر Compose: متغير استبدال القالب مش بالضرورة متغير داخل الحاوية';

for (const javaScriptEnabled of [true, false]) {
  test(`Compose config reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('${LAB_PORT:?set LAB_PORT}');
      expect(source).toContain('env_file: [container.env]');
      expect(source).toContain('"config", *flags');
      const parse = spawnSync('python3', ['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'], {
        input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
      });
      expect(parse.status, parse.stderr).toBe(0);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('المضيف 8181 بدل 8081');
      await expect(lab.locator('details')).toContainText('غير محقون تلقائيًا');
      await expect(lab).toContainText('الإخراج الكامل قد يكشف متغيرات وأسرارًا');
      await expect(lab).toContainText('لا build ولا pull ولا up');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر تحقق Compose' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
        const prompt = page.locator('.code-container').filter({ hasText: 'Prompt 4 · تجهيز بيئة التشغيل والأسرار' }).getByRole('button', { name: 'نسخ البرومبت', exact: true });
        await prompt.press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('لا تضف Redis إلا إذا اعتمدنا قرار الموضوع 48');
      }
      const fileLink = lab.getByRole('link', { name: 'تنزيل ملف المختبر: compose_config_lab.py', exact: true });
      await expect(lab).toContainText('لا تُرفق الأداة');
      expect((await fileLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [download] = await Promise.all([page.waitForEvent('download'), fileLink.press('Enter')]);
      expect(download.suggestedFilename()).toBe('compose_config_lab.py');
      expect(readFileSync(await download.path(), 'utf8')).toBe(source);
      await expect(fileLink).toBeFocused();
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute downloaded Compose configuration-only lab with a real standalone CLI', async ({ page }) => {
  test.skip(!process.env.AI_COMPOSE_TEST_BIN, 'Supply a trusted standalone Docker Compose CLI to run this optional integration check.');
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const home = mkdtempSync(join(tmpdir(), 'compose-test-home-'));
  try {
    const configHome = join(home, '.docker');
    mkdirSync(configHome);
    const config = join(configHome, 'config.json');
    writeFileSync(config, 'synthetic-invalid-docker-config');
    const tmp = join(home, 'temp');
    mkdirSync(tmp);
    const [download] = await Promise.all([page.waitForEvent('download'),
      page.getByRole('link', { name: 'تنزيل ملف المختبر: compose_config_lab.py', exact: true }).press('Enter')]);
    const file = join(home, 'compose_config_lab.py');
    writeFileSync(file, readFileSync(await download.path()));
    expect(readFileSync(file, 'utf8')).toBe(source);
    const env: NodeJS.ProcessEnv = { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: home, DOCKER_CONFIG: configHome, TMPDIR: tmp, LAB_PORT: '9999' };
    const rejected = spawnSync('python3', ['-I', file, 'relative-cli'], { cwd: home, env, encoding: 'utf8', timeout: 5000 });
    expect(rejected.status).toBe(1);
    expect(rejected.stderr).toContain('absolute path of a trusted Compose CLI');
    const result = spawnSync('python3', ['-I', file, process.env.AI_COMPOSE_TEST_BIN!], {
      cwd: home, env, encoding: 'utf8', timeout: 30000,
    });
    expect(readdirSync(tmp)).toEqual([]);
    expect(readFileSync(config, 'utf8')).toBe('synthetic-invalid-docker-config');
    expect(readdirSync(home).sort()).toEqual(['.docker', 'compose_config_lab.py', 'temp']);
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout.trim().split('\n')).toEqual([
      'file port: 8081',
      'container env: {"LAB_MODE": "service", "LAB_RUNTIME_ONLY": "fixture"}',
      'shell port: 8181',
      'container env: {"LAB_MODE": "service", "LAB_RUNTIME_ONLY": "fixture"}',
      'missing required port: rejected',
    ]);
  } finally { rmSync(home, { recursive: true, force: true }); }
});

test('both course archives include the exact Compose training source and runtime instructions', async ({ page, browser }, testInfo) => {
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  const path = 'course/topics/docker-container-workflow/labs/compose_config_lab.py';
  try {
    await page.goto('/dashboard');
    const reader = await context.newPage();
    for (const [i, name] of ['تنزيل مواد المسار فقط', 'تنزيل الحزمة مع سجلاتي'].entries()) {
      const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name, exact: true }).click()]);
      const root = testInfo.outputPath('compose-archive-' + i);
      const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
      expect(extracted.status, extracted.stderr).toBe(0);
      const manifest = JSON.parse(readFileSync(join(root, 'resources/availability-manifest.json'), 'utf8'));
      expect(manifest.includedStandaloneComposeLabs).toEqual([{ topicSlug: 'docker-container-workflow', anchor: id, filename: 'compose_config_lab.py',
        path, source: 'exact-authored-lesson-code', runtime: 'python-compose', setup: 'compose-cli', execution: 'manual-terminal' }]);
      await reader.goto(pathToFileURL(join(root, 'course/topics/docker-container-workflow/lesson.html')).href + '#' + id);
      const section = reader.locator(`[aria-labelledby="${id}"]`);
      expect(readFileSync(join(root, path), 'utf8')).toBe(await section.locator('pre code').textContent());
      await expect(section).toContainText('لا تُرفق الأداة');
      const link = section.getByRole('link', { name: 'افتح مصدر Compose المرفق: compose_config_lab.py' });
      await expect(link).toHaveAttribute('href', './labs/compose_config_lab.py');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      if (i === 0) {
        await reader.goto(pathToFileURL(join(root, 'index.html')).href + '#archive-local-labs');
        const fileLink = reader.getByRole('link', { name: 'افتح مصدر Compose المرفق: compose_config_lab.py', exact: true });
        await expect(fileLink).toHaveAttribute('href', './' + path);
      }
    }
  } finally { await context.close(); }
});


test('actual Compose config download refuses disabled assertions without requiring a CLI',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const lab=page.getByRole('region',{name:title,exact:true});
  const source=(await lab.locator('pre code').textContent())!;
  const [download]=await Promise.all([page.waitForEvent('download'),lab.getByRole('link',{name:'تنزيل ملف المختبر: compose_config_lab.py',exact:true}).press('Enter')]);
  const home=testInfo.outputPath('isolated');
  mkdirSync(home,{recursive:true});
  const file=join(home,'compose_config_lab.py');
  const bytes=readFileSync(await download.path());expect(bytes.toString('utf8')).toBe(source);writeFileSync(file,bytes);
  for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
    const blocked=spawnSync('python3',[...flags,'-B',file],{cwd:home,encoding:'utf8',timeout:10000,env:{PATH:process.env.PATH!,HOME:home,TMPDIR:home,NODE_ENV:'test',...extra}});
    expect(blocked.status,blocked.stderr).toBe(1);
    expect(blocked.stdout).toBe('');
    expect(blocked.stderr.trim()).toBe('Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.');
    expect(readdirSync(home)).toEqual(['compose_config_lab.py']);
  }
});
