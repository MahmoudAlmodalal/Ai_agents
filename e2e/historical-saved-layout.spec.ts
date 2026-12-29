import { expect, test } from '@playwright/test';

const unknown = 'legacyUnknown-' + 'SyntheticIdentifier0123456789'.repeat(8);
const visit = 'legacyVisit-' + 'IdentifierABC987654321'.repeat(8);
const bookmarks = JSON.stringify(['topic-05', 'topic-11', unknown]);
const visits = JSON.stringify(['topic-12', visit]);

test('historical home records stay readable and their choices usable without rewriting records', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 840 });
  await page.addInitScript(({ bookmarks, visits }) => {
    localStorage.setItem('engineering_guide_bookmarks', bookmarks);
    localStorage.setItem('engineering_guide_recently_viewed', visits);
  }, { bookmarks, visits });
  await page.goto('/');
  const card = page.getByRole('region', { name: 'محفوظات تحتاج اختيارًا' });
  await expect(card).toBeVisible();
  await expect(card.getByText(unknown, { exact: true })).toBeVisible();
  await expect(card.getByText(visit, { exact: true })).toBeVisible();
  for (const identifier of [unknown, visit]) {
    await expect(card.locator('bdi[dir="ltr"] > code').filter({ hasText: identifier })).toHaveText(identifier);
  }
  await page.evaluate(() => document.fonts.ready);
  for (const font of [16, 32]) {
    await page.evaluate(font => { document.documentElement.style.fontSize = font + 'px'; }, font);
    const fit = await card.evaluate((node) => {
      const box = node.getBoundingClientRect();
      const textRects = [...node.querySelectorAll('code, a')].flatMap(el => {
        const range = document.createRange();
        range.selectNodeContents(el);
        return Array.from(range.getClientRects()).filter(rect => rect.left < box.left - 0.5 || rect.right > box.right + 0.5).map(rect => [rect.left, rect.right]);
      });
      return { textRects, scrollWidth: document.documentElement.scrollWidth };
    });
    expect(fit.textRects, 'all historical text fits within the card').toEqual([]);
    expect(fit.scrollWidth).toBe(320);
    for (const link of await card.getByRole('link').all()) {
      const box = (await link.boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(44);
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
  }
  const erd = card.locator('a[href="/learn/relational-erd-design"]');
  await expect(erd).toBeVisible();
  await expect(card.locator('a[href="/prompts"]')).toBeVisible();
  await expect(card.locator('a[href="/faq"]')).toBeVisible();
  await expect(card.locator('a[href="/glossary"]')).toBeVisible();
  expect(await page.evaluate(() => [localStorage.getItem('engineering_guide_bookmarks'), localStorage.getItem('engineering_guide_recently_viewed')])).toEqual([bookmarks, visits]);
  await page.emulateMedia({ media: 'print' });
  await expect(card).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await expect(card).toBeVisible();
  await erd.focus();
  await expect(erd).toBeFocused();
  await erd.press('Enter');
  await expect(page).toHaveURL('/learn/relational-erd-design');
  expect(await page.evaluate(() => localStorage.getItem('engineering_guide_bookmarks'))).toBe(bookmarks);
});
