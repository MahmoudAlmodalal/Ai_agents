import { expect, test } from '@playwright/test';

for (const route of ['/course-link-that-does-not-exist', '/learn/topic-that-was-never-published']) {
  test(`missing ${route} returns 404 and offers working recovery links`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 });
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'الصفحة غير موجودة', exact: true })).toBeVisible();
    await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.getByRole('main')).toHaveId('main-content');
    const skip = page.locator('a[href="#main-content"]');
    await skip.focus();
    await skip.press('Enter');
    await expect(page.getByRole('main')).toBeFocused();

    const nav = page.getByRole('navigation', { name: 'روابط تساعدك تكمل' });
    await expect(nav.getByRole('link', { name: /فهرس الموضوعات/ })).toHaveAttribute('href', '/#topics');
    await expect(nav.getByRole('link', { name: /خارطة المشروع/ })).toHaveAttribute('href', '/start#project-path');
    await expect(nav.getByRole('link', { name: /الأسئلة الشائعة/ })).toHaveAttribute('href', '/faq');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
    await search.fill('nothing-matches-zzz');
    await expect(page.getByRole('status').filter({ hasText: 'لم نجد درسًا مطابقًا' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'الدروس المطابقة' })).toHaveCount(0);
    const results = page.getByRole('list', { name: 'الدروس المطابقة' });
    await search.fill('درس ۰۳۱');
    await expect(results.getByRole('link')).toHaveCount(1);
    await expect(results.getByRole('link')).toHaveAttribute('href', '/learn/react-components-state');
    await search.fill('/learn/user-flow-modeling');
    const lesson = results.getByRole('link').first();
    await expect(lesson).toHaveAttribute('href', '/learn/user-flow-modeling');
    await lesson.focus();
    await lesson.press('Enter');
    await expect(page).toHaveURL(/\/learn\/user-flow-modeling$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('User Flow');
  });
}

test('legacy course links resolve without using the recovery page', async ({ page }) => {
  await page.goto('/lectures/04-pending');
  await expect(page).toHaveURL(/\/learn\/git-project-docs$/);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Git');
  await expect(page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' })).toHaveCount(0);
});
