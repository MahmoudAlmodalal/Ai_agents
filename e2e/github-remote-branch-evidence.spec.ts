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
    const answer = example.getByText('شو بكتب في التسليم إذا الفرع مش مؤكد؟', { exact: true });
    await expect(answer.locator('..').locator('p')).toBeHidden();
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(answer.locator('..').locator('p')).toContainText('لم يُتحقق منها بسبب صلاحية القراءة');
    await expect(answer.locator('..').locator('p')).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});

test.describe('local handoff links to remote evidence without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the local Git guide has a direct keyboard path to the verification example', async ({ page }) => {
    await page.goto('/cheatsheet#cheatsheet-handoff');
    const handoff = page.getByRole('region', { name: 'الحفظ المحلي والتسليم' });
    await expect(handoff).toContainText('الفرع البعيد لم يُتحقق منه');
    const link = handoff.getByRole('link', { name: 'شوف كيف تتحقّق إن نفس النسخة وصلت للفرع البعيد' });
    await expect(link).toBeVisible();
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL(/\/learn\/github-docs-collaboration#github-remote-branch-evidence$/);
    const example = page.getByRole('region', { name: 'مثال: حفظت commit، بس وين الفرع على GitHub؟' });
    await expect(example.getByRole('heading')).toBeInViewport();
    await expect(example.locator('pre')).toContainText('git ls-remote --exit-code');
    await expect(example.locator('pre')).not.toContainText('git push');
  });
});

test.describe('the merged PR snapshot without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('a later commit on the same branch is not presented as part of the older merge', async ({ page }) => {
    await page.goto('/learn/github-docs-collaboration#github-after-merge-snapshot');
    const prompt = page.locator('#github-after-merge-snapshot');
    await expect(prompt).toBeInViewport();
    const casePanel = prompt.locator('..');
    await expect(casePanel).not.toHaveAttribute('open', '');
    await prompt.press('Enter');
    await expect(prompt).toBeFocused();
    await expect(casePanel).toHaveAttribute('open', '');
    await expect(casePanel).toContainText('الدمج السابق لا يشمل B');
    await expect(casePanel).toContainText('المعرّفات ممكن تختلف رغم وجود التغيير');
    await expect(casePanel).toContainText('لا تعتبر الدمج دليلًا على نشر الموقع');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
});

for (const javaScriptEnabled of [true, false]) {
  test(`local Git lab is separate from real-remote verification (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/github-docs-collaboration#github-remote-branch-evidence');
      const verification = page.getByRole('region', { name: 'مثال: حفظت commit، بس وين الفرع على GitHub؟' });
      const forward = verification.getByRole('link', { name: 'جرّب الفرق بمستودع محلي معزول', exact: true });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/github-docs-collaboration#github-local-remote-lab');
      const lab = page.getByRole('region', { name: 'جرّب الفرق بين Commit وPush بدون حساب GitHub' });
      await expect(lab.getByRole('heading')).toBeFocused();
      await expect(lab.getByRole('heading')).toBeInViewport();
      const script = lab.locator('pre code');
      const code = await script.textContent();
      expect(code).toContain('lab=$(mktemp -d)');
      expect(code).toContain('git init --bare --initial-branch=main --template="$lab/empty" "$lab/remote.git"');
      expect(code).toContain('git -C "$lab/work" remote add origin "$lab/remote.git"');
      expect(code).toContain('test "$code" -eq 2');
      expect(code).toContain('git -C "$lab/work" push -u origin docs/srs-specification');
      expect(code).not.toMatch(/https?:\/\/|git push --force|rm -rf/);
      await expect(lab).toContainText('مرجع الطرف التجريبي ما زال A');
      await expect(lab).toContainText('نجاح هذا التمرين لا يثبت صلاحية حسابك على GitHub');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ تمرين Git المحلي المعزول', exact: true }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link', { name: 'ارجع للتحقّق من فرعك على GitHub', exact: true }).press('Enter');
      await expect(verification.getByRole('heading')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
