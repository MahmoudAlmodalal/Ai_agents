import { expect, test } from '@playwright/test';

test('prompt suggestions produce real results without opening a prompt or changing the URL', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const samples = page.getByRole('group', { name: 'أمثلة للبحث في البرومبتات' });
  const results = page.locator('#prompt-catalog a[href^="/prompts/"]');
  for (const phrase of ['٢٦', 'SRS', 'ERD']) {
    await search.fill('عبارة غير موجودة zzyxx');
    const button = samples.getByRole('button', { name: phrase, exact: true });
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await button.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue(phrase);
    await expect(samples).toHaveCount(0);
    await expect(results.first()).toBeVisible();
    await search.press('Enter');
    await expect(results.first()).toBeFocused();
    await expect(page).toHaveURL('/prompts');
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('clearing filtering reveals a hidden prompt without losing its query or display mode', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const grid = page.getByRole('button', { name: 'شبكة', exact: true });
  await grid.press('Enter');
  await operation.selectOption('توليد مخطط');
  await search.fill('٢٦');
  await expect(page.getByRole('heading', { name: 'في نتائج مطابقة مخفيّة بالتصفية' })).toBeVisible();
  const reveal = page.getByRole('button', { name: 'اعرض نتائج البحث بدون تصفية' });
  const hiddenCount = page.locator('#prompt-no-results-help bdi');
  await expect(hiddenCount).toHaveText(/^\d+$/);
  const expectedCount = Number(await hiddenCount.innerText());
  expect(expectedCount).toBeGreaterThan(0);
  await expect(reveal).toHaveAccessibleDescription(/عدد النتائج بدون تصفية: .*الاحتفاظ بعبارة البحث وطريقة العرض/);
  expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.down('Enter');
  await expect(reveal).toBeFocused();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(reveal).toBeFocused();
  await expect(operation).toHaveValue('توليد مخطط');
  await page.keyboard.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('٢٦');
  await expect(operation).toHaveValue('all');
  await expect(page.locator('#prompt-catalog a[href^="/prompts/"]')).toHaveCount(expectedCount);
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  const result = page.locator('#prompt-catalog a[href="/prompts/prompt-31-frontend-phased-implementation-plan"]');
  await expect(result).toBeVisible();
  await search.press('Enter');
  await expect(result).toBeFocused();
  await expect(page).toHaveURL('/prompts');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a prompt search with no results lets the learner clear only the phrase or reset everything', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const empty = page.getByRole('heading', { name: 'لا توجد نتائج مطابقة' });
  await operation.selectOption('توليد مخطط');
  await search.fill('عبارة غير موجودة zzyxx');
  await expect(empty).toBeVisible();
  const suggestions = page.getByRole('group', { name: 'أمثلة للبحث في البرومبتات' });
  await expect(suggestions).toContainText('جرّب عبارة تطابق التصفية الحالية');
  await expect(suggestions.getByRole('button', { name: '٢٦', exact: true })).toHaveCount(0);
  const example = suggestions.getByRole('button', { name: 'ERD', exact: true });
  expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await example.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('ERD');
  await expect(operation).toHaveValue('توليد مخطط');
  await expect(page.locator('#prompt-catalog a[href^="/prompts/"]').first()).toBeVisible();
  await expect(page).toHaveURL('/prompts');
  await search.fill('عبارة غير موجودة zzyxx');
  await expect(page.getByRole('button', { name: 'اعرض نتائج البحث بدون تصفية' })).toHaveCount(0);
  await page.getByRole('button', { name: 'امسح عبارة البحث فقط', exact: true }).press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(operation).toHaveValue('توليد مخطط');
  await expect(empty).toBeHidden();

  await search.fill('عبارة غير موجودة zzyxx');
  await search.press('Escape');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(operation).toHaveValue('توليد مخطط');

  await search.fill('عبارة غير موجودة zzyxx');
  await page.getByRole('button', { name: 'إعادة ضبط البحث والتصفية' }).press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue('');
  await expect(operation).toHaveValue('all');
  await expect(empty).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the prompt library points to a read-only review choice without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/prompts');
    const guide = page.getByRole('complementary', { name: 'بدك مراجعة، مش تنفيذ؟' });
    await expect(guide).toContainText('ما بيغيّر صلاحيات الوكيل');
    const link = guide.getByRole('link', { name: 'افتح برومبت مراجعة المتطلبات' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/prompts/prompt-03-prd-review');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('مراجعة PRD');
    await expect(page.getByText('تحليل فقط', { exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const output = page.getByRole('region', { name: 'وين تكتب ملاحظة المراجعة؟' });
    await expect(output).toContainText('اقتراح الوكيل مش قرار معتمد');
    const draft = output.getByRole('link', { name: 'افتح مسودة توثيق ملاحظات المراجعة', exact: true });
    expect((await draft.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await draft.press('Enter');
    await expect(page).toHaveURL('/templates#starter-prd-review');
    const summary = page.locator('#starter-prd-review');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    await expect(summary.locator('..').locator('pre')).toContainText('صاحب القرار ومصدره');
  } finally {
    await context.close();
  }
});

test('at the end of restored results, refine the prompt query without resetting the catalog', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const grid = page.getByRole('button', { name: 'شبكة', exact: true });
  const refine = page.getByRole('button', { name: 'ارجع لعبارة البحث', exact: true });
  await expect(refine).toHaveCount(0);
  await operation.selectOption('تحليل فقط');
  await grid.press('Enter');
  await search.fill('برومبت ٢٢');
  const result = page.locator('#prompt-catalog a[href="/prompts/prompt-22-stitch-mcp-connection-verification"]');
  await search.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await page.getByRole('link', { name: 'ارجع لقائمة البرومبتات', exact: true }).press('Enter');
  await expect(page).toHaveURL('/prompts#prompt-catalog');
  await expect(result).toBeFocused();
  await expect(result).toBeInViewport();
  expect((await refine.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.keyboard.press('Tab');
  await expect(refine).toBeFocused();
  await refine.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toBeInViewport();
  await expect(search).toHaveValue('برومبت ٢٢');
  await expect(operation).toHaveValue('تحليل فقط');
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  await search.fill('برومبت ٣');
  await search.press('Enter');
  await expect(page.locator('#prompt-catalog a[href="/prompts/prompt-03-prd-review"]')).toBeFocused();
  await expect(page).toHaveURL('/prompts#prompt-catalog');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('undoing a prompt suggestion restores the exact query without changing filters or saving it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const grid = page.getByRole('button', { name: 'شبكة', exact: true });
  const samples = page.getByRole('group', { name: 'أمثلة للبحث في البرومبتات' });
  const undo = page.getByRole('button', { name: 'ارجع لعبارة البحث السابقة', exact: true });
  const original = '  مسوّدة شخصية Xzzy-78  ';
  await operation.selectOption('توليد مخطط');
  await grid.press('Enter');

  const tryExample = async () => {
    await search.fill(original);
    await expect(undo).toHaveCount(0);
    await samples.getByRole('button', { name: 'ERD', exact: true }).press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toHaveValue('ERD');
    await expect(page.locator('#prompt-catalog a[href^="/prompts/"]').first()).toBeVisible();
    expect((await undo.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  };
  await tryExample();
  await undo.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue(original);
  await expect(undo).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'لا توجد نتائج مطابقة' })).toBeVisible();
  await expect(operation).toHaveValue('توليد مخطط');
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  await expect(page).toHaveURL('/prompts');
  expect(await page.evaluate(() => JSON.stringify([history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain('Xzzy-78');

  await tryExample();
  await search.fill('ER');
  await expect(undo).toHaveCount(0);
  await tryExample();
  await search.press('Escape');
  await expect(search).toHaveValue('');
  await expect(undo).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('Back from a suggested prompt result still offers undo with the exact original wording', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/prompts#prompt-catalog');
  const search = page.getByRole('searchbox', { name: 'ابحث في البرومبتات' });
  const operation = page.getByRole('combobox', { name: 'صفِّ حسب نوع العملية' });
  const grid = page.getByRole('button', { name: 'شبكة', exact: true });
  const original = '  عبارة تدريبية ZZ-41  ';
  await operation.selectOption('توليد مخطط');
  await grid.press('Enter');
  await search.fill(original);
  await page.getByRole('group', { name: 'أمثلة للبحث في البرومبتات' }).getByRole('button', { name: 'ERD', exact: true }).press('Enter');
  await expect(search).toHaveValue('ERD');
  await search.press('Enter');
  const first = page.locator('#prompt-catalog a[href^="/prompts/"]').first();
  await expect(first).toBeFocused();
  const href = await first.getAttribute('href');
  expect(href).toMatch(/^\/prompts\/.+/);
  await first.press('Enter');
  await expect(page).toHaveURL(href!);
  await page.goBack();
  await expect(page).toHaveURL('/prompts#prompt-catalog');
  await expect(search).toHaveValue('ERD');
  await expect(page.locator(`#prompt-catalog a[href="${href}"]`)).toBeFocused();
  const undo = page.getByRole('button', { name: 'ارجع لعبارة البحث السابقة', exact: true });
  await expect(undo).toBeVisible();
  expect((await undo.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await undo.press('Enter');
  await expect(search).toBeFocused();
  await expect(search).toHaveValue(original);
  await expect(undo).toHaveCount(0);
  await expect(operation).toHaveValue('توليد مخطط');
  await expect(grid).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(() => JSON.stringify([location.href, history.state, { ...localStorage }, { ...sessionStorage }]))).not.toContain('ZZ-41');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.reload();
  await expect(search).toHaveValue('');
  await expect(undo).toHaveCount(0);
});
