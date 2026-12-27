import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 320, height: 800 } });
const quiz = '/learn/project-idea-mvp#reader-quiz';

test('focus mode preserves the selected answer, fragment and reading position', async ({ page }, info) => {
  await page.goto(quiz);
  await expect(page.locator('#reader-quiz')).toBeInViewport();
  const answer = page.getByRole('radio', { name: 'افتراض يحتاج تحققاً مع ذكر من يمكن سؤاله' });
  await answer.check();
  const original = await answer.elementHandle();
  const initialY = await answer.evaluate(el => el.getBoundingClientRect().y);
  const toggle = page.locator('.reader-focus button[aria-pressed]');
  await page.keyboard.press('Alt+Shift+f');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await expect(toggle).toBeInViewport();
  await expect(page).toHaveURL(quiz);
  await expect(answer).toBeChecked();
  await expect(page.locator('#reader-quiz')).toHaveCount(1);
  await info.attach('reader-focus-rtl-320.png', { body: await page.screenshot(), contentType: 'image/png' });
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(answer).toBeChecked();
  expect(await original!.evaluate(el => el.isConnected)).toBe(true);
  expect(await answer.evaluate(el => el.getBoundingClientRect().y)).toBeCloseTo(initialY, 0);
});

test('focus index uses real destinations, works at enlarged size and survives a tab reload', async ({ page }) => {
  await page.goto('/learn/react-components-state#react-search-practice');
  await expect(page.locator('#react-search-practice')).toBeInViewport();
  await page.getByRole('button', { name: 'وضع التركيز' }).click();
  await page.reload();
  const exit = page.getByRole('button', { name: 'خروج من التركيز' });
  await expect(exit).toBeInViewport();
  const index = page.getByRole('button', { name: 'العناوين', exact: true });
  await index.press('Enter');
  await expect(index).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(index).toBeFocused();
  await index.press('Enter');
  await page.locator('#reader-focus-index a[href="#react-search-practice"]').press('Enter');
  await expect(index).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#react-search-practice')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.addStyleTag({ content: '.reader-focus button {font-size:200%}' });
  await expect(exit).toBeInViewport({ ratio: 1 });
  await exit.click();
  await expect(page.getByRole('button', { name: 'وضع التركيز' })).toBeFocused();
});

test('storage denial leaves reading and focus controls usable', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('blocked'); } }));
  await page.goto(quiz);
  await page.getByRole('button', { name: 'وضع التركيز' }).click();
  await expect(page.getByRole('button', { name: 'خروج من التركيز' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'وضع التركيز' })).toBeFocused();
});
