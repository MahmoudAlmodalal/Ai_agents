import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEETS } from '../src/lib/productionAnchors';

for (const javaScriptEnabled of [true, false]) {
  test(`the blank evidence index downloads from the loaded page with the connection off (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production#portfolio-evidence');
      const sheet = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
      await expect(sheet).toBeFocused();
      await expect(sheet).toContainText('فهرس فارغ لروابط أدلتك، مش حزمة ملفات المحاضرات');
      await sheet.locator('summary#portfolio-sheet-source').press('Enter');
      const source = sheet.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeVisible();
      const copy = sheet.getByRole('button', { name: 'نسخ القالب' });
      if (javaScriptEnabled) await expect(copy).toBeEnabled();
      else await expect(copy).toBeDisabled();
      const template = await source.inputValue();
      expect(template.match(/: لم يُشغّل/g)).toHaveLength(7);
      expect(template).toContain('integration-review.md');
      expect(template).toContain('case-study.md');
      expect(template).not.toContain('في المثال ظهر واجب واحد بالقائمة');
      expect(template.match(/إتاحة الدليل للمراجع المقصود/g)).toHaveLength(7);
      expect(template.match(/قياس أداء \(اختياري\)/g)).toHaveLength(7);
      expect(template).toContain('عدد المحاولات والوقت ووحدته');
      expect(template).toContain('الإصدار المرجعي وقياسه بنفس الظروف، أو المقارنة لم تُنفّذ / لا ينطبق');
      expect(template).not.toContain('ثانية واحدة في تجربة البحث المحدّدة');
      expect(template).toContain('لم تُتحقّق الإتاحة');
      expect(template).not.toContain('تقريره الخاص ما فتح للمراجع');
      const access = sheet.getByRole('complementary', { name: 'إتاحة الدليل للمراجع' });
      await expect(access).toContainText('خَلّي نتيجة الفحص كما هي');
      await expect(access).toContainText('لا تغيّر صلاحيات الملف');
      const partialAccess = access.getByText('التقرير فتح، بس مرفق النتيجة لا. شو أسجّل؟', { exact: true });
      expect((await partialAccess.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await partialAccess.press('Enter');
      await expect(partialAccess).toBeFocused();
      await expect(partialAccess.locator('..')).toContainText('التقرير متاح، مرفق النتيجة غير متاح للمراجع');
      expect(template).not.toContain('مرفق النتيجة غير متاح للمراجع');
      await expect(access.locator(':scope > p bdi[dir="ltr"]')).toHaveText('QA-21');
      await expect(access).toContainText('التقرير فتح؛ نتيجة الحالة المحدّدة مش ظاهرة للمراجع');
      await expect(access).toContainText('إتاحة السطر لم تُفحص');
      await expect(access).toContainText('غيابها بهالعرض ما بيعني إن الاختبار فشل');
      expect(template.match(/ما ظهر من الحالة والنسخة والنتيجة أو لم يُفحص الموضع/g)).toHaveLength(7);
      expect(template).not.toContain('QA-21');
      const redacted = access.getByText('الملخّص المنقّح فتح. هل فيه الدليل المطلوب؟', { exact: true });
      expect((await redacted.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await redacted.press('Enter');
      await expect(redacted).toBeFocused();
      const limitations = redacted.locator('..');
      await expect(limitations).toContainText('عدم إنشاء سجل لا يمكن مراجعته من هذا الملخّص');
      await expect(limitations).toContainText('نتيجة قراءة منقّحة من نفس الحالة والمحاولة');
      await expect(limitations).toContainText('سمِّها محاولة جديدة ووثّقها لحالها');
      expect(template.match(/إذا شاركت دليلًا منقّحًا/g)).toHaveLength(7);
      expect(template).toContain('ما لا يظهر، وهل الدليل من نفس المحاولة أو من إعادة منفصلة');
      expect(template).not.toContain('العنوان مطلوب');
      const check = access.getByRole('link', { name: 'شوف مثال فحص الرابط بصلاحيات المشاهد' });
      await expect(check).toHaveAttribute('href', '/learn/production/20#demo-sharing-check');
      expect((await check.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await expect(sheet.getByText(/الحالة ما اختبرت الحفظ بعد انقطاع الاتصال/)).toBeVisible();
      const report = sheet.getByRole('link', { name: 'افتح قالب توثيق الاختبار نفسه' });
      await expect(report).toHaveAttribute('href', '/learn/production/15#qa-evidence-worksheet');
      expect((await report.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const download = sheet.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md', exact: true });
      expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const reading = sheet.getByText('اقرأ القالب كاملًا على الصفحة', { exact: true });
      const readingText = reading.locator('..').locator('pre');
      await expect(readingText).toBeHidden();
      await context.setOffline(true);
      await reading.press('Enter');
      await expect(readingText).toBeVisible();
      expect(await readingText.textContent()).toBe(template);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await reading.press('Enter');
      await expect(readingText).toBeHidden();

      const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
      expect(file.suggestedFilename()).toBe('portfolio-evidence.md');
      expect(await readFile(await file.path(), 'utf8')).toBe(template);
      await expect(page).toHaveURL('/learn/production#portfolio-evidence');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('portfolio evidence points to the exact test inside a mixed report without filling the template', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production#portfolio-sheet-source');
    const summary = page.locator('#portfolio-sheet-source');
    const panel = summary.locator('..');
    if (!await panel.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
    const example = panel.getByRole('region', { name: 'تقرير واحد فيه أكثر من نتيجة. وين أشير داخل الملف؟' });
    await expect(example).toContainText('QA-11');
    await expect(example).toContainText('QA-12');
    await expect(example).toContainText('حالته «لم يُشغّل»');
    await expect(example).toContainText('لا تنقل نجاح الأولى إلى الثانية');
    const revision = example.getByText('الرابط نفسه، بس التقرير اتبدّل. أي نسخة أربط؟', { exact: true });
    expect((await revision.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await revision.press('Enter');
    await expect(revision).toBeFocused();
    const answer = revision.locator('..');
    await expect(answer).toHaveAttribute('open', '');
    await expect(answer).toContainText('معرّف تعديل ملف التقرير ومعرّف نسخة التطبيق');
    await expect(answer).toContainText('بدل ما تستبدل الدليل بنتيجة «ب»');
    await expect(answer).toContainText('تاريخ تصدير الملف مش تاريخ تشغيل الاختبار');
    await expect(answer).toContainText('وقت الفحص غير مؤكّد');
    await expect(answer).toContainText('أضف سطرًا جديدًا بدليله');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    expect((await template.inputValue()).match(/موضع الدليل داخل التقرير/g)).toHaveLength(7);
    await expect(template).toHaveValue(/معرّف الحالة أو عنوان القسم أو رقم الصفحة؛ لا ينطبق إذا ما فيه تقرير/);
    const body = await template.inputValue();
    expect(body.match(/نسخة التطبيق التي اختبرتها في هذه الحالة:/g)).toHaveLength(7);
    expect(body.match(/النسخة المحدّدة من ملف التقرير:/g)).toHaveLength(7);
    expect(body).toContain('غير متاحة / لا ينطبق؛ ليست معرّف نسخة التطبيق');
    expect(body.match(/وقت تشغيل الفحص ووقت تصدير الدليل:/g)).toHaveLength(7);
    await expect(template).not.toHaveValue(/QA-11|QA-12|يوم الاثنين|يوم الخميس/);
    const link = example.getByRole('link', { name: 'افتح مسودة لتوثيق كل حالة في تقرير الاختبار' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#starter-test-results');
    await expect(page.locator('#starter-test-results')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('portfolio evidence narrows a broad claim and leaves the downloadable sheet unfilled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production#portfolio-sheet-source');
    const summary = page.locator('#portfolio-sheet-source');
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const caseExample = panel.getByRole('region', { name: 'شو الجملة اللي بيدعمها الدليل فعلًا؟' });
    await expect(caseExample).toContainText('الحفظ شغّال على كل الأجهزة');
    await expect(caseExample).toContainText('الجوال وإعادة التحميل لم يُفحصا');
    await expect(caseExample).toContainText('لا توسّع الجملة الأولى');
    const combined = caseExample.getByText('عندي دليل لكل خطوة، بس من نسختين. بقدر أجمعهم؟', { exact: true });
    expect((await combined.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await combined.press('Enter');
    await expect(combined.locator('..')).toContainText('ب: ظهور سجل قديم بعد التحديث');
    await expect(combined.locator('..')).toContainText('على نفس النسخة وبنفس معرّف الواجب');
    await expect(combined.locator('..')).toContainText('الرحلة المجمّعة لم تُفحص');
    const duplicate = caseExample.getByText('عندي تقرير ونسخة PDF منه. أنسبهم لتجربتين؟', { exact: true });
    expect((await duplicate.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await duplicate.press('Enter');
    await expect(duplicate).toBeFocused();
    const duplicateExample = duplicate.locator('..');
    await expect(duplicateExample).toHaveAttribute('open', '');
    await expect(duplicateExample.locator('code')).toHaveText('RUN-07');
    await expect(duplicateExample).toContainText('تشغيل واحد، مش اثنين');
    await expect(duplicateExample).toContainText('علاقة الملفين بالتشغيل غير مؤكّدة');
    await expect(duplicateExample).toContainText('معرّف التشغيل الجديد وما شاهدته فيه كسطر مستقل');
    const performance = caseExample.getByText('قست وقت النسخة الجديدة بس. بقدر أقول إنها أسرع؟', { exact: true });
    expect((await performance.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await performance.press('Enter');
    await expect(performance).toBeFocused();
    await expect(performance.locator('..')).toContainText('المقارنة مع النسخة السابقة لم تُنفّذ');
    await expect(performance.locator('..')).toContainText('لنفس البحث والبيانات وظروف التشغيل');
    const retest = caseExample.getByText('أعدت الفحص بعد الإصلاح. شو أعرض عن النتيجتين؟', { exact: true });
    expect((await retest.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await retest.press('Enter');
    await expect(retest).toBeFocused();
    const retestExample = retest.locator('..');
    await expect(retestExample.getByText('FOCUS-01-A').locator('xpath=ancestor::div[1]')).toContainText('فشل على النسخة «أ»');
    await expect(retestExample.getByText('FOCUS-01-B').locator('xpath=ancestor::div[1]')).toContainText('التفعيل والحفظ لم يُفحصا في الإعادة');
    await expect(retestExample).toContainText('نتيجة الإعادة ما بتمسح الفشل الأول');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/الادّعاء الذي يدعمه الدليل:.*للدور والبيئة والنسخة/);
    await expect(source).toHaveValue(/إذا جمعت أكثر من نتيجة:.*الحالة والنسخة لكل دليل.*لم تُفحص/);
    await expect(source).not.toHaveValue(/ب: ظهور سجل قديم بعد التحديث/);
    await expect(source).not.toHaveValue(/ظهر الواجب في قائمة الطالب|كل الأجهزة|ثانية واحدة في تجربة البحث المحدّدة/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md' }).press('Enter'),
    ]);
    const downloaded = await readFile(await download.path(), 'utf8');
    expect(downloaded).toBe(await source.inputValue());
    expect(downloaded.match(/إذا أرفقت أكثر من ملف لنفس النتيجة/g)).toHaveLength(7);
    expect(downloaded).toContain('وهل الملفات نسخ من نفس التشغيل أو من تشغيل منفصل / غير مؤكّد / لا ينطبق');
    expect(downloaded).not.toMatch(/FOCUS-01-[AB]|أعدنا فحص الوصول للزر|RUN-07|تشغيل واحد، مش اثنين/);
    const keyboard = retestExample.getByRole('link', { name: 'راجع الفرق بين الوصول للزر وتفعيله' });
    expect((await keyboard.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await keyboard.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-keyboard-path');
    await expect(page.locator('#qa-proof-keyboard-path')).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const related = caseExample.getByRole('link', { name: 'راجع مثال خطوة نجحت وخطوة لم تُفحص' });
    expect((await related.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await related.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-partial-journey');
    await expect(page.locator('#qa-proof-partial-journey')).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('each worksheet links to the optional blank evidence index without transferring a result', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    let downloads = 0;
    page.on('download', () => downloads++);
    for (const { lesson, id, artifact } of PRODUCTION_WORKSHEETS) {
      await page.goto(`/learn/production/${lesson}#${id}`);
      const worksheet = page.locator(`summary#${id}`);
      const panel = worksheet.locator('..');
      if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const local = panel.getByRole('link', { name: `تنزيل القالب: ${artifact}`, exact: true });
      await expect(local).toBeVisible();
      const jump = panel.getByRole('link', { name: 'جهّز رابطًا لهالدليل في فهرس الإنجاز', exact: true });
      await expect(jump).toHaveAccessibleDescription(/النتيجة والنسخة ومعرّف الحالة.*الفهرس اختياري.*ما بينقل ملفاتك.*ولا بيحسب الفحص ناجح/);
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
      const summary = page.locator('summary#portfolio-sheet-source');
      await expect(summary).toBeFocused();
      const index = summary.locator('..');
      if (await index.getAttribute('open') === null) await summary.press('Enter');
      await expect(index.getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/النتيجة الفعلية ورابط الدليل: لم يُشغّل/);
      const section = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
      await expect(section.locator(`a[href="/learn/production/${lesson}#evidence-title"]`)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
    expect(downloads).toBe(0);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the portfolio index distinguishes the required output from each blank worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const portfolio = '/learn/production#portfolio-evidence';
      let downloads = 0;
      page.on('download', () => downloads++);
      await page.goto(portfolio);
      const directory = page.getByRole('navigation', { name: 'ارجع إلى مخرجات المحاضرات' });
      await expect(directory).toContainText('فتح القالب ما بيبدأ تنزيل');
      for (const { lesson, id, artifact } of PRODUCTION_WORKSHEETS) {
        const output = directory.getByRole('link', { name: 'راجع المخرج المطلوب: ' + artifact, exact: true });
        const worksheet = directory.getByRole('link', { name: 'افتح قالب المحاضرة الفارغ: ' + artifact, exact: true });
        for (const link of [output, worksheet]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(worksheet.locator('../..').locator('bdi[dir="ltr"]')).toHaveText(artifact);
        await expect(output).toHaveAttribute('href', `/learn/production/${lesson}#evidence-title`);
        await expect(worksheet).not.toHaveAttribute('download');
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
        await worksheet.press('Enter');
        await expect(page).toHaveURL(`/learn/production/${lesson}#${id}`);
        const summary = page.locator(`summary#${id}`);
        await expect(summary).toBeFocused();
        await expect(summary).toBeInViewport();
        const panel = summary.locator('..');
        if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
        await expect(panel.getByRole('link', { name: 'تنزيل القالب: ' + artifact, exact: true })).toBeVisible();
        await page.goBack();
        await expect(page).toHaveURL(portfolio);
      }
      expect(downloads).toBe(0);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`portfolio shortcuts reach the blank template or exact guidance (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const downloads: string[] = [];
      page.on('download', file => downloads.push(file.suggestedFilename()));
      await page.goto('/learn/production#portfolio-evidence');
      const summary = page.locator('#portfolio-sheet-source');
      await summary.press('Enter');
      const panel = summary.locator('..');
      await expect(panel).toHaveAttribute('open', '');
      const index = panel.getByRole('navigation', { name: 'اختصارات فهرس الأدلة' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(4);
      await page.keyboard.press('Tab');
      await expect(links.first()).toBeFocused();
      for (const link of await links.all()) {
        const hash = (await link.getAttribute('href'))!;
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/learn/production' + hash);
        const heading = page.locator(hash);
        await expect(heading).toBeFocused();
        await expect.poll(() => heading.evaluate(el => el.getBoundingClientRect().top >=
          (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
      }
      expect(downloads).toEqual([]);
      await links.first().press('Enter');
      await page.keyboard.press('Tab');
      await expect(panel.getByText('اقرأ القالب كاملًا على الصفحة', { exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(template).toBeFocused();
      const downloadLink = panel.getByRole('link', { name: 'تنزيل القالب: portfolio-evidence.md', exact: true });
      await context.setOffline(true);
      const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
      expect(await readFile(await download.path(), 'utf8')).toBe(await template.inputValue());
      const back = panel.getByRole('link', { name: 'ارجع لاختصار القالب الفارغ', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(back).toHaveAttribute('href', '#portfolio-shortcut-blank-template');
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-shortcut-blank-template');
      await expect(links.first()).toBeFocused();
      await expect(links.first()).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(links.nth(1)).toBeFocused();
      await page.emulateMedia({ media: 'print' });
      await expect(back).toBeHidden();
      await page.emulateMedia({ media: 'screen' });
      expect(downloads).toEqual(['portfolio-evidence.md']);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a filtered portfolio screenshot supports visible rows, not the whole list or export', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production#portfolio-sheet-source');
    const mainSummary = page.locator('#portfolio-sheet-source');
    const panel = mainSummary.locator('..');
    if (await panel.getAttribute('open') === null) await mainSummary.press('Enter');
    const summary = panel.getByText('لقطة الشاشة بتعرض ثلاث نتائج. هل هي كل النتائج؟', { exact: true });
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example).toContainText('ظهر ثلاثة صفوف في الصفحة الأولى مع فلتر الواجبات المفتوحة');
    await expect(example).toContainText('التصدير لم يُفحص');
    await expect(example).toContainText('الفلتر أو الصفحة غير مؤكّدَين');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/الفلتر والصفحة المؤكّدان أو غير معروفين.*وما لم يُفحص من بقية النتائج أو ملف التصدير/);
    await expect(field).not.toHaveValue(/ظهر ثلاثة صفوف/);
    const link = example.getByRole('link', { name: 'راجع فحص صفوف التصدير في محاضرة ١٨' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-report-row-scope');
    await expect(page.locator('#release-report-row-scope')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('portfolio examples return to their exact shortcut rows without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production#portfolio-sheet-source');
    const summary = page.locator('summary#portfolio-sheet-source');
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const links = [
      ['exact-evidence', 'مكان الدليل'],
      ['claim-scope', 'حدود الدليل'],
      ['reviewer-access', 'إتاحة الدليل'],
    ] as const;
    for (const [target, label] of links) {
      const shortcut = panel.locator(`#portfolio-shortcut-${target}`);
      await shortcut.press('Enter');
      const heading = panel.locator(`h3#portfolio-${target}`);
      await expect(heading).toBeFocused();
      const returnLink = heading.locator('..').getByRole('link', { name: `ارجع لاختصار ${label}`, exact: true });
      expect((await returnLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await returnLink.press('Enter');
      await expect(shortcut).toBeFocused();
      await expect(shortcut).toBeInViewport();
      await expect(panel).toHaveAttribute('open', '');
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.emulateMedia({ media: 'print' });
    await expect(panel.getByRole('link', { name: /^ارجع لاختصار / })).toHaveCount(0);
  } finally {
    await context.close();
  }
});

test('reviewer access does not establish that portfolio evidence can be public', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production#portfolio-sheet-source');
    const summary = page.locator('summary#portfolio-sheet-source');
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const question = panel.getByText('المراجع قدر يفتح الدليل. هل بنحط نفس الرابط في النسخة العامة؟', { exact: true });
    await question.press('Enter');
    const example = question.locator('..');
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText('REVIEW-21');
    await expect(example).toContainText('مش صلاحية الرابط للنشر أو وصول زائر بلا حساب');
    await expect(example).toContainText('بدون الرابط الخاص');
    await expect(example).toContainText('فحص الزائر لم يُنفّذ');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا اختلف جمهور التسليم عن جمهور النشر:.*نسخة مسموحة لكل جمهور.*نتيجة الوصول لكل جمهور/);
    await expect(field).not.toHaveValue(/REVIEW-21|المراجع المصرّح له فتح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the before-and-after test links to the precise evidence handoff without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-baseline-failures');
    const question = page.locator('#qa-proof-baseline-failures');
    if (await question.locator('..').getAttribute('open') === null) await question.press('Enter');
    const link = question.locator('..').getByRole('link', { name: 'شوف كيف توثّق نتيجة قبل وبعد الإصلاح في ملف الإنجاز', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production#portfolio-retest-evidence');
    const example = page.locator('#portfolio-retest-evidence');
    await expect(example).toBeFocused();
    await expect(example).toBeInViewport();
    if (await example.locator('..').getAttribute('open') === null) await example.press('Enter');
    await expect(example.locator('..')).toContainText('التفعيل والحفظ لم يُفحصا في الإعادة');
    await expect(example.locator('..')).toContainText('نتيجة الإعادة ما بتمسح الفشل الأول');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('each portfolio example opens the same blank worksheet directly without downloading it', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production#portfolio-sheet-source');
    const summary = page.locator('#portfolio-sheet-source');
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    const original = await blank.inputValue();
    let downloads = 0;
    page.on('download', () => downloads++);
    for (const [shortcut, sectionName, label] of [
      ['حدّد مكان الدليل داخل التقرير', 'تقرير واحد فيه أكثر من نتيجة. وين أشير داخل الملف؟', 'دوّن مكان دليلك في القالب الفارغ'],
      ['اضبط الجملة حسب اللي فُحص', 'شو الجملة اللي بيدعمها الدليل فعلًا؟', 'اكتب حدود دليلك في القالب الفارغ'],
      ['تأكّد شو بيقدر المراجع يفتح', 'إتاحة الدليل للمراجع', 'دوّن شو متاح للمراجع في القالب الفارغ'],
    ]) {
      await panel.getByRole('link', { name: shortcut, exact: true }).press('Enter');
      await expect(panel.getByRole('heading', { name: sectionName, exact: true })).toBeFocused();
      const apply = panel.getByRole('link', { name: label, exact: true });
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(apply).not.toHaveAttribute('download');
      await apply.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-blank-template');
      await expect(panel.getByRole('heading', { name: 'القالب الفارغ لأدلة ملف الإنجاز', exact: true })).toBeFocused();
      await expect(blank).toHaveValue(original);
      await expect(panel).toHaveAttribute('open', '');
    }
    expect(downloads).toBe(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
