import { expect, test } from '@playwright/test';

test('backend glossary terms lead to exact worked examples and back to their definitions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  for (const [query, term, anchor, lesson, example] of [
    ['J.W.T.', 'JWT', 'term-jwt', 'auth-permissions', 'signed-token-reading'],
    ['تشفير النقل', 'TLS', 'term-tls', 'postgresql-database-setup', 'postgres-tls-mode'],
    ['ترحيل قاعدة البيانات', 'Database Migration', 'term-db-migration', 'postgresql-database-setup', 'postgres-target-check'],
  ] as const) {
    await page.goto('/glossary');
    await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill(query);
    const heading = page.locator('#' + anchor);
    await expect(heading).toBeVisible();
    await heading.locator('..').getByRole('link').press('Enter');
    await expect(page).toHaveURL('/learn/' + lesson + '#' + example);
    await expect(page.locator('#' + example)).toBeInViewport();
    const lessonTerms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
    await lessonTerms.getByRole('link', { name: term, exact: true }).press('Enter');
    await expect(page).toHaveURL('/glossary#' + anchor);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
  }
  await expect(page.locator('main article')).toHaveCount(35);
});

test('a glossary fragment restored by Back is visible even if the active search had filtered it out', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/glossary#term-http-202');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const accepted = page.locator('#term-http-202');
  const noContent = page.locator('#term-http-204');
  await expect(accepted).toBeFocused();
  await search.fill('٢٠٤');
  await expect(accepted).toHaveCount(0);
  await expect(noContent).toBeVisible();
  await page.evaluate(() => { location.hash = '#term-http-204'; });
  await expect(noContent).toBeFocused();
  await expect(search).toHaveValue('٢٠٤');
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL('/glossary#term-http-202');
  await expect(search).toHaveValue('');
  await expect(accepted).toBeFocused();
  await expect(accepted).toBeInViewport();
  await expect(page.locator('main article')).toHaveCount(35);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});
