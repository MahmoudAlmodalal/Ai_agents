import { test, expect, type Page } from '@playwright/test';

const sessionHeading = /من الواجهة الجاهزة إلى Backend منشور/;
const checklistBoxes = (page: Page) => page.locator('.checklist-card input[type="checkbox"]');

test('session page renders the consolidated lecture, contents and authored checklist', async ({ page, context }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (error) => pageErrors.push(error.message));
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);

  await page.goto('/learn/backend-to-production');

  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();
  await expect(page.getByText('جلسة تطبيقية', { exact: true }).first()).toBeVisible();

  const toc = page.getByRole('navigation', { name: 'محتويات الجلسة' });
  await expect(toc.getByRole('link')).toHaveCount(13);

  await toc.getByRole('link', { name: /اختبار الرحلة المتكاملة/ }).click();
  await expect(page.locator('#testing')).toBeInViewport();
  await expect(page.locator('#prompt-api-contract')).toBeVisible();
  await expect(page.locator('#prompt-single-endpoint')).toBeVisible();
  await expect(page.locator('#prompt-deploy-readiness')).toBeVisible();

  const contractPrompt = page.locator('#prompt-api-contract');
  await contractPrompt.getByRole('button', { name: 'نسخ' }).click();
  await expect(contractPrompt.getByRole('button')).toContainText('تم النسخ');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('مهندس Backend');

  await expect(page.getByRole('heading', { name: /قائمة فحص الاعتماد/ })).toBeVisible();
  await expect(checklistBoxes(page)).toHaveCount(11);
  await expect(page.getByRole('heading', { name: /التكليف العملي/ })).toBeVisible();

  expect(pageErrors).toEqual([]);
});

test('session checklist persists across reloads without touching topic checklists', async ({ page }) => {
  await page.goto('/learn/backend-to-production');
  await expect(checklistBoxes(page)).toHaveCount(11);

  await checklistBoxes(page).first().check();
  await checklistBoxes(page).nth(4).check();
  await expect(checklistBoxes(page).first()).toBeChecked();

  await page.reload();
  await expect(checklistBoxes(page).first()).toBeChecked();
  await expect(checklistBoxes(page).nth(4)).toBeChecked();
  await expect(checklistBoxes(page).nth(1)).not.toBeChecked();

  await page.goto('/learn/project-idea-mvp');
  const topicChecklist = page.getByRole('group', { name: 'قائمة تحقق التطبيق', exact: true });
  await expect(topicChecklist.getByRole('checkbox').first()).not.toBeChecked();
  await page.goBack();
  await expect(checklistBoxes(page).first()).toBeChecked();
});

test('session links to the prompt library and related topic pages link back', async ({ page }) => {
  await page.goto('/learn/backend-to-production');

  const promptLink = page.getByRole('link', { name: /افتح البرومبت 12 كاملًا/ }).first();
  await expect(promptLink).toHaveAttribute('href', '/prompts/prompt-12-erd-dbml-mermaid');
  await promptLink.click();
  await expect(page).toHaveURL(/\/prompts\/prompt-12-erd-dbml-mermaid$/);

  await page.goto('/learn/python-backend-foundation');
  await expect(page.getByRole('region', { name: 'الجلسة التطبيقية المرتبطة' })).toBeVisible();
  await page.getByRole('region', { name: 'الجلسة التطبيقية المرتبطة' }).getByRole('link', { name: 'انتقل إلى الجلسة' }).click();
  await expect(page).toHaveURL(/\/learn\/backend-to-production$/);
  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();
});

test('session is discoverable from the home and start pages', async ({ page }) => {
  await page.goto('/');
  const banner = page.getByRole('link', { name: /من الواجهة الجاهزة إلى Backend منشور/ });
  await expect(banner).toBeVisible();
  await expect(banner).toHaveAttribute('href', '/learn/backend-to-production');

  await page.goto('/start');
  const startBanner = page.getByRole('link', { name: /من الواجهة الجاهزة إلى Backend منشور/ });
  await expect(startBanner).toBeVisible();
  await expect(startBanner).toHaveAttribute('href', '/learn/backend-to-production');
});

test('session page has no horizontal page overflow on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/backend-to-production');
  await expect(page.getByRole('heading', { level: 1, name: sessionHeading })).toBeVisible();

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
