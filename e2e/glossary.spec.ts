import { test, expect } from '@playwright/test';

test('glossary shows foundation and backend groups with honest provenance notes', async ({ page }) => {
  await page.goto('/glossary');

  await expect(page.getByRole('heading', { name: 'مصطلحات التأسيس والتصميم' })).toBeVisible();
  await expect(page.getByText('المصطلحات الـ35 من المصدر الأصلي.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'مصطلحات الخادم والنشر' })).toBeVisible();
  await expect(page.getByText('إضافات بنفس الأسلوب تغطي المواضيع 38–58.')).toBeVisible();

  await expect(page.getByRole('status')).toContainText('من 58 مصطلحًا');
});

test('glossary search spans both groups and term links resolve to real topics', async ({ page }) => {
  await page.goto('/glossary');

  const search = page.getByLabel('ابحث في المصطلحات');
  await search.fill('Docker');
  await expect(page.getByRole('status')).toContainText('1 من 58');
  const dockerCard = page.locator('article', { hasText: 'Docker' }).first();
  await expect(dockerCard).toBeVisible();
  await dockerCard.getByRole('link', { name: 'اقرأ الموضوع' }).click();
  await expect(page).toHaveURL(/\/learn\/docker-container-workflow$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  await page.goto('/glossary');
  await search.fill('Rollback');
  await expect(page.getByRole('heading', { name: 'مصطلحات الخادم والنشر' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'مصطلحات التأسيس والتصميم' })).toHaveCount(0);

  await page.goto('/glossary');
  await page.getByLabel('ابحث في المصطلحات').fill('كلمة غير موجودة إطلاقا');
  await expect(page.getByRole('status')).toContainText('لا توجد نتائج');
});
