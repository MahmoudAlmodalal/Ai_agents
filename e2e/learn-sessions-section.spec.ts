import { test, expect } from '@playwright/test';

test('home search surfaces matching guided sessions above topics', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('ابحث في الدروس والمفاهيم والتطبيقات').first().fill('Backend');

  const section = page.getByRole('region', { name: 'جلسات مطابقة للبحث' });
  await expect(section).toBeVisible();
  const matches = section.getByRole('link');
  await expect(matches).toHaveCount(1);
  await expect(matches.first()).toContainText('من الواجهة الجاهزة إلى Backend منشور');
  await matches.first().click();
  await expect(page).toHaveURL(/\/learn\/backend-to-production$/);
});

test('learn index lists the three guided sessions in path order', async ({ page }) => {
  await page.goto('/learn');

  const section = page.getByRole('region', { name: 'الجلسات التطبيقية الموجهة' });
  await expect(section).toBeVisible();

  const cards = section.getByRole('link');
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText('من الفكرة إلى توثيق ومخططات معتمدة');
  await expect(cards.nth(0)).toContainText('الجلسة 1');
  await expect(cards.nth(1)).toContainText('من تصميم Stitch إلى Frontend احترافي');
  await expect(cards.nth(2)).toContainText('من الواجهة الجاهزة إلى Backend منشور');

  await cards.nth(0).click();
  await expect(page).toHaveURL(/\/learn\/idea-to-documented-plan$/);
  await expect(page.getByRole('heading', { level: 1, name: /من الفكرة إلى توثيق ومخططات معتمدة/ })).toBeVisible();
});
