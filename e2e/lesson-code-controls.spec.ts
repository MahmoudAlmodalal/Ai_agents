import { expect, test } from '@playwright/test';

const samples = [
  ['agent-skills', 'نسخ قالب الـ Brief'],
  ['conceptual-domain-model', 'نسخ كود النموذج المفاهيمي'],
  ['use-case-diagram', 'نسخ كود حالات الاستخدام'],
  ['backend-architecture-api-contracts', 'نسخ مثال استجابة API دون محتوى'],
  ['frontend-backend-integration', 'نسخ ورقة مطابقة عقد API'],
] as const;

for (const [slug, copyLabel] of samples) {
  test('touch and keyboard can reach the code controls at 320px: ' + slug, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: async () => { throw new Error('Blocked'); } },
      });
    });
    await page.goto('/learn/' + slug);
    const copy = page.getByRole('button', { name: copyLabel, exact: true, includeHidden: true });
    await expect(copy).toBeVisible();
    const block = copy.locator('xpath=ancestor::div[contains(@class,"code-container")][1]');
    const rect = await copy.boundingBox();
    const box = await block.boundingBox();
    expect(rect?.height).toBeGreaterThanOrEqual(44);
    expect(rect?.width).toBeGreaterThanOrEqual(44);
    expect(rect!.x).toBeGreaterThanOrEqual(box!.x);
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(Math.min(320, box!.x + box!.width));
    await copy.press('Enter');
    await expect(copy).toBeFocused();
    await expect(copy).toHaveCSS('outline-width', '2px');
    await expect(copy).not.toHaveClass(/copied/);
    const select = block.locator('button.manual-code-select');
    await expect(select).toBeVisible();
    expect((await select.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await select.press('Enter');
    const code = await block.locator('pre code').textContent();
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(code);
    const close = block.getByRole('button', { name: /^إغلاق مساعدة نسخ الكود: المقطع / });
    expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await close.press('Escape');
    await expect(copy).toBeFocused();
    await expect(copy).toBeInViewport();
    await expect(close).toHaveCount(0);
    expect(await block.locator('pre code').textContent()).toBe(code);
    await copy.press('Enter');
    await close.press('Enter');
    await expect(copy).toBeFocused();
    await expect(select).toHaveCount(0);
    await copy.press('Enter');
    await expect(select).toBeVisible();

    await page.emulateMedia({ media: 'print' });
    await expect(block.locator('pre code')).toBeVisible();
    await expect(copy).toBeHidden();
    await expect(select).toBeHidden();
  });
}

