import { test, expect } from '@playwright/test';

const lessons = [
  {
    slug: 'project-operations-runbook',
    title: 'CI/CD والمراقبة والنسخ الاحتياطي والتراجع',
    output: 'docs/OPERATIONS_RUNBOOK.md',
    expected: ['قدرات الاستضافة الفعلية', 'docs/RESTORE_DRILL.md', 'غير متاح', 'استعادة البيانات'],
  },
  {
    slug: 'project-handoff-package',
    title: 'توثيق وتسليم المشروع',
    output: 'docs/HANDOFF.md',
    expected: ['التسليم دليل', 'Passed', 'Failed', 'Not Run', 'لا تضع ملف'],
  },
  {
    slug: 'project-demo-day',
    title: 'Demo Day: عرض الفكرة والقرارات والقيود',
    output: 'docs/DEMO_DAY_SCRIPT.md',
    expected: ['خطة احتياطية', 'بيانات تجريبية غير حساسة', 'تفاعلًا مباشرًا', 'قرارًا تقنيًا مهمًا'],
  },
  {
    slug: 'project-portfolio-entry',
    title: 'Portfolio: عرض المساهمة والنتائج بصدق',
    output: 'docs/PORTFOLIO_ENTRY.md',
    expected: ['خط الأساس', 'لم أقس أثرها بعد', 'أداة', 'قيود'],
  },
];

test.describe('Sequential Project Path — Ticket 19: Operations and delivery', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      (window as any).__copiedLessonText = '';
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { writeText: async (text: string) => { (window as any).__copiedLessonText = text; } },
      });
    });
  });

  for (const lesson of lessons) {
    test(`${lesson.title}: readable RTL page, output, and copy action`, async ({ page }) => {
      await page.goto(`/learn/${lesson.slug}`);
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(lesson.title);

      const header = page.locator('header.rounded-3xl');
      await expect(header).toContainText('حالة التوفر: محتوى متاح (منشور)');
      await expect(header).toContainText(lesson.output);

      const content = page.locator('article').first();
      for (const phrase of lesson.expected) await expect(content).toContainText(phrase);
      const copyButton = lesson.slug === 'project-operations-runbook'
        ? content.getByRole('button', { name: 'نسخ برومبت مراجعة التشغيل', exact: true })
        : content.locator('.copy-btn').first();
      await expect(copyButton).toBeVisible();
      const sourceText = await copyButton.locator('xpath=ancestor::*[contains(@class,"code-container")]').locator('code').textContent();
      await copyButton.click();
      await expect.poll(() => page.evaluate(() => (window as any).__copiedLessonText)).toBe(sourceText);
      await expect(copyButton).toContainText('تم النسخ');
      await expect(page.getByRole('navigation', { name: 'التنقل بين المواضيع' })).toBeVisible();
    });
  }

  test('distinguishes restore drill timing from data loss and production guarantees', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/learn/project-operations-runbook');
    const drill = page.getByRole('region', { name: 'مثال محلول: هل تنجح الاستعادة ضمن الهدف؟' });
    await expect(drill).toBeVisible();
    await expect(drill.locator('dt')).toHaveText([
      '09:00 · آخر نقطة أمكن استعادتها',
      '10:30 · بداية الانقطاع المحاكى',
      '10:35 · بدء الاستعادة',
      '11:03 · نجاح فحوص الاستعادة',
    ]);
    await expect(drill).toContainText('فجوة فقد البيانات المحتملة: ٩٠ دقيقة');
    await expect(drill).toContainText('أكبر من هدف ٦٠ دقيقة');
    await expect(drill).toContainText('زمن التعافي في المحاكاة: ٣٣ دقيقة');
    await expect(drill).toContainText('ليس ضمانًا لزمن تعافي الإنتاج');
    await expect(drill).toContainText('Not Run');
    expect(await drill.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  });

  test('keeps portfolio benchmark claims within the measured environment', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/learn/project-portfolio-entry');
    const benchmark = page.getByRole('region', { name: 'مثال محلول: قياس تقني لا يثبت أثرًا على المستخدم' });
    await expect(benchmark).toBeVisible();
    await expect(benchmark).toContainText('ليس نتيجة قياس حقيقية');
    await expect(benchmark).toContainText('٢٠٠ ملّي ثانية');
    await expect(benchmark).toContainText('١٢٠ ملّي ثانية');
    await expect(benchmark).toContainText('٣٠ طلبًا متتاليًا لكل نسخة');
    await expect(benchmark).toContainText('(200 − 120) ÷ 200 × 100 = 40%');
    await expect(benchmark).toContainText('لم أقس سرعة النظام في الإنتاج');
    await expect(benchmark).toContainText('إذا لم تُجرِ قياسًا');
    expect(await benchmark.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
  });

  test('follows the handoff, Demo Day, and Portfolio sequence', async ({ page }) => {
    await page.goto('/learn/project-operations-runbook');
    const operationsNavigation = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    const nextHandoff = operationsNavigation.getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextHandoff).toHaveAttribute('href', '/learn/project-handoff-package');
    await nextHandoff.click();

    const handoffNavigation = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    await expect(handoffNavigation.getByRole('link', { name: /الموضوع السابق/ })).toHaveAttribute('href', '/learn/project-operations-runbook');
    const nextDemo = handoffNavigation.getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextDemo).toHaveAttribute('href', '/learn/project-demo-day');
    await nextDemo.click();

    const demoNavigation = page.getByRole('navigation', { name: 'التنقل بين المواضيع' });
    await expect(demoNavigation.getByRole('link', { name: /الموضوع السابق/ })).toHaveAttribute('href', '/learn/project-handoff-package');
    const nextPortfolio = demoNavigation.getByRole('link', { name: /الموضوع التالي/ });
    await expect(nextPortfolio).toHaveAttribute('href', '/learn/project-portfolio-entry');
    await nextPortfolio.click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Portfolio: عرض المساهمة والنتائج بصدق');
    await expect(page.getByRole('navigation', { name: 'التنقل بين المواضيع' }).getByRole('link', { name: /الموضوع السابق/ }))
      .toHaveAttribute('href', '/learn/project-demo-day');
  });

  test('references resolve to the existing prompt library and templates pages', async ({ page }) => {
    await page.goto('/learn/project-handoff-package');
    const article = page.locator('article').first();
    await expect(article.getByRole('link', { name: 'الملفات والقوالب' })).toHaveAttribute('href', '/templates');
    const promptLibrary = article.getByRole('link', { name: 'مكتبة البرومبتات' });
    await expect(promptLibrary).toHaveAttribute('href', '/prompts');
    await promptLibrary.click();
    await expect(page).toHaveURL(/\/prompts\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('مكتبة البرومبتات');

    await page.goBack();
    await page.locator('article').first().getByRole('link', { name: 'الملفات والقوالب' }).click();
    await expect(page).toHaveURL(/\/templates\/?$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('القوالب المرجعية الأربعة عشر');

    await page.goto('/learn/project-portfolio-entry');
    await expect(page.locator('article').first().getByRole('link', { name: 'مكتبة البرومبتات' })).toHaveAttribute('href', '/prompts');
    await expect(page.locator('article').first().getByRole('link', { name: 'الملفات والقوالب' })).toHaveAttribute('href', '/templates');
  });
});


