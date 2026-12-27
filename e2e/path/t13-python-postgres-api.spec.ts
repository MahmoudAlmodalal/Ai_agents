import { test, expect } from '@playwright/test';

test.describe('Sequential Project Path - Ticket 13: Python, PostgreSQL, and API Architecture', () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  });

  // -------------------------------------------------------------------------
  // TOPIC 38: PYTHON BACKEND FOUNDATION
  // -------------------------------------------------------------------------
  test('the Python lesson and generator copy the same seven phases', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/learn/python-backend-foundation');
    const plan = page.getByRole('list', { name: 'مراحل خطة الباك إند' });
    await expect(plan.getByRole('listitem')).toHaveCount(7);
    await expect(plan.getByRole('listitem').nth(3)).toContainText('عقود API مع الواجهة');
    await expect(plan.getByRole('listitem').nth(3)).toContainText('سؤال مفتوح بدل اختراعه');
    const prompt = page.locator('.code-container').filter({ hasText: 'Prompt 1 · برومبت استكشاف الباك إند' });
    await prompt.getByRole('button', { name: 'نسخ البرومبت' }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('عقود API مع الواجهة');
    const lessonText = await page.evaluate(() => navigator.clipboard.readText());
    const labels = await plan.locator('strong').allTextContents();

    const generator = page.getByRole('link', { name: 'افتح مولّد برومبتات الباك إند', exact: true });
    await expect(generator).toHaveAttribute('href', '/prompts#backend-generator');
    await generator.click();
    await expect(page).toHaveURL(/\/prompts#backend-generator$/);
    await page.getByRole('button', { name: 'نسخ البرومبت 1', exact: true }).click();
    await expect(page.getByRole('status', { name: 'حالة نسخ البرومبت 1', exact: true })).toContainText('تم نسخ النص');
    const generatedText = await page.evaluate(() => navigator.clipboard.readText());

    const phaseLines = (text: string) => text.split('\n').filter(line => /^\s+- /u.test(line));
    expect(phaseLines(generatedText)).toEqual(phaseLines(lessonText));
    expect(phaseLines(lessonText)).toHaveLength(7);
    for (const [index, label] of labels.entries()) {
      expect(phaseLines(generatedText)[index]).toContain(label.replace(/^\d+\. /, ''));
    }
    expect(generatedText).toContain('BorrowHub');
    expect(generatedText).toContain('توقف لانتظار مراجعتي واعتمادي');
  });

  test('Topic 38 (Python): Environment isolation, secrets management (.env), and boundary callout', async ({ page }) => {
    await page.goto('/learn/python-backend-foundation');

    // Page metadata and headers
    await expect(page.locator('h1')).toContainText('Python: أساسيات الخادم وتهيئة البيئة لمشروع الطالب');
    const header = page.locator('header.rounded-3xl');
    await expect(header).toContainText('حالة التوفر: محتوى متاح (منشور)');
    await expect(header).toContainText('.env.example');
    await expect(header).toContainText('docs/BACKEND_SETUP.md');

    // RTL verification
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    // Content: Purpose and project level (no bloated academic course)
    const content = page.locator('article').first();
    await expect(content).toContainText('المستوى اللازم للمشروع: لماذا Python وما الذي نحتاجه فعلاً؟');
    await expect(content).toContainText('البيئة الافتراضية المعزولة وإدارة الاعتماديات');
    await expect(content).toContainText('إدارة الأسرار والمتغيرات البيئية');

    // Acceptance criteria & boundary check: Ticket does NOT build a backend for the educational site itself
    await expect(content).toContainText('تنبيه هندسي للحدود التعليمية');
    await expect(content).toContainText('لا ينشئ ولا يتطلب أي Backend للموقع التعليمي نفسه');

    // Secrets & Environment variables check
    await expect(content).toContainText('.env مقابل .env.example');
    await expect(content).toContainText('SECRET_KEY');
    await expect(content).toContainText('Zero Hardcoded Secrets');

    // SVG Architecture Diagram
    const diagramSvg = content.locator('.diagram-box svg');
    await expect(diagramSvg).toBeVisible();

    // Code container with LTR direction and functional copy button
    const codeBlock = content.locator('.code-container').first();
    await expect(codeBlock).toBeVisible();
    await expect(codeBlock).toHaveAttribute('dir', 'ltr');

    const copyBtn = codeBlock.locator('.copy-btn');
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(copyBtn).toContainText('✓ تم النسخ!');

    // Steps and checklist
    await expect(page.locator('text=خطوات التطبيق على مشروعك')).toBeVisible();
    await expect(page.getByText('قائمة تحقق التطبيق', { exact: true })).toBeVisible();

    // Navigation bounds:
    // Prev -> Topic 37 (frontend-incremental-implementation)
    // Next -> Topic 39 (postgresql-database-setup)
    const prevLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(prevLink).toBeVisible();
    await expect(prevLink).toHaveAttribute('href', '/learn/frontend-incremental-implementation');

    const nextLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextLink).toBeVisible();
    await expect(nextLink).toHaveAttribute('href', '/learn/postgresql-database-setup');
  });

  // -------------------------------------------------------------------------
  // TOPIC 39: POSTGRESQL DATABASE SETUP
  // -------------------------------------------------------------------------
  test('Topic 39 (PostgreSQL): Connection URI, connection pooling, and schema planning vs migrations separation', async ({ page }) => {
    await page.goto('/learn/postgresql-database-setup');

    // Page metadata and headers
    await expect(page.locator('h1')).toContainText('PostgreSQL: إعداد قاعدة البيانات والاتصال والأسرار');
    const header = page.locator('header.rounded-3xl');
    await expect(header).toContainText('حالة التوفر: محتوى متاح (منشور)');
    await expect(header).toContainText('docs/DATABASE_CONNECTION_SPEC.md');
    await expect(header).toContainText('docs/MIGRATION_STRATEGY.md');

    const content = page.locator('article').first();

    // Content: Why PostgreSQL & 5 BorrowHub tables
    await expect(content).toContainText('لماذا PostgreSQL؟ ومطابقة نموذج بيانات المشروع (ERD)');
    await expect(content).toContainText('users');
    await expect(content).toContainText('equipment_categories');
    await expect(content).toContainText('equipment');
    await expect(content).toContainText('loan_requests');
    await expect(content).toContainText('loan_action_logs');

    // Content: Connection setup, URI, and connection pooling
    await expect(content).toContainText('إعداد الاتصال وسلسلة URI وحوض الاتصالات (Connection Pooling)');
    await expect(content).toContainText('postgresql://');
    await expect(content).toContainText('Connection Pool');
    const tls = page.getByRole('region', { name: 'تشفير الاتصال غير التحقّق من هوية الخادم' });
    await expect(tls).toContainText('لا تطفئ التشفير لمجرد إن اسم البيئة تطوير');
    await expect(tls.getByRole('definition').nth(0)).toContainText('لا يفحص تطابق اسم الخادم');
    await expect(tls.getByRole('definition').nth(1)).toContainText('يتحقّق من الشهادة واسم الخادم');
    await expect(tls.getByRole('link', { name: 'هوية قاعدة التطوير قبل الترحيل' })).toHaveAttribute('href', '#postgres-target-check');
    await expect(content.locator('.code-container').first()).not.toContainText('settings.ENVIRONMENT == "production" else "disable"');
    const provider = page.getByRole('region', { name: 'كيف تختار اتصال التشغيل أو الترحيل في Supabase؟' });
    await expect(provider.getByRole('definition').first()).toContainText('الاتصال المباشر هو الخيار الموصى به للترحيل');
    await expect(provider.getByRole('definition').last()).toContainText('لا يدعم العبارات المحضّرة');
    await expect(provider).toContainText('قد يتوقّف مشروع غير نشط مؤقتًا');
    await expect(provider.getByRole('link', { name: 'خيارات الاتصال بقاعدة PostgreSQL' })).toHaveAttribute('href', 'https://supabase.com/docs/guides/database/connecting-to-postgres');

    // Acceptance criteria: DB schema planning separated from applying schema via framework migrations
    await expect(content).toContainText('الفصل الجذري بين تخطيط قاعدة البيانات وتطبيق مخططها (Planning vs. Applying Schema)');
    await expect(content).toContainText('بديل الإطار الذي تختاره');
    await expect(content).toContainText('makemigrations');
    await expect(content).toContainText('alembic');
    const lab = content.locator('#migration-unique-local-lab').locator('..');
    await expect(lab).toContainText('لا تحذف أقدم سجل');
    await expect(lab.locator('pre code')).toContainText('CREATE UNIQUE INDEX serial_unique ON items(serial)');
    await expect(lab.locator('pre code')).toContainText('assert rows() == before and unique_indexes() == []');
    await expect(lab).toContainText('لا يثبت ترحيل PostgreSQL أو Django أو Alembic');


    // Educational boundary check: Ticket does NOT build a backend for the educational site itself
    await expect(content).toContainText('تنبيه هندسي للحدود التعليمية');
    await expect(content).toContainText('لا ينشئ قاعدة بيانات ولا يربط أي Backend بالموقع التعليمي نفسه');

    // SVG Diagram: Schema lifecycle
    const diagramSvg = content.locator('.diagram-box svg');
    await expect(diagramSvg).toBeVisible();

    // Code container with LTR and copy button
    const codeBlock = content.locator('.code-container').first();
    await expect(codeBlock).toBeVisible();
    await expect(codeBlock).toHaveAttribute('dir', 'ltr');

    const copyBtn = codeBlock.locator('.copy-btn');
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(copyBtn).toContainText('✓ تم النسخ!');

    // Navigation bounds:
    // Prev -> Topic 38 (python-backend-foundation)
    // Next -> Topic 40 (backend-architecture-api-contracts)
    const prevLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(prevLink).toBeVisible();
    await expect(prevLink).toHaveAttribute('href', '/learn/python-backend-foundation');

    const nextLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextLink).toBeVisible();
    await expect(nextLink).toHaveAttribute('href', '/learn/backend-architecture-api-contracts');
  });

  test('Topic 39 copies only the chosen framework and keeps the immediate database check read-only', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/learn/postgresql-database-setup');
    const check = page.getByRole('region', { name: 'قبل أي ترحيل: تأكّد إنك على القاعدة الصح' });
    await expect(check).toContainText('المطلوب الآن: فحص اتصال التطوير فقط');
    await expect(check).toContainText('اسم القاعدة');
    await check.getByRole('button', { name: 'نسخ استعلام فحص الاتصال' }).press('Enter');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(
      'SELECT\n  1 AS reachable,\n  current_database() AS database_name,\n  current_user AS database_role;'
    );
    const decision = check.locator('summary');
    await expect(check.getByText('لا تشغّل ترحيل.', { exact: true })).toBeHidden();
    await decision.press('Enter');
    await expect(decision).toBeFocused();
    await expect(check.getByText('لا تشغّل ترحيل.', { exact: true })).toBeVisible();
    await expect(check).toContainText('معرّف المشروع عند المزود');
    await expect(check).toContainText('دون كلمات مرور أو رابط الاتصال الكامل');

    const django = page.locator('summary').filter({ hasText: 'بديل Django' });
    const alembic = page.locator('summary').filter({ hasText: 'بديل FastAPI' });
    const djangoCopy = page.getByRole('button', { name: 'نسخ أوامر Django فقط', includeHidden: true });
    const alembicCopy = page.getByRole('button', { name: 'نسخ أوامر Alembic فقط', includeHidden: true });
    await expect(djangoCopy).toBeHidden();
    await expect(alembicCopy).toBeHidden();
    await django.press('Enter');
    await djangoCopy.press('Enter');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('python manage.py migrate');
    expect(await page.evaluate(() => navigator.clipboard.readText())).not.toContain('alembic');
    await expect(alembicCopy).toBeHidden();
    await django.press('Enter');
    await alembic.press('Enter');
    await alembicCopy.press('Enter');
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('alembic upgrade head');
    expect(await page.evaluate(() => navigator.clipboard.readText())).not.toContain('manage.py');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  });

  // -------------------------------------------------------------------------
  // TOPIC 40: BACKEND ARCHITECTURE & API CONTRACTS
  // -------------------------------------------------------------------------
  test('Topic 40 (API Architecture): Grounded in PRD/ERD/TS contracts, standardized envelopes, and RBAC matrix', async ({ page }) => {
    await page.goto('/learn/backend-architecture-api-contracts');

    // Title and headers
    await expect(page.locator('h1')).toContainText('معمارية Backend وعقود API لمشروع الطالب');
    const header = page.locator('header.rounded-3xl');
    await expect(header).toContainText('حالة التوفر: محتوى متاح (منشور)');
    await expect(header).toContainText('docs/API_CONTRACTS.md');
    await expect(header).toContainText('docs/PERMISSIONS_MATRIX.md');

    const content = page.locator('article').first();

    // Content: Grounded in requirements, ERD, and frontend contracts
    await expect(content).toContainText('ارتكاز معمارية API على المتطلبات وERD وعقود الفرونت إند');
    await expect(content).toContainText('/api/v1/equipment');
    await expect(content).toContainText('/api/v1/loans');
    await expect(content).toContainText('Equipment');
    await expect(content).toContainText('LoanRequest');

    // Content: Standardized Request & Response Envelopes
    await expect(content).toContainText('معايير الطلبات والاستجابات الموحدة (Standardized Envelopes)');
    await expect(content).toContainText('Success Envelope');
    await expect(content).toContainText('Standardized Error Envelope');
    await expect(content).toContainText('ACTIVE_LOAN_LIMIT_EXCEEDED');

    // Content: Permissions and RBAC matrix
    await expect(content).toContainText('مصفوفة الصلاحيات والتحكم بالوصول (RBAC Matrix)');
    await expect(content).toContainText('الطالب (Student)');
    await expect(content).toContainText('المشرف/الموظف (Staff)');
    await expect(content).toContainText('المسؤول (Admin)');

    // Content: HTTP Status Codes
    await expect(content).toContainText('دلالات رموز حالات HTTP المعتمدة في العقود');
    await expect(content).toContainText('200 OK / 201 Created');
    await expect(content).toContainText('401 Unauthorized');
    await expect(content).toContainText('403 Forbidden');
    await expect(content).toContainText('409 Conflict');
    await expect(content).toContainText('422 Unprocessable');

    // Educational boundary check: Ticket does NOT build a backend for the educational site itself
    await expect(content).toContainText('تنبيه هندسي للحدود التعليمية');
    await expect(content).toContainText('لا ينشئ أي Backend للموقع التعليمي نفسه');

    // SVG Diagram: Request-Response Lifecycle
    const diagramSvg = content.locator('.diagram-box svg');
    await expect(diagramSvg).toBeVisible();

    // Code container with copy button
    const codeBlock = content.locator('.code-container').first();
    await expect(codeBlock).toBeVisible();
    const copyBtn = codeBlock.locator('.copy-btn');
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(copyBtn).toContainText('✓ تم النسخ!');

    // Navigation bounds:
    // Prev -> Topic 39 (postgresql-database-setup)
    const prevLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(prevLink).toBeVisible();
    await expect(prevLink).toHaveAttribute('href', '/learn/postgresql-database-setup');
  });

  // -------------------------------------------------------------------------
  // RESPONSIVENESS AND NO HORIZONTAL SCROLL (390px, 768px, 1024px, 1440px)
  // -------------------------------------------------------------------------
  test('Responsive viewport test across all 3 topics with no horizontal overflow', async ({ page }) => {
    const slugs = [
      'python-backend-foundation',
      'postgresql-database-setup',
      'backend-architecture-api-contracts',
    ];

    const viewports = [
      { width: 390, height: 844 },   // Mobile
      { width: 768, height: 1024 },  // Tablet
      { width: 1024, height: 768 },  // Desktop
      { width: 1440, height: 900 },  // Wide
    ];

    for (const slug of slugs) {
      for (const vp of viewports) {
        await page.setViewportSize(vp);
        await page.goto(`/learn/${slug}`);

        // Check horizontal overflow
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
        expect(scrollWidth).toBeLessThanOrEqual(clientWidth + 1); // allow 1px rounding margin
      }
    }
  });

});

