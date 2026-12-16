import { PRODUCTION_WORKSHEETS } from '../src/lib/productionAnchors';
import { expect, test } from '@playwright/test';

test('the footer of each production lesson returns to that exact card without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    for (const { lesson: number } of PRODUCTION_WORKSHEETS) {
      await page.goto(`/learn/production/${number}`);
      const footer = page.getByRole('navigation', { name: 'التنقل بين المحاضرات' });
      const path = `/learn/production#production-lecture-${number}`;
      const back = footer.locator(`a[href="${path}"]`);
      await expect(back).toHaveCount(1);
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(path);
      const card = page.locator(`#production-lecture-${number}`);
      await expect(card).toBeFocused();
      await expect(card).toBeInViewport();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`a production lesson returns to its own card (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 360, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/17');
      const breadcrumb = page.getByRole('navigation', { name: 'مسار التنقل' });
      await breadcrumb.getByRole('link', { name: 'مسار الإنتاج' }).press('Enter');
      const card = page.locator('#production-lecture-17');
      await expect(page).toHaveURL('/learn/production#production-lecture-17');
      await expect(card).toBeFocused();
      await expect(card).toBeInViewport();
      await expect(card.locator('code')).toHaveText('local-deployment.md');
      await page.goto('/learn/production/20');
      await page.getByRole('link', { name: 'العودة إلى المحاضرات' }).press('Enter');
      await expect(page).toHaveURL('/learn/production#production-lecture-20');
      await expect(page.locator('#production-lecture-20')).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`each lesson returns to its own contents without closing a worksheet (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      for (const { lesson: number, artifact } of PRODUCTION_WORKSHEETS) {
        const path = `/learn/production/${number}`;
        await page.goto(path);
        const contents = page.getByRole('navigation', { name: 'داخل المحاضرة', exact: true });
        const sheet = contents.getByRole('link', { name: `قالب المحاضرة: ${artifact}`, exact: true });
        expect((await sheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const fragment = await sheet.getAttribute('href');
        await sheet.press('Enter');
        const summary = page.locator(`summary${fragment}`);
        await expect(summary).toBeFocused();
        const details = summary.locator('..');
        if (!javaScriptEnabled && !(await details.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
        await expect(details.getByRole('textbox', { name: 'قالب Markdown' })).toBeVisible();

        const jump = page.getByRole('link', { name: 'ارجع لفهرس المحاضرة الحالية', exact: true });
        expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await jump.press('Enter');
        await expect(page).toHaveURL(path + '#production-lesson-contents');
        const heading = contents.getByRole('heading', { name: 'داخل المحاضرة', exact: true });
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top -
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBeGreaterThanOrEqual(0);
        await expect(details).toHaveAttribute('open', '');
        await page.keyboard.press('Tab');
        await expect(contents.getByRole('link').first()).toBeFocused();
        const afterPrompts = page.getByRole('navigation', { name: 'بعد برومبتات المحاضرة' });
        const shortcut = afterPrompts.getByRole('link', { name: `افتح قالب هالمحاضرة: ${artifact}`, exact: true });
        expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(shortcut.locator('bdi')).toHaveAttribute('dir', 'ltr');
        await expect(shortcut).not.toHaveAttribute('download');
        await shortcut.press('Enter');
        await expect(page).toHaveURL(path + fragment);
        await expect(summary).toBeFocused();
        await expect(details).toHaveAttribute('open', '');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({ media: 'print' });
        await expect(afterPrompts).toBeHidden();
        await page.emulateMedia({ media: 'screen' });
      }
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`lesson outputs distinguish their worksheet from the optional evidence index (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const lessonNumbers = javaScriptEnabled ? [15] : [14, 15, 16, 17, 18, 19, 20];
      for (const number of lessonNumbers) {
        const lesson = `/learn/production/${number}`;
        await page.goto(lesson + '#evidence-title');
        const output = page.getByRole('region', { name: /مخرج المحاضرة/ });
        await expect(output).toContainText('فهرس ملف الإنجاز اختياري');
        await expect(output.locator('a[href^="#"]')).toHaveCount(1);
        const index = output.getByRole('link', { name: 'افتح فهرس أدلة ملف الإنجاز' });
        expect((await index.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await index.press('Enter');
        await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
        const summary = page.locator('#portfolio-sheet-source');
        await expect(summary).toBeFocused();
        if (!javaScriptEnabled && !(await summary.locator('..').evaluate(el => (el as HTMLDetailsElement).open))) await summary.press('Enter');
        await expect(summary.locator('..').getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md' })).toBeVisible();
        const back = page.getByRole('navigation', { name: 'ارجع إلى مخرجات المحاضرات' }).locator(`a[href="${lesson}#evidence-title"]`);
        await back.press('Enter');
        await expect(page).toHaveURL(lesson + '#evidence-title');
        await expect(page.locator('#evidence-title')).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally {
      await context.close();
    }
  });
}
