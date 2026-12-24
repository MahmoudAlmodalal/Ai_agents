import { expect, test, type Page } from '@playwright/test';
import { copyFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { LAB_EVIDENCE_ROUNDS } from '../src/data/labEvidenceActivity';
import { LAB_EVIDENCE_PRINT_FILENAME, renderLabEvidencePrintSheet } from '../src/lib/labEvidencePrintSheet';

async function verifyHandout(page: Page, path: string, pdfPath: string) {
  expect(readFileSync(path, 'utf8')).toBe(renderLabEvidencePrintSheet());
  const local = pathToFileURL(path).href;
  const requests: string[] = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  await page.goto(local);
  const rounds = page.locator('.round');
  await expect(rounds).toHaveCount(3);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  for (const [index, round] of LAB_EVIDENCE_ROUNDS.entries()) {
    const section = rounds.nth(index);
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(round.title);
    await expect(section).toContainText(round.situation);
    await expect(section).toContainText(round.question);
    await expect(section).not.toContainText(round.observation);
    await expect(section).not.toContainText(round.limitation);
    await expect(section.locator('dd .writing-line')).toHaveCount(10);
    expect(await section.locator('.writing-line').allTextContents()).toEqual(Array(await section.locator('.writing-line').count()).fill(''));
  }
  await expect(page.locator('script, form, input')).toHaveCount(0);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.screen-help')).toBeHidden();
  const printed = await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: false });
  expect(printed.subarray(0, 5).toString()).toBe('%PDF-');
  const info = spawnSync('pdfinfo', [pdfPath], { encoding: 'utf8' });
  expect(info.status, info.stderr).toBe(0);
  expect(info.stdout).toMatch(/Pages:\s+3\b/);
  expect(info.stdout).toMatch(/Page size:.*\(A4\)/);
  for (const [index, keyword] of ['Git', 'SELECT', 'SQLite'].entries()) {
    const n = String(index + 1);
    const content = spawnSync('pdftotext', ['-f', n, '-l', n, pdfPath, '-'], { encoding: 'utf8' });
    expect(content.status, content.stderr).toBe(0);
    expect(content.stdout).toContain(keyword);
  }
  expect(requests).toEqual([]);
}

for (const javaScriptEnabled of [true, false]) {
  test(`evidence auction print file is native and prints three blank A4 rounds (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-lab-evidence-auction');
      const auction = page.getByRole('region', { name: 'مزاد الدليل', exact: true });
      const print = auction.getByRole('link', { name: 'نزّل ورقة الطالب للطباعة (HTML)', exact: true });
      await expect(print).toHaveAccessibleDescription(/افتحها بالمتصفح واطبع على A4.*بدون إجابات/);
      expect((await print.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(downloads).toBe(0);
      await context.setOffline(true);
      const [download] = await Promise.all([page.waitForEvent('download'), print.press('Enter')]);
      expect(download.suggestedFilename()).toBe(LAB_EVIDENCE_PRINT_FILENAME);
      expect(downloads).toBe(1);
      const path = testInfo.outputPath(LAB_EVIDENCE_PRINT_FILENAME);
      copyFileSync((await download.path())!, path);
      const local = await context.newPage();
      await verifyHandout(local, path, testInfo.outputPath('rounds.pdf'));
    } finally { await context.close(); }
  });
}

test('the extracted materials index opens the same printable handout without the network or scripts', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click()]);
  const root = testInfo.outputPath('materials');
  const extraction = spawnSync('python3', ['-m', 'zipfile', '-e', (await download.path())!, root], { encoding: 'utf8' });
  expect(extraction.status, extraction.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  await context.route(/^https?:/, route => route.abort());
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/index.html').href + '#archive-local-labs');
    const link = reader.getByRole('link', { name: 'افتح ورقة الطالب للطباعة (HTML)', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const path = root + '/resources/local-labs/' + LAB_EVIDENCE_PRINT_FILENAME;
    await link.press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(path).href);
    await verifyHandout(reader, path, testInfo.outputPath('archive-rounds.pdf'));
  } finally { await context.close(); }
});