test('handoff opens the same test report draft and keeps old verification scoped to its version', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/project-handoff-package');
  const report = page.getByRole('region', { name: 'من الاختبار للتسليم: اربط نفس التقرير' });
  await expect(report).toContainText('docs/TEST_RESULTS.md');
  await expect(report).toContainText('اربط مساره الموجود');
  await expect(report).toContainText('احتفظ بالنتيجة القديمة مع نسختها');
  await expect(report).toContainText('Not Run للنسخة الحالية مع السبب');
  await report.getByRole('link', { name: 'افتح مسودة نتائج الاختبارات' }).press('Enter');
  await expect(page).toHaveURL('/templates#starter-test-results');
  await expect(page.locator('#starter-test-results')).toBeFocused();
  await expect(page.getByRole('region', { name: 'مسودة لتوثيق الاختبارات' }).locator('pre')).toContainText('لا تنسخ نتيجة من نسخة قديمة على أنها لهذه النسخة');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

for (const javaScriptEnabled of [true, false]) {
  test(`local restore lab compares recovered and latest source records without production claims (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 }, javaScriptEnabled });
    try {
      const page = await context.newPage();
      await page.goto('/learn/project-operations-runbook#reader-example-index');
      await page.locator('#reader-example-index').press('Enter');
      const link = page.getByRole('link', { name: 'مختبر الاستعادة: النسخة سليمة، بس هل رجعت كل البيانات؟', exact: true });
      await link.press('Enter');
      const lab = page.getByRole('region', { name: 'مختبر الاستعادة: النسخة سليمة، بس هل رجعت كل البيانات؟' });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      for (const line of ['TemporaryDirectory(prefix="restore-training-")', 'source.backup(backup)', 'backup.backup(restored)', 'PRAGMA integrity_check', 'assert recovered == expected', 'assert latest == expected + [(3, "Training C")]']) expect(source).toContain(line);
      await expect(lab).toContainText('نجاح الاستعادة من النسخة لا يثبت استعادة C');
      await expect(lab).toContainText('لا نقيس RPO أو RTO زمنيًا في هذا التمرين');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر النسخ والاستعادة المحلي', exact: true }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(link).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
