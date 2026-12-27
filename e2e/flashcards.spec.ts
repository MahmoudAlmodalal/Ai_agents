import { test, expect } from '@playwright/test';

test('reveal before rating, retry only once, pause and resume after reload', async ({ page }) => {
  await page.goto('/projects');
  await page.getByRole('button', { name: 'تفعيل الحفظ على هذا الجهاز' }).click();
  await expect(page.getByText(/الحفظ المحلي مفعّل/)).toBeVisible();
  await page.goto('/plan/review');
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  await button('ابدأ الجولة').click();
  await page.getByRole('radio').first().check();
  await button('أكّد الإجابة').click();
  await button('أضف إلى بطاقاتي').click();
  await button('راجع بطاقات اليوم (1)').click();
  await expect(button('أعدها')).toHaveCount(0);
  await button('اكشف الجواب').click();
  await button('أعدها').dblclick();
  await expect(button('اكشف الجواب')).toBeEnabled();
  await button('توقّف مؤقتًا').click();
  await page.reload();
  await button('استأنف مراجعة البطاقات').click();
  await button('اكشف الجواب').click();
  await button('أعدها').click();
  await expect(page.getByText(/لا بطاقات مستحقة اليوم/)).toBeVisible();
  await page.reload();
  await expect(page.getByText(/لا بطاقات مستحقة اليوم/)).toBeVisible();
});
