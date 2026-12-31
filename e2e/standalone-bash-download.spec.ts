import { pathToFileURL } from 'node:url';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { STANDALONE_BASH_LABS } from '../src/data/standaloneBashLabs';

function runDownloadedBash(directory: string, file: string, i: number, temp: string) {
  // Run only explicitly reviewed exact files in an isolated training directory.
  // The script intentionally leaves its unique fixture for inspection.
  const root = join(temp, STANDALONE_BASH_LABS[i].slug);
  mkdirSync(root, { recursive: true });
  const result = spawnSync('bash', [file], {
    cwd: directory, encoding: 'utf8', timeout: 20000,
    env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, TMPDIR: root,
      GIT_DIR: join(directory, 'not-a-repo'), GIT_WORK_TREE: directory, GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: 'user.name', GIT_CONFIG_VALUE_0: 'Parent fixture only', GIT_ALLOW_PROTOCOL: 'file' },
  });
  expect(result.status, result.stderr).toBe(0);
  const lines = result.stdout.trim().split('\n');
  const training = lines.find(line => line.startsWith('Training folder: '))!.slice('Training folder: '.length);
  expect(training.startsWith(root + '/')).toBe(true);
  expect(readdirSync(root)).toHaveLength(1);
  if (i === 0) {
    expect(lines).toContain('A: old file tracked; new file ignored');
    expect(lines).toContain('B: old file now untracked; working file still present');
    expect(lines).toContain('C: old snapshot still contains the filename');
    expect(lines).toContain('D: excluding parent hides README despite file exception');
    expect(lines).toContain('E: ignore children; only README staged, cache still ignored');
    expect(lines.at(-1)).toBe('No remote; no real project or credentials checked');
  } else if (i === 1) {
    const local = lines.filter(line => /^[0-9a-f]{40,64}$/.test(line));
    const remote = lines.flatMap(line => line.match(/^([0-9a-f]{40,64})\trefs\/heads\/docs\/srs-specification$/)?.[1] ?? []);
    expect(lines).toContain('No matching ref (exit 2)');
    expect(local).toHaveLength(3);
    expect(local[0]).toBe(local[1]);
    expect(local[2]).not.toBe(local[0]);
    expect(remote).toEqual([local[0], local[0]]);
    expect(lines).toContain('Read origin (fetch): '+local[0]+'\trefs/heads/docs/srs-specification');
    expect(lines).toContain('Verified push destination: '+local[2]+'\trefs/heads/docs/srs-specification');
    expect(lines).toContain('Local tracking ref: '+local[2]);
    expect(lines).toContain('Both remote paths and file contents checked');
    expect(lines.at(-1)).toBe('End of local exercise; no GitHub upload');
  } else if (i === 2) {
    expect(lines).toContain('MM card.txt');
    expect(lines).toContain('?? notes.txt');
    expect(lines.at(-1)).toBe('Staged human change preserved; review unexpected unstaged changes');
    expect(readFileSync(join(training, 'work', 'card.txt'), 'utf8')).toBe('label=Request loan\npadding=8\nfocus=none\n');
  } else {
    expect(lines.slice(1)).toEqual(['077 directory: 700', '077 file: 600', '027 directory: 750', '027 file: 640',
      '027 mktemp file: 600', 'Previously created file: 640', '077 after rewriting existing file: 640', 'Expected creation modes matched']);
    const group = join(training, 'group-read');
    expect(readFileSync(join(group, 'sample.txt'), 'utf8')).toBe('rewritten training text\n');
    expect(statSync(join(group, 'sample.txt')).mode & 0o777).toBe(0o640);
    const restricted = readdirSync(group).filter(name => name.startsWith('restricted.'));
    expect(restricted).toHaveLength(1);
    expect(statSync(join(group, restricted[0])).mode & 0o777).toBe(0o600);
    const source = readFileSync(file, 'utf8');
    const probeRoot = join(temp, 'umask-probes');
    mkdirSync(probeRoot, { recursive: true });
    const run = (program: string) => spawnSync('bash', ['-s'], {
      input: program, cwd: directory, encoding: 'utf8', timeout: 10000,
      env: { NODE_ENV: 'test', PATH: process.env.PATH!, HOME: directory, TMPDIR: probeRoot },
    });
    const independent = run('umask 022\n' + source + '\nprintf "Parent mask: %s\\n" "$(umask)"\n');
    expect(independent.status, independent.stderr).toBe(0);
    expect(independent.stdout.trim().split('\n').at(-1)).toBe('Parent mask: 0022');
    const mutations = [
      source.replace('restricted=$(mktemp "$lab/group-read/restricted.XXXXXX")', 'restricted="$lab/group-read/ordinary.txt"\ntouch "$restricted"'),
      source.replace(' "rewritten training text" > "$lab/group-read/sample.txt"', ' "not the intended rewrite" > "$lab/group-read/sample.txt"'),
    ];
    for (const wrong of mutations) {
      expect(wrong).not.toBe(source);
      const rejected = run(wrong);
      expect(rejected.status).not.toBe(0);
      expect(rejected.stdout).not.toContain('Expected creation modes matched');
    }
  }
}