test('two authored examples do not race to replace the clipboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const writes: string[] = [];
    Reflect.set(window, 'authoredWrites', writes);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: (text: string) => {
      writes.push(text);
      if (writes.length === 1) return new Promise<void>(resolve => Reflect.set(window, 'resolveAuthoredCopy', resolve));
      return Promise.resolve();
    } } });
  });
  await page.goto('/learn/backend-architecture-api-contracts#reader-explanation');
  const source = page.locator('.topic-authored-html[data-code-copy-ready]');
  const controls = source.locator('button.copy-btn');
  await expect(controls.first()).toBeVisible();
  expect(await controls.count()).toBeGreaterThan(1);
  const first = controls.nth(0);
  const second = controls.nth(1);
  const firstText = await first.locator('xpath=ancestor::div[contains(@class,"code-container")][1]').locator('pre code').textContent();
  const secondText = await second.locator('xpath=ancestor::div[contains(@class,"code-container")][1]').locator('pre code').textContent();
  expect(firstText).not.toBe(secondText);
  const status = page.getByRole('status', { name: 'حالة نسخ كود الدرس', exact: true });
  await first.press('Enter');
  await expect(status).toContainText('بانتظار استجابة الحافظة');
  await expect(first).toBeFocused();
  for (const button of [first, second]) await expect(button).toHaveAttribute('aria-disabled', 'true');
  await second.focus();
  await page.keyboard.press('Enter');
  await expect(second).toBeFocused();
  expect(await page.evaluate(() => Reflect.get(window, 'authoredWrites'))).toEqual([firstText]);
  await page.evaluate(() => Reflect.get(window, 'resolveAuthoredCopy')());
  await expect(first).toHaveClass(/copied/);
  await expect(second).toBeEnabled();
  await expect(second).toBeFocused();
  await expect(status).toBeEmpty();
  await page.keyboard.press('Enter');
  await expect(second).toHaveClass(/copied/);
  expect(await page.evaluate(() => Reflect.get(window, 'authoredWrites'))).toEqual([firstText, secondText]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('copy fallback stays above a long local lab and is reachable before scrolling its code', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('Blocked'); } },
    });
  });
  await page.goto('/learn/postgresql-database-setup#migration-unique-local-lab');
  const copy = page.getByRole('button', { name: 'نسخ مختبر ترحيل القيد الفريد', exact: true });
  const block = copy.locator('xpath=ancestor::div[contains(@class,"code-container")][1]');
  const pre = block.locator('pre');
  const original = await pre.locator('code').textContent();
  const toggle = block.getByRole('button', { name: /^لفّ السطور:/ });
  await expect(toggle).toBeVisible();
  expect((await pre.boundingBox())!.height).toBeGreaterThan(800);
  await copy.scrollIntoViewIfNeeded();
  await copy.press('Enter');
  await expect(copy).toBeFocused();
  const panel = block.locator('.manual-code-copy');
  const select = panel.getByRole('button', { name: 'تحديد الكود للنسخ' });
  await expect(panel).toBeVisible();
  expect((await panel.boundingBox())!.y + (await panel.boundingBox())!.height)
    .toBeLessThanOrEqual((await pre.boundingBox())!.y + 1);
  await page.keyboard.press('Tab');
  await expect(toggle).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(select).toBeFocused();
  await expect(select).toBeInViewport();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(original);
  await page.keyboard.press('Tab');
  const close = panel.getByRole('button', { name: 'إغلاق مساعدة نسخ الكود' });
  await expect(close).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(copy).toBeFocused();
  await expect(copy).toBeInViewport();
  await expect(panel).toHaveCount(0);
  expect(await pre.locator('code').textContent()).toBe(original);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('four denied clipboard panels identify their own file and close independently at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async () => { throw new Error('Blocked'); } },
    });
  });
  await page.goto('/learn/nextjs-app-router#next-navigation-state-example');
  const example = page.locator('#next-navigation-state-example').locator('..');
  const blocks = example.locator('.code-container');
  const files = ['app/layout-lab/Counter.jsx', 'app/layout-lab/layout.jsx', 'app/layout-lab/one/page.jsx', 'app/layout-lab/two/page.jsx'];
  await expect(blocks).toHaveCount(files.length);
  const contexts: string[] = [];
  for (const [i, filename] of files.entries()) {
    const block = blocks.nth(i);
    const copy = block.locator('button.copy-btn');
    await expect(block.locator('.code-lang')).toHaveText(filename);
    const position = await block.evaluate(node => Array.from(node.closest('.topic-authored-html')!.querySelectorAll('.code-container')).indexOf(node) + 1);
    const context = `المقطع ${position} · ${filename}`;
    contexts.push(context);
    await copy.press('Enter');
    await expect(copy).toBeFocused();
    await expect(copy).not.toHaveClass(/copied/);
    const panel = page.getByRole('group', { name: 'مساعدة نسخ الكود: ' + context, exact: true });
    await expect(panel).toBeVisible();
    await expect(panel.locator('bdi')).toHaveText(filename);
    const select = panel.getByRole('button', { name: 'تحديد الكود للنسخ: ' + context, exact: true });
    const close = panel.getByRole('button', { name: 'إغلاق مساعدة نسخ الكود: ' + context, exact: true });
    for (const control of [select, close]) {
      const box = (await control.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(44);
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(320);
    }
  }
  expect(new Set(contexts).size).toBe(4);
  await expect(example.locator('.manual-code-copy')).toHaveCount(4);
  for (const i of [3, 1, 0, 2]) {
    const context = contexts[i];
    const panel = page.getByRole('group', { name: 'مساعدة نسخ الكود: ' + context, exact: true });
    const select = panel.getByRole('button', { name: 'تحديد الكود للنسخ: ' + context, exact: true });
    const expected = await blocks.nth(i).locator('pre code').textContent();
    await select.press('Enter');
    expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(expected);
    await page.keyboard.press('Tab');
    const close = panel.getByRole('button', { name: 'إغلاق مساعدة نسخ الكود: ' + context, exact: true });
    await expect(close).toBeFocused();
    // Escape close one panel, preserving all unrelated panels and their source.
    await close.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(blocks.nth(i).locator('.copy-btn')).toBeFocused();
  }
  await expect(example.locator('.manual-code-copy')).toHaveCount(0);
  await expect(page.getByText('تم نسخ المحتوى إلى الحافظة بنجاح')).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await blocks.nth(0).locator('.copy-btn').press('Enter');
  const panel = blocks.nth(0).locator('.manual-code-copy');
  await expect(panel).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  await expect(panel).toBeHidden();
  await expect(blocks.nth(0).locator('pre code')).toBeVisible();
});

