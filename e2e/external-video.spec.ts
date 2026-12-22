import { expect, test } from '@playwright/test';

const topicSlug = 'project-idea-mvp';
const topicPath = `/learn/${topicSlug}`;
const topicTitle = 'اختيار فكرة المشروع وتحديد MVP';
const videoTitle = 'How to Build An MVP | Startup School';
const videoName = 'مورد فيديو خارجي: ' + videoTitle;
const VIEWPORT_WIDTHS = [320, 390, 768, 1024, 1366, 1440] as const;

test.describe('External video resources on Topic reading surfaces', () => {
  test('Topic reader displays honest candidate state, external source, and online-only notice without action link', async ({ page }) => {
    await page.goto(topicPath);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(topicTitle);

    const videoSection = page.getByRole('region', { name: videoName, exact: true });
    await expect(videoSection).toBeVisible();
    await expect(videoSection).toHaveAttribute('data-video-state', 'candidate');

    // Status badge shows candidate pending review
    const statusBadge = videoSection.getByRole('status');
    await expect(statusBadge).toContainText('مرشح — بانتظار المراجعة');

    // External source platform is clearly visible
    const sourceBadge = videoSection.getByTestId('external-video-source');
    await expect(sourceBadge).toBeVisible();
    await expect(sourceBadge).toContainText('YouTube');

    // Title and purpose
    await expect(videoSection.getByRole('heading', { name: videoTitle, level: 4 })).toBeVisible();
    await expect(videoSection.getByRole('heading', { name: videoTitle })).toHaveAttribute('dir', 'auto');
    await expect(videoSection).toContainText('Y Combinator / Michael Seibel');

    // Honest candidate and connectivity messaging
    await expect(videoSection).toContainText(
      'هذا رابط مرشح لم تتم الموافقة عليه كمورد تعليمي. يتطلب المصدر الخارجي اتصالاً بالإنترنت، ولا يتوفر دون اتصال.'
    );
    await expect(page.getByText('مصادر الفيديو الخارجية تتطلب اتصالاً بالإنترنت ولا تتوفر دون اتصال.')).toBeVisible();

    // Candidate stays non-actionable: no outbound link
    await expect(videoSection.locator('a')).toHaveCount(0);
  });

  test('Quick preview modal renders identical honest video candidate and connectivity requirements', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/');
    const card = page.locator('article.topic-card').filter({ hasText: topicTitle }).first();
    const preview = card.getByRole('button', { name: 'معاينة سريعة' });
    await preview.press('Enter');

    const modal = page.locator('.modal-container-box');
    await expect(modal).toBeVisible();

    const videoSection = modal.getByRole('region', { name: videoName, exact: true });
    await expect(videoSection).toBeVisible();
    await expect(videoSection).toHaveAttribute('data-video-state', 'candidate');
    await expect(videoSection.getByRole('status')).toContainText('مرشح — بانتظار المراجعة');
    await expect(videoSection.getByTestId('external-video-source')).toContainText('YouTube');
    await expect(videoSection.locator('a')).toHaveCount(0);
    const textLink = modal.getByRole('link', { name: 'تابع للشرح المكتوب بدل الفيديو', exact: true });
    await expect(textLink).toHaveAttribute('href', topicPath + '#reader-explanation');
    await expect(textLink).toHaveAccessibleDescription(/مش موقع الفيديو/);
    expect((await textLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await textLink.press('Enter');
    await expect(page).toHaveURL(topicPath + '#reader-explanation');
    await expect(page.locator('#reader-explanation')).toBeFocused();
    await page.goBack();
    await expect(preview).toBeFocused();
  });

  for (const width of VIEWPORT_WIDTHS) {
    test(`Video resource respects responsive layout, touch targets, and RTL at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(topicPath);

      const html = page.locator('html');
      expect(await html.getAttribute('dir')).toBe('rtl');

      const videoSection = page.getByRole('region', { name: videoName, exact: true });
      await expect(videoSection).toBeVisible();

      // No horizontal overflow
      const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
      expect(noOverflow).toBe(true);

      // Section has RTL direction
      expect(await videoSection.getAttribute('dir')).toBe('rtl');
    });
  }

  test('Saved topics counts external references rather than playable files', async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    // Navigate to topic and wait for service worker controller if available
    await page.goto(topicPath);
    await page.evaluate(async () => {
      if (!('serviceWorker' in navigator)) return;
      if (navigator.serviceWorker.controller) return;
      await new Promise<void>((resolve) => {
        navigator.serviceWorker.addEventListener('controllerchange', () => resolve(), { once: true });
        setTimeout(resolve, 3000);
      });
    });

    const saveBtn = page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true });
    await expect(saveBtn).toBeVisible();
    await saveBtn.click();
    await expect(
      page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true })
    ).toBeVisible({ timeout: 60000 });

    // Open /saved
    await page.goto('/saved');
    await expect(page.getByRole('heading', { name: 'المواضيع المحفوظة بدون إنترنت' })).toBeVisible();

    // Verify online-only video badge
    const savedEntry = page.locator('article').filter({ hasText: topicTitle });
    await expect(savedEntry).toBeVisible();
    const videoScope = savedEntry.getByTestId('saved-video-scope');
    await expect(videoScope).toContainText('مراجع فيديو خارجية: 1');
    await expect(videoScope).toContainText('الفيديو نفسه مش جزء من الحفظ');
    await expect(videoScope).toContainText('فتح الرابط المعتمد يحتاج اتصالًا');
    await expect(videoScope.getByRole('link')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    // Open a fresh offline document, not an already-open online tab.
    await context.setOffline(true);
    const readBtn = savedEntry.getByRole('link', { name: 'قراءة الدرس' });
    const [offlinePage] = await Promise.all([
      page.waitForResponse(response => response.request().isNavigationRequest() && new URL(response.url()).pathname === topicPath),
      readBtn.press('Enter'),
    ]);
    expect(offlinePage.fromServiceWorker()).toBe(true);
    await expect(page).toHaveURL(new RegExp(`${topicPath}$`));

    // Video resource still displays honest candidate warning and online requirement
    const videoSection = page.getByRole('region', { name: videoName, exact: true });
    await expect(videoSection).toBeVisible();
    await expect(videoSection.getByRole('status')).toContainText('مرشح — بانتظار المراجعة');
    await expect(videoSection.locator('a')).toHaveCount(0);
    await expect(videoSection).toContainText('يتطلب المصدر الخارجي اتصالاً بالإنترنت، ولا يتوفر دون اتصال');
    const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
    await contents.getByRole('link', { name: 'مراجع الفيديو وبدائلها' }).press('Enter');
    await expect(page.locator('#reader-video-resources')).toBeFocused();
    await page.keyboard.press('Tab');
    const textAlternative = page.getByRole('link', { name: 'ارجع للشرح المكتوب', exact: true });
    await expect(textAlternative).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(topicPath + '#reader-explanation');
    await expect(page.locator('#reader-explanation')).toBeFocused();
  });

});

for (const javaScriptEnabled of [true, false]) {
  test(`video alternatives use native lesson sections (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(topicPath);
      const alternatives = page.getByRole('navigation', { name: 'بدائل الفيديو في هذا الدرس', exact: true });
      const candidate = page.getByRole('region', { name: videoName, exact: true });
      await expect(candidate).toHaveAttribute('data-video-state', 'candidate');
      await expect(candidate.getByRole('link')).toHaveCount(0);
      await expect(alternatives).toContainText('الفيديو اختياري');
      const contents = page.getByRole('navigation', { name: 'داخل الموضوع' });
      const goToVideos = contents.getByRole('link', { name: 'مراجع الفيديو وبدائلها', exact: true });
      await expect(goToVideos).toHaveAccessibleDescription(/ما بيفتح فيديو ولا موقع ثاني/);
      expect((await goToVideos.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await goToVideos.press('Enter');
      await expect(page).toHaveURL(topicPath + '#reader-video-resources');
      await expect(page.locator('#reader-video-resources')).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(alternatives.getByRole('link', { name: 'ارجع للشرح المكتوب' })).toBeFocused();

      const targets = [
        ['ارجع للشرح المكتوب', 'reader-explanation'],
        ['انتقل للفحص الذاتي', 'reader-quiz'],
        ['ارجع لفهرس الدرس', 'reader-contents'],
      ] as const;
      const documents: string[] = [];
      page.on('request', request => {
        if (request.isNavigationRequest()) documents.push(request.url());
      });
      for (const [label, id] of targets) {
        const link = alternatives.getByRole('link', { name: label, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).toHaveAttribute('href', '#' + id);
        await link.press('Enter');
        await expect(page).toHaveURL(topicPath + '#' + id);
        await expect(page.locator('#' + id)).toBeFocused();
        await expect(page.locator('#' + id)).toBeInViewport();
      }
      expect(documents).toEqual([]);
      expect(context.pages()).toHaveLength(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(alternatives).toBeHidden();
    } finally {
      await context.close();
    }
  });
}
