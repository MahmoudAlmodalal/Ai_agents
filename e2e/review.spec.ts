import { expect, test } from '@playwright/test';

test('keyboard review shows reference only after confirmation and uses selected pool size', async ({ page }) => {
  await page.goto('/plan/review');
  await page.getByRole('button', { name: 'ألغِ التحديد' }).press('Enter');
  await expect(page.getByText(/لا توجد أسئلة لهذا الاختيار/)).toBeVisible();
  await page.getByRole('checkbox').first().press('Space');
  await page.getByRole('button', { name: 'ابدأ الجولة' }).press('Enter');
  const reference = page.getByRole('link', { name: /راجع هدف الدرس/ });
  for (let i = 0; i < 2; i++) {
    await expect(reference).toHaveCount(0);
    await page.getByRole('radio').first().press('Space');
    await page.getByRole('button', { name: 'أكّد الإجابة' }).press('Enter');
    await expect(reference).toHaveAttribute('href', /^\/learn\/project-idea-mvp#review-/);
    await page.getByRole('button', { name: i === 0 ? 'السؤال التالي' : 'اعرض النتيجة' }).press('Enter');
  }
  await expect(page.getByText(/أجبت بشكل صحيح عن \d من 2/)).toBeVisible();
  await page.getByRole('button', { name: /راجع الأخطاء فقط/ }).press('Enter');
  await expect(page.getByRole('heading', { name: /السؤال 1 من/ })).toBeVisible();
});
