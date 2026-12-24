import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const route = '/learn/design-system-rules';
const anchor = 'design-token-local-lab';
const title = 'مختبر محلي: لون واحد، معنيان مختلفان';

for (const javaScriptEnabled of [true, false]) {
  test(`Design token lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example).toContainText('نسمّي الرمز الدلالي بحسب وظيفته');
      await expect(example).toContainText('حتى بدون JavaScript');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('var(--action-primary)');
      await expect(example).toContainText('لا تدّعِ اجتياز معايير التباين');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر الرموز الدلالية' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the extracted Design token lab shows independent semantic colors without scripts or a network', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('tokens-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  await context.route(/^https?:/, route => route.abort());
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/design-system-rules/lesson.html').href + '#' + anchor);
    const table = reader.getByRole('table').filter({ hasText: 'معرف الشاشة' });
    const expected = [
      ['SCR-01', '/', 'الرئيسية والتعريف'],
      ['SCR-02', '/equipment', 'تصفح المعدات'],
      ['SCR-03', '/equipment/[id]', 'تفاصيل المعدة ونموذج الطلب'],
      ['SCR-04', '/dashboard/loans', 'لوحة إعارات الطالب'],
      ['SCR-05', '/staff/requests', 'لوحة مراجعة وتسليم المشرف'],
      ['SCR-06', '/staff/inspections', 'فحص الاسترجاع وتوثيق الأضرار'],
    ];
    await expect(table.locator('tbody tr')).toHaveCount(6);
    for (const [index, [id, route, name]] of expected.entries()) {
      const row = table.locator('tbody tr').nth(index);
      await expect(row.locator('td').nth(0)).toHaveText(id);
      await expect(row.locator('td').nth(1).locator('code')).toHaveText(route);
      await expect(row.locator('td').nth(1)).toContainText(name);
    }

    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('var(--status-available)');
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const file = directory + '/design_tokens_lab.html';
    writeFileSync(file, code!, 'utf8');
    const lab = await context.newPage();
    await lab.goto(pathToFileURL(file).href);
    const color = (selector: string) => lab.locator(selector).evaluate(el => getComputedStyle(el).backgroundColor);
    expect(await color('#base .action')).toBe('rgb(23, 66, 124)');
    expect(await color('#base .badge')).toBe('rgb(23, 66, 124)');
    expect(await color('#changed .action')).toBe('rgb(91, 35, 141)');
    expect(await color('#changed .badge')).toBe('rgb(23, 66, 124)');
    expect(await color('#changed .literal')).toBe('rgb(23, 66, 124)');
    await expect(lab.locator('.unknown')).toContainText('UNKNOWN');
    const links = lab.getByRole('link');
    await expect(links).toHaveCount(3);
    await links.first().focus();
    await lab.keyboard.press('Tab');
    await expect(links.nth(1)).toBeFocused();
    await lab.keyboard.press('Tab');
    await expect(links.nth(2)).toBeFocused();
    for (const link of await links.all()) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await links.nth(2).press('Enter');
    await expect(lab).toHaveURL(/#explanation$/);
    await expect(lab.locator('#explanation')).toBeInViewport();
    expect(await lab.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    const coupled = directory + '/coupled.html';
    const bad = code!.replace('background: var(--status-available);', 'background: var(--action-primary);');
    expect(bad).not.toBe(code);
    writeFileSync(coupled, bad, 'utf8');
    await lab.goto(pathToFileURL(coupled).href);
    expect(await color('#changed .badge')).toBe('rgb(91, 35, 141)');

    const corrected = directory + '/tokenized.html';
    const fixed = code!.replace('.literal { background: #17427c; }', '.literal { background: var(--action-primary); }');
    expect(fixed).not.toBe(code);
    writeFileSync(corrected, fixed, 'utf8');
    await lab.goto(pathToFileURL(corrected).href);
    expect(await color('#changed .literal')).toBe('rgb(91, 35, 141)');
    expect(await color('#changed .badge')).toBe('rgb(23, 66, 124)');
  } finally { await context.close(); }
});
