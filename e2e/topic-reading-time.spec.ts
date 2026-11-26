import { test, expect } from '@playwright/test';

test('topic page header shows the reading time badge', async ({ page }) => {
  await page.goto('/learn/project-idea-mvp', { waitUntil: 'networkidle' });
  const header = page.locator('header.learning-reader-header');
  await expect(header.getByText(/دقيقة|دقائق/)).toBeVisible();
  await page.goto('/learn/discovery-grill-me', { waitUntil: 'networkidle' });
  const header2 = page.locator('header.learning-reader-header');
  await expect(header2.getByText(/دقيقة|دقائق/)).toBeVisible();
});
