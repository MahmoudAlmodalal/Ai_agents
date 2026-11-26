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

test.describe('glossary term anchors', () => {
  test('every term card carries a unique deep-link anchor', async ({ page }) => {
    await page.goto('/glossary', { waitUntil: 'networkidle' });
    const ids = await page.locator('article[id^="term-"]').evaluateAll((els) => els.map((el) => el.id));
    expect(ids.length).toBe(58);
    expect(new Set(ids).size).toBe(58);
  });

  test('a term fragment lands on the term card below the sticky header', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/glossary#term-docker', { waitUntil: 'networkidle' });
    const card = page.locator('#term-docker');
    await expect(card).toBeVisible();
    const top = await card.evaluate((el) => el.getBoundingClientRect().top);
    expect(top).toBeGreaterThanOrEqual(60);
    expect(top).toBeLessThan(300);
  });
});

test.describe('glossary search URL sync', () => {
  test('typing a search updates the URL and a reload restores it', async ({ page }) => {
    await page.goto('/glossary', { waitUntil: 'networkidle' });
    await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill('ERD');
    await expect(page).toHaveURL(/[?&]q=ERD/);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(page.getByRole('searchbox', { name: 'ابحث في المصطلحات' })).toHaveValue('ERD');
    await expect(page.getByRole('status')).toContainText(/^\d+ من 58/);
  });

  test('a direct q param loads the filtered glossary', async ({ page }) => {
    await page.goto('/glossary?q=Docker', { waitUntil: 'networkidle' });
    await expect(page.getByRole('searchbox', { name: 'ابحث في المصطلحات' })).toHaveValue('Docker');
    await expect(page.locator('#term-docker')).toBeVisible();
    await expect(page.locator('#term-prd')).toHaveCount(0);
  });
});
