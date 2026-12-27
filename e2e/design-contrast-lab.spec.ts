import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/design-md-spec';
const anchor = 'design-contrast-local-lab';
const title = 'مختبر محلي: قِس تباين الزر في حالته الفعلية';

for (const javaScriptEnabled of [true, false]) {
  test(`Design contrast lab opens from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab).toContainText('المقارنة بالحد تتم قبل تقريب النسبة');
      await expect(lab).toContainText('ليس فحصًا شاملًا لـWCAG');
      const code = lab.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('ratio >= LIMIT');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر قياس التباين' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('the extracted Design contrast lab measures actual hover and keyboard states and rejects gradients', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('design-contrast-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const readerContext = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  const runContext = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  await runContext.route(/^https?:/, route => route.abort());
  await readerContext.route(/^https?:/, route => route.abort());
  try {
    const reader = await readerContext.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/design-md-spec/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = (await section.locator('pre code').textContent())!;
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const file = directory + '/design_contrast_lab.html';
    writeFileSync(file, code, 'utf8');
    const lab = await runContext.newPage();
    await lab.goto(pathToFileURL(file).href);
    const original = lab.locator('#original');
    const proposal = lab.locator('#proposal');
    const a = lab.locator('#original-result');
    const b = lab.locator('#proposal-result');
    const gradient = lab.locator('#complex-result');
    await expect(a).toContainText('default | rgb(255, 255, 255) / rgb(5, 150, 105) | 3.77:1 | تحت حد النص');
    await expect(b).toContainText('default | rgb(255, 255, 255) / rgb(4, 120, 87) | 5.48:1 | يحقق حد النص هنا');
    await expect(gradient).toContainText('UNKNOWN');
    await original.hover();
    await expect(a).toContainText('hover | rgb(255, 255, 255) / rgb(4, 120, 87) | 5.48:1');
    await lab.mouse.move(0, 0);
    await expect(a).toContainText('default |');
    await lab.keyboard.press('Tab');
    await expect(original).toBeFocused();
    await expect(a).toContainText('focus-visible |');
    await expect(a).toContainText('3.77:1 | تحت حد النص');
    await expect(a).toContainText('outline موجود في CSS');
    await lab.keyboard.press('Tab');
    await expect(proposal).toBeFocused();
    await expect(b).toContainText('focus-visible |');
    await expect(b).toContainText('5.48:1 | يحقق حد النص هنا');
    await expect(proposal).toHaveCSS('outline-width', '3px');
    await proposal.hover();
    await expect(b).toContainText('hover + focus-visible');
    await expect(b).toContainText('rgb(6, 95, 70)');
    await expect(b).toContainText('يحقق حد النص هنا');
    for (const button of await lab.getByRole('button').all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await lab.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const noScripts = await readerContext.newPage();
    await noScripts.goto(pathToFileURL(file).href);
    await expect(noScripts.locator('output')).toHaveCount(3);
    for (const output of await noScripts.locator('output').all()) await expect(output).toContainText('لم يُقَس');
    const mutated = directory + '/bad-proposal.html';
    const bad = code.replace('.proposal { background: #047857; }', '.proposal { background: #059669; }');
    expect(bad).not.toBe(code);
    writeFileSync(mutated, bad, 'utf8');
    await lab.goto(pathToFileURL(mutated).href);
    await lab.mouse.move(0, 0);
    await expect(lab.locator('#proposal-result')).toContainText('3.77:1 | تحت حد النص');
    const noOutline = directory + '/no-outline.html';
    const missing = code.replace('outline: 3px solid #172033; outline-offset: 4px;', 'outline: none;');
    expect(missing).not.toBe(code);
    writeFileSync(noOutline, missing, 'utf8');
    await lab.goto(pathToFileURL(noOutline).href);
    await lab.keyboard.press('Tab');
    await expect(lab.locator('#original')).toBeFocused();
    await expect(lab.locator('#original-result')).toContainText('لا outline مقاس');
    await expect(lab.locator('#original-result')).toContainText('3.77:1 | تحت حد النص');
  } finally { await readerContext.close(); await runContext.close(); }
});
