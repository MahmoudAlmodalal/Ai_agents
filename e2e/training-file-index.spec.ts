import { expect, test } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { TRAINING_FILE_INDEX_PATH, trainingFileEntryId } from '../src/lib/trainingFileIndex';

for (const personal of [false, true]) {
  test(`extracted ${personal ? 'personal' : 'materials'} ZIP has a native exact filename index without private data`, async ({ page, browser }, testInfo) => {
    await page.goto('/learn/training-files');
    const online=await page.locator('[data-training-kind]').evaluateAll(rows=>rows.map(row=>({kind:row.getAttribute('data-training-kind'),path:row.getAttribute('data-training-path'),filename:row.querySelector('bdi')!.textContent})));
    expect(online).toHaveLength(77);
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
    const [archive] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: personal ? 'تنزيل الحزمة مع سجلاتي' : 'تنزيل مواد المسار فقط', exact: true }).press('Enter'),
    ]);
    const root = testInfo.outputPath('archive');
    const extract = spawnSync('python3', ['-m', 'zipfile', '-e', (await archive.path())!, root], { encoding: 'utf8' });
    expect(extract.status, extract.stderr).toBe(0);
    const manifest = JSON.parse(readFileSync(root + '/resources/availability-manifest.json', 'utf8'));
    expect(manifest.trainingFileIndex).toEqual({ path: TRAINING_FILE_INDEX_PATH, entries: 77, scope: 'authored-training-file-shortcuts' });
    const readme = readFileSync(root + '/README.md', 'utf8');
    expect(readme).toContain(TRAINING_FILE_INDEX_PATH);

    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const finder = await context.newPage();
      const requests: string[] = [];
      finder.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
      const fileIndex = pathToFileURL(root + '/' + TRAINING_FILE_INDEX_PATH).href;
      const courseIndex = pathToFileURL(root + '/index.html').href;
      if (personal) {
        await finder.goto(fileIndex);
        await expect(finder.locator('a[href="../index.html"]')).toHaveCount(0);
        expect(existsSync(root + '/index.html')).toBe(false);
      } else {
        await finder.goto(courseIndex);
        const entry = finder.getByRole('link', { name: 'افتح اختصار أسماء ملفات التدريب', exact: true });
        await entry.press('Enter');
        await expect(finder).toHaveURL(fileIndex);
        await expect(finder.getByRole('link', { name: 'ارجع لفهرس مواد المسار' })).toHaveAttribute('href', '../index.html');
      }
      await expect(finder.getByRole('heading', { level: 1 })).toHaveText('اختصار أسماء ملفات التدريب');
      const archiveEntries=await finder.locator('[data-training-kind]').evaluateAll(rows=>rows.map(row=>({kind:row.getAttribute('data-training-kind'),path:row.querySelector('.filename')!.getAttribute('href')!.slice(3),filename:row.querySelector('.filename bdi')!.textContent})));
      expect(archiveEntries).toEqual(online);
      await expect(finder.getByText(/بحث المتصفح/)).toBeVisible();
      await expect(finder.locator('script, form, iframe')).toHaveCount(0);
      const nav = finder.getByRole('navigation', { name: 'أنواع ملفات التدريب المرفقة' });
      const counts = [53, 3, 5, 7, 7, 1, 1];
      const kinds = ['core-files', 'core-packs', 'diagram-files', 'production-files', 'production-worksheets', 'training-log', 'next-action-card'];
      await expect(nav.getByRole('link')).toHaveCount(7);
      for (const [index, kind] of kinds.entries()) {
        await nav.getByRole('link').nth(index).press('Enter');
        await expect(finder).toHaveURL(fileIndex + '#' + kind);
        await expect(finder.locator('#' + kind)).toBeFocused();
        const section = finder.locator(`section[aria-labelledby="${kind}"]`);
        const rows = section.locator('[data-training-kind]');
        await expect(rows).toHaveCount(counts[index]);
        const labels = await rows.locator('.filename bdi').allTextContents();
        expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'en')));
        for (const row of await rows.all()) {
          const link = row.locator('.filename');
          expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          // At 320px the compact names should stay intact on one visual line.
          expect(await link.locator('bdi').evaluate(node => {
            const range = document.createRange(); range.selectNodeContents(node); return range.getClientRects().length;
          })).toBe(1);

          const path = (await link.getAttribute('href'))!;
          expect(path.startsWith('../')).toBe(true);
          expect(existsSync(root + '/' + path.slice(3))).toBe(true);
          await expect(row.locator('[data-extracted-path]')).toHaveText(path.slice(3));

        }
        const firstRow=rows.first();
        const pathSummary=firstRow.locator('details summary');
        const extractedPath=firstRow.locator('[data-extracted-path]');
        await expect(extractedPath).toBeHidden();
        expect((await pathSummary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await pathSummary.press('Enter');
        await expect(pathSummary).toBeFocused();
        await expect(extractedPath).toBeVisible();
        expect(await extractedPath.textContent()).toBe((await firstRow.locator('.filename').getAttribute('href'))!.slice(3));
        if(kind==='core-packs') await expect(firstRow).toContainText('وليس ZIP آخر');
        expect(await finder.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await pathSummary.press('Enter');
        await expect(extractedPath).toBeHidden();
        await section.getByRole('link', { name: 'ارجع لفهرس الأنواع', exact: true }).press('Enter');
        await expect(nav).toBeFocused();
      }
      expect(await finder.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      // Native filename links target actual extracted sources, not virtual ZIPs.
      for (const [name, path] of [
        ['افتح الملف: quantity_lab.py', 'course/topics/python-backend-foundation/labs/quantity_lab.py'],
        ['افتح تعليمات حزمة المصادر: next-layout-lab-sources.zip', 'course/topics/nextjs-app-router/build-sources/README.md'],
        ['افتح الملف: borrowhub-use-case.puml', 'course/topics/use-case-diagram/examples/borrowhub-use-case.puml'],
        ['افتح الملف: handoff_evidence_lab.py', 'resources/production-labs/handoff_evidence_lab.py'],
        ['افتح الملف: case-study.md', 'resources/production-worksheets/case-study.md'],
        ['افتح الملف: local-lab-evidence.md', 'resources/local-labs/local-lab-evidence.md'],
        ['افتح الملف: course-next-action.txt', 'resources/project-drafts/course-next-action.txt'],
      ]) {
        const link = finder.getByRole('link', { name, exact: true });
        await expect(link).toHaveAttribute('href', '../' + path);
        const dest = pathToFileURL(root + '/' + path).href;
        const opened = Promise.any([
          finder.waitForEvent('download', { timeout: 6000 }).then(file => ({ file })),
          finder.waitForURL(dest, { timeout: 6000 }).then(() => ({ file: null })),
        ]);
        await link.press('Enter');
        const { file } = await opened;
        if (file) expect(readFileSync((await file.path())!)).toEqual(readFileSync(root + '/' + path));
        else { await expect(finder).toHaveURL(dest); await finder.goBack(); }
      }
      // An exact return must focus the original filename even when opening
      // the explanation in a fresh document, not only via browser Back.
      const representatives = [
        'quantity_lab.py', 'prototype_return_lab.html', 'mock_data_review_lab.mjs',
        'git_ignore_history_lab.sh', 'django_choices_lab.py', 'compose_config_lab.py',
        'next-layout-lab-sources.zip', 'expected-meaning.mmd', 'borrowhub-use-case.puml',
        'handoff_evidence_lab.py', 'course-next-action.txt',
      ];
      for (const filename of representatives) {
        const source = finder.getByRole('link', { name: (filename.endsWith('.zip') ? 'افتح تعليمات حزمة المصادر: ' : 'افتح الملف: ') + filename, exact: true });
        const row = source.locator('..');
        const path = (await source.getAttribute('href'))!.slice(3);
        const id = trainingFileEntryId(path);
        await expect(source).toHaveAttribute('id', id);
        const contextLink = row.locator('.context');
        const target = new URL((await contextLink.getAttribute('href'))!, fileIndex).href;
        await contextLink.press('Enter');
        await expect(finder).toHaveURL(target);
        const back = finder.getByRole('link', { name: 'ارجع لمدخل الملف في فهرس التدريب: ' + filename, exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(back).toBeVisible();
        await back.press('Enter');
        await expect(finder).toHaveURL(fileIndex + '#' + id);
        await expect(source).toBeFocused();
        await expect(source).toBeInViewport();
        expect(await finder.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      const guide = finder.getByRole('link', { name: 'اقرأ دليل مختبر المحاضرة 20' });
      await guide.press('Enter');
      await expect(finder).toHaveURL(pathToFileURL(root + '/resources/production-labs/read.html').href + '#read-production-lab-20');
      await expect(finder.locator('#read-production-lab-20')).toBeFocused();
      await finder.goBack();
      await finder.locator('#production-files').screenshot({ path: testInfo.outputPath('file-index-production-title.png') });
      await finder.locator('section[aria-labelledby="core-packs"]').screenshot({ path: testInfo.outputPath('file-index-packs-320.png') });
      expect(requests).toEqual([]);
    } finally { await context.close(); }
  });
}
