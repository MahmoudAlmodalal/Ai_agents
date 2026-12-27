import { expect, test } from '@playwright/test';

test('Enter focuses the first matching glossary definition, including supplemental terms', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await expect(search).toHaveAccessibleDescription(/للاسم المطابق أولًا/);
  for (const [query, target] of [['E.R.D.', '#erd'], ['سباق الردود', '#term-race-condition']]) {
    await search.fill(query);
    await search.press('Enter');
    const heading = page.locator(target);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect(page).toHaveURL('/glossary');
    await expect(search).toHaveValue(query);
    const back = heading.locator('xpath=ancestor::*[self::article or self::aside][1]').getByRole('button', { name: 'ارجع لتعديل البحث' });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toBeInViewport();
    await expect(search).toHaveValue(query);
    await expect(heading).toBeVisible();
    await expect(page).toHaveURL('/glossary');
  }
  await search.fill('غير موجود zzyxx');
  await search.press('Enter');
  await expect(page.getByRole('button', { name: 'PK/FK', exact: true })).toBeFocused();
  await expect(search).toHaveValue('غير موجود zzyxx');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the glossary keeps native definition and lesson links without presenting an inactive search', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/glossary#term-design-token');
    await expect(page.getByRole('searchbox')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'ارجع لتعديل البحث' })).toHaveCount(0);
    await expect(page.getByText(/بحث في الصفحة/)).toBeVisible();
    await expect(page.locator('main article')).toHaveCount(35);
    const term = page.locator('#term-design-token');
    await expect(term).toBeInViewport();
    await expect(page.getByRole('heading', { name: /تسابق ردود البحث/ })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(page.getByRole('article', { name: 'PRD', exact: true }).getByRole('link', { name: 'اقرأ الموضوع PRD', exact: true })).toHaveAccessibleName('اقرأ الموضوع PRD');
    await term.locator('..').locator('a[data-glossary-result]').press('Enter');
    await expect(page).toHaveURL(/\/learn\/tailwind-css-responsive#tailwind-token-value-title$/);
    await expect(page.locator('#tailwind-token-value-title')).toBeInViewport();
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the glossary index focuses primary and supplemental definitions (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/glossary');
      const summary = page.getByText('افتح فهرس أسماء المصطلحات', { exact: true });
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      const index = page.getByRole('navigation', { name: 'روابط التعريفات في القاموس', exact: true });
      for (const id of ['erd', 'term-design-token']) {
        const link = index.locator('a[href="#' + id + '"]');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/glossary#' + id);
        const heading = page.locator('#' + id);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        const definition = heading.locator('xpath=ancestor::*[self::article or self::aside][1]');
        const back = definition.getByRole('link', { name: 'ارجع لنفس المصطلح في الفهرس' });
        await expect(page.getByRole('link', { name: 'ارجع لنفس المصطلح في الفهرس' })).toHaveCount(1);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/glossary#glossary-index-entry-' + id);
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect(index).toBeVisible();
        const following = link.locator('xpath=../following-sibling::li[1]/a');
        if (await following.count()) {
          await page.keyboard.press('Tab');
          await expect(following).toBeFocused();
        }
        await expect(page.getByRole('link', { name: 'ارجع لنفس المصطلح في الفهرس' })).toHaveCount(0);
      }
      const direct = await context.newPage();
      await direct.goto('/glossary#erd');
      const directIndex = direct.getByRole('navigation', { name: 'روابط التعريفات في القاموس', exact: true });
      await expect(directIndex).toBeHidden();
      await direct.getByRole('link', { name: 'ارجع لنفس المصطلح في الفهرس', exact: true }).press('Enter');
      await expect(direct).toHaveURL('/glossary#glossary-index-entry-erd');
      const erdEntry = directIndex.locator('a[href="#erd"]');
      await expect(erdEntry).toBeFocused();
      await expect(erdEntry).toBeInViewport();
      await erdEntry.press('Enter');
      const printReturn = direct.getByRole('link', { name: 'ارجع لنفس المصطلح في الفهرس', exact: true });
      await expect(printReturn).toBeVisible();
      await direct.emulateMedia({ media: 'print' });
      await expect(printReturn).toBeHidden();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a filtered glossary index jumps to any matching definition without resetting the search', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const indexToggle = page.getByText('افتح فهرس نتائج البحث', { exact: true });
  await search.fill('diagram');
  expect((await indexToggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await indexToggle.press('Enter');
  const list = page.getByRole('navigation', { name: 'روابط نتائج بحث القاموس' });
  const choice = list.getByRole('link', { name: 'Sequence Diagram', exact: true });
  await expect(choice).toBeVisible();
  await expect(list.getByRole('link', { name: 'Activity Diagram', exact: true })).toBeVisible();
  await expect(list.getByRole('link', { name: 'GitHub', exact: true })).toHaveCount(0);
  expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await choice.press('Enter');
  const term = page.getByRole('heading', { name: 'Sequence Diagram', exact: true });
  await expect(term).toBeFocused();
  await expect(term).toBeInViewport();
  await expect(search).toHaveValue('diagram');
  const back = page.getByRole('link', { name: 'ارجع لنفس النتيجة في الفهرس', exact: true });
  await expect(back).toHaveCount(1);
  await back.press('Enter');
  await expect(choice).toBeFocused();
  await expect(choice).toBeInViewport();
  await expect(search).toHaveValue('diagram');
  await search.press('Enter');
  await expect(page.getByRole('heading', { name: 'Activity Diagram', exact: true })).toBeFocused();
  await search.fill('سباق الردود');
  await expect(indexToggle).toHaveCount(0);
  await search.press('Escape');
  await expect(page.getByText('افتح فهرس أسماء المصطلحات', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('an exact API name comes before definitions that only mention API', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  await search.fill('A.P.I.');
  const direct = page.getByRole('link', { name: /^افتح تعريف الاسم المطابق\s*:\s*API$/ });
  const fragment = '#api';
  await expect(direct).toHaveAttribute('href', fragment);
  expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const api = page.locator(fragment);
  const contract = page.locator('#term-api-contract');
  await expect(contract).toBeVisible();
  await search.press('Enter');
  await expect(api).toBeFocused();
  await expect(page).toHaveURL('/glossary');
  await page.getByText('افتح فهرس نتائج البحث', { exact: true }).press('Enter');
  const index = page.getByRole('navigation', { name: 'روابط نتائج بحث القاموس' });
  await expect(index.getByRole('link').first()).toHaveAttribute('href', fragment!);
  await direct.press('Enter');
  await expect(page).toHaveURL('/glossary' + fragment);
  await expect(api).toBeFocused();
  await expect(search).toHaveValue('A.P.I.');
  await search.fill('عقد API');
  await search.press('Enter');
  await expect(contract).toBeFocused();
  await expect(search).toHaveValue('عقد API');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('any filtered definition can return to the same editable query', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const editLabel = 'ارجع لتعديل البحث';
  await expect(page.getByRole('button', { name: editLabel })).toHaveCount(0);
  for (const [query, anchor] of [['diagram', 'term-sequence-diagram'], ['API', 'term-api-contract']]) {
    await search.fill(query);
    const list = page.getByRole('navigation', { name: 'روابط نتائج بحث القاموس' });
    if (!await list.isVisible()) {
      await page.getByText('افتح فهرس نتائج البحث', { exact: true }).press('Enter');
    }
    const link = list.locator('a[href="#' + anchor + '"]');
    await expect(list.getByRole('link').first()).not.toHaveAttribute('href', '#' + anchor);
    await link.press('Enter');
    const heading = page.locator('#' + anchor);
    await expect(heading).toBeFocused();
    const card = heading.locator('xpath=ancestor::*[self::article or self::aside][1]');
    const edit = card.getByRole('button', { name: editLabel, exact: true });
    expect((await edit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await edit.press('Enter');
    await expect(search).toBeFocused();
    await expect(search).toBeInViewport();
    await expect(search).toHaveValue(query);
    await expect(heading).toBeVisible();
    await expect(page).toHaveURL('/glossary#' + anchor);
    await search.press('Escape');
    await expect(search).toHaveValue('');
    await expect(page.getByRole('button', { name: editLabel })).toHaveCount(0);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
