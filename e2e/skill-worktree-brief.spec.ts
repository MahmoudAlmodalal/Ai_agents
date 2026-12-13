import { expect, test } from '@playwright/test';

test('the worktree brief displays literal XML and copies all scope boundaries verbatim', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/agent-skills#bounded-agent-brief-title');
  const example = page.getByRole('region', { name: 'قالب تذكرة لوكيل يعمل في Worktree منفصل' });
  await expect(example).toContainText('لا تمنع الوكيل من الوصول تقنيًا');
  const code = example.locator('pre code');
  await expect(code).toHaveText(/<brief>[\s\S]*<allowed_scope>[\s\S]*<forbidden_scope>[\s\S]*<\/brief>/);
  await expect(code.locator('brief, goal, allowed_scope, forbidden_scope')).toHaveCount(0);
  const parsed = await code.evaluate(node => {
    const xml = new DOMParser().parseFromString(node.textContent ?? '', 'application/xml');
    return {
      error: xml.querySelector('parsererror')?.textContent ?? null,
      root: xml.documentElement.tagName,
      children: [...xml.documentElement.children].map(child => child.tagName),
      allowed: xml.querySelector('allowed_scope')?.textContent,
      forbidden: xml.querySelector('forbidden_scope')?.textContent,
    };
  });
  expect(parsed.error).toBeNull();
  expect(parsed.root).toBe('brief');
  expect(parsed.children).toEqual(['goal', 'context', 'allowed_scope', 'forbidden_scope', 'instructions', 'verification', 'contract']);
  expect(parsed.allowed).toContain('backend/apps/[اسم_التطبيق]/');
  expect(parsed.forbidden).toContain('backend/config/');

  const button = example.getByRole('button', { name: 'نسخ قالب الـ Brief', exact: true });
  const text = await code.textContent();
  await button.press('Enter');
  await expect(button).toBeFocused();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(text);
  expect(text).toContain('docs/API_CONTRACTS.md');
  expect(text).toContain('إذا احتجت ملفًا خارج النطاق، توقف');
  expect(text).not.toContain('API.md');
});
