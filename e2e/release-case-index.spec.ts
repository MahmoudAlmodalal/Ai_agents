import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

for (const javaScriptEnabled of [true, false]) {
  test(`release cases are discoverable and return to the index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18');
      const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
      const groups = [
        ['أي نسخة أو إعداد فحصت؟', 5, 'release-changed-config'],
        ['مين جرّب رحلة الحفظ، وكيف؟', 4, 'release-keyboard-save'],
        ['شو ثبت عن التقرير أو التصدير؟', 9, 'release-report-missing-interval'],
        ['لو وقفنا الإصدار، شو بضل وشو برجع؟', 6, 'release-restore-missing-write'],
      ] as const;
      await expect(index.getByRole('region')).toHaveCount(groups.length);
      for (const [name, count, sample] of groups) {
        const group = index.getByRole('region', { name, exact: true });
        await expect(group.getByRole('link')).toHaveCount(count);
        await expect(group.locator(`a[href="#${sample}"]`)).toBeVisible();
      }
      const links = index.getByRole('link');
      await expect(links).toHaveCount(24);
      expect(new Set(await links.evaluateAll(items => items.map(link => link.getAttribute('href')))).size).toBe(24);
      const entries = await links.all();
      for (const [position, link] of entries.entries()) {
        const fragment = (await link.getAttribute('href'))!;
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/learn/production/18' + fragment);
        const answer = page.locator('summary' + fragment);
        await expect(answer).toBeFocused();
        const details = answer.locator('..');
        if (!javaScriptEnabled && !(await details.evaluate(el => (el as HTMLDetailsElement).open))) await answer.press('Enter');
        const back = details.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الإصدار', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL('/learn/production/18#release-index-link-' + fragment.slice(1));
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect(details).toHaveAttribute('open', '');
        const next = entries[position + 1];
        if (next) {
          await page.keyboard.press('Tab');
          await expect(next).toBeFocused();
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('the release worksheet records keyboard and mouse checks separately', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-keyboard-save');
    const summary = page.locator('#release-keyboard-save');
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('رحلة الماوس نجحت في المثال');
    await expect(example).toContainText('رحلة الكيبورد فشلت عند زر التأكيد');
    await expect(example).toContainText('الوصول للزر نجح');
    await expect(example).toContainText('التفعيل والحفظ لم يُفحصا');
    await expect(example).toContainText('اترك قرارها معلّق لحد ما تعيد الفحص');
    await expect(example).toContainText('أجّل نشر التغيير');
    await example.getByRole('link', { name: 'افتح قالب توثيق فحص الكيبورد' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/طرق التفاعل المطلوبة.*آخر خطوة جُرّبت.*لم يُفحص/);
    await expect(template).toHaveValue(/نتيجة الوصول للزر، نتيجة تفعيله، ودليل الحفظ/);
    await expect(template).not.toHaveValue(/رحلة الكيبورد فشلت/);
  } finally {
    await context.close();
  }
});

test('a successful app startup on restored data does not prove every acknowledged save returned', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'نسخة احتياطية لا تشمل حفظًا أحدث' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-restore-missing-write');
    const summary = page.locator('#release-restore-missing-write');
    const casePanel = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await casePanel.getAttribute('open') === null) await summary.press('Enter');
    await expect(casePanel).toContainText('ظهر الأول');
    await expect(casePanel).toContainText('ما رجّعت سجلًا');
    await expect(casePanel).toContainText('خطة الرجوع بهاي النسخة وحدها ما حقّقت الشرط');
    await expect(casePanel).toContainText('مش نتيجة استعادة فعلية');
    await casePanel.getByRole('link', { name: 'افتح قالب توثيق حدود الاستعادة' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/الاستعادة جزءًا من خطة الرجوع:.*دليل السجلات قبلها وبعدها، ما عاد فعليًا/);
    await expect(field).not.toHaveValue(/A-10[12]/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await casePanel.getByRole('link', { name: 'راجع مثال قياس هدف الاستعادة' }).press('Enter');
    await expect(page).toHaveURL('/learn/project-operations-runbook#restore-drill-title');
    await expect(page.getByRole('heading', { name: 'مثال محلول: هل تنجح الاستعادة ضمن الهدف؟' })).toBeVisible();
  } finally {
    await context.close();
  }
});

test('reading an old value after rollback does not satisfy the latest confirmed edit', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'قراءة تعديل جديد بعد الرجوع' }).press('Enter');
    const summary = page.locator('#release-rollback-new-write');
    const example = summary.locator('..');
    await expect(page).toHaveURL('/learn/production/18#release-rollback-new-write');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('HW-72');
    await expect(example).toContainText('المفروض يظل الموعد ١٢ يونيو، لكن النسخة القديمة عرضت ١٠ يونيو');
    await expect(example).toContainText('مش إن التعديل انحذف من قاعدة البيانات');
    const writing = example.getByRole('region', { name: 'القراءة بعد الرجوع نجحت. هل حفظنا تعديلًا جديدًا؟', exact: true });
    await expect(writing).toBeVisible();
    await expect(writing).toContainText('قراءة القيمة السابقة بعد الرجوع: نجحت');
    await expect(writing).toContainText('بقاء التعديل الجديد بعد الحفظ: فشل في المثال');
    await expect(writing).toContainText('الكتابة خارج النطاق');
    await expect(writing).toContainText('مثال افتراضي مختلف');
    const pending = example.getByText('وإذا طلب الحفظ انرسل قبل بدء وضع القراءة فقط؟', { exact: true });
    await pending.press('Enter');
    await expect(pending.locator('..')).toContainText('طلب جديد: رُفض');
    await expect(pending.locator('..')).toContainText('الطلب اللي سبق التحويل: نتيجته غير مؤكّدة');
    await expect(pending.locator('..')).toContainText('فحص الطلب الأول لم يُنفّذ');
    await example.getByRole('link', { name: 'افتح قالب فحص التعديل بعد الرجوع' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/قراءة تعديل جديد بعد الرجوع:.*نسخة الكتابة ونسخة القراءة.*لم يُفحص/);
    await expect(field).toHaveValue(/كتابة بعد الرجوع.*نتيجة قراءة القيمة السابقة.*القراءة المستقلة لنفس السجل.*لا ينطبق/);
    await expect(field).toHaveValue(/إذا كان في طلب حفظ معلّق وقت الرجوع:.*السياسة المعتمدة.*نتيجة الطلبات الجديدة/);
    await expect(field).not.toHaveValue(/HW-72|١[٠٢] يونيو|رجّعت الثلاثاء/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a release candidate with a changed confirmation button does not inherit the earlier pass', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-observed-build');
    const summary = page.locator('#release-observed-build');
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    await expect(example).toContainText('ولو فحصنا B فعلًا، وبعدها تغيّر زر التأكيد؟');
    await expect(example).toContainText('سجّل فحص الرحلة المعدّلة على C «لم يُفحص بعد»');
    await expect(example).toContainText('لا تعتبر C فاشلة قبل تجربتها');
    await example.getByRole('link', { name: 'افتح قالب توثيق النسخة المشاهَدة' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
    await expect(page.locator('#release-decision-worksheet')).toBeFocused();
    const worksheet = page.locator('#release-decision-worksheet').locator('..');
    if (await worksheet.getAttribute('open') === null) await page.locator('#release-decision-worksheet').press('Enter');
    const review = worksheet.getByRole('link', { name: 'راجع مثال النسخة اللي فحصتها فعلًا' });
    expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await review.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-observed-build');
    await expect(summary).toBeFocused();
    await expect(example).toHaveAttribute('open', '');
    await expect(worksheet).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a queued report is not ready and a late result does not satisfy the release deadline', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'قبول الطلب مش جاهزية التقرير' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-report-queued');
    const summary = page.locator('#release-report-queued');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('202 Accepted');
    await expect(example).toContainText('الطلب مقبول؛ جاهزية الملف لم تُفحص');
    await expect(example).toContainText('عند ٣٠ ثانية وظهر بعد ٤٥');
    await expect(example).toContainText('شرط الـ٣٠ ثانية فشل');
    await expect(example).toContainText('ما شغّلنا تصديرًا حقيقيًا');
    const pair = example.getByText('طلبنا تقريرين بلغتين، والثاني جهز أولًا. لأي طلب هذا الملف؟', { exact: true });
    const pairDetails = pair.locator('..');
    await expect(pairDetails.getByText(/اربط الملف العربي بالطلب الثاني/)).toBeHidden();
    expect((await pair.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await pair.press('Enter');
    await expect(pair).toBeFocused();
    await expect(pairDetails).toContainText('لغة كل تقرير بتتثبّت وقت طلبه');
    await expect(pairDetails.getByText(/اربط الملف العربي بالطلب الثاني/)).toBeVisible();
    await expect(pairDetails).toContainText('ظهور العربي ما بيعني إن الإنجليزي جهز أو فشل');
    await expect(pairDetails).toContainText('قِس مهلة كل طلب من لحظة إرساله');
    await example.getByRole('link', { name: 'افتح قالب توثيق جاهزية التقرير' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    await expect(worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(PRODUCTION_WORKSHEET_TEXT[18]);
    await example.getByRole('link', { name: 'راجع فحص محتوى PDF بعد التنزيل' }).press('Enter');
    await expect(page.locator('#release-pdf-locale')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('release evidence is tied to tested configuration even on the same code revision', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'نفس الكود بإعدادات مختلفة' }).press('Enter');
    const summary = page.locator('#release-changed-config');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (!await example.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
    await expect(example).toContainText('النتيجة الأولى تخص الكود مع الإعداد القديم');
    await expect(example.locator('bdi[dir="ltr"]')).toContainText(['09:00 UTC+02:00', '07:00 UTC']);
    await expect(example).toContainText('اقرأ وقت إنشاء التقرير نفسه');
    await expect(example).toContainText('الفحص المقترح لم يُنفّذ');
    await expect(example).toContainText('احتفظ بنتيجة العد للدالة فقط');
    await expect(example).toContainText('ما يقرأ الوقت أو إعداد المنطقة بشكل مباشر أو عبر خدمة ثانية');
    await expect(example).toContainText('سجّل الاعتماد «غير مؤكّد»');
    await example.getByRole('link', { name: 'افتح قالب توثيق الإعداد الذي جُرّب' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (!await panel.evaluate((element: HTMLDetailsElement) => element.open)) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/إذا تغيّر إعداد التشغيل.*ما فُحص قبل التغيير وبعده.*لم يُفحص/);
    await expect(template).toHaveValue(/ما بقي ثابتًا، سبب عدم اعتماده على الإعداد أو غير مؤكّد، وحدود استخدام النتيجة/);
    await expect(template).not.toHaveValue(/UTC\+02:00|07:00|اختبار وحدة عدّ/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync((await download.path())!, 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('sequential saves do not meet an overlapping-save release requirement', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'الحفظ بالتتابع مش الحفظ بالتزامن' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-overlapping-saves');
    const summary = page.locator('#release-overlapping-saves');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('الحفظ المتتابع نجح في المثال. الحفظ المتزامن لم يُفحص');
    await expect(example).toContainText('تداخل أوقات معالجة الطلبات');
    await expect(example).toContainText('اقرأ كل واجب تحت حسابه');
    await expect(example).toContainText('الفحص المقترح لم يُنفّذ');
    const timing = example.getByRole('region', { name: 'ثلاثة طلبات تداخلت جزئيًا. هل كانت الثلاثة شغّالة مع بعض؟' });
    await expect(timing.locator('dl dd bdi')).toHaveText(['0–80 ms', '40–100 ms', '80–130 ms']);
    await expect(timing).toContainText('أعلى عدد شغّال سويًا كان اثنين، مش ثلاثة');
    await expect(timing).toContainText('التداخل غير مؤكّد');
    await example.getByRole('link', { name: 'افتح قالب توثيق الحفظ المتزامن' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/إذا التزامن شرط للإصدار: \[العدد المطلوب، دليل تداخل الطلبات، نتيجة قراءة كل سجل بعد الحفظ \/ لم يُفحص \/ لا ينطبق\]/);
    await expect(template).toHaveValue(/مصدر الوقت ودقّته، أعلى عدد جارٍ سويًا أو غير مؤكّد/);
    await expect(template).not.toHaveValue(/الخمسة ظهروا|خمس حسابات اختبار|0–80 ms|80–130 ms/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a save on a mixed rollout identifies both versions, not the planned pair', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-observed-build');
    const summary = page.locator('#release-observed-build');
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const pair = example.getByRole('region', { name: 'ولو الواجهة والخدمة إلهم نسختان منفصلتان؟' });
    await expect(pair.locator('bdi[dir="ltr"]')).toHaveText(['UI-2', 'API-1', 'UI-2', 'API-2']);
    await expect(pair).toContainText('دليل مرتبط بطلب الحفظ نفسه');
    await expect(pair).toContainText('فهاي التركيبة لم تُفحص بعد');
    await expect(pair).toContainText('سجّلها «غير مؤكّدة»');
    await example.getByRole('link', { name: 'افتح قالب توثيق النسخة المشاهَدة' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/نسخة الواجهة ونسخة الخدمة المشاهَدتان ودليل كل واحدة، التركيبة المطلوبة/);
    await expect(field).toHaveValue(/البيئة المقصودة ووقت الاختبار:\n- البيئة التي استقبلت طلب الاختبار فعلًا: \[اسم بيئة أو معرّف غير حسّاس \/ غير مؤكّدة \/ لم يُفحص\]/);
    await expect(field).toHaveValue(/دليل ربط نفس الطلب بالبيئة: \[مرجع مسموح بمشاركته، بدون أسرار؛ فتح صفحة الواجهة وحده لا يثبت بيئة الخدمة\]/);
    await expect(field).not.toHaveValue(/UI-2|API-[12]/);
    await context.setOffline(true);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('release evidence separates a manual success from the scheduled trigger and result', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    const route = '/learn/production/18';
    await page.goto(route + '#release-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'التشغيل اليدوي مش فحصًا للجدولة', exact: true }).press('Enter');
    await expect(page).toHaveURL(route + '#release-scheduled-report');
    const summary = page.locator('summary#release-scheduled-report');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    for (const text of [
      'التوليد اليدوي نجح في المثال',
      'التشغيل المجدول لم يُفحص',
      'الموعد والمنطقة الزمنية ونافذة الانتظار',
      'اربطه بتقرير جديد قابل للفتح لنفس الفترة',
      'إذا توقّفت قبل نهاية النافذة، سجّل «الفحص لم يكتمل»',
      'مصدر التشغيل غير مؤكّد',
      'مش تجربة شغّلناها',
    ]) await expect(example).toContainText(text);
    await example.getByRole('link', { name: 'افتح قالب توثيق الجدولة', exact: true }).press('Enter');
    const worksheet = page.locator('summary#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/عند اشتراط تشغيل مجدول:.*الموعد والمنطقة الزمنية والمهلة، مصدر التشغيل.*اليدوي والتلقائي/);
    await expect(source).not.toHaveValue(/التوليد اليدوي نجح في المثال/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync(await file.path(), 'utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a save from a populated list does not cover required first use from an empty account', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-case-index');
    await page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' })
      .getByRole('link', { name: 'أول حفظ من قائمة فارغة', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-first-save');
    const heading = page.locator('#release-first-save');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    await expect(example).toContainText('أول حفظ من قائمة فارغة لم يُفحص');
    await expect(example).toContainText('القائمة اللي فرغت بسبب فلتر مش نفس حالة حساب ما عنده واجبات');
    await expect(example).toContainText('من غير ما تمسح بيانات حساب موجود');
    await expect(example).toContainText('الفحص المقترح لم يُنفّذ');
    await example.getByRole('link', { name: 'افتح قالب توثيق حالة أول حفظ' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا كان أول حفظ شرطًا:.*حالة القائمة قبل الإضافة ومصدر التأكّد/u);
    await expect(field).not.toHaveValue(/الحفظ من قائمة فيها واجبات نجح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`a rebuilt artifact needs its own evidence even with the same source (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/18';
      await page.goto(route);
      const nav = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
      await nav.getByRole('link', { name: 'نفس الكود، بس حزمة بناء ثانية' }).press('Enter');
      await expect(page).toHaveURL(route + '#release-rebuilt-package');
      const example = page.locator('summary#release-rebuilt-package');
      await expect(example).toBeFocused();
      const answer = example.locator('..');
      if (!javaScriptEnabled && await answer.getAttribute('open') === null) await example.press('Enter');
      await expect(answer.locator(':scope > p bdi')).toHaveText(['BUILD-41', 'BUILD-42']);
      const provenance = answer.getByRole('region', { name: 'الحزمة إلها بيان مصدر بناء موقّع. هل صارت جاهزة للنشر؟' });
      await expect(provenance.locator('bdi')).toHaveText(['training/app', 'release.yml', 'artifact attestation', 'training/sandbox']);
      await expect(provenance).toContainText('لا تشغّلها اعتمادًا على التطابق وحده');
      await expect(provenance).toContainText('شرط المصدر لم يتحقّق');
      await expect(provenance).toContainText('فحص الحفظ والثغرات وقرار الموافقة على النشر أدلة منفصلة');
      await expect(provenance).toContainText('مصدر الحزمة غير مؤكّد');
      await expect(provenance).toContainText('ما أنشأنا توقيعًا أو تحقّقنا من حزمة حقيقية');
      await expect(provenance.getByRole('link', { name: 'مرجع GitHub لبيانات مصدر البناء' })).toHaveAttribute('href', 'https://docs.github.com/en/actions/concepts/security/artifact-attestations');
      const provenanceLink = provenance.getByRole('link', { name: 'افتح قالب توثيق مصدر الحزمة وبوابة الإصدار' });
      expect((await provenanceLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(provenanceLink).toHaveAttribute('href', '#release-decision-worksheet');
      const image = answer.getByRole('region',{name:'اسم صورة الحاوية نفسه. هل النسخة اللي رح تنزل هي اللي فحصناها؟',exact:true});
      await expect(image.locator('bdi[dir="ltr"]')).toHaveText(['training-app:demo','linux/amd64']);
      await expect(image).toContainText('لا تتغيّر فقط لأن الوسم اتغيّر');
      await expect(image).toContainText('ما شغّلنا حاوية جديدة');
      await expect(image).toContainText('معرّف إعداد الصورة المحلي وبصمة فهرس متعدد المنصات');
      await expect(image).toContainText('المقارنة «غير محسومة»');
      await expect(image).toContainText('ما صار جلب صور أو تغيير وسوم');
      const imageLink=image.getByRole('link',{name:'افتح قالب توثيق هوية صورة الحاوية'});
      expect((await imageLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(imageLink).toHaveAttribute('href','#release-decision-worksheet');
      await expect(answer).toContainText('ما بيثبت إن سلوك الحفظ تغيّر');
      await expect(answer).toContainText('اختلاف إعدادات البيئة أو الصلاحيات يحتاج دليلًا منفصلًا');
      await expect(answer).toContainText('ما صار بناء أو نشر فعلي في المثال');
      const jump = answer.getByRole('link', { name: 'افتح قالب توثيق حزمة البناء الفعلية' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await imageLink.press('Enter');
      await expect(page).toHaveURL(route + '#release-decision-worksheet');
      await page.goBack();
      await expect(page).toHaveURL(route + '#release-rebuilt-package');
      await expect(answer).toHaveAttribute('open', '');
      await jump.press('Enter');
      await expect(page).toHaveURL(route + '#release-decision-worksheet');
      const sheet = page.locator('summary#release-decision-worksheet');
      await expect(sheet).toBeFocused();
      const panel = sheet.locator('..');
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await sheet.press('Enter');
      const draft = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(draft).toHaveValue(/إذا أُعيد البناء من نفس الكود:.*بصمة الحزمة المفحوصة والحزمة المرشّحة.*لم يُنفّذ/);
      await expect(draft).toHaveValue(/إذا كانت سياسة الإصدار تطلب بيان مصدر بناء موقّعًا:.*المصدر ومسار البناء والنسخة المطلوبة.*دليل تحقق التوقيع وهوية المصدِر وتطابق الحزمة.*نتائج الاختبارات والموافقة منفصلة/);
      await expect(draft).not.toHaveValue(/training\/(app|sandbox)|release.yml/);
      await expect(draft).not.toHaveValue(/BUILD-4[12]/);
      await expect(draft).toHaveValue(/إذا استخدم الإصدار صورة حاوية:.*نوع البصمة والمنصة.*بصمة الصورة المفحوصة والمرشّحة.*دليل هوية الصورة التي اشتغلت فعلًا أو غير مؤكّد/);
      await expect(draft).not.toHaveValue(/training-app:demo|linux\/amd64/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
      ]);
      expect(readFileSync(await download.path(), 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[18]);
      await page.goBack();
      await expect(page).toHaveURL(route + '#release-rebuilt-package');
      await expect(answer).toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('passing checks on a new candidate do not carry over an older release approval', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 780 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-observed-build');
    const summary = page.locator('#release-observed-build');
    await summary.press('Enter');
    const example = page.getByRole('region', { name: 'النسخة الجديدة نجحت بالفحص. هل موافقة النسخة القديمة بتكفي؟' });
    await expect(example).toContainText('فحص الحفظ على B نجح');
    await expect(example).toContainText('موافقة نشر B لم تُعطَ');
    await expect(example).toContainText('ما صار نشر فعلي في المثال');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق صلاحية قرار النشر' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
    const target = page.locator('#release-decision-worksheet');
    await expect(target).toBeFocused();
    if (await target.locator('..').getAttribute('open') === null) await target.press('Enter');
    const source = target.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا النشر يحتاج موافقة: \[النسخة التي تشملها، دور صاحب القرار/);
    await expect(source).not.toHaveValue(/فحص الحفظ على B نجح/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a matching export row count does not hide one missing and one unexpected row', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    await page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' })
      .getByRole('link', { name: 'عدد الصفوف صحيح، بس هل السجلات نفسها؟' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-report-row-scope');
    const summary = page.locator('#release-report-row-scope');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('bdi[dir="ltr"]').filter({ hasText: /^HW-13$/ })).toHaveCount(2);
    await expect(example.locator('bdi[dir="ltr"]').filter({ hasText: /^HW-99$/ })).toHaveCount(2);
    await expect(example).toContainText('٣ صفوف متوقّعة و٣ فعليّة، سجل مفتوح ناقص وسجل مؤرشف زائد');
    await expect(example).toContainText('إعادة الفحص من الصفحة الثانية لم تُنفّذ');
    await expect(example).toContainText('محتوى الملف خالف الشرط');
    await expect(example).toContainText('ما شغّلنا تصديرًا حقيقيًا');
    const boundary = example.getByRole('region', { name: 'التقرير لليوم نفسه، بس اليوم محسوب بأي توقيت؟' });
    await expect(boundary.locator('p').first().locator('bdi')).toHaveText(['UTC+02:00', 'UTC', '11 Jun 22:00 UTC', '12 Jun 22:00 UTC']);
    await expect(boundary).toContainText('نضمّ بداية اليوم ونستثني بداية اليوم التالي');
    await expect(boundary).toContainText('العدد طابق وعضوية الصفوف خالفت الشرط');
    const totals = example.getByRole('region', { name: 'كل الصفوف صحيحة. هل ملخّص التقرير صحيح كمان؟', exact: true });
    await expect(totals).toContainText('مجموع ٤٠ دقيقة');
    await expect(totals).toContainText('الملخّص كتب ٦٠ دقيقة');
    await expect(totals).toContainText('فحص الصفوف نجح، وفحص الملخّص فشل');
    await expect(totals).toContainText('السبب غير مؤكّد');
    await expect(totals).toContainText('الشاشة لم تُفحص');
    const rounding = example.getByRole('region', { name: 'الصفّان بيقولوا دقيقة ودقيقة. ليش الملخّص بيقول ثلاث؟', exact: true });
    await expect(rounding).toContainText('المجموع قبل التقريب ٢٫٨ دقيقة؛ الملخّص المتوقع ٣ دقائق');
    await expect(rounding).toContainText('المتوقع وقتها ٢');
    await expect(rounding).toContainText('سجّل الاختلاف كسؤال قبل قبول الملف أو رفضه');
    const empty = example.getByRole('region', { name: 'الفلتر الصحيح ما إله نتائج. هل التقرير الفارغ فشل؟', exact: true });
    await expect(empty).toContainText('فحص حالة الصفر نجح');
    await expect(empty).toContainText('عدم تنزيل ملف أو تنزيل ملف ما بيفتح مش نفس حالة الصفر');
    await expect(empty).toContainText('بيانات البداية تؤكّد وجود سجل مطابق، ملف قابل للفتح بدون صفوف بيخالف شرط المحتوى');
    await example.getByRole('link', { name: 'افتح قالب توثيق صفوف التصدير' }).press('Enter');
    const summarySheet = page.locator('#release-decision-worksheet');
    await expect(summarySheet).toBeFocused();
    const panel = summarySheet.locator('..');
    if (await panel.getAttribute('open') === null) await summarySheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/نطاق صفوف التصدير شرطًا:.*الفلتر والصفحة عند الطلب.*مصدر المعرّفات المتوقّعة.*ما نقص أو زاد أو تكرّر/);
    await expect(field).toHaveValue(/حقل الوقت المتفق عليه والمنطقة الزمنية، البداية والنهاية وأيهما يدخل/);
    await expect(field).toHaveValue(/إذا كان ملخّص التقرير شرطًا:.*نطاقه ووحدته.*مصدر المتوقّع المستقل.*نتيجة الصفوف ونتيجة الملخّص.*الملف والشاشة/);
    await expect(field).toHaveValue(/إذا أعاد الفلتر صفر نتائج:.*مصدر الصفر المتوقع.*هل فُتح الملف وما ظهر فيه.*حالة مقابلة فيها سجل/);
    const exportLinks = panel.getByRole('navigation', { name: 'أمثلة توثيق ملف التصدير', exact: true });
    const emptyLink = exportLinks.getByRole('link', { name: 'راجع مثال تقرير بلا نتائج', exact: true });
    expect((await emptyLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await emptyLink.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-report-empty-filter');
    await expect(page.locator('#release-report-empty-filter')).toBeFocused();
    await example.getByRole('link', { name: 'افتح قالب توثيق صفوف التصدير' }).press('Enter');
    const pdfLink = exportLinks.getByRole('link', { name: 'راجع مثال اكتمال الصف بين صفحتين', exact: true });
    expect((await pdfLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await pdfLink.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-pdf-page-boundary');
    await expect(page.locator('#release-pdf-page-boundary')).toBeFocused();
    await page.getByRole('link', { name: 'افتح قالب توثيق الصف عند انتقال الصفحة' }).press('Enter');
    await expect(summarySheet).toBeFocused();
    await expect(field).not.toHaveValue(/HW-13|HW-99|DAY-START|DAY-END|٤٠ دقيقة|٦٠ دقيقة/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the CSV practice preserves both textual identifiers in the downloaded fixture without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'معرّف CSV تغيّر في برنامج الجداول' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-csv-id-preview');
    const summary = page.locator('#release-csv-id-preview');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('فحص المعرّف في الملف نفسه نجح في المثال');
    await expect(example).toContainText('الاستيراد كنص لم يُفحص في المثال');
    await expect(example).toContainText('العينة اصطناعية');
    const source = example.getByLabel('محتوى ملف CSV التدريبي');
    await expect(source).toHaveAttribute('dir', 'ltr');
    const downloadLink = example.getByRole('link', { name: 'نزّل عينة CSV للتجربة' });
    expect((await downloadLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await context.setOffline(true);
    const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    expect(download.suggestedFilename()).toBe('assignment-id-sample.csv');
    const csv = readFileSync(await download.path(), 'utf8');
    expect(csv).toBe('assignment_id,title\r\n00017,واجب المختبر\r\n17,واجب القراءة\r\n');
    expect(csv.replaceAll('\r\n', '\n')).toBe(await source.textContent());
    await example.getByRole('link', { name: 'افتح قالب توثيق فحص المعرّف' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/المعرّف المتوقع، القيمة في الملف الأصلي.*القيمة المعروضة، نتيجة كل فحص على حدة/);
    await expect(field).not.toHaveValue(/00017/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('mixed release samples do not turn three saves into three confirmed candidate runs', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const jump = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' }).getByRole('link', { name: 'النسخة التي خدمت الاختبار', exact: true });
    const anchor = (await jump.getAttribute('href'))!;
    await jump.press('Enter');
    const summary = page.locator(anchor);
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.locator('#release-instances-mixed').locator('..');
    await expect(example.locator('dt code')).toHaveText(['TRY-01','TRY-02','TRY-03']);
    await expect(example).toContainText('ثلاث عمليات حفظ نجحت، واحدة مؤكّدة على B');
    await expect(example).toContainText('ظهور A على المسار المقصود يمنع اعتبار الانتقال كاملًا');
    await expect(example).toContainText('قرار التوسيع معلّق');
    await summary.locator('..').getByRole('link', { name: 'افتح قالب توثيق النسخة المشاهَدة' }).press('Enter');
    const sheet = page.locator('#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    if (await sheet.locator('..').getAttribute('open') === null) await sheet.press('Enter');
    const source = sheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا خدم الرابط أكثر من إصدار:.*نسخة المرتبط بها أو غير مؤكّدة/);
    await expect(source).not.toHaveValue(/TRY-01|واحدة مؤكّدة على B/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a passed release candidate does not inherit approval after its rollback condition changes', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'النسخة التي خدمت الاختبار', exact: true }).press('Enter');
    const start = page.locator('#release-observed-build');
    await expect(start).toBeFocused();
    const details = start.locator('..');
    if (await details.getAttribute('open') === null) await start.press('Enter');
    const example = details.getByRole('region', { name: 'النسخة الجديدة نجحت بالفحص. هل موافقة النسخة القديمة بتكفي؟' });
    await expect(example.getByRole('heading', { name: 'نفس النسخة ونفس الموافقة. شو لو شرط التراجع تغيّر؟', exact: true })).toBeVisible();
    await expect(example).toContainText('النسخة نفسها ما تغيّرت');
    await expect(example).toContainText('خلي نتيجة فحص الحفظ كما هي');
    await expect(example).toContainText('الموافقة مشروطة، وجاهزية مسؤول التراجع لم تتأكّد');
    await expect(example).toContainText('علّق النشر وارجع لصاحب القرار');
    await expect(example).toContainText('ما صار نشر أو تمرين تراجع فعلي');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق صلاحية قرار النشر' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    if (await sheet.locator('..').getAttribute('open') === null) await sheet.press('Enter');
    const worksheet = sheet.locator('..');
    const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/إذا كانت الموافقة مشروطة: \[الشرط ومرجعه، ما تغيّر قبل النشر/);
    await expect(source).not.toHaveValue(/صار الأساسي غير متاح|جاهزية مسؤول التراجع لم تتأكّد/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      worksheet.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync((await file.path())!, 'utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a read-only rollback separates read success, write rejection, and independent readback', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'قراءة تعديل جديد بعد الرجوع', exact: true }).press('Enter');
    const start = page.locator('#release-rollback-new-write');
    await expect(start).toBeFocused();
    if (await start.locator('..').getAttribute('open') === null) await start.press('Enter');
    const example = page.getByRole('region', { name: 'الرجوع للقراءة فقط: اختفاء زر الحفظ بكفي؟', exact: true });
    await expect(example).toContainText('قراءة الثلاثاء نجحت؛ منع الكتابة من النموذج المفتوح لم يُفحص');
    await expect(example).toContainText('بدل تأكيد مضلّل');
    await expect(example).toContainText('اقرأ نفس السجل من جديد بشكل مستقل');
    await expect(example).toContainText('بقاء القيمة غير مؤكّد');
    const report = example.getByRole('region', { name: 'نزلنا تقريرًا موجودًا. هل جرّبنا منع إنشاء تقرير جديد؟' });
    await expect(report).toContainText('تنزيل الملف الموجود نجح؛ منع إنشاء مهمة جديدة لم يُفحص');
    await expect(report).toContainText('سجّل هالاستثناء صراحة');
    await expect(report).toContainText('عدم إنشاء مهمة مرتبطة بمحاولة الاختبار');
    const link = example.getByRole('link', { name: 'افتح قالب فحص الرجوع للقراءة فقط', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    if (await sheet.locator('..').getAttribute('open') === null) await sheet.press('Enter');
    const worksheet = sheet.locator('..');
    const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/رجوع للقراءة فقط \(إن اشترطته الخطة\): \[نتيجة القراءة، مسار محاولة التعديل، الرفض المشاهَد أو لم يُفحص، والقراءة المستقلة/);
    await expect(source).not.toHaveValue(/قراءة الثلاثاء نجحت|النموذج المفتوح لم يُفحص/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      worksheet.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(readFileSync((await file.path())!, 'utf8')).toBe(await source.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('web rollback does not prove the background report service rolled back', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-case-index');
    await page.getByRole('link', { name: 'آثار خارج التطبيق', exact: true }).press('Enter');
    const sideEffects = page.getByText('رجع الإصدار القديم. هل اختفت الإشعارات اللي أرسلها الجديد؟', { exact: true });
    await expect(sideEffects).toBeFocused();
    const parent = sideEffects.locator('..');
    if (await parent.getAttribute('open') === null) await sideEffects.press('Enter');
    const question = parent.getByText('صفحة التطبيق رجعت للإصدار القديم. هل خدمة التقارير رجعت كمان؟', { exact: true });
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    const example = question.locator('..');
    await expect(question).toBeFocused();
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['A', 'JOB-08', 'B']);
    await expect(example).toContainText('رجوع الويب تأكّد');
    await expect(example).toContainText('إذا الخطة بتشترط رجوع الخدمتين، الشرط ما تحقق');
    await expect(example).toContainText('محتوى التقرير لم يُفحص');
    await example.getByRole('link', { name: 'افتح قالب توثيق نسخ الخدمات بعد الرجوع' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/معرّف اصطناعي يربط الرد أو المهمة بالطلب، ونتيجة كل مسار وما لم يُفحص/);
    await expect(field).not.toHaveValue(/JOB-08/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an export must preserve a report gap rather than replacing it with a measured zero', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/18');
  const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
  await index.getByRole('link', { name: 'فترة بلا قراءة مش فترة بصفر' }).press('Enter');
  const target = page.locator('#release-report-missing-interval');
  const example = target.locator('..');
  await expect(target).toBeFocused();
  await expect(example).toHaveAttribute('open', '');
  await expect(example).toContainText('الصفر صحيح في الشاشة والملف');
  await expect(example).toContainText('الملف في المثال سجّل ٠ بدل إظهار إن الحالة مجهولة');
  await expect(example).toContainText('العرض اجتاز هالحالة، والتصدير خالف الشرط');
  await expect(example).toContainText('نتيجة التصدير «لم تُفحص»');
  await example.getByRole('link', { name: 'افتح قالب توثيق فجوات التقرير' }).press('Enter');
  const worksheet = page.locator('#release-decision-worksheet');
  await expect(worksheet).toBeFocused();
  const controls = worksheet.locator('..');
  const template = controls.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(template).toHaveValue(/صفر مقاس أو لا توجد قراءة صالحة.*ما ظهر في العرض وما ظهر في الملف/);
  await expect(template).not.toHaveValue(/09:15–09:30/);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    controls.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
  ]);
  expect(readFileSync(await download.path(), 'utf8')).toBe(await template.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`release report gap and incident coverage cross-link to the exact case (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const releasePath = '/learn/production/18#release-report-missing-interval';
      const incidentPath = '/learn/production/19#incident-coverage-example';
      const release = page.locator('#release-report-missing-interval');
      const incident = page.locator('#incident-coverage-example');
      await page.goto(releasePath);
      await expect(release).toBeFocused();
      if (!javaScriptEnabled && await release.locator('..').getAttribute('open') === null) await release.press('Enter');
      const link = release.locator('..').getByRole('link', { name: 'راجع مثال نتائج الحادث الناقصة' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(incidentPath);
      await expect(incident).toBeFocused();
      if (!javaScriptEnabled && await incident.locator('..').getAttribute('open') === null) await incident.press('Enter');
      const coverage = incident.locator('..');
      await expect(coverage).toContainText('٠ فشل من ٦٠ محاولة وصلت نتيجتها');
      await expect(coverage).toContainText('نتيجة ٤٠ محاولة غير معروفة');
      const back = coverage.getByRole('link', { name: 'ارجع لمثال فجوة القياس في ملف التصدير' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(releasePath);
      await expect(release).toBeFocused();
      if (!javaScriptEnabled && await release.locator('..').getAttribute('open') === null) await release.press('Enter');
      await expect(release.locator('..')).toContainText('العرض اجتاز هالحالة، والتصدير خالف الشرط');
      await expect(page.locator('#release-decision-worksheet').locator('..')).not.toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a multiline CSV fixture keeps one quoted note and two records distinguishable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-csv-id-preview');
    const summary = page.locator('#release-csv-id-preview');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const sub = summary.locator('..').getByText('الملاحظة فيها فاصلة وسطر جديد. قديش عدد السجلات؟', { exact: true });
    await sub.press('Enter');
    await expect(sub).toBeFocused();
    const example = sub.locator('..');
    await expect(example).toContainText('سطر عناوين وسجلّان');
    await expect(example).toContainText('مش سجلًا ثالثًا');
    const file = example.getByRole('link', { name: 'نزّل عينة الحقل الممتد' });
    expect((await file.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const [download] = await Promise.all([page.waitForEvent('download'), file.press('Enter')]);
    expect(download.suggestedFilename()).toBe('assignment-multiline-sample.csv');
    const csv = readFileSync(await download.path(), 'utf8');
    expect(csv).toBe('assignment_id,note\r\nHW-21,"راجع المسودة, ثم أكمل\r\nالفقرة الثانية"\r\nHW-22,تمت المراجعة\r\n');
    expect(csv.replace(/\r\n/g, '\n')).toBe(await example.locator('pre').textContent());
    await example.getByRole('link', { name: 'افتح قالب توثيق السجلات والحقول' }).press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/عدد السجلات والأعمدة المتوقّع والمقروء.*حكم العدد والمحتوى كلٌّ على حدة/);
    await expect(template).not.toHaveValue(/HW-21/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('queued export readiness does not prove the report used the agreed point in time', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار' });
    await index.getByRole('link', { name: 'بيانات وقت الطلب أو وقت التجهيز؟', exact: true }).press('Enter');
    const summary = page.locator('#release-report-data-time');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if ((await example.getAttribute('open')) === null) await summary.press('Enter');
    const entries = example.locator('ol > li');
    await expect(entries.nth(0)).toContainText('مفتوح');
    await expect(entries.nth(1)).toContainText('قبل بدء تجهيز الملف');
    await expect(entries.nth(2)).toContainText('وصل ضمن المهلة');
    await expect(example).toContainText('الجاهزية ضمن المهلة نجحت. محتوى التقرير خالف اتفاق وقت الطلب');
    await expect(example).toContainText('لو مواصفة مشروعك بتقول إن التقرير يعكس البيانات عند بدء التجهيز، غيابه هو المتوقّع');
    const goToWorksheet = example.getByRole('link', { name: 'افتح قالب توثيق توقيت بيانات التقرير', exact: true });
    expect((await goToWorksheet.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await goToWorksheet.press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if ((await panel.getAttribute('open')) === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا تغيّرت البيانات أثناء تجهيز التقرير:.*ترتيب قبول الطلب والتغيير والتجهيز.*ونتيجة الجاهزية منفصلة.*لم يُفحص/);
    await expect(field).not.toHaveValue(/HW-53/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a repeated local clock can produce two artifacts for one intended report day', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار', exact: true });
    await index.getByRole('link', { name: 'الساعة تكرّرت والتقرير طلع مرتين', exact: true }).press('Enter');
    const summary = page.locator('summary#release-schedule-repeated-hour');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    const clocks = example.locator('dd').first().locator('bdi');
    expect(await clocks.allTextContents()).toEqual(['02:30 UTC+02:00', '00:30 UTC', '02:30 UTC+01:00', '01:30 UTC']);
    for (const clock of await clocks.all()) await expect(clock).toHaveAttribute('dir', 'ltr');
    await expect(example).toContainText('شرط التوقيت الأول نجح، وشرط التقرير الواحد فشل');
    await expect(example).toContainText('حالة ثانية لم تُفحص');
    await example.getByRole('link', { name: 'افتح قالب توثيق الساعة المتكرّرة', exact: true }).press('Enter');
    const sheet = page.locator('summary#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/تكرّرت ساعة الجدولة:.*عدد الملفات المتوقّع والمشاهد.*لم يُفحص/);
    await expect(field).not.toHaveValue(/02:30|شرط التقرير الواحد فشل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the next scheduled report does not prove the missed period was recovered', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const index = page.getByRole('navigation', { name: 'أمثلة قرار الإصدار', exact: true });
    await index.getByRole('link', { name: 'الخدمة رجعت بس التقرير الفائت ما تعوّض', exact: true }).press('Enter');
    const summary = page.locator('summary#release-schedule-catch-up');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dd').nth(0)).toContainText(/08:00–09:00.*09:25.*ما أظهر أي ملف/);
    await expect(example.locator('dd').nth(1)).toContainText(/09:00–10:00.*الموعد التالي نجح.*تعويض التقرير الفائت فشل/);
    await expect(example).toContainText('إذا السياسة مو مكتوبة، وثّق السؤال');
    await example.getByRole('link', { name: 'افتح قالب توثيق التقرير الفائت', exact: true }).press('Enter');
    const sheet = page.locator('summary#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/فات موعد مجدول:.*نتيجة التعويض ونتيجة الموعد التالي كلٌّ على حدة.*لم يُفحص/);
    await expect(field).not.toHaveValue(/09:25|تعويض التقرير الفائت فشل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a limited release can pass its sample without covering every required route', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-cohort-expansion');
    const summary = page.locator('#release-cohort-expansion');
    const disclosure = summary.locator('..');
    if (await disclosure.getAttribute('open') === null) await summary.press('Enter');
    const example = disclosure.getByRole('region', { name: 'كل الحفظ بالدفعة نجح، بس هل جرّبنا التعديل كمان؟' });
    await expect(example).toBeVisible();
    await expect(example).toContainText('الإنشاء: ٥ من ٥ في العيّنة');
    await expect(example).toContainText('تعديل واجب موجود: لم يُفحص');
    await expect(example).toContainText('خلّي التوسيع معلّق');
    await expect(example).toContainText('الموعد الجديد والعنوان القديم');
    const link = disclosure.getByRole('link', { name: 'وثّق المسارات اللي غطّتها الدفعة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const source = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(source).toHaveValue(/تغطية المسارات في الدفعة: .*عدد المحاولات والنتيجة لكل مسار.*ما لم يُفحص وأثره على قرار التوسيع/);
    await expect(source).not.toHaveValue(/الإنشاء: ٥ من ٥/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('PDF search success does not cover a clipped row at a page boundary', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-pdf-locale');
    const summary = page.locator('summary#release-pdf-locale');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const region = page.getByRole('region', { name: 'البحث لقى المعرّف. هل الصف كامل عند آخر الصفحة؟' });
    await expect(region.locator('bdi[dir="ltr"] code')).toHaveText('HW-18/B');
    await expect(region).toContainText('البحث عن المعرّف نجح؛ اكتمال الصف المقروء عند انتقال الصفحة فشل');
    await expect(region).toContainText('الطباعة على ورق لم تُفحص');
    await expect(region).toContainText('الانقسام وحده مش فشل');
    const link = region.getByRole('link', { name: 'افتح قالب توثيق الصف عند انتقال الصفحة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('summary#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا امتدّ التقرير عبر صفحات PDF:.*الصفحتان.*بداية النص ونهايته مقارنة بالمصدر.*الشاشة والطباعة/);
    await expect(field).not.toHaveValue(/HW-18\/B|اكتمال الصف المقروء عند انتقال الصفحة فشل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a saved configuration value does not prove that both report paths applied it', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-changed-config');
    const summary = page.locator('summary#release-changed-config');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'لوحة الإعداد عرضت القيمة الجديدة. هل كل عملية قرأتها؟' });
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['UTC+02:00', 'UTC']);
    await expect(example).toContainText('المسار اليدوي استخدم الإعداد الجديد؛ المسار المجدول استخدم الإعداد القديم');
    await expect(example).toContainText('ما توسّع الإصدار استنادًا للمسار اليدوي');
    await expect(example).toContainText('إعادة الفحص بعد توحيد الإعداد لم تُنفّذ');
    const rotation = page.getByRole('region', { name: 'الاعتماد الجديد شغّال. هل انتهت صلاحية القديم فعلًا؟', exact: true });
    await expect(rotation.locator('bdi code')).toHaveText(['CRED-A', 'CRED-B']);
    await expect(rotation).toContainText('لا يثبت إبطال الاعتماد القديم');
    await expect(rotation).toContainText('شرط رفض الاعتماد القديم فشل');
    await expect(rotation).toContainText('انقطاع الشبكة أو انتهاء المهلة مش رد رفض من الخدمة');
    await expect(rotation).toContainText('نتيجة إبطال القديم «غير مؤكّدة»');
    await expect(rotation).toContainText('لا تطبع الاعتماد أو تجلبه من تاريخ Git');
    await expect(rotation).toContainText('المثال لم ينفّذ تدويرًا أو اتصالًا بخدمة حقيقية');
    const core = rotation.getByRole('link', { name: 'راجع مختبر الفرق بين تجاهل الملف ووجوده في التاريخ' });
    expect((await core.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await core.press('Enter');
    await expect(page).toHaveURL('/learn/git-project-docs#git-ignore-history-local-lab');
    await expect(page.locator('#git-ignore-history-local-lab')).toBeFocused();
    await page.goBack();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const blankLink = rotation.getByRole('link', { name: 'وثّق قبول الاعتماد الجديد ورفض القديم في القالب الفارغ' });
    expect((await blankLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await blankLink.press('Enter');
    await expect(page.locator('#release-checklist-blank')).toBeFocused();
    await page.goBack();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق الإعداد لكل مسار' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('summary#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا اختلف الإعداد الفعلي بين مسارين:.*معرّف المحاولة ومسارها والقيمة المعمول بها ودليلها/);
    await expect(field).toHaveValue(/إذا تغيّر اعتماد التشغيل:.*معرّفات نسخ غير حساسة فقط.*المحاولات الجديدة بالاعتماد الجديد والقديم.*الإبطال غير مؤكّد/);
    await expect(field).not.toHaveValue(/UTC\+02:00|المسار اليدوي استخدم الإعداد الجديد|CRED-[AB]/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`release drill shortcuts focus the question without revealing its answer (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18');
      const nav = page.getByRole('navigation', { name: 'اختصارات حالات تمرين الإصدار', exact: true });
      const links = nav.getByRole('link');
      await expect(links).toHaveCount(4);
      await expect(links).toHaveText(['1. اختبار الحفظ', '2. فتح الرئيسية', '3. خطة التراجع', '4. اختبار مستبعَد']);
      for (const [index, link] of (await links.all()).entries()) {
        const fragment = (await link.getAttribute('href'))!;
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/learn/production/18' + fragment);
        const heading = page.locator(fragment);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        const card = heading.locator('..');
        const disclosure = card.locator('details');
        await expect(disclosure).not.toHaveAttribute('open');
        await page.keyboard.press('Tab');
        await expect(disclosure.locator('summary')).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(disclosure).toHaveAttribute('open', '');
        const back = card.getByRole('link', { name: 'ارجع لاختصار الحالة', exact: true });
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(link).toBeFocused();
        await expect(disclosure).toHaveAttribute('open', '');
        if (index < 3) {
          await page.keyboard.press('Tab');
          await expect(links.nth(index + 1)).toBeFocused();
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(nav).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the excluded release test links directly to QA evidence and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 780 } });
    try {
      const page = await context.newPage();
      const release = '/learn/production/18#release-exercise-excluded-journey';
      await page.goto(release);
      const card = page.locator('#release-exercise-excluded-journey').locator('..');
      await card.locator('summary').press('Enter');
      const qa = card.getByRole('link', { name: 'راجع كيف توثّق اختبارًا ما انشغّل', exact: true });
      expect((await qa.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await qa.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-test-not-run');
      const summary = page.locator('#qa-proof-test-not-run');
      await expect(summary).toBeFocused();
      const details = summary.locator('..');
      if (!javaScriptEnabled && await details.getAttribute('open') === null) await summary.press('Enter');
      const back = details.getByRole('link', { name: 'طبّق نتيجة الاختبار المستبعَد على قرار الإصدار', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(release);
      await expect(page.locator('#release-exercise-excluded-journey')).toBeFocused();
      await expect(card.locator('details')).not.toHaveAttribute('open');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('an owner preview does not establish reviewer access or a completed feature check', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-observed-build');
    const summary = page.locator('#release-observed-build');
    await expect(summary).toBeFocused();
    if ((await summary.locator('..').getAttribute('open')) === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'المعاينة فتحت عند صاحب المشروع. هل المراجع بقدر يفحصها؟', exact: true });
    await expect(example.locator('bdi')).toHaveText('REV-B');
    await expect(example).toContainText('وصول المراجع لم يُتحقّق منه؛ ما شاف التطبيق ولا جرّب رحلة الحفظ');
    await expect(example).toContainText('خلّي مراجعة النسخة «معلّقة»');
    await expect(example).toContainText('ولا تفتح الرابط للعامة من غير إذن');
    await expect(example).toContainText('صفحة الدخول ما بتثبت إن البناء فشل');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the release worksheet records reviewer access separately from actual feature evidence (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      const route = '/learn/production/18';
      await page.goto(route + '#release-decision-worksheet');
      const worksheet = page.locator('#release-decision-worksheet');
      const panel = worksheet.locator('..');
      if (!javaScriptEnabled && (await panel.getAttribute('open')) === null) await worksheet.press('Enter');
      const source = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(/دور المراجع، نتيجة فتح الرابط والنسخة التي ظهرت أو غير مؤكّدة، نتيجة رحلته أو لم تُفحص، والعائق إن وُجد/);
      await expect(source).not.toHaveValue(/REV-B|ظهرت له صفحة تسجيل الدخول/);
      const reference = panel.getByRole('link', { name: 'راجع مثال وصول المراجع للمعاينة', exact: true });
      expect((await reference.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reference.press('Enter');
      await expect(page).toHaveURL(route + '#release-reviewer-preview-access');
      const example = page.getByRole('region', { name: 'المعاينة فتحت عند صاحب المشروع. هل المراجع بقدر يفحصها؟', exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      await example.getByRole('link', { name: 'ارجع للقالب وسجّل وصول المراجع وفحصه', exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#release-decision-worksheet');
      await expect(worksheet).toBeFocused();
      expect(downloads).toBe(0);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter'),
      ]);
      expect(readFileSync(await download.path(), 'utf8')).toBe(await source.inputValue());
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a restored attachment reference does not prove the file is readable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-restore-missing-write');
    const summary = page.locator('#release-restore-missing-write');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'رجع الواجب ورابط مرفقه. هل رجع الملف نفسه؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['10:00', '09:00', '09:30', 'ATT-39']);
    await expect(example).toContainText('فحص فتح الملف من النسخة المستعادة فشل');
    await expect(example).toContainText('لا تستنتج إن الملف انحذف من النظام الأصلي');
    await expect(example).toContainText('محتوى المرفق لم يُفحص');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق استعادة السجل والمرفق', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const worksheet = page.locator('#release-decision-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    await expect(worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/ATT-39/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('Arabic CSV evidence distinguishes viewer decoding from text missing in the delivered file', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-csv-id-preview');
    const summary = page.locator('#release-csv-id-preview');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'العنوان العربي ظهر رموز. هل ضاع النص من الملف؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['UTF-8', '????']);
    await expect(example).toContainText('النص موجود في الملف؛ طريقة العرض المجرّبة لم تنجح');
    await expect(example).toContainText('محتوى الملف خالف العنوان المتوقع');
    await expect(example).toContainText('اترك سبب الاختلاف غير مؤكّد');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق قراءة النص العربي', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
    const sheet = page.locator('#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/واجب الشبكات|\?\?\?\?/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a resumed migration can complete while duplicating one already-migrated row', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-migration-preview');
    const summary = page.locator('#release-migration-preview');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'استكملنا الترحيل بعد توقّف. هل ظهر كل سجل مرة وحدة؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['HW-41', 'HW-42', 'HW-41', 'HW-42']);
    await expect(example).toContainText('شرط سجل واحد لكل واجب فشل');
    await expect(example).toContainText('العثور على أول موعد صحيح لكل واجب');
    await expect(example).toContainText('ما نفّذنا ترحيلًا فعليًا');
    const link = example.getByRole('link', { name: 'افتح قالب فحص استكمال الترحيل', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
    const sheet = page.locator('#release-decision-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/HW-41|HW-42/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the release worksheet links to expected and observed export order without inventing a result', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const summary = page.getByText('افتح قالب دليل قرار الإصدار', { exact: true });
    await summary.press('Enter');
    const panel = summary.locator('..');
    const link = panel.getByRole('link', { name: 'راجع مثال ترتيب صفوف التقرير', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-export-row-order');
    const example = page.getByRole('region', { name: 'نفس الواجبات ظهرت. هل لازم الملف يحافظ على ترتيب الشاشة؟' });
    await expect(example.getByRole('heading')).toBeFocused();
    await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['HW-13 → HW-11 → HW-12', 'HW-11 → HW-12 → HW-13']);
    await expect(example).toContainText('فحص وجود الصفوف نجح، وفحص الترتيب فشل');
    await expect(example).toContainText('اختلافه عن الشاشة مش فشل تلقائيًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق ترتيب صفوف التقرير' }).press('Enter');
    await expect(summary).toBeFocused();
    const worksheet = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(worksheet).toHaveValue(/إذا كان ترتيب صفوف التصدير محلّ مراجعة:.*تسلسل المعرّفات كما نزل الملف/);
    await expect(worksheet).not.toHaveValue(/HW-13|فحص الترتيب فشل/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`correct account lists do not establish export data isolation (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18#release-student-role');
      const summary = page.locator('#release-student-role');
      if (!(await summary.locator('..').evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      const example = summary.locator('..').getByRole('region', { name: 'الطالب شايف واجبه فقط. هل تقريره كمان محصور بحسابه؟' });
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['HW-A', 'HW-B', 'HW-A', 'HW-B']);
      await expect(example).toContainText('طابق التوقّع لكل حساب');
      await expect(example).toContainText('نطاق البيانات في التصدير خالف الشرط');
      await expect(example).toContainText('تقرير طالب «أ» لم يُفحص');
      await expect(example).toContainText('أوقف إصدار هذا المسار');
      await expect(example).toContainText('ما نستنتج من الملف إن الطالب يقدر يعدّل واجبًا ثانيًا');
      const link = example.getByRole('link', { name: 'افتح قالب توثيق نطاق بيانات الحساب' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
      const worksheet = page.locator('#release-decision-worksheet');
      const panel = worksheet.locator('..');
      if (!(await panel.evaluate(node => (node as HTMLDetailsElement).open))) await worksheet.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/إذا كان الوصول محدودًا بملكية الحساب: .*مجموعة معرّفات كل حساب قبل الفحص.*ما ظهر في القائمة والملف لكل واحد وما لم يُفحص/);
      await expect(field).not.toHaveValue(/HW-A|HW-B|نطاق البيانات في التصدير خالف الشرط/);
      const blank = await field.inputValue();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
      ]);
      const chunks: Uint8Array[] = [];
      for await (const chunk of await download.createReadStream()) chunks.push(chunk);
      expect(Buffer.concat(chunks).toString('utf8')).toBe(blank);
      await panel.getByRole('link', { name: 'راجع مثال نطاق بيانات الحساب في التصدير' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-account-report-scope');
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`first release decision records an excluded journey without claiming publication (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18#release-exercise-excluded-journey');
      const exercise = page.getByRole('region', { name: 'ننشر النسخة ولا نوقف؟' });
      const caseHeading = page.locator('#release-exercise-excluded-journey');
      const item = caseHeading.locator('..');
      await item.getByText('راجع القرار', { exact: true }).press('Enter');
      const forward = item.getByRole('link', { name: 'شوف كيف توثّق قرار النشر المعلّق', exact: true });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => downloads++);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-first-decision-card');
      const card = page.getByRole('region', { name: 'أول بطاقة قرار: البناء نجح، والرحلة لم تُفحص' });
      await expect(card.getByRole('heading')).toBeFocused();
      await expect(card.getByRole('heading')).toBeInViewport();
      await expect(card).toContainText('تقرير الرحلة الناجح يخص نسخة أقدم «أ»');
      await expect(card).toContainText('رحلة «ب»: لم تُفحص');
      await expect(card).toContainText('سبب غيابها هو فلتر التشغيل');
      await expect(card).toContainText('خطة الرجوع لم تُفحص');
      await expect(card).toContainText('النشر معلّق');
      await expect(card).toContainText('الإعادة والرجوع والنشر لم تُنفّذ في المثال');
      const apply = card.getByRole('link', { name: 'ابدأ قرار مشروعك في القالب الفارغ', exact: true });
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await apply.press('Enter');
      const blank = page.getByRole('region', { name: 'نص قالب قرار الإصدار الفارغ' });
      await expect(blank.getByRole('heading')).toBeFocused();
      const template = blank.getByRole('textbox', { name: 'قالب Markdown' });
      const before = await template.inputValue();
      expect(before).toBe(PRODUCTION_WORKSHEET_TEXT[18]);
      expect(before).not.toContain('رحلة «ب»: لم تُفحص');
      expect(downloads).toBe(0);
      const [download] = await Promise.all([page.waitForEvent('download'), blank.getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter')]);
      expect(readFileSync((await download.path())!, 'utf8')).toBe(before);
      await blank.getByRole('link', { name: 'ارجع لمثال أول بطاقة قرار إصدار', exact: true }).press('Enter');
      await expect(card.getByRole('heading')).toBeFocused();
      await card.getByRole('link', { name: 'ارجع لحالة اختبار الرحلة المستبعَد', exact: true }).press('Enter');
      await expect(caseHeading).toBeFocused();
      await exercise.getByRole('link', { name: 'تخطّ الأمثلة وافتح قالب الإصدار الفارغ', exact: true }).press('Enter');
      await expect(blank.getByRole('heading')).toBeFocused();
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`report generation permission does not establish permission for a later download (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/18#release-student-role');
      const summary=page.locator('#release-student-role');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled && await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await expect(summary.locator('..')).toHaveAttribute('open','');
      const example=page.getByRole('region',{name:'التقرير تولّد قبل تغيير الصلاحية. هل لسه مسموح تنزيله؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['REPORT-27','200']);
      await expect(example).toContainText('شرط منع تنزيل جديد فشل');
      await expect(example).toContainText('رد خدمة جديد مش نسخة محلية سابقة');
      await expect(example).toContainText('عدم تسليم محتوى الملف');
      await expect(example).toContainText('الحساب الذي ما زال مخوّلًا');
      await expect(example).toContainText('مش وعد بمسح نسخة سبق تنزيلها');
      await expect(example).toContainText('دليل منع التنزيل الجديد غير مؤكّد');
      await expect(example).toContainText('إعادة الفحص لم تُنفّذ');
      await expect(example.getByRole('link',{name:'راجع مختبر فصل الإذن حسب الإجراء في درس الصلاحيات'})).toHaveAttribute('href','/learn/auth-permissions#auth-action-scope-proof');
      const link=example.getByRole('link',{name:'افتح قالب توثيق الإذن وقت التنزيل'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
      const sheet=page.locator('#release-decision-worksheet'),panel=sheet.locator('..');
      await expect(sheet).toBeFocused();
      if(!javaScriptEnabled && await panel.getAttribute('open')===null)await sheet.press('Enter');
      await expect(panel).toHaveAttribute('open','');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا تغيّر إذن الوصول لملف سابق:.*وقت نفاذ التغيير.*نتيجة التنزيل قبل التغيير وبعده.*رد الخدمة الجديد.*لم يُفحص/);
      await expect(field).not.toHaveValue(/REPORT-27|شرط منع تنزيل جديد فشل/);
      const [download]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: release-checklist.md'}).press('Enter')]);
      const chunks:Uint8Array[]=[];for await(const chunk of await download.createReadStream())chunks.push(chunk);
      expect(Buffer.concat(chunks).toString('utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`five successful requests need not cover five distinct planned accounts (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/18#release-cohort-expansion');
      const summary=page.locator('#release-cohort-expansion');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:'خمس عمليات حفظ نجحت. هل جرّبنا خمسة حسابات مختلفة؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['ST-1 … ST-5','ST-1']);
      await expect(example).toContainText('٥ من ٥ عمليات نجحت');
      await expect(example).toContainText('حساب واحد من خمسة حسابات مخطّطة');
      await expect(example).toContainText('الأربعة الباقية لم تُفحص');
      await expect(example).toContainText('اختلاف معرّف الطلب أو الواجب مش دليل على اختلاف حساب الطالب');
      await expect(example).toContainText('خلّي التوسيع معلّقًا');
      await expect(example).toContainText('اترك عدد الحسابات غير مؤكّد');
      await expect(example).toContainText('لم نُنفّذ تجربة نشر');

      // Local data-only coverage check. Identical successful attempt counts,
      // different sets of verified accounts; no product traffic or releases.
      const planned=Array.from({length:5},(_,i)=>'ST-'+(i+1));
      const attempts=planned.map((_,i)=>({request:'REQ-'+(i+1),account:'ST-1',ok:true}));
      const covered=new Set(attempts.filter(row=>row.ok).map(row=>row.account));
      expect(new Set(attempts.map(row=>row.request)).size).toBe(5);
      expect(attempts.filter(row=>row.ok)).toHaveLength(5);
      expect(covered.size).toBe(1);
      expect(planned.filter(id=>!covered.has(id))).toEqual(['ST-2','ST-3','ST-4','ST-5']);
      const distinct=attempts.map((row,i)=>({...row,account:planned[i]}));
      expect(new Set(distinct.filter(row=>row.ok).map(row=>row.account)).size).toBe(5);

      await expect(example.getByRole('link',{name:'راجع فصل فحص أدوار الحسابات'})).toHaveAttribute('href','#release-student-role');
      const link=example.getByRole('link',{name:'وثّق تغطية الحسابات وعدد المحاولات في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const heading=page.locator('#release-checklist-blank');
      await expect(heading).toBeFocused();
      const panel=heading.locator('..'),field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا كان عدد حسابات الاختبار شرطًا للتوسيع:.*معرّفات الحسابات المميزة.*عدد المحاولات ونتائجها.*الحسابات التي لم تُفحص أو العدد غير مؤكّد/);
      await expect(field).not.toHaveValue(/ST-1|ST-5|٥ من ٥ عمليات نجحت/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: release-checklist.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
