import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PRODUCTION_VERSION_LAB_SOURCE } from '../src/data/productionVersionLab';
import { PRODUCTION_VERSION_LAB_LOOKUP as supplement } from '../src/data/productionSupplement';

test.use({ serviceWorkers: 'block' });
const queries = ['version_guard_lab.py', '«VERSION_GUARD_LAB.PY»،', 'resources/production-labs/version_guard_lab.py'];
const resultName = /مختبر إضافي للمحاضرة 14 · version_guard_lab.py/;
const target = '#integration-version-guard-lab';

test('home supplementary filename lookup uses metadata with honest result type and preserves filters on return', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  let fullText = 0, downloads = 0;
  page.on('download', () => downloads++);
  await page.goto('/');
  const field = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  await expect(field).toBeVisible();
  await page.route('**/_next/static/chunks/**/*.js', async route => {
    const response = await route.fetch();
    if (response.ok() && (await response.text()).includes('Missing authored search body:')) { fullText++; return route.abort(); }
    try {
      await route.fulfill({ response });
    } catch (error) {
      // Unrouting/cancelled Next prefetches may finish while this unrelated
      // chunk is being inspected. Never suppress a full-index request.
      if (!(error instanceof Error) || !error.message.includes('Route is already handled!')) throw error;
    }
  });
  const result = page.locator('#production-lecture-search-result');
  for (const query of queries) {
    await field.fill(query);
    await expect(result).toHaveAccessibleName(resultName);
    await expect(result).toHaveAttribute('href', supplement.href);
    await expect(page.locator('#topics article.topic-card')).toHaveCount(0);
    await expect(page.locator('#active-filter-bar')).toContainText('بحث باسم ملف مختبر إضافي');
    await expect(page.getByText('نتيجة البحث: مختبر إضافي واحد من مسار الإنتاج', { exact: true })).toHaveCount(1);
    expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  expect(fullText).toBe(0);
  await page.unrouteAll({ behavior: 'wait' });
  await field.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(supplement.href);
  await expect(page.locator(target)).toBeFocused();
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(result).toBeFocused();
  await expect(field).toHaveValue(queries[2]);
  await page.getByRole('button', { name: 'عرض المفضلة', exact: true }).press('Enter');
  await expect(page.getByRole('heading', { name: 'مختبر إضافي خارج قائمة المفضلة' })).toBeVisible();
  await expect(page.locator('#catalog-result-status')).toHaveText('نتيجة البحث: مختبر إضافي واحد من مسار الإنتاج خارج عرض المفضلة');
  await expect(page.locator('#active-filter-bar')).toContainText('مختبر إضافي خارج عرض المفضلة');

  await expect(result).toHaveAttribute('href', supplement.href);
  await field.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL(supplement.href);
  await page.goBack();
  await expect(result).toBeFocused();
  await expect(field).toHaveValue(queries[2]);
  expect(downloads).toBe(0);
  await field.fill('محاضرة ٢٠');
  await expect(page.locator('#catalog-result-status')).toHaveText('نتيجة البحث: محاضرة واحدة من مسار الإنتاج خارج عرض المفضلة');
  await expect(page.locator('#active-filter-bar')).toContainText('محاضرة خارج عرض المفضلة');
  await expect(page.locator('#production-lecture-search-result')).toHaveAttribute('href','/learn/production/20');
  await field.fill('درس ٣١');
  await expect(page.locator('#catalog-result-status')).toHaveText('المفضلة: 0 من 58 موضوعًا');
});

for (const [path, name, status] of [
  ['/learn/missing-supplement-example', 'اسم الدرس أو رقمه', 'لقينا ملف مختبر إضافي للمحاضرة 14'],
  ['/templates', 'ابحث باسم المرجع أو اختصاره أو اسم الملف', 'هذا مختبر Python إضافي للمحاضرة 14'],
] as const) {
  test(`exact supplement lookup via ${path} is keyboard navigable at 320px`, async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    let downloads = 0;
    page.on('download', () => downloads++);
    await page.goto(path);
    const field = page.getByRole('searchbox', { name, exact: true });
    const region = path === '/templates' ? page.getByRole('search', { name: 'بحث القوالب المرجعية' }) : page.getByRole('region', { name: 'دور على الدرس اللي كنت بدك تفتحه' });
    const result = region.getByRole('link', { name: /version_guard_lab\.py/ });
    for (const query of queries) {
      await field.fill(query);
      await expect(result).toHaveAttribute('href', supplement.href);
      await expect(page.getByRole('status').filter({ hasText: status })).toBeVisible();
      expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    await field.press('Enter');
    await expect(result).toBeFocused();
    await result.press('Enter');
    await expect(page).toHaveURL(supplement.href);
    await expect(page.locator(target)).toBeFocused();
    expect(downloads).toBe(0);
    await page.goBack();
    await expect(field).toHaveValue(queries[2]);
    await expect(result).toBeFocused();
    await result.press('Enter');
    await expect(page).toHaveURL(supplement.href);
    await context.setOffline(true);
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('link', { name: 'تنزيل مختبر الإصدار: version_guard_lab.py', exact: true }).press('Enter')]);
    expect(file.suggestedFilename()).toBe(supplement.title);
    expect(readFileSync((await file.path())!, 'utf8')).toBe(PRODUCTION_VERSION_LAB_SOURCE);
    expect(downloads).toBe(1);
  });
}

test('without scripts the template directory has a separate native supplementary link', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#production-supplement-lab');
    const directory = page.getByRole('complementary', { name: 'مختبر إضافي للمحاضرة 14: إصدار السجل' });
    const link = directory.getByRole('link', { name: /افتح شرح المختبر version_guard_lab.py/ });
    await expect(link).toHaveAttribute('href', supplement.href);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await link.press('Enter');
    await expect(page).toHaveURL(supplement.href);
    await expect(page.locator(target)).toBeFocused();
  } finally { await context.close(); }
});
