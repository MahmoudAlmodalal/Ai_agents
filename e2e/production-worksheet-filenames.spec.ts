import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEETS } from '../src/lib/productionAnchors';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

for (const { lesson, id, artifact } of PRODUCTION_WORKSHEETS) {
  test(`lecture ${lesson} shows the exact filename before downloading without scripts`, async ({ page }) => {
    await page.goto(`/learn/production/${lesson}#${id}`);
    const summary = page.locator(`#${id}`);
    const worksheet = summary.locator('..');
    if (await worksheet.getAttribute('open') === null) await summary.press('Enter');
    const link = worksheet.getByRole('link', { name: `تنزيل القالب: ${artifact}`, exact: true });
    const filename = link.locator('bdi');
    await expect(filename).toBeVisible();
    await expect(filename).toHaveText(artifact);
    await expect(filename).toHaveAttribute('dir', 'ltr');
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe(artifact);
    expect(readFileSync((await download.path())!, 'utf8')).toBe(await worksheet.getByRole('textbox', { name: 'قالب Markdown' }).inputValue());
  });
}
