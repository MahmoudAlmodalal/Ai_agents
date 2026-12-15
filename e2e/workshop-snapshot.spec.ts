import { expect, test, type Page } from '@playwright/test';

async function openWorkshop(page: Page) {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const remember = workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' });
  await expect(remember).toBeEnabled();
  const summary = workshop.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل', { exact: true });
  return { workshop, remember, summary, panel: summary.locator('..') };
}

test('downloads an exact readable workshop snapshot even if browser storage rejects changes', async ({ page }) => {
  await page.addInitScript(() => {
    const save = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key === 'ai-agents:beginner-workshop:v1') throw new Error('Storage denied');
      return save.call(this, key, value);
    };
  });
  const { workshop, remember, summary, panel } = await openWorkshop(page);
  await summary.press('Enter');
  const downloadButton = panel.getByRole('button', { name: 'تنزيل الملخّص النصي' });
  await expect(downloadButton).toBeDisabled();
  await expect(downloadButton).toHaveCSS('opacity', '0.5');
  await expect(panel).toContainText('النص والعلامات الظاهرة حاليًا');
  await workshop.getByRole('textbox', { name: 'فكرة المشروع' }).fill('مواعيد معمل الجامعة');
  await workshop.getByRole('textbox', { name: 'آخر خطوة أنجزتها' }).fill('حددت المستخدم\nوجرّبت الرحلة على الورق');
  await remember.check();
  await expect(workshop.getByRole('alert')).toContainText('المتصفح ما سمح بحفظ التغييرات الجديدة');
  await workshop.getByRole('button', { name: 'تحققت من النتيجة، كمّل' }).click();
  const preview = panel.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toHaveValue(/\[✓\] ١\. حوّل فكرتك/);
  await expect(preview).toHaveValue(/لا يستعيد التقدّم في الموقع/);
  const downloaded = page.waitForEvent('download');
  await downloadButton.click();
  const file = await downloaded;
  expect(file.suggestedFilename()).toBe('project-workshop-notes.txt');
  const stream = await file.createReadStream();
  if (!stream) throw new Error('Expected a readable downloaded text file');
  const parts: Buffer[] = [];
  for await (const part of stream) parts.push(Buffer.from(part));
  expect(Buffer.concat(parts).toString('utf8')).toBe(await preview.inputValue());
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('does not claim a download when blobs are blocked and keeps manual selection available', async ({ page }) => {
  await page.addInitScript(() => {
    const create = URL.createObjectURL;
    URL.createObjectURL = function (blob: Blob) {
      if (blob.type === 'text/plain;charset=utf-8') throw new Error('Blob download blocked');
      return create.call(URL, blob);
    };
  });
  const { workshop, remember, summary, panel } = await openWorkshop(page);
  await workshop.getByRole('textbox', { name: 'فكرة المشروع' }).fill('لوحة متابعة الواجبات');
  await summary.press('Enter');
  await panel.getByRole('button', { name: 'تنزيل الملخّص النصي' }).press('Enter');
  await expect(panel.getByRole('status')).toContainText('تعذّر تجهيز التنزيل');
  await panel.getByRole('button', { name: 'تحديد الملخّص للنسخ' }).press('Enter');
  const preview = panel.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toBeFocused();
  expect(await preview.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(await preview.inputValue());
  await expect(remember).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
});

test('changing the project retains manual marks and includes their scope in the actual download', async ({ page }) => {
  const { workshop, remember, summary, panel } = await openWorkshop(page);
  const idea = workshop.getByRole('textbox', { name: 'فكرة المشروع', exact: true });
  await idea.fill('مشروع ألف: مواعيد المختبر');
  const first = workshop.locator('details[data-prompt-step]').first();
  await first.getByRole('button', { name: 'تحققت من النتيجة، كمّل', exact: true }).press('Enter');
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '1');
  await idea.fill('مشروع باء: قائمة قراءة');
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '1');
  await expect(workshop.getByRole('progressbar')).toHaveAccessibleDescription(/إذا غيّرت المشروع أو شرطًا كان أساس الفحص/);
  await summary.press('Enter');
  const preview = panel.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toHaveValue(/مشروع باء: قائمة قراءة/);
  await expect(preview).not.toHaveValue(/مشروع ألف/);
  await expect(preview).toHaveValue(/راجع العلامات المعنيّة وألغِ اللي ما عاد ينطبق\.[\s\S]*\[✓\]/);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('button', { name: 'تنزيل الملخّص النصي' }).press('Enter'),
  ]);
  const parts: Uint8Array[] = [];
  for await (const part of await file.createReadStream()) parts.push(part);
  expect(Buffer.concat(parts).toString('utf8')).toBe(await preview.inputValue());
  await first.locator('summary').press('Enter');
  await first.getByRole('button', { name: 'إلغاء علامة التحقق' }).press('Enter');
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '0');
  await expect(remember).not.toBeChecked();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
