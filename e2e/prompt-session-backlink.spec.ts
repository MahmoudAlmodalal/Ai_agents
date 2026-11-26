import { test, expect } from '@playwright/test';

test('prompt page lists the guided sessions that use it and links to them', async ({ page }) => {
  await page.goto('/prompts/prompt-12-erd-dbml-mermaid');
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'الجلسات التطبيقية التي تستخدمه' }) });
  await expect(section.getByRole('link', { name: 'من الفكرة إلى توثيق ومخططات معتمدة' })).toBeVisible();
  const backendLink = section.getByRole('link', { name: /من الواجهة الجاهزة إلى Backend/ });
  await expect(backendLink).toBeVisible();
  await backendLink.click();
  await expect(page).toHaveURL(/\/learn\/backend-to-production$/);
});

test('prompt page says when no session uses the prompt', async ({ page }) => {
  await page.goto('/prompts/prompt-06-conceptual-domain-model-not-uml');
  await expect(page.getByText('لا تستخدمه أي جلسة تطبيقية بعد.')).toBeVisible();
});
