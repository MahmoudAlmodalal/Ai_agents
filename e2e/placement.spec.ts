import { test, expect } from '@playwright/test';

test('optional placement supports keyboard corrections, retry and manual choice', async ({ page }) => {
  await page.goto('/plan');
  await page.getByRole('button', { name: 'ابدأ التشخيص' }).press('Enter');
  const options = page.getByRole('group').first().getByRole('radio');
  await options.first().press('Space');
  await options.first().press('ArrowDown');
  await expect(options.nth(1)).toBeChecked();
  await page.getByRole('button', { name: 'اعرض اقتراح البداية' }).press('Enter');
  await expect(page.getByText('إجابات غير صحيحة 0 · دون إجابة أو «لا أعرف» 11')).toBeVisible();
  await expect(page.getByRole('link', { name: 'ابدأ من الفكرة والتوثيق' })).toHaveAttribute('href', '/learn/project-idea-mvp');
  await page.getByRole('button', { name: 'إعادة المحاولة' }).press('Enter');
  await expect(options.nth(1)).not.toBeChecked();
  await page.getByRole('button', { name: 'تخطّ التشخيص واختر يدويًا' }).press('Enter');
  await expect(page.getByRole('link', { name: 'أول محاضرة إنتاج' })).toHaveAttribute('href', '/learn/production/14');
});
