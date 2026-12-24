import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('the lab opens the exact source if the preview engine cannot load', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const callbacks = new Map<Element, IntersectionObserverCallback>();
    class ControlledObserver {
      constructor(private readonly callback: IntersectionObserverCallback) {}
      observe(target: Element) { callbacks.set(target, this.callback); }
      disconnect() {
        for (const [target, callback] of callbacks) if (callback === this.callback) callbacks.delete(target);
      }
      unobserve(target: Element) { callbacks.delete(target); }
    }
    Reflect.set(window, 'IntersectionObserver', ControlledObserver);
    Reflect.set(window, 'enterDiagramPreview', (id: string) => {
      const target = document.getElementById(id);
      const callback = target && callbacks.get(target);
      if (!target || !callback) return false;
      const rect = target.getBoundingClientRect();
      callback([{
        isIntersecting: true, target, boundingClientRect: rect,
        intersectionRect: rect, intersectionRatio: 1, rootBounds: null,
        time: performance.now(),
      }], {} as IntersectionObserver);
      return true;
    });
  });
  await page.goto('/learn/diagram-lab#diagram-user-flow');
  const card = page.locator('article#diagram-user-flow');
  const liveTab = card.getByRole('tab', { name: /المعاينة البصرية/ });
  const codeTab = card.getByRole('tab', { name: /كود المصدر/ });
  const download = card.getByRole('link', { name: 'تنزيل مصدر User Flow بصيغة Mermaid', exact: true });
  await expect(download).toHaveAttribute('href', /^blob:/);
  await codeTab.press('Enter');
  const code = card.getByRole('tabpanel', { name: /كود المصدر/ }).locator('pre code');
  await expect(code).toContainText('flowchart TD');
  const expected = await code.textContent();
  await liveTab.press('Enter');
  const preview = card.getByRole('tabpanel', { name: /المعاينة البصرية/ });
  const id = (await preview.getAttribute('id'))!;
  await page.route(url => /\/_next\/static\/chunks\/.*\.js$/.test(url.pathname), route => route.abort());
  await expect.poll(() => page.evaluate(id => Reflect.get(window, 'enterDiagramPreview')(id), id)).toBe(true);
  await expect(preview.getByText('تعذّرت معاينة مخطط Mermaid. كود المصدر ما تغيّر.', { exact: true })).toBeVisible({ timeout: 20000 });
  await expect(card.getByTestId('diagram-preview-readiness')).toHaveText('المعاينة المحلية تعذّرت؛ المصدر متاح.');
  await expect(preview.getByRole('button', { name: 'تكبير المخطط', exact: true })).toBeDisabled();
  const fallback = preview.getByRole('button', { name: 'افتح كود المصدر بدل المعاينة', exact: true });
  expect((await fallback.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await fallback.press('Enter');
  await expect(codeTab).toBeFocused();
  await expect(codeTab).toHaveAttribute('aria-selected', 'true');
  expect(await code.textContent()).toBe(expected);
  const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
  expect(file.suggestedFilename()).toBe('user-flow.mmd');
  expect(await readFile(await file.path(), 'utf8')).toBe(expected);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test.describe('native lab source without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

  test('a learner can read and download the exact default source', async ({ page }) => {
    await page.goto('/learn/diagram-lab#diagram-user-flow');
    const card = page.locator('article#diagram-user-flow');
    const disclosure = card.getByText('اقرأ مصدر المخطط بدون JavaScript', { exact: true });
    expect((await disclosure.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await disclosure.press('Enter');
    await expect(disclosure).toBeFocused();
    const source = card.getByLabel('مصدر المخطط للقراءة', { exact: true });
    await expect(source).toContainText('flowchart TD');
    await page.keyboard.press('Tab');
    await expect(source).toBeFocused();
    const link = card.getByRole('link', { name: 'نزّل نفس المصدر', exact: true });
    const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(file.suggestedFilename()).toBe('user-flow.mmd');
    expect(await readFile(await file.path(), 'utf8')).toBe(await source.textContent());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
});


test('an identical diagram pair offers a keyboard jump to change only the second diagram', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto('/learn/diagram-lab#compare-state-erd');
  const first = page.getByRole('combobox', { name: 'المخطط الأول:', exact: true });
  const second = page.getByRole('combobox', { name: 'المخطط الثاني:', exact: true });
  const recovery = page.getByRole('button', { name: 'انتقل لاختيار مخطط ثانٍ مختلف', exact: true });
  const swap = page.getByRole('button', { name: 'بدّل ترتيب المخططين', exact: true });
  await expect(first).toHaveValue('state');
  await expect(second).toHaveValue('erd');
  await expect(recovery).toHaveCount(0);
  await second.selectOption('state');
  await expect(swap).toBeDisabled();
  await expect(recovery).toHaveAttribute('aria-controls', 'select-diagram-b');
  expect((await recovery.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const before = page.url();
  await recovery.press('Enter');
  await expect(second).toBeFocused();
  await expect(second).toBeInViewport();
  await expect(first).toHaveValue('state');
  await expect(second).toHaveValue('state');
  await expect(page).toHaveURL(before);
  await second.selectOption('erd');
  await expect(second).toBeFocused();
  await expect(first).toHaveValue('state');
  await expect(recovery).toHaveCount(0);
  await expect(swap).toBeEnabled();
  await expect(page.getByRole('link', { name: 'افتح تمرين طلب الاستعارة في دليل المخططات' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
