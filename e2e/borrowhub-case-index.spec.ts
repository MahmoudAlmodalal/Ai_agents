import { expect, test } from '@playwright/test';
import { ACCEPTANCE_SCENARIOS } from '../src/app/borrowhub/scenarioLab';

for (const javaScriptEnabled of [true, false]) {
  test(`BorrowHub returns to the case index without clearing your work (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub#borrowhub-case-unconfirmed-return-report');
      const heading = page.locator('#borrowhub-case-unconfirmed-return-report');
      const card = heading.locator('..');
      const answer = card.getByRole('radio', { name: /المتاح يضل ثلاث وحدات/ });
      const reading = card.getByText('اقرأ الحل واختبار القبول', { exact: true });
      if (javaScriptEnabled) {
        await answer.check();
        await card.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
      } else {
        await reading.press('Enter');
      }
      const back = card.getByRole('link', { name: 'ارجع لفهرس الحالات', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/borrowhub#borrowhub-scenario-lab');
      const lab = page.locator('#borrowhub-scenario-lab');
      await expect(lab).toBeFocused();
      await expect(lab).toBeInViewport();
      const index = page.getByRole('navigation', { name: 'التنقل بين حالات BorrowHub' });
      await index.getByRole('link', { name: 'الطالب بلّغ عن الإرجاع، والتأكيد لسه ما صار', exact: true }).press('Enter');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      if (javaScriptEnabled) {
        await expect(answer).toBeChecked();
        await expect(card.getByText('اختيارك يطابق القاعدة.', { exact: true })).toBeVisible();
      } else {
        await expect(reading.locator('..')).toHaveAttribute('open', '');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });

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
