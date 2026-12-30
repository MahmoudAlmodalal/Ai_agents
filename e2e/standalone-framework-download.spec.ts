import { test, expect } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { STANDALONE_FRAMEWORK_LABS, standaloneFrameworkLabArchivePath } from '../src/data/standaloneFrameworkLabs';

const expected = [
  ['choices full_clean: rejected', 'choices save: invalid row stored', 'constraint save: rejected', 'constraint valid save: one exact row', 'NULL IN allowed: SQL NULL', 'nullable CHECK: NULL and maintenance stored', 'nullable CHECK: empty string rejected', 'NOT NULL: missing status rejected', 'all three tables unchanged after rejected writes'],
  ['number 200 200', 'numeric-string 200 422', 'boolean 200 422', 'extra 200 422', 'zero 422 422', 'fraction 422 422', 'missing 422 422', 'accepted responses: exact public fields'],
  ['closed connection: 200 | 503 | 503', 'missing table: 200 | 200 | 503', 'old schema: 200 | 200 | 503', 'required columns: 200 | 200 | 200',
    'expected marker: ready=200 | marker=matching | fixture id=101',
    'different marker: ready=200 | marker=different | fixture id=102',
    'no marker row: ready=200 | marker=unknown | fixture id=103',
    'ambiguous markers: ready=200 | marker=unknown | fixture id=104',
    'no marker table: ready=200 | marker=unknown | fixture id=105',
    'copied marker: ready=200 | marker=matching | fixture id=106'],
];

