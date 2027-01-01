import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { STANDALONE_PYTHON_LABS } from '../src/data/standalonePythonLabs';

const expected = [
  [12, 'Rejected trace trace-matches product-test=not-run'],
  [8, 'Conflicting approvals needs-review display=draft duration=hold product-test=not-run'],
  [21, 'Missing conditions conditions-unconfirmed (95, 3, 2, 0) product-test=not-run'],
  [10, 'Own state unknown RULE_UNCONFIRMED active-before=None rows-after=2 product-test=not-run'],
  [26, 'valid names wrong destination edge-inventory=matches paths-match=False product-test=not-run'],
  [29, 'required empty lower-conflict (0, 0) product-test=not-run'],
  [17, 'B-sound-return trace-consistent product-test=not-run'],
  [32, 'invalid-outcome invalid-outcome product-test=not-run'],
  [23, 'no-change-newer wrong-snapshot-revision product-test=not-run'],
  [6, "required_items ['accepted', 'rejected', 'rejected'] [(1, 1)]"],
  [36, 'early-with-matching-refs unexpected-sequence product-test=not-run'],
  [29, 'bad-visibility invalid-design implementation-test=not-run'],
  [25, 'invalid-source source-invalid implementation-test=not-run'],
  [12, 'missing-observation evidence-incomplete stitch-run=not-run approval=pending'],
  [8, 'Current no observation match not-run'],
  [10, 'Matching read matches-fixture'],
  [13, 'value-conflict token-conflict provider-run=not-run'],
  [14, 'Matching declarations ready-to-start - card-tests=not-run'],
  [9, 'Match trace-present recorded-match product-test=not-run'],
  [8, 'null: reject'],
  [7, "Final: [(101, 'DEMO-A'), (102, 'DEMO-B'), (103, 'DEMO-C')]"],
  [6, 'Refreshed [106, 105]'],
  [8, "missing-request claim: student result: ('denied', None)"],
  [6, "After success: (0, ['M-NEW', 'M-OLD'])"],
  [6, 'bug / rows: Failed: Existing row changed'],
  [2, '20 rows: 21 -> 1; same rows=True'],
  [12, '61 Camera and lenses miss 3'],
  [5, 'Snapshot restored; later row not restored'],
  [9, 'both local drafts remain outside the committed review'],
  [8, 'Different correctness: do not claim overall improvement'],
] as const;

