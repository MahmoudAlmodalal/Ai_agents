import { test, expect } from '@playwright/test';

test('session TOC marks the visible section with aria-current', async ({ page }) => {
  await page.goto('/learn/idea-to-documented-plan');
  const toc = page.getByRole('navigation', { name: 'محتويات الجلسة' });
  await expect(toc).toBeVisible();
  // Nothing active before scrolling past the first section
  await expect(toc.locator('[aria-current="location"]')).toHaveCount(0);

  const scrollToTop = (id: string) => page.evaluate((sectionId) => {
    document.getElementById(sectionId)?.scrollIntoView({ block: 'start' });
  }, id);
  await scrollToTop('checklist');
  await page.waitForTimeout(300);
  const active = toc.locator('[aria-current="location"]');
  await expect(active).toHaveCount(1);
  await expect(active).toHaveAttribute('href', '#checklist');

  // Scrolling further moves the marker forward
  await scrollToTop('erd');
  await page.waitForTimeout(300);
  await expect(toc.locator('[aria-current="location"]')).toHaveAttribute('href', '#erd');

  // Near the page end the marker reaches the last sections
  await scrollToTop('assignment');
  await page.waitForTimeout(300);
  await expect(toc.locator('[aria-current="location"]')).toHaveAttribute('href', '#assignment');
});
