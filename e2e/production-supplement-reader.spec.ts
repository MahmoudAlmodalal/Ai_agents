import { expect, test } from '@playwright/test';
import { LOCAL_LAB_LOG, LOCAL_LAB_LOG_FILENAME } from '../src/data/localLabs';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {
  PRODUCTION_SUPPLEMENT_READER_ENTRIES, PRODUCTION_SUPPLEMENT_READER_PATH,
  PRODUCTION_SUPPLEMENT_READER_INDEX_ID, PRODUCTION_SUPPLEMENT_READER_RESOURCE,
} from '../src/lib/productionSupplementReader';
import { ARCHIVE_PRODUCTION_SUPPLEMENT_ID } from '../src/data/productionSupplementDirectory';

for (const personal of [false, true]) {
  test(`extracted ${personal ? 'personal' : 'materials'} ZIP has exact offline code, expected outputs and native source links`, async ({ page, browser }, testInfo) => {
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
    expect(manifest.includedProductionSupplementReader).toEqual(PRODUCTION_SUPPLEMENT_READER_RESOURCE);
    expect(manifest.includedProductionSupplementLabs).toHaveLength(7);
    expect(manifest.includedLocalLabExamples).toHaveLength(56);
    expect(manifest.includedProductionWorksheets).toHaveLength(7);
    expect(readFileSync(root + '/resources/local-labs/' + LOCAL_LAB_LOG_FILENAME, 'utf8')).toBe(LOCAL_LAB_LOG);

    const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const reader = await context.newPage();
      const requests: string[] = [];
      let downloads = 0;
      reader.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
      reader.on('download', () => downloads++);
      const guide = pathToFileURL(root + '/' + PRODUCTION_SUPPLEMENT_READER_PATH).href;
      const index = pathToFileURL(root + '/index.html').href;
      if (personal) {
        await reader.goto(guide);
        await expect(reader.locator('a[href^="../../index.html"]')).toHaveCount(0);
        await expect(reader.getByText(/لا يوجد فهرس مواد كامل في الحزمة الشخصية/)).toBeVisible();
      } else {
        await reader.goto(index + '#' + ARCHIVE_PRODUCTION_SUPPLEMENT_ID);
        const dir = reader.getByRole('region', { name: 'مختبرات الإنتاج الإضافية (7)' });
        await dir.getByRole('link', { name: 'افتح دليل قراءة الكود والمخرجات المتوقعة لكل المختبرات' }).press('Enter');
        await expect(reader).toHaveURL(guide);
        await expect(reader.getByRole('link', { name: 'ارجع لفهرس مواد المسار', exact: true })).toHaveAttribute('href', '../../index.html#' + ARCHIVE_PRODUCTION_SUPPLEMENT_ID);
      }
      await expect(reader.getByRole('heading', { level: 1 })).toHaveText('دليل مختبرات الإنتاج الإضافية');
      await expect(reader.getByText(/ليست المحاضرات التفاعلية الكاملة/)).toBeVisible();
      await expect(reader.locator('script, iframe, form')).toHaveCount(0);
      const guideNav = reader.getByRole('navigation', { name: 'اختَر مختبرًا من الدليل' });
      await expect(guideNav.getByRole('link')).toHaveCount(7);
      const log = reader.getByRole('link', { name: 'افتح سجل المختبر الفارغ: ' + LOCAL_LAB_LOG_FILENAME, exact: true });
      await expect(log).toHaveAttribute('href', '../local-labs/' + LOCAL_LAB_LOG_FILENAME);
      expect((await log.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      for (const item of PRODUCTION_SUPPLEMENT_READER_ENTRIES) {
        const jump = guideNav.getByRole('link', { name: new RegExp(item.resource.filename.replace('.', '\\.')) });
        await expect(jump).toHaveAttribute('href', '#' + item.readerAnchor);
        expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await jump.press('Enter');
        await expect(reader).toHaveURL(guide + '#' + item.readerAnchor);
        await expect(reader.locator('#' + item.readerAnchor)).toBeFocused();
        const article = reader.getByRole('article', { name: `مختبر إضافي للمحاضرة ${item.resource.lesson}: ${item.title}`, exact: true });
        await expect(article.getByLabel(`أمر تشغيل مختبر المحاضرة ${item.resource.lesson}`)).toHaveText('python3 ' + item.resource.filename);
        await expect(article).toContainText(item.limit);
        await expect(article).toContainText(item.archiveNote);
        await expect(article).toContainText(item.projectNext);
        const worksheet = article.getByRole('link', { name: `افتح قالب فحص المحاضرة ${item.resource.lesson}: ${item.worksheet.artifact}`, exact: true });
        await expect(worksheet).toHaveAttribute('href', '../production-worksheets/' + item.worksheet.artifact);
        expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(readFileSync(root + '/resources/production-worksheets/' + item.worksheet.artifact, 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[item.resource.lesson]);
        await article.getByText('اقرأ كود المختبر', { exact: true }).press('Enter');
        expect(await article.locator('[data-lab-source]').textContent()).toBe(item.source);
        const sourceBlock = article.getByLabel(`كود مختبر المحاضرة ${item.resource.lesson}`);
        expect(await sourceBlock.evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        await article.getByText('اكشف المخرجات المتوقعة بعد توقّعك', { exact: true }).press('Enter');
        expect(await article.locator('[data-lab-output]').textContent()).toBe(item.output);
        expect(await article.getByLabel(`مخرجات مختبر المحاضرة ${item.resource.lesson}`).evaluate(node => node.scrollWidth <= node.clientWidth + 1)).toBe(true);
        await expect(article).toContainText(item.reviewHint);
        expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        const link = article.getByRole('link', { name: 'افتح ملف المصدر: ' + item.resource.filename, exact: true });
        await expect(link).toHaveAttribute('href', './' + item.resource.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(readFileSync(root + '/' + item.resource.path, 'utf8')).toBe(item.source);
        if(item.resource.lesson===15||item.resource.lesson===16||item.resource.lesson===17||item.resource.lesson===18||item.resource.lesson===19||item.resource.lesson===20){
          // Execute the actual extracted specimen, not the imported expected text.
          const actual=spawnSync('python3',['-I','-B',root+'/'+item.resource.path],{encoding:'utf8',timeout:10000});
          expect(actual.status,actual.stderr).toBe(0);
          expect(actual.stdout.trimEnd()).toBe(item.output);
          if(item.resource.lesson===15){
            expect(actual.stdout).toContain('explicit skip / missing: PASS; tests=1; failures=0; errors=0; skipped=1; presence=0; title=0');
            expect(actual.stdout).toContain('read error / unmeasured: FAIL; tests=1; failures=0; errors=1; skipped=0; presence=0; title=0');
            expect(actual.stdout).toContain('marked / wrong title: PASS; tests=1; failures=0; errors=0; skipped=0; expectedFailures=1; unexpectedSuccesses=0; title=1');
            expect(actual.stdout).toContain('marked / matching: FAIL; tests=1; failures=0; errors=0; skipped=0; expectedFailures=0; unexpectedSuccesses=1; title=1');
            expect(actual.stdout).toContain('subtests / mixed: FAIL; tests=1; failures=2');
            expect(actual.stdout).toContain('subtests / empty: PASS; tests=1; failures=0; errors=0; skipped=0; visited=-; title=-; passed=-; notVisited=A,B,C');
          }else if(item.resource.lesson===16){
            expect(actual.stdout).toContain('duplicate escaped key: JSON=PASS; contract=FAIL; evidence=NOT_RUN');
            expect(actual.stdout).toContain('duplicate with trailing garbage: JSON=FAIL; contract=NOT_RUN; evidence=NOT_RUN');
          }else if(item.resource.lesson===17){
            expect(actual.stdout).toContain('C / guide-read-only: read OK; no save step in this guide');
            expect(actual.stdout).toContain('D / same guide-read-only: exit=4; read blocked; save NOT_RUN');
            expect(actual.stdout).toContain('E / read from web: exit=4; expected output NOT CREATED');
          }else if(item.resource.lesson===18){
            expect(actual.stdout).toContain('D / inserted HW-73: old=2027-06-14; new=NULL; FAIL compatibility');
            expect(actual.stdout).toContain('D / both rows exist; earlier HW-72 still matches');
            expect(actual.stdout).toContain('E / marker reader: HW-72=2027-06-10; HW-73=NULL; old reader still stale');
            expect(actual.stdout).toContain('F / explicit clear overwritten; FAIL migration');
            expect(actual.stdout).toContain('F / guarded batch: changed=0,1; HW-72=NULL; HW-73=2027-06-10');
          }else if(item.resource.lesson===19){
            expect(actual.stdout).toContain('scoped join: intake=3; rows=3; measured=1; failed=1; unknown=2; duplicate=0; outside=2; conflict=0');
            expect(actual.stdout).toContain('scoped with matching outcomes: intake=3; rows=5; measured=3; failed=1; unknown=0; duplicate=0; outside=2; conflict=0');
          }else{
            expect(actual.stdout).toContain('missing reference: file=UNVERIFIED; reference=NOT_RUN; result=NOT_REVIEWED');
            expect(actual.stdout).toContain('wrong environment: file=MATCH; reference=WRONG_ENVIRONMENT; result=NOT_REVIEWED');
            expect(actual.stdout).toContain('wrong run: file=MATCH; reference=WRONG_RUN; result=NOT_REVIEWED');
          }
        }
        if (!personal) {
          const back = article.getByRole('link', { name: 'ارجع لنفس بطاقة المختبر في فهرس الحزمة', exact: true });
          await back.press('Enter');
          await expect(reader).toHaveURL(index + '#' + item.archiveId);
          await expect(reader.locator('#' + item.archiveId)).toBeFocused();
          const direct = reader.getByRole('link', { name: `اقرأ الكود والمخرجات المتوقعة للمحاضرة ${item.resource.lesson}`, exact: true });
          await direct.press('Enter');
          await expect(reader).toHaveURL(guide + '#' + item.readerAnchor);
        }
        await article.getByRole('link', { name: 'ارجع لفهرس القارئ', exact: true }).press('Enter');
        await expect(reader.locator('#' + PRODUCTION_SUPPLEMENT_READER_INDEX_ID)).toBeFocused();
        expect(downloads).toBe(0);
      }
      const logDest = pathToFileURL(root + '/resources/local-labs/' + LOCAL_LAB_LOG_FILENAME).href;
      const logOpened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ file })),
        reader.waitForURL(logDest, { timeout: 6000 }).then(() => ({ file: null })),
      ]);
      await log.press('Enter');
      const logOpen = await logOpened;
      if (logOpen.file) expect(readFileSync((await logOpen.file.path())!, 'utf8')).toBe(LOCAL_LAB_LOG);
      else await expect(reader).toHaveURL(logDest);
      await reader.goto(guide + '#read-production-lab-20');
      const caseLink = reader.getByRole('link', { name: 'افتح قالب فحص المحاضرة 20: case-study.md', exact: true });
      const caseDest = pathToFileURL(root + '/resources/production-worksheets/case-study.md').href;
      const caseOpened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ file })),
        reader.waitForURL(caseDest, { timeout: 6000 }).then(() => ({ file: null })),
      ]);
      await caseLink.press('Enter');
      const caseOpen = await caseOpened;
      if (caseOpen.file) expect(readFileSync((await caseOpen.file.path())!, 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[20]);
      else await expect(reader).toHaveURL(caseDest);
      await reader.goto(guide + '#read-production-lab-20');
      const source = reader.getByRole('link', { name: 'افتح ملف المصدر: handoff_evidence_lab.py', exact: true });
      const dest = pathToFileURL(root + '/resources/production-labs/handoff_evidence_lab.py').href;
      const opened = Promise.any([
        reader.waitForEvent('download', { timeout: 6000 }).then(file => ({ file })),
        reader.waitForURL(dest, { timeout: 6000 }).then(() => ({ file: null })),
      ]);
      await source.press('Enter');
      const { file } = await opened;
      if (file) expect(readFileSync((await file.path())!, 'utf8')).toBe(PRODUCTION_SUPPLEMENT_READER_ENTRIES[6].source);
      else await expect(reader).toHaveURL(dest);
      expect(requests).toEqual([]);
    } finally { await context.close(); }
  });
}
