import { expect, test } from '@playwright/test';

test('an unreadable saved workshop draft is preserved instead of being silently replaced', async ({ page }) => {
  const storageKey = 'ai-agents:beginner-workshop:v1';
  const brokenDraft = '{"context":null,"completed":[]}';
  await page.addInitScript(({ key, data }) => localStorage.setItem(key, data), { key: storageKey, data: brokenDraft });
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  await expect(workshop.getByRole('alert')).toContainText('النسخة المحفوظة غير قابلة للقراءة؛ تُركت كما هي');
  const remember = workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' });
  await expect(remember).toBeDisabled();
  await workshop.getByRole('textbox', { name: 'فكرة المشروع' }).fill('فكرة كتبناها في الجلسة الحالية');
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(brokenDraft);
  const quickRecovery = workshop.getByRole('button', { name: 'افتح ملخّص الجلسة الحالية' });
  await quickRecovery.press('Enter');
  const summary = workshop.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل', { exact: true });
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  await expect(workshop.getByRole('textbox', { name: 'نص ملخّص الورشة' })).toHaveValue(/فكرة كتبناها في الجلسة الحالية/);
});

test('autosave stops if the saved draft becomes unreadable while the workshop is open', async ({ page }) => {
  const storageKey = 'ai-agents:beginner-workshop:v1';
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const idea = workshop.getByRole('textbox', { name: 'فكرة المشروع' });
  const remember = workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' });
  await idea.fill('المسودة الأولى');
  await remember.check();
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), storageKey)).toContain('المسودة الأولى');
  const brokenDraft = '{not-json}';
  await page.evaluate(({ key, data }) => localStorage.setItem(key, data), { key: storageKey, data: brokenDraft });
  await idea.fill('التعديل الحالي محفوظ في الواجهة فقط');
  await expect(workshop.getByRole('alert')).toContainText('النسخة المحفوظة غير قابلة للقراءة؛ تُركت كما هي');
  await expect(idea).toHaveValue('التعديل الحالي محفوظ في الواجهة فقط');
  expect(await page.evaluate(key => localStorage.getItem(key), storageKey)).toBe(brokenDraft);
  await expect(remember).not.toBeChecked();
});