for (const result of ['resolve', 'reject'] as const) {
  test('held Enter stays one authored write and a fresh retry clears its prior success while pending (' + result + ')', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.addInitScript(() => {
      const writes: string[] = [];
      Reflect.set(window, 'authoredRepeatWrites', writes);
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: (text: string) => {
        writes.push(text);
        return new Promise<void>((resolve, reject) => {
          Reflect.set(window, 'settleAuthoredRepeat', (outcome: string) => {
            if (outcome === 'resolve') resolve();
            else reject(new Error('Blocked'));
          });
        });
      } } });
    });
    await page.goto('/learn/backend-architecture-api-contracts#api-file-byte-contract-proof');
    const source = page.locator('.topic-authored-html[data-code-copy-ready]');
    const lab = source.getByRole('region', { name: 'مختبر: اسم ملف JSON مش دليل على محتواه' });
    const copy = lab.getByRole('button', { name: 'نسخ مختبر عقد الملف', exact: true });
    const expected = await lab.locator('pre code').textContent();
    const status = page.getByRole('status', { name: 'حالة نسخ كود الدرس', exact: true });
    const writes = () => page.evaluate(() => Reflect.get(window, 'authoredRepeatWrites'));
    const settle = (outcome: string) => page.evaluate(outcome => Reflect.get(window, 'settleAuthoredRepeat')(outcome), outcome);
    await expect(copy).toBeEnabled();
    await copy.focus();
    await page.keyboard.down('Enter');
    try {
      await expect(status).toContainText('بانتظار استجابة الحافظة');
      expect(await writes()).toEqual([expected]);
      await page.keyboard.down('Enter');
      expect(await writes()).toEqual([expected]);
      await settle('resolve');
      await expect(copy).toHaveClass(/copied/);
      await expect(copy).toBeEnabled();
      await expect(copy).toBeFocused();
      // The same key is STILL down after the browser's promise settled.
      await page.keyboard.down('Enter');
      expect(await writes()).toEqual([expected]);
      await expect(status).toBeEmpty();
    } finally {
      await page.keyboard.up('Enter');
    }
    await expect(copy).toHaveClass(/copied/);
    await copy.press('Enter');
    await expect(status).toContainText('بانتظار استجابة الحافظة');
    await expect(copy).not.toHaveClass(/copied/);
    await expect(copy).not.toContainText('تم النسخ');
    await expect(copy).toHaveAttribute('aria-disabled', 'true');
    expect(await writes()).toEqual([expected, expected]);
    await settle(result);
    await expect(copy).toBeEnabled();
    await expect(copy).toBeFocused();
    await expect(status).toBeEmpty();
    if (result === 'resolve') {
      await expect(copy).toHaveClass(/copied/);
      await expect(lab.locator('.manual-code-copy')).toHaveCount(0);
    } else {
      await expect(copy).not.toHaveClass(/copied/);
      const panel = lab.locator('.manual-code-copy');
      await expect(panel).toBeVisible();
      await panel.getByRole('button', {name: /^تحديد الكود للنسخ:/}).press('Enter');
      expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(expected);
      await panel.getByRole('button', {name: /^إغلاق مساعدة نسخ الكود:/}).press('Escape');
      await expect(copy).toBeFocused();
      await expect(panel).toHaveCount(0);
    }
    expect(await writes()).toEqual([expected, expected]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
