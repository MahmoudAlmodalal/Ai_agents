import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const anchor = '#incident-runbook-worksheet';

test('new requests and a backlog are separate recovery checks without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-pending-before-recovery');
    const question = page.locator('#incident-pending-before-recovery');
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    await expect(answer.getByText(/٥ من ٥ يصف العيّنة الجديدة/)).toBeVisible();
    await expect(answer).toContainText('الطلبات الأربعة الباقية ما إلها نتيجة نهائية مؤكّدة');
    await expect(answer).toContainText('لا تعيد إرسالها');
    const emptyQueue = answer.getByRole('region', { name: 'قائمة الانتظار صارت فاضية. هل كل التقارير وصلت؟' });
    await expect(emptyQueue).toContainText('٨ ملفات جاهزة، ٣ طلبات انتهت مهلتها بدون تقرير، وطلب واحد نتيجته غير معروفة');
    await expect(emptyQueue).toContainText('الشرط لسه ما تحقق');
    const studentReadback = answer.getByRole('region', { name: 'التقرير جاهز، بس هل الطالب قدر يفتحه؟' });
    await expect(studentReadback).toContainText('التجهيز: ٣ من ٣. فتح الطالب لتقريره: ١ نجح، ١ فشل، و١ لم يُفحص');
    await expect(studentReadback).toContainText('خلّي شرط الإغلاق معلّقًا');
    await expect(studentReadback).toContainText('المطابق لمعرّف طلبه');
    const worksheet = page.locator(anchor);
    await worksheet.press('Enter');
    const draft = worksheet.locator('..');
    const field = draft.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/الطلبات السابقة التي بقيت عالقة.*ما بقي بلا نتيجة/);
    await expect(field).toHaveValue(/إذا فرغت قائمة الانتظار.*ما اكتمل بدليل، ما انتهت مهلته أو أُلغي، وما بقي مصيره غير معروف/);
    await expect(field).not.toHaveValue(/٨ ملفات صارت جاهزة|٣ طلبات انتهت مهلتها/);
    const [download] = await Promise.all([page.waitForEvent('download'), draft.getByRole('link', { name: 'تنزيل القالب: runbook.md', exact: true }).press('Enter')]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the incident deliverable opens and copies a blank observation record', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/19');
  await page.getByRole('link', { name: 'افتح قالب سجلّ الملاحظة' }).press('Enter');
  await expect(page).toHaveURL(`/learn/production/19${anchor}`);
  const summary = page.locator(anchor);
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const details = summary.locator('..');
  const source = details.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/السبب: غير مؤكّد/);
  expect(await source.inputValue()).toContain('عند غياب البيانات لا تكتب ٠٪');
  expect(await source.inputValue()).not.toContain('١٬٨٠٠');
  await details.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(details.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await source.inputValue());
});

