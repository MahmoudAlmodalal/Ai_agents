import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';
import { QA_CANCEL_RETRY_ID, TEST_EVIDENCE_WORKSHEET_ID } from '../src/lib/productionAnchors';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

test('without JavaScript the test-level exercise reveals each answer by keyboard', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const practice = page.getByRole('region', { name: 'أي اختبار يعطيك الدليل اللي بدك إياه؟' });
    await expect(practice.getByText('وضع القراءة:', { exact: true })).toBeVisible();
    await expect(practice.getByRole('radio')).toHaveCount(0);
    await expect(practice.getByRole('button', { name: 'تحقّق من اختياري' })).toHaveCount(0);
    const answers = [
      ['قاعدة الاسم', 'اختبار وحدة', 'يعزل الدالّة', 'رسالة الخطأ وصلت للمستخدم'],
      ['الحفظ الفعلي', 'اختبار تكامل', 'الخدمة وقاعدة البيانات مع بعض', 'القائمة تحدّثت لحالها'],
      ['النتيجة في المتصفح', 'اختبار من طرف لطرف', 'ما بيثبت إن القائمة تحدّثت', 'ما منستنتج من ظهوره لحاله إنه انحفظ عند الخادم'],
    ] as const;
    for (const [name, label, reasoning, scope] of answers) {
      const card = practice.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) });
      const summary = card.locator('summary');
      await expect(summary).toHaveAccessibleName(`اقرأ نوع الاختبار المناسب ${name}`);
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(summary.locator('..').locator('p')).toBeHidden();
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      const answer = summary.locator('..').locator('p');
      await expect(answer).toBeVisible();
      await expect(answer).toContainText(label);
      await expect(answer).toContainText(reasoning);
      await expect(answer).toContainText("شو لسه ما ثبت؟");
      await expect(answer).toContainText(scope);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the QA case index opens and returns by keyboard (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15');
      const navigation = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
      const targets = ['qa-proof-stubbed-response', 'qa-proof-retry', 'qa-proof-deadline', 'qa-proof-account-locale', 'qa-proof-expected-rejection', 'qa-proof-shared-resource-scope', 'qa-proof-early-absence', 'qa-proof-rejected-save-side-effect', 'qa-proof-blocked-setup', 'qa-proof-partial-journey', 'qa-proof-existing-record', 'qa-proof-filtered-record', 'qa-proof-pending-save', 'qa-proof-test-not-run', 'qa-proof-expected-failure', 'qa-proof-baseline-failures', 'qa-proof-unreached-assertion', 'qa-proof-missing-capture', 'qa-proof-keyboard-path', 'qa-proof-field-error-reader', 'qa-proof-touch-input', 'qa-proof-line-coverage', 'qa-proof-weakened-check', 'qa-proof-independent-expected', 'qa-proof-cancel-retry-pending', 'qa-proof-test-order', 'qa-proof-list-order', 'qa-proof-two-view-window', 'qa-proof-paged-list'];
      await expect(navigation.getByRole('link')).toHaveCount(targets.length);
      if (!javaScriptEnabled) await expect(navigation.getByRole('button', { name: 'طيّ الأمثلة المفتوحة' })).toHaveCount(0);
      const groups = [
        ['حدود السيناريو قبل الفحص', targets.slice(0, 4)],
        ['تفسير النتيجة أو الدليل الناقص', targets.slice(4, 18)],
        ['مراجعة طريقة الاختبار نفسها', targets.slice(18)],
      ] as const;
      for (const [label, ids] of groups) {
        const group = navigation.getByRole('region', { name: label, exact: true });
        expect(await group.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href')))).toEqual(ids.map(id => '#' + id));
      }
      for (const [position, target] of targets.entries()) {
        const jump = navigation.locator(`a[href="#${target}"]`);
        expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await jump.press('Enter');
        await expect(page).toHaveURL(`/learn/production/15#${target}`);
        const summary = page.locator(`summary#${target}`);
        await expect(summary).toBeFocused();
        const details = summary.locator('..');
        if (!javaScriptEnabled && !(await details.evaluate(element => (element as HTMLDetailsElement).open))) await summary.press('Enter');
        await expect(details).toHaveAttribute('open', '');
        if (target === 'qa-proof-missing-capture') {
          const baseline = details.getByRole('region', { name: 'الصورة المرجعية موجودة. هل شفنا نتيجة النسخة الحالية؟' });
          await expect(baseline).toContainText('التقاط النسخة الحالية ومقارنتها لم يُنفّذا');
          await expect(baseline).toContainText('مش نتيجة اختلاف بصري');
          await expect(baseline).toContainText('لا تنقل الصورة لعمود «المشاهَد»');
        }
        if (target === 'qa-proof-field-error-reader') {
          const example = details.getByRole('region', { name: 'الرسالتان صح. هل كل رابط بوصل للحقل الصح؟' });
          await expect(example).toContainText('رابط العنوان وصل إلى العنوان، ورابط الموعد وصل إلى الحقل الغلط');
          await expect(example).toContainText('الحقل اللي استقبل التركيز فعلًا');
          await expect(example).toContainText('إذا بقي الموعد وحده غير صالح');
          await expect(example).toContainText('مش نتيجة من نموذج حقيقي');
        }
        const back = details.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الاختبار' });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const backFragment = `#qa-index-entry-${target}`;
        await expect(back).toHaveAttribute('href', backFragment);
        await back.press('Enter');
        await expect(page).toHaveURL('/learn/production/15' + backFragment);
        await expect(jump).toBeFocused();
        await expect(jump).toBeInViewport();
        await expect(details).toHaveAttribute('open', '');
        if (position + 1 < targets.length) {
          await page.keyboard.press('Tab');
          await expect(navigation.locator(`a[href="#${targets[position + 1]}"]`)).toBeFocused();
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(page.locator('a.no-print[href^="#qa-index-entry-"]:visible')).toHaveCount(0);
    } finally {
      await context.close();
    }
  });
}

