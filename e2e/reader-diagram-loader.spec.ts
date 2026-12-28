import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('a lesson exposes source before rendering and lets the keyboard request its preview explicitly', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    // Keep the preview outside automatic observation to exercise the explicit path.
    window.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
      takeRecords() { return []; }
    } as unknown as typeof IntersectionObserver;
  });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  const rendered = diagram.locator('.mermaid-zoombox svg');
  await expect(rendered).toHaveCount(0);
  await expect(diagram.getByRole('button', { name: 'لائم عرض المخطط' })).toBeDisabled();
  const zoom = diagram.getByRole('button', { name: 'تكبير المخطط', exact: true });
  const shrink = diagram.getByRole('button', { name: 'تصغير المخطط', exact: true });
  const reset = diagram.getByRole('button', { name: 'إعادة ضبط المقياس', exact: true });
  await zoom.press('Enter');
  await expect(zoom).toBeFocused();
  await expect(reset).toHaveText('100%');
  await expect(zoom).toHaveAttribute('aria-disabled', 'true');
  await expect(shrink).toHaveAttribute('aria-disabled', 'true');
  await expect(reset).toHaveAttribute('aria-disabled', 'true');
  await expect(zoom).toHaveAccessibleDescription(/التكبير والتصغير بعد ظهور المعاينة/);
  await diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
  await expect(diagram.locator('pre')).toContainText('flowchart');
  await expect(rendered).toHaveCount(0);
  const viewport = diagram.locator('.mermaid-viewport');
  await viewport.getByRole('button', { name: 'اعرض المخطط الآن' }).press('Enter');
  await expect(viewport).toBeFocused();
  await expect(rendered).toBeVisible();
  await expect(diagram.locator('pre')).toContainText('flowchart');
  await expect(zoom).toBeEnabled();
  await zoom.press('Enter');
  await expect(reset).toHaveText('120%');
  await reset.press('Enter');
  await expect(reset).toHaveText('100%');
});

test('a browser without IntersectionObserver still renders the lesson diagram', async ({ page }) => {
  await page.addInitScript(() => { Reflect.deleteProperty(window, 'IntersectionObserver'); });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await expect(diagram.locator('.mermaid-zoombox svg')).toBeVisible();
});

test('a pending perspective cannot download the previous diagram under a new name', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  const viewport = diagram.locator('.mermaid-viewport');
  const svg = viewport.locator('.mermaid-zoombox svg');
  await viewport.scrollIntoViewIfNeeded();
  await expect(svg).toBeVisible({ timeout: 20_000 });
  const oldId = await svg.getAttribute('id');
  const download = diagram.getByRole('button', { name: 'تنزيل كصورة SVG' });
  await expect(download).toBeEnabled();
  // Delay the local snapshot lookup, leaving the new render genuinely pending.
  await page.evaluate(() => {
    const original = CacheStorage.prototype.open;
    let release!: () => void;
    const hold = new Promise<void>((resolve) => { release = resolve; });
    Object.assign(window, { releasePendingDiagram: release });
    CacheStorage.prototype.open = async function (name) {
      await hold;
      return original.call(this, name);
    };
  });
  const sequence = diagram.getByRole('button', { name: 'تسلسل التفاعلات' });
  await sequence.press('Enter');
  await expect(sequence).toHaveAttribute('aria-pressed', 'true');
  await expect(sequence).toBeFocused();
  await expect(viewport).toHaveAttribute('aria-busy', 'true');
  await expect(svg).toHaveCount(0);
  await expect(download).toBeDisabled();
  await expect(download).toHaveAccessibleDescription(/بعد ظهور المعاينة، وكذلك تنزيل الصورة/);
  const inProgressZoom = diagram.getByRole('button', { name: 'تكبير المخطط', exact: true });
  await expect(inProgressZoom).toHaveAttribute('aria-disabled', 'true');
  await inProgressZoom.press('Enter');
  await expect(diagram.getByRole('button', { name: 'إعادة ضبط المقياس', exact: true })).toHaveText('100%');
  await diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
  const codePanel = diagram.locator('pre');
  await expect(codePanel).toContainText('sequenceDiagram');
  const exactSource = await codePanel.textContent();
  const link = diagram.getByRole('link', { name: 'تنزيل مصدر المخطط: user-flow-modeling-sequence.mmd', exact: true });
  await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
  await expect(link).toHaveAccessibleDescription(/تنزيله ما بينتظر معاينة SVG/);
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [source] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
  expect(source.suggestedFilename()).toBe('user-flow-modeling-sequence.mmd');
  expect(readFileSync(await source.path(), 'utf8')).toBe(exactSource);
  await expect(download).toBeDisabled();
  await expect(link).toBeFocused();
  await page.evaluate(() => Reflect.get(window, 'releasePendingDiagram')());
  await expect(svg).toBeVisible();
  await expect(viewport).toHaveAttribute('aria-busy', 'false');
  const newId = await svg.getAttribute('id');
  expect(newId).toContain('-sequence-');
  expect(newId).not.toBe(oldId);
  await expect(download).toBeEnabled();
  const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
  expect(file.suggestedFilename()).toMatch(/sequence-diagram\.svg$/);
  const bytes = readFileSync(await file.path(), 'utf8');
  expect(bytes).toContain(`id="${newId}"`);
  expect(bytes).not.toContain(`id="${oldId}"`);
});

