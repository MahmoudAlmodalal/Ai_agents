import { expect, test } from '@playwright/test';

test('Django lesson and generator both preserve the approved API contract in prompts 5 and 6', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const read = () => page.evaluate(() => navigator.clipboard.readText());
  const versions = new Map<number, string>();
  await page.goto('/learn/django-backend');
  for (const n of [5, 6]) {
    const copy = page.locator('.code-container').filter({ hasText: new RegExp('Prompt ' + n + ' ·') });
    await copy.getByRole('button', { name: 'نسخ البرومبت', exact: true }).press('Enter');
    await expect.poll(read).toBe((await copy.locator('pre code').textContent())?.trim());
    versions.set(n, await read());
  }
  await page.goto('/prompts#backend-generator');
  for (const n of [5, 6]) {
    await page.getByRole('button', { name: 'نسخ البرومبت ' + n, exact: true }).press('Enter');
    await expect(page.getByRole('status', { name: 'حالة نسخ البرومبت ' + n, exact: true })).toContainText('تم نسخ النص');
    const generated = await read();
    const rest = (text: string) => text.split('\n').slice(1).join('\n');
    expect(rest(generated)).toBe(rest(versions.get(n)!));
    expect(generated).toContain('BorrowHub');
    expect(generated).toContain('docs/API_CONTRACTS.md');
    expect(generated).not.toContain('CamelCaseJSONRenderer');
    if (n === 5) expect(generated).toContain('لا تضف جسمًا إلى استجابة يحددها العقد بلا محتوى');
    if (n === 6) {
      expect(generated).toContain('قِس عدد الاستعلامات');
      expect(generated).toContain('لا تغيّر عقد عميل قائم');
    }
  }
});
