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
  await docs.getByRole('textbox', { name: 'المشكلة', exact: true }).fill('تضيع المواعيد 📚');
  await docs.getByRole('textbox', { name: 'المتطلب', exact: true }).fill('إضافة واجب');
  for (const name of ['PRD.md', 'SRS.md']) {
    await docs.locator('summary').filter({ hasText: name }).click();
    const preview = docs.getByRole('textbox', { name: 'نص ' + name, exact: true });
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
  await expect(docs.getByRole('textbox', { name: 'نص PRD.md', exact: true })).toHaveValue('تعديل خاص\n& كيف؟');
});

test('story, screen and runbook keep references and warn on deletion', async ({ page }) => {
  const docs = await create(page);
  await docs.getByRole('textbox', { name: 'المتطلب', exact: true }).fill('إنشاء واجب');
  await docs.getByRole('textbox', { name: 'اسم الشاشة', exact: true }).fill('قائمة الواجبات');
  await docs.getByRole('textbox', { name: 'دور المستخدم', exact: true }).fill('طالب');
  await docs.getByRole('textbox', { name: 'الهدف', exact: true }).fill('إضافة واجب');
  await docs.getByRole('textbox', { name: 'الفائدة', exact: true }).fill('متابعة الدروس');
  await docs.getByRole('textbox', { name: 'شرط القبول', exact: true }).fill('ظهور الواجب\nمرة واحدة');
  await docs.getByRole('textbox', { name: 'حالة الرفض', exact: true }).fill('لا تقبل الاسم الفارغ');
  for (const name of ['STORIES.md', 'SCREENS.md', 'README.md']) {
    await docs.locator('summary').filter({ hasText: name }).click();
    const file = page.waitForEvent('download');
    await docs.getByRole('link', { name: 'تنزيل ' + name }).click();
    const text = await readFile(await (await file).path(), 'utf8');
    expect(text).toBe(await docs.getByRole('textbox', { name: 'نص ' + name, exact: true }).inputValue());
    expect(text).toContain('FR-001');
    expect(text).toContain('UI-001');
  }
  await docs.getByRole('textbox', { name: 'المتطلب', exact: true }).clear();
  await expect(docs.getByRole('alert').first()).toContainText('مرجع المتطلب معطّل');
});
