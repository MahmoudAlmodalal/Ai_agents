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
  await expect(page.getByRole('button', { name: 'ارجع للبحث السابق' })).toHaveCount(0);
  await page.evaluate(() => history.back());
  await expect(page).toHaveURL('/glossary#term-http-202');
  await expect(search).toHaveValue('');
  await expect(accepted).toBeFocused();
  await expect(accepted).toBeInViewport();
  await expect(page.locator('main article')).toHaveCount(35);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  const targetCard = accepted.locator('xpath=ancestor::aside[1]');
  const restore = targetCard.getByRole('button', { name: 'ارجع للبحث السابق' });
  await expect(page.getByRole('button', { name: 'ارجع للبحث السابق' })).toHaveCount(1);
  await expect(restore).toBeInViewport();
  await page.keyboard.press('Tab');
  await expect(restore).toBeFocused();
  await expect(restore).toHaveAccessibleDescription(/وقفنا الفلتر السابق عشان يفتح التعريف المطلوب/);
  expect((await restore.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await restore.press('Enter');
  await expect(page).toHaveURL('/glossary');
  await expect(search).toHaveValue('٢٠٤');
  await expect(search).toBeFocused();
  await expect(noContent).toBeVisible();
  await expect(accepted).toHaveCount(0);
  await expect(restore).toHaveCount(0);
});

for (const javaScriptEnabled of [true, false]) {
  test(`lesson definitions return to exact in-lesson examples (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const [term, lesson, id] of [
        ['Acceptance Criteria', 'srs', 'srs-trace-evidence-title'],
        ['Backward Compatibility', 'backend-architecture-api-contracts', 'api-old-client-example'],
      ]) {
        const route = '/learn/' + lesson;
        await page.goto(route);
        const terms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
        const example = terms.getByRole('link', { name: `شوف المثال في هذا الدرس: ${term}`, exact: true });
        const glossary = terms.getByRole('link', { name: term, exact: true });
        await expect(glossary).toHaveAttribute('href', /^\/glossary#/);
        await expect(example).toHaveAttribute('href', '#' + id);
        expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await example.press('Enter');
        await expect(page).toHaveURL(route + '#' + id);
        const heading = page.locator('#' + id);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        expect(await page.evaluate(slug => localStorage.getItem('ai-agents-reader-place-v1:' + slug), lesson)).toBeNull();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({ media: 'print' });
        await expect(example).toBeHidden();
        await page.emulateMedia({ media: 'screen' });
      }
    } finally {
      await context.close();
    }
  });
}
