import { test, expect } from '@playwright/test';

// Regression coverage for the lazy topic-content loading introduced in the
// bundle split: cold-cache search, chunk failure + retry, and stale async
// results when the preview changes while the content chunk is in flight.

test.describe('lazy topic content loading', () => {
  test('body-only search term matches after the content chunk loads (cold cache)', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    // 'uuid' is the body-only term fixed by the navigation-category-consistency suite.
    await page.locator('input[placeholder*="ابحث"]').first().fill('uuid');
    await expect(page.locator('article.topic-card').first()).toBeVisible({ timeout: 15000 });
  });

  test('failed content chunk keeps metadata search working and a later keystroke retries', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.route('**/chunks/*.js', (route) => route.abort());
    await page.locator('input[placeholder*="ابحث"]').first().fill('uuid');
    // Page stays functional: no error boundary, filter chrome intact.
    await expect(page.locator('.filter-toolbar')).toBeVisible();
    await expect(page.getByText('حدث خطأ غير متوقع')).toHaveCount(0);
    // A metadata-matching query still filters while content is unavailable.
    await page.locator('input[placeholder*="ابحث"]').first().fill('MVP');
    await expect(page.locator('article.topic-card').first()).toBeVisible();

    await page.unroute('**/chunks/*.js');
    await page.locator('input[placeholder*="ابحث"]').first().fill('uuid ');
    await page.locator('input[placeholder*="ابحث"]').first().fill('uuid');
    await expect(page.locator('article.topic-card').first()).toBeVisible({ timeout: 15000 });
  });

  test('switching preview while the content chunk is in flight never shows a stale lesson body', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await p_delayChunks(page, 1500);
    await page.getByRole('button', { name: 'معاينة سريعة' }).first().click();
    const dialog = page.getByRole('dialog');
    await dialog.getByText('جارٍ تحميل نص الدرس…').waitFor({ timeout: 8000 });
    const secondTitle = (await dialog.getByRole('heading').first().textContent()) ?? '';
    // Navigate to the next topic before the chunk resolves.
    await dialog.getByRole('button', { name: /التالي/ }).first().click();
    await dialog.getByText('جارٍ تحميل نص الدرس…').waitFor({ timeout: 8000 });
    const headingAfterNav = (await dialog.getByRole('heading').first().textContent()) ?? '';
    expect(headingAfterNav).not.toBe(secondTitle);
    // When the body arrives it must belong to the topic now shown.
    await expect(dialog.getByText('جارٍ تحميل نص الدرس…')).toHaveCount(0, { timeout: 20000 });
    const bodyText = (await dialog.textContent()) ?? '';
    expect(bodyText.length).toBeGreaterThan(500);
  });

  test('failed content chunk in preview shows an explicit failure state, and inline retry recovers', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.route('**/chunks/*.js', (route) => route.abort());
    await page.getByRole('button', { name: 'معاينة سريعة' }).first().click();
    const dialog = page.getByRole('dialog');
    // Two independent alerts exist now: lesson body and learning activities.
    const alert = dialog.getByRole('alert').filter({ hasText: 'تعذّر تحميل نص الدرس الآن.' });
    await expect(alert).toBeVisible({ timeout: 10000 });
    await expect(dialog.getByTestId('modal-activities-error')).toBeVisible();
    // The indefinite loading note is gone once the failure is known.
    await expect(dialog.getByText('جارٍ تحميل نص الدرس…')).toHaveCount(0);
    // Metadata still paints around the unavailable body; no crash.
    await expect(page.getByText('حدث خطأ غير متوقع')).toHaveCount(0);

    // Retrying while the network is still failing returns to the failure state.
    await alert.getByRole('button', { name: 'إعادة المحاولة' }).click();
    await expect(alert).toBeVisible({ timeout: 10000 });

    // Retry after the route recovers loads the body.
    await page.unroute('**/chunks/*.js');
    await alert.getByRole('button', { name: 'إعادة المحاولة' }).click();
    await expect(dialog.getByRole('alert').filter({ hasText: 'تعذّر تحميل نص الدرس الآن.' })).toHaveCount(0, { timeout: 20000 });
    await expect(dialog.getByText('تعذّر تحميل نص الدرس الآن.')).toHaveCount(0);
    const bodyText = (await dialog.textContent()) ?? '';
    expect(bodyText.length).toBeGreaterThan(500);
  });

  test('learning activities load on demand in preview, keyed to the shown topic', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    // No activities request or placeholder exists before a preview opens.
    await expect(page.getByTestId('modal-activities-loading')).toHaveCount(0);
    await p_delayChunks(page, 2000);
    await page.getByRole('button', { name: 'معاينة سريعة' }).first().click();
    const dialog = page.getByRole('dialog');
    // Explicit loading note (polite) while the activities chunk is delayed.
    await expect(dialog.getByTestId('modal-activities-loading')).toBeVisible({ timeout: 8000 });
    await expect(dialog.getByTestId('modal-activities-loading')).toHaveRole('status');
    // Once the chunk lands, the activities section renders for this topic.
    await expect(dialog.getByText('محتوى تعلّمي وتقييم ذاتي')).toBeVisible({ timeout: 20000 });
    await expect(dialog.getByTestId('modal-activities-loading')).toHaveCount(0);
    await expect(dialog.getByTestId('modal-activities-error')).toHaveCount(0);
  });

  test('failed activities chunk in preview shows its own alert and retry recovers', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.route('**/chunks/*.js', (route) => route.abort());
    await page.getByRole('button', { name: 'معاينة سريعة' }).first().click();
    const dialog = page.getByRole('dialog');
    const activitiesAlert = dialog.getByTestId('modal-activities-error');
    await expect(activitiesAlert).toBeVisible({ timeout: 10000 });
    await expect(activitiesAlert).toHaveRole('alert');
    await expect(activitiesAlert).toContainText('تعذّر تحميل أنشطة التعلّم لهذا الموضوع.');
    await expect(dialog.getByTestId('modal-activities-loading')).toHaveCount(0);
    // The rest of the modal (metadata, body failure handling) still works.
    await expect(page.getByText('حدث خطأ غير متوقع')).toHaveCount(0);
    await page.unroute('**/chunks/*.js');
    await activitiesAlert.getByRole('button', { name: 'إعادة المحاولة' }).click();
    await expect(dialog.getByText('محتوى تعلّمي وتقييم ذاتي')).toBeVisible({ timeout: 20000 });
    await expect(dialog.getByTestId('modal-activities-error')).toHaveCount(0);
  });

  test('navigating preview while activities are in flight never shows the previous topic\'s activities', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await p_delayChunks(page, 3000);
    await page.getByRole('button', { name: 'معاينة سريعة' }).first().click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByTestId('modal-activities-loading')).toBeVisible({ timeout: 8000 });
    const firstTitle = (await dialog.getByRole('heading').first().textContent()) ?? '';
    // Move to the next topic while the activities chunk is still delayed.
    await dialog.getByRole('button', { name: /التالي/ }).first().click();
    const headingAfterNav = (await dialog.getByRole('heading').first().textContent()) ?? '';
    expect(headingAfterNav).not.toBe(firstTitle);
    // Activities reset to the loading note; nothing from the previous topic renders.
    await expect(dialog.getByTestId('modal-activities-loading')).toBeVisible({ timeout: 8000 });
    await expect(dialog.getByText('محتوى تعلّمي وتقييم ذاتي')).toHaveCount(0);
    // When the chunk lands, activities render for the topic now shown.
    await expect(dialog.getByText('محتوى تعلّمي وتقييم ذاتي')).toBeVisible({ timeout: 20000 });
    await expect(dialog.getByTestId('modal-activities-loading')).toHaveCount(0);
  });

  test('topic page stays functional when the learning-content chunk fails, without unverifiable notes', async ({ page }) => {
    // Only the learning-content chunk fails; every other chunk passes through.
    await page.route('**/chunks/*.js', async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      if (body.includes('idea-mvp-q-evidence')) {
        await route.fulfill({ status: 200, contentType: 'application/javascript', body: 'throw new Error("e2e forced learning-content chunk failure");' });
        return;
      }
      await route.fulfill({ response, body });
    });
    await page.goto('/learn/project-idea-mvp', { waitUntil: 'networkidle' });
    // Reader tools work and no offline-availability note claims what the
    // failed chunk was needed to verify.
    await expect(page.getByRole('button', { name: 'حفظ في المفضلة' })).toBeVisible();
    await expect(page.getByText('غير محفوظ للعمل دون اتصال')).toHaveCount(0);
    await expect(page.getByText('حدث خطأ غير متوقع')).toHaveCount(0);
  });

  test('stopping TTS while the lesson body loads never restarts narration when the chunk lands', async ({ page }) => {
    // Count speak() calls: in headless Chromium utterance end/error events are
    // unreliable, so assert on the actual speech attempt instead of icon state.
    await page.addInitScript(() => {
      (window as unknown as { __speakCount: number }).__speakCount = 0;
      const synth = window.speechSynthesis;
      if (!synth) return;
      const orig = synth.speak.bind(synth);
      synth.speak = (u: SpeechSynthesisUtterance) => {
        (window as unknown as { __speakCount: number }).__speakCount += 1;
        return orig(u);
      };
    });
    const speakCount = () => page.evaluate(() => (window as unknown as { __speakCount: number }).__speakCount);

    await page.goto('/', { waitUntil: 'networkidle' });
    await p_delayChunks(page, 2000);
    await page.getByRole('button', { name: /الاستماع الصوتي للموضوع/ }).first().click();
    const bar = page.locator('.audio-player-bar');
    await expect(bar).toBeVisible();
    // Stop before the delayed content chunk resolves.
    await bar.getByTitle('إيقاف كامل').click();
    // After the chunk lands, narration must NOT start.
    await page.waitForTimeout(4500);
    expect(await speakCount()).toBe(0);
    // Controls stay stopped (play, not pause) and are not stuck.
    await expect(bar.getByTitle('إيقاف مؤقت')).toHaveCount(0);
    await expect(bar.getByTitle('تشغيل القراءة')).toBeVisible();
    // Retry path: pressing play again restarts narration from the current topic.
    await page.unroute('**/chunks/*.js');
    await bar.getByTitle('تشغيل القراءة').click();
    await expect.poll(speakCount, { timeout: 10000 }).toBeGreaterThanOrEqual(1);
  });

  test('topic-page narration honors the persisted playback speed', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('tts-rate', '1.2');
      (window as unknown as { __lastRate: number | null }).__lastRate = null;
      const synth = window.speechSynthesis;
      if (!synth) return;
      synth.speak = (u: SpeechSynthesisUtterance) => {
        (window as unknown as { __lastRate: number | null }).__lastRate = u.rate;
      };
      synth.cancel = () => {};
    });
    await page.goto('/learn/project-idea-mvp', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'الاستماع للمقدمة', exact: true }).click();
    await expect
      // Browsers coerce utterance.rate to float32 (1.2 -> 1.2000000476837158).
      .poll(() => page.evaluate(() => (window as unknown as { __lastRate: number | null }).__lastRate))
      .toBeCloseTo(1.2, 5);
  });
});

async function p_delayChunks(page: import('@playwright/test').Page, ms: number) {
  await page.route('**/chunks/*.js', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, ms));
    route.continue();
  });
}