test('the runbook text is available for manual copy without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    await page.getByRole('link', { name: 'افتح قالب سجلّ الملاحظة' }).press('Enter');
    await expect(page).toHaveURL(`/learn/production/19${anchor}`);
    const summary = page.locator(anchor);
    await summary.press('Enter');
    const details = summary.locator('..');
    const source = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toBeVisible();
    await expect(source).toHaveAttribute('readonly', '');
    await expect(details.getByRole('button', { name: 'نسخ القالب' })).toBeDisabled();
    expect(await source.inputValue()).toContain('السبب: غير مؤكّد');
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`incident response distinguishes quick mitigation from verified recovery (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/19');
      const example = page.getByRole('region', { name: 'أخطاء أقل، بس نسبة الفشل أعلى؟' });
      const toggle = example.getByText('خفّت الأخطاء بعد إجراء مؤقت. هل نغلق الحادث؟', { exact: true });
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      const details = toggle.locator('..');
      await expect(details).toContainText('مثال افتراضي مستقل');
      await expect(details).toContainText('٠ فشل من ٥ محاولات');
      await expect(details).toContainText('نتيجة الحفظ بتوصف المسار اليدوي فقط');
      await expect(details).toContainText('موقوف، رجوعه لم يُفحص');
      await expect(details).toContainText('٢ فشل من ٢٠٠ (١٪)');
      await expect(details).toContainText('نجاح التخفيف مش إثبات لسبب العطل');
      const draft = page.locator(anchor);
      await draft.press('Enter');
      const source = draft.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(/قياس التعافي/);
      await expect(source).toHaveValue(/حالة كل مسار بعد التخفيف:.*إعداد التفعيل.*موقوف \/ لم يُفحص.*شرط للإغلاق/);
      await expect(source).not.toHaveValue(/رجوعه لم يُفحص/);
      await expect(source).toHaveValue(/شرط إغلاق الحادث/);
      await expect(source).toHaveValue(/السبب: غير مؤكّد/);
      await expect(source).not.toHaveValue(/٢ فشل من ٢٠٠/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`incident evidence separates confirmed saves from missing rows in the browser (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/19');
      const question = page.getByText('كل ردود الحفظ نجحت. هل كل الواجبات ظهرت؟', { exact: true });
      expect((await question.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await question.press('Enter');
      await expect(question).toBeFocused();
      const example = question.locator('..');
      await expect(example.getByText(/٠ من ٢٠ ردّ فشل/)).toBeVisible();
      await expect(example.getByText(/٣ من ٢٠ رحلة.*١٥٪/)).toBeVisible();
      await expect(example).toContainText('نتيجة الرحلة غير معروفة');
      await expect(example).toContainText('ولا تستنتج سبب اختفاء السجل');
      const worksheet = page.locator('#incident-runbook-worksheet');
      await worksheet.press('Enter');
      const field = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/ردّ الخادم عن تجربة المستخدم.*قاعدة النجاح والمهلة/);
      await expect(field).not.toHaveValue(/٣ من ٢٠ رحلة/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`runbook links from its download to an example and back without starting a download (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloaded = false;
      page.on('download', () => { downloaded = true; });
      await page.goto('/learn/production/19');
      await page.getByRole('link', { name: 'افتح قالب سجلّ الملاحظة' }).press('Enter');
      const summary = page.locator(anchor);
      const panel = summary.locator('..');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
      const review = panel.getByRole('region', { name: 'قبل ما تعتمد سجلّ المراقبة' });
      await expect(review.getByRole('listitem')).toHaveCount(3);
      await expect(review.getByRole('list')).toHaveCSS('list-style-type', 'decimal');
      await expect(review).toContainText('أي نقص ممكن يغيّر القرار');
      await expect(review).toContainText('اتفقتوا عليه قبل القياس');
      await expect(review.getByRole('link', { name: 'ارجع لمثال تغطية القياس' })).toBeVisible();
      await expect(review.getByRole('link', { name: 'راجع مثال غياب قياس العرض في المتصفح' })).toBeVisible();
      const download = panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' });
      const back = panel.getByRole('navigation', { name: 'من القالب إلى المحاضرة' }).getByRole('link', { name: 'ارجع لفهرس أمثلة الأعطال' });
      await download.focus();
      await page.keyboard.press('Tab');
      await expect(back).toBeFocused();
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      const index = page.getByRole('navigation', { name: 'أمثلة قراءة الأعطال' });
      await expect(page).toHaveURL('/learn/production/19#incident-case-index');
      await expect(index).toHaveAttribute('aria-labelledby','incident-case-index');
      await expect(page.locator('#incident-case-index')).toBeFocused();
      await index.getByRole('link', { name: 'التعافي في فترتين متتاليتين' }).press('Enter');
      const practiceSummary = page.locator('#incident-example-recovery-consecutive');
      const practice = practiceSummary.locator('..');
      await expect(practiceSummary).toBeFocused();
      if (!javaScriptEnabled && await practice.getAttribute('open') === null) await practiceSummary.press('Enter');
      await expect(practice).toContainText('فترتين متتاليتين حققتا الشرط');
      await practice.getByRole('link', { name: 'افتح قالب توثيق فترات التعافي' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-runbook-worksheet');
      await expect(summary).toBeFocused();
      await expect(panel).toHaveAttribute('open', '');
      await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/٤ من ٣٠٠/);
      expect(downloaded).toBe(false);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('missing browser visibility measurements do not count as failed display or full success', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const summary = page.locator('summary#incident-example-visibility');
    await summary.press('Enter');
    const panel = summary.locator('..');
    await expect(panel).toHaveAttribute('open', '');
    await expect(panel).toContainText('٣ من ٢٠ رحلة ما اكتملت بالشكل المطلوب');
    const missing = panel.getByRole('region', { name: 'ولو ما وصل قياس المتصفح أصلًا؟' });
    await expect(missing).toContainText('١٧ من ١٧ رحلة مقاسة اكتملت؛ ٣ من أصل ٢٠ بلا قياس للعرض');
    await expect(missing).toContainText('لا تعتبر الثلاثة فشل عرض');
    await expect(missing).toContainText('خليه معلّقًا');
    const forward = panel.getByRole('link', { name: 'افتح قالب توثيق تغطية العرض', exact: true });
    expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await forward.press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-runbook-worksheet');
    const sheet = page.locator('summary#incident-runbook-worksheet');
    await expect(sheet).toBeFocused();
    const worksheet = sheet.locator('..');
    if (await worksheet.getAttribute('open') === null) await sheet.press('Enter');
    const text = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(text).toHaveValue(/عدد الرحلات المرصودة، وعدد الرحلات بلا قياس، وما بقي غير معروف/);
    await expect(text).not.toHaveValue(/١٧ من ١٧/);
    const back = worksheet.getByRole('link', { name: 'راجع مثال غياب قياس العرض في المتصفح', exact: true });
    expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await back.press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-example-visibility');
    await expect(summary).toBeFocused();
    await expect(missing).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the incident worksheet points to the consecutive recovery evidence (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/19#incident-runbook-worksheet');
      const summary = page.locator('#incident-runbook-worksheet');
      const worksheet = summary.locator('..');
      if (!javaScriptEnabled && await worksheet.getAttribute('open') === null) await summary.press('Enter');
      const review = worksheet.getByRole('region', { name: 'قبل ما تعتمد سجلّ المراقبة' });
      await expect(review).toContainText('قراءة تحسّن واحدة ما بتكفّي');
      const link = review.getByRole('link', { name: 'راجع مثال فترتين قبل إغلاق الحادث' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-example-recovery-consecutive');
      const example = page.locator('#incident-example-recovery-consecutive');
      await expect(example).toBeFocused();
      const panel = example.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await example.press('Enter');
      await expect(panel).toHaveAttribute('open', '');
      await panel.getByRole('link', { name: 'افتح قالب توثيق فترات التعافي' }).press('Enter');
      await expect(summary).toBeFocused();
      await expect(worksheet.getByRole('textbox', { name: 'قالب Markdown' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('successful synthetic monitoring alone does not close a user-journey incident', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-close');
    const summary = page.locator('#incident-example-close');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const comparison = example.getByRole('region', { name: 'المراقب جرّب الحفظ ونجح. وين دليل رحلة الطالب؟' });
    await expect(comparison).toContainText('المراقب الآلي: ١٠٠ من ١٠٠ نجحت في المسار التجريبي');
    await expect(comparison).toContainText('حفظ الطلاب من الواجهة: ما في نتائج مرصودة');
    await expect(comparison).toContainText('ولا تعتبر غياب قياسهم إثبات إن ما حدا حاول');
    await expect(comparison).toContainText('خلّي الإغلاق معلّقًا');
    const link = comparison.getByRole('link', { name: 'افتح قالب توثيق مصادر القياس' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/19' + anchor);
    const template = page.locator(anchor);
    await expect(template).toBeFocused();
    const panel = template.locator('..');
    if (await panel.getAttribute('open') === null) await template.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا جمع القياس مراقبًا آليًا ورحلات المستخدمين: \[المصدر وطريقة التمييز.*شرط الإغلاق/);
    await expect(source).not.toHaveValue(/١٠٠ من ١٠٠|حفظ الطلاب من الواجهة/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(await readFile(await file.path(), 'utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('equal total traffic does not prove recovery during the required peak', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-close');
    const summary = page.locator('#incident-example-close');
    await expect(summary).toBeFocused();
    const details = summary.locator('..');
    if (await details.getAttribute('open') === null) await summary.press('Enter');
    const example = details.getByRole('region', { name: 'نفس إجمالي المحاولات. هل رجع الحفظ وقت الذروة؟' });
    await expect(example).toContainText('١٠٠ في الأولى و٢٠ في الثانية');
    await expect(example).toContainText('٠ فشل من ١٢٠ محاولة موزّعة ٦٠ + ٦٠');
    await expect(example).toContainText('التعافي عند ١٠٠ محاولة في الدقيقة لم يُفحص');
    await expect(example).toContainText('ما صار فحص أداء حقيقي');
    const builds = details.getByRole('region', { name: 'الإجمالي تحت الحد. هل تعافت كل نسخة واجهة مدعومة؟' });
    await expect(builds).toContainText('الإجمالي ١ من ١٢٠، حوالي ٠٫٨٣٪');
    await expect(builds).toContainText('الأقدم سجلت ٥٪');
    await expect(builds).toContainText('الشرط ما تحقق للنسخة الأقدم');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق التوزيع وقت الذروة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator(anchor);
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا اشترط التعافي حجمًا في وقت الذروة: .*إجمالي كل فترة وتوزيع المحاولات داخلها/);
    await expect(source).toHaveValue(/إذا شمل التعافي أكثر من نسخة واجهة مدعومة:.*العدد والفشل والحدّ لكل نسخة/);
    await expect(source).not.toHaveValue(/١٢٠|٦٠ \+ ٦٠/);
    const versions = panel.getByRole('link', { name: 'راجع مثال التعافي لكل نسخة واجهة', exact: true });
    expect((await versions.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await versions.press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-recovery-client-builds');
    await expect(page.locator('#incident-recovery-client-builds')).toBeFocused();
    await builds.getByRole('link', { name: 'افتح قالب توثيق التعافي لكل نسخة', exact: true }).press('Enter');
    await expect(worksheet).toBeFocused();
    await expect(details).toHaveAttribute('open', '');
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: runbook.md' }).press('Enter'),
    ]);
    expect(await readFile(await file.path(), 'utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the latency example checks the deadline share rather than treating the median as a recovery result', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19#incident-example-latency');
    const summary = page.locator('#incident-example-latency');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'الوسيط نصف ثانية. هل ٩٥٪ من المحاولات خلصت خلال ثانيتين؟', exact: true });
    await expect(example.getByText('p95', { exact: true }).locator('..')).toHaveAttribute('dir', 'ltr');
    await expect(example).toContainText('الترتيب ١٩ من ٢٠. هون هي ٤ ثوانٍ');
    await expect(example).toContainText('١٥ من ٢٠ خلال الحدّ، أي ٧٥٪');
    await expect(example).toContainText('شرط ٩٥٪ لم يتحقّق');
    await expect(example).toContainText('شرط ٩٥٪ غير مؤكّد');
    const pooling = page.getByRole('region', { name: 'إذا حسبنا المئين ٩٥ لكل خادم، فينا ناخذ متوسطهم؟', exact: true });
    await expect(pooling.locator('bdi code')).toHaveText(['p95', '(100 × 100 + 10 × 5000) / 110', 'ceil(0.95 × 110) = 105']);
    await expect(pooling).toContainText('٥٤٥ مللي ثانية');
    await expect(pooling).toContainText('مدتها ٥٠٠٠ مللي ثانية');
    await expect(pooling).toContainText('١٠٠ من ١١٠ خلال ثانيتين، أي حوالي ٩٠٫٩٪');
    await expect(pooling).toContainText('لا تحاول استخراج المئين الكلي من متوسط المئينات');
    await expect(pooling).toContainText('عدم تكرار المحاولات وتحقّق التغطية');
    await expect(pooling).toContainText('ما قسنا خوادم حقيقية');
    const samples = [...Array(100).fill(100), ...Array(10).fill(5000)];
    expect(Math.round((100 * 100 + 10 * 5000) / samples.length)).toBe(545);
    expect(samples.sort((a,b) => a-b)[Math.ceil(.95*samples.length)-1]).toBe(5000);
    expect((100 * samples.filter(ms=>ms<=2000).length / samples.length).toFixed(1)).toBe('90.9');
    const blankLink = pooling.getByRole('link', { name: 'وثّق تجميع مدد المحاولات وأعدادها في القالب الفارغ' });
    expect((await blankLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await blankLink.press('Enter');
    await expect(page.locator('#incident-runbook-blank')).toBeFocused();
    await page.goBack();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const bounds = page.getByRole('region', { name: 'النسبة الدقيقة مجهولة. هل حكم الحدّ مجهول كمان؟', exact: true });
    await expect(bounds).toContainText('النسبة بين ٩٥٪ و٩٧٪؛ الشرط العددي متحقّق في الحالة أ');
    await expect(bounds).toContainText('النسبة بين ٩٢٪ و٩٤٪. الشرط العددي غير متحقّق في الحالة ب');
    await expect(bounds).toContainText('النسبة بين ٩٤٪ و٩٦٪. الشرط العددي غير محسوم في الحالة ج');
    await expect(bounds).toContainText('النسبة الدقيقة مجهولة في الحالات الثلاث');
    await expect(bounds).toContainText('إذا المقام أو انتماء القياسات للمحاولات غير مؤكّد فلا تستخدم هاي الحسابات');
    await expect(bounds).toContainText('إذا التغطية الكاملة شرط مستقل، ما تحقق في أي حالة من الثلاث (٩٨ من ١٠٠)');
    await expect(bounds).toContainText('ما قسنا خدمة حقيقية');
    for (const [known,expected] of [[95,'pass'], [92,'fail'], [94,'unknown']] as const) {
      const possible = [known,known+1,known+2].map(n=>n/100>=.95);
      expect(possible.every(Boolean)?'pass':possible.every(result=>!result)?'fail':'unknown').toBe(expected);
    }
    const boundsLink = bounds.getByRole('link', { name: 'وثّق نطاق النسبة وحكم الحدّ في القالب الفارغ' });
    expect((await boundsLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await boundsLink.press('Enter');
    await expect(page.locator('#incident-runbook-blank')).toBeFocused();
    await page.goBack();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق زمن أغلب المحاولات' });
    expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const target = (await worksheetLink.getAttribute('href'))!;
    await worksheetLink.press('Enter');
    const worksheet = page.locator(target);
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا قست الوسيط أو المئين: .*طريقة الحساب.*عدد المحاولات التي أنجزت ضمن الحدّ المعلن/);
    await expect(field).toHaveValue(/إذا جمّعت المئينات من عدة مجموعات:.*حدود التداخل والتغطية.*طريقة حساب المئين المجمّع أو غير مؤكّد/);
    await expect(field).toHaveValue(/إذا بقيت نتائج زمنية مجهولة:.*إجمالي المحاولات المؤهّلة المثبت ومطابقة المعرّفات.*حكم العتبة العددي والتغطية وباقي شروط الإغلاق كلٌّ على حدة/);
    await expect(field).not.toHaveValue(/١٥ من ٢٠|شرط ٩٥٪ لم يتحقّق|٥٤٥ مللي ثانية|٩٠٫٩٪|٩٥٪ و٩٧٪|٩٤٪ و٩٦٪/);
    const [download] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', {name:'تنزيل القالب: runbook.md'}).press('Enter')]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`first incident report preserves the chart denominators and the closure limit (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/19#incident-rate-title');
      const exercise = page.getByRole('region', { name: 'أخطاء أقل، بس نسبة الفشل أعلى؟' });
      const chart = exercise.getByRole('figure', { name: 'نسبة فشل الحفظ لكل فترة' });
      await expect(chart).toContainText(/٢٠ محاولة فاشلة من ٢[٬,]?٠٠٠ محاولة/);
      await expect(chart).toContainText('١٢ محاولة فاشلة من ٤٠٠ محاولة');
      const forward = exercise.getByRole('link', { name: 'حوّل أرقام الرسم إلى أول سجل مراقبة', exact: true });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => downloads++);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-first-report');
      const report = page.getByRole('region', { name: 'أول سجل: العدد نزل، والنسبة ارتفعت' });
      await expect(report.getByRole('heading')).toBeFocused();
      await expect(report.getByRole('heading')).toBeInViewport();
      await expect(report).toContainText('٢٠ فشل من ٢٠٠٠ = ١٪');
      await expect(report).toContainText('١٢ فشل من ٤٠٠ = ٣٪');
      await expect(report).toContainText('ارتفعت بنقطتين مئويتين');
      await expect(report).toContainText('الكمبيوتر ٠٫٥٪ في الفترتين، والهاتف ٥٫٥٪ في الفترتين');
      await expect(report).toContainText('التعافي لم يُقَس');
      await expect(report).toContainText('القراءة الثانية لا تحقق هذا الشرط');
      await expect(report).toContainText('لا تملأ خانة نتيجة مفقودة بصفر');
      const apply = report.getByRole('link', { name: 'ابدأ سجل مشروعك في القالب الفارغ', exact: true });
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await apply.press('Enter');
      const blank = page.getByRole('region', { name: 'نص قالب سجل المراقبة الفارغ' });
      await expect(blank.getByRole('heading')).toBeFocused();
      const source = blank.getByRole('textbox', { name: 'قالب Markdown' });
      const before = await source.inputValue();
      expect(before).toContain('السبب: غير مؤكّد');
      expect(before).not.toContain('٢٠ فشل من ٢٠٠٠');
      expect(downloads).toBe(0);
      const [download] = await Promise.all([page.waitForEvent('download'), blank.getByRole('link', { name: 'تنزيل القالب: runbook.md', exact: true }).press('Enter')]);
      expect(await readFile(await download.path(), 'utf8')).toBe(before);
      await blank.getByRole('link', { name: 'ارجع لمثال أول سجل مراقبة', exact: true }).press('Enter');
      await expect(report.getByRole('heading')).toBeFocused();
      await report.getByRole('link', { name: 'ارجع للرسم ونسب الفشل', exact: true }).press('Enter');
      await expect(exercise.getByRole('heading', { level: 2 })).toBeFocused();
      await exercise.getByRole('link', { name: 'تخطّ الأمثلة وافتح قالب المراقبة الفارغ', exact: true }).press('Enter');
      await expect(blank.getByRole('heading')).toBeFocused();
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
