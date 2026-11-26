import { test, expect } from '@playwright/test';

test.describe('topic page linked-session banner', () => {
  const cases = [
    { topic: 'project-idea-mvp', session: 'idea-to-documented-plan' },
    { topic: 'ui-ux-roles-navigation', session: 'stitch-to-frontend' },
    { topic: 'backend-architecture-api-contracts', session: 'backend-to-production' },
  ];

  for (const { topic, session } of cases) {
    test(`topic ${topic} links to its guided session ${session}`, async ({ page }) => {
      await page.goto(`/learn/${topic}`);
      const banner = page.getByRole('region', { name: 'الجلسة التطبيقية المرتبطة' });
      await expect(banner).toBeVisible();
      const link = banner.getByRole('link', { name: 'انتقل إلى الجلسة' });
      await expect(link).toHaveAttribute('href', `/learn/${session}`);
      await link.click();
      await expect(page).toHaveURL(new RegExp(`/learn/${session}$`));
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });
  }
});
