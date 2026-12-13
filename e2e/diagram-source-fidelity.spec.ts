import { expect, test } from '@playwright/test';

test('the conceptual model copies literal Mermaid label breaks instead of swallowing them as HTML', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/learn/conceptual-domain-model');
  const button = page.getByRole('button', { name: 'نسخ كود النموذج المفاهيمي', exact: true });
  const source = button.locator('xpath=ancestor::div[contains(@class, "code-container")][1]').locator('pre code');
  await expect(source.locator('br')).toHaveCount(0);
  await expect(source).toContainText('(Inspection & Return)<br/>معاينة');
  await button.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied.match(/<br\/>/g)).toHaveLength(7);
  expect(copied).not.toContain('&lt;br/&gt;');
});

test('the PlantUML source preserves include and extend in both comments and associations', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/learn/use-case-diagram');
  const button = page.getByRole('button', { name: 'نسخ كود حالات الاستخدام', exact: true });
  const source = button.locator('xpath=ancestor::div[contains(@class, "code-container")][1]').locator('pre code');
  await expect(source.locator('include, extend')).toHaveCount(0);
  await button.press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toMatch(/الإلزامي <<include>>\n  UC_Apply \.\.> UC_Eligibility : <<include>>/);
  expect(copied).toMatch(/الشرطي <<extend>>\n  UC_DamageReport \.\.> UC_Return : <<extend>>/);
});
