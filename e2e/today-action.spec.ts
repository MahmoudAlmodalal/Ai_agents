import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

test('one mobile suggestion follows task, plan and review priority without completing the lesson', async ({ page }) => {
  const action = page.getByRole('region', { name: 'مهمتي اليوم' }).getByRole('link');
  async function visit(href: string) {
    await page.goto('/dashboard');
    await expect(action).toHaveAttribute('href', href);
    await action.tap();
    await expect(page).toHaveURL(url => url.pathname + url.hash === href);
    await page.goBack();
    await expect(action).toHaveAttribute('href', href);
  }
  await visit('/plan');
  await page.goto('/projects');
  await page.getByText('تفعيل الحفظ على هذا الجهاز').click();
  await expect(page.getByText(/الحفظ المحلي مفعّل/)).toBeVisible();
  await page.getByLabel('عنوان المشروع', { exact: true }).fill('جدول');
  await page.getByLabel('فكرة المشروع', { exact: true }).fill('إدارة الوقت');
  await page.getByRole('button', { name: 'إنشاء مشروع', exact: true }).click();
  await page.getByLabel('اسم المهمة', { exact: true }).fill('حدّد المستخدم');
  await page.getByRole('button', { name: 'إضافة مهمة', exact: true }).click();
  await expect(page.getByRole('article', { name: 'حدّد المستخدم' })).toBeVisible();
  await visit('/projects#project-task-1');
  await page.goto('/plan');
  await page.getByRole('button', { name: 'عاين الخطة' }).click();
  await page.getByRole('button', { name: 'احفظ الخطة على هذا المتصفح' }).click();
  await visit('/learn/practice/ai-project-plan');
  await page.goto('/plan/review');
  await page.getByRole('button', { name: 'ابدأ الجولة' }).click();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: 'أكّد الإجابة' }).click();
  await page.getByRole('button', { name: 'أضف إلى بطاقاتي' }).click();
  await expect(page.getByRole('button', { name: /راجع بطاقات اليوم/ })).toBeVisible();
  await visit('/plan/review#cards');
});
