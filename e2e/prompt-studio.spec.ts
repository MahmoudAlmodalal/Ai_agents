import { test, expect, type Page } from '@playwright/test';

async function openProjects(page: Page) {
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
  await expect(page.locator('#field-idea')).toHaveValue('');
}

for (const width of [360, 1366]) {
  test('studio local preview, missing field focus and clipboard fallback at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 810 });
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw Error('denied'); } },
    }));
    await page.goto('/prompts/studio#homework-testing');
    await expect(page.getByRole('combobox', { name: 'الفئة', exact: true })).toHaveValue('testing');
    const requests: string[] = [];
    page.on('request', request => {
      if (!request.url().includes('_rsc=') && ['fetch', 'xhr'].includes(request.resourceType())) requests.push(request.url());
    });
    await page.getByRole('button', { name: 'أكمل الناقص قبل النسخ' }).click();
    await expect(page.locator('#field-idea')).toBeFocused();
    await page.locator('#field-idea').fill('فكرة {{detail}}');
    await page.locator('#field-detail').fill('تجربة\nconst a = 1;');
    const preview = await page.getByLabel('النص الجاهز للمراجعة').inputValue();
    await page.getByRole('button', { name: 'نسخ البرومبت', exact: true }).click();
    await page.getByRole('button', { name: 'تحديد نص البرومبت' }).click();
    const manual = page.getByLabel('نص البرومبت للنسخ اليدوي');
    await expect(manual).toHaveValue(preview);
    await expect(manual).toBeFocused();
    expect(await manual.evaluate((e: HTMLTextAreaElement) => e.value.substring(e.selectionStart, e.selectionEnd))).toBe(preview);
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await page.getByRole('link', { name: 'العودة إلى الورشة' }).click();
    await expect(page.locator('#launch-idea')).toHaveValue('');
  });
}

test('switching tool and project clears stale copy responses and private fields', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: (text: string) => new Promise(resolve => Object.assign(window, { copied: text, finish: resolve })) },
  }));
  await openProjects(page);
  await page.getByRole('button', { name: 'إدراج فكرة مشروعي' }).click();
  await expect(page.locator('#field-idea')).toHaveValue('فكرة الثاني');
  await page.locator('#field-detail').fill('تفصيل خاص');
  const copy = page.getByRole('button', { name: 'نسخ البرومبت', exact: true });
  await copy.click();
  const preview = page.getByLabel('النص الجاهز للمراجعة');
  expect(await page.evaluate(() => (window as any).copied)).toBe(await preview.inputValue());
  await page.getByRole('combobox', { name: 'الأداة', exact: true }).selectOption('Codex');
  await page.evaluate(() => (window as any).finish());
  await expect(copy).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByText('تم نسخ البرومبت.')).toHaveCount(0);
  await copy.click();
  const projects = page.getByRole('combobox', { name: 'المشروع النشط', exact: true });
  await projects.selectOption({ label: '2 · الأول' });
  await expect(page.locator('#field-idea')).toHaveValue('');
  await page.evaluate(() => (window as any).finish());
  await page.getByRole('button', { name: 'إدراج فكرة مشروعي' }).click();
  await expect(page.locator('#field-idea')).toHaveValue('فكرة الأول');
  await expect(page.locator('#field-detail')).toHaveValue('');
  await expect(preview).not.toHaveValue(/الثاني|تفصيل خاص/);
  await expect(page.getByText('تم نسخ البرومبت.')).toHaveCount(0);
  expect(new URL(page.url()).search).toBe('');
});
