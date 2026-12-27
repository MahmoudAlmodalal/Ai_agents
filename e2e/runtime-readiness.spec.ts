import { expect, test, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { formatBidiString } from '../src/components/BidiText';
import { LAB_RUNTIME_GROUPS, LAB_RUNTIME_READINESS_HELP } from '../src/data/localLabs';

async function verifyRuntimeExamples(page: Page, scope: 'learn' | 'archive', screenshotDir: (name: string) => string) {
  const picker = page.getByRole('navigation', { name: 'اختَر بيئة المختبر' });
  let downloads = 0;
  page.on('download', () => downloads++);
  for (const [i, runtime] of LAB_RUNTIME_GROUPS.entries()) {
    await picker.getByRole('link').nth(i).press('Enter');
    const heading = page.locator('#' + scope + '-lab-runtime-' + runtime.id);
    await expect(heading).toBeFocused();
    const group = heading.locator('..');
    const example = group.locator('[data-runtime-readiness-example="' + runtime.id + '"]');
    const commands = group.getByLabel('أوامر التحقق من ' + runtime.label);
    if (runtime.commands.length) {
      await expect(example).toBeHidden();
      await page.keyboard.press('Tab');
      const summary = group.locator('summary');
      await expect(summary).toBeFocused();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(commands).toBeVisible();
      expect(await commands.textContent()).toBe(runtime.commands.join('\n'));
      await expect(group).toContainText(LAB_RUNTIME_READINESS_HELP);
      await page.keyboard.press('Tab');
      await expect(commands).toBeFocused();
      expect(await commands.evaluate(el => [getComputedStyle(el).direction, getComputedStyle(el).textAlign, el.scrollWidth <= el.clientWidth])).toEqual(['ltr', 'left', true]);
      if (runtime.id === 'python') await commands.screenshot({ path: screenshotDir(scope + '-python-commands.png') });
    } else {
      await expect(commands).toHaveCount(0);
      await expect(group.locator('summary')).toHaveCount(0);
    }
    await expect(example).toBeVisible();
    await expect(example).toContainText('مثال افتراضي');
    await expect(example).toContainText(runtime.readiness.observation);
    await expect(example).toContainText(scope === 'learn' ? formatBidiString(runtime.readiness.decision) : runtime.readiness.decision);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
  expect(downloads).toBe(0);
}

for (const javaScriptEnabled of [true, false]) {
  test(`all six runtime choices show hypothetical readiness decisions without detecting or executing tools (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/learn#learn-local-labs');
      await verifyRuntimeExamples(page, 'learn', name => testInfo.outputPath(name));
    } finally { await context.close(); }
  });
}

test('the extracted materials directory teaches the same runtime decisions offline', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const [archive] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).press('Enter')]);
  const root = testInfo.outputPath('materials');
  const result = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(result.status, result.stderr).toBe(0);
  const context = await browser.newContext({ javaScriptEnabled: false, offline: true, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/index.html').href + '#archive-local-labs');
    await verifyRuntimeExamples(reader, 'archive', name => testInfo.outputPath(name));
  } finally { await context.close(); }
});
