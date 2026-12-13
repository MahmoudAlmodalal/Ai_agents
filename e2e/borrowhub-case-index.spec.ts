import { expect, test } from '@playwright/test';
import { ACCEPTANCE_SCENARIOS } from '../src/app/borrowhub/scenarioLab';

for (const javaScriptEnabled of [true, false]) {
  test(`BorrowHub case links focus an exact shareable case (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 360, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub#borrowhub-scenario-lab');
      const index = page.getByRole('navigation', { name: 'التنقل بين حالات BorrowHub' });
      const labId = '#borrowhub-scenario-lab';
      await expect(index.getByRole('link')).toHaveCount(ACCEPTANCE_SCENARIOS.length);
      for (const scenario of ACCEPTANCE_SCENARIOS) {
        const link = index.getByRole('link', { name: scenario.title });
        const caseId = `borrowhub-case-${scenario.id}`;
        await expect(link).toHaveAttribute('href', `#${caseId}`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        const heading = page.locator(`#${caseId}`);
        await expect(page).toHaveURL(`/borrowhub#${caseId}`);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await page.goBack();
        await expect(page).toHaveURL(`/borrowhub${labId}`);
      }
      await expect(page.locator('#borrowhub-scenario-lab input:checked')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    } finally {
      await context.close();
    }
  });
}
