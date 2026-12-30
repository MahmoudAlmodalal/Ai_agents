import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

test('clipboard and text selection failures never report the worksheet as selected', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('clipboard blocked')) } });
    HTMLTextAreaElement.prototype.select = function () { this.setSelectionRange(0, 0); };
  });
  await page.goto('/learn/production/15#qa-evidence-worksheet');
  const worksheet = page.locator('#qa-evidence-worksheet').locator('..');
  const copy = worksheet.getByRole('button', { name: 'نسخ القالب' });
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  const status = worksheet.getByRole('status');
  await expect(status).toHaveText('تعذّر النسخ التلقائي. حدّد القالب وانسخه يدويًا.');
  await worksheet.getByRole('button', { name: 'تحديد القالب للنسخ' }).press('Enter');
  await expect(status).toHaveText('تعذّر النسخ التلقائي. حدّد القالب وانسخه يدويًا.');
  const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toBeFocused();
  expect(await source.evaluate((el: HTMLTextAreaElement) => el.selectionEnd - el.selectionStart)).toBe(0);
  await expect(worksheet.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' })).toBeVisible();
});

test('the QA worksheet separates a temporary list row from verified persistence without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-evidence-worksheet');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    const question = panel.getByText('الواجب ظهر بالقائمة. هل القراءة أكّدت حفظه؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(question.locator('..')).toContainText('من مصدر التخزين في بيئة الاختبار');
    await expect(question.locator('..')).toContainText('الحفظ في قاعدة البيانات غير متحقّق منه');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/نسخة مؤقتة في المتصفح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a scriptless QA example requires the right rejection and independently checks no write', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-expected-rejection');
    const question = page.locator('#qa-proof-expected-rejection');
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const example = question.locator('..');
    await expect(example.getByText(/انتهاء مهلة الرد ما بيثبت إن ما في سجل/)).toBeVisible();
    await expect(example.getByText(/الاختبار يفشل حتى لو ظهرت/)).toBeVisible();
    await expect(example).toContainText('عدم الحفظ لم يُتحقّق منه');
    await expect(example).toContainText('هذا تصميم اختبار، مش نتيجة تشغيل');
    const ownership = example.getByRole('region', { name: 'رجع 404. هل جرّبنا منع القراءة لسجل موجود فعلًا؟' });
    await expect(ownership.locator('bdi code')).toHaveText(['404', 'HW-A', 'HW-B', 'HW-MISSING']);
    await expect(ownership).toContainText('لازم يرجع كل مسار مسموح السجل الصحيح، مش مجرد 200');
    await expect(ownership).toContainText('تجربة HW-MISSING وحده ما بتثبت منع حساب «ب» من قراءة HW-A');
    await expect(ownership).toContainText('خلي فحص المنع غير مؤكّد');
    await expect(ownership).toContainText('ولا يثبت منع التعديل أو الحذف');
    await expect(ownership.getByRole('link', { name: 'راجع مختبر نطاق السجلات والردود في درس الصلاحيات' })).toHaveAttribute('href', '/learn/auth-permissions#auth-scoped-pages-proof');
    const evidenceLink = ownership.getByRole('link', { name: 'افتح قالب توثيق رفض قراءة سجل موجود' });
    expect((await evidenceLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await evidenceLink.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const details = worksheet.locator('..');
    if (await details.getAttribute('open') === null) await worksheet.press('Enter');
    const field = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا فحصت رفض الوصول وفق ملكية السجل:.*دليل وجود السجل وملكيته.*القراءة المسموحة لكل حساب.*رد المورد الموجود خارج النطاق ورد المورد غير الموجود/);
    await expect(field).not.toHaveValue(/HW-A|HW-B|HW-MISSING/);
    await expect(field).toHaveValue(/سبب الرفض المحدّد.*عدم كتابة سجل هذه المحاولة/);
    await expect(field).toHaveValue(/إذا تغيّر السجل بعد المراجعة: \[معرّف السجل الاصطناعي، الإصدار الذي راجعته، الإصدار الفعلي وقت محاولة الكتابة ومصدره أو غير مؤكّد، ما قُرئ بعدها وما بقي مسودة \/ لم يُفحص \/ لا ينطبق\]/);
    await expect(field).not.toHaveValue(/الأربعاء|الخميس|الجمعة/);
    await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
    const [download] = await Promise.all([page.waitForEvent('download'), details.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter')]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the QA worksheet records what ran and separates mocked responses from real persistence', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/15');
  await page.getByRole('link', { name: 'افتح قالب أدلة الاختبار' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
  const summary = page.locator('#qa-evidence-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const details = summary.locator('..');
  const source = details.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
  const template = await source.inputValue();
  expect(template).toContain('استجابة تمثيلية / خدمة وقاعدة اختبار معزولتان');
  expect(template).toContain('سبب التخطي؛ لا تحسبه ناجحًا');
  expect(template).toContain('النتيجة التي شاهدتها: [املأ بعد التشغيل فقط]');
  await details.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(details.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(template);
});

for (const javaScriptEnabled of [true, false]) {
  test(`QA separates a failed setup from an untested save (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15');
      const summary = page.locator('#qa-proof-blocked-setup');
      await summary.press('Enter');
      const example = summary.locator('..');
      await expect(example).toContainText('فشل تجهيز الاختبار');
      await expect(example).toContainText('لم يُنفّذ: تعذّر التجهيز');
      await expect(example).toContainText('فهي لسه بلا دليل');
      const jump = example.getByRole('link', { name: 'افتح قالب توثيق عائق التجهيز' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      const worksheet = page.locator('#qa-evidence-worksheet');
      await expect(worksheet).toBeFocused();
      const details = worksheet.locator('..');
      if (!javaScriptEnabled && !(await details.evaluate(node => (node as HTMLDetailsElement).open))) await worksheet.press('Enter');
      const field = details.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/آخر خطوة وصلت لها، وعائق التجهيز/);
      await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
      await expect(field).not.toHaveValue(/أخفق بتجهيز حساب التجربة/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a green unit run does not count an excluded browser case as executed', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-test-not-run');
    const summary = page.locator('#qa-proof-test-not-run');
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example.getByText(/١٢ اختبار وحدة نجحوا/)).toBeVisible();
    await expect(example.getByText(/لم يُنفّذ: خارج نطاق التشغيل/)).toBeVisible();
    await expect(example.getByText(/تشغيل الحالة غير مؤكّد/)).toBeVisible();
    await expect(example.getByText('الأرقام للتوضيح، مش نتيجة تشغيل لمشروعك.')).toBeVisible();
    await example.getByRole('link', { name: 'افتح قالب تسجيل الحالة اللي ما انشغّلت' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    if (!(await worksheet.locator('..').evaluate((details: HTMLDetailsElement) => details.open))) await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/معرّف الحالة وأثرها في تقرير التشغيل:.*خارج الاختيار.*غير مؤكّدة/);
    await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(field).not.toHaveValue(/١٢ اختبار وحدة نجحوا/);
    const [download] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter')]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a weakened check does not replace evidence of a failed acceptance criterion', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
    await index.getByRole('link', { name: 'الاختبار نجح بعد حذف شرط منه' }).press('Enter');
    const summary = page.locator('#qa-proof-weakened-check');
    await expect(summary).toBeFocused();
    const details = summary.locator('..');
    if (!(await details.evaluate(el => (el as HTMLDetailsElement).open))) await summary.press('Enter');
    await expect(details).toContainText('ما بيميز صفًا واحدًا من صفّين');
    await expect(details).toContainText('ما بيمحو دليل الفشل الأول');
    await expect(details).toContainText('ترفض حالة صفّين من نفس المحاولة وتقبل حالة الصف الواحد');
    await details.getByRole('link', { name: 'افتح قالب مراجعة شرط الاختبار' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (!(await panel.evaluate(el => (el as HTMLDetailsElement).open))) await worksheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا تغيّر الاختبار.*الشرط الذي كان يفحصه قبل وبعد.*يكشف مخالفة المعيار/);
    await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(source).not.toHaveValue(/أول صف ظاهر|لقي صفّين/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('test order evidence separates blocked setup from an observed product failure', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
    await index.getByRole('link', { name: 'اختبار يعتمد على حالة سابقة' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-test-order');
    const summary = page.locator('#qa-proof-test-order');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('ما وصلنا لخطوة الأرشفة أصلًا');
    await expect(example).toContainText('ما أثبت إن زر الأرشفة معطّل');
    await expect(example).toContainText('رحلة واحدة معلنة بخطوتين');
    const parallel = example.getByRole('region', { name: 'كل اختبار نجح لحاله، بس لما اشتغلوا مع بعض تداخلت النتيجة', exact: true });
    await expect(parallel.getByText('QA-17', { exact: true })).toBeVisible();
    await expect(parallel.locator('bdi')).toHaveAttribute('dir', 'ltr');
    await expect(parallel).toContainText('قرأ الأول «تمرين البرمجة» بدل العنوان اللي توقّعه');
    await expect(parallel).toContainText('فشل شرط العنوان في التشغيل المتزامن');
    await expect(parallel).toContainText('نجاح الفحصين بالتتابع ما بيغطيها');
    await expect(parallel).toContainText('الإعادة المقترحة لم تُنفّذ');
    const sharedTotal = example.getByRole('region', { name: 'كل اختبار إله سجل خاص. ليش عدّاد القائمة تغيّر باثنين؟' });
    await expect(sharedTotal).toContainText('قراءة السجلين طابقت');
    await expect(sharedTotal).toContainText('ما عزلت العدّاد العام');
    await expect(sharedTotal).toContainText('لا تحذف شرط العدّاد إذا كان جزءًا من المطلوب');
    await expect(sharedTotal).toContainText('الإعادة المقترحة لم تُنفّذ');
    await example.getByRole('link', { name: 'افتح قالب توثيق ترتيب الاختبارات' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/اعتماد الحالة على ترتيب الاختبارات:.*نتيجتها منفردة وضمن المجموعة.*بالتزامن واستخدمت معرّفًا مشتركًا/);
    await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(field).not.toHaveValue(/زر الأرشفة|QA-17|ملخّص الشبكات/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('line coverage is not branch evidence and the QA worksheet remains blank', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
    const link = index.getByRole('link', { name: 'تغطية السطور مش تغطية الفروع' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const summary = page.locator('#qa-proof-line-coverage');
    const example = summary.locator('..');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-line-coverage');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('pre')).toHaveAttribute('dir', 'ltr');
    await expect(example).toContainText('تشغيل السطر ما يعني إن الفرعين انجرّبوا');
    await expect(example).toContainText('اختبار الوحدة أكّد قيمة active فقط');
    await expect(example).toContainText('الناتج يساوي archived فعلًا');
    await expect(example).toContainText('مش قياس تغطية حقيقي');
    await example.getByRole('link', { name: 'افتح قالب توثيق التغطية والحالات' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا سجّلت تغطية:.*نوعها ونطاقها.*الحالات التي لم تُنفّذ/);
    await expect(field).not.toHaveValue(/active|archived/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the worksheet only claims manual selection while its full text is selected and focused', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new DOMException('Blocked', 'NotAllowedError')) },
    });
  });
  await page.goto('/learn/production/15#qa-evidence-worksheet');
  const worksheet = page.locator('#qa-evidence-worksheet').locator('..');
  const copy = worksheet.getByRole('button', { name: 'نسخ القالب' });
  const select = worksheet.getByRole('button', { name: 'تحديد القالب للنسخ' });
  const field = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
  const status = worksheet.getByRole('status');
  const download = worksheet.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' });
  const selected = 'تعذّر النسخ التلقائي. القالب محدّد لتنسخه يدويًا.';
  const manual = 'تعذّر النسخ التلقائي. حدّد القالب وانسخه يدويًا.';

  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(field).toBeFocused();
  await expect(status).toHaveText(selected);
  await expect.poll(() => field.evaluate((node: HTMLTextAreaElement) => node.selectionEnd - node.selectionStart)).toBe((await field.inputValue()).length);
  await page.keyboard.press('ArrowLeft');
  await expect.poll(() => field.evaluate((node: HTMLTextAreaElement) => node.selectionEnd - node.selectionStart)).toBe(0);
  await expect(status).toHaveText(manual);
  await expect(field).toBeFocused();
  await page.keyboard.press('Control+a');
  await expect(status).toHaveText(selected);
  await page.keyboard.press('ArrowRight');
  await expect(status).toHaveText(manual);

  await select.press('Enter');
  await expect(status).toHaveText(selected);
  await download.focus();
  await expect(status).toHaveText(manual);
  await expect(download).toBeFocused();
  const dismiss = worksheet.getByRole('button', { name: 'إغلاق مساعدة النسخ اليدوي', exact: true });
  const original = await field.inputValue();
  expect((await dismiss.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await dismiss.press('Enter');
  await expect(copy).toBeFocused();
  await expect(status).toBeEmpty();
  await expect(select).toHaveCount(0);
  await expect(dismiss).toHaveCount(0);
  await expect(field).toHaveValue(original);

  await copy.press('Enter');
  await expect(field).toBeFocused();
  await expect(status).toHaveText(selected);
  await page.keyboard.press('Escape');
  await expect(copy).toBeFocused();
  await expect(status).toBeEmpty();
  await expect(dismiss).toHaveCount(0);
  await expect(field).toHaveValue(original);
  await expect(download).toBeVisible();
  await expect(worksheet.getByText('تم نسخ القالب.', { exact: true })).toHaveCount(0);
});

test('the worksheet compares the observed result with an independently known expectation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-evidence-worksheet');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    const summary = panel.getByText('ليش ما نستخدم نفس الدالّة لحساب النتيجة المتوقّعة؟', { exact: true });
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example.locator('bdi')).toHaveText(['2', '3', '3', '3', '2']);
    await expect(example).toContainText('خُد المتوقّع من القاعدة والمدخلات المعروفة');
    await expect(example).toContainText('ما بيثبت إن الرقم ظهر صح بالواجهة');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/واحد مؤرشف/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a failed journey step leaves later assertions unrun instead of failing them by association', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
    await index.getByRole('link', { name: 'رحلة توقّفت بعد فشل خطوة' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-partial-journey');
    const summary = page.locator('#qa-proof-partial-journey');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('الرحلة فشلت عند فحص الموعد');
    await expect(example).toContainText('ظهور الصف نجح');
    await expect(example).toContainText('فحص البقاء بعد التحديث لم يُنفّذ');
    await expect(example).toContainText('نجاحها ما بيمحو فشل الرحلة الأصلية');
    await example.getByRole('link', { name: 'افتح قالب توثيق رحلة توقّفت' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/آخر خطوة مؤكّدة، أول فشل مرصود، والخطوات اللاحقة التي لم تُنفّذ/);
    await expect(field).not.toHaveValue(/١[٠٢] يونيو|ظهور الصف نجح/);
    const [download] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter')]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('stopping a QA group after one failure does not score the unrun cases', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-test-not-run');
    const summary = page.locator('#qa-proof-test-not-run');
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const scope = example.getByRole('region', { name: 'المجموعة وقفت عند أول فشل. شو وضع باقي الحالات؟' });
    await expect(scope).toContainText('حالة واحدة انشغّلت وفشلت، وحالتان لم تُنفّذا');
    await expect(scope).toContainText('سجّل تشغيلها «غير مؤكّد»');
    await expect(scope).toContainText('تشغيل منفصل، ولا تغيّر نتيجة التشغيل الأول');
    await example.getByRole('link', { name: 'افتح قالب تسجيل الحالة اللي ما انشغّلت' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا توقّفت المجموعة مبكرًا:.*ما بدأ ونتيجته.*مرجع الإعادة المنفصلة/);
    await expect(field).not.toHaveValue(/حالة واحدة انشغّلت وفشلت/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`keyboard evidence separates focus traversal from activation (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15');
      const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
      const entry = index.getByRole('link', { name: 'تفعيل الزر مش فحص الوصول إله' });
      expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await entry.press('Enter');
      const summary = page.locator('#qa-proof-keyboard-path');
      const example = summary.locator('..');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-keyboard-path');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await summary.press('Enter');
      await expect(example).toHaveAttribute('open', '');
      await expect(example).toContainText('الوصول للزر بالكيبورد: لم يُنفّذ');
      await expect(example).toContainText('بدون نقل التركيز برمجيًا');
      await expect(example).toContainText('لا تستنتج منه إن خدمة الحفظ تعطّلت');
      const held = example.getByRole('region', { name: 'ضلّ ضاغط Enter بعد فتح المراجعة. هل أكّد الحفظ؟' });
      await expect(held).toContainText('هالتكرار مش موافقة ثانية');
      await expect(held).toContainText('المتوقّع تظل المراجعة مفتوحة بلا طلب حفظ');
      await expect(held).toContainText('بعد رفع الإصبع وضغطة جديدة');
      await expect(held).toContainText('عدّ الطلبات ما بيثبت الكتابة');
      await expect(held).toContainText('هاي خطة فحص، مش نتيجة تشغيل');
      await expect(example.getByRole('link', { name: 'افتح قالب توثيق مسار الكيبورد' })).toHaveAttribute('href', '#qa-evidence-worksheet');
      const worksheet = page.locator('#qa-evidence-worksheet');
      await worksheet.press('Enter');
      const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(template).toHaveValue(/عند استمرار ضغط مفتاح بعد انتقال التركيز: .*بعد ضغطة مستقلة.*دليل الطلب والقراءة/);
      await expect(template).toHaveValue(/الحالة: لم يُنفّذ/);
      await expect(template).not.toHaveValue(/هالتكرار مش موافقة ثانية/);
      await example.getByRole('link', { name: 'شوف أثر فشل رحلة الكيبورد على قرار الإصدار' }).press('Enter');
      const releaseCase = page.locator('#release-keyboard-save');
      await expect(page).toHaveURL('/learn/production/18#release-keyboard-save');
      await expect(releaseCase).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('archiving a row and restoring keyboard focus produce separate evidence', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
    await index.getByRole('link', { name: 'تفعيل الزر مش فحص الوصول إله' }).press('Enter');
    const summary = page.locator('#qa-proof-keyboard-path');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const caseStudy = page.getByRole('region', { name: 'الصف اختفى بعد الأرشفة. وين بكمل الطالب بالكيبورد؟' });
    await expect(caseStudy).toContainText('ظهر في قائمة المؤرشفة بمعرّفه');
    await expect(caseStudy).toContainText('متابعة التنقّل بالكيبورد فشلت بعد الإغلاق');
    await expect(caseStudy).toContainText('عنوان حالة القائمة الفارغة لو أرشفت آخر واجب');
    await expect(caseStudy).toContainText('التركيز بعد الإغلاق لم يُفحص');
    const link = caseStudy.getByRole('link', { name: 'افتح قالب توثيق التركيز بعد اختفاء الصف' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/بعد إغلاق نافذة أو اختفاء صف: .*الوجهة المتوقّعة.*الوجهة المرصودة.*أول خطوة Tab.*نتيجة الإجراء منفصلة/);
    await expect(field).not.toHaveValue(/ظهر في المؤرشفة|فشلت بعد الإغلاق/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a narrow mouse-only run is not treated as a touch test', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const route = '/learn/production/15';
    await page.goto(route);
    await page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' }).getByRole('link', { name: 'عرض الموبايل مش فحص اللمس', exact: true }).press('Enter');
    await expect(page).toHaveURL(route + '#qa-proof-touch-input');
    const question = page.locator('summary#qa-proof-touch-input');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    if (await answer.getAttribute('open') === null) await question.press('Enter');
    for (const text of ['المساعدة ظهرت عند مرور الماوس', 'فتحها باللمس لم يُفحص', 'نجاح المحاكاة ما يعني إنك جرّبت جهازًا حقيقيًا', 'مع الاحتفاظ بنتيجة الماوس']) {
      await expect(answer).toContainText(text);
    }
    const textZoom = answer.getByRole('region', { name: 'الشاشة الضيّقة اشتغلت. شو صار لما كبّرنا النص؟', exact: true });
    await expect(textZoom).toContainText('تكبير النص فقط للضعف');
    await expect(textZoom).toContainText('الوصول بالكيبورد نجح بهالحالة، وقراءة تسمية الزر بالحجم الأكبر فشلت');
    await expect(textZoom).toContainText('إذا كبّرت الصفحة كلها، سجّلها كطريقة مختلفة');
    await expect(textZoom).toContainText('مجرد وصول التركيز ما بيثبت إن الحفظ نُفّذ');
    const covered = answer.getByRole('region', { name: 'حجم الزر كافي، بس شريط ثابت غطّاه. شو نكتب؟', exact: true });
    await expect(covered.locator('bdi[dir="ltr"]')).toHaveText('44 × 44');
    await expect(covered).toContainText('المقاس طابق، ورؤية التركيز فشلت');
    await expect(covered).toContainText('محاولة اللمس ما وصلت للزر');
    await expect(covered).toContainText('الحفظ بالكيبورد لم يُفحص');
    await answer.getByRole('link', { name: 'افتح قالب توثيق العرض وطريقة الإدخال', exact: true }).press('Enter');
    const worksheet = page.locator('summary#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/عرض نافذة المتصفح، طريقة الإدخال التي استُخدمت، محاكاة أو جهاز فعلي، والناتج لكل حالة/);
    await expect(field).toHaveValue(/إذا كبّرت النص أو الصفحة:.*طريقة التكبير ودرجته والعرض.*قراءة التسمية والرسالة/);
    await expect(field).toHaveValue(/إذا كان العنصر مغطّى:.*حالة الشريط أو الطبقة.*مقاس العنصر.*رؤية التركيز.*العنصر الذي تلقّى اللمس/);
    await expect(field).not.toHaveValue(/ظهرت عند مرور الماوس|آخر النص مقصوصًا|44 × 44/);
    await expect(panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('a missing screenshot is not a failed behavior check or a complete handoff', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-missing-capture');
    const heading = page.locator('#qa-proof-missing-capture');
    const example = heading.locator('..');
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    await expect(example).toContainText('فحص ظهور الواجب نجح حسب تقرير هذا التشغيل؛ حفظ اللقطة تعذّر');
    await expect(example).toContainText('إذا اللقطة شرط للتسليم، سجّل الدليل المطلوب ناقص');
    await expect(example).toContainText('نتيجة الفحص غير مؤكّدة');
    await expect(example).toContainText('لا تستخدم لقطة من محاولة ثانية');
    await example.getByRole('link', { name: 'افتح قالب تسجيل نتيجة الفحص والدليل الناقص', exact: true }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/نتيجة الحالة كما وردت أو غير مؤكّدة، ما تعذّر حفظه وأثره على المراجعة/);
    await expect(source).not.toHaveValue(/فحص ظهور الواجب نجح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`testing one account locale does not prove the same save in another locale (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/15';
      await page.goto(route);
      const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
      await index.getByRole('link', { name: 'نفس الدور بإعداد لغة مختلف', exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#qa-proof-account-locale');
      const summary = page.locator('summary#qa-proof-account-locale');
      await expect(summary).toBeFocused();
      const answer = summary.locator('..');
      if (!javaScriptEnabled && await answer.getAttribute('open') === null) await summary.press('Enter');
      await expect(answer).toContainText('رحلة الحفظ بالإنجليزية نجحت');
      await expect(answer).toContainText('حفظه وقراءته بالعربية «لم تُفحص»');
      await expect(answer).toContainText('اختلاف كتابة، مش اختلاف موعد');
      await expect(answer).toContainText('هذا فحص مستقل إذا كانت المواصفة بتطلبه');
      const changed = answer.getByRole('region', { name: 'غيّرت اللغة قبل الحفظ. هل تغيّر تنسيق التاريخ أو التاريخ نفسه؟' });
      await expect(changed.locator('bdi code')).toHaveText(['06/04', '04/06', '06/04', '2026-04-06', '2026-06-04']);
      await expect(changed).toContainText('تغيّر اليوم المحفوظ، مش بس شكل الأرقام');
      await expect(changed).toContainText('إذا قراءة السجل ما انعملت، اكتب «الحفظ لم يُفحص»');
      const typed = answer.getByRole('region', { name: 'اختيار اليوم من التقويم اشتغل. هل كتابة الموعد اشتغلت؟' });
      await expect(typed.locator('bdi code')).toHaveText('٠٤/٠٦/٢٠٢٦');
      await expect(typed).toContainText('القراءة بعد الحفظ رجّعت ٦ أبريل');
      await expect(typed).toContainText('اختيار التقويم نجح؛ إدخال التاريخ بالنص خالف القاعدة');
      await expect(typed).toContainText('كتابة التاريخ لم تُفحص');
      await expect(typed).toContainText('مش تشغيلًا لاختبار فعلي');
      const link = answer.getByRole('link', { name: 'افتح قالب توثيق الحفظ حسب اللغة' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(route + '#qa-evidence-worksheet');
      const worksheet = page.locator('summary#qa-evidence-worksheet');
      await expect(worksheet).toBeFocused();
      const panel = worksheet.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const draft = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(draft).toHaveValue(/إذا كان الفحص مطلوبًا بأكثر من لغة:.*لغة الحساب التجريبي ودوره.*قيمة السجل في قراءة مستقلة.*ما لم يُفحص لكل لغة/);
      await expect(draft).toHaveValue(/اليوم المختار قبل التبديل، تنسيق العرض قبله وبعده، القيمة المقروءة من نفس السجل/);
      await expect(draft).toHaveValue(/إذا سُمح بكتابة التاريخ: .*طريقة الإدخال ونوع الأرقام.*ترتيب اليوم والشهر المعتمد.*القيمة المقروءة من سجل كل مسار/);
      await expect(draft).not.toHaveValue(/٠٤\/٠٦\/٢٠٢٦/);
      await expect(draft).not.toHaveValue(/١٣ يونيو|الحفظ بالإنجليزية نجحت|2026-04-06|2026-06-04/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('qa-evidence.md');
      expect(await readFile(await download.path(), 'utf8')).toBe(await draft.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('QA records a checked field separately from an unchecked field in the same record', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-unreached-assertion');
    const summary = page.locator('summary#qa-proof-unreached-assertion');
    await expect(summary).toBeFocused();
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const example = panel.getByRole('region', { name: 'فحصنا العنوان ونجح. هل تأكّد موعد الواجب؟', exact: true });
    await expect(example).toContainText('«العنوان طابق» و«الموعد لم يُفحص»');
    await expect(example).toContainText('قراءة السجل مش نفس التحقّق من كل حقوله');
    const pairs = panel.getByRole('region', { name: 'العدد صح، وكل المواعيد موجودة. هل كل واجب أخذ موعده؟', exact: true });
    await expect(pairs.getByRole('term').nth(0).locator('bdi')).toHaveText('QA-A');
    await expect(pairs.getByRole('definition').nth(0)).toHaveText('المتوقّع: الثلاثاء. المشاهَد: الخميس.');
    await expect(pairs.getByRole('term').nth(1).locator('bdi')).toHaveText('QA-B');
    await expect(pairs.getByRole('definition').nth(1)).toHaveText('المتوقّع: الخميس. المشاهَد: الثلاثاء.');
    await expect(pairs).toContainText('مش بموقع الصف في القائمة');
    await expect(pairs).toContainText('ربط الموعد بالواجب لم يُفحص');
    await panel.getByRole('link', { name: 'افتح قالب تسجيل التحقّق الذي نُفّذ', exact: true }).press('Enter');
    const worksheet = page.locator('summary#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const field = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/أكثر من حقل:.*اسم كل حقل.*لم يُفحص/);
    await expect(field).toHaveValue(/لكل معرّف اصطناعي، القيمة المتوقّعة والمشاهَدة وحكم المطابقة/);
    await expect(field).not.toHaveValue(/العنوان طابق|QA-A|QA-B|الثلاثاء|الخميس/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      worksheet.locator('..').getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the QA worksheet points to distinct keyboard and touch evidence (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15#qa-evidence-worksheet');
      const worksheet = page.locator('#qa-evidence-worksheet');
      if (!javaScriptEnabled && await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
      const paths = page.getByRole('region', { name: 'شو كانت طريقة الإدخال في فحصك؟' });
      const keyboard = paths.getByRole('link', { name: 'راجع مثال الوصول للزر وتفعيله' });
      await expect(keyboard).toHaveAttribute('href', '#qa-proof-keyboard-path');
      await expect(keyboard).toHaveAccessibleDescription(/وصلت للزر.*فعّلت الزر/);
      const touch = paths.getByRole('link', { name: 'راجع مثال فحص اللمس على شاشة ضيّقة' });
      await expect(touch).toHaveAccessibleDescription(/فحص العرض والماوس فقط.*على جهاز أو بمحاكاة/);
      expect((await touch.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await touch.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-touch-input');
      const target = page.locator('#qa-proof-touch-input');
      await expect(target).toBeFocused();
      if (!javaScriptEnabled && await target.locator('..').getAttribute('open') === null) await target.press('Enter');
      await expect(target.locator('..')).toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a known expected failure was executed and is not a skip or successful validation', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-expected-failure');
    const summary = page.locator('#qa-proof-expected-failure');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    for (const [id, outcome] of [
      ['SAVE-VALID', 'الحالة انشغّلت. المدخل صالح'],
      ['SAVE-TOUCH', 'الحالة ما انشغّلت'],
      ['SAVE-EMPTY', 'ما انكتب سجل للمحاولة'],
    ] as const) {
      const code = example.getByText(id, { exact: true });
      await expect(code.locator('..')).toHaveAttribute('dir', 'ltr');
      await expect(code.locator('xpath=ancestor::div[1]')).toContainText(outcome);
    }
    await expect(example).toContainText('علامة «فشل متوقّع» ما بتستوفي الشرط');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق حالة الفشل المعروف', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا سمّى التقرير الحالة فشلًا متوقّعًا:.*مرجع العيب المعروف/);
    await expect(source).toHaveValue(/إذا نجح اختبار معلّم بفشل متوقّع:.*نتيجة التأكيد ونتيجة المشغّل كلٌّ على حدة.*لم يُنفّذ/);
    await expect(source).not.toHaveValue(/SAVE-VALID|SAVE-TOUCH|SAVE-EMPTY/);
    const [download] = await Promise.all([
      page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a provisional row is not evidence that a rejected save was persisted', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    await page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' })
      .getByRole('link', { name: 'ظهور صف مؤقّت قبل تأكيد الحفظ' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-pending-save');
    const summary = page.locator('#qa-proof-pending-save');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('من غير رسالة نجاح نهائي');
    await expect(example).toContainText('يختفي الصف المؤقّت من قائمة الواجبات المحفوظة');
    await expect(example).toContainText('يظل نص الواجب في النموذج للتصحيح');
    await expect(example).toContainText('ما بيثبت إن خدمة حقيقية رفضت الكتابة');
    await expect(example).toContainText('مش نتيجة تشغيل');
    await example.getByRole('link', { name: 'افتح قالب توثيق انتظار الحفظ والرفض' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا عرضت الواجهة صفًا مؤقتًا:.*قبل الرد وبعده.*مصدر القراءة المستقلة/);
    await expect(field).not.toHaveValue(/يختفي الصف المؤقّت من قائمة الواجبات/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the list order practice separates membership from order and leaves its evidence fields blank', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-evidence-example-index');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
    await index.getByRole('link', { name: 'نفس السجلات بترتيب مختلف' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-list-order');
    const summary = page.locator('#qa-proof-list-order');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dl code')).toHaveText(['Q-20 → Q-10 → Q-30', 'Q-10 → Q-20 → Q-30']);
    await expect(example).toContainText('وجود السجلات الثلاثة طابق؛ ترتيب العرض فشل');
    await expect(example).toContainText('ما فحص مصدر الفرز');
    const tie = example.getByRole('region', { name: 'وإذا واجبان إلهم نفس الموعد؟' });
    await expect(tie.getByText('T-A → T-B → T-C', { exact: true })).toBeVisible();
    await expect(tie.getByText('T-B → T-A → T-C', { exact: true })).toBeVisible();
    await expect(tie).toContainText('مش مخالفة لقاعدة المواعيد');
    await expect(tie).toContainText('طريقة ترتيب المتساويين غير محدّدة');
    await expect(tie).toContainText('ترتيب المواعيد طابق، وترتيب المتساويين فشل');
    const reload = example.getByRole('region', { name: 'ما حدّدنا مين أولًا، بس اتفقنا إن الترتيب ما يتغيّر بعد التحديث', exact: true });
    await expect(reload.locator('bdi[dir="ltr"] code')).toHaveText(['R-X → R-Y', 'R-Y → R-X']);
    await expect(reload).toContainText('ثبات الترتيب بعد التحديث فشل');
    await expect(reload).toContainText('المقارنة مع العرض الأول تختبر الثبات فقط');
    await expect(reload).toContainText('إذا شرط الثبات مش متفق عليه، سجّل التبدّل كملاحظة');
    await expect(example).toContainText('نتائج افتراضية');
    await example.getByRole('link', { name: 'افتح قالب توثيق ترتيب القائمة' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/تسلسل المعرّفات المتوقع والمشاهَد قبل إعادة الترتيب.*نتيجة الوجود ونتيجة الترتيب منفصلتين/);
    await expect(template).toHaveValue(/إذا تساوت قيم الفرز: \[معرّفات السجلات الاصطناعية المتساوية، قاعدة ترتيبها ومصدرها أو غير محدّدة، ترتيب العرض الفعلي، وحكم الفرز الأساسي منفصلًا عن ترتيب المتساويين/);
    await expect(template).toHaveValue(/إذا كان ثبات ترتيب المتساويين بعد التحديث شرطًا:.*مرجع الشرط.*هل بقيت البيانات والفلتر والفرز نفسها.*تسلسل المعرّفات قبل التحديث وبعده.*حكم الثبات منفصلًا عن ترتيب البداية.*لم يُفحص/);
    await expect(template).not.toHaveValue(/Q-(10|20|30)|T-[ABC]|R-[XY]/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await file.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an independently expected list rejects the deliberately wrong synthetic sample', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    await page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' }).getByRole('link', { name: 'النتيجة صارت هي المتوقَّع' }).press('Enter');
    const summary = page.locator('#qa-proof-independent-expected');
    await expect(summary).toBeFocused();
    const panel = summary.locator('..');
    if (await panel.getAttribute('open') === null) await summary.press('Enter');
    const [active, archived, expected, selfComparison, observed] = await panel.locator('bdi[dir="ltr"] code').allTextContents();
    expect(selfComparison).toBe('expect(actualIds).toEqual(actualIds)');
    expect(JSON.parse(expected)).toEqual([active]);
    expect(JSON.parse(observed)).toEqual([active, archived]);
    expect(JSON.parse(observed)).not.toEqual(JSON.parse(expected));
    await expect(panel).toContainText('بتفحص المقارنة، مش الفلتر الفعلي');
    const link = panel.getByRole('link', { name: 'افتح قالب تسجيل مصدر النتيجة المتوقّعة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const summarySheet = page.locator('#qa-evidence-worksheet');
    await expect(summarySheet).toBeFocused();
    const sheet = summarySheet.locator('..');
    if (await sheet.getAttribute('open') === null) await summarySheet.press('Enter');
    const field = sheet.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/مصدر مستقل للمتوقّع، القيمة المحدّدة قبل القراءة/);
    await expect(field).not.toHaveValue(/DEMO-17|DEMO-24/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      sheet.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a redacted capture can show less than the report without changing the observed test verdict', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-evidence-example-index');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
    await index.getByRole('link', { name: 'نتيجة مسجّلة ولقطة ناقصة' }).press('Enter');
    const summary = page.locator('#qa-proof-missing-capture');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const cropped = example.getByRole('region', { name: 'ولو قصّينا اللقطة قبل المشاركة؟' });
    await expect(cropped).toContainText('بالقصّ اختفى عمود الحالة');
    await expect(cropped).toContainText('الحالة تحقّق منها تقرير التشغيل؛ لا تظهر في اللقطة المشتركة');
    await expect(cropped).toContainText('التحقّق من الحالة غير مؤكّد');
    await expect(cropped).toContainText('بمعرّف المحاولة نفسها');
    await expect(cropped).toContainText('لا تشارك اللقطة الأصلية الحسّاسة');
    await example.getByRole('link', { name: 'افتح قالب تسجيل نتيجة الفحص والدليل الناقص' }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/إذا نُقّح الدليل قبل مشاركته: \[ما بقي ظاهرًا وما لم يعد ظاهرًا.*مرجع الدليل البديل الآمن/);
    await expect(template).not.toHaveValue(/بالقصّ اختفى عمود الحالة|قيد المراجعة/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter'),
    ]);
    expect(await readFile(await file.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the QA pagination example checks row identity independently of the total', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-evidence-example-index');
    await page.getByRole('link', { name: 'العدد كامل، بس فحصنا أول صفحة', exact: true }).press('Enter');
    const question = page.locator('#qa-proof-paged-list');
    await expect(question).toBeFocused();
    const example = question.locator('..');
    if (await example.getAttribute('open') === null) await question.press('Enter');
    await expect(example).toContainText('والانتقال للصفحة الثانية لم يُفحصا');
    await expect(example).toContainText('فيه معرّف مكرّر ومعرّف غايب عن العرض');
    await expect(example).toContainText('بدون ما نستنتج إن الواجب انحذف من التخزين');
    const changing = example.getByRole('region', { name: 'طيب لو انضاف واجب بين الصفحتين؟' });
    await expect(changing.locator('bdi code')).toHaveText([
      'PAGE-A → PAGE-B', 'PAGE-X', 'PAGE-X → PAGE-A → PAGE-B → PAGE-C',
      'PAGE-B → PAGE-C', 'PAGE-B', 'PAGE-C',
    ]);
    await expect(changing).toContainText('لو المتطلّب ما حسم شو يصير عند التغيير، دوّن التكرار كمشاهدة واترك حكم الرحلة معلّقًا');
    await expect(changing).toContainText('التكرار وحده ما بيثبت سببًا ولا وجود صفّين في التخزين');
    const bulk = example.getByRole('region', { name: 'المعاينة والرد بيقولوا بندين. هل أرشفنا البندين المقصودين؟' });
    await expect(bulk.locator('bdi code')).toHaveText(['SEL-A, SEL-B, SEL-C', 'SEL-A, SEL-C', 'SEL-A, SEL-B']);
    await expect(bulk).toContainText('B خارج نطاق التأكيد');
    await expect(bulk).toContainText('شرط العدد طابق، لكن شرط هوية العناصر المؤكّدة فشل');
    await expect(bulk).toContainText('بند غير مقصود تغيّر، وبند مقصود ما تغيّر');
    await expect(bulk).toContainText('لم نُنفّذ أرشفة أو قراءة حقيقية');
    const core = bulk.getByRole('link', { name: 'جرّب معاينة نطاق التحديد المرئي في الدرس الأساسي' });
    expect((await core.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await core.press('Enter');
    await expect(page).toHaveURL('/learn/frontend-incremental-implementation#frontend-visible-selection-proof');
    await expect(page.locator('#frontend-visible-selection-proof')).toBeFocused();
    await page.goBack();
    if (await example.getAttribute('open') === null) await question.press('Enter');
    const blankLink = bulk.getByRole('link', { name: 'وثّق هويات المعاينة والطلب والقراءة في القالب الفارغ' });
    expect((await blankLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await blankLink.press('Enter');
    await expect(page.locator('#qa-evidence-blank')).toBeFocused();
    await page.goBack();
    if (await example.getAttribute('open') === null) await question.press('Enter');
    const worksheetLink = example.getByRole('link', { name: 'افتح قالب تسجيل نطاق صفحات القائمة' });
    expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await worksheetLink.press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/المعرّفات المتوقّعة والمشاهَدة لكل صفحة، والصفحات أو الانتقالات التي لم تُفحص/);
    await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(field).toHaveValue(/ما الذي تغيّر ومتى بالنسبة للطلبين، وهل المطلوب لقطة ثابتة أم قائمة حالية أو غير محدّد/);
    await expect(field).toHaveValue(/إذا أكّدت إجراءً جماعيًا بعد الفلترة:.*هويات البنود في المعاينة المعتمدة والطلب الفعلي.*حكم العدد والهوية منفصلين/);
    await expect(field).not.toHaveValue(/PAGE-[ABCX]|SEL-[ABC]/);
    const [download] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter')]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('clipboard retry does not remove manual worksheet selection or undo its dismissal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    let attempts = 0;
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: {
      writeText: () => {
        Reflect.set(window, 'worksheetAttempts', ++attempts);
        if (attempts === 2 || attempts === 3) return new Promise<void>((resolve, reject) => {
          Reflect.set(window, 'settleWorksheetCopy', (success: boolean) => success ? resolve() : reject(new DOMException('Blocked', 'NotAllowedError')));
        });
        return Promise.reject(new DOMException('Blocked', 'NotAllowedError'));
      },
    } });
  });
  await page.goto('/learn/production/15#qa-evidence-worksheet');
  const panel = page.locator('#qa-evidence-worksheet').locator('..');
  const copy = panel.getByRole('button', { name: 'نسخ القالب', exact: true });
  const select = panel.getByRole('button', { name: 'تحديد القالب للنسخ', exact: true });
  const close = panel.getByRole('button', { name: 'إغلاق مساعدة النسخ اليدوي', exact: true });
  const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
  const status = panel.getByRole('status');
  const original = await field.inputValue();
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(field).toBeFocused();
  await expect(select).toBeVisible();

  await copy.press('Enter');
  await expect(copy).toHaveAttribute('aria-disabled', 'true');
  await expect(status).toHaveText('جارٍ نسخ القالب…');
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => Reflect.get(window, 'worksheetAttempts'))).toBe(2);
  await page.keyboard.press('Tab');
  await expect(select).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(field).toBeFocused();
  await expect.poll(() => field.evaluate((node: HTMLTextAreaElement) => node.selectionEnd - node.selectionStart)).toBe(original.length);
  await page.evaluate(() => Reflect.get(window, 'settleWorksheetCopy')(true));
  await expect(status).toHaveText('تم نسخ القالب.');
  await expect(field).toBeFocused();
  expect(await field.evaluate((node: HTMLTextAreaElement) => node.selectionEnd - node.selectionStart)).toBe(original.length);

  await copy.press('Enter');
  await expect(copy).toHaveAttribute('aria-disabled', 'true');
  await close.press('Escape');
  await expect(copy).toBeFocused();
  await expect(select).toHaveCount(0);
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => Reflect.get(window, 'worksheetAttempts'))).toBe(3);
  await page.evaluate(() => Reflect.get(window, 'settleWorksheetCopy')(false));
  await expect(copy).toBeEnabled();
  await expect(select).toHaveCount(0);
  await expect(field).toHaveValue(original);
  await expect(status).toBeEmpty();

  await copy.press('Enter');
  await expect(field).toBeFocused();
  await expect(select).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, 'worksheetAttempts'))).toBe(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('holding Enter copies a lecture worksheet only once until a new press', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const writes: string[] = [];
    Reflect.set(window, 'heldWorksheetWrites', writes);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: async (value: string) => { writes.push(value); } },
    });
  });
  await page.goto('/learn/production/15#qa-evidence-worksheet');
  const summary = page.locator('summary#qa-evidence-worksheet');
  const panel = summary.locator('..');
  await expect(panel).toHaveAttribute('open', '');
  const text = panel.getByRole('textbox', { name: 'قالب Markdown' });
  const copy = panel.getByRole('button', { name: 'نسخ القالب', exact: true });
  await expect(copy).toBeEnabled();
  const blank = await text.inputValue();
  const writes = () => page.evaluate((): string[] => Reflect.get(window, 'heldWorksheetWrites'));
  await copy.focus();
  await page.keyboard.down('Enter');
  await expect(panel.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect(copy).not.toHaveAttribute('aria-disabled', 'true');
  expect(await writes()).toEqual([blank]);
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  expect(await writes()).toEqual([blank]);
  await expect(copy).toBeFocused();
  await page.keyboard.press('Enter');
  await expect.poll(writes).toEqual([blank, blank]);
  await expect(panel).toHaveAttribute('open', '');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the sort direction label does not establish the order of displayed records', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-list-order');
    const summary = page.locator('summary#qa-proof-list-order');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const region = example.getByRole('region', { name: 'زر الفرز صار «الأبعد أولًا». هل الصفوف تبدّلت؟' });
    await expect(region.locator('bdi[dir="ltr"] code')).toHaveText(['S-R1', 'S-R2', 'S-R1 → S-R2', 'S-R2 → S-R1']);
    await expect(region).toContainText('ترتيب «الأقرب أولًا» طابق');
    await expect(region).toContainText('بس ترتيب الصفوف بهذا الاتجاه فشل');
    await expect(region).toContainText('هاد فحص منفصل لم يُنفّذ');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق ترتيب القائمة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('summary#qa-evidence-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا بدّلت اتجاه الفرز:.*شارة اكتمال التحديث.*التسمية والتسلسل المتوقع والمشاهَد لكل اتجاه/);
    await expect(field).not.toHaveValue(/S-R[12]|ترتيب الصفوف بهذا الاتجاه فشل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter'),
    ]);
    expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a longer diagnostic wait does not turn a missed deadline into a pass', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-retry');
    const summary = page.locator('#qa-proof-retry');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'زدنا وقت الانتظار وظهر الصف. هل نجح نفس الشرط؟' });
    await expect(example).toContainText('ظهر بعد أربع ثوانٍ');
    await expect(example).toContainText('شرط الثانيتين لم يتحقّق');
    await expect(example).toContainText('فحص وجود السجل في التخزين غير منفّذ');
    const jump = example.getByRole('link', { name: 'افتح قالب توثيق المهلة ووقت الرصد' });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا مدّدت مدة الرصد للتشخيص:.*حدّ القبول المعتمد.*وحكم الشرط الأصلي منفصلًا/);
    await expect(field).not.toHaveValue(/ظهر بعد أربع ثوانٍ/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the QA worksheet reaches the exact sort-stability example and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15#qa-evidence-worksheet');
      const worksheet = page.locator('#qa-evidence-worksheet');
      const panel = worksheet.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await worksheet.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      const original = await field.inputValue();
      const jump = panel.getByRole('link', { name: 'راجع مثال ثبات الترتيب بعد التحديث', exact: true });
      await expect(jump).toHaveAccessibleDescription(/البيانات والفلتر والفرز ما تغيّروا/);
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-sort-tie-reload');
      const target = page.locator('#qa-proof-sort-tie-reload');
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      const example = target.locator('..');
      await expect(example).toContainText('ثبات الترتيب بعد التحديث فشل');
      const back = example.getByRole('link', { name: 'ارجع لقالب توثيق ثبات الترتيب', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      await expect(worksheet).toBeFocused();
      await expect(field).toHaveValue(original);
      expect(original).not.toMatch(/R-X|R-Y/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`QA separates announcement on submit from hearing field help later (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15');
      const id = 'qa-proof-field-error-reader';
      await page.getByRole('link', { name: 'رسالة مرئية ما وصلت عند تصحيح الحقل', exact: true }).press('Enter');
      await expect(page).toHaveURL(new RegExp(`#${id}$`));
      const question = page.locator(`#${id}`);
      const details = question.locator('..');
      if (!javaScriptEnabled && !await details.evaluate((element: HTMLDetailsElement) => element.open)) await question.press('Enter');
      await expect(details).toHaveAttribute('open', '');
      await expect(details.getByText(/سماع سبب الخطأ عند الرجوع للحقل فشل/)).toBeVisible();
      await expect(details.getByText(/فحص الوصف خطوة تشخيص/)).toBeVisible();
      await expect(details.getByText(/النطق لم يُفحص/)).toBeVisible();
      await expect(details.locator(':scope > dl bdi > code')).toHaveText('aria-describedby');
      const worksheet = details.getByRole('link', { name: 'افتح قالب توثيق رسالة الخطأ المسموعة', exact: true });
      expect((await worksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheet.press('Enter');
      await expect(page).toHaveURL(/#qa-evidence-worksheet$/);
      await expect(page.locator('#qa-evidence-worksheet')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('an expected-failure label does not confirm a known defect when setup stopped first', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-expected-failure');
    const summary = page.locator('#qa-proof-expected-failure');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'طلع «فشل متوقّع»، بس هل وصلنا للعيب المعروف؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText('SAVE-VALID-B');
    await expect(example).toContainText('التجهيز تعثّر» و«سلوك الحفظ لم يُنفّذ');
    await expect(example).toContainText('لا تعتبر العلامة دليل إن العيب المعروف تكرّر أو اختفى');
    await expect(example).toContainText('الإعادة لم تُنفّذ');
    const link = example.getByRole('link', { name: 'افتح قالب فصل عائق التجهيز عن العيب', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const sheet = page.locator('#qa-evidence-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/SAVE-VALID-B|التجهيز تعثّر/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('archiving the last row on a later page does not make the active list empty', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-paged-list');
    const summary = page.locator('#qa-proof-paged-list');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'أرشفنا آخر صف بالصفحة الثانية. هل كل القائمة صارت فاضية؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['PAGE-D', 'PAGE-E', 'PAGE-F']);
    await expect(example).toContainText('الأرشفة نجحت، لكن التنقّل بعد الأرشفة فشل');
    await expect(example).toContainText('الفلتر نفسه بقي إله نتيجتان نشطتان');
    await expect(example).toContainText('وما شغّلناه في المثال');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الصفحة بعد الأرشفة', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const sheet = page.locator('#qa-evidence-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/PAGE-[DEF]/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('finding the accessible field name does not establish that its visible label remains', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#qa-proof-field-error-reader');
    const summary = page.locator('#qa-proof-field-error-reader');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'اسم الحقل موجود للأدوات. هل بيضل ظاهر بعد الكتابة؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText('aria-label');
    await expect(example).toContainText('الاسم البرمجي بقي صحيحًا. شرط بقاء التسمية ظاهرة بعد الكتابة لم يتحقّق');
    await expect(example).toContainText('ما بنستنتج من الشجرة شو نطق قارئ شاشة فعليًا');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق تسمية الحقل بعد الكتابة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا اختفى تلميح الحقل بعد الكتابة: .*الاسم في شجرة إمكانية الوصول.*النطق الفعلي أو لم يُفحص/);
    await expect(blank).not.toHaveValue(/تمرين الشبكات|الاسم البرمجي بقي صحيحًا/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`QA learners can skip the examples and reach the original blank Markdown (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await page.goto('/learn/production/15#qa-evidence-worksheet');
      const summary = page.locator('#qa-evidence-worksheet');
      const worksheet = summary.locator('..');
      // With scripts the deep link auto-opens after hydration; don't toggle it in that window.
      if (javaScriptEnabled) await expect(worksheet).toHaveAttribute('open', '');
      else if (await worksheet.getAttribute('open') === null) await summary.press('Enter');
      const skip = worksheet.getByRole('link', { name: 'انتقل مباشرة لنص القالب الفارغ', exact: true });
      expect((await skip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await skip.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-blank');
      const section = worksheet.getByRole('region', { name: 'نص قالب أدلة الاختبار الفارغ', exact: true });
      const heading = section.getByRole('heading', { name: 'نص قالب أدلة الاختبار الفارغ' });
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(section.getByText('اقرأ القالب كاملًا على الصفحة', { exact: true })).toBeFocused();
      await page.keyboard.press('Tab');
      const source = section.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeFocused();
      await expect(source).toHaveValue(/الحالة: لم يُنفّذ/);
      const download = section.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' });
      expect(decodeURIComponent((await download.getAttribute('href'))!.split(',').slice(1).join(','))).toBe(await source.inputValue());
      const back = section.getByRole('link', { name: 'ارجع لمقدمة القالب وأمثلته', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      await expect(summary).toBeFocused();
      await expect(worksheet).toHaveAttribute('open', '');
      await expect(worksheet.getByText('الواجب ظهر بالقائمة. هل القراءة أكّدت حفظه؟', { exact: true })).toBeVisible();
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(skip).toBeHidden();
      await expect(back).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`first QA card links a unit-test plan to the unchanged blank worksheet (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15#test-level-title');
      const exercise = page.getByRole('region', { name: 'أي اختبار يعطيك الدليل اللي بدك إياه؟' });
      const forward = exercise.getByRole('link', { name: 'شوف كيف تكتب بطاقة حالة قاعدة الاسم', exact: true });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => downloads++);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-first-card-plan');
      const card = page.getByRole('region', { name: 'أول بطاقة: من قاعدة صغيرة إلى خطة فحص' });
      await expect(card.getByRole('heading')).toBeFocused();
      await expect(card.getByRole('heading')).toBeInViewport();
      await expect(card).toContainText('QA-UNIT-TITLE-01');
      await expect(card).toContainText('معرّف سجل من قاعدة البيانات «لا ينطبق»');
      await expect(card).toContainText('لم يُنفّذ. لا تكتب «نجح»');
      await expect(card).toContainText('عدم كتابة سجل عند الخادم لم يُفحصا');
      await expect(card).toContainText('ما شغّلنا الدالّة في المثال');
      const apply = card.getByRole('link', { name: 'ابدأ بطاقة مشروعك في القالب الفارغ', exact: true });
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await apply.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-blank');
      const blank = page.getByRole('region', { name: 'نص قالب أدلة الاختبار الفارغ' });
      await expect(blank.getByRole('heading')).toBeFocused();
      const source = blank.getByRole('textbox', { name: 'قالب Markdown' });
      const before = await source.inputValue();
      expect(before).not.toContain('QA-UNIT-TITLE-01');
      expect(before).toContain('الحالة: لم يُنفّذ');
      expect(downloads).toBe(0);
      const [download] = await Promise.all([page.waitForEvent('download'), blank.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter')]);
      expect(await readFile(await download.path(), 'utf8')).toBe(before);
      await card.getByRole('link', { name: 'ارجع لاختيار مستوى الاختبار', exact: true }).press('Enter');
      await expect(exercise.getByRole('heading', { name: 'أي اختبار يعطيك الدليل اللي بدك إياه؟' })).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`awaiting settled assertion results alone does not fail the aggregate test (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/15#qa-proof-unreached-assertion');
      const summary=page.locator('#qa-proof-unreached-assertion');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled && await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open','');
      const example=page.getByRole('region',{name:'انتظرنا كل فحوص الدفعة، بس هل حسبنا الفشل؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['QA-X','QA-Y','Promise.allSettled','["rejected","fulfilled"]']);
      await expect(example).toContainText('الفحصان انتهيا؛ واحد منهما فشل');
      await expect(example).toContainText('التحقّق انعمل، لكنه ما أثّر على حكم الاختبار');
      await expect(example).toContainText('خلي الرفض يفشّل الاختبار');
      await expect(example).toContainText('عينة مقصودة بعنوان مخالف');
      await expect(example).toContainText('لازم تفحص القيمة نفسها حسب العقد');
      // Independent local fixture: the group promise resolves despite an
      // assertion rejection. Only inspection of each result exposes it.
      const results=await Promise.allSettled([Promise.reject(new Error('synthetic mismatch')),Promise.resolve('matched')]);
      expect(results.map(item=>item.status)).toEqual(['rejected','fulfilled']);
      expect(results.every(item=>item.status==='fulfilled')).toBe(false);
      await expect(example.getByRole('link',{name:'جرّب مختبر حدود التأكيد غير المتزامن في الدرس'})).toHaveAttribute('href','/learn/full-stack-journey-testing#test-async-boundary-proof');
      const link=example.getByRole('link',{name:'وثّق نتيجة الوعود وحكم المشغّل في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const sheet=page.locator('#qa-evidence-worksheet');
      await expect(sheet).toBeFocused();
      const panel=sheet.locator('..');
      if(!javaScriptEnabled && await panel.getAttribute('open')===null)await sheet.press('Enter');
      await expect(panel).toHaveAttribute('open','');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا جمع الاختبار نتائج فحوص غير متزامنة:.*عدد النتائج المتوقّع والمشاهد.*حكم المشغّل وكيف نُقل الفشل إليه.*لم يُفحص/);
      await expect(field).not.toHaveValue(/QA-X|QA-Y|rejected|fulfilled/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: qa-evidence.md'}).press('Enter')]);
      const chunks:Uint8Array[]=[];for await(const chunk of await file.createReadStream())chunks.push(chunk);
      expect(Buffer.concat(chunks).toString('utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`a matching old value does not demonstrate an update transition (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/15#qa-proof-existing-record');
      const summary=page.locator('#qa-proof-existing-record');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open','');
      const example=page.getByRole('region',{name:'القيمة المطلوبة موجودة من قبل. هل فحصنا تغييرها فعلًا؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['QA-SAME','QA-DIFFERENT']);
      await expect(example).toContainText('قراءة نفس السجل بعده رجّعت الخميس');
      await expect(example).toContainText('ما اختبرنا انتقال الاثنين إلى الخميس');
      await expect(example).toContainText('الرد 200 لكن القراءة بعده من نفس المصدر والسجل ترجع الاثنين');
      await expect(example).toContainText('فحص التغيير يفشل رغم نجاح رمز الرد');
      await expect(example).toContainText('نجاح تلك الحالة لا يغطي مسار التغيير');
      await expect(example).toContainText('لا تشترط كتابة غير لازمة');
      await expect(example).toContainText('افتراضية وليست تشغيلًا لخدمة أو قاعدة بيانات');

      // Independent local comparison fixture, not a product API or persistence test.
      const initial={title:'عنوان تدريبي',day:'Monday'};
      const target='Thursday';
      const noOp=(row:{title:string,day:string})=>({...row});
      const apply=(row:{title:string,day:string})=>({...row,day:target});
      const check=(row:{title:string,day:string})=>row.title===initial.title&&row.day===target;
      expect(check(noOp({...initial,day:target}))).toBe(true);
      expect(check(noOp(initial))).toBe(false);
      expect(check(apply(initial))).toBe(true);
      expect(initial.day).toBe('Monday');

      const core=example.getByRole('link',{name:'راجع فحص تغيير حقل وبقاء الحقل الآخر'});
      await expect(core).toHaveAttribute('href','/learn/frontend-backend-integration#integration-field-update-check');
      await core.press('Enter');
      await expect(page.locator('#integration-field-update-check')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL('/learn/production/15#qa-proof-existing-record');
      // A scriptless history navigation may recreate the native disclosure
      // closed. Reopen the exact summary; do not claim it persisted.
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(example).toBeVisible();
      const link=example.getByRole('link',{name:'وثّق قيمة البداية والانتقال المطلوب في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const sheet=page.locator('#qa-evidence-worksheet');
      await expect(sheet).toBeFocused();
      const panel=sheet.locator('..');
      if(!javaScriptEnabled&&await panel.getAttribute('open')===null)await sheet.press('Enter');
      await expect(panel).toHaveAttribute('open','');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا كان الشرط تغيير قيمة سجل موجود:.*القيمة المقروءة قبل الطلب ومصدرها.*المستهدف المختلف.*حكم الانتقال والحقل الذي يجب أن يبقى.*لم يُنفّذ/);
      await expect(field).not.toHaveValue(/QA-SAME|QA-DIFFERENT|فحص التغيير يفشل/);
      await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: qa-evidence.md'}).press('Enter')]);
      const chunks:Uint8Array[]=[];for await(const chunk of await file.createReadStream())chunks.push(chunk);
      expect(Buffer.concat(chunks).toString('utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
