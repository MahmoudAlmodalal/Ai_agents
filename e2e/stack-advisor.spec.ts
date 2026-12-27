import { test, expect } from '@playwright/test';

test('design advice stays local and changes the saved route only on acceptance', async ({ page }) => {
  const key = 'ai-agents:launch-guide:v1';
  const draft = {
    idea: 'مواعيد النادي', results: ['تنظيم المواعيد', 'إضافة موعد'], hosting: 'static', note: '', url: '',
  };
  await page.addInitScript(({ key, draft }) => localStorage.setItem(key, JSON.stringify(draft)), { key, draft });
  await page.goto('/prompts/launch');
  const helper = page.locator('details').filter({ hasText: 'ساعدني أختار طريقة التشغيل' });
  await expect(page.locator('input[name=hosting]').first()).toBeChecked();
  await page.waitForLoadState('load');
  const requests: string[] = [];
  page.on('request', request => {
    if (request.headers()['next-router-prefetch'] || new URL(request.url()).pathname.startsWith('/_next/')) return;
    requests.push(request.url());
  });
  await helper.locator('summary').click();
  const accept = helper.getByRole('button', { name: 'اعتمد المسار المقترح' });
  await expect(accept).toHaveCount(0);
  for (const question of ['persist', 'shared', 'accounts', 'secrets', 'runtime']) {
    await helper.locator('input[name=stack-' + question + ']').nth(question === 'accounts' ? 0 : 1).check();
  }
  await expect(page.getByRole('alert').filter({ hasText: 'لا يلبّي متطلباتك' })).toBeVisible();
  const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)!), key);
  expect(await saved()).toEqual(draft);
  await accept.click();
  await expect(page.locator('input[name=hosting]').last()).toBeChecked();
  expect(await saved()).toEqual({ ...draft, hosting: 'server' });
  await helper.locator('input[name=stack-accounts]').last().check();
  await expect(helper.getByText(/اقتراحي · موقع ثابت/)).toBeVisible();
  expect(await saved()).toEqual({ ...draft, hosting: 'server' });
  expect(requests).toEqual([]);
});
