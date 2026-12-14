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
