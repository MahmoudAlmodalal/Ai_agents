import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`incident case navigation works by keyboard (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/19');
      const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
      const links = index.getByRole('link');
      await expect(links).toHaveCount(23);
      for (const [position, link] of (await links.all()).entries()) {
        const fragment = (await link.getAttribute('href'))!;
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        const answer = page.locator('summary' + fragment);
        await expect(answer).toBeFocused();
        const details = answer.locator('..');
        if (!javaScriptEnabled && !(await details.evaluate(el => (el as HTMLDetailsElement).open))) await answer.press('Enter');
        const back = details.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الأعطال' });
        await expect(back).toBeVisible();
        await expect(answer).toBeInViewport();
        await back.focus();
        await expect(back).toBeFocused();
        await back.press('Enter');
        const returnId = await link.getAttribute('id');
        await expect(back).toHaveAttribute('href', '#' + returnId);
        await expect(page).toHaveURL('/learn/production/19#' + returnId);
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect(details).toHaveAttribute('open', '');
        if (position + 1 < await links.count()) {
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


test('late measurement corrects the same window and the runbook remains blank without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-late-measurement');
    const summary = page.locator('#incident-example-late-measurement');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('٠ فشل من ١٨ نتيجة وصلت');
    await expect(example).toContainText('نفس الفترة إلى ٢ فشل من ٢٠');
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['REPORT-A', 'REPORT-B']);
    await expect(example).toContainText('لا تستبدل التقرير الأول بصمت');
    await expect(example).toContainText('٢ من ٢٠ تساوي ١٠٪، فالشرط لم يتحقّق');
    await expect(example).toContainText('مش دليل إن الخدمة تدهورت لحظة تعديل التقرير');
    await example.getByRole('link', { name: 'افتح قالب توثيق وصول القياس المتأخر' }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/إذا وصل القياس متأخرًا.*وقت قراءة التقرير/);
    await expect(template).toHaveValue(/مرجع القراءة الأولى، مرجع التصحيح ووقته، وما تغيّر في قرار الإغلاق/);
    await expect(template).not.toHaveValue(/٢ فشل من ٢٠|REPORT-[AB]/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      worksheet.locator('..').getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
  } finally {
    await context.close();
  }
});

test('duplicate telemetry rows do not turn one failed attempt into three', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
    await index.getByRole('link', { name: 'تكرار سطر القياس' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-example-duplicate-events');
    const summary = page.locator('#incident-example-duplicate-events');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('٣ من ١٢ سطرًا');
    await expect(example).toContainText('١ فشل من ١٠ محاولات مختلفة، أي ١٠٪');
    await expect(example).toContainText('سجّل نتيجة المحاولة غير مؤكّدة');
    const conflict = example.getByRole('region', { name: 'نفس المعرّف إله نجاح وفشل. أي نتيجة نحسب؟' });
    await expect(conflict).toContainText('١ فشل من ٩ محاولات بنتيجة مؤكّدة؛ نتيجة محاولة واحدة غير مؤكّدة من أصل ١٠');
    await expect(conflict).toContainText('وقت وصول السطر الأخير لحاله ما بحسم النتيجة');
    await expect(conflict).toContainText('إذا شرط الإغلاق معرفة نتيجة كل محاولة في الفترة، خلّيه معلّق');
    await example.getByRole('link', { name: 'افتح قالب توثيق تكرار القياس' }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا تكرّر القياس:.*قاعدة الدمج، عدد الأسطر وعدد المحاولات المختلفة/);
    await expect(field).toHaveValue(/إذا تعارضت نتيجتان نهائيتان لمعرّف واحد:.*دليل الحسم أو النتيجة غير مؤكّدة.*أثر الخلاف/);
    await expect(field).not.toHaveValue(/RUN-10|١ فشل من ٩/);
    await expect(field).not.toHaveValue(/٣ من ١٢|١ فشل من ١٠/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a low pooled failure rate does not prove consecutive recovery windows', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
    await index.getByRole('link', { name: 'التعافي في فترتين متتاليتين' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-example-recovery-consecutive');
    const summary = page.locator('#incident-example-recovery-consecutive');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('٤ من ٣٠٠، أي حوالي ١٫٣٣٪');
    await expect(example).toContainText('فوق الحد، فانقطع التسلسل');
    await expect(example).toContainText('أول فترة مؤهّلة بعد الانقطاع');
    await expect(example).toContainText('لا تغلق الحادث بناءً على الإجمالي');
    await expect(example).toContainText('مش توصية عامة أو مراقبة نفّذناها');
    const low = example.getByRole('region', { name: 'ما فشلت ولا محاولة. ليش الفترة ما تأهّلت؟', exact: true });
    await expect(low).toContainText('٠ فشل من ١٠');
    await expect(low).toContainText('مش فترة بلا بيانات');
    await expect(low).toContainText('الأولى والثالثة مؤهّلتان، بس مش متتاليتين');
    await expect(low).toContainText('خلّي الإغلاق معلّق');
    await example.getByRole('link', { name: 'افتح قالب توثيق فترات التعافي' }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا اشترطت فترات تعافٍ متتالية:.*الحد الأدنى للقياس.*نتيجة كل فترة.*هل بقيت متتالية/);
    await expect(field).toHaveValue(/إذا لم تتأهّل فترة:.*تجاوز الحد أم قلة المحاولات أم قياس ناقص.*أثر الفترة على التسلسل/);
    await expect(field).not.toHaveValue(/٤ من ٣٠٠|١٫٣٣٪|٠ فشل من ١٠/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('partial telemetry shows possible bounds without claiming an observed failure rate', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-coverage-example');
    const summary = page.locator('#incident-coverage-example');
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    await expect(example).toContainText('إذا النتائج الـ٦٠ تخص محاولات مختلفة');
    await expect(example).toContainText('نطاق احتمالات من ٠٪ إلى ٤٠٪، مش قياس فعلي');
    await expect(example).toContainText('ما في دليل كافٍ لإغلاق الحادث');
    const equality = example.getByRole('region', { name: 'العدادان بيقولوا ١٠٠. هل نفس المحاولات؟', exact: true });
    await expect(equality).toContainText('ونتيجتين لمحاولتين من فترة سابقة');
    await expect(equality).toContainText('٠ فشل من ٩٨ محاولة مقاسة في الفترة؛ نتيجتان غير معروفتين من أصل ١٠٠');
    await expect(equality).toContainText('تطابق المحاولات غير مؤكّد');
    await example.getByRole('link', { name: 'افتح قالب سجل الحادث الفارغ', exact: true }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/مطابقة المحاولات والنتائج لنفس الفترة:.*عدد المعرّفات المطابقة.*المحاولات بلا نتيجة/);
    await expect(field).not.toHaveValue(/٩٨|نتيجتان غير معروفتين/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a faster successful mean does not hide timed-out attempts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-latency');
    const summary = page.locator('#incident-example-latency');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const answer = summary.locator('..');
    await expect(answer).toContainText('اكتملت ٨ من ١٠ بنصف ثانية');
    await expect(answer).toContainText('طلعت من ٠ من ١٠ إلى ٢ من ١٠');
    await expect(answer).toContainText('انتهاء المهلة عند المستخدم ما بحسم إذا الخدمة حفظت السجل');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a healthy request metric does not count journeys blocked before sending a request', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const link = page.getByRole('link', { name: 'تعطّل قبل وصول طلب الحفظ', exact: true });
    await link.press('Enter');
    const summary = page.locator('#incident-example-before-request');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (!await example.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
    await expect(example).toContainText('٠ فشل من ٨٠ طلبًا وصلوا');
    await expect(example).toContainText('٢٠ من ١٠٠ رحلة توقّفت قبل الإرسال');
    await expect(example).toContainText('مش كرفض أو فشل من الخادم');
    await expect(example).toContainText('خلّي الحادث مفتوحًا');
    await expect(example).toContainText('عدد المتوقفين قبل الإرسال غير معروف');
    const cancel = example.getByRole('region', { name: 'ما وصل طلب حفظ. هل المستخدم ألغى؟', exact: true });
    await expect(cancel).toContainText('٦ رحلات اكتملت، و٢ أُلغيتا صراحة، و٢ نهايتهما غير معروفة');
    await expect(cancel).toContainText('غياب حدث النهاية مش دليل إن المستخدم ألغى');
    await expect(cancel).toContainText('ما تستبعد الرحلتين المجهولتين باعتبارهما إلغاء');
    await expect(cancel).toContainText('ما بنعلنه متحقّقًا من هالمثال');
    const validation = example.getByRole('region', { name: 'سجّلنا ١٢ رفضًا. هل فشلت ١٢ محاولة صالحة؟', exact: true });
    await expect(validation).toContainText('١٠ حالات رفض متوقّع طابقت القاعدة');
    await expect(validation).toContainText('٢ فشل من ٩٠ محاولة صالحة');
    await expect(validation).toContainText('١٢ من ١٠٠، لكنه مش نسبة فشل الحفظ للمدخلات الصالحة');
    await expect(validation).toContainText('تصنيفها «غير مؤكّد»');
    await example.getByRole('link', { name: 'افتح قالب توثيق التعطّل قبل الإرسال' }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (!await panel.evaluate((element: HTMLDetailsElement) => element.open)) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/تعطّل قبل إرسال الطلب.*مصدر عدّ الرحلات والطلبات.*الإلغاء الصريح ودليله منفصلًا عن النهاية المجهولة/);
    await expect(template).not.toHaveValue(/٢٠ من ١٠٠|٨٠ طلبًا|٦ رحلات اكتملت/);
    await expect(template).toHaveValue(/عند وجود حالات رفض: .*الرفض المتوقّع ودليله، فشل المحاولات الصالحة ومقامه، وحالات غير مؤكّدة/);
    await expect(template).not.toHaveValue(/٢ فشل من ٩٠/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(readFileSync((await download.path())!, 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('overlapping dashboard reads do not meet a two-window recovery gate', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
    await index.getByRole('link', { name: 'قراءتان متداخلتان لنسبة الفشل', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-example-overlapping-windows');
    const heading = page.locator('summary#incident-example-overlapping-windows');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    await expect(example.locator(':scope > p bdi[dir="ltr"], :scope > dl bdi[dir="ltr"]')).toHaveText(['13:00–13:15', '13:01–13:16', '13:00–13:15', '13:15–13:30']);
    for (const text of ['بتتداخلان ١٤ دقيقة', 'ما بتقدر تجمعهما', 'لا تعتبر شرط الإغلاق متحققًا', 'مش مراقبة نفّذناها']) await expect(example).toContainText(text);
    await example.getByRole('link', { name: 'افتح قالب توثيق حدود فترات القياس' }).press('Enter');
    const worksheet = page.locator('summary#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/بداية ونهاية كل فترة، المنطقة الزمنية، متداخلة أو منفصلة/);
    await expect(field).not.toHaveValue(/13:00|١٤ دقيقة/);
    const [file] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: runbook.md', exact: true }).press('Enter')]);
    expect(readFileSync(await file.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a healthy page and an existing session do not verify fresh sign-in recovery', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-case-index');
    await page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' })
      .getByRole('link', { name: 'الصفحة متاحة والدخول الجديد غير مفحوص', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-example-new-session');
    const heading = page.locator('#incident-example-new-session');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    await expect(example).toContainText('تسجيل الدخول من جلسة جديدة لم يُفحص');
    await expect(example).toContainText('فحص الحفظ لم يُنفّذ، مش «الحفظ فشل»');
    await expect(example).toContainText('التجربة الجديدة مقترحة وما نفّذناها');
    await example.getByRole('link', { name: 'افتح قالب توثيق فحص الجلسة الجديدة' }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/جلسة قائمة أو جديدة، الدور، نتيجة الدخول، ونتيجة الحفظ والقراءة/);
    await expect(field).not.toHaveValue(/الحفظ بجلسة قائمة نجح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`two simultaneous mitigations do not prove their separate effects (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/19';
      await page.goto(route);
      const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
      await index.getByRole('link', { name: 'تخفيف بعد تغييرين معًا', exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#incident-example-two-changes');
      const question = page.locator('summary#incident-example-two-changes');
      const answer = question.locator('..');
      await expect(question).toBeFocused();
      if (!javaScriptEnabled && await answer.getAttribute('open') === null) await question.press('Enter');
      await expect(answer).toContainText('خفّ الفشل من ٨ من ٥٠ إلى ١ من ٥٠');
      await expect(answer).toContainText('أثر كل تغيير لحاله غير معروف');
      await expect(answer).toContainText('قارن الوضع الأول بكل تغيير لوحده وبالاثنين معًا');
      await expect(answer).toContainText('ما صار فحص لخدمة حقيقية هون');
      const link = answer.getByRole('link', { name: 'افتح قالب توثيق التغييرات معًا' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(route + '#incident-runbook-worksheet');
      const sheet = page.locator('summary#incident-runbook-worksheet');
      const panel = sheet.locator('..');
      await expect(sheet).toBeFocused();
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await sheet.press('Enter');
      const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(/إذا تغيّر أكثر من عامل معًا:.*النتيجة المشتركة.*أثر كل عامل أو لم يُفحص/);
      await expect(source).toHaveValue(/السبب: غير مؤكّد/);
      await expect(source).not.toHaveValue(/٨ من ٥٠|١ من ٥٠/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('runbook.md');
      expect(readFileSync(await download.path(), 'utf8')).toBe(await source.inputValue());
      await page.goBack();
      await expect(page).toHaveURL(route + '#incident-example-two-changes');
      await expect(answer).toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('equal rounded values do not satisfy the same recovery threshold', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
    await index.getByRole('link', { name: 'تقريب النسبة عند حدّ التعافي' }).press('Enter');
    const summary = page.locator('#incident-example-rounded-rate');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('٥١ فشلًا من ٢٥٠٠ = ٢٫٠٤٪');
    await expect(example).toContainText('٥٠ فشلًا من ٢٥٠٠ = ٢٪ بالضبط');
    await expect(example).toContainText('تحقّق الحدّ غير مؤكّد');
    await expect(example).toContainText('ما بيثبت إن باقي شروط الإغلاق تحققت');
    await example.getByRole('link', { name: 'افتح قالب توثيق النسبة قبل التقريب' }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/عدد الفشل والإجمالي قبل التقريب، النسبة المعروضة، الحدّ وطريقة المقارنة/);
    await expect(template).not.toHaveValue(/٢٥٠٠|٢٫٠٤٪/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an incident alert has separate trigger, delivery deadline and acknowledgement evidence', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
    await index.getByRole('link', { name: 'إنشاء التنبيه أو وصوله' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-example-alert-delivery');
    const summary = page.locator('#incident-example-alert-delivery');
    const answer = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await answer.getAttribute('open') === null) await summary.press('Enter');
    await expect(answer).toContainText('ALERT-T7');
    await expect(answer).toContainText('بعد سبع دقائق من تحقق الشرط؛ فشل شرط الوصول خلال خمس دقائق');
    await expect(answer).toContainText('الوصول غير مؤكّد');
    await expect(answer).toContainText('تأكيد الاطّلاع لم يُفحص في المثال');
    await expect(answer).toContainText('ما انبعت أي تنبيه فعلي');
    const ack = answer.getByRole('region', { name: 'تنبيهان بنفس العنوان. لأي واحد وصل التأكيد؟' });
    await expect(ack.locator('bdi code')).toHaveText(['ALERT-A', 'ALERT-B', 'ALERT-A', 'ALERT-A', 'ALERT-B']);
    await expect(ack).toContainText('الاطّلاع على ALERT-B غير مؤكّد');
    await expect(ack).toContainText('حتى تأكيد الأول ما بيثبت إن العطل انحل');
    const quiet = answer.getByRole('region', { name: 'القناة صامتة خلال الصيانة. هل الحفظ تعافى؟', exact: true });
    await expect(quiet.locator('bdi')).toHaveText(['10:00', '10:20']);
    await expect(quiet).toContainText('٤ حالات فشل من ١٠٠ محاولة');
    await expect(quiet).toContainText('شرط التعافي لم يتحقّق في الفترة المقاسة');
    await expect(quiet).toContainText('الفحصان لم يُنفّذا');
    const gap = answer.getByRole('region', { name: 'آخر ثلاث قراءات فشل. هل كانت ثلاث دقائق متتالية؟', exact: true });
    await expect(gap.locator('bdi')).toHaveText(['10:00', '10:01', '10:02', '10:03']);
    await expect(gap).toContainText('أطول سلسلة مؤكّدة دقيقتان؛ شرط التنبيه لم يتحقّق');
    await expect(gap).toContainText('لا تحوّل القراءة المفقودة لنجاح');
    await answer.getByRole('link', { name: 'افتح قالب توثيق وصول التنبيه' }).press('Enter');
    const sheet = page.locator('#incident-runbook-worksheet');
    const panel = sheet.locator('..');
    await expect(sheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const text = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(text).toHaveValue(/وقت تحقق الشرط وإنشاء التنبيه، مهلة الوصول، وقت ودليل الاستلام.*تأكيد الاطّلاع/);
    await expect(text).toHaveValue(/وقت التأكيد ومرجع الرد المرتبط به، أو الارتباط غير مؤكّد/);
    await expect(text).toHaveValue(/إذا وقعت المراقبة خلال صيانة معتمدة: .*ما طال القياس أو إرسال التنبيه.*نتيجة فحص التنبيه بعد النافذة أو لم يُفحص/);
    await expect(text).not.toHaveValue(/ALERT-(T7|A|B)|١٠:٠٧|10:05|٤ حالات فشل|10:20/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(readFileSync(await file.path(), 'utf8')).toBe(await text.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a smaller failure rate can coexist with more failed attempts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    await page.getByRole('link', { name: 'النسبة نزلت وعدد الفشل زاد', exact: true }).press('Enter');
    const summary = page.locator('#incident-example-volume');
    await expect(summary).toBeFocused();
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    await expect(panel.locator('dd').first()).toContainText(/٥ محاولات فاشلة من ١٠٠.*٥٪/);
    await expect(panel.locator('dd').last()).toContainText(/١٠ محاولات فاشلة من ٥٠٠.*٢٪/);
    await expect(panel).toContainText('ما منعرف كم طالبًا مختلفًا تأثر');
    const link = panel.getByRole('link', { name: 'افتح قالب تسجيل العدد والنسبة معًا' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator(new URL(page.url()).hash);
    await expect(sheet).toBeFocused();
    if (await sheet.locator('..').getAttribute('open') === null) await sheet.press('Enter');
    const template = sheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/عدد الفشل والإجمالي والنسبة في كل فترة/);
    await expect(template).not.toHaveValue(/٥٪ إلى ٢٪|١٠ محاولات فاشلة/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an aggregate success does not clear the version-specific rollout gate', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال', exact: true });
    await index.getByRole('link', { name: 'قياس الفشل حسب النسخة قبل توسيع النشر', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-example-rollout-split');
    const summary = page.locator('#incident-example-rollout-split');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if ((await example.getAttribute('open')) === null) await summary.press('Enter');
    for (const text of ['٠ فشل من ٩٠', '٢ فشل من ١٠ محاولات مقاسة (٢٠٪)', '٢ فشل من ١٠٠ محاولة مقاسة (٢٪)', 'القرار في المثال: لا توسّع الآن', 'النسخة غير معروفة', 'ما في نشر أو قياس حي']) {
      await expect(example).toContainText(text);
    }
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الفشل حسب النسخة', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if ((await panel.getAttribute('open')) === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا كان النشر تدريجيًا:.*فشل وإجمالي كل نسخة.*المحاولات بلا معرّف/);
    await expect(field).not.toHaveValue(/٢ فشل من ١٠|لا توسّع الآن/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('combined incident rate uses attempt counts and keeps the per-window decision separate', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-case-index');
    await page.getByRole('link', { name: 'متوسط النسب مش نسبة كل المحاولات', exact: true }).press('Enter');
    const question = page.locator('#incident-example-combined-rate');
    await expect(question).toBeFocused();
    const example = question.locator('..');
    if (await example.getAttribute('open') === null) await question.press('Enter');
    await expect(example).toContainText('١ فشل من ١٠٠ محاولة = ١٪');
    await expect(example).toContainText('متوسط ٥٠٪ و٠٪ يساوي ٢٥٪');
    await expect(example).toContainText('الدقيقة الأولى تجاوزت الحدّ');
    await expect(example).toContainText('لا تحسب الدقائق بلا نتائج كأنها ٠٪');
    await example.getByRole('link', { name: 'افتح قالب توثيق طريقة تجميع النسب' }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const details = worksheet.locator('..');
    if (await details.getAttribute('open') === null) await worksheet.press('Enter');
    const field = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/الفشل والإجمالي لكل فترة ومجموعهما، هل الحدّ لكل فترة أو للإجمالي، وما لم يُتحقّق منه/);
    await expect(field).not.toHaveValue(/٢٥٪|١ فشل من ١٠٠/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a refreshed incident dashboard can still show an old measurement without current evidence', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
    await index.getByRole('link', { name: 'تحديث اللوحة مش وصول قياس جديد', exact: true }).press('Enter');
    const summary = page.locator('#incident-example-stale-sample');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if ((await example.getAttribute('open')) === null) await summary.press('Enter');
    await expect(example.locator('bdi')).toHaveText(['10:17', '10:17', '09:50', '10:05']);
    await expect(example).toContainText('آخر قياس للحفظ صار عمره ١٢ دقيقة');
    await expect(example).toContainText('حالة الحفظ الآن غير مؤكّدة');
    await expect(example).toContainText('ولا إن عددها صفر');
    await expect(example).toContainText('اترك قرار الإغلاق معلّقًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق حداثة القياس', exact: true }).press('Enter');
    const worksheet = page.locator('#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if ((await panel.getAttribute('open')) === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/حداثة القياس:.*وقت فتح اللوحة، نهاية آخر فترة مقاسة ومصدرها.*حالة الفترة الحالية أو غير مؤكّدة/);
    await expect(field).not.toHaveValue(/10:17|10:05/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('different slow thresholds on identical attempts are not evidence of new degradation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const entry = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال', exact: true })
      .getByRole('link', { name: 'نفس المحاولات، بس تغيّر حدّ البطء', exact: true });
    await entry.press('Enter');
    const summary = page.locator('summary#incident-example-changed-slow-rule');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dd').nth(0)).toContainText('٣ من ١٠٠ (٣٪)');
    await expect(example.locator('dd').nth(1)).toContainText(/٨ من ١٠٠ \(٨٪\).*نفس المحاولات ونفس المدد/);
    await expect(example).toContainText('المقارنة غير مؤكّدة');
    await example.getByRole('link', { name: 'افتح قالب توثيق تغيّر حدّ البطء', exact: true }).press('Enter');
    const worksheet = page.locator('summary#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا تغيّر تعريف البطء:.*تحت حدّ واحد أو المقارنة غير مؤكّدة/);
    await expect(field).not.toHaveValue(/٣ من ١٠٠|٨ من ١٠٠/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('counter readings across a restart do not establish a failure rate for the interrupted interval', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال', exact: true });
    await index.getByRole('link', { name: 'العدّاد رجع للصفر بعد إعادة التشغيل', exact: true }).press('Enter');
    const summary = page.locator('summary#incident-example-counter-reset');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dd').nth(0)).toContainText(/ما تطرح عدّادات «أ» من عدّادات «ب».*غير مؤكّدَين/);
    await expect(example.locator('dd').nth(1)).toContainText(/فشل واحد من ٥٠ محاولة \(٢٪\).*نفسه/);
    await expect(example).toContainText('بدل ٠٪');
    const aggregate = example.getByRole('region', { name: 'مجموع العدّادين زاد. هل ممكن واحد منهم اتصفّر؟', exact: true });
    await expect(aggregate).toContainText('مجموع اللوحة طلع من ١٢ إلى ١٧');
    await expect(aggregate).toContainText('قراءة صفر مؤكّدة بعد التشغيل الجديد');
    await expect(aggregate).toContainText('١٥ فشلًا على الأقل');
    await expect(aggregate).toContainText('زيادة المجموع ٥ مش عدد الفشل في الفترة');
    await expect(aggregate).toContainText('العدد الكامل ونسبة الفشل غير مؤكّدين');
    await example.getByRole('link', { name: 'افتح قالب توثيق تصفير العدّاد', exact: true }).press('Enter');
    const sheet = page.locator('summary#incident-runbook-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/رجع عدّاد تراكمي للصفر:.*معرّفات التشغيل.*العابرة للتصفير أو غير مؤكّدة/);
    await expect(field).toHaveValue(/إذا جمعت عدّادات من أكثر من نسخة عاملة:.*معرّف تشغيل كل نسخة.*بلا تكرار.*ما بقي ناقصًا أو غير مؤكّد/);
    await expect(field).not.toHaveValue(/٥٠ محاولة|09:06|١٥ فشلًا/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('rounded timestamps cannot assign attempts to a recovery window boundary', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-overlapping-windows');
    const summary = page.locator('summary#incident-example-overlapping-windows');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const region = page.getByRole('region', { name: 'اللوحة بتعرض نفس الدقيقة. ليش كل محاولة في فترة مختلفة؟' });
    await expect(region.locator('bdi[dir="ltr"]')).toHaveText(['13:15', '13:14:59', '13:15:00']);
    await expect(region.getByRole('definition').nth(0)).toContainText('تدخل في الفترة الأولى');
    await expect(region.getByRole('definition').nth(1)).toContainText('تدخل في الفترة الثانية فقط');
    await expect(region).toContainText('إسناد المحاولة للفترة غير مؤكّد');
    await expect(region).toContainText('لا توزّع المحاولتين حسب وقت ظهور النتيجة');
    const link = region.getByRole('link', { name: 'افتح قالب توثيق المحاولات عند الحدّ' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('summary#incident-runbook-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا وقعت محاولة عند حدّ فترة:.*حقل الوقت ودقّته.*أي طرف من الفترة يدخل.*إسناد غير مؤكّد/);
    await expect(field).not.toHaveValue(/13:14:59|13:15:00|تدخل في الفترة الثانية فقط/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('known failures with unknown device class remain in the total', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-device-mix');
    const summary = page.locator('summary#incident-example-device-mix');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'الفشل معروف، بس نوع الجهاز مش معروف. وين نعدّه؟' });
    await expect(example).toContainText('الإجمالي ٣ فشل من ٢٠ محاولة');
    await expect(example).toContainText('نوع الجهاز غير معروف: ٣ فشل من ٣');
    await expect(example).toContainText('غياب نوع الجهاز مش غياب نتيجة المحاولة');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق المجموعة غير المعروفة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('summary#incident-runbook-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا كان تصنيف المحاولة مجهولًا ونتيجتها معروفة:.*غير المصنّفة.*كيف دخلت في الإجمالي/);
    await expect(field).not.toHaveValue(/٣ فشل من ٢٠|٣ فشل من ٣/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('final save success does not close an incident when one operation produced two records', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-close');
    const close = page.locator('#incident-example-close');
    if (await close.locator('..').getAttribute('open') === null) await close.press('Enter');
    const example = page.getByRole('region', { name: 'كل عملية انتهت برسالة نجاح. هل حفظنا مرة واحدة لكل عملية؟', exact: true });
    await expect(example).toContainText('٢٠ من ٢٠ ظهر إلها تأكيد نهائي، لكن عملية واحدة من ٢٠ أنشأت سجلّين');
    await expect(example).toContainText('ما نغلق الحادث لأن شرط عدم التكرار فشل');
    await expect(example).toContainText('بدون مطابقة لكل عملية، سجّل الاشتباه');
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['HW-71', 'HW-72', 'OP-17']);
    const link = example.getByRole('link', { name: 'افتح قالب توثيق التعافي بدون تكرار' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const target = page.locator('#incident-runbook-worksheet');
    await expect(target).toBeFocused();
    if (await target.locator('..').getAttribute('open') === null) await target.press('Enter');
    await expect(target.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/HW-71|HW-72|OP-17/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('fallback acknowledgment does not meet a missed primary-route delivery goal', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-alert-delivery');
    const summary = page.locator('#incident-example-alert-delivery');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'المناوب أكّد من القناة البديلة. هل الأساسية نجحت؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['10:00', 'ALERT-F4', '10:08', '10:04']);
    await expect(example).toContainText('لم يتحقّق: وصلت بعد ٨ دقائق');
    await expect(example).toContainText('التأكيد المربوط بنفس التنبيه وصل بعد ٤ دقائق');
    await expect(example).toContainText('اترك نتيجتها غير مؤكّدة');
    await expect(example).toContainText('ما أرسلنا إشعارًا فعليًا');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق قناتي التنبيه', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-runbook-worksheet');
    const sheet = page.locator('#incident-runbook-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/ALERT-F4|10:08/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the final request latency is not the learner wait across linked attempts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-latency');
    const summary = page.locator('#incident-example-latency');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'آخر طلب ردّ بسرعة. قديش انتظر الطالب من أول ضغطة؟', exact: true });
    const unit = page.getByRole('region', { name: 'الزمن صار ١٫٢ بدل ١٢٠٠. هل الحفظ صار أسرع؟', exact: true });
    await expect(unit).toContainText('١٢٠٠ مللي ثانية، والثاني كتب ١٫٢ ثانية');
    await expect(unit).toContainText('شرط الزمن لم يتحقّق في القراءتين');
    await expect(unit).toContainText('المقارنة غير مؤكّدة');
    await expect(example).toContainText('٥ ثوانٍ من أول ضغطة لظهور التأكيد');
    await expect(example).toContainText('فشل شرط الزمن رغم ظهور رسالة نجاح بالنهاية');
    await expect(example).toContainText('ما تجمع المدد بالتخمين');
    await expect(example).toContainText('ما بيثبت عدد السجلات المحفوظة');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الانتظار من أول ضغطة', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-runbook-worksheet');
    const sheet = page.locator('#incident-runbook-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/٥ ثوانٍ من أول ضغطة/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('relative improvement does not replace the current rate in the recovery gate', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-volume');
    const summary = page.locator('#incident-example-volume');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'من ٨٪ إلى ٦٪: نزلت نقطتين ولا ٢٥٪؟' });
    await expect(example).toContainText('نزول نقطتين مئويتين');
    await expect(example).toContainText('انخفاض ٢٥٪ مقارنةً بالقراءة الأولى');
    await expect(example).toContainText('الشرط لم يتحقّق: القراءة الحالية ٦٪');
    await expect(example).toContainText('إذا نسبة البداية صفر، التغير النسبي بالطريقة هاي غير قابل للحساب');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق فرق النسبة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('#incident-runbook-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا أبلغت عن تغير نسبة الفشل: .*الفرق بالنقاط المئوية أو التغير نسبةً للبداية/);
    await expect(blank).not.toHaveValue(/انخفاض ٢٥٪|القراءة الحالية ٦٪/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`alert clock uncertainty leaves the delivery deadline undecided when the possible interval straddles the limit (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/19#incident-case-index');
      const entry = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال', exact: true }).getByRole('link', { name: 'إنشاء التنبيه أو وصوله' });
      await entry.press('Enter');
      const summary = page.locator('#incident-example-alert-delivery');
      await expect(summary).toBeFocused();
      if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const example = page.getByRole('region', { name: 'السجلّان بتوقيت UTC. هل نعرف مدة الوصول بدقّة؟' });
      await expect(example.locator('bdi')).toHaveText(['10:00:00 UTC', '10:04:30 UTC']);
      await expect(example).toContainText('الفرق الظاهر ٢٧٠ ثانية');
      await expect(example).toContainText('ما بنفترض إن الخطأين بيتعادلوا');
      const cases = example.locator('dl > div');
      await expect(cases).toHaveCount(3);
      await expect(cases.nth(0)).toContainText('١٨٠ إلى ٣٠٠ ثانية');
      await expect(cases.nth(0)).toContainText('تحقق الشرط ضمن حدود القياس المفترضة');
      await expect(cases.nth(1)).toContainText('٢١٠ إلى ٣٣٠ ثانية');
      await expect(cases.nth(1)).toContainText('التنبيه وصل، لكن تحقق المهلة غير مؤكّد');
      await expect(cases.nth(2)).toContainText('٣١٠ إلى ٤٣٠ ثانية');
      await expect(cases.nth(2)).toContainText('لم يتحقّق الشرط ضمن حدود القياس المفترضة');
      await expect(example).toContainText('لا تستخدم مجال الـ٦٠ ثانية من هذا المثال في مشروعك');
      await expect(example).toContainText('ما قسنا ساعات فعلية ولا أرسلنا تنبيهًا');
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const link = example.getByRole('link', { name: 'افتح قالب توثيق حدود توقيت التنبيه' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-runbook-worksheet');
      const sheet = page.locator('#incident-runbook-worksheet');
      await expect(sheet).toBeFocused();
      const panel = sheet.locator('..');
      if (await panel.getAttribute('open') === null) await sheet.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/إذا قست مهلة التنبيه بين مصدرين:.*دليل حدود خطأ التوقيت وقت الحدثين أو غير متاح.*مجال المدة الممكنة أو غير مؤكّد.*الحدّ وحكم المهلة/);
      await expect(field).not.toHaveValue(/10:04:30|٢١٠ إلى ٣٣٠|٣١٠ إلى ٤٣٠/);
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
      ]);
      expect(readFileSync(await file.path(), 'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`fast error responses cannot satisfy a success-within-deadline incident gate (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/19#incident-example-latency');
      const summary=page.locator('#incident-example-latency');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled && await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open','');
      const example=page.getByRole('region',{name:'متوسط الرد صار أسرع، بس جزء من الردود فشل',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['503','(90 × 500 + 10 × 20) / 100 = 452 ms']);
      await expect(example).toContainText('١٠٠ من ١٠٠ حققت شرط النجاح');
      await expect(example).toContainText('ولا نتائج ناقصة في المثال');
      await expect(example).toContainText('زمن ردود النجاح بقي ٥٠٠ مللي ثانية');
      await expect(example).toContainText('٩٠ من ١٠٠ فقط (٩٠٪)');
      await expect(example).toContainText('الشرط العددي فشل بعد التغيير');
      await expect(example).toContainText('رمز الخطأ وحده لا يثبت مصير الكتابة');
      await expect(example).toContainText('السبب غير مؤكّد');
      const attempts=[...Array.from({length:90},()=>({ok:true,ms:500})),...Array.from({length:10},()=>({ok:false,ms:20}))];
      expect(attempts.reduce((sum,item)=>sum+item.ms,0)/attempts.length).toBe(452);
      expect(attempts.filter(item=>item.ok&&item.ms<=1000).length/attempts.length).toBe(.9);
      const jump=example.getByRole('link',{name:'وثّق زمن الرد ونجاحه ضمن المهلة في القالب'});
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      const blank=page.locator('#incident-runbook-blank');
      await expect(blank).toBeFocused();
      const field=page.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا شمل قياس زمن الرد ردود الخطأ:.*زمن ردود النجاح والخطأ.*عدد النجاح ضمن المهلة والفشل والمجهول.*غير مؤكّد/);
      await expect(field).not.toHaveValue(/452 ms|503|٩٠ من ١٠٠/);
      const panel=blank.locator('..');
      const [download]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: runbook.md'}).press('Enter')]);
      const chunks:Uint8Array[]=[];for await(const chunk of await download.createReadStream())chunks.push(chunk);
      expect(Buffer.concat(chunks).toString('utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`the complete histogram count cannot establish a threshold between bucket boundaries (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/19#incident-example-latency');
      const summary=page.locator('#incident-example-latency');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:'كل المحاولات مقاسة. هل نعرف كم وحدة خلصت خلال ثانيتين؟',exact:true});
      await expect(example).toContainText('٩٠ محاولة خلال ثانية أو أقل');
      await expect(example).toContainText('٩٨ خلال خمس ثوانٍ أو أقل');
      await expect(example).toContainText('٨ محاولات فوق ثانية ولحدّ خمس ثوانٍ');
      await expect(example).toContainText('٩٠٪–٩٨٪');
      await expect(example).toContainText('حكم الشرط غير محسوم رغم اكتمال عدد المحاولات');
      await expect(example).toContainText('لا نتيجتان مرصودتان');
      await expect(example).toContainText('لا نفترض توزيعًا منتظمًا داخل الفئة');
      await expect(example).toContainText('لا يسترجع القيم القديمة');

      // Two complete synthetic duration sets produce the identical saved
      // cumulative histogram, but yield opposite 95%-within-2s decisions.
      const a=[...Array(90).fill(1000),...Array(8).fill(1500),6000,6000];
      const b=[...Array(90).fill(1000),...Array(8).fill(3000),6000,6000];
      const bucket=(values:number[])=>[values.filter(ms=>ms<=1000).length,values.filter(ms=>ms<=5000).length,values.length];
      expect(bucket(a)).toEqual([90,98,100]);
      expect(bucket(b)).toEqual(bucket(a));
      expect(a.filter(ms=>ms<=2000).length).toBe(98);
      expect(b.filter(ms=>ms<=2000).length).toBe(90);
      expect(a.filter(ms=>ms<=2000).length/a.length>=.95).toBe(true);
      expect(b.filter(ms=>ms<=2000).length/b.length>=.95).toBe(false);
      await expect(example.getByRole('link',{name:'راجع الفرق مع قياس محاولات ناقصة'})).toHaveAttribute('href','#incident-latency-threshold-bounds');

      const link=example.getByRole('link',{name:'وثّق حدود الفئات وحكم العتبة في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const heading=page.locator('#incident-runbook-blank');
      await expect(heading).toBeFocused();
      const panel=heading.locator('..'),field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا احتفظت بفئات زمنية دون المدد الفردية:.*تراكمية أو منفصلة وحدودها.*النطاق الممكن ضمن الحدّ.*حكم الشرط أو غير محسوم/);
      await expect(field).not.toHaveValue(/٩٠٪–٩٨٪|٨ محاولات فوق ثانية/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: runbook.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`a new alert episode after measured recovery needs separate delivery evidence (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/19#incident-case-index');
      const entry=page.getByRole('navigation',{name:'أمثلة قراءة الأعطال',exact:true}).getByRole('link',{name:'إنشاء التنبيه أو وصوله'});
      await entry.press('Enter');
      const summary=page.locator('#incident-example-alert-delivery');
      await expect(summary).toBeFocused();
      if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:'التنبيه الأول وصل، وبعد التعافي صار عطل جديد. هل النظام بينبّه مرة ثانية؟',exact:true});
      await expect(example.locator('bdi')).toHaveText(['EP-1','10:00','10:01','10:02','10:05','EP-2','10:10','10:16','10:15']);
      const cases=example.locator('dl > div');
      await expect(cases).toHaveCount(3);
      await expect(cases.nth(0)).toContainText('بقيت الحالة نفسها مستمرة بلا تنبيه إضافي');
      await expect(cases.nth(1)).toContainText('ما بنستنتج من التعافي إن حالة نظام التنبيه نفسه رجعت جاهزة');
      await expect(cases.nth(2)).toContainText('شرط وصول تنبيه جديد خلال خمس دقائق فشل');
      await expect(example).toContainText('وصول التنبيه الجديد غير مؤكّد');
      await expect(example).toContainText('لا نفترض إن الفشل الثاني حالة جديدة');
      await expect(example).toContainText('ما بنعرف هل السبب عدم إعادة التفعيل');
      await expect(example).toContainText('ما شغّلنا مراقبًا فعليًا');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const link=example.getByRole('link',{name:'افتح قالب توثيق إعادة تفعيل التنبيه'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const sheet=page.locator('#incident-runbook-worksheet');
      await expect(sheet).toBeFocused();
      const panel=sheet.locator('..');
      if(await panel.getAttribute('open')===null)await sheet.press('Enter');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا كان التنبيه يتكرر بعد التعافي:.*دليل فاصل التعافي.*سياسة عدم التكرار.*نتائج وصول التنبيه للحالة الأولى والجديدة.*حدود تغطية السجل وما بقي غير مؤكّد/);
      await expect(field).not.toHaveValue(/EP-[12]|10:16|شرط وصول تنبيه جديد خلال خمس دقائق فشل/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: runbook.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
