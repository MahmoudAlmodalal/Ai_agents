import { expect, test, type Page } from '@playwright/test';
import { PRODUCTION_LESSONS } from '../src/data/productionTrack';
import { getTopicBySlug } from '../src/lib/topicRegistry';

async function expectLessonShare(page: Page, title: string, summary: string) {
  for (const selector of ['property="og:title"', 'name="twitter:title"']) {
    await expect(page.locator(`head meta[${selector}]`)).toHaveAttribute('content', `${title} | Ai_agents`);
  }
  for (const selector of ['property="og:description"', 'name="twitter:description"']) {
    await expect(page.locator(`head meta[${selector}]`)).toHaveAttribute('content', summary);
  }
  await expect(page.locator('head meta[property="og:site_name"]')).toHaveAttribute('content', 'Ai_agents');
  await expect(page.locator('head meta[property="og:locale"]')).toHaveAttribute('content', 'ar_SA');
  await expect(page.locator('head meta[property="og:type"]')).toHaveAttribute('content', 'website');
  await expect(page.locator('head meta[name="twitter:card"]')).toHaveAttribute('content', 'summary');
  await expect(page.locator('head meta[property="og:image"], head meta[name="twitter:image"]')).toHaveCount(0);
}

test.describe('server-rendered course sharing metadata', () => {
  test.use({ javaScriptEnabled: false });

  test('the home page keeps its existing share metadata', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('head meta[property="og:title"]')).toHaveAttribute('content', 'Ai_agents — هندسة البرمجيات بالذكاء الاصطناعي');
    await expect(page.locator('head meta[property="og:description"]')).toHaveAttribute('content', 'حوّل فكرة مشروعك إلى متطلبات واضحة وتصميم وبرمجية يمكنك اختبارها وشرح قراراتها.');
    await expect(page.locator('head meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
  });

  test('different canonical lessons share their own authored details without URL state', async ({ page }) => {
    for (const slug of ['project-idea-mvp', 'auth-permissions']) {
      const topic = getTopicBySlug(slug)!;
      await page.goto(`/learn/${slug}?example=not-part-of-preview#reader-explanation`);
      await expectLessonShare(page, topic.title, topic.summary);
      await expect(page).toHaveTitle(`${topic.title} — ${topic.categoryName} | Ai_agents`);
      const metadata = await page.locator('head meta').evaluateAll(elements => elements.map(node => node.getAttribute('content')).join('\n'));
      expect(metadata).not.toContain('not-part-of-preview');
      expect(metadata).not.toContain('reader-explanation');
    }
  });

  test('the production track shares its own heading and an old URL resolves to the new metadata', async ({ page }) => {
    const lesson = PRODUCTION_LESSONS.find(item => item.number === 18)!;
    await page.goto('/learn/production/18');
    await expectLessonShare(page, `المحاضرة 18: ${lesson.title}`, lesson.scenario);
    await page.goto('/learn/lecture-04-pending');
    await expect(page).toHaveURL('/learn/git-project-docs');
    const topic = getTopicBySlug('git-project-docs')!;
    await expectLessonShare(page, topic.title, topic.summary);
  });

  test('the course map, beginner workshop, and production index each have a distinct preview', async ({ page }) => {
    const entries = [
      { path: '/start', tab: 'ابدأ هنا', heading: 'ابدأ هنا: خريطة التعلّم خطوة بخطوة', summary: 'اختر نقطة البداية المناسبة لمشروعك واتبع خريطة التعلّم من المتطلبات إلى الواجهات والخادم والاختبار والنشر.' },
      { path: '/learn/production/start', tab: 'ابدأ مشروعك من الصفر', heading: 'ورشة البداية: من الفكرة إلى أول ميزة شغّالة', summary: 'ورشة البداية: سبعة برومبتات موجّهة للمبتدئين، من اختيار فكرة إلى تشغيل أول ميزة واختبارها وتوثيقها.' },
      { path: '/learn/production', tab: 'سلاح العصر: من الكود إلى الإنتاج', heading: 'سلاح العصر: من الكود إلى الإنتاج', summary: 'المحاضرات ١٤–٢٠ من سلاح العصر: راجع واختبر وانشر مشروعك، ثم اعرضه بأدلة من عملك.' },
    ];
    for (const { path, tab, heading, summary } of entries) {
      await page.goto(`${path}?reference=not-share-content#project-prompts`);
      await expect(page).toHaveTitle(`${tab} | Ai_agents`);
      await expectLessonShare(page, heading, summary);
      const meta = await page.locator('head meta[property^="og:"], head meta[name^="twitter:"]').evaluateAll(tags => tags.map(tag => tag.getAttribute('content')).join('\n'));
      expect(meta).not.toContain('not-share-content');
      expect(meta).not.toContain('project-prompts');
    }
  });
});

