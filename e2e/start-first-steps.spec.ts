import { expect, test } from '@playwright/test';

const lessons = [
  'project-idea-mvp', 'discovery-grill-me', 'git-project-docs', 'ux-blueprint',
  'ai-coding-agent', 'backend-architecture-api-contracts', 'full-stack-journey-testing', 'project-demo-day',
];

for (const javaScriptEnabled of [true, false]) {
  test(`first steps link to their own lessons (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/start');
      await page.getByRole('link', { name: 'خطوات الطالب الأولى', exact: true }).press('Enter');
      await expect(page).toHaveURL('/start#start-first-steps');
      const region = page.getByRole('region', { name: 'خطوات الطالب الأولى', exact: true });
      await expect(region.getByRole('heading')).toBeFocused();
      const links = region.getByRole('link');
      await expect(links).toHaveCount(8);
      await page.keyboard.press('Tab');
      await expect(links.first()).toBeFocused();
      for (const [index, slug] of lessons.entries()) {
        const link = links.nth(index);
        await expect(link).toHaveAttribute('href', `/learn/${slug}`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const response = await context.request.get(`/learn/${slug}`);
        expect(response.status()).toBe(200);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await links.first().press('Enter');
      await expect(page).toHaveURL('/learn/project-idea-mvp');
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();
    } finally {
      await context.close();
    }
  });
}
