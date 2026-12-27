import { expect, test } from '@playwright/test';
import { SHARED_TRAINING_RESOURCES } from '../src/data/sharedTrainingResources';

test('home finds a shared blank file independently of topic filters, and Back restores exact query', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.goto('/');
  const searchOpener = page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchOpener).toBeEnabled();
  await searchOpener.press('Enter');
  const field = page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true });
  const result = page.locator('#shared-resource-search-result');
  for (const resource of SHARED_TRAINING_RESOURCES) {
    const query = '«' + resource.filename.toUpperCase() + '»،';
    await field.fill(query);
    await expect(result).toHaveAttribute('href', resource.href);
    await expect(result).toHaveAccessibleName('افتح ' + resource.title + ': ' + resource.filename);
    await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
    await expect(page.locator('.filter-toolbar [aria-live=polite]')).toContainText('قالب تدريب عام فارغ');
    await expect(page.locator('#catalog-full-search-title')).toHaveCount(0);
    await field.press('Enter');
    await expect(result).toBeFocused();
    expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await result.locator('..').screenshot({path:testInfo.outputPath(resource.filename+'-320.png')});
    await result.press('Enter');
    await expect(page).toHaveURL(resource.href);
    await expect(page.locator(new URL(page.url()).hash)).toBeFocused();
    await page.goBack();
    await expect(result).toBeFocused();
    // The mobile search drawer closes during navigation; the result and
    // query are restored, and its edit control reopens the same search.
    await page.getByRole('button', { name: 'ارجع لتعديل البحث', exact: true }).press('Enter');
    await expect(field).toHaveValue(query);
    await field.fill(resource.path);
    await expect(result).toHaveAttribute('href', resource.href);
  }
  const favorite = page.locator('.filter-toolbar').getByRole('button', { name: 'المفضلة', exact: true, includeHidden: true });
  await favorite.press('Enter');
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(result).toBeVisible();
  await field.press('Enter');
  await result.press('Enter');
  await expect(page).toHaveURL(SHARED_TRAINING_RESOURCES[1].href);
  await page.goBack();
  await expect(favorite).toHaveAttribute('aria-pressed', 'true');
  await expect(result).toBeFocused();
  await page.getByRole('button', { name: 'ارجع لتعديل البحث', exact: true }).press('Enter');
  await expect(field).toHaveValue(SHARED_TRAINING_RESOURCES[1].path);
  await field.fill('/tmp/course-next-action.txt');
  await expect(result).toHaveCount(0);
  expect(downloads).toBe(0);
});

for (const [path, label, role, name] of [
  ['/learn/missing-blank-resource', 'اسم الدرس أو رقمه', 'region', 'دور على الدرس اللي كنت بدك تفتحه'],
  ['/templates', 'ابحث باسم المرجع أو اختصاره أو اسم الملف', 'search', 'بحث القوالب المرجعية'],
] as const) {
  test(`exact blank resource lookup on ${path} never offers a fake file or automatic download`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    let downloads = 0;
    page.on('download', () => downloads++);
    await page.goto(path);
    const field = page.getByRole('searchbox', { name: label });
    const region = page.getByRole(role, { name, exact: true });
    for (const resource of SHARED_TRAINING_RESOURCES) {
      await field.fill(resource.path);
      const result = region.getByRole('link', { name: 'افتح ' + resource.title + ': ' + resource.filename });
      await expect(result).toHaveAttribute('href', resource.href);
      await expect(region.getByRole('status')).toContainText('قالب تدريب عام فارغ');
      await expect(region.getByRole('status')).toContainText('بدون تنزيل تلقائي');
      await field.press('Enter');
      await expect(result).toBeFocused();
      expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await result.press('Enter');
      await expect(page).toHaveURL(resource.href);
      await expect(page.locator(new URL(page.url()).hash)).toBeFocused();
      await page.goBack();
      await expect(field).toHaveValue(resource.path);
      await expect(result).toBeFocused();
    }
    await field.fill('course-next-action.txt.bak');
    await expect(region.getByRole('link', { name: /افتح بطاقة خطوتي الجاية/ })).toHaveCount(0);
    expect(downloads).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
