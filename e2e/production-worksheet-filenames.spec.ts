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
    const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveAttribute('readonly', '');
    await expect(source).toHaveAccessibleDescription(/افتح نسخة القالب بمحرّر النصوص.*بدل ما تستبدله بالقالب الفارغ/);
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe(artifact);
    expect(readFileSync((await download.path())!, 'utf8')).toBe(await source.inputValue());
    await expect(link).toBeFocused();
    await page.keyboard.press('Tab');
    const practice = worksheet.getByRole('link', { name: 'انتقل لخطوات التطبيق على مشروعك' });
    await expect(practice).toBeFocused();
    expect((await practice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`/learn/production/${lesson}#lab-title`);
    await expect(page.getByRole('heading', { name: 'طبّق على مشروعك', exact: true })).toBeFocused();
    await expect(worksheet).toHaveAttribute('open', '');

    const lab = page.getByRole('region', { name: 'طبّق على مشروعك' });
    const reopen = lab.getByRole('link', { name: `افتح قالب التطبيق: ${artifact}`, exact: true });
    await expect(reopen.locator('bdi')).toHaveText(artifact);
    await expect(reopen.locator('bdi')).toHaveAttribute('dir', 'ltr');
    await expect(reopen).not.toHaveAttribute('download');
    expect((await reopen.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await page.keyboard.press('Tab');
    await expect(reopen).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(`/learn/production/${lesson}#${id}`);
    await expect(summary).toBeFocused();
    await expect(worksheet).toHaveAttribute('open', '');
    await page.emulateMedia({ media: 'print' });
    await expect(reopen).toBeHidden();
    await expect(lab.getByRole('list')).toBeVisible();
  });
}
