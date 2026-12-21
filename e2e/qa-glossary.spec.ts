import { expect, test } from '@playwright/test';

test('Skipped is searchable and opens the worked QA example rather than implying a pass', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/glossary');
  await page.getByRole('searchbox', { name: 'ابحث في المصطلحات' }).fill('اختبار متخطى');
  const term = page.getByRole('complementary').filter({ has: page.locator('#term-skipped') });
  await expect(term).toContainText('ما عندك دليل أنه نجح أو فشل');
  await expect(term).toContainText('Not Run مع السبب');
  await term.getByRole('link', { name: 'شوف الحالة اللي ما انشغّلت رغم نجاح التشغيل' }).press('Enter');
  await expect(page).toHaveURL('/learn/integrated-project-qa#qa-filtered-test-evidence');
  const heading = page.locator('#qa-filtered-test-evidence');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  const lessonTerms = page.getByRole('region', { name: 'مصطلحات هذا الدرس' });
  await expect(lessonTerms).toContainText('ما عندك دليل أنه نجح أو فشل');
  await expect(lessonTerms.getByRole('link', { name: 'Skipped في القاموس', exact: true })).toHaveAttribute('href', '/glossary#term-skipped');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('searching FAQ for Skipped finds the existing verification answer', async ({ page }) => {
  await page.goto('/faq');
  await page.getByRole('searchbox', { name: 'ابحث في الأسئلة الشائعة' }).fill('Skipped');
  const result = page.locator('#faq-question-verify');
  await expect(result).toBeVisible();
  await result.press('Enter');
  await expect(result.locator('..')).toContainText('لا يُحسب ناجحًا');
});


test('the stub definition distinguishes a fake response from synthetic data used with a real test service', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/glossary');
  const search = page.getByRole('searchbox', { name: 'ابحث في المصطلحات' });
  const term = page.getByRole('complementary').filter({ has: page.locator('#term-test-stub') });
  for (const query of ['رد تمثيلي', 'mocked response']) {
    await search.fill(query);
    await expect(term).toBeVisible();
  }
  await expect(term).toContainText('لا يفحص الخادم أو قاعدة البيانات');
  await expect(term).toContainText('استخدام بيانات اصطناعية وحده مش ردّ تمثيلي');
  await term.getByRole('link', { name: 'شوف مثال ظهور الواجب مع ردّ تمثيلي' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-proof-stubbed-response');
  const summary = page.locator('#qa-proof-stubbed-response');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const example = summary.locator('..');
  await expect(example.getByText(/خدمة الحفظ الحقيقية وقاعدة البيانات ما انجرّبوا/)).toBeVisible();
  await example.getByRole('link', { name: 'افتح تعريف الردّ التمثيلي' }).press('Enter');
  await expect(page).toHaveURL('/glossary#term-test-stub');
  await expect(page.locator('#term-test-stub')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
