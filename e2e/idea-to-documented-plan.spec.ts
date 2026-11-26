import { test, expect, type Page } from '@playwright/test';

const sessionHeading = /من الفكرة إلى توثيق ومخططات معتمدة/;
const checklistBoxes = (page: Page) => page.locator('.checklist-card input[type="checkbox"]');

test('session page renders the consolidated lecture, contents and authored checklist', async ({ page, context }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  await page.goto('/learn/idea-to-documented-plan');

  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();
  await expect(page.getByText('جلسة تطبيقية', { exact: true }).first()).toBeVisible();

  const toc = page.getByRole('navigation', { name: 'محتويات الجلسة' });
  await expect(toc.getByRole('link')).toHaveCount(12);

  await toc.getByRole('link', { name: /مراجعة الاتساق/ }).click();
  await expect(page.locator('#review')).toBeInViewport();
  await expect(page.locator('#prompt-mvp-scope')).toBeVisible();
  await expect(page.locator('#prompt-diagram-consistency')).toBeVisible();
  await expect(page.locator('#prompt-doc-readiness')).toBeVisible();

  const scopePrompt = page.locator('#prompt-mvp-scope');
  await scopePrompt.getByRole('button', { name: 'نسخ' }).click();
  await expect(scopePrompt.getByRole('button')).toContainText('تم النسخ');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('مستشار منتج صارم');

  await expect(page.getByRole('heading', { name: /قائمة فحص الاعتماد/ })).toBeVisible();
  await expect(checklistBoxes(page)).toHaveCount(11);
  await expect(page.getByRole('heading', { name: /التكليف العملي/ })).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test('session checklist persists across reloads without touching topic checklists', async ({ page }) => {
  await page.goto('/learn/idea-to-documented-plan');
  await expect(checklistBoxes(page)).toHaveCount(11);

  await checklistBoxes(page).first().check();
  await checklistBoxes(page).nth(4).check();
  await expect(checklistBoxes(page).first()).toBeChecked();

  await page.reload();
  await expect(checklistBoxes(page).first()).toBeChecked();
  await expect(checklistBoxes(page).nth(4)).toBeChecked();
  await expect(checklistBoxes(page).nth(1)).not.toBeChecked();

  await page.goto('/learn/backend-to-production');
  const otherSessionBoxes = page.locator('.checklist-card input[type="checkbox"]');
  await expect(otherSessionBoxes.first()).not.toBeChecked();
  await page.goBack();
  await expect(checklistBoxes(page).first()).toBeChecked();
});

test('session links to the prompt library and related topic pages link back', async ({ page }) => {
  await page.goto('/learn/idea-to-documented-plan');

  const promptLink = page.getByRole('link', { name: /افتح البرومبت 01 كاملًا/ }).first();
  await expect(promptLink).toHaveAttribute('href', '/prompts/prompt-01-grill-me-product-discovery');
  await promptLink.click();
  await expect(page).toHaveURL(/\/prompts\/prompt-01-grill-me-product-discovery$/);

  await page.goto('/learn/prd-specification');
  await expect(page.getByRole('region', { name: 'الجلسة التطبيقية المرتبطة' })).toBeVisible();
  await page.getByRole('region', { name: 'الجلسة التطبيقية المرتبطة' }).getByRole('link', { name: 'انتقل إلى الجلسة' }).click();
  await expect(page).toHaveURL(/\/learn\/idea-to-documented-plan$/);
  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();
});

test('session is discoverable from the home and start pages', async ({ page }) => {
  await page.goto('/');
  const banner = page.getByRole('link', { name: /من الفكرة إلى توثيق ومخططات معتمدة/ });
  await expect(banner).toBeVisible();
  await expect(banner).toHaveAttribute('href', '/learn/idea-to-documented-plan');

  await page.goto('/start');
  const startBanner = page.getByRole('link', { name: /من الفكرة إلى توثيق ومخططات معتمدة/ });
  await expect(startBanner).toBeVisible();
  await expect(startBanner).toHaveAttribute('href', '/learn/idea-to-documented-plan');
});

test('sessions link to each other as a guided path', async ({ page }) => {
  await page.goto('/learn/idea-to-documented-plan');
  const sessionNav = page.getByRole('navigation', { name: 'مسار الجلسات التطبيقية' });
  await expect(sessionNav).toBeVisible();
  await expect(sessionNav.getByRole('link', { name: /الجلسة السابقة/ })).toHaveCount(0);
  await sessionNav.getByRole('link', { name: /الجلسة التالية/ }).click();
  await expect(page).toHaveURL(/\/learn\/stitch-to-frontend$/);

  const middleNav = page.getByRole('navigation', { name: 'مسار الجلسات التطبيقية' });
  await middleNav.getByRole('link', { name: /الجلسة التالية/ }).click();
  await expect(page).toHaveURL(/\/learn\/backend-to-production$/);
  await expect(page.getByRole('navigation', { name: 'مسار الجلسات التطبيقية' }).getByRole('link', { name: /الجلسة التالية/ })).toHaveCount(0);
});

test('session page has no horizontal page overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/idea-to-documented-plan');
  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
