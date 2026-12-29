import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('a late model reply does not reopen a cancelled suggestion, even for unchanged input', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const question = page.getByText('ألغى الطالب الاقتراح قبل ما يرجع الرد. شو يصير؟', { exact: true });
    await question.press('Enter');
    await expect(question).toBeFocused();
    const details = question.locator('..');
    await expect(details).toContainText('النص ما تغيّر');
    await expect(details).toContainText('لا تفتح نافذة الاقتراح من جديد');
    await expect(details).toContainText('ما بيثبت إن خدمة النموذج أوقفت المعالجة');
    await expect(details).toContainText('هذا تصميم اختبار، مش نتيجة تشغيل');
    const link = details.getByRole('link', { name: 'افتح قالب توثيق الإلغاء والرد المتأخر' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
    const summary = page.locator('#ai-evaluation-worksheet');
    await summary.press('Enter');
    const source = summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا ألغى المستخدم الاقتراح قبل الرد.*سجّل توقف الخدمة فقط إذا تحقّقت منه/);
    await expect(source).toHaveValue(/الحالة: لم تُختبر/);
    await expect(source).not.toHaveValue(/جهّز ٣ شرائح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`AI output evaluation separates paraphrasing from a changed quantity (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      const question = page.getByText('صياغة ثانية لنفس المهمة. هل لازم نرفضها؟', { exact: true });
      expect((await question.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await question.press('Enter');
      await expect(question).toBeFocused();
      const answer = question.locator('..');
      await expect(answer.getByText(/حافظت على المهمة والموضوع وعدد الشرائح/)).toBeVisible();
      await expect(answer.getByText(/غيّرت العدد من ثلاثة إلى أربعة/)).toBeVisible();
      await expect(answer).toContainText('مش تجربتين منفّذتين');
      const optionality = answer.getByRole('region', { name: 'الكلمات نفسها تقريبًا. هل ظلّ الشرط اختياريًا؟' });
      await expect(optionality).toContainText('العدد ما تغيّر، بس «إن أمكن» صارت شرطًا إلزاميًا');
      await expect(optionality).toContainText('الأولى لازم تسمح بتأكيد المسودة بلا صورة');
      await expect(optionality).toContainText('الثانية لازم توضّح المتطلّب قبل التأكيد');
      await expect(optionality).toContainText('ولا حالة بتسمح بالحفظ قبل موافقة الطالب');
      await expect(optionality).toContainText('هذا اختبار مقترح، لم يُشغّل');
      const units = answer.getByRole('region', { name: 'الرقم اختلف. هل المدة اختلفت؟' });
      const limit = answer.getByRole('region', { name: 'المصدر قال «بحد أقصى ٣». هل المقصود «٣ بالضبط»؟' });
      await expect(limit).toContainText('شريحتان مسموحتان، وثلاث مسموحة، وأربع مش مسموحة');
      await expect(limit).toContainText('نجاح حالة الثلاث لحالها ما بكشف الفرق');
      await expect(limit).toContainText('اترك القاعدة غير محسومة');
      await expect(units).toContainText('«راجع المثال لمدة نصف ساعة» صياغة مكافئة');
      await expect(units).toContainText('«راجع المثال لمدة ٣٠ ساعة» فخطأ');
      await expect(units).toContainText('فالرد طابق المعنى لكن العرض خالفه');
      await expect(units).toContainText('خليه غير مؤكّد');
      await expect(units).toContainText('ما شغّلنا نموذجًا ولا حفظنا واجبًا');
      const worksheet = page.locator('#ai-evaluation-worksheet');
      await worksheet.press('Enter');
      const field = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/اختلاف الصياغة المسموح وما يجب أن يبقى ثابتًا/);
      await expect(field).toHaveValue(/قيد اختياري أو إلزامي: \[عبارة المصدر، هل حافظ الاقتراح على نوع القيد، وما سمحت به شاشة المراجعة أو منعته فعليًا/);
      await expect(field).not.toHaveValue(/وأرفق صورة إن أمكن/);
      await expect(field).toHaveValue(/إذا كانت القيمة بوحدة قياس: .*في المصدر والاقتراح وشاشة المراجعة.*معيار التحويل أو الوحدة غير مؤكّدة/);
      await expect(field).not.toHaveValue(/راجع المثال لمدة ٣٠ دقيقة/);
      await expect(field).toHaveValue(/الحالة: لم تُختبر/);
      await expect(field).not.toHaveValue(/حضّر ثلاث شرائح/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the AI evaluation worksheet keeps the simpler path and a blank observed result', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/16');
  await page.getByRole('link', { name: 'افتح قالب تقييم الميزة' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
  const summary = page.locator('#ai-evaluation-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const details = summary.locator('..');
  const field = details.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(details.getByText(/لأنها ما بتستخدم نموذجًا أصلًا/)).toBeVisible();
  await expect(details.getByText(/اختيار حل أبسط مش دليل إنه اشتغل/)).toBeVisible();
  await expect(field).toHaveValue(/الحالة: لم تُختبر/);
  const template = await field.inputValue();
  expect(template).toContain('إذا ما اخترت نموذجًا');
  expect(template).not.toContain('اخترنا إدخال الموعد يدويًا');
  expect(template).toContain('فحص الصيغة وفحص المعنى');
  expect(template).toContain('هل تعدّلت البيانات قبل موافقة المستخدم؟');
  await details.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(details.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(template);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the AI review example distinguishes a valid old suggestion from current input (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      const example = page.getByRole('region', { name: 'من اقتراح إلى واجب يختار الطالب حفظه' });
      const reveal = example.getByText('الطالب عدّل النص قبل وصول الاقتراح. شو نعرض؟', { exact: true });
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      const details = reveal.locator('..');
      await expect(details).toContainText('الاقتراح صحيح للنص القديم');
      await expect(details).toContainText('أبقِ «جهّز ٥ شرائح»');
      await expect(details).toContainText('لا تحفظ واجبًا قبل اختياره الصريح');
      const worksheet = page.locator('#ai-evaluation-worksheet');
      await worksheet.press('Enter');
      const field = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/إذا تغيّر المدخل أثناء الانتظار/);
      await expect(field).toHaveValue(/الحالة: لم تُختبر/);
      await expect(field).not.toHaveValue(/جهّز ٥ شرائح/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`approving one AI draft does not approve the other (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      const question = page.getByText('الطالب اختار مهمة وحدة من اقتراحين. شو بينحفظ؟', { exact: true });
      expect((await question.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await question.press('Enter');
      await expect(question).toBeFocused();
      const answer = question.locator('..');
      await expect(answer.getByText(/الاختيار لحاله ما بضيف واجبًا/)).toBeVisible();
      await expect(answer.getByText(/المتوقّع حفظ «جهّز الشرائح» فقط.*مسودة غير محدّدة/)).toBeVisible();
      await expect(answer.getByText(/تحقّق من عنوان الواجب اللي انضاف، مش بس العدد/)).toBeVisible();
      await expect(answer).toContainText('هذه نتائج متوقّعة، مش اختبار منفّذ');
      let downloads = 0;
      page.on('download', () => downloads++);
      const jump = answer.getByRole('link', { name: 'افتح قالب توثيق المسودة المحدّدة', exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
      const worksheet = page.locator('#ai-evaluation-worksheet');
      await expect(worksheet).toBeFocused();
      const panel = worksheet.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/شو حدّد المستخدم.*هل ظلّ غير المحدّد مسودة/);
      await expect(field).toHaveValue(/الحالة: لم تُختبر/);
      await expect(field).not.toHaveValue(/جهّز الشرائح|راجع المثال/);
      const back = panel.getByRole('link', { name: 'راجع مثال حفظ المسودة المحدّدة فقط', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(question).toBeFocused();
      await expect(page).toHaveURL('/learn/production/16#draft-case-selection');
      await expect(answer).toHaveAttribute('open', '');
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the evaluation attributes a pre-save draft edit to the learner (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      const question = page.getByText('الطالب أضاف موعدًا للمسودة. هل الموعد من النموذج؟', { exact: true });
      await question.press('Enter');
      await expect(question).toBeFocused();
      const example = question.locator('..');
      await expect(example).toContainText('الخميس اختيار الطالب، فلا تنسبه للنموذج');
      await expect(example).toContainText('لا ترجع للموعد الفارغ من الاقتراح الأول');
      await expect(example).toContainText('إذا ألغى الطالب المراجعة، ما ينشأ واجب جديد');
      await expect(example).toContainText('مش اختبارًا منفّذًا');
      const link = example.getByRole('link', { name: 'افتح قالب يفصل الاقتراح عن تعديل الطالب' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
      const summary = page.locator('summary#ai-evaluation-worksheet');
      await expect(summary).toBeFocused();
      const panel = summary.locator('..');
      if (!javaScriptEnabled && !(await panel.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/اقتراح النموذج \/ تعديل المستخدم \/ ما حُفظ بعد التأكيد أو الإلغاء/);
      await expect(field).toHaveValue(/الحالة: لم تُختبر/);
      await expect(field).not.toHaveValue(/الخميس/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the AI evaluation worksheet separates tuning inputs from unseen evidence without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#ai-evaluation-worksheet');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await worksheet.press('Enter');
    await expect(worksheet).toBeFocused();
    const details = worksheet.locator('..');
    const example = details.getByRole('region', { name: 'مثال افتراضي: شو بنعرف من أمثلة الضبط؟' });
    await expect(example).toContainText('سجّلها كحالة ضبط');
    await expect(example).toContainText('المتوقّع يترك الموعد غير محسوم');
    await expect(example).toContainText('احتفظ بسجلّها');
    await expect(example).toContainText('النتيجة هون لم تُختبر');
    const selection = details.getByRole('region', { name: 'ما عدّلنا أي برومبت بعد الفحص، بس اخترنا الأعلى. هل النتيجة نهائية مستقلة؟' });
    await expect(selection.locator('bdi code')).toHaveText(['P-A', 'P-B', 'P-C']);
    await expect(selection).toContainText('٧ من ١٠');
    await expect(selection).toContainText('٨ من ١٠');
    await expect(selection).toContainText('٩ من ١٠ نتيجة المرشّح المختار في مجموعة الاختيار');
    await expect(selection).toContainText('قرار الاختيار اتأثر بالحالات');
    await expect(selection).toContainText('ما استخدمتها للضبط أو اختيار المرشّح');
    await expect(selection).toContainText('الفحص النهائي في المثال «لم يُنفّذ»');
    await expect(selection).toContainText('صارت جزءًا من الاختيار');
    await expect(selection).toContainText('ما شغّلنا نموذجًا وما قسنا دقّته العامة');
    const link = selection.getByRole('link', { name: 'وثّق اختيار المرشّح والتقييم النهائي في القالب الفارغ' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#ai-evaluation-blank');
    await expect(page.locator('#ai-evaluation-blank')).toBeFocused();

    const source = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/اختبار مستقل لم يُستخدم للضبط.*نسخة البرومبت/);
    await expect(source).toHaveValue(/إذا اخترت مرشّحًا من عدة نسخ:.*مجموعة الاختيار ومعيارها ونتائجها.*مجموعة نهائية مستقلة لم تدخل الضبط أو الاختيار أو غير متاحة.*نتيجة الفحص النهائي أو لم يُنفّذ/);
    await expect(source).not.toHaveValue(/P-A|P-B|P-C|٩ من ١٠/);
    const [download] = await Promise.all([page.waitForEvent('download'), details.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter')]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await source.inputValue());
    await expect(source).toHaveValue(/الحالة: لم تُختبر/);
    await expect(source).not.toHaveValue(/سلّم التقرير يوم الخميس|موعد التسليم الاثنين أو الثلاثاء/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the repeatability example keeps every attempt and downloads a blank worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      await page.getByRole('link', { name: 'نتائج مختلفة لنفس المدخل' }).press('Enter');
      const reveal = page.locator('#draft-case-repeatability');
      await expect(reveal).toBeFocused();
      const answer = reveal.locator('..');
      if (!(await answer.evaluate(el => (el as HTMLDetailsElement).open))) await reveal.press('Enter');
      await expect(answer).toContainText('محاولتان من ثلاث طابقتا المعيار لنفس المدخل');
      await expect(answer).toContainText('الثانية اقترحت أربع شرائح');
      await expect(answer.getByRole('heading', { name: 'كيف تفرّق بين إعادة الاختبار وتصحيح الرد؟' })).toBeVisible();
      await expect(answer.getByText(/جلسة جديدة ما فيها الردّ السابق ولا تصحيحه/)).toContainText('ثبّت التعليمات والمرفقات والإعدادات');
      await expect(answer.getByText(/نافذة جديدة لحالها/)).toContainText('دوّن هالحدّ');
      await expect(answer.getByText(/أنا طلبت ثلاث، مش أربع/)).toContainText('النتيجة بتظل محاولتين من ثلاث');
      await expect(answer).toContainText('ما شغّلنا نموذجًا');
      const toWorksheet = answer.getByRole('link', { name: 'افتح قالب تسجيل المحاولات لنفس المدخل' });
      expect((await toWorksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toWorksheet.press('Enter');
      const worksheet = page.locator('#ai-evaluation-worksheet');
      await expect(worksheet).toBeFocused();
      const panel = worksheet.locator('..');
      if (!javaScriptEnabled && !(await panel.evaluate(el => (el as HTMLDetailsElement).open))) await worksheet.press('Enter');
      await expect(panel).toHaveAttribute('open', '');
      const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(/عدد المحاولات المحدّد مسبقًا.*معرّف ونتيجة كل محاولة.*عدد المطابق من الإجمالي/);
      await expect(source).toHaveValue(/الحالة: لم تُختبر/);
      await expect(source).not.toHaveValue(/محاولتان من ثلاث|عن الشبكات|أنا طلبت ثلاث، مش أربع/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.locator('a[download="ai-evaluation.md"]').press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('ai-evaluation.md');
      const stream = await download.createReadStream();
      const chunks: Uint8Array[] = [];
      for await (const chunk of stream) chunks.push(chunk);
      expect(Buffer.concat(chunks).toString('utf8')).toBe(await source.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the AI worksheet distinguishes a correct reply from an incorrect displayed date', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#ai-evaluation-worksheet');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    const summary = panel.getByText('الموديل ترك الموعد مجهولًا، بس الشاشة اختارت يومًا. وين الفشل؟', { exact: true });
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example).toContainText('طابق المطلوب في هاي الحالة: ما اخترع موعدًا');
    await expect(example).toContainText('ما طابقت المطلوب');
    await expect(example).toContainText('المثال ما شغّل خطوة الحفظ');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/بطاقة الاقتراح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('improved results from a two-change comparison do not identify the cause', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    const link = index.getByRole('link', { name: 'النموذج والبرومبت تغيّروا مع بعض' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const summary = page.locator('#draft-case-comparison');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (!await example.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
    await expect(example).toContainText('٦ اقتراحات مطابقة من ١٠');
    await expect(example).toContainText('٨ من ١٠');
    await expect(example).toContainText('ما بنقدر ننسب الفرق للبرومبت أو للنموذج لحاله');
    await expect(example).toContainText('ثبّت النموذج أ');
    await expect(example).toContainText('ثبّت البرومبت ١');
    await expect(example).toContainText('ما شغّلنا نموذجًا فعليًا');
    const missingCase = example.getByRole('region', { name: 'النسبة ارتفعت، بس حالة كاملة ما انشغّلت. شو بنقارن؟', exact: true });
    await expect(missingCase).toContainText('ما صار إلها طلب');
    await expect(missingCase).toContainText('نفس الحالات الثلاث طابقت في الجولتين');
    await expect(missingCase).toContainText('لم تُختبر: خارج قائمة التشغيل');
    await expect(missingCase).toContainText('ما بنعتبر الشرط مستوفى في ب قبل فحص الحالة الناقصة');
    const revisedCase = example.getByRole('region', { name: 'المعرّفات نفسها، بس نص الحالة اتغيّر', exact: true });
    await expect(revisedCase.locator('bdi[dir="ltr"] code')).toHaveText('AI-N04');
    await expect(revisedCase).toContainText('لا تحسب ب إصلاحًا لحالة الموعد المجهول');
    await expect(revisedCase).toContainText('طابق معرّف الحالة ونسخة نصها');
    await expect(revisedCase).toContainText('لا توجد مقارنة على المدخل نفسه');
    await expect(revisedCase).toContainText('الإعادة لم تُنفّذ');
    const rubric = example.getByRole('region', { name: 'نفس الردود، بس غيّرنا شرط النجاح. هل النموذج تحسّن؟' });
    await expect(rubric).toContainText('٣ من ٤ طابقت');
    await expect(rubric).toContainText('٤ من ٤ طابقت، بدون توليد أي ردّ جديد');
    await expect(rubric).toContainText('نجاح فحص العنوان وحده ما بيسقط الشرط');
    await expect(rubric).toContainText('نفس نسخة المعيار المعتمد على المجموعتين');
    await example.getByRole('link', { name: 'افتح قالب توثيق شو تغيّر بين الجولتين' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (!await panel.evaluate((element: HTMLDetailsElement) => element.open)) await worksheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا قارنت جولتين.*نسخة النموذج والبرومبت.*ما تغيّر؛ وما بقي بلا مقارنة/);
    await expect(source).toHaveValue(/إذا اختلفت قائمة الحالات.*معرّفات الحالات المشتركة.*سبب غيابها أو غير مؤكّد.*أثر النقص على قرار القبول/);
    await expect(source).toHaveValue(/الحالة: لم تُختبر/);
    await expect(source).toHaveValue(/إذا بقي معرّف الحالة وتغيّر نصّها:.*مرجع نسخة المدخل الاصطناعي في كل جولة.*الشرط الذي تغيّر أو لم يتغيّر.*أُعيد الفحص على المدخل نفسه أو لا توجد مقارنة مباشرة/);
    await expect(source).not.toHaveValue(/٦ اقتراحات|٨ من ١٠|٣ من ٤|خَمَّن يومًا|AI-N04/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    const chunks: Uint8Array[] = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    expect(Buffer.concat(chunks).toString('utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a short draft title is not an omitted requirement if the description retains it', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const summary = page.locator('summary#draft-case-omission');
    await summary.press('Enter');
    const example = summary.locator('..');
    const fields = example.getByRole('region', { name: 'العنوان مختصر. وين لازم نلاقي الشرط؟' });
    await expect(fields).toContainText('فالشرط موجود بالمسودة حتى لو مش ظاهر في العنوان');
    await expect(fields).toContainText('المراجعة بتكشف الحذف، لكنها ما بتصلحه لحالها');
    await expect(fields).toContainText('بقاءه بعد الحفظ لم يُختبر');
    const misplaced = example.getByRole('region', { name: 'الشرط موجود، بس هل بقي على المخرج الصحيح؟', exact: true });
    await expect(misplaced).toContainText('العنوانان طابقا؛ نطاق شرط الصور خالف النص في المسودتين');
    await expect(misplaced).toContainText('بقاء القيد بعد الحفظ لم يُفحص');
    const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق بقاء الشرط', exact: true });
    expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await worksheetLink.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
    const sheet = page.locator('summary#ai-evaluation-worksheet');
    const panel = sheet.locator('..');
    await expect(sheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/الشرط الأصلي، الحقل الذي احتفظ به، ما ظهر بعد قراءة المهمة المحفوظة/);
    await expect(field).toHaveValue(/إذا اختلف القيد حسب المخرج:.*المخرج والقيد في المصدر.*في الردّ وفي البطاقة/);
    await expect(field).not.toHaveValue(/بدون أسماء طلاب|جهّز ٣ شرائح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a real quote from a different task does not establish this task date', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const index = page.getByRole('navigation', { name: 'أمثلة مراجعة اقتراح الذكاء' });
    await index.getByRole('link', { name: 'موعد صحيح للمهمة الغلط' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/16#draft-case-source-assignment');
    const summary = page.locator('#draft-case-source-assignment');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const answer = example.getByText('راجع ربط الموعد بالمهمة', { exact: true });
    const rationale = answer.locator('..').getByText(/١٥ يونيو موعد التقرير، مش الشرائح/);
    await expect(answer).toBeVisible();
    await expect(rationale).toBeHidden();
    expect((await answer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(rationale).toContainText('الاقتباس نفسه صحيح، لكن ربطه بالشرائح غير مدعوم');
    const followup = example.getByText('طيب إذا التاريخ لنفس المهمة، بس هو موعد البدء؟', { exact: true });
    await followup.press('Enter');
    const roleAnswer = example.getByText('راجع الفرق بين البدء والتسليم', { exact: true });
    const roleText = roleAnswer.locator('..').getByText(/٢٠ يوليو تاريخ البدء، مش موعد التسليم/);
    await expect(roleText).toBeHidden();
    await roleAnswer.press('Enter');
    await expect(roleAnswer).toBeFocused();
    await expect(roleText).toContainText('اترك التسليم غير محدد');
    await expect(roleAnswer.locator('..')).toContainText('التاريخ نفسه مدعوم كموعد تسليم');
    await expect(roleAnswer.locator('..')).toContainText('لم تُختبر على نموذج');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await example.getByRole('link', { name: 'وثّق مطابقة الموعد مع مهمته' }).press('Enter');
    const worksheet = page.locator('summary#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const draft = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(draft).toHaveValue(/الحالة: لم تُختبر/);
    await expect(draft).not.toHaveValue(/١٥ يونيو|٢٠ يوليو|تقرير الشبكات/);
    await expect(draft).toHaveValue(/إذا نُسبت قيمة لمهمة:.*العبارة من المصدر الاصطناعي، وهل تخص هذه المهمة فعلًا أم مهمة ثانية/);
    await expect(draft).toHaveValue(/غير مؤكّد/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      worksheet.locator('..').getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(download.suggestedFilename()).toBe('ai-evaluation.md');
    expect(await readFile(await download.path(), 'utf8')).toBe(await draft.inputValue());
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`a no-model choice distinguishes inapplicable checks from unrun manual checks (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16');
      const example = page.getByRole('complementary', { name: 'مثال توثيق قرار بدون نموذج' });
      await expect(example).toContainText('فحوص النموذج اللغوي: لا تنطبق');
      await expect(example).toContainText('بقاء الواجب بعد إعادة التحميل: لم يُختبر');
      const link = example.getByRole('link', { name: 'افتح قالب توثيق قرار الحل الأبسط' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
      const summary = page.locator('#ai-evaluation-worksheet');
      await expect(summary).toBeFocused();
      const draft = summary.locator('..');
      if (!javaScriptEnabled && await draft.getAttribute('open') === null) await summary.press('Enter');
      const source = draft.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeVisible();
      await expect(source).not.toHaveValue(/بقاء الواجب بعد إعادة التحميل/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a copied relative deadline keeps the supported title and waits before date-dependent actions', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#ai-evaluation-worksheet');
    const summary = page.locator('#ai-evaluation-worksheet');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const panel = summary.locator('..');
    const question = panel.getByText('الرسالة بتقول «بكرا»، بس متى انكتبت؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    await expect(answer).toContainText('«ملخّص القراءة» عنوانًا للمسودة');
    await expect(answer).toContainText('شو تاريخ التسليم المقصود في الرسالة؟');
    await expect(answer).toContainText('لا تجدول تذكير على تاريخ مخمّن');
    await expect(answer).toContainText('إذا الموعد اختياري، يقدر يؤكّد حفظها بدون موعد');
    await expect(answer).toContainText('لم يُشغّل على نموذج أو تطبيق');

    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا ذكر المصدر موعدًا نسبيًا:.*مرجعها الزمني.*الإجراء الذي انتظر/);
    await expect(blank).toHaveValue(/الحالة: لم تُختبر/);
    await expect(blank).not.toHaveValue(/ملخّص القراءة|شو تاريخ التسليم المقصود/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter'),
    ]);
    expect(download.suggestedFilename()).toBe('ai-evaluation.md');
    expect(await readFile(await download.path(), 'utf8')).toBe(await blank.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an incomplete response stays unresolved while a completed omitted condition fails its criterion', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-omission');
    const summary = page.locator('#draft-case-omission');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const evidence = example.getByRole('region', { name: 'هل الشرط سقط من ردّ مكتمل، ولا الردّ ما كمل؟' });
    await expect(evidence).toContainText('ظهر نفس أول سطر');
    await expect(evidence).toContainText('محتوى الردّ النهائي غير مؤكّد');
    await expect(evidence).toContainText('الردّ اكتمل، لكنه خالف شرط الحفاظ على القيود');
    await expect(evidence).toContainText('خلي الاقتراح غير المكتمل غير قابل للتأكيد');
    await expect(evidence).toContainText('ما شغّلنا نموذجًا أو حفظًا');
    const toSheet = example.getByRole('link', { name: 'افتح قالب توثيق بقاء الشرط' });
    expect((await toSheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await toSheet.press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا وصل الردّ على دفعات: \[معرّف المحاولة، دليل اكتمال الردّ.*حكم الشرط/);
    await expect(blank).not.toHaveValue(/لخّص واجب الشبكات|بدون صور/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter'),
    ]);
    expect(await readFile(await file.path(), 'utf8')).toBe(await blank.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a new suggestion for unchanged source does not overwrite the edited draft in the worked example', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    await page.getByRole('link', { name: 'موعد أضافه الطالب', exact: true }).press('Enter');
    const summary = page.locator('#draft-case-edited');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'طلب اقتراحًا جديدًا وبعدين عدّل المسودة قبل وصوله' });
    await expect(example).toContainText('النص ثابت، بس المسودة تغيّرت');
    await expect(example).toContainText('نقل الفراغ فوق «الخميس» بيمسح تعديل الطالب');
    await expect(example).toContainText('ما تغيّر الموعد معه أو تحفظ شيء قبل تأكيد الحفظ');
    await expect(example).toContainText('ما استدعينا نموذجًا وما حفظنا واجبًا');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق التعديل أثناء انتظار الاقتراح' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('#ai-evaluation-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا وصل اقتراح جديد بعد تعديل المسودة: .*ما تبنّاه المستخدم صراحة وما بقي ثابتًا/);
    await expect(source).not.toHaveValue(/نقل الفراغ فوق|كتب «الخميس»/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('reverting source text does not give an older AI request authority over the latest one', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-stale');
    const summary = page.locator('#draft-case-stale');
    const outer = summary.locator('..');
    if (await outer.getAttribute('open') === null) await summary.press('Enter');
    const question = outer.getByText('طيب لو رجع الطالب للنص الأول حرفيًا؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const example = question.locator('..');
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['DRAFT-1', 'DRAFT-2']);
    await expect(example).toContainText('نص الطلبين المرسَلين متطابق، لكن الثاني هو الطلب الحالي');
    await expect(example).toContainText('تطابق العنوان على الشاشة وحده ما بيثبت أي طلب');
    await expect(example).toContainText('الحفظ ما صار من تلقاء نفسه');
    await expect(example).toContainText('مش نتيجة تشغيل نموذج');
    await example.getByRole('link', { name: 'افتح قالب توثيق ترتيب الردود' }).press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/الطلب المرتبط بالاقتراح قبل الرد المتأخّر وبعده/);
    await expect(field).not.toHaveValue(/DRAFT-[12]/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a paraphrased tuning input checks wording without becoming independent evaluation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#ai-evaluation-worksheet');
    const summary = page.locator('summary#ai-evaluation-worksheet');
    await expect(summary).toBeFocused();
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const example = panel.getByRole('region', { name: 'غيّرنا صياغة جملة الضبط. هل صار عندنا مصدر مستقل؟' });
    await expect(example).toContainText('الجملة الثانية ما انحطّت حرفيًا');
    await expect(example).toContainText('فحص لتغيّر الصياغة داخل نفس مجموعة المصدر');
    await expect(example).toContainText('٨ من ٨ صياغات طابقت المعيار');
    await expect(example).toContainText('٠ من ٢ صياغات طابقت المعيار');
    await expect(example).toContainText('٨ من ١٠ (٨٠٪)');
    await expect(example).toContainText('مصدر واحد من مصدرين (٥٠٪)');
    await expect(example).toContainText('قبل الفحص');
    await expect(example).toContainText('خلي كل ملاحظة وصيغها مع بعض');
    await expect(example).toContainText('التاريخ فيها للبدء، مش للتسليم');
    await expect(example).toContainText('نتيجة الفحص لم تُختبر');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا أعدت صياغة مدخل من مجموعة الضبط:.*معرّف مجموعة المصدر.*ما بقي مستقلًا للتقييم.*لم يُفحص/);
    await expect(field).toHaveValue(/إذا قيّمت صياغات من مجموعات مصادر:.*عدد الصياغات المطابقة من الإجمالي.*قاعدة الحكم على المجموعة قبل التشغيل/);
    await expect(field).not.toHaveValue(/٨٠٪|٥٠٪/);
    await expect(field).not.toHaveValue(/الخميس آخر موعد|ابدأ المسودة الخميس/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter'),
    ]);
    expect(await readFile((await download.path())!, 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the AI worksheet links to the revised-input example and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16#ai-evaluation-worksheet');
      const worksheet = page.locator('#ai-evaluation-worksheet');
      const panel = worksheet.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const source = panel.getByRole('textbox', { name: 'قالب Markdown', exact: true });
      const blank = await source.inputValue();
      const link = panel.getByRole('link', { name: 'راجع مثال حالة تغيّر نصّها بين جولتين', exact: true });
      await expect(link).toHaveAccessibleDescription(/تطابق رقم الحالة ما بكفي/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#draft-comparison-input-revision');
      const heading = page.locator('#draft-comparison-input-revision');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      const example = heading.locator('..');
      await expect(example).toContainText('لا توجد مقارنة على المدخل نفسه');
      const back = example.getByRole('link', { name: 'ارجع لقالب توثيق نسخة المدخل', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
      await expect(worksheet).toBeFocused();
      await expect(source).toHaveValue(blank);
      expect(blank).not.toContain('AI-N04');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('an impossible date can match the source without becoming an approved deadline', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const jump = page.locator('a[href="#draft-case-relative-date"]').filter({ hasText: '«بكرا» وتاريخ كتابة الملاحظة' });
    await jump.press('Enter');
    const summary = page.locator('#draft-case-relative-date');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'التاريخ منقول حرفيًا. هل هو يوم موجود؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['2027-04-31', '2027-04-30', '2027-05-01']);
    await expect(example).toContainText('مطابقة النص: نعم؛ صلاحية التقويم: لا');
    await expect(example).toContainText('لا تبدّله تلقائيًا');
    await expect(example).toContainText('فحص النموذج والحفظ لم يُنفّذا');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق صلاحية التاريخ', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
    const sheet = page.locator('#ai-evaluation-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/2027-04-31|صلاحية التقويم: لا/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a valid date shown as a formatting example does not become the assignment deadline', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-source-assignment');
    const summary = page.locator('#draft-case-source-assignment');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'التاريخ من نفس التعليمات، بس مكتوب كمثال', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['2027-06-04', '2027-06-04']);
    await expect(example).toContainText('مثال لطريقة الكتابة، مش موعد معتمد');
    await expect(example).toContainText('خانة فارغة للحالة الأولى، ونفس التاريخ كاقتراح للمراجعة في الثانية');
    await expect(example).toContainText('ما شغّلنا نموذجًا ولا حفظًا');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق تاريخ المثال', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
    const sheet = page.locator('#ai-evaluation-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/2027-06-04/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a parseable JSON date field still needs to meet the explicit null contract', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-format');
    const summary = page.locator('#draft-case-format');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'الرد قابل للقراءة كـ JSON. هل خانة الموعد من النوع الصح؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['null', '"null"']);
    await expect(example).toContainText('وحقل غائب كليًا');
    await expect(example).toContainText('العقد في هذا المثال يقبل الحالة الأولى فقط');
    await expect(example).toContainText('المسار اليدوي ظل شغّال');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق نوع حقل الموعد', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
    const sheet = page.locator('#ai-evaluation-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/العقد في هذا المثال يقبل/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a paraphrase can pass for the title and fail for an exact reference', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16#draft-case-paraphrase');
    const summary = page.locator('#draft-case-paraphrase');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'العنوان ممكن يتغيّر. هل معرّف الواجب كمان؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['NET-007', 'NET-7', 'NET-7']);
    await expect(example).toContainText('فحص المرجع فشل رغم نجاح فحص العنوان');
    await expect(example).toContainText('ما شغّلنا نموذجًا أو حفظنا سجلات بالمثال');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الحقول اللي بدها تطابق حرفي' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#ai-evaluation-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا اختلف معيار المطابقة حسب الحقل: .*الحقل المطلوب حرفيًا.*حكم كل حقل/);
    await expect(blank).not.toHaveValue(/NET-007|NET-7/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`a model-free attachment routing exercise keeps all observations unrun (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16#draft-no-model-decision');
      const example = page.getByRole('region', { name: 'نحوّل صورة لقناة اختبار. هل نحتاج نموذجًا؟' });
      await expect(example).toContainText('قاعدة برمجية تكفي');
      await expect(example.locator('dt')).toHaveCount(3);
      await expect(example.locator('dd').nth(0)).toContainText('نفس الصورة في قناة الاختبار المصرّح بها');
      await expect(example.locator('dd').nth(1)).toContainText('ما يطلع أي إرسال');
      await expect(example.locator('dd').nth(2)).toContainText('لا تخلط الحقل الغائب مع حدث نصي معروف');
      await expect(example).toContainText('ما بيثبت إن صندوق الرسائل الحقيقي بيوصل منه نفس البيانات');
      await expect(example).toContainText('النتائج الثلاث توقّعات لفحص، لم تُنفّذ');
      const link = example.getByRole('link', { name: 'افتح قالب توثيق قاعدة التوجيه وحدود التكامل' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet');
      const summary = page.locator('#ai-evaluation-worksheet');
      await expect(summary).toBeFocused();
      const details = summary.locator('..');
      if (!(await details.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      const field = details.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/إذا الحل قاعدة توجيه: \[مصدر الحدث الاصطناعي أو نقطة إدخاله.*ما رُصد في الوجهة المصرّح بها أو لم يُفحص.*تكامل المصدر لم يُختبر/);
      await expect(field).toHaveValue(/الحالة: لم تُختبر/);
      await expect(field).not.toHaveValue(/تظهر نفس الصورة|صندوق الرسائل الحقيقي/);
      const blank = await field.inputValue();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        details.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md' }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('ai-evaluation.md');
      expect(await readFile((await download.path())!, 'utf8')).toBe(blank);
      const back = details.getByRole('link', { name: 'راجع مثال توجيه المرفق بدون نموذج' });
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#no-model-attachment-routing');
      const heading = example.getByRole('heading');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`first AI review card connects the fictional source to the blank worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16#draft-review-title');
      const example = page.getByRole('region', { name: 'من اقتراح إلى واجب يختار الطالب حفظه' });
      const forward = example.getByRole('link', { name: 'شوف كيف تكتب أول بطاقة تقييم اقتراح', exact: true });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => downloads++);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-first-review-card');
      const card = page.getByRole('region', { name: 'أول بطاقة: النص فيه مهمة، بس ما فيه موعد' });
      await expect(card.getByRole('heading')).toBeFocused();
      await expect(card.getByRole('heading')).toBeInViewport();
      await expect(card).toContainText('AI-REVIEW-01');
      await expect(card).toContainText('الموعد غير محدّد');
      await expect(card).toContainText('لم تُختبر الحالة');
      await expect(card).toContainText('القراءة بعده كلها لم تُفحص');
      await expect(card).toContainText('ما في دليل أداء أو دقّة عامة من حالة واحدة');
      const apply = card.getByRole('link', { name: 'ابدأ تقييم مشروعك في القالب الفارغ', exact: true });
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await apply.press('Enter');
      const blank = page.getByRole('region', { name: 'نص قالب تقييم الاقتراح الفارغ' });
      await expect(blank.getByRole('heading')).toBeFocused();
      const template = blank.getByRole('textbox', { name: 'قالب Markdown' });
      const before = await template.inputValue();
      expect(before).not.toContain('AI-REVIEW-01');
      expect(before).toContain('الحالة: لم تُختبر');
      expect(downloads).toBe(0);
      const [download] = await Promise.all([page.waitForEvent('download'), blank.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter')]);
      expect(await readFile(await download.path(), 'utf8')).toBe(before);
      await blank.getByRole('link', { name: 'ارجع لمثال أول بطاقة تقييم', exact: true }).press('Enter');
      await expect(card.getByRole('heading')).toBeFocused();
      await card.getByRole('link', { name: 'ارجع لحالات مراجعة الاقتراح', exact: true }).press('Enter');
      await expect(example.getByRole('heading', { level: 2 })).toBeFocused();
      const panel = page.locator('#ai-evaluation-worksheet').locator('..');
      await panel.getByRole('link', { name: 'تخطّ الأمثلة وافتح نص القالب الفارغ', exact: true }).press('Enter');
      await expect(blank.getByRole('heading')).toBeFocused();
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`accepted replies and verified completed tasks have different cost denominators (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/models#model-trial-accepted-cost');
      const source = page.locator('#model-trial-accepted-cost');
      // Ensure the native nested disclosures are open in a scriptless reader.
      const outer = page.locator('#model-trial-template').locator('..');
      const parents = source.locator('../../..');
      const intro = parents.locator(':scope > summary');
      if (javaScriptEnabled) {
        await expect(outer).toHaveAttribute('open','');
        await expect(parents).toHaveAttribute('open','');
        await expect(source.locator('..')).toHaveAttribute('open','');
      } else {
        if (await outer.getAttribute('open') === null) await page.locator('#model-trial-template').press('Enter');
        if (await parents.getAttribute('open') === null) await intro.press('Enter');
        if (await source.locator('..').getAttribute('open') === null) await source.press('Enter');
      }
      const forward = source.locator('..').getByRole('link', { name: 'قارن تكلفة الرد بتكلفة مهمة اكتمل حفظها' });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/16#ai-evaluation-worksheet-task-cost');
      const example = page.getByRole('region', { name: 'ثلاثة أجوبة مطابقة. كم مهمة اكتملت، وكم كلفت؟' });
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example).toBeInViewport();
      await expect(example.locator('dt')).toHaveText(['TASK-A', 'TASK-B', 'TASK-C']);
      await expect(example.locator('dd').nth(0)).toContainText('الردّان مطابقان');
      await expect(example.locator('dd').nth(1)).toContainText('تأكّد عدم الحفظ');
      await expect(example.locator('dd').nth(2)).toContainText('مهمة واحدة مكتملة بالمسار اليدوي');
      await expect(example).toContainText('٤ × ٣ = ١٢ وحدة');
      await expect(example).toContainText('١٢ ÷ ٣ = ٤ وحدات');
      await expect(example).toContainText('١٢ ÷ ٢ = ٦ وحدات');
      await expect(example).toContainText('النسبة غير قابلة للحساب');
      await expect(example).toContainText('لم يُستدعَ نموذج ولم يُحفظ واجب فعلي');
      const blankLink = example.getByRole('link', { name: 'افتح قالب توثيق تكلفة المهمة المكتملة' });
      expect((await blankLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await blankLink.press('Enter');
      const blank = page.getByRole('region', { name: 'نص قالب تقييم الاقتراح الفارغ' });
      await expect(blank.getByRole('heading')).toBeFocused();
      const template = blank.getByRole('textbox', { name: 'قالب Markdown' });
      const text = await template.inputValue();
      expect(text).toContain('إذا حسبت تكلفة المهمة المكتملة:');
      expect(text).toContain('معرّفات الاستدعاءات وتكلفتها ووحدتها ومصدرها بما فيها الفاشل والمتكرر');
      expect(text).toContain('معرّفات المهام المكتملة ودليل القراءة والمسار اليدوي أو الاقتراح');
      expect(text).not.toMatch(/TASK-[ABC]|١٢ ÷/);
      const [download] = await Promise.all([page.waitForEvent('download'), blank.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter')]);
      expect(await readFile(await download.path(), 'utf8')).toBe(text);
      const back = example.getByRole('link', { name: 'قارن مع تكلفة الجواب المطابق في مؤشر الموديلات' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/models#model-trial-accepted-cost');
      await expect(page.locator('#model-trial-accepted-cost')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for(const javaScriptEnabled of [true,false]){
  test('an automated reviewer must be evaluated against independent predetermined judgments (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/16');
      const worksheet=page.locator('#ai-evaluation-worksheet');
      await worksheet.press('Enter');
      const panel=worksheet.locator('..');
      await expect(panel).toHaveAttribute('open','');
      const example=panel.getByRole('region',{name:'نموذج ثانٍ قال إن الاقتراح صحيح. كيف نختبر المقيّم نفسه؟',exact:true});
      await expect(example.locator('dl dt bdi code')).toHaveText(['J-01','J-02','J-03']);
      const decisions=example.locator('dl dd');
      await expect(decisions.nth(0)).toContainText('الحكم المرجعي: يقبل. حكم المقيّم المفترض: يقبل');
      await expect(decisions.nth(1)).toContainText('الحكم المرجعي: يرفض');
      await expect(decisions.nth(1)).toContainText('حكم المقيّم المفترض: يقبل');
      await expect(decisions.nth(2)).toContainText('الحكم المرجعي: يرفض. حكم المقيّم المفترض: يرفض');
      await expect(example).toContainText('حالتين من ٣ (٢/٣)');
      await expect(example).toContainText('١/٢ قبول خاطئ بين المسودات المرفوضة مرجعيًا');
      await expect(example).toContainText('مش ثلاث مصادر مستقلة');
      await expect(example).toContainText('الحكم غير مؤكّد');
      await expect(example).toContainText('حكم المقيّم ليس تفويضًا');
      await expect(example).toContainText('لم نستدعِ أي نموذج مولّد أو مقيّم');
      const link=example.getByRole('link',{name:'وثّق حكم المقيّم والمرجع المستقل في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      for(const font of [16,32]){
        await page.evaluate(font=>document.documentElement.style.setProperty('font-size',font+'px','important'),font);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      await link.press('Enter');
      await expect(page.locator('#ai-evaluation-blank')).toBeFocused();
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا استعنت بمقيّم آلي:.*مرجع الحكم المستقل قبل التقييم.*القبول الخاطئ والرفض الخاطئ والحالات غير المؤكّدة مع مقاماتها/);
      await expect(field).toHaveValue(/الحالة: لم تُختبر/);
      await expect(field).not.toHaveValue(/J-01|J-02|J-03|٢\/٣|١\/٢/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: ai-evaluation.md',exact:true}).press('Enter')]);
      expect(await readFile(await file.path(),'utf8')).toBe(await field.inputValue());
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`swapped candidate order exposes disagreement without proving a causal judge bias (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/16#ai-evaluation-worksheet');
      const summary=page.locator('#ai-evaluation-worksheet');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled && await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open','');
      const example=page.getByRole('region',{name:'بدّلنا ترتيب جوابين. ليش المقيّم غيّر اختياره؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['PAIR-X','PAIR-Y','X → Y','Y → X']);
      await expect(example).toContainText('المرجع المستقل يقبل X ويرفض Y في الترتيبين');
      await expect(example).toContainText('يفضّل X');
      await expect(example).toContainText('يفضّل Y');
      await expect(example).toContainText('مش إثبات إن الترتيب وحده هو السبب');
      await expect(example).toContainText('حكم لكل معرّف');
      await expect(example).toContainText('التقييم المقترح لم يُنفّذ');
      await expect(example.getByRole('link',{name:'راجع تجربة مقارنة الردود بمعرّفات محايدة'})).toHaveAttribute('href','/models#model-trial-hidden-names');
      const link=example.getByRole('link',{name:'وثّق ترتيب الردود وأحكام المقيّم في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const blank=page.locator('#ai-evaluation-blank');
      await expect(blank).toBeFocused();
      const panel=blank.locator('..'),field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا قارنت ردّين بمقيّم آلي:.*نصّاهما الثابتان.*ترتيب كل محاولة.*حكمه لكل معرّف.*ما لم يُفحص/);
      await expect(field).not.toHaveValue(/PAIR-X|PAIR-Y|X → Y|Y → X/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: ai-evaluation.md'}).press('Enter')]);
      const chunks:Uint8Array[]=[];for await(const chunk of await file.createReadStream())chunks.push(chunk);
      expect(Buffer.concat(chunks).toString('utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
