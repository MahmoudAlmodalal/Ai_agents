import { expect, test } from '@playwright/test';

test.use({ serviceWorkers: 'block' });
const files = [
  ['broken.mmd', '07', '/learn/mermaid-syntax#mermaid-meaning-review-example', 'تنزيل مصدر المثال A: broken.mmd'],
  ['«WRONG-MEANING.MMD»،', '07', '/learn/mermaid-syntax#mermaid-meaning-review-example', 'تنزيل مصدر المثال B: wrong-meaning.mmd'],
  ['expected-meaning.mmd', '07', '/learn/mermaid-syntax#mermaid-meaning-review-example', 'تنزيل مصدر المثال C: expected-meaning.mmd'],
  ['plantuml-intro.puml', '10', '/learn/plantuml#plantuml-intro-source', 'تنزيل مصدر PlantUML: plantuml-intro.puml'],
  ['borrowhub-use-case.puml', '11', '/learn/use-case-diagram#borrowhub-use-case-source', 'تنزيل مصدر PlantUML: borrowhub-use-case.puml'],
] as const;
const exactNames = ['broken.mmd','wrong-meaning.mmd','expected-meaning.mmd','plantuml-intro.puml','borrowhub-use-case.puml'];

test('named diagram source searches open exact authored source anchors without automatic render or download', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  let fullText = 0, downloads = 0;
  page.on('download', () => downloads++);
  await page.route('**/_next/static/chunks/**/*.js', async route => {
    const response = await route.fetch();
    if (response.ok() && (await response.text()).includes('Missing authored search body:')) { fullText++; return route.abort(); }
    await route.fulfill({ response });
  });
  await page.goto('/');
  const search = page.getByRole('searchbox', { name: 'ابحث في المواضيع' });
  const cards = page.locator('#topics article.topic-card');
  for (const [i, [query, number, href, label]] of files.entries()) {
    await search.fill(query);
    await expect(cards).toHaveCount(1);
    await expect(page.locator('#active-filter-bar')).toContainText('بحث باسم مصدر المخطط');
    const result = cards.getByRole('link', { name: 'افتح تمرين مصدر المخطط للموضوع ' + number + ': ' + exactNames[i], exact: true });
    await expect(result).toHaveAttribute('href', href);
    expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(fullText).toBe(0);
    await result.press('Enter');
    await expect(page).toHaveURL(href);
    await expect(page.locator(href.slice(href.indexOf('#')))).toBeFocused();
    await expect(page.getByRole('link', { name: label, exact: true })).toHaveAttribute('download', exactNames[i]);
    expect(downloads).toBe(0);
    await page.goBack();
    await expect(result).toBeFocused();
    await expect(search).toHaveValue(query);
  }
  await search.fill('مختبر 11');
  await expect(cards.getByRole('link', { name: 'افتح مختبر التشغيل المحلي للموضوع 11', exact: true })).toHaveAttribute('href', '/learn/use-case-diagram#use-case-relations-local-lab');
});

test('the 404 search finds diagram sources separately from labs', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/missing-diagram-example');
  const search = page.getByRole('searchbox', { name: 'اسم الدرس أو رقمه' });
  for (const [i, [query, , href]] of files.entries()) {
    await search.fill(query);
    const result = page.getByRole('link', { name: new RegExp(exactNames[i].replace('.', '\\.')) });
    await expect(result).toHaveAttribute('href', href);
    await expect(page.getByRole('status').filter({ hasText: 'لقينا مصدر المخطط النصي' })).toBeVisible();
    expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await search.press('Enter');
  const result = page.getByRole('link', { name: /borrowhub-use-case.puml/ });
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/use-case-diagram#borrowhub-use-case-source');
  await expect(page.locator('#borrowhub-use-case-source')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
