import { readFile } from 'node:fs/promises';
import { test, expect, type Page } from '@playwright/test';

async function create(page: Page) {
  await page.goto('/projects');
  await page.getByLabel('عنوان المشروع', { exact: true }).fill('واجباتي');
  await page.getByLabel('فكرة المشروع', { exact: true }).fill('قائمة الواجبات');
  await page.getByRole('button', { name: 'إنشاء مشروع' }).click();
  return page.getByRole('region', { name: 'وثائقي' });
}

test('editable project documents download the exact preview and survive cancelled regeneration', async ({ page }) => {
  const docs = await create(page);
  await docs.getByLabel('المشكلة').fill('تضيع المواعيد 📚');
  await docs.getByLabel('المتطلب', { exact: true }).fill('إضافة واجب');
  for (const name of ['PRD.md', 'SRS.md']) {
    await docs.locator('summary').filter({ hasText: name }).click();
    const preview = docs.getByLabel('نص ' + name);
    if (name === 'PRD.md') await preview.fill('تعديل خاص\n& كيف؟');
    else await docs.getByRole('button', { name: 'إضافة المسودة للمشروع' }).click();
    const download = page.waitForEvent('download');
    await docs.getByRole('link', { name: 'تنزيل ' + name }).click();
    const file = await download;
    expect(file.suggestedFilename()).toBe(name);
    expect(await readFile(await file.path(), 'utf8')).toBe(await preview.inputValue());
  }
  await docs.getByRole('button', { name: 'حفظ المدخلات والمسودات' }).click();
  await expect(docs.getByRole('status')).toContainText('حُفظت');
  await page.getByLabel('فكرة المشروع النشط').fill('فكرة جديدة');
  await page.getByRole('button', { name: 'حفظ التعديلات' }).click();
  await expect(docs.getByRole('alert').first()).toContainText('تغيّرت');
  page.once('dialog', dialog => dialog.dismiss());
  await docs.getByRole('button', { name: 'إعادة توليد المسودة' }).first().click();
  await expect(docs.getByLabel('نص PRD.md')).toHaveValue('تعديل خاص\n& كيف؟');
});
