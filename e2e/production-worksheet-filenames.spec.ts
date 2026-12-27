import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEETS } from '../src/lib/productionAnchors';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

for (const definition of PRODUCTION_WORKSHEETS) {
  const { lesson, id, artifact } = definition;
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
    const reading = worksheet.getByText('اقرأ القالب كاملًا على الصفحة', { exact: true });
    const preview = reading.locator('..');
    const readingText = preview.locator('pre');
    const initialUrl = page.url();
    let downloaded = 0;
    page.on('download', () => downloaded++);
    await expect(readingText).toBeHidden();
    expect((await reading.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await reading.press('Enter');
    await expect(reading).toBeFocused();
    await expect(readingText).toBeVisible();
    expect(await readingText.textContent()).toBe(await source.inputValue());
    expect(await readingText.evaluate(el => el.scrollHeight === el.clientHeight && el.scrollWidth === el.clientWidth)).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(page).toHaveURL(initialUrl);
    expect(downloaded).toBe(0);
    await page.emulateMedia({ media: 'print' });
    await expect(preview).toBeHidden();
    await page.emulateMedia({ media: 'screen' });
    const returnToSource = preview.getByRole('link', { name: 'ارجع لحقل نسخ القالب', exact: true });
    expect((await returnToSource.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await returnToSource.press('Enter');
    await expect(source).toBeFocused();
    await expect(source).toBeInViewport();
    await reading.press('Enter');
    await expect(readingText).toBeHidden();
    expect(downloaded).toBe(0);
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe(artifact);
    const contents = readFileSync((await download.path())!, 'utf8');
    expect(contents).toBe(await source.inputValue());
    if (lesson === 15) {
      expect(contents).toContain('الوصول للزر: [نقطة البداية، ترتيب التركيز الظاهر، وأين وصلت أو توقّفت / لم يُنفّذ / لا ينطبق]');
      expect(contents).toContain('تفعيل الزر: [المفتاح المستخدم، هل وصلت إليه بالتنقّل أم ركّزه برنامج الاختبار مباشرةً، وما ظهر بعد التفعيل / لم يُنفّذ / لا ينطبق]');
      expect(contents).not.toContain('تفعيل الزر لو كان مركّز: نجح');
      await expect(worksheet.getByRole('link', { name: 'راجع مثال الوصول للزر وتفعيله' })).toHaveAttribute('href', '#qa-proof-keyboard-path');
    }
    await expect(link).toBeFocused();
    await page.keyboard.press('Tab');
    if ('examplesId' in definition) {
      const sample = worksheet.getByRole('navigation', { name: 'من القالب إلى المحاضرة' })
        .getByRole('link', { name: definition.examplesLabel, exact: true });
      await expect(sample).toBeFocused();
      await expect(sample).toHaveAttribute('href', `#${definition.examplesId}`);
      await page.keyboard.press('Tab');
    }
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
    const example = lab.getByRole('link', { name: 'راجع مثالًا قبل التطبيق', exact: true });
    await expect(example).toBeFocused();
    await expect(example).toHaveAttribute('href', `#${definition.examplesId}`);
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
