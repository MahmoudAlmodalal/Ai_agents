import { test, expect } from '@playwright/test';

const TARGET_VIEWPORTS = [390, 768, 1024, 1366, 1440];

async function expectNoHorizontalOverflow(page: import('@playwright/test').Page) {
  const hasOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasOverflow).toBe(false);
}

async function checkResponsiveWidths(page: import('@playwright/test').Page) {
  for (const width of TARGET_VIEWPORTS) {
    await page.setViewportSize({ width, height: 900 });
    await expectNoHorizontalOverflow(page);
  }
}

test.describe('Sequential Project Path - Ticket 15: Frontend/API Integration and Testing', () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  });

  test('Topic 45: reads the API contract guidance, handles sessions/errors, copies the example, and links to Testing', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/learn/frontend-backend-integration');

    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toContainText('ربط Frontend مع Backend');
    const article = page.locator('article').first();
    await expect(article).toContainText('docs/API_CONTRACTS.md');
    await expect(article).toContainText('docs/PERMISSIONS_MATRIX.md');
    await expect(article).toContainText('جلسة Cookie');
    await expect(article).toContainText('Bearer token');
    await expect(article).toContainText('HttpOnly');
    await expect(article).toContainText('SameSite');
    await expect(article).toContainText('401');
    await expect(article).toContainText('403');
    await expect(article).toContainText('network error');
    await expect(article).toContainText('الخادم يقرر');
    await expect(article).toContainText('POST /api/v1/loans');
    await expect(article).toContainText('هذه المادة لا تضيف API أو Backend إلى الموقع التعليمي');

    const copyButton = page.getByRole('button', { name: 'نسخ نمط طلب الواجهة' });
    await expect(copyButton).toBeVisible();
    await copyButton.focus();
    await expect(copyButton).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(copyButton).toContainText('✓ تم النسخ!');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('apiUrl');
    expect(copied).toContain('mapResponseUsingContract');

    const nextLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextLink).toBeVisible();
    await expect(nextLink).toHaveAttribute('href', '/learn/full-stack-journey-testing');
    const previousLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(previousLink).toBeVisible();
    await expect(previousLink).toHaveAttribute('href', '/learn/services-selectors');

    await checkResponsiveWidths(page);
  });

  test('Topic 46: separates mocked Frontend from Full-Stack proof, labels Not Run, copies test sample, and returns to integration', async ({ page }) => {
    await page.setViewportSize({ width: 1366, height: 900 });
    await page.goto('/learn/full-stack-journey-testing');

    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toContainText('Testing');
    const article = page.locator('article').first();
    await expect(article).toContainText('Frontend integration');
    await expect(article).toContainText('API / backend integration');
    await expect(article).toContainText('Full-Stack browser journey');
    await expect(article).toContainText('page.route');
    await expect(article).toContainText('Not Run');
    await expect(article).toContainText('Passed');
    await expect(article).toContainText('Failed');
    await expect(article).toContainText('POST /api/v1/loans');
    await expect(article).toContainText('201 Created');
    await expect(article).toContainText('409 Conflict');
    await expect(article).toContainText('قاعدة اختبار معزولة');
    await expect(article).toContainText('لا تعترض الطلب المستهدف');
    await expect(article).toContainText('نجاح اختبار Frontend لا يثبت أن Backend أو قاعدة البيانات يعملان');
    await expect(article).toContainText('لا تجمعها في علامة نجاح واحدة');

    const copyButton = page.getByRole('button', { name: 'نسخ مثال اختبار Frontend مع Mock' });
    await expect(copyButton).toBeVisible();
    await copyButton.click();
    await expect(copyButton).toContainText('✓ تم النسخ!');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('page.route');
    expect(copied).toContain('Frontend behavior only');

    const previousLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(previousLink).toBeVisible();
    await expect(previousLink).toHaveAttribute('href', '/learn/frontend-backend-integration');

    await checkResponsiveWidths(page);
  });
});

test('uncertain writes distinguish a lost reply from a failed database write', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/learn/frontend-backend-integration');
  const example = page.getByRole('region', { name: 'انقطع الاتصال بعد الإرسال: هل سجّل الخادم الطلب؟' });
  await expect(example).toBeVisible();
  await expect(example).toContainText('انتهاء المهلة لا يثبت أن الحفظ فشل');
  await expect(example.getByRole('listitem')).toHaveCount(3);
  await expect(example).toContainText('غيابه من قائمة قديمة أو غير كاملة لا يثبت أن الحفظ فشل');
  await expect(example).toContainText('مفتاح منع التكرار نفسه والحمولة نفسها');
  await expect(example.getByRole('link', { name: 'مرجع HTTP حول إعادة المحاولة' })).toHaveAttribute('href', 'https://www.rfc-editor.org/rfc/rfc9110.html#section-9.2.2');
  expect(await example.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
});


