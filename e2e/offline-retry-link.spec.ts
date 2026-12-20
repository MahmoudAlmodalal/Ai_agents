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

test('reconnecting preserves the exact link to a section in an unsaved lesson', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/learn/project-idea-mvp');
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });

  await context.setOffline(true);
  const route = '/learn/discovery-grill-me?from=course#reader-steps';
  const navigations: string[] = [];
  page.on('request', (request) => {
    if (request.isNavigationRequest()) navigations.push(request.url());
  });
  const initial = await page.goto(route);
  expect(initial?.fromServiceWorker()).toBe(true);
  expect(initial?.headers()['x-ai-agents-offline']).toBe('unavailable');
  const retry = page.getByRole('link', { name: 'أعد فتح الصفحة بعد رجوع الاتصال' });
  await expect(page).toHaveURL(route);
  await expect(retry).toHaveAttribute('href', new URL(route, page.url()).href);
  await context.setOffline(false);
  await retry.press('Enter');
  const section = page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك', exact: true });
  await expect(section).toBeVisible();
  await expect(page).toHaveURL(route);
  await expect(section).toBeInViewport();
  await expect(section).toBeFocused();
  expect(navigations).toHaveLength(2);
  expect(navigations.map(url => new URL(url).search)).toEqual(['?from=course', '?from=course']);
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:discovery-grill-me'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.goBack();
  await expect(page).toHaveURL('/learn/project-idea-mvp');
});
