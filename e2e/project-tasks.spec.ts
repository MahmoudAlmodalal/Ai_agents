import { expect, test } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 360, height: 800 } });

test('dependencies block touch and keyboard moves, reopening B confirms reopening C', async ({ page }) => {
  await page.goto('/projects');
  await page.getByLabel('عنوان المشروع', { exact: true }).fill('سلسلة');
  await page.getByLabel('فكرة المشروع', { exact: true }).fill('تقسيم واجب');
  await page.getByRole('button', { name: 'إنشاء مشروع' }).tap();
  await expect(page.getByText('لا مهام بعد')).toBeVisible();
  const task = (name: string) => page.getByRole('article', { name, exact: true });
  for (const title of ['A', 'B', 'C']) {
    await page.getByLabel('اسم المهمة', { exact: true }).fill(title);
    await page.getByRole('button', { name: 'إضافة مهمة', exact: true }).press('Enter');
    await expect(task(title)).toBeVisible();
  }
  for (const [child, parent] of [['B', 'A'], ['C', 'B']]) {
    await task(child).getByText('تعديل المتطلبات').tap();
    await task(child).getByRole('checkbox', { name: parent }).press('Space');
    await expect(task(child).getByRole('link')).toContainText(parent);
    await expect(task(child).getByRole('button', { name: 'نقل إلى منجزة' })).toBeDisabled();
  }
  for (const title of ['A', 'B', 'C']) {
    const done = task(title).getByRole('button', { name: 'نقل إلى منجزة' });
    await expect(done).toBeEnabled();
    await done.press('Enter');
    await expect(done).toHaveCount(0);
  }
  await expect(page.getByText(/100٪ من المهام/)).toBeVisible();
  page.once('dialog', dialog => dialog.accept());
  await task('B').getByRole('button', { name: 'نقل إلى قيد التنفيذ' }).tap();
  await expect(task('C').getByText(/متوقفة/)).toBeVisible();
  await expect(page.getByText(/33٪ من المهام/)).toBeVisible();
});