for (const javaScriptEnabled of [true, false]) {
  test(`type-hint lab distinguishes annotations from runtime checks (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/learn/python-backend-foundation#reader-example-index');
      const summary = page.locator('#reader-example-index');
      await summary.press('Enter');
      const link = page.getByRole('link', { name: 'جرّب الفرق بين Type Hint وفحص المدخل فعليًا', exact: true });
      await expect(link).toHaveAttribute('href', '#python-type-hints-lab');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const lab = page.getByRole('region', { name: 'جرّب الفرق بين Type Hint وفحص المدخل فعليًا' });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('quantity_label("abc")');
      expect(source).toContain('type(raw) is not int or raw <= 0:');
      expect(source).toContain('("true", False)');
      expect(source).toContain('assert accepted == expected, literal');
      await expect(lab).toContainText('Hint only: Quantity: abc');
      await expect(lab).toContainText('الست قيم الثانية مرفوضة');
      await expect(lab).toContainText('ما اختبرنا جسم طلب تالفًا أو توفر المخزون أو الصلاحيات أو نقطة API حقيقية');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ تمرين فحص الكمية في Python', exact: true }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await expect(lab.getByRole('link', { name: 'تابع لعقود الطلبات والأخطاء في الموضوع 40' })).toHaveAttribute('href', '/learn/backend-architecture-api-contracts');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(link).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('pagination lab compares repeated and skipped IDs against a composite cursor', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/backend-architecture-api-contracts#api-pagination-tie-local-lab');
  const heading = page.locator('#api-pagination-tie-local-lab');
  await expect(heading).toBeFocused();
  const lab = heading.locator('..');
  await expect(lab).toContainText('تكررت 104 بعد الإدخال');
  await expect(lab).toContainText('تخطّى 103 رغم أنها لم تُعرض');
  await expect(lab).toContainText('إعادة القراءة من البداية تعرضها');
  await expect(lab).toContainText('لا تدّعي عرض لقطة ثابتة');
  await expect(lab).toContainText('لم نختبر API أو صلاحيات المستخدم');
  const source = (await lab.locator('pre code').textContent())!;
  expect(source).toContain('created_tick < ? OR (created_tick = ? AND id < ?)');
  expect(source).toContain('assert ids(composite_second) == [103, 102]');
  expect(source).toContain('assert ids(refreshed) == [106, 105]');
  const copy = lab.getByRole('button', { name: 'نسخ مختبر المؤشر المركب للصفحات' });
  expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await copy.press('Enter');
  await expect(copy).toContainText('✓ تم النسخ!');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
