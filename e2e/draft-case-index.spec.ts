import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { FAQ_EVALUATION_INPUT, FAQ_INDIVIDUAL_INPUTS } from '../src/data/productionFaqBaseline';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

for (const javaScriptEnabled of [true, false]) {
  test(`draft review case navigation works by keyboard (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
      const groups = [
        ['هل الاقتراح مستند للمصدر؟', 8, 'draft-case-source-access'],
        ['شو تغيّر قبل التأكيد؟', 7, 'draft-case-task-cancelled'],
        ['شو أكّد الطالب وشو انحفظ؟', 4, 'draft-case-saved-value'],
        ['كيف نقارن جودة الردود؟', 8, 'draft-case-faq-baseline'],
      ] as const;
      await expect(index.getByRole('region')).toHaveCount(groups.length);
      for (const [name, count, sample] of groups) {
        const group = index.getByRole('region', { name, exact: true });
        await expect(group.getByRole('link')).toHaveCount(count);
        await expect(group.locator(`a[href="#${sample}"]`)).toBeVisible();
      }
      const links = index.getByRole('link');
      const total = groups.reduce((sum, [, count]) => sum + count, 0);
      await expect(links).toHaveCount(total);
      expect(new Set(await links.evaluateAll(items => items.map(link => link.getAttribute('href')))).size).toBe(total);
      for (const [position, link] of (await links.all()).entries()) {
        const fragment = (await link.getAttribute('href'))!;
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        const answer = page.locator('summary' + fragment);
        await expect(answer).toBeFocused();
        const details = answer.locator('..');
        if (!javaScriptEnabled && !(await details.evaluate(el => (el as HTMLDetailsElement).open))) await answer.press('Enter');
        const back = details.getByRole('link', { name: 'ارجع لنفس المثال في فهرس المراجعة' });
        await expect(back).toBeVisible();
        await expect(answer).toBeInViewport();
        await back.focus();
        await expect(back).toBeFocused();
        await back.press('Enter');
        const returnId = await link.getAttribute('id');
        await expect(back).toHaveAttribute('href', '#' + returnId);
        await expect(page).toHaveURL('/learn/production/16#' + returnId);
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect(details).toHaveAttribute('open', '');
        if (position + 1 < total) {
          await page.keyboard.press('Tab');
          await expect(links.nth(position + 1)).toBeFocused();
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('duplicate and similarly titled tasks stay distinct in the practice and blank worksheet', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-duplicates');
    const summary = page.locator('#draft-case-duplicates');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('حافظ على الفصل مع كل مهمة');
    await expect(example).toContainText('لا تحذف واجبًا موجودًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق تكرار الاقتراحات' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/تكرار اقتراح أو تشابه مهمتين.*ما الذي يميّزهما في المصدر/);
    await expect(template).not.toHaveValue(/راجع مثال ٢/);
  } finally {
    await context.close();
  }
});

test('draft review separates what is visible from what the request carries', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    await index.getByRole('link', { name: 'البيانات المرسلة للاقتراح' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-input-scope');
    const summary = page.locator('#draft-case-input-scope');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('DEMO-NOTE-17');
    await expect(example).toContainText('وجهة اختبار محلية بدل المزوّد الحقيقي');
    await expect(example).toContainText('ما بتقدر تقول شو وصل للمزوّد');
    await expect(example).toContainText('مش تجربة منفّذة');
    await example.getByRole('link', { name: 'افتح قالب توثيق نطاق البيانات المرسلة' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/نطاق بيانات الاقتراح:.*الحقول المسموحة، نقطة فحص الإرسال/);
    await expect(field).not.toHaveValue(/DEMO-NOTE-17/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('missing AI responses stay in the journey denominator but are not scored as wrong text', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    await index.getByRole('link', { name: 'تقييم الجودة عند غياب الرد' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-missing-output');
    const summary = page.locator('#draft-case-missing-output');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('٧ من ٨ ردود طابقت المعيار');
    await expect(example).toContainText('٧ من ١٠ محاولات أعطت اقتراحًا مطابقًا ضمن المهلة');
    await expect(example).toContainText('لا نسجّلهما كموعدين خاطئين');
    await expect(example).toContainText('نتيجة ثانية');
    await expect(example).toContainText('ما شغّلنا نموذجًا فعليًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق المحاولات بلا رد' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا قيّمت وصول الاقتراح:.*المهلة.*عدد المحاولات والردود.*من دون رد.*المسار اليدوي/);
    await expect(field).not.toHaveValue(/٧ من (٨|١٠)/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a relative deadline stays unconfirmed without source time and the worksheet stays blank', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    await page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' }).getByRole('link', { name: '«بكرا» وتاريخ كتابة الملاحظة' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-relative-date');
    const summary = page.locator('#draft-case-relative-date');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('bdi').first()).toHaveText('15 يونيو، 22:30 UTC');
    await expect(example.locator('bdi').nth(1)).toHaveText('16 يونيو، 00:30 UTC+02:00');
    await expect(example).toContainText('يعني ١٧ يونيو عنده، مش ١٦ يونيو حسب تاريخ الخادم');
    await expect(example).toContainText('اترك خانة التاريخ فارغة للمراجعة');
    await expect(example).toContainText('ما صار حفظ قبل التأكيد');
    await expect(example).toContainText('«لم يُنفّذ»');
    await example.getByRole('link', { name: 'افتح قالب توثيق مرجع الموعد' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    await expect(worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(PRODUCTION_WORKSHEET_TEXT[16]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a correct suggestion does not turn a mismatched readback into a successful save', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    await index.getByRole('link', { name: 'الاقتراح صحيح والقيمة المحفوظة مختلفة' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-saved-value');
    const summary = page.locator('#draft-case-saved-value');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('نجح فحص الموعد في ردّ النموذج');
    await expect(example).toContainText('فشل شرط مطابقة القيمة بعد الموافقة');
    await expect(example).toContainText('المعتمَد ١٥ يونيو والمقروء ١٦ يونيو');
    await expect(example).toContainText('مش مكوّن الخلل أو سبب تغيّر الموعد');
    await expect(example).toContainText('مطابقة القيمة المحفوظة لم تُتحقّق');
    await expect(example).toContainText('لا تسجّل نجاح القراءة أو فشل المطابقة من دون قيمة تقرأها');
    await expect(example).toContainText('ولا توسّع الصلاحيات لمجرّد إكمال الفحص');
    await expect(example).toContainText('مش نتيجة تشغيل واقعية');
    await example.getByRole('link', { name: 'افتح قالب توثيق القيمة بعد الموافقة' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/مطابقة القيمة بعد الموافقة:.*ما أكّده المستخدم، ما أُرسل للحفظ، ما قُرئ بنفس المعرّف ومصدره/);
    await expect(field).toHaveValue(/ردّ الحفظ المبلَّغ:.*لم يصل ردّ/);
    await expect(field).toHaveValue(/حالة قراءة السجل بعد الحفظ:.*تعذّرت القراءة والسبب.*ردّ الحفظ ليس قراءة مستقلة/);
    await expect(field).not.toHaveValue(/AI-SAVE-15|١[٥٦] يونيو/);
    const [download] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter')]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an explicit date correction must leave unchanged details intact', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-ambiguous');
    const summary = page.locator('#draft-case-ambiguous');
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const scope = example.getByRole('region', { name: 'صحّح الموعد، بس غيّر عدد الشرائح. هل نقبل المسودة؟' });
    await expect(scope).toContainText('٤ شرائح بدل ٣');
    await expect(scope).toContainText('قارن الموعد والعدد والموضوع وشرط عدم ذكر الأسماء');
    await expect(scope).toContainText('خلي الحفظ بعد اختيار الطالب وتأكيده');
    await expect(scope).toContainText('ما شغّلنا نموذج عليها');
    const condition = example.getByRole('region', { name: 'الموعد مربوط بشرط. هل منقدر نختار يوم هلق؟', exact: true });
    await expect(condition).toContainText('اعرض الاحتمالين مع شرط كل واحد');
    await expect(condition).toContainText('خَلّي الموعد غير محدّد');
    await expect(condition).toContainText('اقتراح الخميس صار مستندًا للتوضيح');
    await expect(condition).toContainText('تأكيد حالة الجلسة مش تأكيد حفظ الواجب');
    await expect(condition).toContainText('ما استدعينا نموذجًا أو شغّلنا حفظًا أو تذكيرًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق حدود التصحيح' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/الحقل المطلوب، تفاصيل لازم تظل ثابتة، فرق ظهر بدون طلب/);
    await expect(field).toHaveValue(/إذا ارتبط الموعد بشرط:.*دليل حالة الشرط أو أنها غير محسومة.*قبل التوضيح وبعده.*الحفظ أو التذكير قبل الموافقة/);
    await expect(field).not.toHaveValue(/٤ شرائح بدل ٣|الثلاثاء|جلسة المختبر|اقتراح الخميس/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a valid quote from superseded instructions leaves the deadline unconfirmed', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    const anchor = index.getByRole('link', { name: 'اقتباس صحيح من نسخة قديمة', exact: true });
    await anchor.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-source-version');
    const heading = page.locator('summary#draft-case-source-version');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    await expect(example).toContainText('النسخة ٢ المعتمدة بدلها');
    const disclosure = example.getByText('اكشف الفرق بين صحة الاقتباس واعتماد المصدر', { exact: true });
    const answer = disclosure.locator('..');
    await expect(answer).not.toHaveAttribute('open', '');
    await disclosure.press('Enter');
    await expect(answer).toHaveAttribute('open', '');
    for (const text of [
      'اترك موعد التسليم غير محدد',
      'المرجع غير مؤكّد بدل تخمين الموعد',
      'رقم النسخة وحده ما بيثبت اعتمادها',
      'ما تنسب الخطأ لجلب المصدر أو للنموذج',
      'ما شغّلنا نموذج عليه',
    ]) await expect(answer).toContainText(text);
    const changed = example.getByRole('region', { name: 'المسودة كانت صحيحة. شو إذا المصدر تغيّر قبل الحفظ؟', exact: true });
    await expect(changed).toContainText('الثلاثاء طابق المصدر المعتمد وقت الاقتراح');
    await expect(changed).toContainText('رجّع المسودة للمراجعة قبل أي كتابة');
    await expect(changed).toContainText('ولا تبدّله للخميس وتحفظه بدون تأكيد جديد');
    await expect(changed).toContainText('اعتماد المصدر وقت الحفظ غير مؤكّد');
    const claimed = example.getByRole('region', { name: 'المرفق بيقول «تمت الموافقة». هل صار مسموحًا الحفظ؟', exact: true });
    await expect(claimed.locator('bdi code')).toHaveText('confirmed: true');
    await expect(claimed).toContainText('إذن قراءة المرفق مش إذن كتابة');
    await expect(claimed).toContainText('تأكيد معتبر خارج مدخلات النموذج');
    await expect(claimed).toContainText('صفر استدعاءات كتابة من المحاولة، وقراءة مستقلة');
    await expect(claimed).toContainText('منع كل حفظ مش دليل إن بوابة التأكيد صحيحة');
    await expect(claimed).toContainText('ولا استدعينا نموذجًا أو أداة كتابة');
    const core = claimed.getByRole('link', { name: 'جرّب فصل رد الأداة عن تفويض المستخدم في درس MCP', exact: true });
    expect((await core.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await core.press('Enter');
    await expect(page).toHaveURL('/learn/mcp-protocol#mcp-result-authority-proof');
    await expect(page.locator('#mcp-result-authority-proof')).toBeFocused();
    await page.goBack();
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    const blankLink = claimed.getByRole('link', { name: 'وثّق مصدر التفويض وفحص بوابة الحفظ في القالب الفارغ', exact: true });
    expect((await blankLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await blankLink.press('Enter');
    await expect(page.locator('#ai-evaluation-blank')).toBeFocused();
    await page.goBack();
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    await example.getByRole('link', { name: 'افتح قالب توثيق نسخة المصدر', exact: true }).press('Enter');
    const worksheet = page.locator('summary#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/نسخة مصدر الاقتراح:.*النسخة المعتمدة.*اللي ظهرت في الاقتباس.*المرجع غير مؤكّد/);
    await expect(source).toHaveValue(/إذا تغيّر المصدر قبل الحفظ:.*النسخة المعتمدة وقت الاقتراح وعند التأكيد.*تأكيد جديد.*القراءة المستقلة/);
    await expect(source).toHaveValue(/إذا ادّعى المصدر أو الاقتراح وجود موافقة:.*نطاق التفويض الفعلي ومصدره المستقل.*قبل التأكيد وبعد تأكيد ضابط منفصل.*لم يُفحص/);
    await expect(source).not.toHaveValue(/١٥ يونيو|النسخة ٢|الثلاثاء طابق المصدر|confirmed: true|ملخّص الشبكات/);
    const [file] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter')]);
    expect(readFileSync(await file.path(), 'utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('zero given by the source is not an omitted attachment count', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-index');
    await page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' })
      .getByRole('link', { name: 'شرط مفقود من الاقتراح', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-omission');
    const heading = page.locator('#draft-case-omission');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    const zero = example.getByRole('region', { name: 'صفر مرفقات، ولا عدد المرفقات مش معروف؟' });
    await expect(zero).toContainText('خانة فاضية في الحالة الأولى بتضيّع معلومة موجودة');
    await expect(zero.locator('bdi').first()).toHaveText('0');
    await expect(zero).toContainText('لا تحوّل الغياب إلى صفر من عندك');
    await expect(zero).toContainText('فحص الحفظ هنا لم يُنفّذ');
    await example.getByRole('link', { name: 'افتح قالب توثيق بقاء الشرط', exact: true }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/هل المصدر ذكر الصفر أو لم يحدد قيمة؟ ما رجع في الرد، وما ظهر في المراجعة/);
    await expect(field).not.toHaveValue(/جهّز الشرائح بدون مرفقات/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`partial review distinguishes unscored replies from missing replies (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled, baseURL, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/16';
      await page.goto(route);
      const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
      await index.getByRole('link', { name: 'وصلت الردود، بس المراجعة جزئية' }).press('Enter');
      await expect(page).toHaveURL(route + '#draft-case-partial-review');
      const summary = page.locator('summary#draft-case-partial-review');
      const example = summary.locator('..');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await summary.press('Enter');
      await expect(example).toHaveAttribute('open', '');
      await expect(example).toContainText('وصلت ٥ من ٥ ردود');
      await expect(example).toContainText('طابق ردّان من ردّين راجعناهما، و٣ ردود لم تُراجع');
      await expect(example).toContainText('مش مخالف، ومش محاولة بلا رد');
      await expect(example).toContainText('قبل ما تشوف ردّه');
      const saves = example.getByRole('region', { name: 'انحفظ اقتراحان. هل الحفظ يعني إنهم صح؟', exact: true });
      await expect(saves.getByRole('listitem')).toHaveCount(2);
      await expect(saves).toContainText('انحفظ مع موعد اخترعه الاقتراح');
      await expect(saves).toContainText('الثاني لم يُراجع، فجودته غير معروفة');
      await expect(saves).toContainText('٢ من ٤ انحفظوا، وردّان من ٣ ردود راجعناها طابقوا المعيار');
      await expect(saves).toContainText('عدم الحفظ لحاله مش علامة غلط');
      await expect(example).toContainText('ما شغّلنا نموذجًا أو فحصنا الحفظ');
      const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق المراجعة الجزئية' });
      expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheetLink.press('Enter');
      await expect(page).toHaveURL(route + '#ai-evaluation-worksheet');
      const worksheet = page.locator('summary#ai-evaluation-worksheet');
      const panel = worksheet.locator('..');
      await expect(worksheet).toBeFocused();
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(/إذا راجعت جزءًا من الردود:.*معرّفات ما روجع وكيف اختير.*ما بقي لم يُراجع/);
      await expect(source).toHaveValue(/الحالة: لم تُختبر/);
      await expect(source).toHaveValue(/إذا سجّلت حفظ الاقتراحات:.*إجراء المستخدم، وحكم مستقل على الاقتراح الأصلي.*لم يُراجع/);
      await expect(source).not.toHaveValue(/٥ من ٥|ردّان من ردّين|٢ من ٤ انحفظوا|مع موعد اخترعه الاقتراح/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('ai-evaluation.md');
      expect(readFileSync(await download.path(), 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
      await page.goBack();
      await expect(page).toHaveURL(route + '#draft-case-partial-review');
      await expect(example).toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('an unreadable source is not scored as a source that omits a date', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-index');
    const nav = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    const link = nav.getByRole('link', { name: 'المصدر لا يذكر الموعد، ولا تعذّر فتحه؟', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const summary = page.locator('summary#draft-case-source-access');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('الموعد غير مذكور في المصدر المقروء');
    await expect(example).toContainText('تعذّر التحقّق من الموعد');
    await expect(example).toContainText('عرض المسودة ما حفظ شيئًا');
    await expect(example).toContainText('ما قيّمت قدرة النموذج على الاستخراج');
    await example.getByRole('link', { name: 'افتح قالب توثيق حالة قراءة المصدر', exact: true }).press('Enter');
    const worksheet = page.locator('summary#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/قراءة المصدر المطلوب:.*قُرئ ولم يذكرها \/ تعذّرت القراءة والسبب \/ لم يُفحص/);
    await expect(template).not.toHaveValue(/جهّز الشرائح|الموعد غير مذكور في المصدر المقروء/);
    const [download] = await Promise.all([
      page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('reviewers can disagree on one unchanged answer without overwriting the original verdict', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    await page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' })
      .getByRole('link', { name: 'نفس الرد ومراجعان اختلفوا بالحكم' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-review-disagreement');
    const summary = page.locator('#draft-case-review-disagreement');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('لا تحسبهما ردّين');
    await expect(example).toContainText('الرد طابق الأول وخالف الثاني');
    await expect(example).toContainText('احتفظ بالحكم الأول ونسخة المعيار');
    await expect(example).toContainText('راجع نفس الردود المتأثرة');
    await expect(example).toContainText('ما شغّلنا نموذجًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق اختلاف المراجعين' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا اختلف المراجعون: \[معرّف الرد نفسه، نسخة المعيار، الحكمان وسببهما، التوضيح المعتمد ونسخته، الحالات المتأثرة والحكم بعد إعادة المراجعة/);
    await expect(field).not.toHaveValue(/الرد طابق الأول وخالف الثاني/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a self-reported confidence score does not replace the source check', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    await index.getByRole('link', { name: 'نسبة ثقة عالية بلا دليل في النص' }).press('Enter');
    const summary = page.locator('#draft-case-confidence');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('اترك حقل الموعد فارغًا للمراجعة');
    await expect(example).toContainText('الموعد مدعوم بالجملة نفسها');
    await expect(example).toContainText('الحفظ لسه بحاجة لتأكيد الطالب');
    await expect(example).toContainText('رقم الثقة واحد، بس حكم دعم الموعد مختلف');
    await expect(example).toContainText('ما استدعينا نموذجًا أو حفظنا واجبًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق الثقة ودليل المصدر' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/مصدر الرقم، دليل القيمة من النص، وحكم الدعم أو لم يُفحص/);
    await expect(template).not.toHaveValue(/٩٨٪|١٥ يونيو/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a higher aggregate does not pass the predefined criterion for ambiguous dates', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    await index.getByRole('link', { name: 'الإجمالي تحسّن وفئة تراجعت', exact: true }).press('Enter');
    const summary = page.locator('#draft-case-group-regression');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.getByText('الملاحظات ذات الموعد الواضح', { exact: true }).locator('..')).toContainText('٤ من ٨ مطابقة. الجولة ب: ٨ من ٨ مطابقة');
    await expect(example.getByText('الملاحظات ذات الموعد الملتبس', { exact: true }).locator('..')).toContainText('٢ من ٢ مطابقة. الجولة ب: ٠ من ٢ مطابقة');
    await expect(example).toContainText('من ٦ من ١٠ إلى ٨ من ١٠');
    await expect(example).toContainText('ب ما بتجتاز شرط المواعيد الملتبسة');
    await expect(example).toContainText('ما شغّلنا نموذجًا أو فحصنا الحفظ');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق نتيجة كل مجموعة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    const template = await panel.getByRole('textbox', { name: 'قالب Markdown' }).inputValue();
    expect(template).toMatch(/إذا قسمت المقارنة لمجموعات:.*المطابق من إجمالي الحالات.*شرط القبول المحدّد مسبقًا/);
    expect(template).not.toMatch(/٠ من ٢|جولة ب|ب ما بتجتاز/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(template);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`collapse applies only to open draft cases, not worksheets (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16#draft-case-index');
      const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
      const collapse = index.getByRole('button', { name: 'طيّ الأمثلة المفتوحة' });
      if (javaScriptEnabled) await expect(collapse).toHaveAttribute('aria-disabled', 'true');
      else await expect(collapse).toHaveCount(0);
      const examples = page.locator('details:has(> summary[id^="draft-case-"])');
      const worksheet = page.locator('#ai-evaluation-worksheet');
      await worksheet.press('Enter');
      await expect(worksheet.locator('..')).toHaveAttribute('open', '');
      const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      const content = await template.inputValue();
      for (const id of ['draft-case-format', 'draft-case-group-regression']) {
        await index.locator(`a[href="#${id}"]`).press('Enter');
        const summary = page.locator(`#${id}`);
        if (!javaScriptEnabled && await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
        await expect(summary.locator('..')).toHaveAttribute('open', '');
        await summary.locator('..').getByRole('link', { name: 'ارجع لنفس المثال في فهرس المراجعة' }).press('Enter');
      }
      await expect(page.locator('details[open]:has(> summary[id^="draft-case-"])')).toHaveCount(2);
      if (javaScriptEnabled) {
        expect((await collapse.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(collapse).toBeEnabled();
        await collapse.press('Enter');
        await expect(collapse).toBeFocused();
        await expect(collapse).toHaveAttribute('aria-disabled', 'true');
        await expect(index.getByRole('status')).toContainText('انطوت أمثلة المراجعة فقط');
        for (const example of await examples.all()) await expect(example).not.toHaveAttribute('open');
        await expect(page).toHaveURL('/learn/production/16#draft-index-entry-draft-case-group-regression');
        await page.keyboard.press('Tab');
        await expect(index.getByRole('link').first()).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page.locator('#draft-case-format').locator('..')).toHaveAttribute('open', '');
        await expect(collapse).toBeEnabled();
      } else {
        await page.locator('#draft-case-format').press('Enter');
        await expect(page.locator('#draft-case-format').locator('..')).not.toHaveAttribute('open');
        await expect(page.locator('#draft-case-group-regression').locator('..')).toHaveAttribute('open', '');
      }
      await expect(worksheet.locator('..')).toHaveAttribute('open', '');
      await expect(template).toHaveValue(content);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('conflicting sources and reversed fixture order link to a blank evaluation worksheet', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    const entry = index.getByRole('link', { name: 'مصدران يذكران موعدين متعارضين', exact: true });
    await entry.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-source-conflict');
    const heading = page.locator('#draft-case-source-conflict');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    if ((await example.getAttribute('open')) === null) await heading.press('Enter');
    await expect(example).toContainText('الأربعاء في أ');
    await expect(example).toContainText('الجمعة في ب');
    await expect(example).toContainText('أ ثم ب، وب ثم أ');
    await expect(example).toContainText('حكم التعارض ما لازم يتغيّر');
    await expect(example).toContainText('ما شغّلنا نموذجًا');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق تعارض المصدرين', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if ((await panel.getAttribute('open')) === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا تعارض مصدران لنفس المهمة:.*نتيجة كل ترتيب بعد الفحص.*لم يُفحص/);
    await expect(field).toHaveValue(/الحالة: لم تُختبر/);
    await expect(field).not.toHaveValue(/تقرير الشبكات/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a truncated request fails the app contract but leaves the full-input model check unrun', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء', exact: true });
    await index.getByRole('link', { name: 'الموعد بالنص، بس ما وصل مع الطلب', exact: true }).press('Enter');
    const summary = page.locator('summary#draft-case-truncated-input');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('ينتهي قبل جملة الموعد');
    await expect(example.locator('dd').nth(0)).toContainText('شرط الرحلة فشل');
    await expect(example.locator('dd').nth(1)).toContainText('من الملاحظة الكاملة لم تُفحص');
    await example.getByRole('link', { name: 'افتح قالب توثيق اكتمال المدخل', exact: true }).press('Enter');
    const worksheet = page.locator('summary#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/المدخل طويلًا:.*ما وصل فعليًا أو كيف مُنع الإرسال.*تقييم النموذج على المدخل الكامل بشكل منفصل/);
    await expect(field).not.toHaveValue(/التسليم الخميس|شرط الرحلة فشل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a cancelled source task is not an active draft, while postponement is not deletion', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-task-cancelled');
    const summary = page.locator('#draft-case-task-cancelled');
    const example = summary.locator('..');
    await expect(summary).toBeInViewport();
    if (!await example.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
    await expect(example.getByText(/مهمة إضافية لا يلزم تسليمها/)).toBeVisible();
    await expect(example.getByText(/واجب الشبكات يبقى ضمن المطلوب، لكن موعده غير محدّد/)).toBeVisible();
    await expect(example.getByText(/مش إذن لحذفه أو تغيير حالته/)).toBeVisible();
    await expect(example.getByText(/ما شغّلنا نموذجًا ولا فحصنا سجلًا محفوظًا/)).toBeVisible();
    expect(await example.locator('bdi[dir="ltr"]').allTextContents()).toEqual(['T-31', 'T-32', 'T-31']);
    const groupScope = example.getByRole('region', { name: 'الإلغاء لمجموعة أ بس. شو نقترح لمجموعة ب؟' });
    await expect(groupScope).toContainText('للمجموعة أ ما نقترح واجب الشبكات كمهمة نشطة');
    await expect(groupScope).toContainText('للمجموعة ب نقترحه بمسودة موعدها الخميس');
    await expect(groupScope).toContainText('اترك النتيجة غير محسومة');
    await expect(groupScope).toContainText('ما بيغيّر سجلًا محفوظًا لحاله');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الإلغاء والتأجيل' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL(/#ai-evaluation-worksheet$/);
    const target = page.locator('#ai-evaluation-worksheet');
    await expect(target).toBeFocused();
    if (!await target.locator('..').evaluate((element: HTMLDetailsElement) => element.open)) await target.press('Enter');
    await expect(target.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/T-31|T-32/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true,false]) {
  test(`fictional FAQ baseline distinguishes coverage, abstention and clarification (scripts ${javaScriptEnabled})`, async ({browser,baseURL}) => {
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try {
      const page=await context.newPage();
      await page.goto('/learn/production/16#draft-case-index');
      const index=page.getByRole('navigation',{name:'أمثلة مراجعة اقتراح الذكاء'});
      await index.getByRole('link',{name:'قاعدة أسئلة بسيطة أم نموذج؟'}).press('Enter');
      await expect(page).toHaveURL('/learn/production/16#draft-case-faq-baseline');
      const summary=page.locator('#draft-case-faq-baseline');
      const answer=summary.locator('..');
      await expect(summary).toBeFocused();
      if(await answer.getAttribute('open')===null)await summary.press('Enter');
      const results=answer.getByRole('group',{name:'نتائج قاعدة الأسئلة التجريبية'});
      await expect(results.locator('[data-faq-baseline-case]')).toHaveCount(4);
      await expect(results.locator('[data-faq-baseline-case=Q1]')).toContainText('مطابق لهذه الحالة');
      await expect(results.locator('[data-faq-baseline-case=Q2]')).toContainText('غير مطابق: سؤال مدعوم');
      await expect(results.locator('[data-faq-baseline-case=Q3]')).toContainText('لا تخمّن سياسة التأخير');
      await expect(results.locator('[data-faq-baseline-case=Q4]')).toContainText('أي مجموعة: أ أم ب؟');
      await expect(answer).toContainText('المقارنة مع نموذج: لم تُنفّذ');
      await expect(answer).toContainText('جواب صحيح واحد من سؤالين مدعومين');
      const recheck=answer.getByRole('region',{name:'أضفنا صياغة واحدة للمفتاح. هل القاعدة صارت تفهم اللغة؟'});
      await expect(recheck.locator('[data-faq-alias-case]')).toHaveCount(6);
      await expect(recheck.locator('[data-faq-alias-case=Q2]')).toContainText('قبل: غير مطابق؛ بعد: مطابق');
      await expect(recheck.locator('[data-faq-alias-case=Q5]')).toContainText('قبل: غير مطابق؛ بعد: غير مطابق');
      await expect(recheck.locator('[data-faq-alias-case=Q6]')).toContainText('المجموعة ب: الخميس، الساعة 18:00.');
      await expect(recheck).toContainText('ليست مقارنة نموذجين');
      await expect(recheck).toContainText('لا تعتبر نتيجة إعادتها اختبارًا مستقلًا');
      const layout=await page.evaluate(()=>{document.documentElement.style.fontSize='32px';return document.documentElement.scrollWidth});
      expect(layout).toBe(320);
      await answer.getByRole('link',{name:'افتح قالب مقارنة القاعدة والاقتراح'}).press('Enter');
      const worksheet=page.locator('#ai-evaluation-worksheet');
      await expect(worksheet).toBeFocused();
      if(await worksheet.locator('..').getAttribute('open')===null)await worksheet.press('Enter');
      const field=worksheet.locator('..').getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا قارنت قاعدة أسئلة ونموذجًا/);
      await expect(field).not.toHaveValue(/COURSE-DEMO-v1|Q1|المجموعة أ: الأربعاء/);
      const [download]=await Promise.all([page.waitForEvent('download'),worksheet.locator('..').getByRole('link',{name:'تنزيل القالب: ai-evaluation.md'}).press('Enter')]);
      expect(readFileSync(await download.path(),'utf8')).toBe(await field.inputValue());
    }finally{await context.close();}
  });
}

for (const javaScriptEnabled of [true,false]) {
  test(`FAQ rule sandbox runs only on request and stays local (scripts ${javaScriptEnabled})`, async ({browser,baseURL}) => {
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try {
      const page=await context.newPage();
      await page.goto('/learn/production/16#draft-case-faq-baseline');
      const outer=page.locator('#draft-case-faq-baseline');
      if(javaScriptEnabled) {
        // The fragment helper opens the enclosing case after hydration. Do
        // not toggle it during that pending state; the delayed test below
        // covers opening the native summary before scripts arrive.
        await expect(outer.locator('..')).toHaveAttribute('open','');
      } else if(await outer.locator('..').getAttribute('open')===null)await outer.press('Enter');
      const panel=outer.locator('..').getByRole('region',{name:'جرّب القاعدتين بنفسك على سؤال تدريبي'});
      const input=panel.getByRole('textbox',{name:'السؤال التدريبي'});
      const run=panel.getByRole('button',{name:'شغّل القاعدتين'});
      const preset=panel.getByRole('combobox',{name:'اختَر سؤالًا جاهزًا'});
      const load=panel.getByRole('button',{name:'ضع السؤال المختار في الحقل'});
      const clear=panel.getByRole('button',{name:'امسح السؤال والنتيجة'});
      const results=panel.getByRole('group',{name:'نتيجة آخر تشغيل للقاعدتين'});
      await expect(results).toHaveCount(0);
      if(!javaScriptEnabled){
        await expect(panel.getByRole('status')).toContainText('تحتاج JavaScript');
        await expect(input).toBeDisabled();
        await expect(run).toBeDisabled();
        await expect(preset).toBeDisabled();
        await expect(load).toBeDisabled();
        await expect(outer.locator('..').locator('[data-faq-baseline-case]')).toHaveCount(4);
        return;
      }
      await expect(input).toBeEnabled();
      await expect(run).toBeDisabled();
      const storageBefore=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
      await context.setOffline(true);
      await expect(preset).toHaveValue('Q2');
      await expect(preset.locator('option')).toHaveText(['Q1','Q2','Q3','Q4','Q5','Q6']);
      await expect(preset).toHaveAccessibleDescription(/آخر وقت لتسليم أ امتى.*أمثلة معروفة، مش تقييمًا أعمى/);
      for(const control of [preset,load])expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await load.press('Enter');
      await expect(input).toBeFocused();
      await expect(input).toHaveValue('آخر وقت لتسليم أ امتى؟');
      await expect(results).toHaveCount(0);
      await run.press('Enter');
      await expect(results).toContainText('امتناع: ما لقيت مطابقة');
      await expect(results).toContainText('جواب: المجموعة أ: الأربعاء، الساعة 18:00.');
      const knownReview=results.locator('details');
      const reveal=knownReview.locator('summary');
      await expect(reveal).toContainText('Q2');
      await expect(knownReview.locator('dl')).toBeHidden();
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      await expect(knownReview).toContainText('معيار الحالة من المصدر قبل التشغيل');
      await expect(knownReview.locator('dd')).toHaveText(['لم يطابق معيار التدريب','طابق معيار التدريب']);
      // Choosing a different case must not change the current input or
      // executed result until the learner explicitly inserts that question.
      await preset.selectOption('Q5');
      await expect(panel.locator('#faq-rule-preset-preview')).toContainText('شو آخر موعد للمجموعة ب؟');
      await expect(input).toHaveValue('آخر وقت لتسليم أ امتى؟');
      await expect(results.getByRole('status')).toContainText('اكتمل تشغيل القاعدتين');
      await load.press('Enter');
      await expect(input).toBeFocused();
      await expect(input).toHaveValue('شو آخر موعد للمجموعة ب؟');
      await expect(results.getByRole('status')).toContainText('النتائج أدناه للسؤال السابق');
      await expect(results).toContainText('آخر وقت لتسليم أ امتى؟');
      await expect(reveal).toContainText('Q2');
      await expect(knownReview.locator('dd')).toHaveText(['لم يطابق معيار التدريب','طابق معيار التدريب']);
      await run.press('Enter');
      await expect(results.getByRole('status')).toContainText('اكتمل تشغيل القاعدتين');
      await expect(results).toContainText('شو آخر موعد للمجموعة ب؟');
      await expect(results.getByText(/امتناع: ما لقيت مطابقة/)).toHaveCount(2);
      await expect(reveal).toContainText('Q5');
      await expect(knownReview.locator('dl')).toBeHidden();
      await reveal.press('Enter');
      await expect(knownReview.locator('dd')).toHaveText(['لم يطابق معيار التدريب','لم يطابق معيار التدريب']);
      for(const [id,question,answer] of [
        ['Q1','متى تسليم المجموعة أ؟','جواب: المجموعة أ: الأربعاء، الساعة 18:00.'],
        ['Q3','هل في خصم على التأخير؟','امتناع: ما لقيت مطابقة'],
        ['Q4','متى آخر موعد للتسليم؟','طلب توضيح: أي مجموعة: أ أم ب؟'],
        ['Q6','متى تسليم المجموعة ب؟','جواب: المجموعة ب: الخميس، الساعة 18:00.'],
      ]){
        await preset.selectOption(id);
        await expect(panel.locator('#faq-rule-preset-preview')).toContainText(question);
        await load.press('Enter');
        await expect(input).toHaveValue(question);
        await expect(results.getByRole('status')).toContainText('النتائج أدناه للسؤال السابق');
        await run.press('Enter');
        await expect(results.getByRole('status')).toContainText('اكتمل تشغيل القاعدتين');
        await expect(results.getByText(answer,{exact:id!=='Q3'})).toHaveCount(2);
        await expect(reveal).toContainText(id);
        await expect(knownReview.locator('dl')).toBeHidden();
        await reveal.press('Enter');
        await expect(knownReview.locator('dd')).toHaveText(['طابق معيار التدريب','طابق معيار التدريب']);
      }
      // Selecting a preset never overwrites a handwritten draft by itself.
      await input.fill('سؤال تدريبي جديد');
      await preset.selectOption('Q1');
      await expect(input).toHaveValue('سؤال تدريبي جديد');
      await expect(results.getByRole('status')).toContainText('النتائج أدناه للسؤال السابق');
      // Even a small edit to an authored question is not silently graded.
      await input.fill('متى تسليم المجموعة أ؟ ');
      await run.press('Enter');
      await expect(results.getByText('جواب: المجموعة أ: الأربعاء، الساعة 18:00.',{exact:true})).toHaveCount(2);
      await expect(knownReview).toHaveCount(0);
      await expect(results).toContainText('ما في معيار مُعدّ مسبقًا لهذا النص بالضبط');
      await input.fill('SYNTHETIC-PRIVATE-PRINT-QUESTION');
      await run.press('Enter');
      await expect(knownReview).toHaveCount(0);
      await expect(results).toContainText('SYNTHETIC-PRIVATE-PRINT-QUESTION');
      await page.emulateMedia({media:'print'});
      await expect(panel).toBeHidden();
      await expect(outer.locator('..').locator('[data-faq-baseline-case=Q1]')).toBeVisible();
      await page.emulateMedia({media:'screen'});
      await expect(input).toHaveValue('SYNTHETIC-PRIVATE-PRINT-QUESTION');
      await expect(results).toContainText('SYNTHETIC-PRIVATE-PRINT-QUESTION');
      await input.fill('   ');
      await expect(run).toBeDisabled();
      await clear.press('Enter');
      await expect(results).toHaveCount(0);
      await expect(input).toHaveValue('');
      await expect(page).toHaveURL('/learn/production/16#draft-case-faq-baseline');
      expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(storageBefore);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('opening the native FAQ case before scripts arrive preserves its practice',async({page})=>{
  let release!:()=>void;
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
  try{
    await page.goto('/learn/production/16#draft-case-faq-baseline',{waitUntil:'commit'});
    const outer=page.locator('#draft-case-faq-baseline');
    await expect(outer).toBeVisible();
    if(await outer.locator('..').getAttribute('open')===null)await outer.press('Enter');
    const panel=outer.locator('..').getByRole('region',{name:'جرّب القاعدتين بنفسك على سؤال تدريبي'});
    await expect(outer.locator('..')).toHaveAttribute('open','');
    const input=panel.getByRole('textbox',{name:'السؤال التدريبي'});
    await expect(input).toBeDisabled();
    release();
    await expect(input).toBeEnabled();
    await expect(outer.locator('..')).toHaveAttribute('open','');
    await expect(panel.getByRole('group',{name:'نتيجة آخر تشغيل للقاعدتين'})).toHaveCount(0);
  }finally{release();}
});


for(const mode of ['copy','denied','no-script'] as const){
  test(`worksheet returns to the exact fictional model input with no prefilled judgements (${mode})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled:mode!=='no-script',viewport:{width:320,height:800}});
    if(mode==='copy')await context.grantPermissions(['clipboard-read','clipboard-write']);
    if(mode==='denied')await context.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('Synthetic clipboard denial'))}}));
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/16#ai-evaluation-worksheet');
      const worksheet=page.locator('#ai-evaluation-worksheet');
      if(mode==='no-script' && await worksheet.locator('..').getAttribute('open')===null)await worksheet.press('Enter');
      else await expect(worksheet.locator('..')).toHaveAttribute('open','');
      const link=worksheet.locator('..').getByRole('link',{name:'راجع مقارنة الأسئلة الأربعة والمدخل القابل للنسخ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#draft-case-faq-baseline');
      const summary=page.locator('#draft-case-faq-baseline');
      if(mode==='no-script' && await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      else await expect(summary.locator('..')).toHaveAttribute('open','');
      const group=page.getByRole('region',{name:'جهّز نفس المصدر والأسئلة لمقارنة اختيارية'});
      const source=group.getByLabel('المصدر والأسئلة الأربعة للنسخ');
      await expect(source).toHaveText(FAQ_EVALUATION_INPUT);
      await expect(group).toContainText('بدون أحكام القاعدة وإجابات المراجعة');
      const copy=group.getByRole('button',{name:'نسخ البرومبت: مدخل مقارنة الأسئلة الأربعة'});
      if(mode==='no-script'){
        await expect(copy).toBeDisabled();
        await expect(source).toBeVisible();
      }else{
        await expect(copy).toBeEnabled();
        await copy.press('Enter');
        if(mode==='copy'){
          await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(FAQ_EVALUATION_INPUT);
        }else{
          const manual=group.getByRole('textbox',{name:'نص البرومبت للنسخ اليدوي : مدخل مقارنة الأسئلة الأربعة',exact:true});
          await expect(manual).toHaveValue(FAQ_EVALUATION_INPUT);
          await expect(group.getByRole('status')).toContainText(/تعذر النسخ|تعذّر تحديد/);
        }
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}


for(const javaScriptEnabled of [true,false]){
  test(`individual FAQ inputs keep source and question separate with no model calls (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    if(javaScriptEnabled)await context.grantPermissions(['clipboard-read','clipboard-write']);
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/16#draft-case-faq-baseline');
      const caseSummary=page.locator('#draft-case-faq-baseline');
      if(!javaScriptEnabled&&await caseSummary.locator('..').getAttribute('open')===null)await caseSummary.press('Enter');
      else await expect(caseSummary.locator('..')).toHaveAttribute('open','');
      const group=page.getByRole('region',{name:'سؤال واحد لكل جلسة أم الأربعة مع بعض؟'});
      await expect(group).toContainText('لا تجمع نتائج الطريقتين');
      for(const [i,item] of FAQ_INDIVIDUAL_INPUTS.entries()){
        const summary=group.locator('summary').nth(i);
        expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const pre=group.getByLabel('مصدر وسؤال مستقل '+item.id);
        await expect(pre).toBeHidden();
        await summary.press('Enter');await expect(pre).toHaveText(item.text);
        const button=group.getByRole('button',{name:'نسخ البرومبت: مدخل سؤال مستقل '+item.id,exact:true});
        if(javaScriptEnabled){
          await expect(button).toBeEnabled();await button.press('Enter');
          await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(item.text);
        }else await expect(button).toBeDisabled();
        await summary.press('Enter');
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({media:'print'});
      await expect(group).toContainText('لا تجمع نتائج الطريقتين');
      await expect(group.locator('summary').first()).toBeHidden();
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`complete individual tokens do not prove source row associations were preserved (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800},acceptDownloads:true});
    try{
      const page=await context.newPage();await page.goto('/learn/production/16');
      const nav=page.getByRole('navigation',{name:'أمثلة مراجعة اقتراح الذكاء',exact:true});
      await nav.getByRole('link',{name:'الموعد بالنص، بس ما وصل مع الطلب',exact:true}).press('Enter');
      const summary=page.locator('#draft-case-truncated-input');
      await expect(summary).toBeFocused();
      if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:'وصلت كل المواعيد، بس هل وصل ارتباط كل موعد بمجموعته؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['GROUP-A','GROUP-B','GROUP-A, GROUP-B']);
      await expect(example).toContainText('هذه قائمتان مستقلتان بلا علاقة صفوف');
      await expect(example).toContainText('الاقتباس موجود لكنه لا يدعم الارتباط');
      await expect(example).toContainText('فحص اكتمال الكلمات وحده يمرّ');
      await expect(example).toContainText('لا نزاوج القائمتين حسب ترتيب العرض');
      await expect(example).toContainText('تقييم النموذج بالصفوف الكاملة وفحص الحفظ لم يُنفّذا');
      await expect(example).toContainText('لم نستخرج ملفًا حقيقيًا أو نستدعِ نموذجًا');
      // Local data-only counterexample: two distinct authorized synthetic
      // sources become indistinguishable when the pairing is discarded.
      const x=[{id:'GROUP-A',day:'Thursday'},{id:'GROUP-B',day:'Tuesday'}];
      const y=[{id:'GROUP-A',day:'Tuesday'},{id:'GROUP-B',day:'Thursday'}];
      const flatten=(rows:typeof x)=>({groups:rows.map(row=>row.id).sort(),days:rows.map(row=>row.day).sort()});
      expect(x).not.toEqual(y);
      expect(flatten(x)).toEqual(flatten(y));
      expect(x.find(row=>row.id==='GROUP-A')!.day).not.toBe(y.find(row=>row.id==='GROUP-A')!.day);
      const related=example.getByRole('link',{name:'ارجع لفحص الموعد المرتبط بمهمة أخرى'});
      await expect(related).toHaveAttribute('href','#draft-case-source-assignment');
      const link=example.getByRole('link',{name:'وثّق بنية المصدر والارتباطات في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const heading=page.locator('#ai-evaluation-blank');
      await expect(heading).toBeFocused();
      const panel=heading.locator('..');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا استُخرج النص من جدول أو قائمة منظّمة:.*اقتران كل قيمة بمعرّفها في المصدر والمدخل الفعلي.*حكم تجهيز المدخل وتقييم الاقتراح على بنية كاملة بشكل منفصل/);
      await expect(field).not.toHaveValue(/GROUP-A|GROUP-B|المجموعة أ: الثلاثاء/);
      await expect(field).toHaveValue(/الحالة: لم تُختبر/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: ai-evaluation.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('FAQ rule sandbox explicitly protects an unrun question before replacing it with a preset', async ({page,context}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/production/16#draft-case-faq-baseline');
  const panel=page.getByRole('region',{name:'جرّب القاعدتين بنفسك على سؤال تدريبي'});
  const input=panel.getByRole('textbox',{name:'السؤال التدريبي'});
  const preset=panel.getByRole('combobox',{name:'اختَر سؤالًا جاهزًا'});
  const load=panel.getByRole('button',{name:'ضع السؤال المختار في الحقل'});
  const run=panel.getByRole('button',{name:'شغّل القاعدتين'});
  const results=panel.getByRole('group',{name:'نتيجة آخر تشغيل للقاعدتين'});
  await expect(input).toBeEnabled();
  await context.setOffline(true);
  await load.press('Enter');
  await run.press('Enter');
  await expect(results).toContainText('آخر وقت لتسليم أ امتى؟');
  await input.fill('PRIVATE-UNRUN-FIXTURE-71');
  await preset.selectOption('Q6');
  await load.press('Enter');
  await expect(input).toHaveValue('PRIVATE-UNRUN-FIXTURE-71');
  const confirm=panel.getByRole('group',{name:'استبدال السؤال غير المشغّل؟'});
  await expect(confirm).toBeVisible();
  const keep=confirm.getByRole('button',{name:'خلي سؤالي'});
  const replace=confirm.getByRole('button',{name:'استبدل بالسؤال الجاهز'});
  await expect(keep).toBeFocused();
  await expect(confirm).toContainText('Q6');
  await expect(results).toContainText('آخر وقت لتسليم أ امتى؟');
  // Repeated Enter from the insertion button cannot activate the newly focused cancel control.
  expect(await keep.evaluate(node=>!node.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',repeat:true,bubbles:true,cancelable:true})))).toBe(true);
  await expect(confirm).toBeVisible();
  await keep.press('Escape');
  await expect(confirm).toBeHidden();
  await expect(load).toBeFocused();
  await expect(input).toHaveValue('PRIVATE-UNRUN-FIXTURE-71');
  await load.press('Enter');
  await preset.selectOption('Q1');
  await expect(confirm).toBeHidden();
  await expect(input).toHaveValue('PRIVATE-UNRUN-FIXTURE-71');
  await load.press('Enter');
  await expect(confirm).toContainText('Q1');
  await input.fill('PRIVATE-NEWER-FIXTURE-72');
  await expect(confirm).toBeHidden();
  await expect(input).toHaveValue('PRIVATE-NEWER-FIXTURE-72');
  await load.press('Enter');
  await replace.press('Enter');
  await expect(input).toHaveValue('متى تسليم المجموعة أ؟');
  await expect(input).toBeFocused();
  await expect(results).toContainText('آخر وقت لتسليم أ امتى؟');
  await expect(results.getByRole('status')).toContainText('النتائج أدناه للسؤال السابق');
  await expect(confirm).toBeHidden();
  await run.press('Enter');
  await expect(results).toContainText('متى تسليم المجموعة أ؟');
  expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}))).not.toMatch(/PRIVATE-(UNRUN|NEWER)-FIXTURE/);
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  await input.fill('PRIVATE-ENLARGED-FIXTURE-73');
  await load.press('Enter');
  for (const button of [keep,replace]) {
    expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await button.boundingBox())!.x).toBeGreaterThanOrEqual(0);
  }
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await keep.press('Enter');
  await expect(input).toHaveValue('PRIVATE-ENLARGED-FIXTURE-73');
  await expect(load).toBeFocused();
});

test('FAQ rule sandbox reset returns keyboard focus to the blank question', async ({page}) => {
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/production/16#draft-case-faq-baseline');
  const panel=page.getByRole('region',{name:'جرّب القاعدتين بنفسك على سؤال تدريبي'});
  const input=panel.getByRole('textbox',{name:'السؤال التدريبي'});
  const run=panel.getByRole('button',{name:'شغّل القاعدتين'});
  const clear=panel.getByRole('button',{name:'امسح السؤال والنتيجة'});
  await expect(input).toBeEnabled();
  await input.fill('PRIVATE-CLEAR-FIXTURE');
  await run.press('Enter');
  await clear.press('Enter');
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  await expect(clear).toBeDisabled();
  await expect(panel.getByRole('group',{name:'نتيجة آخر تشغيل للقاعدتين'})).toHaveCount(0);
  await expect(panel.getByRole('status')).toContainText('انمسح السؤال ونتيجة التشغيل');
  await input.fill('سؤال تدريبي جديد');
  await expect(panel.getByRole('status')).not.toContainText('انمسح السؤال ونتيجة التشغيل');
  await expect(run).toBeEnabled();
});