test.describe('proof practice without JavaScript', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 375, height: 812 } });

  test('native disclosures reveal independent frontend and backend evidence by keyboard', async ({ page }) => {
    await page.goto('/learn/full-stack-journey-testing');
    const exercise = page.getByRole('region', { name: 'تمرين قصير: ماذا يثبت هذا الفحص؟' });
    await expect(exercise).toBeVisible();
    const mock = exercise.locator('summary').filter({ hasText: 'الحالة أ' });
    const real = exercise.locator('summary').filter({ hasText: 'الحالة ب' });
    const mockAnswer = exercise.getByText('الدليل: سلوك الواجهة مع محاكاة.', { exact: true });
    const realAnswer = exercise.getByText('دليل هذه الرحلة فقط:', { exact: true });
    await expect(mockAnswer).toBeHidden();
    await expect(realAnswer).toBeHidden();

    await mock.press('Enter');
    await expect(mockAnswer).toBeVisible();
    await expect(realAnswer).toBeHidden();
    await real.press('Space');
    await expect(realAnswer).toBeVisible();
    await expect(exercise).toContainText('بقاء سجل تجريبي واحد وعدم إرسال طلب كتابة ثانٍ');
    await expect(exercise.getByRole('link', { name: 'مثال فقدان الرد بعد طلب الإعارة' })).toHaveAttribute('href', '/learn/frontend-backend-integration');
    expect(await exercise.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  });
});

test('a field validation error and a state conflict get distinct accessible guidance', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 844 });
  await page.goto('/learn/frontend-backend-integration#api-field-vs-conflict-title');
  const sample = page.getByRole('region', { name: 'وين تحط رسالة الخطأ: عند الحقل ولا فوق الطلب؟' });
  await expect(sample.getByRole('article', { name: /422/ })).toContainText('اختَر تاريخ إرجاع بعد تاريخ الاستلام');
  await expect(sample.getByRole('article', { name: /409/ })).toContainText('حدّث التوفر واختر موعدًا آخر');
  const summary = sample.locator('summary');
  await summary.press('Enter');
  await expect(summary).toBeFocused();
  await expect(sample).toContainText('aria-describedby');
  await expect(sample).toContainText('aria-invalid');
  await expect(sample).toContainText('لا تمسح حقلاً صالحاً');
  const uncertainLink = sample.getByRole('link', { name: 'شوف حالة انقطاع الاتصال بعد الإرسال' });
  await uncertainLink.press('Enter');
  await expect(page).toHaveURL(/#uncertain-write-title$/);
  await expect(page.getByRole('heading', { name: 'انقطع الاتصال بعد الإرسال: هل سجّل الخادم الطلب؟' })).toBeFocused();
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the local fetch lab separates HTTP delivery, status and JSON parsing (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/learn/frontend-backend-integration#reader-example-index');
      await page.locator('#reader-example-index').press('Enter');
      const link = page.getByRole('link', { name: 'مختبر HTTP: وصل الرد، بس هل الطلب نجح؟', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const lab = page.getByRole('region', { name: 'مختبر HTTP: وصل الرد، بس هل الطلب نجح؟' });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('server.listen(0, "127.0.0.1")');
      expect(source).toContain('["/missing", [404, false, "json"]]');
      expect(source).toContain('["/gateway", [502, false, "parse-error"]]');
      expect(source).toContain('assert.deepEqual(seen, ["/ok", "/missing", "/gateway"])');
      expect(source).toContain('server.close(');
      await expect(lab).toContainText('404 | false | json');
      await expect(lab).toContainText('502 | false | parse-error');
      await expect(lab).toContainText('إلغاء محلي، مش إثبات عطل شبكة');
      await expect(lab).toContainText('لا يثبت CORS أو جلسات المتصفح');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر استجابات fetch', exact: true }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await expect(lab.getByRole('link', { name: 'قارن بحالة النجاح 204 بدون جسم في موضوع العقود' })).toHaveAttribute('href', '/learn/backend-architecture-api-contracts#api-no-content-example');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(link).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
