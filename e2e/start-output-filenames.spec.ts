import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`first project output names remain complete on one line at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/start');
      await page.evaluate(async () => { await document.fonts.ready; });
      const choices = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
      for (const [id, filename] of [
        ['start-idea-route', 'docs/PROJECT_CONTEXT.md'],
        ['start-requirements-route', 'docs/user-flow.md'],
        ['start-design-route', 'docs/FRONTEND_TASKS.md'],
        ['start-working-route', 'qa-evidence.md'],
        ['start-existing-code-route', 'local-deployment.md'],
      ] as const) {
        const output = choices.locator('#' + id).locator('..').locator('p').filter({ hasText: 'أول مخرج:' });
        const file = output.locator('bdi');
        await expect(file).toHaveAttribute('dir', 'ltr');
        await expect(file.locator('code')).toHaveText(filename);
        const measure = await file.locator('code').evaluate(code => {
          const range = document.createRange();
          range.selectNodeContents(code);
          const rectangles = Array.from(range.getClientRects());
          const card = code.closest('p')!.getBoundingClientRect();
          const style = getComputedStyle(code);
          return {
            count: rectangles.length, font: parseFloat(style.fontSize), direction: style.direction,
            fits: rectangles.every(r => r.left >= card.left && r.right <= card.right),
            width: rectangles[0]?.width ?? 0,
          };
        });
        expect(measure.count, filename).toBe(1);
        expect(measure.font, filename).toBeGreaterThanOrEqual(13.5);
        expect(measure.direction).toBe('ltr');
        expect(measure.fits).toBe(true);
        expect(measure.width).toBeGreaterThan(100);
        if (id === 'start-idea-route' || id === 'start-design-route') await output.screenshot({ path: testInfo.outputPath(id + '-320.png') });
      }
      const existing = choices.locator('#start-existing-code-output');
      await expect(existing).toContainText('لم يُنفّذ');
      await expect(choices.getByRole('link', { name: 'افتح قالب أول محاولة تشغيل' })).toHaveAccessibleDescription(/local-deployment.md/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
