import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { STANDALONE_NODE_LABS } from '../src/data/standaloneNodeLabs';

const expected = [
  ['A-correct matches-training-rule database-test=not-run', 'B-wrong-target wrong-target database-test=not-run', 'C-no-fk missing-fk database-test=not-run', 'D-nullable nullable-student database-test=not-run', 'E-cascade wrong-delete-policy database-test=not-run', 'F-missing-column export-rejected database-test=not-run', 'G-broken-syntax export-rejected database-test=not-run'],
  ['aligned matches-training-source provider-run=not-run', 'broken-json invalid-json provider-run=not-run', 'object not-an-array provider-run=not-run', 'missing-field shape-mismatch provider-run=not-run', 'wrong-type shape-mismatch provider-run=not-run', 'invented-field shape-mismatch provider-run=not-run', 'duplicate-id duplicate-id provider-run=not-run', 'unknown-equipment unknown-equipment provider-run=not-run', 'not-requested unrequested-equipment provider-run=not-run', 'missing-category missing-category provider-run=not-run', 'wrong-existing-category source-mismatch provider-run=not-run', 'unresolved-source source-unresolved provider-run=not-run', 'incomplete incomplete-batch provider-run=not-run', 'empty incomplete-batch provider-run=not-run'],
  ['Naive Map: 3 input rows, 2 keys, A=4', 'Malformed invalid-json no list', 'Null contract-error no list', 'Wrong envelope contract-error no list', 'Empty empty []', 'Zero stock ready [["A",0]]', 'Mixed invalid contract-error no list', 'Missing field contract-error no list', 'Two valid ready [["A",0],["B",3]]', 'Duplicate identical contract-error duplicate-id', 'Duplicate conflicting contract-error duplicate-id', 'Case-sensitive IDs ready [["A",0],["a",1]]'],
  ['A 4.5 4.4781 FAIL', 'B 4.5 4.5422 PASS', 'C 3.9 3.9304 FAIL', 'D 12.0 12.0243 PASS'],
  ['/ok: 200 | true | json', '/missing: 404 | false | json', '/gateway: 502 | false | parse-error', 'Pre-aborted: AbortError; no additional request'],
  ['reviewed: A | c1 | preview', 'recorded permalink: A | c1 | preview', 'candidate failed: A | c1 | preview', 'preview updated: B | c2 | preview', 'old permalink: A | c1 | preview', 'new permalink: B | c2 | preview', 'production unchanged: P | p0 | production'],
];

function runDownloadedNode(directory: string, file: string, i: number) {
  // DBML's reviewed exact dependency is already installed in the test workspace.
  // Never install or execute code on download. The test launches it explicitly.
  const result = spawnSync(process.execPath, [file], {
    cwd: directory, encoding: 'utf8', timeout: 20000,
    env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, NODE_PATH: resolve('node_modules') },
  });
  expect(result.status, result.stderr).toBe(0);
  const lines = result.stdout.trim().split('\n');
  expect(i === 0 ? lines.filter(line => line.endsWith('database-test=not-run')) : lines).toEqual(expected[i]);
}