for (const javaScriptEnabled of [true, false]) {
  test(`standalone Bash lab downloads match authored code and run isolated (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const directory = testInfo.outputPath('training');
      mkdirSync(directory, { recursive: true });
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [i, lab] of STANDALONE_BASH_LABS.entries()) {
        await page.goto('/learn/' + lab.slug + '#' + lab.anchor);
        const section = page.locator(`[aria-labelledby="${lab.anchor}"]`);
        const code = (await section.locator('pre code').textContent())!;
        const link = section.getByRole('link', { name: 'تنزيل ملف المختبر: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('download', lab.filename);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        await expect(section).toContainText('شغّله يدويًا من مجلد تدريب منفصل');
        await expect(section).toContainText('يتركه للفحص بعد التشغيل');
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
          runDownloadedBash(directory, file, i, testInfo.outputPath('temporary-training'));
          expect(readdirSync(directory).sort()).toEqual(STANDALONE_BASH_LABS.slice(0, i + 1).map(item => item.filename).sort());
        }
      }
      expect(downloads).toBe(STANDALONE_BASH_LABS.length);
      await page.goto('/learn/react-components-state#react-list-key-identity');
      await expect(page.getByRole('link', { name: /تنزيل ملف المختبر:/ })).toHaveCount(0);
    } finally { await context.close(); }
  });
}

test('both extracted archives include reviewed Bash lab files and the public directory links to the sources', async ({ page, browser }, testInfo) => {
  const { standaloneBashLabArchivePath } = await import('../src/data/standaloneBashLabs');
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
    const directory = testInfo.outputPath('isolated-bash');
    mkdirSync(directory, { recursive: true });
    for (const root of roots) {
      const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
      expect(manifest.includedStandaloneBashLabs).toHaveLength(STANDALONE_BASH_LABS.length);
      expect(manifest.includedStandaloneBrowserLabs).toHaveLength(9);
      expect(manifest.includedStandalonePythonLabs).toHaveLength(30);
      expect(manifest.includedStandaloneNodeLabs).toHaveLength(6);
      for (const [i, lab] of STANDALONE_BASH_LABS.entries()) {
        const path = standaloneBashLabArchivePath(lab);
        expect(manifest.includedStandaloneBashLabs).toContainEqual({
          topicSlug: lab.slug, anchor: lab.anchor, filename: lab.filename, path,
          source: 'exact-authored-lesson-code', runtime: 'bash', setup: lab.setup, execution: 'manual-terminal',
        });
        const bytes = readFileSync(root + '/' + path);
        await reader.goto(pathToFileURL(root + '/course/topics/' + lab.slug + '/lesson.html').href + '#' + lab.anchor);
        const section = reader.locator(`[aria-labelledby="${lab.anchor}"]`);
        expect(bytes).toEqual(Buffer.from((await section.locator('pre code').textContent())!, 'utf8'));
        const link = section.getByRole('link', { name: 'افتح مصدر Bash المرفق: ' + lab.filename, exact: true });
        await expect(link).toHaveAttribute('href', './labs/' + lab.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(section).toContainText('فتح المصدر لا ينفّذه');
        if (root === roots[1]) {
          expect(bytes).toEqual(readFileSync(roots[0] + '/' + path));
          continue;
        }
        const index = pathToFileURL(root + '/index.html').href;
        await reader.goto(index + '#archive-local-labs');
        const fileLink = reader.getByRole('region', { name: 'مختبرات التشغيل المحلي (56)' }).getByRole('link', { name: 'افتح مصدر Bash المرفق: ' + lab.filename, exact: true });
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
        runDownloadedBash(directory, file, i, testInfo.outputPath('temporary-training'));
        expect(readdirSync(directory).sort()).toEqual(STANDALONE_BASH_LABS.slice(0, i + 1).map(item => item.filename).sort());
      }
    }
  } finally { await context.close(); }
});

test('the saved Linux umask lab downloads exact source and runs while genuinely offline', async ({ page, context }, testInfo) => {
  const lab = STANDALONE_BASH_LABS[3];
  const route = '/learn/' + lab.slug + '#' + lab.anchor;
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route);
  const locator = `[aria-labelledby="${lab.anchor}"]`;
  const source = (await page.locator(locator).locator('pre code').textContent())!;
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20000 }).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 90000 });
  if (await error.isVisible()) throw Error(await error.innerText());
  const fresh = await context.newPage();
  await fresh.setViewportSize({ width: 320, height: 800 });
  const cdp = await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  const section = fresh.locator(locator);
  expect(await section.locator('pre code').textContent()).toBe(source);
  const { getTopicLearningContent } = await import('../src/lib/learningContent');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent(lab.slug)!.contentVersion));
  const link = section.getByRole('link', { name: 'تنزيل ملف المختبر: ' + lab.filename, exact: true });
  const [download] = await Promise.all([fresh.waitForEvent('download'), link.press('Enter')]);
  expect(download.suggestedFilename()).toBe(lab.filename);
  const bytes = readFileSync(await download.path());
  expect(bytes).toEqual(Buffer.from(source, 'utf8'));
  const directory = testInfo.outputPath('training');
  mkdirSync(directory, { recursive: true });
  const file = join(directory, lab.filename);
  writeFileSync(file, bytes);
  runDownloadedBash(directory, file, 3, testInfo.outputPath('temporary-training'));
  await fresh.addStyleTag({ content: 'html { font-size: 32px !important; }' });
  expect(await fresh.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
