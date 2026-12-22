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

        const localReturn = details.getByRole('link', { name: 'ارجع لموضع القالب داخل المحاضرة', exact: true });
        expect((await localReturn.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        let downloads = 0;
        const countDownload = () => downloads++;
        page.on('download', countDownload);
        await localReturn.press('Enter');
        await expect(page).toHaveURL(path + '#production-contents-worksheet-' + number);
        await expect(sheet).toBeFocused();
        await expect(details).toHaveAttribute('open', '');
        expect(downloads).toBe(0);
        page.off('download', countDownload);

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

for (const javaScriptEnabled of [true, false]) {
  test(`the output explains what to submit before opening an empty worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const { lesson, id, artifact } of PRODUCTION_WORKSHEETS) {
        const route = '/learn/production/' + lesson;
        await page.goto(route + '#evidence-title');
        const output = page.getByRole('region', { name: /مخرج المحاضرة/ });
        const heading = output.getByRole('heading');
        await expect(heading).toContainText(artifact);
        await expect(heading.locator('bdi[dir="ltr"]')).toHaveText(artifact);
        await expect(output).toContainText('إذا ما شغّلت الفحص، اكتب «لم يُنفّذ»');
        const group = output.getByRole('group', { name: 'القالب الفارغ لهذه المحاضرة' });
        await expect(group).toContainText('القالب بدون تعبئة مش ملف تسليم');
        const link = group.getByRole('link');
        await expect(link).toHaveAttribute('href', '#' + id);
        await expect(link).not.toHaveAttribute('download');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(heading).toBeFocused();
        await page.keyboard.press('Tab');
        await expect(link).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(route + '#' + id);
        const summary = page.locator(`summary#${id}`);
        await expect(summary).toBeFocused();
        const panel = summary.locator('..');
        if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
        await expect(panel.getByRole('link', { name: 'تنزيل القالب: ' + artifact, exact: true })).toBeVisible();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toBe(0);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the lecture index opens teaching examples independently of practice and blank worksheets (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production#lectures');
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const { lesson: number, examplesId, id, artifact } of PRODUCTION_WORKSHEETS) {
        const route = '/learn/production/' + number;
        const card = page.locator('#production-lecture-' + number).locator('..');
        const practice = card.getByRole('link', { name: 'طبّق المحاضرة ' + number, exact: true });
        const example = card.getByRole('link', { name: 'أمثلة المحاضرة ' + number, exact: true });
        const sheet = card.getByRole('link', { name: 'قالب المحاضرة: ' + artifact, exact: true });
        await expect(practice).toHaveAttribute('href', route + '#lab-title');
        await expect(example).toHaveAttribute('href', route + '#' + examplesId);
        await expect(sheet).toHaveAttribute('href', route + '#' + id);
        const title = (await card.getByRole('heading', { level: 3 }).innerText()).trim();
        await expect(practice).toHaveAccessibleDescription(title);
        await expect(example).toHaveAccessibleDescription(title);
        await expect(sheet).toHaveAccessibleDescription(`${title} رابط القالب بيفتح نسخة فارغة تكتب فيها، بدون تنزيل تلقائي.`);
        await expect(example).not.toHaveAttribute('download');
        expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await practice.focus();
        await page.keyboard.press('Tab');
        await expect(example).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(route + '#' + examplesId);
        const target = page.locator('#' + examplesId);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        const footer = page.getByRole('navigation', { name: 'التنقل بين المحاضرات' });
        await footer.locator(`a[href="/learn/production#production-lecture-${number}"]`).press('Enter');
        await expect(page.locator('#production-lecture-' + number)).toBeFocused();
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