for (const javaScriptEnabled of [true, false]) {
  test(`standalone Node.js lab downloads match authored code and run isolated (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const directory = testInfo.outputPath('training');
      mkdirSync(directory, { recursive: true });
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [i, lab] of STANDALONE_NODE_LABS.entries()) {
        await page.goto('/learn/' + lab.slug + '#' + lab.anchor);
        const section = page.locator(`[aria-labelledby="${lab.anchor}"]`);
        const code = (await section.locator('pre code').textContent())!;
        const link = section.getByRole('link', { name: 'تنزيل ملف المختبر: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('download', lab.filename);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        await expect(section).toContainText('نفّذ أمر التشغيل المكتوب في الشرح بنفسك');
        if (lab.setup === 'dbml') await expect(section).toContainText('أول تثبيت يحتاج اتصال npm');
        if (lab.setup === 'loopback') await expect(section).toContainText('على 127.0.0.1 فقط ثم يغلقه');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(downloads).toBe(i);
        const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(lab.filename);
        const bytes = readFileSync(await download.path());
        expect(bytes).toEqual(Buffer.from(code, 'utf8'));
        await expect(link).toBeFocused();
        await expect(page).toHaveURL('/learn/' + lab.slug + '#' + lab.anchor);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        if (javaScriptEnabled) {
          const file = directory + '/' + lab.filename;
          writeFileSync(file, bytes);
          runDownloadedNode(directory, file, i);
          expect(readdirSync(directory).sort()).toEqual(STANDALONE_NODE_LABS.slice(0, i + 1).map(item => item.filename).sort());
        }
      }
      expect(downloads).toBe(STANDALONE_NODE_LABS.length);
      await page.goto('/learn/react-components-state#react-list-key-identity');
      await expect(page.getByRole('link', { name: /تنزيل ملف المختبر:/ })).toHaveCount(0);
    } finally { await context.close(); }
  });
}

test('both extracted archives include reviewed Node.js lab files and the public directory links to the sources', async ({ page, browser }, testInfo) => {
  const { standaloneNodeLabArchivePath } = await import('../src/data/standaloneNodeLabs');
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
    const directory = testInfo.outputPath('isolated-node');
    mkdirSync(directory, { recursive: true });
    for (const root of roots) {
      const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
      expect(manifest.includedStandaloneNodeLabs).toHaveLength(STANDALONE_NODE_LABS.length);
      expect(manifest.includedStandaloneBrowserLabs).toHaveLength(9);
      expect(manifest.includedStandalonePythonLabs).toHaveLength(30);
      for (const [i, lab] of STANDALONE_NODE_LABS.entries()) {
        const path = standaloneNodeLabArchivePath(lab);
        expect(manifest.includedStandaloneNodeLabs).toContainEqual({
          topicSlug: lab.slug, anchor: lab.anchor, filename: lab.filename, path,
          source: 'exact-authored-lesson-code', runtime: 'node', setup: lab.setup, execution: 'manual-terminal',
        });
        const bytes = readFileSync(root + '/' + path);
        await reader.goto(pathToFileURL(root + '/course/topics/' + lab.slug + '/lesson.html').href + '#' + lab.anchor);
        const section = reader.locator(`[aria-labelledby="${lab.anchor}"]`);
        expect(bytes).toEqual(Buffer.from((await section.locator('pre code').textContent())!, 'utf8'));
        const link = section.getByRole('link', { name: 'افتح مصدر Node.js المرفق: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('href', './labs/' + lab.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(section).toContainText('فتح المصدر لا ينفّذه');
        if (root === roots[1]) {
          expect(bytes).toEqual(readFileSync(roots[0] + '/' + path));
          continue;
        }
        const index = pathToFileURL(root + '/index.html').href;
        await reader.goto(index + '#archive-local-labs');
        const fileLink = reader.getByRole('region', { name: 'مختبرات التشغيل المحلي (56)' }).getByRole('link', { name: 'افتح مصدر Node.js المرفق: ' + lab.filename, exact: true });
        await expect(fileLink).toHaveAttribute('href', './' + path);
        expect((await fileLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        if (i === 0) {
          const destination = pathToFileURL(root + '/' + path).href;
          const opened = Promise.any([
            reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ kind: 'download' as const, file })),
            reader.waitForURL(destination, { timeout: 6000 }).then(() => ({ kind: 'document' as const })),
          ]);
          await fileLink.press('Enter');
          const result = await opened;
          if (result.kind === 'download') expect(readFileSync(await result.file.path())).toEqual(bytes);
          else await expect(reader.locator('body')).toContainText(bytes.toString('utf8').split('\n')[0]);
        }
        const file = directory + '/' + lab.filename;
        writeFileSync(file, bytes);
        runDownloadedNode(directory, file, i);
        expect(readdirSync(directory).sort()).toEqual(STANDALONE_NODE_LABS.slice(0, i + 1).map(item => item.filename).sort());
      }
    }
  } finally { await context.close(); }
});


test('saved JSON list source rejects silent duplicate identity collapse in actual Node execution', async ({ page, context }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const route = '/learn/typescript-types#ts-json-list-local-lab';
  const lab = '[aria-labelledby="ts-json-list-local-lab"]';
  await page.goto(route);
  const source = (await page.locator(lab + ' pre code').textContent())!;
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), {timeout:20000}).toBe(true);
  await page.getByRole('button', {name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  const exercise=fresh.locator(lab);
  expect(await exercise.locator('pre code').textContent()).toBe(source);
  await expect(exercise).toContainText('كل بطاقة صالحة، بس المعرّف مكرّر');
  await expect(exercise).toContainText('لا نستنتج أي سجل أحدث أو أصح دون دليل');
  const {getTopicLearningContent}=await import('../src/lib/learningContent');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('typescript-types')!.contentVersion));
  const link=exercise.getByRole('link',{name:'تنزيل ملف المختبر: json_list_lab.mjs',exact:true});
  const [download]=await Promise.all([fresh.waitForEvent('download'),link.press('Enter')]);
  expect(readFileSync(await download.path(),'utf8')).toBe(source);
  const root=testInfo.outputPath('json-list');
  mkdirSync(root,{recursive:true});
  const file=root+'/json_list_lab.mjs';
  writeFileSync(file,source,'utf8');
  runDownloadedNode(root,file,2);
  for(const [name,from,to] of [
    ['ignore-duplicates','ids.size !== cards.length','false'],
    ['normalize-without-contract','cards.map(card => card.id)','cards.map(card => card.id.toLowerCase())'],
    ['misreport-as-empty','{ kind: "contract-error", reason: "duplicate-id" }','{ kind: "empty", cards: [] }'],
  ] as const){
    const variant=source.replace(from,to);
    expect(variant).not.toBe(source);
    const mutated=root+'/'+name+'.mjs';
    writeFileSync(mutated,variant,'utf8');
    const result=spawnSync(process.execPath,[mutated],{cwd:root,encoding:'utf8',timeout:20000,env:{NODE_ENV:'test',PATH:process.env.PATH!,HOME:root}});
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('AssertionError');
    expect(result.stdout).not.toContain('Case-sensitive IDs ready');
  }
  await expect(link).toBeFocused();
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
