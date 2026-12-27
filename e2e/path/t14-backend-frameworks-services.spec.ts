import { test, expect } from '@playwright/test';
import { getTopicLearningContent } from '../../src/lib/learningContent';

test.describe('Sequential Project Path - Ticket 14: Backend Frameworks, Auth & Permissions, Services & Selectors', () => {

  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  });

  test('seed prompt copies keep fixtures inside the verified test database', async ({ page }) => {
    await page.goto('/learn/services-selectors');
    const box = page.locator('.code-container').filter({ hasText: 'Prompt 7 · إعداد بيانات اصطناعية' });
    await expect(box).toBeVisible();
    await box.getByRole('button', { name: 'نسخ البرومبت' }).click();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('ارفض الإنتاج وأي هدف غير معلوم');
    const lesson = await page.evaluate(() => navigator.clipboard.readText());

    await page.goto('/prompts#backend-generator');
    await page.getByRole('button', { name: 'نسخ البرومبت 7', exact: true }).click();
    await expect(page.getByRole('status', { name: 'حالة نسخ البرومبت 7', exact: true })).toContainText('تم نسخ النص');
    const generated = await page.evaluate(() => navigator.clipboard.readText());
    expect(generated).toContain('BorrowHub');
    expect(generated.split('\n').slice(2)).toEqual(lesson.split('\n').slice(2));
    for (const copy of [lesson, generated]) {
      expect(copy).toContain('قبل أي كتابة');
      expect(copy).toContain('أوقف العملية ولا تعدّل السجل');
      expect(copy).toContain('لا تحفظ كلمات المرور في الكود أو Git ولا تطبعها');
      expect(copy).toContain('اختبار رفض هدف غير مصرح به دون أي كتابة');
      expect(copy).not.toContain('بكلمة مرور موحدة');
    }
  });

  // -------------------------------------------------------------------------
  // TOPIC 41: DJANGO BACKEND & MIGRATIONS (Alternative 1)
  // -------------------------------------------------------------------------
  test('Topic 41 (Django): Framework alternative banner, models & native migrations, and copy button', async ({ page }) => {
    await page.goto('/learn/django-backend');

    // Page metadata and headers
    await expect(page.locator('h1')).toContainText('Django: بناء الخادم والنماذج والتهجيرات (بديل مستقل 1)');
    const header = page.locator('header.rounded-3xl');
    await expect(header).toContainText('حالة التوفر: محتوى متاح (منشور)');
    await expect(header).toContainText('معمارية وتطوير الخادم · موضوع 41');
    await expect(header).toContainText('backend/config/settings.py');
    await expect(header).toContainText('backend/apps/*/models.py');
    await expect(header).toContainText('backend/apps/*/migrations/*.py');
    await expect(header).toContainText('docs/DJANGO_BACKEND_SETUP.md');

    // RTL verification
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    const content = page.locator('article').first();

    // Acceptance criteria 1: Alternative banner & decision clarity (no building twice)
    await expect(content).toContainText('قرار المعمارية: بديلان مستقلان لخادم المشروع (Django أو FastAPI)');
    await expect(content).toContainText('يختار الطالب إطار عمل واحد فقط لبناء خادم مشروعه، ولا يلزم إطلاقاً بإعادة بناء الخادم مرتين');
    const fastapiLink = content.getByRole('link', { name: /الانتقال مباشرة لموضوع FastAPI/ });
    await expect(fastapiLink).toBeVisible();
    await expect(fastapiLink).toHaveAttribute('href', '/learn/fastapi-backend');

    // Acceptance criteria 2: Batteries-included philosophy and Native Migrations
    await expect(content).toContainText('فلسفة Django المتكاملة (Batteries-Included)');
    await expect(content).toContainText('نظام التهجيرات الأصيل (Native Migrations)');
    await expect(content).toContainText('django_migrations');
    await expect(content).toContainText('makemigrations');
    await expect(content).toContainText('migrate');
    await expect(content).toContainText('Django Admin');

    // Modular apps structure
    await expect(content).toContainText('معمارية المشروع وتقسيم التطبيقات (Modular Django Apps)');

    // SVG Architecture Diagram
    const diagramSvg = content.locator('.diagram-box svg');
    await expect(diagramSvg).toBeVisible();

    // Code container with LTR and functional copy button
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
    // Prev -> Topic 40 (backend-architecture-api-contracts)
    // Next -> Topic 42 (fastapi-backend)
    const prevLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(prevLink).toBeVisible();
    await expect(prevLink).toHaveAttribute('href', '/learn/backend-architecture-api-contracts');

    const nextLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextLink).toBeVisible();
    await expect(nextLink).toHaveAttribute('href', '/learn/fastapi-backend');
  });

  test('Django and Services lessons distinguish constraints, queries, and where locks help', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/learn/django-backend');
    const django = page.getByRole('region', { name: 'الشرح الكامل' });
    const guide = django.getByRole('region', { name: 'اختيار الأداة حسب المشكلة' });
    await expect(guide.getByRole('heading')).toHaveText('ابدأ بالمشكلة، لا بالطبقة');
    await expect(guide).toContainText('قيدًا مركبًا');
    await expect(guide).toContainText('لا تفترض أن المعاملة وحدها تفصل بينهما');
    await expect(guide).toContainText('قارن عدد الاستعلامات');
    await expect(guide.getByRole('link', { name: 'المعاملات' })).toHaveAttribute('href', /docs.djangoproject.com/);
    await expect(django).not.toContainText('ضمان دقة الوكلاء بنسبة 100%');
    await expect(django.locator('.code-content').filter({ hasText: 'إذا احتاج قرارك قفل سجل مشترك' })).toHaveCount(1);
    await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('django-backend')!.contentVersion));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

    await page.goto('/learn/services-selectors');
    const services = page.getByRole('region', { name: 'الشرح الكامل' });
    await expect(services).toContainText('لا تتراجع رسالة أُرسلت فعليًا عند تراجع قاعدة البيانات');
    await expect(services).toContainText('transaction.on_commit()');
    await expect(services).toContainText('قفل المعدة وحدها لا يحميه');
    await expect(services).toContainText('نجاح اختبار SQLite ليس دليلاً على سلوك القفل');
    await expect(services).toContainText('لنفس الطالب على وحدتين مختلفتين');
    await expect(services.getByRole('link', { name: 'بناء خادم Django' })).toHaveAttribute('href', '/learn/django-backend');
    await expect(services.locator('a[href^="file:"]')).toHaveCount(0);
    await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('services-selectors')!.contentVersion));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });

  // -------------------------------------------------------------------------
  // TOPIC 42: FASTAPI BACKEND & ALEMBIC (Alternative 2)
  // -------------------------------------------------------------------------
  test('Topic 42 (FastAPI): Framework alternative banner, Pydantic vs SQLAlchemy, Alembic migrations, and copy button', async ({ page }) => {
    await page.goto('/learn/fastapi-backend');

    // Page metadata and headers
    await expect(page.locator('h1')).toContainText('FastAPI: بناء الخادم ونماذج البيانات والتهجيرات مع Alembic (بديل مستقل 2)');
    const header = page.locator('header.rounded-3xl');
    await expect(header).toContainText('حالة التوفر: محتوى متاح (منشور)');
    await expect(header).toContainText('معمارية وتطوير الخادم · موضوع 42');
    await expect(header).toContainText('backend/app/main.py');
    await expect(header).toContainText('backend/app/schemas/');
    await expect(header).toContainText('backend/app/models/');
    await expect(header).toContainText('alembic/');
    await expect(header).toContainText('docs/FASTAPI_BACKEND_SETUP.md');

    const content = page.locator('article').first();

    // Acceptance criteria 1: Alternative banner & decision clarity (no building twice)
    await expect(content).toContainText('قرار المعمارية: بديلان مستقلان لخادم المشروع (FastAPI أو Django)');
    await expect(content).toContainText('إذا اخترت FastAPI، فهذا هو مسارك البرمجي؛ لست بحاجة لبناء الخادم بـ Django');
    const authLink = content.getByRole('link', { name: /الانتقال مباشرة إلى موضوع المصادقة/ });
    await expect(authLink).toBeVisible();
    await expect(authLink).toHaveAttribute('href', '/learn/auth-permissions');

    // Acceptance criteria 2: Appropriate migrations engine (Alembic)
    await expect(content).toContainText('آلية التهجيرات المناسبة للبديل: Alembic وإدارة تغييرات المخطط');
    await expect(content).toContainText('alembic init alembic');
    await expect(content).toContainText('alembic revision --autogenerate');
    await expect(content).toContainText('alembic upgrade head');
    await expect(content).toContainText('alembic_version');

    // Architectural separation: Pydantic schemas vs SQLAlchemy models
    await expect(content).toContainText('الفصل المعماري الحاسم: مخططات Pydantic مقابل نماذج SQLAlchemy');
    await expect(content).toContainText('مخططات التحقق (Pydantic Schemas)');
    await expect(content).toContainText('نماذج قاعدة البيانات (SQLAlchemy ORM)');
    await expect(content).toContainText('AsyncSession');

    // Acceptance criteria 4: BorrowHub boundary callout
    await expect(content).toContainText('تنبيه منهجي: أمثلة BorrowHub إرشادية وليست إلزامية لمشروع الطالب');
    await expect(content).toContainText('قواعد BorrowHub وحقولها ليست متطلبات مفروضة على مشروعك الخاص');

    // SVG Diagram
    const diagramSvg = content.locator('.diagram-box svg');
    await expect(diagramSvg).toBeVisible();

    // Code container and functional copy button
    const codeBlock = content.locator('.code-container').first();
    await expect(codeBlock).toBeVisible();
    await expect(codeBlock).toHaveAttribute('dir', 'ltr');

    const copyBtn = codeBlock.locator('.copy-btn');
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(copyBtn).toContainText('✓ تم النسخ!');

    // Navigation bounds:
    // Prev -> Topic 41 (django-backend)
    // Next -> Topic 43 (auth-permissions)
    const prevLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(prevLink).toBeVisible();
    await expect(prevLink).toHaveAttribute('href', '/learn/django-backend');

    const nextLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextLink).toBeVisible();
    await expect(nextLink).toHaveAttribute('href', '/learn/auth-permissions');
  });

  // -------------------------------------------------------------------------
  // TOPIC 43: AUTHENTICATION & PERMISSIONS
  // -------------------------------------------------------------------------
  test('Topic 43 (Auth & Permissions): JWT tokens, RBAC roles, requirements grounding, and dual-framework code', async ({ page }) => {
    await page.goto('/learn/auth-permissions');

    // Page metadata and headers
    await expect(page.locator('h1')).toContainText('المصادقة والصلاحيات: تأمين الخادم والتحكم بالوصول (RBAC)');
    const header = page.locator('header.rounded-3xl');
    await expect(header).toContainText('حالة التوفر: محتوى متاح (منشور)');
    await expect(header).toContainText('معمارية وتطوير الخادم · موضوع 43');
    await expect(header).toContainText('docs/AUTH_PERMISSIONS_SPEC.md');
    await expect(header).toContainText('tests/test_auth_permissions.py');

    const content = page.locator('article').first();

    // Acceptance criteria 3: Auth vs Permissions distinction
    await expect(content).toContainText('المصادقة (Authentication)');
    await expect(content).toContainText('الصلاحيات والتحكم بالوصول (Authorization / RBAC)');
    await expect(content).toContainText('Argon2');
    await expect(content).toContainText('Bcrypt');

    // JWT Dual Tokens architecture
    await expect(content).toContainText('معمارية رموز JWT: رمز الوصول السريع (Access) ورمز التجديد (Refresh)');
    await expect(content).toContainText('Access Token');
    await expect(content).toContainText('Refresh Token');

    // Acceptance criteria 3: Implementation for both framework tracks
    await expect(content).toContainText('التطبيق العملي للمصادقة والصلاحيات وفق الإطار الذي اخترته');
    await expect(content).toContainText('IsStaffOrAdmin');
    await expect(content).toContainText('IsOwnerOrAdminOnly');
    await expect(content).toContainText('require_roles');
    await expect(content).toContainText('OAuth2PasswordBearer');
    await expect(content).toContainText('account = await find_current_account(user_id)');
    await expect(content).toContainText('role": account.get("role")');
    await expect(content).not.toContainText('payload.get("role")');
    const local = content.locator('#auth-current-role-local-lab').locator('..');
    await expect(local.locator('pre code')).toContainText('old-staff-claim');
    await expect(local).toContainText('مش اختبار JWT أو جلسة أو صلاحية endpoint حقيقي');


    // Acceptance criteria 3: Grounded in requirements matrix (PRD & SRS)
    await expect(content).toContainText('ربط الصلاحيات بمصفوفة متطلبات المشروع (PRD & SRS)');
    const table = content.locator('table');
    await expect(table).toBeVisible();
    await expect(table).toContainText('/api/catalog');
    await expect(table).toContainText('/api/requests');
    await expect(table).toContainText('PATCH /api/requests/{id}/approve');

    // Acceptance criteria 4: BorrowHub boundary callout
    await expect(content).toContainText('تنبيه منهجي: أدوار وصلاحيات BorrowHub دراسة حالة إرشادية وليست قيوداً لمشروعك');
    await expect(content).toContainText('لا تفرض هذه الأدوار على مشروعك ما لم تكن جزءاً من فكرتك');

    // SVG Diagram
    const diagramSvg = content.locator('.diagram-box svg');
    await expect(diagramSvg).toBeVisible();

    // Code container and copy button
    const codeBlock = content.locator('.code-container').first();
    await expect(codeBlock).toBeVisible();
    const copyBtn = codeBlock.locator('.copy-btn');
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(copyBtn).toContainText('✓ تم النسخ!');

    // Navigation bounds:
    // Prev -> Topic 42 (fastapi-backend)
    // Next -> Topic 44 (services-selectors)
    const prevLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(prevLink).toBeVisible();
    await expect(prevLink).toHaveAttribute('href', '/learn/fastapi-backend');

    const nextLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextLink).toBeVisible();
    await expect(nextLink).toHaveAttribute('href', '/learn/services-selectors');
  });

  test('Topic 43 distinguishes readable claims from verification and permission at phone width', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/learn/auth-permissions');
    const exercise = page.getByRole('region', { name: 'تمرين: قرأت حمولة الرمز، فهل أثبتّ الهوية؟' });
    await expect(exercise).toContainText('ترميز وليس تشفيرًا');
    await expect(exercise).toContainText('لا تضع كلمات المرور أو مفاتيح API في الحمولة');
    await expect(exercise.getByText('student-demo', { exact: false })).toBeVisible();
    const summary = exercise.locator('summary');
    await expect(exercise.getByRole('list')).toBeHidden();
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(exercise.getByRole('listitem')).toHaveCount(3);
    await expect(exercise.getByRole('listitem').last()).toContainText('حتى رمز صالح لا يسمح تلقائيًا بفتح طلب زميل');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  });

  // -------------------------------------------------------------------------
  // TOPIC 44: SERVICES & SELECTORS
  // -------------------------------------------------------------------------
  test('Topic 44 (Services & Selectors): Clean architecture separation, atomic transactions, select_for_update, and boundary guard', async ({ page }) => {
    await page.goto('/learn/services-selectors');

    // Page metadata and headers
    await expect(page.locator('h1')).toContainText('Services وSelectors: فصل منطق العمل والمعاملات واستعلامات القراءة');
    const header = page.locator('header.rounded-3xl');
    await expect(header).toContainText('حالة التوفر: محتوى متاح (منشور)');
    await expect(header).toContainText('معمارية وتطوير الخادم · موضوع 44');
    await expect(header).toContainText('docs/SERVICES_SELECTORS_ARCHITECTURE.md');
    await expect(header).toContainText('tests/test_services_business_rules.py');

    const content = page.locator('article').first();

    // Acceptance criteria 3: Services vs Selectors separation
    await expect(content).toContainText('المعضلة المعمارية: لماذا تفشل بنية CRUD السطحية في المشروعات الحقيقية؟');
    await expect(content).toContainText('Fat Views');
    await expect(content).toContainText('Fat Models');
    await expect(content).toContainText('طبقة الخدمات (Services)');
    await expect(content).toContainText('طبقة المحددات (Selectors)');

    // Acceptance criteria 3: Atomic Transactions & Race condition guards
    await expect(content).toContainText('المعاملات الذرية (Atomic Transactions) وحماية قواعد العمل');
    await expect(content).toContainText('select_for_update()');
    await expect(content).toContainText('منع التضارب وحالات السباق (Race Conditions & select_for_update)');
    await expect(content).toContainText('N+1');

    // Dual-framework implementation code
    await expect(content).toContainText('transaction.atomic()');
    await expect(content).toContainText('session.begin()');
    await expect(content).toContainText('with_for_update()');

    // Acceptance criteria 4: Strict BorrowHub boundary guard
    await expect(content).toContainText('تحذير منهجي صارم: لا تجعل قواعد BorrowHub قواعد إلزامية لمشروعك');
    await expect(content).toContainText('قواعد خاصة بدراسة حالة نظام BorrowHub حصراً');
    await expect(content).toContainText('يُحظر نسخ هذه القواعد حرفياً لمشروع الطالب الشخصي');

    // SVG Diagram
    const diagramSvg = content.locator('.diagram-box svg');
    await expect(diagramSvg).toBeVisible();

    // Code container and copy button
    const codeBlock = content.locator('.code-container').first();
    await expect(codeBlock).toBeVisible();
    const copyBtn = codeBlock.locator('.copy-btn');
    await expect(copyBtn).toBeVisible();
    await copyBtn.click();
    await expect(copyBtn).toContainText('✓ تم النسخ!');

    // Navigation bounds:
    // Prev -> Topic 43 (auth-permissions)
    const prevLink = page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ });
    await expect(prevLink).toBeVisible();
    await expect(prevLink).toHaveAttribute('href', '/learn/auth-permissions');
  });

  // -------------------------------------------------------------------------
  // RESPONSIVENESS AND NO HORIZONTAL OVERFLOW (390px, 768px, 1024px, 1440px)
  // -------------------------------------------------------------------------
  test('Responsive viewport test across all 4 topics with no horizontal overflow', async ({ page }) => {
    const slugs = [
      'django-backend',
      'fastapi-backend',
      'auth-permissions',
      'services-selectors',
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
  test(`transaction rollback lab keeps the observed states and explicit limits (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/learn/services-selectors#reader-example-index');
      const summary = page.locator('#reader-example-index');
      await summary.press('Enter');
      const link = page.getByRole('link', { name: 'جرّب Rollback لما تنجح الكتابة الأولى وتفشل الثانية', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const lab = page.getByRole('region', { name: 'جرّب Rollback لما تنجح الكتابة الأولى وتفشل الثانية' });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('sqlite3.connect(":memory:")');
      expect(source).toContain('except sqlite3.IntegrityError');
      expect(source).toContain('assert state() == (1, ["M-OLD"])');
      expect(source).toContain('assert state() == (0, ["M-NEW", "M-OLD"])');
      await expect(lab).toContainText('بعد التراجع تعود الكمية إلى 1 ولا يظهر سجل جديد');
      await expect(lab).toContainText('لا نثبت قفل الصفوف أو طلبين متزامنين في PostgreSQL');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر المعاملة والتراجع', exact: true }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await expect(lab.getByRole('link', { name: 'تابع لمحاضرة 15: تسجيل أدلة الاختبار' })).toHaveAttribute('href', '/learn/production/15');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(link).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
