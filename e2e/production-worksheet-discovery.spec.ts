import { expect, test } from '@playwright/test';

test('a learner opens the worksheet index from the production track and from the portfolio', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production');
  const list = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
  const link = page.getByRole('link', { name: 'تصفّح قوالب المحاضرات', exact: true });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  await expect(list).toBeInViewport();
  await expect(list.getByRole('list').getByRole('link')).toHaveCount(7);
  await page.goBack();
  await expect(page).toHaveURL('/learn/production');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('من مشروع يعمل');

  const portfolio = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
  await portfolio.getByRole('link', { name: 'افتح قائمة قوالب الإنتاج' }).press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  await expect(list).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

const submissionRoutes = [
  [14, 'integration-review-worksheet', 'integration-review.md'],
  [15, 'qa-evidence-worksheet', 'qa-evidence.md'],
  [16, 'ai-evaluation-worksheet', 'ai-evaluation.md'],
  [17, 'clean-start-worksheet', 'local-deployment.md'],
  [18, 'release-decision-worksheet', 'release-checklist.md'],
  [19, 'incident-runbook-worksheet', 'runbook.md'],
  [20, 'demo-case-study-worksheet', 'case-study.md'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  for (const [lecture, id, filename] of submissionRoutes) {
    test(`lecture ${lecture} connects submission checks and the blank worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
      try {
        const page = await context.newPage();
        let downloads = 0;
        page.on('download', () => { downloads++; });
        await page.goto(`/learn/production/${lecture}#gate-title`);
        const gate = page.getByRole('region', { name: 'قبل أن تسلّم' });
        const forward = gate.getByRole('link', { name: `وثّق اللي تحقّقت منه في: ${filename}`, exact: true });
        expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await forward.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${lecture}#${id}`);
        const summary = page.locator(`#${id}`);
        const panel = summary.locator('..');
        await expect(summary).toBeFocused();
        if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
        await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).toHaveAttribute('readonly', '');
        const back = panel.getByRole('link', { name: 'راجع شروط تسليم المحاضرة', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(gate.getByRole('heading')).toBeFocused();
        await expect(page).toHaveURL(`/learn/production/${lecture}#gate-title`);
        expect(downloads).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      } finally {
        await context.close();
      }
    });
  }
}