for (const javaScriptEnabled of [true, false]) {
  test(`framework lab downloads match exact source and clearly require dependencies (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [index, lab] of STANDALONE_FRAMEWORK_LABS.entries()) {
        await page.goto('/learn/' + lab.slug + '#' + lab.anchor);
        const section = page.locator(`[aria-labelledby="${lab.anchor}"]`);
        const source = (await section.locator('pre code').textContent())!;
        const link = section.getByRole('link', { name: 'تنزيل ملف المختبر: ' + lab.filename, exact: true });
        await expect(section).toContainText('يحتاج تجهيز الاعتماديات');
        await expect(section).toContainText(lab.setup === 'django-5.2' ? 'لا تُرفق الحزمة نفسها' : 'لا تُرفق الحزم نفسها');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        expect(downloads).toBe(index);
        const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(lab.filename);
        expect(readFileSync(await download.path())).toEqual(Buffer.from(source, 'utf8'));
        await expect(link).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toBe(3);
      await page.goto('/learn/react-components-state#react-list-key-identity');
      await expect(page.getByRole('link', { name: /تنزيل ملف المختبر:/ })).toHaveCount(0);
    } finally { await context.close(); }
  });
}

test('both extracted archives include reviewed framework source files without bundling dependencies', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const roots: string[] = [];
  for (const name of ['تنزيل مواد المسار فقط', 'تنزيل الحزمة مع سجلاتي']) {
    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name, exact: true }).click()]);
    const root = testInfo.outputPath('archive-' + roots.length);
    const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await download.path(), root], { encoding: 'utf8' });
    expect(extracted.status, extracted.stderr).toBe(0);
    roots.push(root);
  }
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  await context.route(/^https?:/, route => route.abort());
  try {
    const reader = await context.newPage();
    for (const root of roots) {
      const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
      expect(manifest.includedStandaloneFrameworkLabs).toHaveLength(3);
      for (const lab of STANDALONE_FRAMEWORK_LABS) {
        const path = standaloneFrameworkLabArchivePath(lab);
        expect(manifest.includedStandaloneFrameworkLabs).toContainEqual({
          topicSlug: lab.slug, anchor: lab.anchor, filename: lab.filename, path,
          source: 'exact-authored-lesson-code', runtime: 'python-framework', setup: lab.setup, execution: 'manual-terminal',
        });
        const bytes = readFileSync(join(root, path));
        expect(readdirSync(join(root, 'course/topics', lab.slug, 'labs'))).toEqual([lab.filename]);
        await reader.goto(pathToFileURL(join(root, 'course/topics', lab.slug, 'lesson.html')).href + '#' + lab.anchor);
        const section = reader.locator(`[aria-labelledby="${lab.anchor}"]`);
        expect(bytes).toEqual(Buffer.from((await section.locator('pre code').textContent())!, 'utf8'));
        const link = section.getByRole('link', { name: 'افتح مصدر Python للإطار المرفق: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('href', './labs/' + lab.filename);
        await expect(section).toContainText(lab.setup === 'django-5.2' ? 'لا تُرفق الحزمة نفسها' : 'لا تُرفق الحزم نفسها');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        if(lab.filename==='django_choices_lab.py' && process.env.AI_DJANGO_TEST_PATH){
          const executed=spawnSync('python3',['-s',join(root,path)],{
            encoding:'utf8',timeout:20000,env:{NODE_ENV:'test',PATH:process.env.PATH!,PYTHONPATH:process.env.AI_DJANGO_TEST_PATH},
          });
          expect(executed.status,executed.stderr).toBe(0);
          expect(executed.stdout.trim().split('\n')).toEqual(expected[0]);
        }
        if(lab.filename==='schema_readiness_lab.py' && process.env.AI_FASTAPI_TEST==='1'){
          const executed=spawnSync('python3',['-I',join(root,path)],{
            encoding:'utf8',timeout:20000,env:{NODE_ENV:'test',PATH:process.env.PATH!},
          });
          expect(executed.status,executed.stderr).toBe(0);
          expect(executed.stdout.trim().split('\n')).toEqual(expected[2]);
        }
        if (root === roots[1]) {
          expect(bytes).toEqual(readFileSync(join(roots[0], path)));
          continue;
        }
        await reader.goto(pathToFileURL(join(root, 'index.html')).href + '#archive-local-labs');
        const fileLink = reader.getByRole('link', { name: 'افتح مصدر Python للإطار المرفق: ' + lab.filename, exact: true });
        await expect(fileLink).toHaveAttribute('href', './' + path);
        expect((await fileLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      }
    }
  } finally { await context.close(); }
});

// Runtime check is explicit: the app itself never installs dependencies or runs code.
// This test is optional when the CI environment has not installed these tools.
test('manually execute the exact framework lab downloads with installed training dependencies', async ({ page }, testInfo) => {
  test.skip(!process.env.AI_DJANGO_TEST_PATH || process.env.AI_FASTAPI_TEST !== '1', 'Provide Django 5.2 and a compatible FastAPI runtime.');
  const root = testInfo.outputPath('training');
  mkdirSync(root, { recursive: true });
  for (const [index, lab] of STANDALONE_FRAMEWORK_LABS.entries()) {
    await page.goto('/learn/' + lab.slug + '#' + lab.anchor);
    const link = page.getByRole('link', { name: 'تنزيل ملف المختبر: ' + lab.filename, exact: true });
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    const file = join(root, lab.filename);
    writeFileSync(file, readFileSync(await download.path()));
    // Refuse before framework dependencies are imported, including inherited
    // optimization. Deliberately omit -I and PYTHONPATH for this failure path.
    for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
      const blocked=spawnSync('python3',[...flags,'-B',file],{
        cwd:root,encoding:'utf8',timeout:15000,env:{PATH:process.env.PATH!,HOME:root,NODE_ENV:'test',...extra},
      });
      expect(blocked.status,blocked.stderr).toBe(1);
      expect(blocked.stdout).toBe('');
      expect(blocked.stderr.trim()).toBe('Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.');
      expect(readdirSync(root).sort()).toEqual(STANDALONE_FRAMEWORK_LABS.slice(0,index+1).map(item=>item.filename).sort());
    }
    const django = lab.setup === 'django-5.2';
    const run = spawnSync('python3', [django ? '-s' : '-I', file], {
      cwd: root, encoding: 'utf8', timeout: 20000,
      env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: root, ...(django ? { PYTHONPATH: process.env.AI_DJANGO_TEST_PATH! } : {}) },
    });
    expect(run.status, run.stderr).toBe(0);
    expect(run.stdout.trim().split('\n')).toEqual(expected[index]);
    expect(readdirSync(root).sort()).toEqual(STANDALONE_FRAMEWORK_LABS.slice(0, index + 1).map(item => item.filename).sort());
  }
});
