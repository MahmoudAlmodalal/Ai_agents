import { expect, test } from '@playwright/test';

test('a learner opens the worksheet index from the production track and from the portfolio', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production');
  const list = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
  const link = page.getByRole('link', { name: 'تصفّح قوالب المحاضرات', exact: true });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  await expect(list).toBeInViewport();
  await expect(list.getByRole('list').getByRole('listitem')).toHaveCount(7);
  await page.goBack();
  await expect(page).toHaveURL('/learn/production');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('من مشروع يعمل');

  const portfolio = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
  await portfolio.getByRole('link', { name: 'افتح قائمة قوالب الإنتاج' }).press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  await expect(list).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

const submissionRoutes = [
  [14, 'integration-review-worksheet', 'integration-review.md'],
  [15, 'qa-evidence-worksheet', 'qa-evidence.md'],
  [16, 'ai-evaluation-worksheet', 'ai-evaluation.md'],
  [17, 'clean-start-worksheet', 'local-deployment.md'],
  [18, 'release-decision-worksheet', 'release-checklist.md'],
  [19, 'incident-runbook-worksheet', 'runbook.md'],
  [20, 'demo-case-study-worksheet', 'case-study.md'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  for (const [lecture, id, filename] of submissionRoutes) {
    test(`lecture ${lecture} connects submission checks and the blank worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
      try {
        const page = await context.newPage();
        let downloads = 0;
        page.on('download', () => { downloads++; });
        await page.goto(`/learn/production/${lecture}#gate-title`);
        const gate = page.getByRole('region', { name: 'قبل أن تسلّم' });
        const forward = gate.getByRole('link', { name: `وثّق اللي تحقّقت منه في: ${filename}`, exact: true });
        expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await forward.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${lecture}#${id}`);
        const summary = page.locator(`#${id}`);
        const panel = summary.locator('..');
        await expect(summary).toBeFocused();
        if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
        await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).toHaveAttribute('readonly', '');
        const back = panel.getByRole('link', { name: 'راجع شروط تسليم المحاضرة', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(gate.getByRole('heading')).toBeFocused();
        await expect(page).toHaveURL(`/learn/production/${lecture}#gate-title`);
        expect(downloads).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      } finally {
        await context.close();
      }
    });
  }
}

const worksheetExampleRoutes = [
  ['save-preview-title', 'راجع مثال تأكيد الحفظ', 'ظهر الصف فورًا. هل تأكّد الحفظ؟'],
  ['qa-evidence-example-index', 'افتح أمثلة أدلة الاختبار', 'أمثلة أدلة الاختبار'],
  ['draft-case-index', 'افتح أمثلة مراجعة اقتراح الذكاء', 'أمثلة مراجعة اقتراح الذكاء'],
  ['clean-start-cases', 'ارجع لفهرس أمثلة التشغيل', 'أمثلة أدلة التشغيل'],
  ['release-case-index', 'افتح أمثلة قرار الإصدار', 'أمثلة قرار الإصدار'],
  ['incident-case-index', 'ارجع لفهرس أمثلة الأعطال', 'أمثلة قراءة الأعطال'],
  ['demo-case-index', 'افتح أمثلة قرارات العرض', 'أمثلة قرارات العرض'],
] as const;

for (const javaScriptEnabled of [true, false]) {
  for (const [index, [lecture, worksheet, filename]] of submissionRoutes.entries()) {
    test(`lecture ${lecture} worksheet has a direct practice example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
      try {
        const page = await context.newPage();
        let downloads = 0;
        page.on('download', () => downloads++);
        const path = `/learn/production/${lecture}`;
        await page.goto(`${path}#${worksheet}`);
        const summary = page.locator(`summary#${worksheet}`);
        const panel = summary.locator('..');
        if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
        const nav = panel.getByRole('navigation', { name: 'من القالب إلى المحاضرة' });
        const [id, label, headingText] = worksheetExampleRoutes[index];
        const example = panel.getByRole('link', { name: label, exact: true });
        await expect(example).toHaveCount(1);
        await expect(nav.getByRole('link', { name: label, exact: true })).toHaveAttribute('href', `#${id}`);
        await expect(nav.getByRole('link', { name: 'انتقل لخطوات التطبيق على مشروعك' })).toHaveAttribute('href', '#lab-title');
        expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await example.press('Enter');
        await expect(page).toHaveURL(`${path}#${id}`);
        const heading = page.locator(`#${id}`);
        await expect(heading).toHaveText(headingText);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        if (lecture === 14) {
          const written = page.getByText('اقرأ حالات تأكيد الحفظ بدون المحاكاة', { exact: true });
          await written.press('Enter');
          await expect(written.locator('..')).toContainText('هاي نتائج الحالات الافتراضية');
        }
        await page.goBack();
        await expect(page).toHaveURL(`${path}#${worksheet}`);
        await expect(panel.getByRole('link', { name: `تنزيل القالب: ${filename}`, exact: true })).toBeVisible();
        const preparation = nav.getByRole('link', { name: 'راجع شو تجهّز قبل تعبئة القالب' });
        expect((await preparation.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await preparation.press('Enter');
        await expect(page).toHaveURL(`${path}#lesson-entry`);
        await expect(page.locator('#lesson-entry')).toBeFocused();
        await expect(page.getByRole('region', { name: 'من وين أبدأ؟' })).toContainText('إذا لسه ما عندك:');
        expect(downloads).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      } finally {
        await context.close();
      }
    });
  }
}

for (const javaScriptEnabled of [true, false]) {
  for (const [lecture, worksheet, filename] of submissionRoutes) {
    test(`lecture ${lecture} links the blank worksheet and its required output both ways (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
      const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
      try {
        const page = await context.newPage();
        let downloads = 0;
        page.on('download', () => downloads++);
        const path = `/learn/production/${lecture}`;
        await page.goto(`${path}#${worksheet}`);
        const summary = page.locator(`summary#${worksheet}`);
        const details = summary.locator('..');
        if (!javaScriptEnabled && await details.getAttribute('open') === null) await summary.press('Enter');
        const source = details.getByRole('textbox', { name: 'قالب Markdown' });
        await expect(source).toHaveAttribute('readonly', '');
        const before = await source.inputValue();
        const outputLink = details.getByRole('navigation', { name: 'من القالب إلى المحاضرة' })
          .getByRole('link', { name: 'شوف شو المطلوب في مخرج المحاضرة', exact: true });
        expect((await outputLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await outputLink.press('Enter');
        await expect(page).toHaveURL(`${path}#evidence-title`);
        const section = page.getByRole('region', { name: `مخرج المحاضرة: ${filename}` });
        const heading = section.getByRole('heading');
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await expect(section).toContainText('شو بقي غير مؤكّد');
        const back = section.locator(`a[href="#${worksheet}"]`);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(`${path}#${worksheet}`);
        await expect(summary).toBeFocused();
        if (!javaScriptEnabled && await details.getAttribute('open') === null) await summary.press('Enter');
        await expect(source).toHaveValue(before);
        await expect(source).toBeVisible();
        expect(downloads).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      } finally {
        await context.close();
      }
    });
  }
}
