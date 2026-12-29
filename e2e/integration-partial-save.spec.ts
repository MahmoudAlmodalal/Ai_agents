import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });

test('integration distinguishes a saved assignment from its failed attachment and downloads a blank worksheet', async ({ page }) => {
  await page.goto('/learn/production/14#integration-review-worksheet');
  const summary = page.locator('#integration-review-worksheet');
  await summary.press('Enter');
  const panel = summary.locator('..');
  const example = panel.getByRole('region', { name: 'مثال افتراضي: الواجب انحفظ، بس مرفقه ما انضاف' });
  await expect(example).toContainText('المواصفة هون بتسمح بحفظ الواجب بدون مرفق');
  await expect(example).toContainText('انحفظ الواجب، لكن المرفق ما انضاف');
  await expect(example).toContainText('نفس المعرّف');
  await expect(example).toContainText('إذا المرفق إلزامي');
  await expect(example).toContainText('مش نتيجة تشغيل');
  const linkProof = example.locator('summary#integration-upload-not-linked');
  expect((await linkProof.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await linkProof.press('Enter');
  await expect(linkProof).toBeFocused();
  const linkedFile = linkProof.locator('..');
  await expect(linkedFile).toHaveAttribute('open', '');
  await expect(linkedFile.locator(':scope > p').first().locator('bdi')).toHaveText(['FILE-19', 'HW-27']);
  await expect(linkedFile).toContainText('رفع الملف المؤقّت نجح، وربطه بالواجب فشل');
  await expect(linkedFile).toContainText('مش دليل إن الملف المؤقّت انحذف');
  await expect(linkedFile).toContainText('التحقق بعد إعادة الربط لم يُنفّذ');
  const kept = linkedFile.getByRole('region', { name: 'البديل ما انربط. هل المرفق القديم ظلّ متاح؟', exact: true });
  await expect(kept.locator('bdi[dir="ltr"]')).toHaveText(['ATT-OLD', 'ATT-NEW']);
  await expect(kept).toContainText('البديل ما انربط. الحفاظ على القديم نجح');
  await expect(kept).toContainText('قراءة مستقلة أثبتت هويته ومحتواه');
  await expect(kept).toContainText('مصير الملف المؤقّت ما زال غير مؤكّد');
  await expect(kept).toContainText('ما بنستنتج إن الملف انحذف من التخزين');
  const required = example.locator('summary#integration-required-attachment-draft');
  expect((await required.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await required.press('Enter');
  await expect(required).toBeFocused();
  const draft = required.locator('..');
  await expect(draft).toContainText('محاولة التسليم بدون الملف يفترض تُرفض، والسجل نفسه يظل مسودة');
  await expect(draft).toContainText('لا تغيّر حالتها إلى «مسلّم» بمجرد الرفع أو الربط');
  await expect(draft).toContainText('افحص قائمته بنفس المعرّف بعد التأكيد فقط');
  await expect(draft).toContainText('هاي نتائج متوقّعة لفحص لم يُشغّل');
  await expect(draft.getByRole('link', { name: 'وثّق حفظ المسودة وتسليمها بشكل منفصل' })).toHaveAttribute('href', '#integration-review-template');
  const unlink = example.locator('#integration-unlink-shared-attachment');
  expect((await unlink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await unlink.press('Enter');
  await expect(unlink).toBeFocused();
  const unlinkCase = unlink.locator('..');
  await expect(unlinkCase).toContainText('فحص إزالة الربط من الواجب الأول نجح');
  await expect(unlinkCase).toContainText('بقاء المرفق قابلًا للفتح لم يُفحص');
  await expect(unlinkCase).toContainText('افصل فحص وجود الرابط عن فحص فتح محتوى الملف');
  await unlinkCase.getByRole('link', { name: 'وثّق نتيجة إزالة الربط لكل واجب', exact: true }).press('Enter');
  await expect(page).toHaveURL('/learn/production/14#integration-review-template');
  const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
  const source = await worksheet.inputValue();
  expect(source).toMatch(/إذا أزلت ربط ملف مشترك:.*قراءة كل رابط منفردًا ونتيجة فتح المحتوى/);
  expect(source).not.toContain('فحص إزالة الربط من الواجب الأول نجح');
  expect(source).toContain('حالة كل خطوة ودليلها');
  expect(source).toContain('دليل الرفع ودليل الربط أو الرفض');
  expect(source).toContain('حالة السجل بعد الحفظ ورفض التسليم وربط الملف والتأكيد المستقل');
  expect(source).not.toContain('صارت المسودة مستوفية');
  expect(source).toMatch(/إذا فشل استبدال مرفق:.*بقاء القديم.*رد الربط.*نتيجة قراءة هوية القديم ومحتواه/);
  expect(source).not.toMatch(/FILE-19|HW-27|ATT-OLD|ATT-NEW/);
  expect(source).toContain('النتيجة الفعلية: لم يُشغّل');
  expect(source).not.toContain('الواجب انحفظ');
  const [download] = await Promise.all([page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter')]);
  expect(download.suggestedFilename()).toBe('integration-review.md');
  expect(readFileSync(await download.path(), 'utf8')).toBe(source);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test.describe('save simulation during hydration', () => {
  test.use({ javaScriptEnabled: true });
  test('the native save cases stay open and focused when the simulation becomes available', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    let unblock!: () => void;
    const gate = new Promise<void>(resolve => { unblock = resolve; });
    let heldChunk = false;
    await page.route(url => url.pathname.startsWith('/_next/static/chunks/app/learn/production/') && /\/page-[^/]+\.js$/.test(url.pathname), async route => {
      heldChunk = true;
      await gate;
      await route.continue();
    });
    try {
      await page.goto('/learn/production/14', { waitUntil: 'commit' });
      const exercise = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
      const start = exercise.getByRole('button', { name: 'حاكِ ضغط زر الحفظ' });
      const written = exercise.getByText('اقرأ حالات تأكيد الحفظ بدون المحاكاة', { exact: true });
      await expect.poll(() => heldChunk).toBe(true);
      await expect(start).toHaveCount(0);
      const shortcut = exercise.getByRole('link', { name: 'انتقل لأزرار المحاكاة بدون بدء محاولة' });
      await expect(shortcut).toHaveCount(0);
      expect((await written.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await written.press('Enter');
      const reading = written.locator('..');
      await expect(written).toBeFocused();
      await expect(reading).toHaveAttribute('open', '');
      await expect(reading).toContainText('إذا لقيت نفس العنوان من طلب مختلف');
      unblock();
      await expect(start).toBeEnabled({ timeout: 15000 });
      await expect(reading).toHaveAttribute('open', '');
      await expect(written).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      const controls = exercise.getByRole('group', { name: 'أزرار محاكاة حفظ الواجب' });
      const writes: string[] = [];
      page.on('request', req => {
        if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method())) writes.push(req.url());
      });
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shortcut.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#save-preview-actions');
      await expect(controls).toBeFocused();
      await expect(exercise.getByRole('status')).toHaveText('ابدأ بمسودة جاهزة، والقائمة لسه فاضية.');
      await page.keyboard.press('Tab');
      await expect(start).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(exercise.getByRole('status')).toContainText('الخادم لسه ما أكّد الحفظ');
      await shortcut.press('Enter');
      await expect(controls).toBeFocused();
      await expect(controls.getByRole('button', { name: 'حاكِ قبول الخادم' })).toBeVisible();
      await expect(exercise.getByRole('status')).toContainText('الخادم لسه ما أكّد الحفظ');
      expect(writes).toEqual([]);
    } finally {
      unblock();
    }
  });
});

test('a saved edit and a stale visible list have separate outcomes in the worksheet', async ({ page }) => {
  await page.goto('/learn/production/14');
  const contents = page.getByRole('navigation', { name: 'داخل المحاضرة' });
  await contents.getByRole('link', { name: 'قالب المحاضرة: integration-review.md', exact: true }).press('Enter');
  await expect(page).toHaveURL('/learn/production/14#integration-review-worksheet');
  const summary = page.locator('#integration-review-worksheet');
  await expect(summary).toBeFocused();
  if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
  const panel = summary.locator('..');
  const example = panel.getByRole('region', { name: 'مثال افتراضي: القراءة رجّعت التعديل، لكن القائمة عرضت القيمة القديمة' });
  await expect(example).toContainText('HW-42');
  await expect(example).toContainText('ردّ طلب القائمة احتوى الأربعاء');
  await expect(example).toContainText('حفظ الموعد تأكّد في المثال. عرض الموعد المحدّث فشل');
  await expect(example).toContainText('لا تعِد إرسال التعديل');
  await expect(example).toContainText('الدليل ما بيثبت سببًا محددًا');
  const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(worksheet).toHaveValue(/إذا اختلف الحفظ عن العرض:.*القيمة في قراءة التخزين وردّ القائمة وعلى الشاشة/);
  await expect(worksheet).not.toHaveValue(/HW-42|الأربعاء/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter'),
  ]);
  expect(readFileSync(await download.path(), 'utf8')).toBe(await worksheet.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the edit example distinguishes omitting a date from intentionally clearing it without filling the worksheet', async ({ page }) => {
  await page.goto('/learn/production/14#integration-review-worksheet');
  const summary = page.locator('#integration-review-worksheet');
  if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
  const panel = summary.locator('..');
  const example = panel.getByRole('region', { name: 'مثال افتراضي: غيّرت العنوان، ليش اختفى الموعد؟' });
  await expect(example.getByText('تعديل العنوان فقط', { exact: true }).locator('..')).toContainText('الأربعاء يظل محفوظًا');
  const clearIntent = example.getByText('إزالة الموعد عن قصد', { exact: true }).locator('..');
  await expect(clearIntent.locator('code')).toHaveText('{"dueDate":null}');
  await expect(clearIntent).toContainText('العنوان يظل كما هو');
  await expect(example).toContainText('اقرأ نفس السجل بعد التعديل');
  await expect(example).toContainText('النتيجة «لم يُشغّل»');
  const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(worksheet).toHaveValue(PRODUCTION_WORKSHEET_TEXT[14]);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter'),
  ]);
  expect(readFileSync(await download.path(), 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[14]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a bodyless success is distinct from a frontend parse failure in the blank worksheet', async ({ page }) => {
  await page.goto('/learn/production/14#integration-review-worksheet');
  const summary = page.locator('#integration-review-worksheet');
  const panel = summary.locator('..');
  if (!await panel.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
  const example = panel.getByRole('region', { name: 'مثال افتراضي: التعديل نجح، بس الرد ما فيه جسم' });
  await expect(example).toContainText('204 No Content');
  await expect(example).toContainText('مش دليل إن الخادم رفض التعديل');
  await expect(example).toContainText('لا تعِد إرسال التعديل');
  await expect(example).toContainText('القيمة النهائية غير مؤكّدة بالفحص');
  await expect(example).toContainText('قراءة السجل المقترحة لم تُنفّذ');
  const accepted = panel.getByRole('region', { name: 'الخدمة ردّت «استلمنا الطلب». هل انحفظ الواجب؟' });
  await expect(accepted).toContainText('الطلب مستلَم؛ الحفظ لم يتأكّد');
  await expect(accepted).toContainText('ردّ الاستلام مش مثل غياب الرد');
  await expect(accepted).toContainText('النتيجة غير مؤكّدة ضمن المهلة');
  const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(worksheet).toHaveValue(/إذا الرد ناجح بدون جسم.*حالة الرد واتفاق العقد.*ما قرأته من السجل نفسه/);
  await expect(worksheet).toHaveValue(/إذا الرد يؤكّد استلام الطلب فقط:.*مهلة المتابعة.*آخر نتيجة معروفة/);
  await expect(worksheet).not.toHaveValue(/HW-204|تعذّر الحفظ/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter'),
  ]);
  expect(readFileSync((await download.path())!, 'utf8')).toBe(await worksheet.inputValue());
  const definition = example.getByRole('link', { name: 'اقرأ تعريف نجاح بلا محتوى' });
  expect((await definition.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await definition.press('Enter');
  await expect(page).toHaveURL('/glossary#term-http-204');
  await expect(page.locator('#term-http-204')).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a late older acknowledgement cannot replace the latest confirmed title', async ({ page }) => {
  await page.goto('/learn/production/14#save-response-after-edit');
  const question = page.locator('#save-response-after-edit');
  const example = question.locator('..');
  if (await example.getAttribute('open') === null) await question.press('Enter');
  const late = example.getByRole('region', { name: 'وصل تأكيد قديم بعد تأكيد تعديل أحدث. شو يضل ظاهر؟' });
  await expect(late).toContainText('الواجهة عرضت نتيجة ٨ أولًا');
  await expect(late).toContainText('خلّي عنوان النسخة ٨ ظاهرًا');
  await expect(late).toContainText('مش ترتيب وصول الردود');
  await expect(late).toContainText('قراءة مستقلة لنفس السجل');
  await late.getByRole('link', { name: 'افتح قالب توثيق الردود المتأخّرة' }).press('Enter');
  const summary = page.locator('#integration-review-worksheet');
  const panel = summary.locator('..');
  await expect(summary).toBeFocused();
  if (await panel.getAttribute('open') === null) await summary.press('Enter');
  const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(template).toHaveValue(/ترتيب النسخ المعروف، ترتيب وصول الردود، وما ظهر بالواجهة وفي قراءة المتابعة/);
  await expect(template).not.toHaveValue(/عنوان النسخة ٨|واجب البرمجة النهائي/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter'),
  ]);
  expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('a missing first read is preserved separately from later confirmation', async ({ page }) => {
  await page.goto('/learn/production/14#save-first-read-missing');
  const summary = page.locator('summary#save-first-read-missing');
  const example = summary.locator('..');
  if (await example.getAttribute('open') === null) await summary.press('Enter');
  for (const text of ['الأولى: السجل ما ظهر في مصدر القراءة', 'تأكّد وجود سجل مرتبط بنفس الطلب', 'من غير إرسال طلب حفظ جديد', 'لم يتأكّد الحفظ ضمن المهلة', 'فشل شرط الظهور، مش فشل الحفظ نفسه', 'الفحص المقترح لم يُنفّذ']) {
    await expect(example).toContainText(text);
  }
  await example.getByRole('link', { name: 'افتح قالب توثيق القراءتين والمهلة', exact: true }).press('Enter');
  const worksheet = page.locator('summary#integration-review-worksheet');
  await expect(worksheet).toBeFocused();
  const panel = worksheet.locator('..');
  if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
  const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/مصدر ووقت كل قراءة، معرّف الربط بالطلب، نتيجة كل قراءة، المهلة المتفق عليها/);
  await expect(field).not.toHaveValue(/تأكّد وجود سجل مرتبط/);
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md', exact: true }).press('Enter'),
  ]);
  expect(readFileSync(await file.path(), 'utf8')).toBe(await field.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('reported save success and unavailable readback stay separate in the integration worksheet', async ({ page }) => {
  await page.goto('/learn/production/14#save-read-unavailable');
  const summary = page.locator('#save-read-unavailable');
  const example = summary.locator('..');
  if (await example.getAttribute('open') === null) await summary.press('Enter');
  await expect(example).toContainText('ردّ الحفظ أبلغ النجاح');
  await expect(example).toContainText('القيمة المحفوظة لم تُتحقّق منها بقراءة مستقلة');
  await expect(example).toContainText('تعذّر القراءة مش نتيجة «السجل مش موجود»');
  await expect(example).toContainText('لا تعِد إنشاء الواجب بسبب تعذّر القراءة');
  const link = example.getByRole('link', { name: 'افتح قالب توثيق تعذّر القراءة', exact: true });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  const worksheet = page.locator('#integration-review-worksheet');
  await expect(worksheet).toBeFocused();
  const panel = worksheet.locator('..');
  if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
  const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/إذا تعذّرت القراءة المستقلة:.*ردّ الحفظ، معرّف السجل، مصدر القراءة وسبب تعذّرها/);
  await expect(field).not.toHaveValue(/ردّ الحفظ أبلغ النجاح/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`matching saved value does not identify the successful write (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/14';
      await page.goto(route + '#integration-review-worksheet');
      const worksheet = page.locator('summary#integration-review-worksheet');
      const panel = worksheet.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const toExample = panel.getByRole('link', { name: 'راجع مثال قيمة مطابقة وطلب غير مؤكّد' });
      expect((await toExample.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toExample.press('Enter');
      await expect(page).toHaveURL(route + '#save-value-without-request');
      const summary = page.locator('summary#save-value-without-request');
      await expect(summary).toBeFocused();
      const answer = summary.locator('..');
      if (!javaScriptEnabled && await answer.getAttribute('open') === null) await summary.press('Enter');
      await expect(answer).toContainText('الموعد المقروء لنفس السجل هو الأربعاء وقت الفحص');
      await expect(answer).toContainText('نتيجة طلب التبويب الأول غير مؤكّدة');
      await expect(answer).toContainText('ولا تعِد إرساله بصمت');
      await expect(answer).toContainText('سجل استلام الطلب لحاله ما بيثبت إن الكتابة اكتملت');
      await answer.getByRole('link', { name: 'افتح قالب فصل القيمة عن نتيجة الطلب' }).press('Enter');
      await expect(page).toHaveURL(route + '#integration-review-worksheet');
      await expect(worksheet).toBeFocused();
      const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(/إذا تطابقت القيمة ولم يتحدّد مصدر التعديل:.*القيمة ووقت القراءة.*مرجع نتيجة كتابته.*غير مؤكّدة/);
      await expect(source).not.toHaveValue(/HW-61|الأربعاء/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('integration-review.md');
      expect(readFileSync(await download.path(), 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[14]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('a lost save reply does not make a later unsubmitted draft part of the first request', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#save-response-after-edit');
    const answer = page.locator('summary#save-response-after-edit');
    await expect(answer).toBeFocused();
    if (await answer.locator('..').getAttribute('open') === null) await answer.press('Enter');
    const example = page.getByRole('region', { name: 'ولو الرد انقطع بعد تعديل المسودة؟', exact: true });
    await expect(example).toContainText('حالة الطلب الأول «غير مؤكّدة» وحالة النص الجديد «مسودة لم تُرسل»');
    await expect(example).toContainText('اقرأ للمتابعة بدلالة الطلب الأول من غير كتابة جديدة');
    await expect(example).toContainText('طبّق التعديل على نفس السجل');
    await expect(example).toContainText('لا تعِد إنشاء الواجب تلقائيًا');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق فقد الرد مع مسودة جديدة', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('summary#integration-review-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا تغيّرت المسودة ثم غاب الردّ:.*ما بقي غير مُرسل.*عدد الكتابات قبل أي تأكيد جديد/);
    await expect(field).not.toHaveValue(/واجب البرمجة النهائي/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('not visible to a different test group does not mean the write failed', async ({ page }) => {
  await page.goto('/learn/production/14#integration-review-worksheet');
  const summary = page.locator('#integration-review-worksheet');
  await expect(summary).toBeFocused();
  if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
  const panel = summary.locator('..');
  const question = panel.getByText('الواجب مش ظاهر لحساب الطالب. هل الحفظ فشل؟', { exact: true });
  expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await question.press('Enter');
  await expect(question).toBeFocused();
  const example = question.locator('..');
  await expect(example).toContainText('ملاحظة عن العرض بهذا الدور، مش دليل إن الحفظ فشل');
  await expect(example).toContainText('اربط نتيجتها بمعرّف محاولة الحفظ الأصلية');
  await expect(example).toContainText('الحفظ غير مؤكّد');
  await expect(example).toContainText('ولا تغيّر صلاحيات حساب الطالب');
  await expect(example).toContainText('القراءة المستقلة لم تُنفّذ');
  const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(blank).toHaveValue(/عرض السجل مرتبطًا بالدور أو المجموعة:.*مصدر القراءة المستقلة المصرح بها/);
  await expect(blank).toHaveValue(/النتيجة الفعلية: لم يُشغّل/);
  await expect(blank).not.toHaveValue(/مجموعة «أ»|مجموعة «ب»/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the matching save request does not make a differing saved field pass', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14');
    const summary = page.getByText('رجعت القيمة المطلوبة لنفس السجل. هل تأكّد طلبنا؟', { exact: true });
    await summary.press('Enter');
    const outer = summary.locator('..');
    const caseExample = outer.getByRole('region', { name: 'ولو معرّف الطلب طابق، بس الموعد المقروء غلط؟', exact: true });
    await expect(caseExample).toContainText('REQ-73');
    await expect(caseExample).toContainText('العنوان طابق؛ الموعد خالف الشرط');
    await expect(caseExample).toContainText('لا تعِد إنشاء سجل');
    await outer.getByRole('link', { name: 'افتح قالب فصل القيمة عن نتيجة الطلب' }).press('Enter');
    const worksheet = page.locator('#integration-review-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const source = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا تطابق معرّف الطلب واختلفت قيمة:.*المرسلة والمتوقَّعة والمقروءة/);
    await expect(source).not.toHaveValue(/REQ-73|الموعد خالف الشرط/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('matching attachment name and size do not prove that the replacement was downloaded', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14');
    const worksheet = page.locator('#integration-review-worksheet');
    await worksheet.press('Enter');
    const summary = page.locator('#integration-attachment-content');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example).toContainText('notes.txt');
    await expect(example).toContainText('FINAL-B');
    await expect(example).toContainText('رجّع DRAFT-A');
    await expect(example).toContainText('شرط الاستبدال فشل في المثال');
    const preview = example.getByRole('region', { name: 'المعاينة عرضت النص الجديد. هل التنزيل رجّع نفس المحتوى؟' });
    await expect(preview).toContainText('المعاينة طابقت، ومحتوى التنزيل خالف المتوقع');
    await expect(preview).toContainText('ولا تنسب الفرق لذاكرة المتصفح أو للتخزين من غير دليل');
    await expect(preview).toContainText('التنزيل لم يُفحص');
    await expect(example).toContainText('ما رفعنا أو نزّلنا ملفات من خدمة حقيقية');
    const fieldLink = example.getByRole('link', { name: 'سجّل دليل محتوى المرفق في القالب', exact: true });
    expect((await fieldLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await fieldLink.press('Enter');
    const field = page.locator('#integration-review-template');
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(/إذا استبدلت مرفقًا:.*محتوى ما نُزّل أو لم يُفحص.*منفصلة عن المحتوى/);
    await expect(field).toHaveValue(/النتيجة الفعلية: لم يُشغّل/);
    await expect(field).not.toHaveValue(/FINAL-B|DRAFT-A|notes\.txt/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('closing the form while saving does not prove that the request was cancelled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#save-close-during-request');
    const heading = page.getByRole('heading', { name: 'الطالب سكّر النموذج والحفظ لسه معلّق. هل انلغى الطلب؟' });
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    const example = heading.locator('..');
    await expect(example).toContainText('النموذج اتسكّر؛ نتيجة الطلب لسه غير مؤكّدة');
    await expect(example).toContainText('تأكيد يخص نفس الطلب، وقراءة مستقلة أثبتت السجل نفسه');
    await expect(example).toContainText('بدون فتح النموذج من جديد أو إرسال طلب آخر');
    await expect(example).toContainText('ما جرّبنا الحفظ أو الإلغاء على خدمة فعلية');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الإغلاق أثناء الحفظ' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const summary = page.locator('#integration-review-worksheet');
    await expect(summary).toBeFocused();
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/إذا أُغلق النموذج قبل تأكيد الحفظ: .*أُغلقت الواجهة فقط أو أُرسل إلغاء معتمد/);
    await expect(template).not.toHaveValue(/النموذج اتسكّر|انلغى الحفظ/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter'),
    ]);
    expect(readFileSync(await file.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the integration worksheet returns to the exact example index row (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/14';
      await page.goto(route);
      const summary = page.locator('#integration-review-worksheet');
      await summary.press('Enter');
      const panel = summary.locator('..');
      const index = panel.getByRole('navigation', { name: 'أمثلة داخل قالب التكامل' });
      const entries = index.getByRole('link');
      await expect(entries).toHaveCount(11);
      for (const [position, row] of (await entries.all()).entries()) {
        expect((await row.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const target = (await row.getAttribute('href'))!;
        await row.press('Enter');
        await expect(page).toHaveURL(route + target);
        const heading = page.locator(target);
        await expect(heading).toBeFocused();
        const example = heading.locator('..');
        if (target === '#save-cached-other-record') {
          await expect(heading).toBeInViewport();
          await expect(example).toContainText('موعد الأول مش بديل عنه');
          await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['HW-81', 'HW-82']);
          await expect(page.locator('#save-read-unavailable').locator('..')).toHaveAttribute('open', '');
        }
        if (target === '#integration-late-account-read') {
          await expect(example).toContainText('READ-A');
          await expect(example).toContainText('READ-B');
          await expect(example).toContainText('شرط عزل العرض فشل في المثال');
          await expect(example).toContainText('حتى الرجوع لنفس الحساب بعد خروج ودخول جديد يحتاج سياقًا جديدًا');
          await expect(example).toContainText('المتوقّع بعد ردّ B بقاء HW-B وحده، وعدم تغيّر حالة B بسبب خطأ A');
          await expect(example).toContainText('منع العرض القديم لا يثبت عزل التخزين المؤقت أو صلاحيات الخدمة');
          await expect(example).toContainText('لم نسجّل دخولًا أو نرسل قراءة لخدمة فعلية');
          await expect(example).toContainText('لا تنتهِ حالة تحميل B بسبب الرد القديم');
          await expect(example).toContainText('بدل نقل مخرجات النموذج كدليل مصادقة أو واجهة');
          await expect(example.getByRole('link', { name: 'شغّل مختبر تبديل الجلسة المحلي' })).toHaveAttribute('href', '/learn/frontend-backend-integration#integration-session-switch-proof');
          await expect(example.getByRole('link', { name: 'افصل فحص صلاحيات ومخبأ الحسابين' })).toHaveAttribute('href', '/learn/auth-permissions#auth-cache-scope-proof');
          await expect(example.getByRole('link', { name: 'وثّق سياق الهوية وترتيب الردود في القالب الفارغ' })).toHaveAttribute('href', '#integration-review-blank');
        }
        if (target === '#integration-row-error-identity') {
          await expect(example).toContainText('ROW-A, ROW-B');
          await expect(example).toContainText('items[0].quantity');
          await expect(example).toContainText('يشير للبند الأول في الطلب المرسل: A');
          await expect(example).toContainText('رح نعلّم B بالخطأ');
          await expect(example).toContainText('لا تعرضه كخطأ في القيمة الجديدة أو تنقله لصف آخر');
          await expect(example).toContainText('لا تُرسلها تلقائيًا');
          await expect(example).toContainText('عدم الكتابة يحتاج قراءة مستقلة مرتبطة بالمحاولة');
          await expect(example).toContainText('فحص الخدمة والواجهة والتخزين لم يُنفّذ');
          await expect(example.getByRole('link', { name: 'وثّق موضع الخطأ وهوية البند في القالب الفارغ', exact: true })).toHaveAttribute('href', '#integration-review-blank');
        }
        if (target === '#integration-normalized-title') {
          await expect(example.locator('dl bdi code')).toHaveText(['␠Read␠␠chapter␠', 'Read␠␠chapter', 'Read␠chapter']);
          await expect(example).toContainText('القراءة خالفت الشرط رغم نجاح ردّ الحفظ');
          await expect(example).toContainText('بدون تعديل النصّين داخل الاختبار');
        }
        if (target === '#integration-save-accepted-not-complete') {
          await expect(example).toContainText('الطلب مستلَم؛ الحفظ لم يتأكّد');
          await expect(example).not.toContainText('204 No Content');
          const batch = example.getByRole('region', { name: 'الدفعة انتهت. هل كل واجباتها انحفظت؟' });
          await expect(batch).toContainText('١ مؤكّد من رد الخدمة، ١ مرفوض، و١ نتيجته غير مؤكّدة');
          await expect(batch).toContainText('لا تعِد إرسال الدفعة كلها');
          await expect(batch).toContainText('معرّف كل بند');
          await expect(batch).toContainText('ما شغّلنا استيرادًا أو قراءة فعلية');
        }
        if (target === '#integration-archived-during-edit') {
          await expect(example).toContainText('الطلب انرفض لأن الواجب مؤرشف');
          await expect(example).toContainText('مسودة غير محفوظة');
          await expect(example).toContainText('موعده الأصلي ما تغيّر');
          await expect(example).toContainText('مش دليل إن الواجب انحذف');
          await expect(example).toContainText('الحالة بعد الرفض لم تُفحص');
          await expect(example.getByRole('link', { name: 'افتح قالب توثيق الأرشفة أثناء التعديل', exact: true })).toHaveAttribute('href', '#integration-review-template');
        }
        const back = example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس القالب', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(route + '#integration-entry-' + target.slice(1));
        await expect(row).toBeFocused();
        await expect(row).toBeInViewport();
        await expect(panel).toHaveAttribute('open', '');
        if (position + 1 < await entries.count()) {
          await page.keyboard.press('Tab');
          await expect(entries.nth(position + 1)).toBeFocused();
        }
      }
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(PRODUCTION_WORKSHEET_TEXT[14]);
      await expect(field).toHaveValue(/قاعدة التحويل المتفق عليها ومرجعها، القيمة المرسلة والمتوقّعة قبل التشغيل/);
      await expect(field).toHaveValue(/إذا تغيّرت حالة السجل أثناء فتح المسودة:.*نتيجة قراءة نفس السجل ونتيجة الفلتر كلٌّ على حدة.*لم يُفحص/);
      await expect(field).toHaveValue(/إذا وصل خطأ صف بعد تعديل المسودة:.*ترتيب وهويات البنود والقيم وقت الإرسال وعند الرد.*لم يُفحص/);
      await expect(field).toHaveValue(/إذا وصل رد قراءة بعد تبديل الهوية:.*ترتيب الخروج والدخول وإرسال القراءتين ووصولهما.*دون رموز جلسة أو بيانات خاصة.*لم يُفحص/);
      await expect(field).not.toHaveValue(/Read␠chapter|HW-81|REQ-ROW-7|ROW-A|items\[0\]|ST-A|ST-B|READ-A|READ-B|HW-A|HW-B/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('stale edits to two different fields still conflict under a whole-record version contract', async ({ page }) => {
  await page.goto('/learn/production/14#save-preview-title');
  const summary = page.getByText('فتحنا نفس الواجب بتبويبين. أي تعديل لازم يبقى؟', { exact: true });
  await summary.press('Enter');
  const casePanel = page.getByRole('region', { name: 'لو كل تبويب عدّل حقلًا مختلفًا، هل بيروح التعارض؟', exact: true });
  await expect(casePanel).toBeVisible();
  await expect(casePanel).toContainText('إذا العقد يقارن إصدار السجل كاملًا');
  await expect(casePanel).toContainText('العنوان الجديد وموعد الاثنين، والأربعاء بيضلّ مسودة');
  await expect(casePanel).toContainText('العنوان الجديد والأربعاء معًا');
  await expect(casePanel).toContainText('فصل نتيجة رفض المحاولة القديمة عن نتيجة المراجعة والحفظ الجديد');
  const link = casePanel.getByRole('link', { name: 'افتح قالب توثيق تعديل حقلين مختلفين' });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  const target = page.locator('#integration-review-worksheet');
  await expect(target).toBeFocused();
  const worksheet = target.locator('..');
  if (await worksheet.getAttribute('open') === null) await target.press('Enter');
  const field = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/عقد التعارض ونطاق الإصدار.*القيم المقروءة بعد الرفض وبعد تأكيد جديد/);
  await expect(field).not.toHaveValue(/قراءة الفصل الثاني/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    worksheet.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter'),
  ]);
  expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('reversed confirmations check the row-to-record mapping separately from persistence', async ({ page }) => {
  await page.goto('/learn/production/14#save-crossed-confirmations');
  const summary = page.locator('summary#save-crossed-confirmations');
  const example = summary.locator('..');
  if (await example.getAttribute('open') === null) await summary.press('Enter');
  await expect(summary).toBeFocused();
  expect(await example.locator('bdi[dir="ltr"]').allTextContents()).toEqual(['REQ-81', 'REQ-82', 'HW-81', 'HW-82', 'HW-82']);
  await expect(example.locator('dd').nth(0)).toContainText('فحص إنشاء السجلين نجح في المثال');
  await expect(example.locator('dd').nth(1)).toContainText('ربط الصف بالسجل غلط');
  await example.getByRole('link', { name: 'افتح قالب توثيق ربط الصف بالطلب', exact: true }).press('Enter');
  const sheet = page.locator('summary#integration-review-worksheet');
  await expect(sheet).toBeFocused();
  const panel = sheet.locator('..');
  if (await panel.getAttribute('open') === null) await sheet.press('Enter');
  const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/تأكيد طلبين مستقلين بترتيب مختلف:.*حُكم القراءة والعرض منفصلين/);
  await expect(field).not.toHaveValue(/REQ-81|HW-82/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md', exact: true }).press('Enter'),
  ]);
  expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('late upload success does not certify the currently selected attachment', async ({ page }) => {
  await page.goto('/learn/production/14#integration-review-worksheet');
  const summary = page.locator('summary#integration-review-worksheet');
  await expect(summary).toBeFocused();
  const worksheet = summary.locator('..');
  if (await worksheet.getAttribute('open') === null) await summary.press('Enter');
  const example = worksheet.getByRole('region', { name: 'وصل نجاح الرفع بعد ما الطالب اختار ملفًا ثانيًا' });
  await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['FILE-A', 'FILE-B', 'FILE-A']);
  await expect(example).toContainText('ولا واحد انربط بالواجب في هاي اللحظة');
  await expect(example).toContainText('«النسخة النهائية» هي الاختيار الحالي بحالة «جارٍ الرفع»');
  await expect(example).toContainText('لا ترجع تختار الأول تلقائيًا');
  await expect(example).toContainText('الربط والقراءة لم تُنفّذ');
  const link = example.getByRole('link', { name: 'سجّل تبديل الملف قبل وصول الرد في القالب' });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  const field = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(page).toHaveURL('/learn/production/14#integration-review-template');
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(/إذا تغيّر اختيار المرفق أثناء الرفع:.*الاختيارات والردود.*ما ظلّ محددًا وحالته.*بعد تأكيده أو لم يُفحص/);
  await expect(field).not.toHaveValue(/FILE-[AB]|النسخة النهائية/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    worksheet.getByRole('link', { name: 'تنزيل القالب: integration-review.md', exact: true }).press('Enter'),
  ]);
  expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the Markdown controls return to the written case index without opening the simulation', async ({ page }) => {
  await page.goto('/learn/production/14#integration-review-worksheet');
  const summary = page.locator('summary#integration-review-worksheet');
  const panel = summary.locator('..');
  if (await panel.getAttribute('open') === null) await summary.press('Enter');
  const actions = panel.getByRole('navigation', { name: 'من القالب إلى المحاضرة', exact: true });
  const returnLink = actions.getByRole('link', { name: 'ارجع لفهرس أمثلة القالب', exact: true });
  await expect(actions.getByRole('link', { name: 'راجع مثال تأكيد الحفظ', exact: true })).toHaveAttribute('href', '#save-preview-title');
  expect((await returnLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await returnLink.press('Enter');
  await expect(page).toHaveURL('/learn/production/14#integration-template-example-index');
  const index = panel.getByRole('navigation', { name: 'أمثلة داخل قالب التكامل', exact: true });
  const heading = index.getByRole('heading');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(panel).toHaveAttribute('open', '');
  await page.keyboard.press('Tab');
  const first = index.getByRole('link', { name: 'الواجب محفوظ والمرفق ناقص', exact: true });
  await expect(first).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/learn/production/14#integration-partial-save');
  await expect(page.locator('h3#integration-partial-save')).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: 'print' });
  await expect(returnLink).toBeHidden();
});

test('a stale offline value does not establish a failed current save', async ({ page }) => {
  await page.goto('/learn/production/14#save-read-unavailable');
  const summary = page.locator('summary#save-read-unavailable');
  await expect(summary).toBeFocused();
  if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
  const example = page.getByRole('region', { name: 'لقينا الموعد القديم في النسخة المخزّنة. هل الحفظ رجّع قيمة غلط؟' });
  await expect(example.locator('bdi[dir="ltr"]')).toHaveText('HW-64');
  await expect(example).toContainText('الرد أبلغ نجاح التعديل، والنسخة المخزّنة عرضت الاثنين');
  await expect(example).toContainText('لا تسجّل فشل المطابقة من نسخة قديمة');
  await expect(example).toContainText('القراءة الجديدة لم تُنفّذ');
  await expect(example.getByRole('link', { name: 'قارن حفظ المتصفح والخادم في المحاضرة ١٧' })).toHaveAttribute('href', '/learn/production/17#clean-start-browser-storage');
  const link = example.getByRole('link', { name: 'افتح قالب توثيق مصدر قراءة المتابعة', exact: true });
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  const worksheet = page.locator('summary#integration-review-worksheet');
  await expect(worksheet).toBeFocused();
  const panel = worksheet.locator('..');
  if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
  const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/إذا ظهرت نسخة مخزّنة بعد الحفظ:.*وقت النسخة ومصدرها.*القراءة الجديدة من المصدر المعتمد أو لم يُتحقَّق منها/);
  await expect(field).not.toHaveValue(/HW-64|النسخة المخزّنة عرضت الاثنين/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md', exact: true }).press('Enter'),
  ]);
  expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the save practice opens a blank worksheet without logging a result (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/14#save-preview-title');
      if (javaScriptEnabled) {
        await page.getByRole('button', { name: 'حاكِ ضغط زر الحفظ', exact: true }).press('Enter');
        await page.getByRole('button', { name: 'حاكِ انقطاع الرد', exact: true }).press('Enter');
      }
      let downloads = 0;
      page.on('download', () => downloads++);
      const jump = page.getByRole('link', { name: 'افتح قالب الحفظ الفارغ بعد المحاكاة', exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#integration-review-worksheet');
      const summary = page.locator('#integration-review-worksheet');
      await expect(summary).toBeFocused();
      const worksheet = summary.locator('..');
      if (!javaScriptEnabled && await worksheet.getAttribute('open') === null) await summary.press('Enter');
      const field = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(PRODUCTION_WORKSHEET_TEXT[14]);
      await worksheet.getByRole('link', { name: 'راجع مثال تأكيد الحفظ', exact: true }).press('Enter');
      await expect(page.locator('#save-preview-title')).toBeFocused();
      if (javaScriptEnabled) await expect(page.getByRole('button', { name: 'حاكِ تعذّر قراءة المتابعة', exact: true })).toBeVisible();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the integration template starts from the observed value, not an inferred save (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/14#integration-review-worksheet');
      const summary = page.locator('#integration-review-worksheet');
      const template = summary.locator('..');
      if (!javaScriptEnabled && await template.getAttribute('open') === null) await summary.press('Enter');
      const guide = page.getByRole('region', { name: 'شو أكتب إذا شفت القيمة على الشاشة بس؟', exact: true });
      await expect(guide).toBeVisible();
      await expect(guide).toContainText('الحفظ لم يتأكد');
      await expect(guide).toContainText('سجّل القراءة ونتيجة المحاولة كل واحدة لحالها');
      const blank = template.getByRole('textbox', { name: 'قالب Markdown', exact: true });
      const source = await blank.inputValue();
      expect(source).not.toContain('ظهر الأربعاء في القائمة بعد الضغط');
      const link = guide.getByRole('link', { name: 'شوف مثال قراءة القيمة بدون تأكيد المحاولة', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#save-value-without-request');
      const example = page.locator('#save-value-without-request');
      await expect(example).toBeFocused();
      if (!javaScriptEnabled && await example.locator('..').getAttribute('open') === null) await example.press('Enter');
      const back = example.locator('..').getByRole('link', { name: 'افتح قالب فصل القيمة عن نتيجة الطلب', exact: true });
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#integration-review-worksheet');
      await expect(summary).toBeFocused();
      await expect(blank).toHaveValue(source);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`a cached value for a different record does not fill the unread record (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/14#save-read-unavailable');
      const summary = page.locator('#save-read-unavailable');
      if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const example = page.getByRole('region', { name: 'طيب لو القيمة القديمة لسجل غير اللي فتحته؟', exact: true });
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['HW-81', 'HW-82']);
      await expect(example).toContainText('ما بنعرف موعد الواجب الثاني، وموعد الأول مش بديل عنه');
      await expect(example).toContainText('آخر قراءة ناجحة');
      await expect(example).toContainText('تعذّر القراءة مش سجلًا غير موجود');
      await expect(example).toContainText('قراءة الواجب الثاني بعد رجوع الخدمة لم تُنفّذ');
      const link = example.getByRole('link', { name: 'وثّق معرّفي السجلين ومصدر القراءة', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#integration-review-worksheet');
      const worksheet = page.locator('#integration-review-worksheet');
      await expect(worksheet).toBeFocused();
      if (!javaScriptEnabled && await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
      const field = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toBeVisible();
      await expect(field).not.toHaveValue(/HW-81|HW-82/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('renaming a listed attachment does not verify its suggested download name', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#integration-review-worksheet');
    const worksheet = page.locator('#integration-review-worksheet');
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const summary = page.locator('#integration-attachment-rename');
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['draft-notes.txt', 'final-notes.txt', 'final-notes (1).txt']);
    await expect(example).toContainText('اسم التنزيل المقترح خالف المتوقع');
    await expect(example).toContainText('الاسم المحفوظ لحاله ما بيحسم شو اقترح التطبيق');
    await example.getByRole('link', { name: 'سجّل نتيجة فحص اسم التنزيل في القالب' }).press('Enter');
    await expect(page).toHaveURL(/#integration-review-worksheet$/);
    await expect(worksheet).toBeFocused();
    await expect(worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/draft-notes|final-notes/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('canceling an unconfirmed attachment replacement keeps the original relationship as the expected result', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#integration-review-template');
    const worksheet = page.locator('#integration-review-template');
    const panel = page.locator('#integration-review-worksheet').locator('..');
    await expect(panel).toHaveAttribute('open', '');
    const summary = panel.locator('#integration-unlink-shared-attachment');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'الملف البديل صار جاهزًا. شو بيضل بعد إلغاء التعديل؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['ATT-21', 'ATT-22', 'ATT-21', 'ATT-22']);
    await expect(example).toContainText('ما بكفي ترجع تفتح القائمة وتشوف نفس اسم الملف');
    await expect(example).toContainText('عدم ربط البديل ما بيثبت إن الملف المؤقّت انحذف');
    await expect(example).toContainText('لم يُنفّذا');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الإلغاء والمرفق الباقي', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(worksheet).toBeFocused();
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/ATT-21|ATT-22/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the save example validates a whitespace-only title after applying the explicit trim rule', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#integration-review-template');
    const sheet = page.locator('#integration-review-template');
    const panel = page.locator('#integration-review-worksheet').locator('..');
    await expect(panel).toHaveAttribute('open', '');
    const example = page.getByRole('region', { name: 'العنوان فيه أحرف مسافة فقط. هل يُقبل كعنوان؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText('␠␠␠');
    await expect(example).toContainText('المتوقّع رفضه برسالة واضحة وعدم إنشاء سجل');
    await expect(example).toContainText('العنوان الثاني متوقّع ينحفظ بقيمة «قراءة»');
    await expect(example).toContainText('فحص الحفظ ما انشغّل');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق العنوان بعد التحويل', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/14#integration-review-template');
    await expect(sheet).toBeFocused();
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/␠␠␠/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('receipt of a save cancellation request is not evidence of final cancellation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#integration-cancellation-accepted');
    const example = page.getByRole('region', { name: 'وصل طلب الإلغاء. هل الحفظ انلغى فعلًا؟', exact: true });
    await expect(example.getByRole('heading')).toBeFocused();
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['REQ-41', 'HW-41']);
    await expect(example).toContainText('الإلغاء قيد المعالجة');
    await expect(example).toContainText('الإلغاء لم يُطبّق لأن الحفظ سبق واكتمل');
    await expect(example).toContainText('فشل الإلغاء ونجاح الحفظ كنتيجتين منفصلتين');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق نتيجة طلب الإلغاء' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#integration-review-template');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا استلمت الخدمة طلب إلغاء الحفظ: .*ردّ الاستلام.*نتيجة الإلغاء النهائية أو غير مؤكّدة/);
    await expect(blank).not.toHaveValue(/REQ-41|HW-41/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`batch completion links to blank per-item evidence and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/14';
      await page.goto(route + '#integration-batch-item-status');
      const batch = page.getByRole('region', { name: 'الدفعة انتهت. هل كل واجباتها انحفظت؟', exact: true });
      await expect(batch).toContainText('١ مؤكّد من رد الخدمة، ١ مرفوض، و١ نتيجته غير مؤكّدة');
      const jump = batch.getByRole('link', { name: 'افتح قالب توثيق نتائج الدفعة' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL(route + '#integration-review-template');
      const field = page.locator('#integration-review-template');
      await expect(field).toBeFocused();
      const template = await field.inputValue();
      expect(template).toMatch(/إذا انتهت معالجة دفعة: \[معرّف الدفعة وحالتها العامة، معرّف كل بند ونتيجته المعروفة أو غير مؤكّدة/);
      expect(template).not.toContain('١ مؤكّد من رد الخدمة');
      expect(template).toContain('النتيجة الفعلية: لم يُشغّل');
      const panel = page.locator('#integration-review-worksheet').locator('..');
      const download = panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' });
      const href = (await download.getAttribute('href'))!;
      expect(decodeURIComponent(href.split(',').slice(1).join(','))).toBe(template);
      const back = panel.getByRole('link', { name: 'راجع مثال نتائج البنود داخل الدفعة' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(route + '#integration-batch-item-status');
      await expect(batch.getByRole('heading')).toBeFocused();
      await expect(batch.getByRole('heading')).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test.describe(`attachment format practice (scripts ${javaScriptEnabled})`, () => {
    test.use({ javaScriptEnabled });
    test('file type acceptance, attachment link and readable content are separate expected checks', async ({ page }) => {
      await page.goto('/learn/production/14#integration-review-worksheet');
      const summary = page.locator('#integration-review-worksheet');
      if (!(await summary.locator('..').evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      const panel = summary.locator('..');
      const example = panel.getByRole('region', { name: 'اسم المرفق PDF. هل المحتوى فعلًا PDF؟', exact: true });
      await expect(example).toContainText('قبول اسمه ما بيثبت إن محتواه من النوع المطلوب');
      await expect(example.locator('dt')).toHaveCount(2);
      await expect(example.locator('dd').nth(0)).toContainText('قراءة مستقلة من نفس الواجب');
      await expect(example.locator('dd').nth(1)).toContainText('فحص المحتوى عند الخادم يرفض المرفق');
      await expect(example).toContainText('ما تعتبر رفض كل الملفات تطبيقًا ناجحًا للقاعدة');
      await expect(example).toContainText('صلاحية الصيغة وحدها مش إثبات إن الملف آمن');
      await expect(example).toContainText('الحالتان نتائج متوقعة لفحص لم يُنفّذ');
      const link = example.getByRole('link', { name: 'افتح قالب توثيق صيغة المرفق' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#integration-review-template');
      const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(worksheet).toHaveValue(/إذا للملف صيغة مطلوبة: .*اسم الملف الاصطناعي وصيغته الفعلية.*حكم الواجهة والخادم.*دليل الربط والفتح أو لم يُفحص/);
      await expect(worksheet).toHaveValue(/النتيجة الفعلية: لم يُشغّل/);
      await expect(worksheet).not.toHaveValue(/ملف اختبار نصّي|رفض كل الملفات/);
      const blank = await worksheet.inputValue();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: integration-review.md' }).press('Enter'),
      ]);
      expect(readFileSync(await download.path(), 'utf8')).toBe(blank);
      const back = panel.getByRole('link', { name: 'راجع مثال التحقق من صيغة المرفق' });
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#integration-attachment-format');
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    });
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`first integration report keeps the simulated request distinct from project evidence (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/14#save-preview-title');
      const exercise = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
      if (javaScriptEnabled) {
        await exercise.getByRole('button', { name: 'حاكِ ضغط زر الحفظ', exact: true }).press('Enter');
        await exercise.getByRole('button', { name: 'حاكِ انقطاع الرد', exact: true }).press('Enter');
        await exercise.getByRole('button', { name: 'حاكِ قراءة لقت واجب بنفس العنوان', exact: true }).press('Enter');
        await expect(exercise.getByRole('group', { name: 'معرّفات المحاكاة' })).toContainText('REQ-B24');
      }
      const forward = exercise.getByRole('link', { name: 'شوف كيف تكتب أول تقرير رحلة حفظ', exact: true });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => downloads++);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#integration-first-report');
      const report = page.getByRole('region', { name: 'أول تقرير: الرد انقطع والقراءة أكّدت نفس الطلب' });
      await expect(report.getByRole('heading')).toBeFocused();
      await expect(report.getByRole('heading')).toBeInViewport();
      await expect(report).toContainText('ردود وقراءات تمثيلية');
      await expect(report).toContainText('REQ-A17');
      await expect(report).toContainText('REQ-B24');
      await expect(report).toContainText('نتيجة الحفظ غير مؤكدة');
      await expect(report).toContainText('تأكيد في المحاكاة فقط');
      await expect(report).toContainText('نتيجة تجربة المشروع: لم يُشغّل');
      const apply = report.getByRole('link', { name: 'ابدأ تقرير مشروعك في القالب الفارغ', exact: true });
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await apply.press('Enter');
      await expect(page).toHaveURL('/learn/production/14#integration-review-blank');
      const blank = page.getByRole('region', { name: 'نص قالب مراجعة رحلة الحفظ الفارغ' });
      await expect(blank.getByRole('heading')).toBeFocused();
      const field = blank.getByRole('textbox', { name: 'قالب Markdown' });
      const template = await field.inputValue();
      expect(template).toBe(PRODUCTION_WORKSHEET_TEXT[14]);
      expect(template).not.toContain('REQ-A17');
      expect(template).toContain('النتيجة الفعلية: لم يُشغّل');
      expect(downloads).toBe(0);
      const [download] = await Promise.all([page.waitForEvent('download'), blank.getByRole('link', { name: 'تنزيل القالب: integration-review.md', exact: true }).press('Enter')]);
      expect(readFileSync((await download.path())!, 'utf8')).toBe(template);
      await blank.getByRole('link', { name: 'ارجع لمثال أول تقرير رحلة حفظ', exact: true }).press('Enter');
      await expect(report.getByRole('heading')).toBeFocused();
      await report.getByRole('link', { name: 'ارجع لمحاكاة رحلة الحفظ', exact: true }).press('Enter');
      await expect(exercise.getByRole('heading', { level: 2 })).toBeFocused();
      if (javaScriptEnabled) await expect(exercise.getByRole('group', { name: 'معرّفات المحاكاة' })).toContainText('REQ-B24');
      await exercise.getByRole('link', { name: 'تخطّ الأمثلة واقرأ نص قالب الحفظ الفارغ', exact: true }).press('Enter');
      await expect(blank.getByRole('heading')).toBeFocused();
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`a rejected aggregate promise does not cancel the other independent write (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/14#integration-review-worksheet');
      const summary=page.locator('#integration-review-worksheet');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled && await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open','');
      const example=page.getByRole('region',{name:'وعد الدفعة انرفض. هل الطلب الثاني توقّف؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['REQ-A','REQ-B','Promise.all','REQ-B','HW-B','Promise.allSettled']);
      await expect(example).toContainText('طلب ب لسه بلا نتيجة نهائية');
      await expect(example).toContainText('رفض Promise.all لا يلغي تلقائيًا الوعود الأخرى');
      await expect(example).toContainText('أ: مرفوض، ب: تأكّد حفظه');
      await expect(example).toContainText('ما تنفّذ إعادة الدفعة كلها');
      await expect(example).toContainText('اكتمال الوعود مش ضمان');
      await expect(example).toContainText('حفظ ذري للجميع أو لا شيء');
      await expect(example.getByRole('link',{name:'جرّب رفض وعد مع بقاء قراءة ثانية معلّقة (بدون كتابة)'})).toHaveAttribute('href','/learn/frontend-backend-integration#integration-parallel-read-proof');
      await expect(example.getByRole('link',{name:'جرّب مختبر TypeScript لانتظار اكتمال الدوال'})).toHaveAttribute('href','/learn/typescript-types#ts-async-callback-proof');
      const link=example.getByRole('link',{name:'وثّق نتيجة كل طلب بعد الرفض الأول في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const heading=page.locator('#integration-review-blank');
      await expect(heading).toBeFocused();
      const field=heading.locator('..').getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا رُفض وعد لمجموعة طلبات مستقلة:.*ترتيب الرفض الأول وما بقي معلّقًا.*حالة الوعد المجمّع ونتيجة كل طلب.*غير مؤكّد/);
      await expect(field).not.toHaveValue(/REQ-A|REQ-B|HW-B|أ: مرفوض، ب: تأكّد حفظه/);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`rejecting one optimistic update must not hide another confirmed edit (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/14#integration-review-worksheet');
      const summary=page.locator('#integration-review-worksheet');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open','');
      const related=page.getByRole('region',{name:'وعد الدفعة انرفض. هل الطلب الثاني توقّف؟',exact:true});
      const shortcut=related.getByRole('link',{name:'ماذا لو تراجع عرض التعديل الناجح بسبب رفض الآخر؟'});
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shortcut.press('Enter');
      await expect(page.locator('#integration-optimistic-rollback-scope')).toBeFocused();
      const example=page.getByRole('region',{name:'رجّعنا التعديل المرفوض. ليش اختفى تعديل ناجح من القائمة؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['EDIT-A','EDIT-B']);
      await expect(example).toContainText('ب ينجح أولًا');
      await expect(example).toContainText('أ يُرفض لاحقًا');
      await expect(example).toContainText('أ ظلّ على عنوانه القديم وأن ب ما زال بعنوانه الجديد');
      await expect(example).toContainText('تراجع واجهة أ أخفى التعديل الناجح لب');
      await expect(example).toContainText('تراجع فقط عن أثر المحاولة المرفوضة إذا لسه هي المعروضة');
      await expect(example).toContainText('لو تداخل تعديلان على نفس السجل أو غاب الرد');
      await expect(example).toContainText('خلّي نص أ المرفوض قابلًا للمراجعة');
      await expect(example).toContainText('لم نُنفّذ طلبات HTTP أو كتابة قاعدة بيانات');
      const react=example.getByRole('link',{name:'راجع الفرق بين لقطة الحالة وتحديث الصف في React'});
      await expect(react).toHaveAttribute('href','/learn/react-components-state#react-nested-state-proof');
      await react.press('Enter');
      await expect(page.locator('#react-nested-state-proof')).toBeFocused();
      await page.goBack();
      await expect(page.locator('#integration-optimistic-rollback-scope')).toBeVisible();
      const link=example.getByRole('link',{name:'وثّق نطاق التراجع وحالة كل سجل في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const heading=page.locator('#integration-review-blank');
      await expect(heading).toBeFocused();
      const blank=heading.locator('..'), field=blank.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا تراجعت الواجهة عن تعديل مرفوض:.*نطاق اللقطة.*قيمة كل سجل المعروضة والمقروءة.*ما بقي مسودة/);
      await expect(field).not.toHaveValue(/EDIT-A|EDIT-B|واجب ب الجديد|تراجع واجهة أ أخفى/);
      await expect(field).toHaveValue(/النتيجة الفعلية: لم يُشغّل/);
      const [download]=await Promise.all([page.waitForEvent('download'),blank.getByRole('link',{name:'تنزيل القالب: integration-review.md',exact:true}).press('Enter')]);
      expect(readFileSync(await download.path(),'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
