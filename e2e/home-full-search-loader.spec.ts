import { test, expect } from '@playwright/test';

test.use({ serviceWorkers: 'block' });

test('cold full-text search reports loading and failure without a false zero, then retries locally', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 820 });
  let requested = 0;
  let blocked = true;
  let release: () => void = () => {};
  const gate = new Promise<void>(resolve => { release = resolve; });
  await page.route('**/_next/static/chunks/**/*.js', async route => {
    const response = await route.fetch();
    if (response.ok() && (await response.text()).includes('Missing authored search body:')) {
      requested += 1;
      await gate;
      if (blocked) return route.abort();
    }
    await route.fulfill({ response });
  });
  try {
    await page.goto('/');
    const toggle = page.locator('.site-header-sub button[aria-label="البحث"]');
    await expect(toggle).toHaveAttribute('aria-keyshortcuts', 'Alt+/');
    expect(requested).toBe(0);
    await toggle.press('Enter');
    const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
    await search.fill('#31');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/react-components-state');
    expect(requested).toBe(0);
    await search.fill('TOKEN_UNDECIDED');
    await expect.poll(() => requested).toBeGreaterThan(0);
    await expect(page.getByText('جارٍ تجهيز نصوص البحث الكامل…', { exact: true })).toBeVisible();
    await expect(page.locator('#active-filter-bar')).toContainText('عدد النتائج غير مؤكّد');
    await expect(page.getByText('لم نعثر على نتائج مطابقة', { exact: true })).toHaveCount(0);
    // A slow full-text lookup cannot overwrite a deliberate numeric lookup.
    await search.fill('مختبر ٥٢');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/vercel-frontend-deployment');
    release();
    await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toHaveCount(0);
    await search.fill('TOKEN_UNDECIDED');
    await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toBeVisible();
    await expect(search).toHaveValue('TOKEN_UNDECIDED');
    await expect(search).toBeFocused();
    await expect(page.getByText('لم نعثر على نتائج مطابقة', { exact: true })).toHaveCount(0);
    blocked = false;
    await page.getByRole('button', { name: 'جرّب تحميل البحث مرة ثانية' }).press('Enter');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/agent-skills');
    await expect(page.locator('#active-filter-bar')).toBeFocused();
    await expect(search).toHaveValue('TOKEN_UNDECIDED');
    await expect(page.getByText('تعذّر تحميل نصوص البحث الكامل', { exact: true })).toHaveCount(0);
    const afterRetry = requested;
    await search.fill('');
    await search.fill('QA-07');
    await expect(page.locator('#topics article.topic-card h3 a')).toHaveAttribute('href', '/learn/integrated-project-qa');
    expect(requested).toBe(afterRetry);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    release();
  }
});
