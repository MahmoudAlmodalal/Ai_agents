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
      callback([{ isIntersecting: true, target }] as IntersectionObserverEntry[], {} as IntersectionObserver);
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
