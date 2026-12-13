import { expect, test } from '@playwright/test';

const cards = [
  ['مراجعة ربط الواجهة', 'integration-review.md', 14, 'integration-review-worksheet'],
  ['توثيق أدلة الاختبار', 'qa-evidence.md', 15, 'qa-evidence-worksheet'],
  ['تقييم اقتراح الذكاء أو الحل الأبسط', 'ai-evaluation.md', 16, 'ai-evaluation-worksheet'],
  ['تجربة التشغيل من نسخة نظيفة', 'local-deployment.md', 17, 'clean-start-worksheet'],
  ['قرار الإصدار والتراجع', 'release-checklist.md', 18, 'release-decision-worksheet'],
  ['سجلّ ملاحظة الفشل', 'runbook.md', 19, 'incident-runbook-worksheet'],
  ['عرض الثلاث دقائق', 'case-study.md', 20, 'demo-case-study-worksheet'],
] as const;

test('the templates directory links directly to seven production worksheets by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/templates');
  await page.getByRole('link', { name: 'قوالب مسار الإنتاج ↓', exact: true }).press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  const index = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
  await expect(index).toBeFocused();
  await expect(index.getByRole('link')).toHaveCount(cards.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  for (const [title, file, lecture, anchor] of cards) {
    const link = index.getByRole('link', { name: new RegExp(title) });
    const path = `/learn/production/${lecture}#${anchor}`;
    await expect(link).toHaveAttribute('href', path);
    await expect(link.locator('code')).toHaveText(file);
    await link.press('Enter');
    await expect(page).toHaveURL(path);
    const summary = page.locator(`#${anchor}`);
    await expect(summary).toBeFocused();
    await expect(summary).toBeInViewport();
    await expect(summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/templates#production-worksheets');
    await expect(index).toBeVisible();
  }
});

test('the directory includes a native worksheet route when scripts are disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#production-worksheets');
    const index = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
    await index.getByRole('link', { name: /قرار الإصدار والتراجع/ }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
    const summary = page.locator('#release-decision-worksheet');
    await summary.press('Enter');
    await expect(summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toBeVisible();
  } finally {
    await context.close();
  }
});
