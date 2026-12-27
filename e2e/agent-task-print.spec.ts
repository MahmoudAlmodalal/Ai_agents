import { expect, test, type Page } from '@playwright/test';
import { copyFileSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { AGENT_TASK_REVIEW_STEPS, AGENT_TASK_REVIEW_SCENARIO, AGENT_TASK_REVIEW_QUESTION, AGENT_TASK_REVIEW_DECISION, AGENT_TASK_REVIEW_TITLE } from '../src/data/agentTaskReview';
import { AGENT_TASK_PRINT_FILENAME, renderAgentTaskPrintSheet } from '../src/lib/agentTaskPrintSheet';

async function verifyHandout(page: Page, path: string, pdfPath: string) {
  expect(readFileSync(path, 'utf8')).toBe(renderAgentTaskPrintSheet());
  const local = pathToFileURL(path).href;
  const requests: string[] = [];
  page.on('request', request => { if (/^https?:/.test(request.url())) requests.push(request.url()); });
  await page.goto(local);
  const rounds = page.locator('.round');
  await expect(rounds).toHaveCount(4);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(rounds.first()).toContainText(AGENT_TASK_REVIEW_SCENARIO);
  await expect(rounds.first().locator('bdi', { hasText: /^TOKEN_UNDECIDED$/ })).toHaveCount(1);
  for (const [index, step] of AGENT_TASK_REVIEW_STEPS.entries()) {
    const section = rounds.nth(index);
    await expect(section.getByRole('heading', { level: 2 })).toHaveText(step.title);
    await expect(section).toContainText(step.observation);
    await expect(section).toContainText(step.question);
    await expect(page.locator('body')).not.toContainText(step.answer);
    await expect(section.locator('dd .writing-line')).toHaveCount(8);
    expect(await section.locator('.writing-line').allTextContents()).toEqual(Array(8).fill(''));
  }
  const decision = rounds.last();
  await expect(decision).toContainText(AGENT_TASK_REVIEW_QUESTION);
  await expect(page.locator('body')).not.toContainText(AGENT_TASK_REVIEW_DECISION);
  await expect(decision.locator('dd .writing-line')).toHaveCount(10);
  expect(await decision.locator('.writing-line').allTextContents()).toEqual(Array(10).fill(''));
  await expect(page.locator('script, form, input')).toHaveCount(0);
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.screen-help')).toBeHidden();
  const printed = await page.pdf({ path: pdfPath, preferCSSPageSize: true, printBackground: false });
  expect(printed.subarray(0, 5).toString()).toBe('%PDF-');
  const info = spawnSync('pdfinfo', [pdfPath], { encoding: 'utf8' });
  expect(info.status, info.stderr).toBe(0);
  expect(info.stdout).toMatch(/Pages:\s+4\b/);
  expect(info.stdout).toMatch(/Page size:.*\(A4\)/);
  for (const [index, keyword] of ['TOKEN_UNDECIDED', 'V1', 'notes.txt', '4/4'].entries()) {
    const n = String(index + 1);
    const content = spawnSync('pdftotext', ['-f', n, '-l', n, pdfPath, '-'], { encoding: 'utf8' });
    expect(content.status, content.stderr).toBe(0);
    expect(content.stdout).toContain(keyword);
  }
  expect(requests).toEqual([]);
}

for (const javaScriptEnabled of [true, false]) {
  test(`agent task print file is native and prints four blank A4 pages (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/learn#learn-agent-task-review');
      const review = page.getByRole('region', { name: AGENT_TASK_REVIEW_TITLE, exact: true });
      const print = review.getByRole('link', { name: 'نزّل ورقة مراجعة المهمة للطباعة (HTML)', exact: true });
      await expect(print).toHaveAccessibleDescription(/افتح نسخة HTML بالمتصفح واطبع على A4.*بدون إجابات/);
      expect((await print.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(downloads).toBe(0);
      await context.setOffline(true);
      const [download] = await Promise.all([page.waitForEvent('download'), print.press('Enter')]);
      expect(download.suggestedFilename()).toBe(AGENT_TASK_PRINT_FILENAME);
      expect(downloads).toBe(1);
      const path = testInfo.outputPath(AGENT_TASK_PRINT_FILENAME);
      copyFileSync((await download.path())!, path);
      const local = await context.newPage();
      await verifyHandout(local, path, testInfo.outputPath('rounds.pdf'));
    } finally { await context.close(); }
  });
}

test('the extracted materials index opens the same agent task handout without the network or scripts', async ({ page, browser }, testInfo) => {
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
    const link = reader.getByRole('link', { name: 'افتح ورقة مراجعة المهمة للطباعة (HTML)', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const path = root + '/resources/local-labs/' + AGENT_TASK_PRINT_FILENAME;
    await link.press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(path).href);
    await verifyHandout(reader, path, testInfo.outputPath('archive-rounds.pdf'));
  } finally { await context.close(); }
});
