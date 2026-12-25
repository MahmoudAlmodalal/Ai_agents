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

for (const [id, filename, firstLine] of [['use-case','use-case.puml','@startuml'], ['erd','erd.dbml','Table users']] as const) {
  test(`native external diagram source and download work before scripts (${id})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/diagram-lab#diagram-' + id);
      const card = page.locator('article#diagram-' + id);
      const sourceLink = card.getByText('اقرأ مصدر المخطط بدون JavaScript', { exact: true });
      await expect(sourceLink).toBeVisible();
      expect((await sourceLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await sourceLink.press('Enter');
      const source = card.getByLabel('مصدر المخطط للقراءة', { exact: true });
      await expect(source).toContainText(firstLine);
      await page.keyboard.press('Tab');
      await expect(source).toBeFocused();
      const download = card.getByRole('link', { name: 'نزّل نفس المصدر' });
      const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
      expect(file.suggestedFilename()).toBe(filename);
      expect(await readFile(await file.path(), 'utf8')).toBe(await source.textContent());
      await expect(card.getByRole('tab', { name: /كود المصدر/ })).toBeDisabled();
      await expect(card.getByRole('button', { name: 'معاينة كود المصدر' })).toBeDisabled();
      await expect(card.getByRole('button', { name: /^نسخ كود/ })).toBeDisabled();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('external diagram reading opened before hydration remains focused and open', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let unblock!: () => void;
  let intercepted = false;
  const gate = new Promise<void>(resolve => { unblock = resolve; });
  await page.route(url => /\/_next\/static\/chunks\/app\/learn\/diagram-lab\/page-[^/]+\.js$/.test(url.pathname), async route => {
    intercepted = true;
    await gate;
    await route.continue();
  });
  try {
    await page.goto('/learn/diagram-lab#diagram-erd', { waitUntil: 'commit' });
    await expect.poll(() => intercepted).toBe(true);
    const card = page.locator('article#diagram-erd');
    const disclosure = card.getByText('اقرأ مصدر المخطط بدون JavaScript', { exact: true });
    await disclosure.press('Enter');
    const source = card.getByLabel('مصدر المخطط للقراءة', { exact: true });
    await expect(source).toContainText('Table users');
    await source.focus();
    const before = await source.textContent();
    unblock();
    await expect(card.getByRole('tab', { name: /كود المصدر/ })).toBeEnabled();
    await expect(disclosure.locator('..')).toHaveAttribute('open', '');
    await expect(source).toBeFocused();
    expect(await source.textContent()).toBe(before);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { unblock(); }
});

test('external engine controls have full touch targets and the simulation is explicitly not a run', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/diagram-lab#diagram-erd');
  for (const id of ['use-case', 'erd']) {
    const card = page.locator('article#diagram-' + id);
    const sourceTab = card.getByRole('tab', { name: /كود المصدر/ });
    const preview = card.getByRole('tab', { name: /المحرر المعتمد/ });
    const panel = card.getByRole('tabpanel', { name: /المحرر المعتمد/ });
    const showSource = panel.getByRole('button', { name: 'معاينة كود المصدر' });
    const editor = panel.getByRole('link', { name: /فتح في/ });
    await expect(showSource).toBeEnabled();
    for (const control of [showSource, editor]) {
      const box = (await control.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.width).toBeGreaterThanOrEqual(44);
      await control.focus();
      expect(await control.evaluate(el => getComputedStyle(el).outlineStyle)).not.toBe('none');
    }
    await showSource.press('Enter');
    await expect(sourceTab).toBeFocused();
    await expect(sourceTab).toHaveAttribute('aria-selected', 'true');
    const boundary = card.getByRole('tab', { name: /حدود المحرك/ });
    await boundary.press('Enter');
    const boundaryPanel = card.getByRole('tabpanel', { name: /حدود المحرك/ });
    const toggle = boundaryPanel.getByRole('button', { name: 'عرض الخطأ الصياغي' });
    expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    const target = boundaryPanel.locator('[id=' + JSON.stringify(await toggle.getAttribute('aria-controls')) + ']');
    await expect(target).toBeHidden();
    await expect(boundaryPanel).toContainText('هذه رسالة تمثيلية، لم نشغّل محرك Mermaid عليها');
    await toggle.press('Enter');
    const hide = boundaryPanel.getByRole('button', { name: 'إخفاء رسالة الخطأ' });
    await expect(hide).toBeFocused();
    await expect(hide).toHaveAttribute('aria-expanded', 'true');
    await expect(target).toContainText('Simulation only — no engine execution');
    await expect(card.locator('svg[id^="mermaid-"]')).toHaveCount(0);
    if (id === 'erd') {
      await card.getByRole('button', { name: 'Mermaid', exact: true }).press('Enter');
      await expect(boundaryPanel).toContainText('وليس الصيغة البديلة المعروضة حاليًا');
      await expect(target).toContainText('Table users');
    }
    await hide.press('Enter');
    await expect(target).toBeHidden();
    await expect(toggle).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  }
});
