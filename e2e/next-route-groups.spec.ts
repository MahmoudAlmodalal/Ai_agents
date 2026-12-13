import { expect, test } from '@playwright/test';

test('planning links to the exact route-group example and browser URL', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/frontend-architecture-planning');
    await page.getByRole('link', { name: 'راجع مثال رابط الطلبات وتعارض مجموعتين', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/nextjs-app-router#next-route-group-url');
    const example = page.getByRole('region', { name: 'مثال: اسم المجلد مش دايمًا جزء من الرابط' });
    await expect(example).toContainText('src/app/(dashboard)/requests/page.tsx');
    await expect(page.locator('#next-route-group-url')).toBeInViewport();
    const answer = example.getByText('شوف الرابط وكيف تكتشف التعارض', { exact: true });
    const body = answer.locator('..');
    await expect(body).not.toHaveAttribute('open', '');
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(body).toHaveAttribute('open', '');
    await expect(body).toContainText('الرابط هو /requests');
    await expect(body).toContainText('ما بتفرض صلاحية دخول');
    await expect(body).toContainText('الملفان يعرّفان الرابط نفسه');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
