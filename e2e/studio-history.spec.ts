import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';

test('private studio history is opt-in, capped, downloadable, isolated and removable', async ({ page, context }) => {
  test.setTimeout(90000);
  await context.grantPermissions(['clipboard-write']);
  await page.goto('/projects');
  await page.getByRole('button', { name: 'تفعيل الحفظ على هذا الجهاز' }).click();
  await expect(page.getByText(/الحفظ المحلي مفعّل/)).toBeVisible();
  for (const title of ['الأول', 'الثاني']) {
    await page.getByLabel('عنوان المشروع', { exact: true }).fill(title);
    await page.getByLabel('فكرة المشروع', { exact: true }).fill('فكرة ' + title);
    await page.getByRole('button', { name: 'إنشاء مشروع', exact: true }).click();
    await expect(page.getByLabel('عنوان المشروع النشط')).toHaveValue(title);
  }
  await page.getByRole('link', { name: 'استوديو البرومبتات', exact: true }).click();
  await page.getByRole('button', { name: 'أضف القالب للمفضلة' }).click();
  await expect(page.getByRole('button', { name: 'إزالة القالب من المفضلة' })).toBeVisible();
  await page.getByRole('button', { name: 'إدراج فكرة مشروعي' }).click();
  const detail = page.locator('#field-detail');
  const panel = page.getByRole('region', { name: 'سجل البرومبتات' });
  const save = panel.getByRole('button', { name: 'احفظ هذه النسخة' });
  const saved = panel.getByLabel('نص النسخة الخاصة');
  await detail.fill('بداية');
  await page.getByRole('button', { name: 'نسخ البرومبت', exact: true }).click();
  await expect(panel.getByRole('heading')).toContainText('0 من 20');
  for (let i = 1; i <= 20; i++) {
    await detail.fill('تفصيل خاص\nconst n = ' + i + ';');
    await save.click();
    await expect(saved).toHaveValue(new RegExp('const n = ' + i + ';'));
  }
  await detail.fill('النسخة الأخيرة');
  page.once('dialog', d => d.dismiss());
  await save.click();
  await expect(saved).toHaveValue(/const n = 20;/);
  page.once('dialog', d => d.accept());
  await save.click();
  await expect(saved).toHaveValue(/النسخة الأخيرة/);
  await panel.getByRole('combobox', { name: /قارن التغييرات/ }).selectOption({ index: 1 });
  await expect(panel.getByText('إضافة', { exact: true }).first()).toBeVisible();
  await expect(panel.getByText('حذف', { exact: true }).first()).toBeVisible();
  const file = page.waitForEvent('download');
  await panel.getByRole('link', { name: /Markdown/ }).click();
  expect(await readFile(await (await file).path(), 'utf8')).toBe(await saved.inputValue());
  await page.reload();
  await expect(saved).toHaveValue(/النسخة الأخيرة/);
  await expect(page.getByRole('button', { name: 'إزالة القالب من المفضلة' })).toBeVisible();
  page.once('dialog', d => d.accept());
  await panel.getByRole('button', { name: 'حذف النسخة' }).click();
  await expect(panel.getByRole('heading')).toContainText('19 من 20');
  await page.getByRole('combobox', { name: 'المشروع النشط' }).selectOption({ label: '2 · الأول' });
  await expect(panel.getByRole('heading')).toContainText('0 من 20');
  await expect(saved).toHaveCount(0);
});
