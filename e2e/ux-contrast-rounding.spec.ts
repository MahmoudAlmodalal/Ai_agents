import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/ui-ux-pro-max-review';
const id = 'ux-contrast-rounding-proof';
const title = 'تجربة: النتيجتان 4.5 في التقرير، هل نجح الاثنان؟';
const output = ['A 4.5 4.4781 FAIL', 'B 4.5 4.5422 PASS', 'C 3.9 3.9304 FAIL', 'D 12.0 12.0243 PASS'];
const linear = (n: number) => {
  const fraction = n / 255;
  return fraction <= 0.04045 ? fraction / 12.92 : ((fraction + .055) / 1.055) ** 2.4;
};
const lum = (css: string) => css.match(/\d+/g)!.slice(0, 3).map(Number).map(linear)
  .reduce((total, n, i) => total + n * [0.2126, 0.7152, 0.0722][i], 0);

for (const javaScriptEnabled of [true, false]) {
  test(`actual sample contrast and runnable source match the precise decisions (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading', { name: title })).toBeFocused();
      const answers = example.locator('details');
      await expect(answers).not.toHaveAttribute('open', '');
      const summary = answers.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      const samples = example.locator('[data-ux-contrast-sample]');
      await expect(samples).toHaveCount(4);
      const results = [];
      for (const swatch of await samples.all()) {
        await expect(swatch).toHaveAttribute('aria-hidden', 'true');
        const css = await swatch.evaluate(element => {
          const style = getComputedStyle(element);
          return { color: style.color, bg: style.backgroundColor, font: style.fontSize, weight: style.fontWeight, id: element.getAttribute('data-ux-contrast-sample') };
        });
        expect(css.font).toBe('16px');
        expect(css.weight).toBe('400');
        const [a, b] = [lum(css.color), lum(css.bg)].sort((x, y) => y - x);
        const ratio = (a + .05) / (b + .05);
        const verdict = ratio >= 4.5 ? 'PASS' : 'FAIL';
        const row = answers.locator('li').nth(results.length);
        await expect(row).toContainText(ratio.toFixed(4) + ':1');
        if (css.id === 'A' || css.id === 'B') await expect(row).toContainText('4.5');
        results.push(`${css.id} ${ratio.toFixed(1)} ${ratio.toFixed(4)} ${verdict}`);
      }
      expect(results).toEqual(output);
      const source = await example.locator('pre code').textContent();
      expect(source).not.toBeNull();
      const run = spawnSync(process.execPath, ['--input-type=module', '-e', source!], { encoding: 'utf8', timeout: 5000 });
      expect(run.status, run.stderr).toBe(0);
      expect(run.stdout.trim().split('\n')).toEqual(output);
      await expect(example.getByRole('link', { name: /مرجع W3C/ })).toHaveAttribute('href', 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html');
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page).toHaveURL(route + '#reader-example-index-link-' + id);
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
