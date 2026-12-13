import { expect, test } from '@playwright/test';

test('Skipped is searchable and opens the worked QA example rather than implying a pass', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/glossary');
  await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill('اختبار متخطى');
  const term = page.getByRole('complementary').filter({ has: page.locator('#term-skipped') });
  await expect(term).toContainText('ما عندك دليل أنه نجح أو فشل');
  await expect(term).toContainText('Not Run مع السبب');
  await term.getByRole('link', { name: 'شوف الحالة اللي ما انشغّلت رغم نجاح التشغيل' }).press('Enter');
  await expect(page).toHaveURL('/learn/integrated-project-qa#qa-filtered-test-evidence');
  const heading = page.locator('#qa-filtered-test-evidence');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  const lessonTerms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
  await expect(lessonTerms).toContainText('ما عندك دليل أنه نجح أو فشل');
  await expect(lessonTerms.getByRole('link', { name: 'Skipped', exact: true })).toHaveAttribute('href', '/glossary#term-skipped');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('searching FAQ for Skipped finds the existing verification answer', async ({ page }) => {
  await page.goto('/faq');
  await page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' }).fill('Skipped');
  const result = page.locator('#faq-question-verify');
  await expect(result).toBeVisible();
  await result.press('Enter');
  await expect(result.locator('..')).toContainText('لا يُحسب ناجحًا');
});
