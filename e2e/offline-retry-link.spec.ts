import { expect, test } from '@playwright/test';

test('an unsaved lesson can be reopened from the offline page after reconnecting', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/learn/project-idea-mvp');
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await context.setOffline(true);
  const route = '/learn/discovery-grill-me';
  const first = await page.goto(route);
  expect(first?.fromServiceWorker()).toBe(true);
  expect(first?.headers()['x-ai-agents-offline']).toBe('unavailable');
  await expect(page.getByRole('heading', { name: 'هذا الموضوع غير محفوظ للمطالعة بدون إنترنت' })).toBeVisible();
  const retry = page.getByRole('link', { name: 'أعد فتح الصفحة بعد رجوع الاتصال' });
  expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(page.getByRole('link', { name: 'استعراض المواضيع المحفوظة محلياً' })).toHaveAttribute('href', '/saved');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);
  await retry.press('Enter');
  await expect(page).toHaveURL(route);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('استجواب الفكرة واستكشاف المتطلبات (Grill Me)');
  await expect(page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true })).toBeVisible();
});
