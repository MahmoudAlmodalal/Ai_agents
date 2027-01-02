import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const cards = [
  ['مراجعة ربط الواجهة', 'integration-review.md', 14, 'integration-review-worksheet'],
  ['توثيق أدلة الاختبار', 'qa-evidence.md', 15, 'qa-evidence-worksheet'],
  ['تقييم اقتراح الذكاء أو الحل الأبسط', 'ai-evaluation.md', 16, 'ai-evaluation-worksheet'],
  ['تجربة التشغيل من نسخة نظيفة', 'local-deployment.md', 17, 'clean-start-worksheet'],
  ['قرار الإصدار والتراجع', 'release-checklist.md', 18, 'release-decision-worksheet'],
  ['سجلّ ملاحظة الفشل', 'runbook.md', 19, 'incident-runbook-worksheet'],
  ['عرض الثلاث دقائق', 'case-study.md', 20, 'demo-case-study-worksheet'],
] as const;

test('the templates directory links directly to seven production worksheets by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/templates');
  await page.getByRole('link', { name: 'قوالب مسار الإنتاج ↓', exact: true }).press('Enter');
  await expect(page).toHaveURL('/templates#production-worksheets');
  const index = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
  await expect(index).toBeFocused();
  await expect(index.getByRole('list').getByRole('listitem')).toHaveCount(cards.length);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  for (const [title, file, lecture, anchor] of cards) {
    const link = index.getByRole('link', { name: new RegExp(title) });
    const path = `/learn/production/${lecture}#${anchor}`;
    await expect(link).toHaveAttribute('href', path);
    await expect(link.locator('code')).toHaveText(file);
    await link.press('Enter');
    await expect(page).toHaveURL(path);
    const summary = page.locator(`#${anchor}`);
    await expect(summary).toBeFocused();
    await expect(summary).toBeInViewport();
    await expect(summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toBeVisible();
    await page.goBack();
    await expect(page).toHaveURL('/templates#production-worksheets');
    await expect(index).toBeVisible();
  }
});

