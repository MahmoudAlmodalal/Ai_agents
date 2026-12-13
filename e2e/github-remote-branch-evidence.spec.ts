import { expect, test } from '@playwright/test';

test.describe('remote branch evidence without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the lesson distinguishes an absent ref, unverified access, and a published commit', async ({ page }) => {
    const response = await page.goto('/learn/github-docs-collaboration#github-remote-branch-evidence');
    expect(response?.status()).toBe(200);
    const example = page.getByRole('region', { name: 'مثال: حفظت commit، بس وين الفرع على GitHub؟' });
    await expect(example.getByRole('heading')).toBeInViewport();
    const commands = example.locator('pre');
    await expect(commands).toContainText('git rev-parse HEAD');
    await expect(commands).toContainText('git ls-remote --exit-code origin refs/heads/docs/srs-specification');
    await expect(commands).not.toContainText(/git (?:push|fetch)/);
    await expect(example).toContainText('لم يجد مرجعًا مطابقًا');
    await expect(example).toContainText('لا تستنتج وجود الفرع أو غيابه');
    await expect(example).toContainText('أو أن الموقع نُشر');
    const answer = example.locator('summary');
    await expect(example.locator('details p')).toBeHidden();
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(example.locator('details p')).toContainText('لم يُتحقق منها بسبب صلاحية القراءة');
    await expect(example.locator('details p')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});