function runTrainingFile(directory: string, file: string, i: number, tempRoot: string) {
  mkdirSync(tempRoot, { recursive: true });
  const lab = STANDALONE_PYTHON_LABS[i];
  const result = spawnSync('python3', ['-I', file], {
    cwd: directory, encoding: 'utf8', timeout: 15000,
    env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, TMPDIR: tempRoot,
      GIT_DIR: join(directory, 'must-not-be-used'), GIT_WORK_TREE: directory },
  });
  expect(result.status, result.stderr).toBe(0);
  const lines = result.stdout.trim().split('\n');
  expect(lines).toHaveLength(expected[i][0]);
  expect(lines.at(-1)).toBe(expected[i][1]);
  if (lab.slug === 'project-operations-runbook') expect(lines).toEqual([
    "Backup point: [(1, 'Training A'), (2, 'Training B')]",
    "Restored integrity: [('ok',)]",
    "Restored rows: [(1, 'Training A'), (2, 'Training B')]",
    "Source rows: [(1, 'Training A'), (2, 'Training B'), (3, 'Training C')]",
    'Snapshot restored; later row not restored',
  ]);
  if (lab.slug === 'project-handoff-package') {
    expect(lines[0]).toMatch(/^first commit: [0-9a-f]{40,64}$/);
    expect(lines[3]).toMatch(/^second commit: [0-9a-f]{40,64}$/);
    expect(lines[0].split(': ')[1]).not.toBe(lines[3].split(': ')[1]);
    expect(lines[1]).toBe('developer report: present');
    expect(lines[2]).toBe('first clone exact commit: report missing');
    expect(lines[4]).toBe('second clone exact commit: report present | Not Run');
  }
  expect(readdirSync(tempRoot)).toEqual([]);
  expect(readdirSync(directory).sort()).toEqual(STANDALONE_PYTHON_LABS.slice(0, i + 1).map(item => item.filename).sort());
}
for (const javaScriptEnabled of [true, false]) {
  test(`standalone Python lab downloads match authored code and run isolated (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const directory = testInfo.outputPath('training');
      mkdirSync(directory, { recursive: true });
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [i, lab] of STANDALONE_PYTHON_LABS.entries()) {
        await page.goto('/learn/' + lab.slug + '#' + lab.anchor);
        const section = page.locator(`[aria-labelledby="${lab.anchor}"]`);
        const code = (await section.locator('pre code').textContent())!;
        const link = section.getByRole('link', { name: 'تنزيل ملف المختبر: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('download', lab.filename);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        await expect(section).toContainText('نفّذ أمر التشغيل المكتوب في الشرح بنفسك');
        if (lab.slug === 'project-handoff-package') await expect(section).toContainText('بدون اتصال خارجي أو push');
        if (lab.slug === 'project-operations-runbook') await expect(section).toContainText('ينشئ ثلاث قواعد SQLite تعليمية داخل مجلد مؤقت');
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
          runTrainingFile(directory, file, i, testInfo.outputPath('training-temp'));
        }
      }
      expect(downloads).toBe(STANDALONE_PYTHON_LABS.length);
      await page.goto('/learn/react-components-state#react-list-key-identity');
      await expect(page.getByRole('link', { name: /تنزيل ملف المختبر:/ })).toHaveCount(0);
    } finally { await context.close(); }
  });
}

test('both extracted archives include reviewed Python lab files and the public directory links to the sources', async ({ page, browser }, testInfo) => {
  const { standalonePythonLabArchivePath } = await import('../src/data/standalonePythonLabs');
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
    const directory = testInfo.outputPath('isolated-python');
    mkdirSync(directory, { recursive: true });
    for (const root of roots) {
      const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
      expect(manifest.includedStandalonePythonLabs).toHaveLength(STANDALONE_PYTHON_LABS.length);
      expect(manifest.includedStandaloneBrowserLabs).toHaveLength(9);
      for (const [i, lab] of STANDALONE_PYTHON_LABS.entries()) {
        const path = standalonePythonLabArchivePath(lab);
        expect(manifest.includedStandalonePythonLabs).toContainEqual({
          topicSlug: lab.slug, anchor: lab.anchor, filename: lab.filename, path,
          source: 'exact-authored-lesson-code', runtime: 'python', execution: 'manual-terminal',
        });
        const bytes = readFileSync(root + '/' + path);
        await reader.goto(pathToFileURL(root + '/course/topics/' + lab.slug + '/lesson.html').href + '#' + lab.anchor);
        const section = reader.locator(`[aria-labelledby="${lab.anchor}"]`);
        expect(bytes).toEqual(Buffer.from((await section.locator('pre code').textContent())!, 'utf8'));
        const link = section.getByRole('link', { name: 'افتح مصدر Python المرفق: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('href', './labs/' + lab.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(section).toContainText('فتح المصدر لا ينفّذه');
        if (lab.slug === 'project-handoff-package') await expect(section).toContainText('بدون اتصال خارجي أو push');
        if (lab.slug === 'project-operations-runbook') await expect(section).toContainText('ينشئ ثلاث قواعد SQLite تعليمية داخل مجلد مؤقت');
        if (root === roots[1]) {
          expect(bytes).toEqual(readFileSync(roots[0] + '/' + path));
          continue;
        }
        const index = pathToFileURL(root + '/index.html').href;
        await reader.goto(index + '#archive-local-labs');
        const fileLink = reader.getByRole('region', { name: 'مختبرات التشغيل المحلي (56)' }).getByRole('link', { name: 'افتح مصدر Python المرفق: ' + lab.filename, exact: true });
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
        runTrainingFile(directory, file, i, testInfo.outputPath('archive-temp'));
      }
    }
  } finally { await context.close(); }
});