test('late clipboard denial preserves keyboard focus and lets the learner select diagram source explicitly', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText: (text: string) => new Promise<void>((_resolve, reject) => {
          Object.assign(window, {
            attemptedDiagramSource: text,
            rejectDiagramCopy: () => reject(new DOMException('Blocked in test', 'NotAllowedError')),
          });
        }),
      },
    });
  });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await diagram.locator('.mermaid-viewport').scrollIntoViewIfNeeded();
  await expect(diagram.getByRole('button', { name: 'تنزيل كصورة SVG' })).toBeEnabled({ timeout: 20_000 });
  const copy = diagram.getByRole('button', { name: 'نسخ كود Mermaid' });
  const verifyFocus = diagram.getByRole('button', { name: 'إعادة ضبط المقياس' });
  await copy.press('Enter');
  await expect.poll(() => page.evaluate(() => Reflect.get(window, 'attemptedDiagramSource'))).toContain('flowchart');
  await verifyFocus.focus();
  await page.evaluate(() => Reflect.get(window, 'rejectDiagramCopy')());
  const status = diagram.getByRole('status');
  await expect(status).toHaveText('تعذّر النسخ التلقائي. حدّد كود المخطط وانسخه يدويًا.');
  await expect(verifyFocus).toBeFocused();
  const field = diagram.getByRole('textbox', { name: 'كود المخطط للنسخ اليدوي' });
  await expect(field).toHaveValue(await page.evaluate(() => Reflect.get(window, 'attemptedDiagramSource')));
  const select = diagram.getByRole('button', { name: 'تحديد كود المخطط للنسخ' });
  expect((await select.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await select.press('Enter');
  await expect(field).toBeFocused();
  expect(await field.evaluate((area: HTMLTextAreaElement) => [area.selectionStart, area.selectionEnd])).toEqual([0, (await field.inputValue()).length]);
  const selected = 'تعذّر النسخ التلقائي. الكود محدّد لتنسخه يدويًا.';
  const manual = 'تعذّر النسخ التلقائي. حدّد كود المخطط وانسخه يدويًا.';
  const original = await field.inputValue();
  await expect(status).toHaveText(selected);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => field.evaluate((area: HTMLTextAreaElement) => area.selectionEnd - area.selectionStart)).toBe(0);
  await expect(status).toHaveText(manual);
  await expect(field).toHaveValue(original);
  await expect(field).toBeFocused();
  await select.press('Enter');
  await expect(status).toHaveText(selected);
  await expect(field).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(field).not.toBeFocused();
  await expect(status).toHaveText(manual);
  await expect(field).toBeVisible();
  await expect(field).toHaveValue(original);
  await expect(diagram.getByRole('button', { name: 'تنزيل كصورة SVG' })).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a scriptless diagram has native keyboard access to each exact Mermaid source, not dead SVG controls', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/user-flow-modeling#reader-diagram');
    const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
    const fallback = diagram.getByRole('region', { name: 'مصادر المخطط دون JavaScript' });
    await expect(fallback).toBeVisible();
    await expect(diagram.getByRole('button', { name: 'تنزيل كصورة SVG' })).toHaveCount(0);
    await expect(diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' })).toHaveCount(0);
    for (const [id, label, syntax] of [
      ['architecture', 'بنية النظام', 'flowchart'],
      ['flow', 'مسار العمليات', 'flowchart'],
      ['sequence', 'تسلسل التفاعلات', 'sequenceDiagram'],
    ]) {
      await fallback.locator('summary').getByText(`كود ${label}`, { exact: true }).press('Enter');
      const field = fallback.getByRole('textbox', { name: `مصدر ${label}`, exact: true });
      await expect(field).toHaveValue(new RegExp(syntax));
      await expect(field).toHaveAttribute('readonly', '');
      await expect(field).toHaveAttribute('wrap', 'soft');
      await expect.poll(() => field.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(1);
      const link = fallback.getByRole('link', { name: `تنزيل مصدر ${label}`, exact: true });
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(file.suggestedFilename()).toBe(`user-flow-modeling-${id}.mmd`);
      expect(readFileSync(await file.path(), 'utf8')).toBe(await field.inputValue());
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a failed diagram renderer leaves the exact selected source downloadable', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof IntersectionObserver;
  });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await diagram.getByRole('button', { name: 'تسلسل التفاعلات' }).press('Enter');
  await diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
  const source = diagram.locator('pre');
  await expect(source).toContainText('sequenceDiagram');
  const expected = await source.textContent();
  await diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
  await expect(source).toHaveCount(0);
  let downloads = 0;
  page.on('download', () => downloads++);

  // No preview was requested yet. Block its lazy-loaded scripts, not the page.
  await page.route(url => /\/_next\/static\/chunks\/.*\.js$/.test(url.pathname), route => route.abort());
  await diagram.getByRole('button', { name: 'اعرض المخطط الآن' }).press('Enter');
  await expect(diagram.getByRole('status', { name: '' }).filter({ hasText: 'تعذّر عرض الصورة' })).toBeVisible({ timeout: 20_000 });
  const svg = diagram.getByRole('button', { name: 'تنزيل كصورة SVG' });
  await expect(svg).toBeDisabled();
  const read = diagram.getByRole('button', { name: 'اقرأ كود المنظور هنا', exact: true });
  expect((await read.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await read.press('Enter');
  await expect(source).toBeFocused();
  await expect(source).toBeInViewport();
  expect(await source.textContent()).toBe(expected);
  // A repeat visit to the action moves back to the source without toggling it closed.
  await read.press('Enter');
  await expect(source).toBeFocused();
  await expect(svg).toBeDisabled();
  expect(downloads).toBe(0);
  const link = diagram.getByRole('link', { name: 'نزّل مصدر Mermaid بدل الصورة' });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
  expect(file.suggestedFilename()).toBe('user-flow-modeling-sequence.mmd');
  expect(readFileSync(await file.path(), 'utf8')).toBe(expected);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('an unverified old saved SVG cannot appear or download as the currently open source', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} } as unknown as typeof IntersectionObserver;
    const slug = 'user-flow-modeling';
    localStorage.setItem('ai_agents_offline_topic_v1:' + slug, JSON.stringify({
      metadata: { slug, version: '1', contentVersion: 1 },
      topic: { slug },
      contentVersion: 1,
      diagramSnapshots: { sequence: '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="48"><text x="5" y="20">Synthetic old edition A</text></svg>' },
    }));
  });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await diagram.getByRole('button', { name: 'تسلسل التفاعلات' }).press('Enter');
  await diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
  const source = diagram.locator('pre');
  await expect(source).toContainText('sequenceDiagram');
  await expect(source).not.toContainText('Synthetic old edition A');
  const expected = await source.textContent();

  const svg = diagram.getByRole('button', { name: 'تنزيل كصورة SVG' });
  await expect(svg).toBeDisabled();
  await expect(diagram.locator('.mermaid-zoombox svg')).toHaveCount(0);
  await page.route(url => /\/_next\/static\/chunks\/.*\.js$/.test(url.pathname), route => route.abort());
  await diagram.getByRole('button', { name: 'اعرض المخطط الآن' }).press('Enter');
  await expect(diagram.getByText('تعذّر عرض الصورة', { exact: false }).first()).toBeVisible({ timeout: 20_000 });
  await expect(svg).toBeDisabled();
  await expect(diagram.locator('.mermaid-zoombox svg')).toHaveCount(0);
  const link = diagram.getByRole('link', { name: 'نزّل مصدر Mermaid بدل الصورة' });
  const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
  expect(readFileSync(await file.path(), 'utf8')).toBe(expected);
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ai_agents_offline_topic_v1:user-flow-modeling'))).toContain('Synthetic old edition A');
});

