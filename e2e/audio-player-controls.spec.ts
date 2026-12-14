import { expect, test } from '@playwright/test';

for (const width of [320, 360]) {
  test(`audio controls stay touch-sized and preserve playback focus at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await page.addInitScript(() => {
      let speaking = false;
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
        get speaking() { return speaking; },
        speak() { speaking = true; },
        cancel() { speaking = false; },
        pause() {},
        resume() {},
      } });
    });
    await page.goto('/');
    await page.getByRole('button', { name: 'القارئ الصوتي', exact: true }).press('Enter');
    const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
    await expect(player).toBeVisible();
    const speed = player.getByRole('combobox', { name: 'سرعة القراءة' });
    for (const button of [...await player.getByRole('button').all(), speed]) {
      const size = (await button.boundingBox())!;
      expect(Math.round(size.width * 64) / 64).toBeGreaterThanOrEqual(44);
      expect(Math.round(size.height * 64) / 64).toBeGreaterThanOrEqual(44);
      expect(size.x).toBeGreaterThanOrEqual(0);
      expect(size.x + size.width).toBeLessThanOrEqual(width);
    }
    const pause = player.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
    await pause.press('Enter');
    const resume = player.getByRole('button', { name: 'استئناف القراءة', exact: true });
    await expect(resume).toBeFocused();
    await expect(resume).toBeInViewport();
    await resume.press('Enter');
    await expect(pause).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(player.getByRole('button', { name: 'إيقاف كامل', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(player.getByRole('button', { name: 'الموضوع التالي', exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(speed).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await player.getByRole('button', { name: 'إغلاق المشغل', exact: true }).press('Enter');
    await expect(player).toHaveCount(0);
  });
}

test('changing audio speed uses the selected rate and does not resume paused speech', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => {
    const utterances: SpeechSynthesisUtterance[] = [];
    let speaking = false;
    (window as Window & { audioRates?: () => number[] }).audioRates = () => utterances.map(item => item.rate);
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
      get speaking() { return speaking; },
      speak(item: SpeechSynthesisUtterance) { utterances.push(item); speaking = true; },
      cancel() {
        speaking = false;
        const cancelled = utterances.at(-1);
        if (cancelled) setTimeout(() => cancelled.dispatchEvent(new Event('end')), 0);
      },
      pause() {},
      resume() {},
    } });
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'القارئ الصوتي', exact: true }).press('Enter');
  const player = page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' });
  const speed = player.getByRole('combobox', { name: 'سرعة القراءة' });
  const rates = () => page.evaluate(() => (window as Window & { audioRates: () => number[] }).audioRates());
  await speed.selectOption('1.5');
  expect(await rates()).toEqual([1, 1.5]);
  const pause = player.getByRole('button', { name: 'إيقاف مؤقت', exact: true });
  await pause.press('Enter');
  await speed.selectOption('0.8');
  const resume = player.getByRole('button', { name: 'استئناف القراءة' });
  await expect(resume).toBeVisible();
  expect(await rates()).toEqual([1, 1.5]);
  await resume.press('Enter');
  expect(await rates()).toEqual([1, 1.5, expect.closeTo(0.8)]);
  await expect(pause).toBeFocused();
});

test('unavailable speech is explained without falsely pressing the catalog toggle', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.addInitScript(() => Reflect.deleteProperty(window, 'speechSynthesis'));
  await page.goto('/');
  const opener = page.getByRole('button', { name: 'القارئ الصوتي', exact: true });
  await expect(opener).toHaveAttribute('aria-pressed', 'false');
  await opener.press('Enter');
  await expect(opener).toBeFocused();
  await expect(opener).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('complementary', { name: 'مشغل القراءة الصوتية الذكية' })).toHaveCount(0);
  const toast = page.getByRole('status').filter({ hasText: 'القراءة الصوتية غير متاحة في هذا المتصفح. تقدر تفتح الدرس وتقرأ النص.' });
  await expect(toast).toBeVisible();
  const dismiss = toast.getByRole('button', { name: 'إغلاق التنبيه' });
  for (const control of [toast, dismiss]) {
    const box = (await control.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  }
  const closeSize = (await dismiss.boundingBox())!;
  expect(closeSize.width).toBeGreaterThanOrEqual(44);
  expect(closeSize.height).toBeGreaterThanOrEqual(44);
  await dismiss.press('Enter');
  await expect(toast).toHaveCount(0);
  await page.getByRole('link', { name: 'ابدأ بالموضوع الأول', exact: true }).press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