test('a rejected save checks side effects through an isolated positive control', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار', exact: true });
    await index.getByRole('link', { name: 'رفض صحيح بس انضاف إشعار', exact: true }).press('Enter');
    const summary = page.locator('#qa-proof-rejected-save-side-effect');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if ((await example.getAttribute('open')) === null) await summary.press('Enter');
    await expect(example).toContainText('عدم إنشاء سجل تحقق في المثال');
    await expect(example).toContainText('شرط عدم تجهيز إشعار فشل');
    await expect(example).toContainText('مش دليل إن حدّا استلم رسالة');
    await expect(example).toContainText('حالة ضابطة منفصلة');
    await expect(example).toContainText('ما شغّلنا خدمة أو أرسلنا رسالة');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق أثر الرفض', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if ((await panel.getAttribute('open')) === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/آثار الرفض خارج السجل.*هل التقطت الحالة الضابطة أثرًا مسموحًا.*لم يُفحص/);
    await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(field).not.toHaveValue(/شرط عدم تجهيز إشعار فشل/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the before-and-after QA example compares test identity and actual outcome rather than failure totals', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار', exact: true });
    await index.getByRole('link', { name: 'نفس العدد، بس حالات فشل مختلفة', exact: true }).press('Enter');
    const summary = page.locator('#qa-proof-baseline-failures');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if ((await example.getAttribute('open')) === null) await summary.press('Enter');
    await expect(example.getByText('CHECK-NAV', { exact: true }).locator('..')).toHaveAttribute('dir', 'ltr');
    await expect(example.getByText('CHECK-PRINT', { exact: true }).locator('..')).toHaveAttribute('dir', 'ltr');
    await expect(example.locator('dd').nth(0)).toContainText(/قبل التعديل: فشل.*النسخة المرشّحة: نجح/);
    await expect(example.locator('dd').nth(1)).toContainText(/قبل التعديل: نجح.*النسخة المرشّحة: فشل/);
    await expect(example).toContainText('الخطوة الأصلية ممكن ما انشغّلت عليها');
    await example.getByRole('link', { name: 'افتح قالب المقارنة لكل حالة اختبار', exact: true }).press('Enter');
    const worksheet = page.locator('#qa-evidence-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if ((await panel.getAttribute('open')) === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا قارنت نسختين: \[.*معرّف الحالة، نقطة التوقّف والنتيجة قبل التعديل وبعده، وما لم يُفحص/);
    await expect(field).not.toHaveValue(/CHECK-PRINT|CHECK-NAV/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the QA index folds its own cases without closing the worksheet or clearing practice', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/15#qa-evidence-example-index');
  const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار', exact: true });
  const collapse = index.getByRole('button', { name: 'طيّ الأمثلة المفتوحة', exact: true });
  await expect(collapse).toHaveAttribute('aria-disabled', 'true');
  const practice = page.getByRole('region', { name: 'أي اختبار يعطيك الدليل اللي بدك إياه؟' });
  const rule = practice.getByRole('group', { name: 'قاعدة الاسم', exact: true });
  const choice = rule.getByRole('radio', { name: 'اختبار وحدة' });
  await choice.press('Space');
  await expect(choice).toBeChecked();
  const sheet = page.locator('#qa-evidence-worksheet');
  await sheet.press('Enter');
  const sheetPanel = sheet.locator('..');
  await expect(sheetPanel).toHaveAttribute('open', '');
  const template = sheetPanel.getByRole('textbox', { name: 'قالب Markdown' });
  const original = await template.inputValue();

  for (const id of ['qa-proof-stubbed-response', 'qa-proof-keyboard-path']) {
    await index.locator(`a[href="#${id}"]`).press('Enter');
    const opened = page.locator(`summary#${id}`).locator('..');
    await expect(opened).toHaveAttribute('open', '');
    await opened.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الاختبار', exact: true }).press('Enter');
  }
  const openCases = practice.locator('details[open]:has(> summary[id^="qa-proof-"])');
  await expect(openCases).toHaveCount(2);
  expect((await collapse.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await collapse.press('Enter');
  await expect(collapse).toBeFocused();
  await expect(collapse).toHaveAttribute('aria-disabled', 'true');
  await expect(index.getByRole('status')).toContainText('انطوت أمثلة أدلة الاختبار فقط');
  await expect(openCases).toHaveCount(0);
  await expect(sheetPanel).toHaveAttribute('open', '');
  await expect(template).toHaveValue(original);
  await expect(choice).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(index.getByRole('link').first()).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(openCases).toHaveCount(1);
  await expect(index.getByRole('status')).toBeEmpty();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('early absence does not pass a no-write requirement before processing finishes', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار', exact: true });
    await index.getByRole('link', { name: 'القراءة المبكّرة ما لقت السجل', exact: true }).press('Enter');
    const summary = page.locator('summary#qa-proof-early-absence');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dd').nth(0)).toContainText('ما لقت سجلًا في لحظة الرصد');
    await expect(example.locator('dd').nth(1)).toContainText(/انتهاء معالجة نفس المحاولة.*شرط عدم إنشاء الواجب فشل/);
    await expect(example).toContainText('عدم الكتابة لم يتأكّد');
    await example.getByRole('link', { name: 'افتح قالب توثيق توقيت فحص عدم الكتابة', exact: true }).press('Enter');
    const sheet = page.locator('summary#qa-evidence-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/عدم الكتابة أثناء معالجة مؤجلة:.*دليل انتهاء المعالجة أو حدود النافذة.*لم يُفحص/);
    await expect(field).not.toHaveValue(/شرط عدم إنشاء الواجب فشل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the test-level exercise and blank worksheet link both ways (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15#test-level-title');
      const reading = page.getByRole('button', { name: 'وضع القراءة بدون تصحيح', exact: true });
      if (javaScriptEnabled) {
        await reading.press('Enter');
        await expect(reading).toHaveAttribute('aria-pressed', 'true');
      }
      let downloads = 0;
      page.on('download', () => downloads++);
      const jump = page.getByRole('link', { name: 'افتح قالب توثيق الاختبار بعد التمرين', exact: true });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      const summary = page.locator('#qa-evidence-worksheet');
      await expect(summary).toBeFocused();
      const panel = summary.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await summary.press('Enter');
      await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/الحالة: لم يُنفّذ/);
      const back = panel.getByRole('link', { name: 'ارجع لتمرين اختيار نوع الاختبار', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#test-level-title');
      await expect(page.locator('#test-level-title')).toBeFocused();
      if (javaScriptEnabled) await expect(reading).toHaveAttribute('aria-pressed', 'true');
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`a late older sort response is checked separately from the first correct display (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15#qa-proof-list-order');
      const summary = page.locator('#qa-proof-list-order');
      if (!javaScriptEnabled && await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
      const example = page.getByRole('region', { name: 'تغيّر الفرز صح، وبعدين وصل رد الخيار الأول', exact: true });
      await expect(example).toBeVisible();
      await expect(example.locator('bdi code')).toHaveText(['L-B → L-A', 'L-A → L-B', 'L-B → L-A']);
      await expect(example).toContainText('حتى لو ظل العدد اثنين');
      await expect(example).toContainText('بعد كل ردّ');
      await expect(example).toContainText('التخزين لم يُفحص');
      const link = example.getByRole('link', { name: 'افتح قالب تسجيل ترتيب الردّين', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      const worksheet = page.locator('#qa-evidence-worksheet');
      await expect(worksheet).toBeFocused();
      if (!javaScriptEnabled && await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
      const field = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toBeVisible();
      await expect(field).toHaveValue(/إذا وصل رد فرز أقدم بعد الرد الحالي:.*ترتيب إرسال الطلبين ووصولهما.*خيار الفرز الظاهر وتسلسل معرّفات الصفوف بعد كل رد.*لم يُفحص/);
      await expect(field).not.toHaveValue(/L-A|L-B/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        worksheet.locator('..').getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('qa-evidence.md');
      const blank = await field.inputValue();
      expect(await readFile(await download.path(), 'utf8')).toBe(blank);
      const back = worksheet.locator('..').getByRole('link', { name: 'ارجع لمثال نجاح ردّ الفرز القديم', exact: true });
      await expect(back).toHaveAccessibleDescription(/غير فحص رسالة خطأ فلتر قديم/);
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-sort-late-result');
      const title = example.getByRole('heading');
      await expect(title).toBeFocused();
      await expect(title).toBeInViewport();
      await link.press('Enter');
      await expect(worksheet).toBeFocused();
      await expect(field).toHaveValue(blank);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the live test-level feedback explains what a correct choice leaves unverified', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/15#test-level-title');
  const practice = page.getByRole('region', { name: 'أي اختبار يعطيك الدليل اللي بدك إياه؟' });
  const examples = [
    ['قاعدة الاسم', 'اختبار وحدة', /طلب الحفظ المرفوض ما كتب سجلًا/],
    ['الحفظ الفعلي', 'اختبار تكامل', /ما بتثبت إن القائمة تحدّثت/],
    ['النتيجة في المتصفح', 'اختبار من طرف لطرف', /ما منستنتج من ظهوره لحاله إنه انحفظ عند الخادم/],
  ] as const;
  for (const [name, answer, scope] of examples) {
    const group = practice.getByRole('group', { name, exact: true });
    const form = group.locator('..');
    const status = form.getByRole('status');
    const choiceGroup = practice.getByRole('radiogroup', { name: `نوع الاختبار: ${name}`, exact: true });
    const check = practice.getByRole('button', { name: `تحقّق من اختياري ${name}`, exact: true });
    await expect(check).toBeDisabled();
    await expect(check).toHaveAccessibleDescription(await group.locator('p').textContent() ?? '');
    await expect(choiceGroup).toHaveAccessibleDescription(await group.locator('p').textContent() ?? '');
    await expect(choiceGroup.getByRole('radio')).toHaveCount(3);
    expect((await check.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(status).toBeEmpty();
    await choiceGroup.getByRole('radio', { name: answer, exact: true }).press('Space');
    await expect(status).toBeEmpty();
    await check.press('Enter');
    await expect(check).toBeFocused();
    await expect(status).toContainText('اختيار مناسب');
    await expect(status).toContainText('شو لسه ما ثبت؟');
    await expect(status).toContainText(scope);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`QA cancel and retry checks intermediate state independently of final download count (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15');
      const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار' });
      const jump = index.getByRole('link', { name: 'إلغاء تجهيز ملف وإعادته قبل نهاية الطلب القديم', exact: true });
      await expect(jump).toHaveAttribute('href', '#' + QA_CANCEL_RETRY_ID);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#' + QA_CANCEL_RETRY_ID);
      const summary = page.locator('#' + QA_CANCEL_RETRY_ID);
      await expect(summary).toBeFocused();
      const details = summary.locator('..');
      if (!(await details.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      await expect(details).toContainText('اسم الملف لحاله ما بيميز المحاولتين');
      await expect(details).toContainText('عدد الطلبات النهائي طابق، لكن حالة التجهيز خلال الانتظار فشلت');
      await expect(details).toContainText('شرط الإلغاء فشل بسبب طلب التنزيل المكرّر');
      await expect(details).toContainText('عدد الطلبات مش دليل إن المتصفح حفظ الملفات بالفعل');
      await expect(details).toContainText('بدل انتظار رقم ثابت من الثواني');
      await expect(details).toContainText('الحالتان لسه لم تُنفّذا');
      await expect(details).toContainText('نتائج افتراضية للشرح، مش نتيجة تشغيل لمشروعك');
      await expect(details.getByRole('link', { name: 'قارن مع رد اقتراح الذكاء بعد الإلغاء' })).toHaveAttribute('href', '/learn/production/16#draft-case-cancelled');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await details.screenshot({ path: testInfo.outputPath('qa-cancel-retry-320.png') });
      const worksheetJump = details.getByRole('link', { name: 'وثّق ترتيب الإلغاء والإعادة في قالب الاختبار' });
      expect((await worksheetJump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheetJump.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#' + TEST_EVIDENCE_WORKSHEET_ID);
      const worksheetTitle = page.locator('#' + TEST_EVIDENCE_WORKSHEET_ID);
      await expect(worksheetTitle).toBeFocused();
      const worksheet = worksheetTitle.locator('..');
      if (!(await worksheet.evaluate(node => (node as HTMLDetailsElement).open))) await worksheetTitle.press('Enter');
      await expect(worksheet.getByRole('link', { name: 'راجع مثال الإلغاء ثم إعادة التجهيز' })).toHaveAttribute('href', '#' + QA_CANCEL_RETRY_ID);
      const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(PRODUCTION_WORKSHEET_TEXT[15]);
      expect(await source.inputValue()).toContain('معرّفا المحاولتين، ترتيب الإلغاء واكتمال الردين');
      expect(await source.inputValue()).toContain('حالة التجهيز المتوقّعة والمشاهَدة بعد كل حدث');
      expect(await source.inputValue()).not.toContain('عدد الطلبات النهائي طابق');
      await context.setOffline(true);
      const download = worksheet.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' });
      const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
      expect(file.suggestedFilename()).toBe('qa-evidence.md');
      expect(await readFile((await file.path())!, 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[15]);
    } finally { await context.close(); }
  });
}

test('QA related references pause offline while the temporary choices and native worksheet remain usable',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/production/15#qa-proof-stubbed-response');
  const practice=page.getByRole('region',{name:'أي اختبار يعطيك الدليل اللي بدك إياه؟',exact:true});
  const choices=practice.getByRole('radiogroup',{name:'نوع الاختبار: قاعدة الاسم',exact:true});
  await choices.getByRole('radio',{name:'اختبار وحدة',exact:true}).press('Space');
  const check=practice.getByRole('button',{name:'تحقّق من اختياري قاعدة الاسم',exact:true});
  await check.press('Enter');
  const status=check.locator('..').getByRole('status');
  await expect(status).toContainText('اختيار مناسب');
  const summary=practice.locator('#qa-proof-stubbed-response');
  if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
  const refs=[
    [practice.getByRole('link',{name:'ارجع لمحاكاة الصف المؤقت والتأكيد',exact:true}),'/learn/production/14#save-preview-title'],
    [practice.getByRole('link',{name:'افتح تعريف الردّ التمثيلي',exact:true}),'/glossary#term-test-stub'],
  ] as const;
  const allReferences=practice.locator('a[data-qa-related]');
  await expect(allReferences).toHaveCount(17);
  const destinations=await allReferences.evaluateAll(links=>links.map(link=>link.getAttribute('href')));
  expect(new Set(destinations).size).toBe(17);
  expect(destinations.every(href=>href?.startsWith('/'))).toBe(true);
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await expect(practice.locator('a[data-qa-related][aria-disabled="true"]:not([href])')).toHaveCount(17);
  for(const [reference] of refs){
    await expect(reference).toHaveAttribute('aria-disabled','true',{timeout:1500});
    expect(await reference.getAttribute('href')).toBeNull();
    await reference.press('Enter');
    await expect(reference).toBeFocused();
    await expect(page).toHaveURL('/learn/production/15#qa-proof-stubbed-response');
    await expect(status).toContainText('اختيار مناسب');
  }
  await expect(practice.getByRole('link',{name:'افتح قالب توثيق الاختبار بعد التمرين',exact:true})).toHaveAttribute('href','#'+TEST_EVIDENCE_WORKSHEET_ID);
  await expect(practice.locator('#qa-reference-status')).toContainText('بدون اتصال');
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  for(const [reference,destination] of refs)await expect(reference).toHaveAttribute('href',destination);
  await expect(practice.locator('a[data-qa-related][href]:not([aria-disabled])')).toHaveCount(17);
  expect(await allReferences.evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(destinations);
  await expect(refs[1][0]).toBeFocused();
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('QA related reference Back restores checked and unchecked answers, reading mode and exact opener; fresh lesson clears',async({page})=>{
  const route='/learn/production/15#qa-proof-stubbed-response';
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const practice=page.getByRole('region',{name:'أي اختبار يعطيك الدليل اللي بدك إياه؟',exact:true});
  const rule=practice.getByRole('radiogroup',{name:'نوع الاختبار: قاعدة الاسم',exact:true});
  const save=practice.getByRole('radiogroup',{name:'نوع الاختبار: الحفظ الفعلي',exact:true});
  const ruleCheck=practice.getByRole('button',{name:'تحقّق من اختياري قاعدة الاسم',exact:true});
  const saveCheck=practice.getByRole('button',{name:'تحقّق من اختياري الحفظ الفعلي',exact:true});
  await rule.getByRole('radio',{name:'اختبار تكامل',exact:true}).press('Space');
  await ruleCheck.press('Enter');
  await save.getByRole('radio',{name:'اختبار تكامل',exact:true}).press('Space');
  const ruleFeedback=ruleCheck.locator('..').getByRole('status');
  const saveFeedback=saveCheck.locator('..').getByRole('status');
  await expect(ruleFeedback).toContainText('الأنسب لهدف الحالة');
  await expect(saveFeedback).toBeEmpty();
  const summary=practice.locator('#qa-proof-stubbed-response');
  if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
  const other=practice.locator('#qa-proof-retry');
  if(await other.locator('..').getAttribute('open')===null)await other.press('Enter');
  const link=practice.getByRole('link',{name:'افتح تعريف الردّ التمثيلي',exact:true});
  await link.press('Enter');
  await expect(page).toHaveURL('/glossary#term-test-stub');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(link).toBeFocused();
  await expect(other.locator('..')).toHaveAttribute('open','');
  await expect(rule.getByRole('radio',{name:'اختبار تكامل',exact:true})).toBeChecked();
  await expect(ruleFeedback).toContainText('الأنسب لهدف الحالة');
  await expect(save.getByRole('radio',{name:'اختبار تكامل',exact:true})).toBeChecked();
  await expect(saveFeedback).toBeEmpty();
  const mode=practice.getByRole('button',{name:'وضع القراءة بدون تصحيح',exact:true});
  await mode.press('Enter');
  const read=practice.getByRole('article').filter({has:page.getByRole('heading',{name:'الحفظ الفعلي',exact:true})}).locator('summary');
  await read.press('Enter');
  const simulation=practice.getByRole('link',{name:'ارجع لمحاكاة الصف المؤقت والتأكيد',exact:true});
  await simulation.press('Enter');
  await expect(page).toHaveURL('/learn/production/14#save-preview-title');
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(simulation).toBeFocused();
  await expect(mode).toHaveAttribute('aria-pressed','true');
  await expect(read.locator('..')).toHaveAttribute('open','');
  await mode.press('Enter');
  await expect(ruleFeedback).toContainText('الأنسب لهدف الحالة');
  await expect(saveFeedback).toBeEmpty();
  await simulation.press('Enter');
  await expect(page).toHaveURL('/learn/production/14#save-preview-title');
  const fresh=page.locator('a[data-save-preview-related="/learn/production/15#'+TEST_EVIDENCE_WORKSHEET_ID+'"]');
  const enclosing=fresh.locator('xpath=ancestor::details[1]');
  if(await enclosing.getAttribute('open')===null)await enclosing.locator(':scope > summary').press('Enter');
  await fresh.press('Enter');
  await expect(page).toHaveURL('/learn/production/15#'+TEST_EVIDENCE_WORKSHEET_ID);
  await expect(ruleCheck).toBeDisabled();
  await expect(saveCheck).toBeDisabled();
  await expect(ruleFeedback).toBeEmpty();
  await page.reload();
  await expect(ruleCheck).toBeDisabled();
  await expect(saveCheck).toBeDisabled();
  await expect(ruleFeedback).toBeEmpty();
});


test('QA written references remain native before scripts, with the exact distinct destinations',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto('/learn/production/15#qa-proof-stubbed-response');
    const practice=page.getByRole('region',{name:'أي اختبار يعطيك الدليل اللي بدك إياه؟',exact:true});
    const references=practice.locator('a[data-qa-related]');
    await expect(references).toHaveCount(17);
    const destinations=await references.evaluateAll(links=>links.map(link=>link.getAttribute('href')));
    expect(new Set(destinations).size).toBe(17);
    expect(await references.evaluateAll(links=>links.every(link=>link.getAttribute('href')===link.getAttribute('data-qa-related')&&!link.hasAttribute('aria-disabled')))).toBe(true);
    const summary=practice.locator('#qa-proof-stubbed-response');
    if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
    await practice.getByRole('link',{name:'افتح تعريف الردّ التمثيلي',exact:true}).press('Enter');
    await expect(page).toHaveURL('/glossary#term-test-stub');
    await expect(page.locator('#term-test-stub')).toBeFocused();
  }finally{await context.close();}
});

for (const javaScriptEnabled of [true, false]) {
  test(`two-view QA deadline and observation window remain separate with scripts ${javaScriptEnabled}`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15#qa-evidence-example-index');
      const index = page.getByRole('navigation', { name: 'أمثلة أدلة الاختبار', exact: true });
      const jump = index.getByRole('link', { name: 'واجهتان التزمتا بالمهلة ثم وصل إصدار قديم', exact: true });
      await jump.press('Enter');
      const summary = page.locator('summary#qa-proof-two-view-window');
      await expect(summary).toBeFocused();
      const example = summary.locator('..');
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await summary.press('Enter');
      await expect(example).toHaveAttribute('open', '');
      await expect(example.locator('dt')).toHaveText(['+2 ث و+4 ث: أول ظهور صحيح', '+8 ث: إصدار قديم وصل للمسؤول', 'حالة ضابطة منفصلة: إصدار أحدث مسموح']);
      await expect(example.locator('dd').nth(0)).toContainText('عند +6 ث، القائمتان تعرضان 2؛ شرط مهلة التحديث نجح');
      await expect(example.locator('dd').nth(1)).toContainText('عند +10 ث، الأولى تعرض 2 والثانية 1. شرط عدم الرجوع فشل رغم نجاح المهلة');
      await expect(example.locator('dd').nth(2)).toContainText('تعرض القائمتان 3 ضمن 6 ثوانٍ من قبول التحديث الجديد');
      await expect(example.locator('dd').nth(2)).toContainText('نتيجة تشغيل الحالة الضابطة لم تُنفّذ');
      await expect(example).toContainText('نافذة محدودة لا تثبت الثبات للأبد');
      await expect(example).toContainText('لا تعتبر شرط عدم الرجوع ناجحًا');
      const back = example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الاختبار' });
      await back.press('Enter');
      await expect(jump).toBeFocused();
      await jump.press('Enter');
      const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق مهلة الواجهات والإصدار المتأخر' });
      expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheetLink.press('Enter');
      const sheet = page.locator('summary#qa-evidence-worksheet');
      await expect(sheet).toBeFocused();
      const panel = sheet.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await sheet.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/مهلة كل واجهة ونافذة الرصد.*حكم المهلة وعدم الرجوع منفصلين.*إصدار أحدث معتمد أو لم يُفحص/);
      await expect(field).toHaveValue(/الحالة: لم يُنفّذ/);
      await expect(field).not.toHaveValue(/CAM-T1|\+8 ث|\+10 ث/);
      const [file] = await Promise.all([page.waitForEvent('download'), panel.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter')]);
      expect(await readFile(await file.path(), 'utf8')).toBe(await field.inputValue());
      await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}
