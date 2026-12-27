import { test, expect } from '@playwright/test';
import { getTopicLearningContent } from '../../src/lib/learningContent';

const officialLinks = {
  performance: [
    'https://www.postgresql.org/docs/current/using-explain.html',
    'https://www.postgresql.org/docs/current/indexes.html',
    'https://www.postgresql.org/docs/current/pgstatstatements.html',
    'https://docs.djangoproject.com/en/stable/topics/db/optimization/',
  ],
  redis: [
    'https://redis.io/docs/latest/develop/use-cases/cache-aside/',
    'https://redis.io/docs/latest/develop/data-types/strings/',
    'https://redis.io/docs/latest/operate/oss_and_stack/management/optimization/benchmarks/',
    'https://docs.celeryq.dev/en/stable/getting-started/introduction.html',
  ],
  qa: [
    'https://www.w3.org/TR/WCAG22/',
    'https://www.w3.org/WAI/test-evaluate/',
    'https://playwright.dev/docs/intro',
  ],
};

test.describe('Sequential Project Path - Ticket 16: Performance, Redis, and QA', () => {
  test.beforeEach(async ({ context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  });

  test('Topic 47: measured database performance, copyable diagnostic, and official references', async ({ page }) => {
    await page.goto('/learn/database-performance-engineering');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toContainText('هندسة أداء قاعدة البيانات');
    await expect(page.locator('header.rounded-3xl')).toContainText('موضوع 47');

    const article = page.locator('article').first();
    await expect(article).toContainText('لا تبدأ بقائمة تحسينات جاهزة');
    await expect(article).toContainText('عالج N+1 حين يثبتها عدّ الاستعلامات');
    await expect(article).toContainText('أضف فهرسًا لاستعلام مرصود');
    await expect(article).toContainText('افحص التزامن فقط عندما يظهر الاختناق تحت حمل ممثل');
    await expect(article).toContainText('docs/DATABASE_PERFORMANCE_REPORT.md');

    const codeBlock = article.locator('#topic-47-database-performance .code-container').filter({ hasText: 'PostgreSQL · خطة استعلام قراءة' });
    await expect(codeBlock).toHaveAttribute('dir', 'ltr');
    const copyButton = codeBlock.getByRole('button', { name: 'نسخ مثال EXPLAIN لخطة استعلام' });
    await copyButton.click();
    await expect(copyButton).toContainText('✓ تم النسخ!');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('EXPLAIN (ANALYZE, BUFFERS)');
    expect(copied).toContain('FROM loan_requests');

    const references = article.locator('.content-block').filter({ has: page.getByRole('heading', { name: 'مراجع رسمية', exact: true }) });
    await expect(references).toHaveCount(1);
    for (const href of officialLinks.performance) {
      const link = references.locator(`a[href="${href}"]`);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noreferrer/);
    }
  });

  test('Topic 48: explicit Redis skip path, safe adoption criteria, and references', async ({ page }) => {
    await page.goto('/learn/redis-optional-infrastructure');
    await expect(page.locator('h1')).toContainText('Redis: قرار مشروط');
    await expect(page.locator('header.rounded-3xl')).toContainText('موضوع 48');

    const article = page.locator('article').first();
    await expect(article).toContainText('اختر مسار التجاوز');
    await expect(article).toContainText('إذا لم تثبت الحاجة');
    await expect(article).toContainText('مصدر الحقيقة');
    await expect(article).toContainText('TTL والإبطال');
    await expect(article).toContainText('docs/REDIS_DECISION.md');

    const codeBlock = article.locator('#topic-48-redis .code-container').filter({ hasText: 'قالب قرار قابل للنسخ' });
    await expect(codeBlock).toHaveAttribute('dir', 'ltr');
    const copyButton = codeBlock.getByRole('button', { name: 'نسخ قالب قرار Redis' });
    await copyButton.click();
    await expect(copyButton).toContainText('✓ تم النسخ!');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('Status: Not needed | Trial | Adopted');
    expect(copied).toContain('Evidence and baseline:');
    const contextualCacheAside = article.getByRole('link', { name: 'cache-aside', exact: true });
    await expect(contextualCacheAside).toBeVisible();
    await expect(contextualCacheAside).toHaveAttribute('href', officialLinks.redis[0]);

    const references = article.locator('.content-block').filter({ has: page.getByRole('heading', { name: 'مراجع رسمية', exact: true }) });
    await expect(references).toHaveCount(1);
    for (const href of officialLinks.redis) {
      const link = references.locator(`a[href="${href}"]`);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noreferrer/);
    }
  });

  test('Topic 49: QA dimensions, honest statuses, copyable report, and references', async ({ page }) => {
    await page.goto('/learn/integrated-project-qa');
    await expect(page.locator('h1')).toContainText('QA: مراجعة متكاملة');
    await expect(page.locator('header.rounded-3xl')).toContainText('موضوع 49');

    const article = page.locator('article').first();
    await expect(article).toContainText('Passed');
    await expect(article).toContainText('Failed');
    await expect(article).toContainText('Not Run');
    await expect(article).toContainText('اربط الفحص بمتطلب ومعيار قبول');
    await expect(article).toContainText('قارن بالتصميم المعتمد');
    await expect(article).toContainText('اختبر التجاوب عبر أحجام محددة');
    await expect(article).toContainText('راجع الوصول يدويًا');
    await expect(article).toContainText('أعد اختبار التكامل');
    await expect(article).toContainText('docs/FINAL_QA_REPORT.md');

    const codeBlock = article.locator('#topic-49-qa .code-container').filter({ hasText: 'قالب سجل QA · Markdown' });
    await expect(codeBlock).toHaveAttribute('dir', 'ltr');
    const copyButton = codeBlock.getByRole('button', { name: 'نسخ قالب سجل QA' });
    await copyButton.click();
    await expect(copyButton).toContainText('✓ تم النسخ!');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    expect(copied).toContain('| Status | Follow-up |');
    expect(copied).toContain('Not Run: 1');

    const references = article.locator('.content-block').filter({ has: page.getByRole('heading', { name: 'مراجع رسمية', exact: true }) });
    await expect(references).toHaveCount(1);
    for (const href of officialLinks.qa) {
      const link = references.locator(`a[href="${href}"]`);
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('target', '_blank');
      await expect(link).toHaveAttribute('rel', /noreferrer/);
    }
  });

  test('All three lessons fit the supported viewport widths without horizontal page overflow', async ({ page }) => {
    const lessons = [
      '/learn/database-performance-engineering',
      '/learn/redis-optional-infrastructure',
      '/learn/integrated-project-qa',
    ];
    const widths = [390, 768, 1024, 1366, 1440];

    for (const path of lessons) {
      await page.goto(path);
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await expect(page.locator('article').first()).toBeVisible();
        const noPageOverflow = await page.evaluate(() =>
          document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1,
        );
        expect(noPageOverflow, `${path} overflows at ${width}px`).toBeTruthy();
      }
    }
  });
});