test('the directory includes a native worksheet route when scripts are disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#production-worksheets');
    const index = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
    await index.getByRole('link', { name: /قرار الإصدار والتراجع/ }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
    const summary = page.locator('#release-decision-worksheet');
    await summary.press('Enter');
    await expect(summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toBeVisible();
  } finally {
    await context.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`templates open the shareable materials choice without downloading automatically (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/templates#production-worksheets');
      const callout = page.getByRole('complementary', { name: 'القوالب في حزمة مواد المسار' });
      await expect(callout).toContainText('بدون سجلاتك أو تخصيصاتك');
      const link = callout.getByRole('link', { name: 'افتح خيار تنزيل مواد المسار فقط', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/dashboard#course-materials-download');
      const heading = page.getByRole('heading', { name: 'مواد للمشاركة', exact: true });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const materials = page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true });
      await expect(materials).toHaveAccessibleDescription(/بدون سجلاتك أو تخصيصاتك/);
      expect(downloads).toBe(0);
      if (javaScriptEnabled) {
        await expect(materials).toBeEnabled();
        // Focus is still on the explicit choice, not an automatic export.
        await page.keyboard.press('Tab');
        await expect(materials).toBeFocused();
      } else {
        await expect(materials).toBeDisabled();
        await expect(page.getByTestId('archive-readiness')).toContainText('تنزيل الحزم يحتاج JavaScript');
      }
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the directory links to the blank portfolio index separately from worksheets and ZIP (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/templates#production-worksheets');
      const directory = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
      await expect(directory.getByRole('list').getByRole('listitem')).toHaveCount(7);
      const entry = directory.getByRole('complementary', { name: 'فهرس أدلة ملف الإنجاز' });
      await expect(entry).toContainText('مش بديل عن قوالب المحاضرات السبعة ولا حزمة تنزيل');
      const link = entry.getByRole('link', { name: 'افتح قالب فهرس أدلة ملف الإنجاز' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
      const summary = page.locator('summary#portfolio-sheet-source');
      await expect(summary).toBeFocused();
      await expect(summary).toBeInViewport();
      const details = summary.locator('..');
      if (!javaScriptEnabled && !(await details.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      await expect(details.getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/النتيجة الفعلية ورابط الدليل: لم يُشغّل/);
      await expect(details.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md' })).toBeVisible();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.goBack();
      await expect(page).toHaveURL('/templates#production-worksheets');
      await expect(entry).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('an exact production filename in reference search offers only the authored worksheet destination', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const search = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const input = search.getByRole('searchbox');
  const suggestions = search.getByRole('link', { name: /افتح قالب المحاضرة/ });
  for (const wrong of ['https://example.invalid/runbook.md', 'docs/runbook', 'runbook.md.old', 'runboo']) {
    await input.fill(wrong);
    await expect(suggestions).toHaveCount(0);
  }
  for (const [, filename, number, anchor] of cards) {
    for (const text of ['  ' + filename.toUpperCase() + '  ', filename.slice(0, -3)]) {
      await input.fill(text);
      await expect(suggestions).toHaveAttribute('href', `/learn/production/${number}#${anchor}`);
      await expect(suggestions.locator('bdi')).toHaveText(filename);
      await expect(search.getByRole('list', { name: 'نتائج بحث القوالب' })).toHaveCount(0);
      await input.press('Enter');
      await expect(suggestions).toBeFocused();
      await expect(page).toHaveURL('/templates');
    }
  }
  await expect(search.getByRole('status')).toContainText('اسم الملف يطابق قالب محاضرة');
  expect((await suggestions.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await suggestions.press('Enter');
  await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
  await expect(page.getByRole('link', { name: 'تنزيل القالب: case-study.md' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the reference finder opens the blank portfolio evidence index by pasted filename', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const search = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const input = search.getByRole('searchbox');
  const link = search.getByRole('link', { name: /افتح قالب فهرس أدلة ملف الإنجاز.*portfolio-evidence.md/ });
  for (const wrong of ['https://example.invalid/portfolio-evidence.md', 'resources/portfolio/portfolio-evidence.md', 'portfolio-evidence.md.old']) {
    await input.fill(wrong);
    await expect(link).toHaveCount(0);
  }
  for (const filename of ['  PORTFOLIO-EVIDENCE.MD ', '`portfolio-evidence.md`', 'portfolio-evidence']) {
    await input.fill(filename);
    await expect(search.getByRole('status')).toContainText('قالب منفصل عن قوالب المحاضرات');
    await expect(link).toHaveAttribute('href', '/learn/production#portfolio-sheet-source');
    await expect(search.getByRole('list', { name: 'نتائج بحث القوالب' })).toHaveCount(0);
    await input.press('Enter');
    await expect(link).toBeFocused();
    await expect(page).toHaveURL('/templates');
  }
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  let downloads = 0;
  page.on('download', () => { downloads += 1; });
  await link.press('Enter');
  await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
  const summary = page.locator('summary#portfolio-sheet-source');
  await expect(summary).toBeFocused();
  const panel = summary.locator('..');
  await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/لم يُشغّل/);
  await expect(panel.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md' })).toBeVisible();
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`delivery choices distinguish handoff, release and portfolio (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      for (const [file, goal, hint, href] of [
        ['HANDOFF.md', 'سلّم نسخة محددة لمستلم', /مين بيقرّر القبول/, '/templates#starter-handoff'],
        ['release-checklist.md', 'قرّر النشر أو التأجيل', /شروط الإيقاف وخطة الرجوع/, '/learn/production/18#release-decision-worksheet'],
        ['portfolio-evidence.md', 'رتّب أدلة مشروعك للمراجعة', /ما بيحلّ محل التقرير أو قرار القبول/, '/learn/production#portfolio-sheet-source'],
      ] as const) {
        await page.goto('/templates');
        const chooser = page.getByRole('navigation', { name: 'أي ورقة بتحتاج هلق؟' });
        await expect(chooser.getByRole('link')).toHaveCount(3);
        const link = chooser.getByRole('link', { name: `${goal}: ${file}`, exact: true });
        await expect(link).toHaveAccessibleDescription(hint);
        await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        const summary = page.locator('summary' + href.slice(href.indexOf('#')));
        await expect(summary).toBeFocused();
        if (!javaScriptEnabled && await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
        await expect(summary.locator('..')).toHaveAttribute('open', '');
        await expect(summary.locator('..').getByRole('link', { name: new RegExp('تنزيل (القالب|المسودة): ' + file.replace('.', '\\.')) })).toBeVisible();
        expect(downloads).toBe(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
    } finally {
      await context.close();
    }
  });
}

test('a published project filename without its extension opens the blank draft, not a reference card', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const input = finder.getByRole('searchbox');
  const draft = finder.getByRole('link', { name: /افتح مسودة المشروع.*docs\/TEST_RESULTS\.md/ });
  await input.fill('test_results');
  await expect(finder.getByRole('status')).toContainText('مسودة مشروع فارغة');
  await input.press('Enter');
  await expect(draft).toBeFocused();
  await expect(draft.locator('bdi')).toHaveAttribute('dir', 'ltr');
  await draft.press('Enter');
  await expect(page).toHaveURL('/templates#starter-test-results');
  const summary = page.locator('#starter-test-results');
  await expect(summary).toBeFocused();
  await expect(summary.locator('..').locator('pre')).toContainText('Not Run: لم يُشغّل');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a filename pasted from Arabic prose keeps its exact destination and never starts a download', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/templates');
  let downloads = 0;
  page.on('download', () => downloads++);
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = finder.getByRole('searchbox');
  const status = finder.getByRole('status');
  for (const [paste, file, href] of [
    ['\u200F«\u2066RUNBOOK.md\u2069»\u200E،', 'runbook.md', '/learn/production/19#incident-runbook-worksheet'],
    ['“\u2066docs/TEST_RESULTS.md\u2069”؟', 'docs/TEST_RESULTS.md', '/templates#starter-test-results'],
    ['\u061C‘portfolio-evidence’', 'portfolio-evidence.md', '/learn/production#portfolio-sheet-source'],
  ] as const) {
    await field.fill(paste);
    const link = finder.getByRole('link', { name: new RegExp(file.replace('.', '\\.')) });
    await expect(link).toHaveAttribute('href', href.startsWith('/templates') ? href.slice('/templates'.length) : href);
    await expect(link.locator('bdi')).toHaveText(file);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await field.press('Enter');
    await expect(link).toBeFocused();
    await expect(field).toHaveValue(paste);
    await expect(page).toHaveURL('/templates');
    await link.press('Enter');
    await expect(page).toHaveURL(href);
    const summary = page.locator('summary' + href.slice(href.indexOf('#')));
    await expect(summary).toBeFocused();
    await expect(summary.locator('..')).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.goto('/templates');
  }
  for (const paste of ['«https://example.invalid/runbook.md»', '«other/runbook.md»', '«run\u200Fbook.md»', '“runbook.md»', '«runbook.md.old»،', '«runbook.md،»', 'runbook.md؟', '«runbook.md»، راجع الدرس']) {
    await field.fill(paste);
    await expect(finder.getByRole('link', { name: /^افتح (قالب|مسودة)/ })).toHaveCount(0);
    await expect(status).not.toContainText('يطابق');
  }
  expect(downloads).toBe(0);
});

for (const javaScriptEnabled of [true, false]) {
  test(`each production directory card separates its worksheet and example (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    const targets = [
      'save-preview-title', 'qa-evidence-example-index', 'draft-case-index', 'clean-start-cases',
      'release-case-index', 'incident-case-index', 'demo-case-index',
    ];
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [offset, [title, filename, lecture, worksheet]] of cards.entries()) {
        await page.goto('/templates#production-worksheets');
        const directory = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
        const card = directory.getByRole('listitem').filter({ has: page.getByRole('link', { name: new RegExp(title) }) });
        const template = card.getByRole('link', { name: new RegExp(title) });
        const example = card.getByRole('link', { name: `${lecture === 14 ? 'مثال' : 'أمثلة'} محاضرة ${lecture}`, exact: true });
        await expect(card.getByRole('link')).toHaveCount(4);
        await expect(template).toHaveAttribute('href', `/learn/production/${lecture}#${worksheet}`);
        await expect(template.locator('code')).toHaveText(filename);
        expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(example).not.toHaveAttribute('download');
        await template.focus();
        await page.keyboard.press('Tab');
        await expect(example).toBeFocused();
        const target = targets[offset];
        await example.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${lecture}#${target}`);
        await expect(page.locator(`#${target}`)).toBeFocused();
        await expect(page.locator(`#${target}`)).toBeInViewport();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toBe(0);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`a worksheet returns to its exact directory card (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      for (const [title, filename, lecture, id] of cards) {
        const worksheet = `/learn/production/${lecture}#${id}`;
        const directoryCard = `production-worksheet-card-${lecture}`;
        await page.goto(worksheet);
        const summary = page.locator(`#${id}`);
        const panel = summary.locator('..');
        if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
        const back = panel.getByRole('link', { name: 'ارجع لبطاقة القالب في الفهرس', exact: true });
        await expect(back).toHaveAttribute('href', `/templates#${directoryCard}`);
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(`/templates#${directoryCard}`);
        const link = page.getByRole('link', { name: new RegExp(title) }).and(page.locator(`#${directoryCard}`));
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect(link).toHaveAttribute('href', worksheet);
        await expect(link.locator('code')).toHaveText(filename);
        await page.keyboard.press('Tab');
        const example = page.getByRole('link', { name: `${lecture === 14 ? 'مثال' : 'أمثلة'} محاضرة ${lecture}`, exact: true });
        await expect(example).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toBe(0);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`templates separate a QA practice from a project test report (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      page.on('download', file => downloads.push(file.suggestedFilename()));
      const route = '/templates';
      await page.goto(route);
      const guide = page.getByRole('navigation', { name: 'اختَر ملف توثيق الاختبار' });
      const practice = guide.getByRole('link', { name: 'تمرّن على حالة واحدة من المحاضرة' });
      const report = guide.getByRole('link', { name: 'وثّق فحوصات مشروعك للتسليم' });
      await expect(practice).toHaveAccessibleDescription(/qa-evidence.md.*تعبئة المثال ما بتثبت نتيجة على مشروعك/);
      await expect(report).toHaveAccessibleDescription(/docs\/TEST_RESULTS.md.*محاولاتك الفعلية/);
      for (const link of [practice, report]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await practice.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      await expect(page.locator('#qa-evidence-worksheet')).toBeFocused();
      await page.goto(route);
      await report.press('Enter');
      await expect(page).toHaveURL('/templates#starter-test-results');
      const draft = page.locator('#starter-test-results');
      await expect(draft).toBeFocused();
      if (await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
      await expect(draft.locator('..').locator('pre')).toContainText('لم يُشغّل');
      expect(downloads).toEqual([]);
    } finally {
      await context.close();
    }
  });
}

test('all blank directory worksheets download from the loaded page with scripts and network off', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const route = '/templates#production-worksheets';
    const downloads: string[] = [];
    page.on('download', file => downloads.push(file.suggestedFilename()));
    await page.goto(route);
    expect(downloads).toEqual([]);
    await context.setOffline(true);

    for (const [title, filename, lecture] of cards) {
      const region = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
      const card = region.getByRole('listitem').filter({ has: page.getByRole('link', { name: new RegExp(title) }) });
      const example = card.getByRole('link', { name: `${lecture === 14 ? 'مثال' : 'أمثلة'} محاضرة ${lecture}`, exact: true });
      const link = card.getByRole('link', { name: `نزّل القالب الفارغ: ${filename}`, exact: true });
      await expect(link.locator('bdi')).toHaveAttribute('dir', 'ltr');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await example.focus();
      await page.keyboard.press('Tab');
      await expect(card.getByRole('link', { name: `مثال تعبئة القالب · محاضرة ${lecture}`, exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(link).toBeFocused();
      const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
      expect(download.suggestedFilename()).toBe(filename);
      expect(readFileSync((await download.path())!, 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[lecture]);
      await expect(link).toBeFocused();
      await expect(page).toHaveURL(route);
    }
    expect(downloads).toEqual(cards.map(([, filename]) => filename));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('no-match template search suggests real files without downloading or navigating on selection', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let downloads = 0;
  page.on('download', () => downloads++);
  const search = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const files = search.getByRole('group', { name: 'بدك ملف تشتغل عليه؟ جرّب اسم ملف متاح' });
  const field = search.getByRole('searchbox');
  for (const [kind, filename, href, summary] of [
    ['مسودة مشروع', 'docs/TEST_RESULTS.md', '/templates#starter-test-results', 'starter-test-results'],
    ['قالب محاضرة', 'runbook.md', '/learn/production/19#incident-runbook-worksheet', 'incident-runbook-worksheet'],
    ['فهرس ملف الإنجاز', 'portfolio-evidence.md', '/learn/production#portfolio-sheet-source', 'portfolio-sheet-source'],
  ] as const) {
    await page.goto('/templates');
    await field.fill('unlisted-template.md');
    const recovery = search.getByRole('link', { name: 'ابحث في فهرس أسماء ملفات التدريب', exact: true });
    await expect(recovery).toHaveAttribute('href', '/learn/training-files');
    await field.press('Enter');
    await expect(recovery).toBeFocused();
    await recovery.press('Escape');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('unlisted-template.md');
    await field.fill('unknown-private-reference-987');
    await expect(recovery).toHaveCount(0);
    await expect(search.getByRole('status')).toContainText('ما لقينا مرجع مطابق');
    const references = search.getByRole('group', { name: 'جرّب بحثًا عن مرجع معروف' });
    await expect(references.getByRole('button')).toHaveCount(3);
    const firstSuggestion = references.getByRole('button', { name: 'جرد الشاشات', exact: true });
    await field.focus();
    await page.keyboard.down('Enter');
    try {
      await expect(firstSuggestion).toBeFocused();
      await page.keyboard.down('Enter');
    } finally {
      await page.keyboard.up('Enter');
    }
    await expect(firstSuggestion).toBeFocused();
    await expect(firstSuggestion).toBeInViewport();
    await expect(field).toHaveValue('unknown-private-reference-987');
    await page.keyboard.down('Escape');
    try {
      await expect(field).toBeFocused();
      await page.keyboard.down('Escape');
      await expect(field).toHaveValue('unknown-private-reference-987');
    } finally {
      await page.keyboard.up('Escape');
    }
    await expect(field).toBeInViewport();
    await field.press('Escape');
    await expect(field).toHaveValue('');
    await field.fill('unknown-private-reference-987');
    await firstSuggestion.press('Enter');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('جرد الشاشات');
    await search.getByRole('button', { name: 'استرجع بحثك قبل الاقتراح' }).press('Enter');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('unknown-private-reference-987');
    await expect(files.getByRole('button')).toHaveCount(5);
    await expect(files.getByRole('button', { name: /^نسخة الطباعة: rubric-evidence-.*-print\.html$/ })).toBeVisible();
    const choice = files.getByRole('button', { name: `${kind}: ${filename}`, exact: true });
    await expect(choice.locator('bdi')).toHaveAttribute('dir', 'ltr');
    expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await choice.press('Escape');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue('unknown-private-reference-987');
    await choice.press('Enter');
    await expect(page).toHaveURL('/templates');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(filename);
    await expect(files).toHaveCount(0);
    const result = search.getByRole('link', { name: new RegExp(filename.replace('.', '\\.')) });
    await expect(result).not.toHaveAttribute('download');
    await field.press('Enter');
    await expect(result).toBeFocused();
    await expect(result).toBeInViewport();
    await result.press('Enter');
    await expect(page).toHaveURL(href);
    const target = page.locator(`summary#${summary}`);
    await expect(target).toBeFocused();
    await expect(target.locator('..')).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(downloads).toBe(0);
  }
});

test('lecture number shortcuts reach the exact worksheet card without opening or downloading it', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/templates#production-worksheets');
    let downloads = 0;
    page.on('download', () => downloads++);
    const quick = page.getByRole('navigation', { name: 'انتقل لبطاقة القالب حسب رقم المحاضرة', exact: true });
    await expect(quick.getByRole('link')).toHaveCount(7);
    for (const [, , lecture] of cards) {
      const link = quick.getByRole('link', { name: 'انتقل لبطاقة المحاضرة ' + lecture, exact: true });
      const size = (await link.boundingBox())!;
      expect(size.width).toBeGreaterThanOrEqual(44);
      expect(size.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const id = 'production-worksheet-card-' + lecture;
      await expect(page).toHaveURL('/templates#' + id);
      const card = page.locator('#' + id);
      await expect(card).toBeFocused();
      await expect(card).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(card.locator('..').getByRole('link', { name: `${lecture === 14 ? 'مثال' : 'أمثلة'} محاضرة ${lecture}`, exact: true })).toBeFocused();
    }
    expect(downloads).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.emulateMedia({ media: 'print' });
    await expect(quick).toBeHidden();
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the template header distinguishes reading and downloadable resources (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/templates');
      const chooser = page.getByRole('navigation', { name: 'شو بدك تستخدم؟', exact: true });
      const links = chooser.getByRole('link');
      await expect(links).toHaveCount(4);
      const choices = [
        ['بطاقات مرجعية', /ما إلها ملف للتنزيل/, 'template-stages-heading', false],
        ['ملفات تبدأ فيها مشروعك', /مسودات Markdown فارغة للتعبئة/, 'template-starters', true],
        ['قوالب لتطبيق المحاضرات', /ملفات Markdown فارغة لتوثيق تمرين/, 'production-worksheets', true],
      ] as const;
      for (const [i, [title, description, id, downloadable]] of choices.entries()) {
        const link = links.nth(i);
        await expect(chooser.getByRole('heading', { name: title, exact: true })).toBeVisible();
        await expect(link).toHaveAccessibleDescription(description);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(link).not.toHaveAttribute('download');
        await link.press('Enter');
        await expect(page).toHaveURL('/templates#' + id);
        const target = page.locator('#' + id);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
        if (downloadable) {
          expect(await target.locator('a[download]').count()).toBeGreaterThan(0);
        } else {
          await expect(page.locator('article a[download]')).toHaveCount(0);
        }
      }
      const rubric = chooser.getByRole('link', {name:'اختَر ورقة حسب الموضوع'});
      await expect(rubric).toHaveAccessibleDescription(/58 ورقة فارغة من معايير المواضيع الأساسية/);
      expect((await rubric.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await rubric.press('Enter');
      await expect(page).toHaveURL('/learn/rubric-worksheets');
      await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the blank template finder shows real file examples before the first search', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.goto('/templates');
  const finder = page.getByRole('search', { name: 'بحث القوالب المرجعية' });
  const field = finder.getByRole('searchbox');
  const files = finder.getByRole('group', { name: 'بدك ملف تشتغل عليه؟ جرّب اسم ملف متاح' });
  await expect(files).toHaveAccessibleDescription(/ما بيفتحه ولا بنزّله لحاله/);
  await expect(files.getByRole('button')).toHaveCount(5);
  await expect(files.getByRole('button', { name: /^نسخة الطباعة: rubric-evidence-.*-print\.html$/ })).toBeVisible();
  const firstFile = files.getByRole('button', { name: 'مسودة مشروع: docs/TEST_RESULTS.md', exact: true });
  await field.focus();
  await page.keyboard.down('Enter');
  await expect(firstFile).toBeFocused();
  // An existing key held down must not choose the suggestion.
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await expect(firstFile).toBeFocused();
  await expect(field).toHaveValue('');
  await expect(page).toHaveURL('/templates');
  expect(downloads).toBe(0);
  await page.keyboard.press('Escape');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('');
  const example = files.getByRole('button', { name: 'قالب محاضرة: runbook.md', exact: true });
  expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await example.press('Enter');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue('runbook.md');
  await expect(finder.getByRole('link', { name: 'افتح قالب المحاضرة runbook.md', exact: true }))
    .toHaveAttribute('href', '/learn/production/19#incident-runbook-worksheet');
  await expect(files).toHaveCount(0);
  await expect(finder.getByRole('button', { name: 'استرجع بحثك قبل الاقتراح' })).toHaveCount(0);
  await field.press('Escape');
  await expect(files).toBeVisible();
  await expect(field).toHaveValue('');
  await expect(page).toHaveURL('/templates');
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`every production worksheet card reaches its short first example and returns (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto('/templates#production-worksheets');
      const destinations = [
        ['integration-first-report', 'integration-review-blank'],
        ['qa-first-card-plan', 'qa-evidence-blank'],
        ['ai-first-review-card', 'ai-evaluation-blank'],
        ['clean-start-first-report', 'clean-start-blank'],
        ['release-first-decision-card', 'release-checklist-blank'],
        ['incident-first-report', 'incident-runbook-blank'],
        ['demo-first-case-study', 'demo-case-study-blank'],
      ] as const;
      for (const [offset, [, filename, lecture, worksheetId]] of cards.entries()) {
        const directory = page.getByRole('region', { name: 'قوالب مسار الإنتاج داخل المحاضرات' });
        const cardId = 'production-worksheet-card-' + lecture;
        const cardLink = directory.locator('#' + cardId);
        const card = cardLink.locator('..');
        const [firstId, blankId] = destinations[offset];
        const example = card.getByRole('link', { name: `مثال تعبئة القالب · محاضرة ${lecture}`, exact: true });
        const download = card.getByRole('link', { name: `نزّل القالب الفارغ: ${filename}`, exact: true });
        await expect(cardLink).toHaveAttribute('href', `/learn/production/${lecture}#${worksheetId}`);
        await expect(example).toHaveAttribute('href', `/learn/production/${lecture}#${firstId}`);
        await expect(example).not.toHaveAttribute('download');
        await expect(download).toHaveAttribute('download', filename);
        expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await example.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${lecture}#${firstId}`);
        const heading = page.locator('#' + firstId);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        const report = heading.locator('..');
        await report.locator(`a[href="#${blankId}"]`).press('Enter');
        await expect(page.locator('#' + blankId)).toBeFocused();
        const blank = page.locator('#' + blankId).locator('..');
        await expect(blank.getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(PRODUCTION_WORKSHEET_TEXT[lecture]);
        await blank.getByRole('link', { name: 'ارجع لبطاقة القالب في الفهرس', exact: true }).press('Enter');
        await expect(page).toHaveURL('/templates#' + cardId);
        await expect(cardLink).toBeFocused();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toBe(0);
    } finally {
      await context.close();
    }
  });
}