test('wrapping makes diagram source readable at 320px without changing manual selection bytes', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new DOMException('Blocked', 'NotAllowedError')) },
    });
  });
  await page.goto('/learn/user-flow-modeling#reader-diagram');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  await diagram.locator('.mermaid-viewport').scrollIntoViewIfNeeded();
  await expect(diagram.getByRole('button', { name: 'تنزيل كصورة SVG' })).toBeEnabled({ timeout: 20_000 });
  await diagram.getByRole('button', { name: 'تسلسل التفاعلات' }).press('Enter');
  await diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
  const wrap = diagram.getByRole('button', { name: 'لفّ سطور كود المخطط' });
  const code = diagram.locator('pre[aria-label="عرض كود المخطط"]');
  const overflow = (element: HTMLElement) => element.scrollWidth - element.clientWidth;
  await expect(code).toContainText('sequenceDiagram');
  const exact = await code.textContent();
  await expect(wrap).toHaveAttribute('aria-pressed', 'true');
  expect((await wrap.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await expect.poll(() => code.evaluate(overflow)).toBeLessThanOrEqual(1);
  await wrap.press('Enter');
  await expect(wrap).toBeFocused();
  await expect(wrap).toHaveAttribute('aria-pressed', 'false');
  await expect.poll(() => code.evaluate(overflow)).toBeGreaterThan(10);
  expect(await code.textContent()).toBe(exact);

  await diagram.getByRole('button', { name: 'نسخ من لوحة الكود' }).press('Enter');
  const field = diagram.getByRole('textbox', { name: 'كود المخطط للنسخ اليدوي' });
  await expect(field).toHaveAttribute('wrap', 'off');
  await expect(field).toHaveValue(exact!);
  await expect(field).toBeFocused();
  await wrap.press('Enter');
  await expect(wrap).toHaveAttribute('aria-pressed', 'true');
  await expect(field).toHaveAttribute('wrap', 'soft');
  await expect(field).toHaveValue(exact!);
  await expect.poll(() => field.evaluate(overflow)).toBeLessThanOrEqual(1);
  await diagram.getByRole('button', { name: 'تحديد كود المخطط للنسخ' }).press('Enter');
  expect(await field.evaluate((area: HTMLTextAreaElement) => area.value.slice(area.selectionStart, area.selectionEnd))).toBe(exact);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('both ends of a zoomed diagram remain reachable inside the canvas at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/learn/user-flow-modeling#reader-diagram');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  const canvas = diagram.getByRole('region', { name: 'معاينة المخطط', exact: true });
  const svg = canvas.locator('.mermaid-zoombox > svg');
  await canvas.scrollIntoViewIfNeeded();
  await expect(svg).toBeVisible({ timeout: 20_000 });
  const initialWidth = (await svg.boundingBox())!.width;
  const zoom = diagram.getByRole('button', { name: 'تكبير المخطط' });
  for (let i = 0; i < 5; i++) await zoom.press('Enter');
  await expect(diagram.getByRole('button', { name: 'إعادة ضبط المقياس' })).toHaveText('200%');
  await expect.poll(async () => (await svg.boundingBox())?.width ?? 0).toBeGreaterThan(initialWidth * 1.9);
  await expect(canvas).toHaveAttribute('tabindex', '0');
  await expect(canvas).toHaveAccessibleDescription(/استخدم الأسهم/);
  await canvas.focus();
  await expect(canvas).toBeFocused();
  const bounds = () => canvas.evaluate(node => {
    const outer = node.getBoundingClientRect();
    const graph = node.querySelector('svg')!.getBoundingClientRect();
    return { left: graph.left - outer.left, right: graph.right - outer.right, offset: node.scrollLeft };
  });
  const start = await bounds();
  expect(start.left).toBeGreaterThanOrEqual(-1);
  expect(start.right).toBeGreaterThan(0);
  await page.keyboard.press('ArrowRight');
  await expect.poll(async () => (await bounds()).offset).toBeGreaterThan(0);
  await canvas.evaluate(node => { node.scrollLeft = node.scrollWidth; });
  expect((await bounds()).right).toBeLessThanOrEqual(1);
  await expect(canvas).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await diagram.getByRole('button', { name: 'إعادة ضبط المقياس' }).press('Enter');
  await expect(diagram.getByRole('button', { name: 'إعادة ضبط المقياس' })).toHaveText('100%');
  await expect.poll(async () => (await svg.boundingBox())?.width ?? 0).toBeCloseTo(initialWidth, 0);
});