test.describe('server-rendered reference tab titles', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('all six reference pages identify themselves with a single course-name suffix', async ({ page }) => {
    const entries = [
      ['/borrowhub', 'ورشة BorrowHub'],
      ['/templates', 'القوالب المرجعية ومسودات المشروع'],
      ['/diagrams', 'دليل اختيار المخططات الثمانية'],
      ['/cheatsheet', 'Practical Prompts Cheatsheet'],
      ['/glossary', 'القاموس التقني'],
      ['/faq', 'الأسئلة الشائعة'],
    ] as const;
    const descriptions = new Set<string>();
    for (const [path, title] of entries) {
      const response = await page.goto(path + '?example=not-part-of-preview#unused-fragment');
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(title + ' | Ai_agents');
      await expect(page.getByRole('main')).toBeVisible();
      const description = await page.locator('head meta[name="description"]').getAttribute('content');
      expect(description).toBeTruthy();
      descriptions.add(description!);
      await expectLessonShare(page, title, description!);
    }
    expect(descriptions.size).toBe(entries.length);
  });
});

test.describe('metadata on public learning entry routes', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the stage map, tools guide, diagram lab, and design session advertise their own content', async ({ page }) => {
    const entries = [
      ['/learn', 'مسار التعلم الشامل', 'مسار التعلم الشامل: رحلة المهندس من الفكرة إلى الإنتاج', 'المراحل الـ 6'],
      ['/tools', 'دليل الأدوات حسب مرحلة المشروع', 'دليل الأدوات حسب مرحلة المشروع', 'واختَر ما يخدم مخرجك الحالي'],
      ['/learn/diagram-lab', 'مختبر المخططات الثمانية', 'مختبر المخططات الثمانية', 'وقارن زوايا العرض'],
      ['/learn/stitch-to-frontend', 'من تصميم Stitch إلى Frontend احترافي — جلسة تطبيقية', 'من تصميم Stitch إلى Frontend احترافي', 'تبدأ بمخرجات التصميم المعتمدة'],
    ] as const;
    for (const [url, tab, heading, snippet] of entries) {
      const response = await page.goto(url);
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(tab + ' | Ai_agents');
      const summary = await page.locator('head meta[name="description"]').getAttribute('content');
      expect(summary).toContain(snippet);
      await expectLessonShare(page, heading, summary!);
      await expect(page.getByRole('main')).toBeVisible();
    }
  });
});

test.describe('public reference previews and browser-local pages', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('the prompt catalog, course overview, and local libraries have distinct, non-personal previews', async ({ page }) => {
    const entries = [
      ['/prompts', 'مكتبة البرومبتات', 'تخصيصات النص المحفوظة تبقى في متصفحك'],
      ['/about', 'عن الدورة', 'لا يشترط إضافة نموذج ذكاء اصطناعي للمنتج'],
      ['/saved', 'المحتوى المحفوظ بدون إنترنت', 'مشاركة رابط الصفحة لا تنقل النسخ'],
      ['/dashboard', 'لوحة تعلّمي', 'رابط اللوحة لا ينقل سجلاتك المحلية'],
    ] as const;
    const descriptions = new Set<string>();
    for (const [path, title, detail] of entries) {
      const response = await page.goto(path + '?example=not-part-of-preview#local-marker-example');
      expect(response?.status()).toBe(200);
      await expect(page).toHaveTitle(title + ' | Ai_agents');
      const description = await page.locator('head meta[name="description"]').getAttribute('content');
      expect(description).toContain(detail);
      await expectLessonShare(page, title, description!);
      descriptions.add(description!);
      const meta = await page.locator('head meta').evaluateAll(tags => tags.map(tag => tag.getAttribute('content')).join('\n'));
      expect(meta).not.toContain('not-part-of-preview');
      expect(meta).not.toContain('local-marker-example');
      await expect(page.getByRole('main')).toBeVisible();
    }
    expect(descriptions.size).toBe(entries.length);
  });
});

test('hydrated dashboard and prompt catalog previews omit a saved synthetic customization', async ({ page }) => {
  const marker = 'SYNTHETIC-PRIVATE-DRAFT-METADATA-CHECK';
  await page.addInitScript(marker => {
    const slug = 'prompt-01-grill-me-product-discovery';
    localStorage.setItem('ai-agents-prompt-customizations-v1', JSON.stringify({
      schemaVersion: 1,
      records: { [slug]: { promptSlug: slug, text: marker, sourceRevision: 'fnv1a-example', updatedAt: '2026-12-01T00:00:00.000Z' } },
    }));
  }, marker);
  await page.goto('/dashboard');
  // Verify the record was actually read before inspecting the metadata.
  await expect(page.getByTestId('metric-prompts').locator('strong')).toHaveText('1');
  for (const path of ['/dashboard', '/prompts', '/saved']) {
    if (path !== '/dashboard') await page.goto(path);
    const head = await page.locator('head').innerHTML();
    expect(head).not.toContain(marker);
  }
});