test('a green QA run does not pass a named case that the filter excluded', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/integrated-project-qa');
  const example = page.getByRole('region', { name: 'مثال: ١٢ اختبار نجحوا، بس الحالة المطلوبة ما انشغّلت' });
  await expect(example.locator('dd').first()).toContainText('12 passed');
  await expect(example.locator('dd').nth(1)).toContainText('فلتر التشغيل استبعد حالات المتصفح');
  const question = example.locator('summary');
  const answer = example.locator('details p').first();
  await expect(answer).toBeHidden();
  await question.press('Enter');
  await expect(question).toBeFocused();
  await expect(answer).toBeVisible();
  await expect(answer).toContainText('QA-07: Not Run');
  await expect(example.locator('details')).toContainText('معرّفها موجود بين النتائج المنفّذة');
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version', String(getTopicLearningContent('integrated-project-qa')!.contentVersion));
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the N+1 lab compares measured query counts and equivalent ordered rows (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/learn/database-performance-engineering#db-n-plus-one-example');
      const example = page.getByRole('region', { name: 'مثال: لماذا تتحول ٢٠ معدّة إلى ٢١ استعلامًا؟' });
      const forward = example.getByRole('link', { name: 'جرّب عدّ الاستعلامات فعليًا في مختبر محلي' });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      const lab = page.getByRole('region', { name: 'مختبر N+1: قِس عدد الاستعلامات وقارن النتائج بنفسك' });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('sqlite3.connect(":memory:")');
      expect(source).toContain('db.set_trace_callback(queries.append)');
      expect(source).toContain('assert before == after');
      expect(source).toContain('assert count_before == limit + 1 and count_after == 1');
      await expect(lab).toContainText('6 → 1');
      await expect(lab).toContainText('21 → 1');
      await expect(lab).toContainText('لا تستنتج سرعة شاشة أو تحسّنًا في PostgreSQL');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر عد الاستعلامات N+1', exact: true }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع للمثال الخاص بتحميل العلاقات في ORM' }).press('Enter');
      await expect(example.getByRole('heading')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('cache-aside lab compares a fixed expiry with successful invalidation and no actual Redis dependency', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/redis-optional-infrastructure#cache-aside-clock-local-lab');
  const heading = page.locator('#cache-aside-clock-local-lab');
  await expect(heading).toBeFocused();
  const lab = heading.locator('..');
  await expect(lab).toContainText('عند 60 بالضبط الاسم الجديد');
  await expect(lab).toContainText('الإصابة لا تمدّد TTL هنا');
  await expect(lab).toContainText('مش فشل شبكة مرصود');
  await expect(lab).toContainText('العدّ لا يقيس زمن الأداء');
  const code = lab.locator('pre code');
  const source = (await code.textContent())!;
  expect(source).toContain('now < entry[1]');
  expect(source).toContain('assert at60 == ("Camera and lenses", "miss", 2)');
  expect(source).toContain('assert after_clear == ("Camera and lenses", "miss", 3)');
  const copy = lab.getByRole('button', { name: 'نسخ مختبر المخبأ بساعة تدريبية' });
  expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await copy.press('Enter');
  await expect(copy).toContainText('✓ تم النسخ!');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
