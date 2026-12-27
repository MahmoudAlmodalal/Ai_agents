import { test, expect } from '@playwright/test';

test('stack questions stay local and only an explicit choice changes the workshop', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ai-agents:launch-guide:v1', JSON.stringify({
    idea: 'واجباتي', hosting: 'undecided', results: ['طالب', 'إضافة واجب'], url: '', note: '',
  })));
  await page.goto('/prompts/launch');
  await page.getByText('ساعدني في اختيار التقنية').click();
  const requests: string[] = [];
  page.on('request', request => { if (!request.url().includes('_rsc=') && ['xhr', 'fetch'].includes(request.resourceType())) requests.push(request.url()); });
  const controls = page.locator('details').filter({ hasText: 'ساعدني في اختيار التقنية' }).getByRole('combobox');
  await expect(controls).toHaveCount(5);
  const hosting = page.locator('input[name=hosting]');
  for (const control of await controls.all()) await control.selectOption('false');
  await expect(page.locator('input[name=hosting]:checked')).toHaveCount(0);
  await page.getByRole('button', { name: 'أوافق على اختيار هذا المسار' }).click();
  await expect(hosting.first()).toBeChecked();
  await page.getByRole('combobox', { name: /مفتاح سري/ }).selectOption('true');
  await expect(page.getByText(/الموقع الثابت وحده/)).toBeVisible();
  await expect(hosting.first()).toBeChecked();
  await page.getByRole('button', { name: 'أوافق على اختيار هذا المسار' }).click();
  await expect(hosting.last()).toBeChecked();
  expect(requests).toEqual([]);
});