test('scrolling a diagram with arrow keys does not switch the preview to another lesson', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const searchToggle=page.getByRole('button', { name: 'البحث', exact: true });
  await expect(searchToggle).toHaveAttribute('aria-keyshortcuts','Alt+/');
  await searchToggle.press('Enter');
  await page.getByRole('searchbox', { name: 'ابحث في المواضيع', exact: true }).fill('درس ٨');
  const opener = page.locator('article.topic-card').filter({ has: page.locator('a[data-catalog-result="user-flow-modeling:read"]') })
    .getByRole('button', { name: 'معاينة سريعة' });
  await opener.press('Enter');
  const dialog = page.getByRole('dialog', { name: /User Flow/ });
  const canvas = dialog.getByRole('region', { name: 'معاينة المخطط', exact: true });
  await expect(canvas.locator('svg')).toBeVisible({ timeout: 20_000 });
  await dialog.getByRole('button', { name: 'تكبير المخطط' }).press('Enter');
  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => canvas.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  await expect(canvas).toBeFocused();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

for (const javaScriptEnabled of [true, false]) {
  test(`diagram and application steps link in both directions (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/user-flow-modeling';
      await page.goto(route + '#reader-diagram');
      const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي', exact: true });
      const apply = diagram.getByRole('link', { name: 'افتح خطوات تطبيق المخطط', exact: true });
      await expect(apply).toHaveAccessibleDescription(/راجع قرارًا أو علاقة في مخططك/);
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await apply.press('Enter');
      await expect(page).toHaveURL(route + '#reader-steps');
      const steps = page.getByRole('region', { name: 'خطوات التطبيق على مشروعك', exact: true });
      await expect(steps.getByRole('heading')).toBeFocused();
      await expect(steps.getByRole('list')).toContainText('docs/user-flow.md');
      const back = steps.getByRole('link', { name: 'ارجع لمعاينة المخطط', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(route + '#reader-diagram');
      await expect(diagram.getByRole('heading')).toBeFocused();
      await expect(diagram.getByRole('heading')).toBeInViewport();
      expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:user-flow-modeling'))).toBeNull();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a touch user can fit both diagram edges at 320px and return to the original scale', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/user-flow-modeling#reader-diagram');
    const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
    const canvas = diagram.getByRole('region', { name: 'معاينة المخطط', exact: true });
    const fit = diagram.getByRole('button', { name: 'لائم عرض المخطط' });
    const reset = diagram.getByRole('button', { name: 'إعادة ضبط المقياس' });
    await canvas.scrollIntoViewIfNeeded();
    await expect(fit).toBeEnabled({ timeout: 20_000 });
    await expect(fit).toHaveAccessibleDescription(/طرفي الرسم.*الارتفاع قد يحتاج تمريرًا/);
    expect((await fit.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const metrics = () => canvas.evaluate(el => {
      const viewport = el.getBoundingClientRect();
      const svg = el.querySelector('.mermaid-zoombox > svg')!.getBoundingClientRect();
      return { width: svg.width, left: svg.left - viewport.left, right: viewport.right - svg.right, overflow: el.scrollWidth - el.clientWidth };
    });
    const original = await metrics();
    expect(original.overflow).toBeGreaterThan(20);
    await fit.tap();
    await expect.poll(async () => (await metrics()).overflow).toBeLessThanOrEqual(1);
    const fitted = await metrics();
    expect(fitted.width).toBeLessThan(original.width);
    expect(fitted.left).toBeGreaterThanOrEqual(0);
    expect(fitted.right).toBeGreaterThanOrEqual(0);
    await expect(reset).toHaveAccessibleDescription(/المقياس الحالي: [0-9]+ بالمئة/);
    await reset.tap();
    await expect(reset).toHaveText('100%');
    await expect.poll(async () => (await metrics()).width).toBeCloseTo(original.width, 0);
    await fit.press('Enter');
    await expect(fit).toBeFocused();
    await expect.poll(async () => (await metrics()).overflow).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('one diagram clipboard write at a time keeps the chosen perspective exact', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const attempts: string[] = [];
    Reflect.set(window, '__diagramCopyAttempts', attempts);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText(text: string) {
        attempts.push(text);
        if (attempts.length === 1) return new Promise<void>(resolve => {
          Reflect.set(window, '__completeDiagramCopy', () => {
            Reflect.set(window, '__lastDiagramClipboard', text);
            resolve();
          });
        });
        Reflect.set(window, '__lastDiagramClipboard', text);
        return Promise.resolve();
      },
    } });
  });
  await page.goto('/learn/user-flow-modeling');
  const diagram = page.getByRole('region', { name: 'المخطط الهندسي التفاعلي' });
  const toolbarCopy = diagram.getByRole('button', { name: 'نسخ كود Mermaid', exact: true });
  const panelCopy = diagram.getByRole('button', { name: 'نسخ من لوحة الكود', exact: true });
  const feedback = diagram.getByRole('status').filter({ hasText: /نسخ كود المخطط|بانتظار الحافظة/ });
  const read = (key: string) => page.evaluate(name => Reflect.get(window, name), key);
  await diagram.getByRole('button', { name: 'عرض / إخفاء كود Mermaid' }).press('Enter');
  const original = await diagram.locator('pre[aria-label="عرض كود المخطط"]').textContent();
  await toolbarCopy.press('Enter');
  await expect(toolbarCopy).toBeFocused();
  await diagram.getByRole('button', { name: 'تسلسل التفاعلات' }).press('Enter');
  await expect(diagram.locator('pre')).toContainText('sequenceDiagram');
  const current = await diagram.locator('pre').textContent();
  expect(current).not.toBe(original);
  await panelCopy.press('Enter');
  await toolbarCopy.press('Enter');
  expect(await read('__diagramCopyAttempts')).toEqual([original]);
  await expect(toolbarCopy).toHaveAttribute('aria-disabled', 'true');
  await expect(panelCopy).toHaveAttribute('aria-disabled', 'true');
  await expect(feedback).toContainText('بانتظار الحافظة');
  await expect(diagram.locator('a[download]')).toHaveAttribute('download', 'user-flow-modeling-sequence.mmd');
  await page.evaluate(() => Reflect.get(window, '__completeDiagramCopy')());
  await expect(panelCopy).toBeEnabled();
  await expect(diagram.getByText('تم نسخ كود المخطط.', { exact: true })).toHaveCount(0);
  await panelCopy.press('Enter');
  await expect(feedback).toHaveText('تم نسخ كود المخطط.');
  expect(await read('__diagramCopyAttempts')).toEqual([original, current]);
  expect(await read('__lastDiagramClipboard')).toBe(current);
  await expect(panelCopy).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
