import { expect, test } from '@playwright/test';

const draftUrl = '/templates#starter-design-evidence';
const promptTitle = 'نص مسودة أدلة التصميم';

test('the DESIGN.md outline opens the supplemental evidence draft and copies its exact text', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto('/templates#reference-design-md');
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: 'DESIGN.md Template', exact: true }) });
  await expect(card).toContainText('غير متاح للتنزيل');
  const jump = card.getByRole('link', { name: 'افتح مسودة أدلة التصميم' });
  await jump.press('Enter');
  await expect(page).toHaveURL(/#starter-design-evidence$/);
  const summary = page.locator('#starter-design-evidence');
  await expect(summary).toBeFocused();
  const draft = page.getByRole('region', { name: 'مسودة لتوثيق أدلة التصميم' });
  const source = draft.getByLabel(promptTitle);
  await expect(source).toBeVisible();
  await expect(source).toContainText('القيمة المعتمدة: UNKNOWN');
  await expect(source).toContainText('حالة الفحص: لم يُختبر');
  await draft.getByRole('button', { name: 'نسخ المسودة' }).click();
  await expect(draft.getByRole('status')).toContainText('تم نسخ المسودة');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.textContent());
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('a direct link works and blocked clipboard exposes the source for manual copying', async ({ page }) => {
  await page.addInitScript(() => {
    if (navigator.clipboard) {
      Object.defineProperty(navigator.clipboard, 'writeText', { configurable: true, value: () => Promise.reject(new Error('test denies clipboard')) });
    }
  });
  await page.goto(draftUrl);
  const draft = page.getByRole('region', { name: 'مسودة لتوثيق أدلة التصميم' });
  const summary = page.locator('#starter-design-evidence');
  await expect(summary).toBeFocused();
  await draft.getByRole('button', { name: 'نسخ المسودة' }).click();
  await expect(draft.getByRole('status')).toContainText('تعذر النسخ التلقائي');
  await expect(draft.getByRole('textbox')).toHaveValue((await draft.getByLabel(promptTitle).textContent())!);
  await expect(draft.getByRole('link', { name: /افتح درس/ })).toHaveAttribute('href', '/learn/design-md-spec');
});
