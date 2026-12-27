import { expect, test } from '@playwright/test';

test('browser Back restores the exact selected prompt link in the lesson references', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/prd-specification#reader-steps');
  await expect(page.getByRole('button', { name: 'طباعة كملف PDF', exact: true })).toBeEnabled();
  await page.getByRole('link', { name: 'اختَر من برومبتات التطبيق' }).press('Enter');
  const route = '/learn/prd-specification#reader-related-prompts';
  await expect(page).toHaveURL(route);
  const references = page.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' });
  await expect(references.getByRole('heading')).toBeFocused();
  const choices = references.getByRole('link');
  await expect(choices).toHaveCount(2);
  const first = choices.nth(0);
  const second = choices.nth(1);
  const purposes = [];
  for (const link of [first, second]) {
    const purpose = (await link.locator('..').locator('p').innerText()).trim();
    purposes.push(purpose);
    await expect(link).toHaveAccessibleDescription(`${purpose} فتح صفحات البرومبتات يحتاج اتصالًا بالإنترنت. استخدم زر الرجوع في المتصفح للعودة للدرس.`);
  }
  expect(purposes[0]).not.toBe(purposes[1]);
  await page.keyboard.press('Tab');
  await expect(first).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(second).toBeFocused();
  for (const [link, destination] of [
    [second, '/prompts/prompt-03-prd-review'],
    [first, '/prompts/prompt-02-generate-prd-after-grill-me'],
  ] as const) {
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL(destination);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
  }
  await page.goBack();
  await expect(page).toHaveURL('/learn/prd-specification#reader-steps');
  await expect(page.getByRole('heading', { name: 'خطوات التطبيق على مشروعك', exact: true })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:prd-specification'))).toBeNull();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the lesson keeps ordinary authored prompt links without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/prd-specification#reader-related-prompts');
    const nav = page.getByRole('navigation', { name: 'برومبتات مرتبطة بالدرس' });
    await expect(nav.getByRole('heading')).toBeFocused();
    const second = nav.getByRole('link').nth(1);
    await expect(second).toHaveAttribute('href', '/prompts/prompt-03-prd-review');
    const purpose = (await second.locator('..').locator('p').innerText()).trim();
    await expect(second).toHaveAccessibleDescription(`${purpose} فتح صفحات البرومبتات يحتاج اتصالًا بالإنترنت. استخدم زر الرجوع في المتصفح للعودة للدرس.`);

    await second.press('Enter');
    await expect(page).toHaveURL('/prompts/prompt-03-prd-review');
    await page.goBack();
    await expect(page).toHaveURL('/learn/prd-specification#reader-related-prompts');
    await expect(nav).toBeVisible();
  } finally {
    await context.close();
  }
});
