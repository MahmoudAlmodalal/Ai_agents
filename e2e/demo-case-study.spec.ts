import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

for (const javaScriptEnabled of [true, false]) {
  test(`the Demo Day worksheet leads to rehearsal without starting it (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20');
      const summary = page.locator('#demo-case-study-worksheet');
      await summary.press('Enter');
      const draft = summary.locator('..');
      const sharing = draft.getByRole('link', { name: 'راجع مثال فحص الملف قبل المشاركة' });
      expect((await sharing.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await sharing.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-sharing-check');
      const check = page.locator('#demo-sharing-check');
      await expect(check).toBeFocused();
      if (!javaScriptEnabled) await check.press('Enter');
      await expect(check.locator('..')).toHaveAttribute('open', '');
      await check.locator('..').getByRole('link', { name: 'ارجع للقالب وسجّل شو فحصت قبل المشاركة' }).press('Enter');
      await expect(summary).toBeFocused();
      await expect(draft).toHaveAttribute('open', '');
      const link = draft.getByRole('link', { name: 'انتقل من القالب إلى التدريب' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-rehearsal-title');
      const rehearsal = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
      await expect(rehearsal.getByRole('heading')).toBeFocused();
      await expect(draft).toHaveAttribute('open', '');
      if (javaScriptEnabled) await expect(rehearsal.getByRole('status')).toHaveText('المؤقّت لسه ما بلّش.');
      else await expect(rehearsal.getByRole('link', { name: 'ارجع للتقسيم الزمني المكتوب' })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

test('the final demo links to an unfilled case-study script that copies exactly', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/20');
  await page.getByRole('link', { name: 'افتح مسودة عرض مشروعك' }).press('Enter');
  const summary = page.locator('#demo-case-study-worksheet');
  await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const panel = summary.locator('..');
  const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(field).toHaveValue(/طريقة العرض: لم يُعرض بعد/);
  const source = await field.inputValue();
  for (const range of ['0:00–0:25', '0:25–1:35', '1:35–2:30', '2:30–3:00']) expect(source).toContain(range);
  expect(source).toContain('إن استُخدم البديل');
  expect(source).toContain('ما لم يُختبر');
  expect(source).toContain('- مساهمة الزملاء (إن وجدت): [ما نفّذه غيرك؛ أو لا ينطبق إن اشتغلت وحدك]');
  expect(source).not.toContain('BorrowHub');
  expect(source).not.toContain('طالب الجامعة');
  await panel.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(panel.getByRole('status')).toHaveText('تم نسخ القالب.');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('without JavaScript the demo worksheet downloads blank and its contribution example links out by keyboard', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-case-study-worksheet');
    const summary = page.locator('#demo-case-study-worksheet');
    await summary.press('Enter');
    await page.keyboard.press('Tab');
    const panel = summary.locator('..');
    await expect(panel.getByText('القالب طويل؟ ابدأ بملخّص رحلة واحدة', { exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(panel.getByText('اقرأ القالب كاملًا على الصفحة', { exact: true })).toBeFocused();
    await page.keyboard.press('Tab');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toBeFocused();
    await expect(field).toHaveValue(/لم يُعرض بعد/);
    await expect(field).toHaveAttribute('readonly', '');
    const worksheet = await field.inputValue();
    expect(worksheet).toBe(PRODUCTION_WORKSHEET_TEXT[20]);
    const [presentation, rehearsalNotes] = worksheet.split('## ملاحظات التدريب فقط (خارج نص العرض)');
    expect(presentation).toContain('طريقة العرض: لم يُعرض بعد');
    expect(presentation).toContain('عدد محاولات الفحص: [الناجحة من إجمالي المحاولات');
    expect(presentation).toContain('عدد الأشخاص المختلفين الذين نفّذوا الفحص: [العدد ودورهم وطريقة العدّ بدون أسماء / غير معروف / لا ينطبق]');
    expect(presentation).not.toContain('١٠ من ١٠ محاولات');
    expect(presentation).toContain('النسخة المخصّصة للمشاركة: [اسم الملف أو معرّف آمن');
    expect(presentation).toContain('ما راجعته في الملف النهائي، ودور الحساب الذي جرّب الوصول والنتيجة / لم يُفحص');
    expect(presentation).not.toContain('إجابات المشاركين');
    expect(presentation).toContain('وقت فحص الوصول، وقت انتهاء الرابط والمنطقة الزمنية، موعد المراجعة');
    expect(presentation).not.toContain('فتح وقت فحص الخميس');
    expect(presentation).toMatch(/إذا جُمعت تغييرات الفريق في commit أو نسخة واحدة:.*لكل جزء من نفّذه أو راجعه أو اختبره.*مصدر الإثبات غير الحسّاس أو غير مؤكّد/);
    expect(presentation).not.toMatch(/DEMO-R7|QA-R7|زميلي نفّذ منطق الحفظ/);
    expect(rehearsalNotes).toContain('ما جرّبته أثناء التدريب: [الجزء الذي عرضته في التدريب / لم أجرّبه بعد]');
    expect(rehearsalNotes).toContain('تغيير واحد للجولة الجاية: [ما ستختصره أو توضّح أنه لم يُعرض]');
    expect(rehearsalNotes).not.toMatch(/طالب الجامعة|BorrowHub|تم التدريب/);
    const downloadLink = summary.locator('..').getByRole('link', { name: 'تنزيل القالب: case-study.md' });
    const [download] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
    expect(download.suggestedFilename()).toBe('case-study.md');
    expect(readFileSync(await download.path(), 'utf8')).toBe(worksheet);
    const example = page.getByRole('region', { name: 'مثال افتراضي: عرضت الميزة، بس مين نفّذها؟' });
    await expect(example.getByRole('listitem')).toHaveCount(3);
    await expect(example).toContainText('حالة الاختبار: لم تُنفّذ');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const attribution = page.getByRole('region', { name: 'التعديل الأخير باسمي. هل هذا يعني إنّي كتبت كل الميزة؟', exact: true });
    await expect(attribution.locator('bdi code')).toHaveText(['DEMO-R7','QA-R7']);
    await expect(attribution).toContainText('مش دليل كافي على مين كتب كل جزء أو نسبة مساهمة كل شخص');
    await expect(attribution).toContainText('زميله نفّذ منطق الحفظ، والوكيل اقترح مسودة الاختبار');
    await expect(attribution).toContainText('مساهمة محدّدة في المراجعة والاختبار');
    await expect(attribution).toContainText('القراءة المستقلة من قاعدة البيانات لم تُفحص');
    await expect(attribution).toContainText('ما تخترع نسبة مساهمة من السجل ولا تغيّر التاريخ');
    await expect(attribution).toContainText('لم ننفّذ اختبارًا أو نراجع مستودع فريق حقيقي');
    const blankLink = attribution.getByRole('link', { name: 'وثّق كل مساهمة ودليلها في القالب الفارغ' });
    expect((await blankLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await blankLink.press('Enter');
    await expect(page.locator('#demo-case-study-blank')).toBeFocused();
    await expect(field).toHaveValue(worksheet);
    await example.getByRole('link', { name: /راجع الموضوع/ }).press('Enter');
    await expect(page).toHaveURL('/learn/project-portfolio-entry#topic-58-portfolio');
    await expect(page.locator('#topic-58-portfolio')).toBeVisible();
  } finally {
    await context.close();
  }
});

test('the Demo Day lesson opens the exact production worksheet by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/project-demo-day');
  await page.getByRole('link', { name: 'افتح مسودة عرض الثلاث دقائق' }).press('Enter');
  await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
  const summary = page.locator('#demo-case-study-worksheet');
  await expect(summary).toBeFocused();
  await expect(summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/لم يُعرض بعد/);
});

test('the rehearsal clock pauses, changes demo phases, stops at three minutes and resets by keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto('/learn/production/20');
  const rehearsal = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  const time = rehearsal.getByRole('timer');
  const status = rehearsal.getByRole('status');
  const part = rehearsal.getByText('المتبقّي للجزء الحالي:', { exact: true }).locator('..');
  await expect(time).toContainText('3:00');
  await expect(part).toContainText('0:25');
  await expect(part).toHaveAttribute('aria-live', 'off');
  await expect(status).toHaveText('المؤقّت لسه ما بلّش.');
  await rehearsal.getByRole('button', { name: 'ابدأ التدريب' }).press('Enter');
  await expect(status).toHaveText('الآن: احكِ المشكلة');
  await page.clock.fastForward(26_000);
  await expect(status).toHaveText('الآن: اعرض رحلة واحدة');
  await expect(part).toContainText(/1:0[6-9]/);
  await rehearsal.getByRole('button', { name: 'وقّف مؤقتًا' }).press('Enter');
  const paused = await time.textContent();
  const partPaused = await part.textContent();
  await page.clock.fastForward(60_000);
  await expect(time).toHaveText(paused!);
  await expect(part).toHaveText(partPaused!);
  await expect(status).toContainText('متوقف مؤقتًا');
  await rehearsal.getByRole('button', { name: 'كمّل التدريب' }).press('Enter');
  await page.clock.fastForward(70_000);
  await expect(status).toHaveText('الآن: اربط القرار بدليل');
  await rehearsal.getByRole('button', { name: 'وقّف مؤقتًا' }).press('Enter');
  const secondPause = await time.textContent();
  await page.clock.fastForward(35_000);
  await expect(time).toHaveText(secondPause!);
  await rehearsal.getByRole('button', { name: 'كمّل التدريب' }).press('Enter');
  await page.clock.fastForward(55_000);
  await expect(status).toHaveText('الآن: اذكر الحدود والخطوة الجاية');
  await page.clock.fastForward(31_000);
  await expect(status).toHaveText('خلصت الثلاث دقائق.');
  await expect(time).toContainText('0:00');
  await expect(part).toHaveCount(0);
  const review = rehearsal.getByRole('link', { name: 'افتح قالب العرض لتدوّن ملاحظاتك' });
  await expect(rehearsal.getByRole('heading', { name: 'راجع التدريب قبل العرض' })).toBeVisible();
  await expect(rehearsal).toContainText('انتهاء المؤقّت ما بيثبت إنك عرضت كل الخطوات');
  await expect(rehearsal).toContainText('وقت التوقّف مش محسوب');
  const stoppedTime = rehearsal.getByText(/مجموع وقت التوقّف خارج العدّ/);
  await expect(stoppedTime.locator('bdi')).toHaveText(/^1:3[56]$/);
  await expect(stoppedTime.locator('bdi')).toHaveAttribute('dir', 'ltr');
  await expect(rehearsal).not.toContainText('العدّ مشي بدون ما توقّفه');
  expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await review.press('Enter');
  await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
  const worksheet = page.locator('#demo-case-study-worksheet');
  await expect(worksheet).toBeFocused();
  await expect(worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/لم يُعرض بعد/);
  await expect(worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/هل وقفت العدّ؟ وقت التدريب أو لم يُقَس/);
  await expect(worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/وقّفت العدّ أثناء هالتدريب/);
  await expect(time).toContainText('0:00');
  const reset = rehearsal.getByRole('button', { name: 'صفّر المؤقّت' });
  expect((await reset.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  await reset.press('Enter');
  const confirmation = rehearsal.getByRole('group', { name: 'تصفّر مؤقّت التدريب؟' });
  await expect(confirmation.getByRole('button', { name: 'لا، خلي الوقت' })).toBeFocused();
  await confirmation.getByRole('button', { name: 'أكّد التصفير', exact: true }).press('Enter');
  await expect(rehearsal.getByRole('button', { name: 'ابدأ التدريب' })).toBeFocused();
  await expect(time).toContainText('3:00');
  await expect(review).toHaveCount(0);
  await expect(stoppedTime).toHaveCount(0);
  await expect(part).toContainText('0:25');
  await expect(status).toHaveText('المؤقّت لسه ما بلّش.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the demo timeline remains readable when the optional timer cannot run without scripts', async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await ctx.newPage();
    await page.goto('/learn/production/20');
    const rehearsal = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
    await expect(rehearsal).toContainText('المؤقّت يحتاج JavaScript');
    await expect(rehearsal.getByRole('button')).toHaveCount(0);
    await expect(page.getByRole('region', { name: 'اعرض مشروعك في ثلاث دقائق' }).getByRole('list').first().getByText('2:30–3:00', { exact: true })).toBeVisible();
  } finally {
    await ctx.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`the production index jumps to the optional rehearsal without starting a timer (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production');
      const link = page.getByRole('link', { name: 'افتح مؤقّت التدريب على العرض' });
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-rehearsal-title');
      const rehearsal = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
      const target = rehearsal.getByRole('heading');
      await expect(target).toBeFocused();
      await expect(target).toBeInViewport();
      await page.keyboard.press('Tab');
      await expect(rehearsal.getByText('شو أجهّز قبل ما أشغّل المؤقّت؟', { exact: true })).toBeFocused();
      if (javaScriptEnabled) {
        await expect(rehearsal.getByRole('status')).toHaveText('المؤقّت لسه ما بلّش.');
        await expect(rehearsal.getByRole('timer')).toContainText('3:00');
        await page.keyboard.press('Tab');
        await expect(rehearsal.getByRole('button', { name: 'ابدأ التدريب' })).toBeFocused();
      } else {
        await page.keyboard.press('Tab');
        const back = rehearsal.getByRole('link', { name: 'ارجع للتقسيم الزمني المكتوب' });
        await expect(back).toBeFocused();
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL('/learn/production/20#three-minute-demo');
        await expect(page.getByRole('heading', { name: 'اعرض مشروعك في ثلاث دقائق' })).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('an optional rehearsal cue follows the current phase without moving keyboard focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const timer = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  const toggle = timer.getByRole('button', { name: 'اعرض تلميح الجزء الحالي' });
  const cue = timer.getByRole('complementary', { name: 'تلميح من المثال' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  await expect(cue).toHaveCount(0);
  await toggle.press('Enter');
  await expect(cue).toContainText('أول جزء عند البدء:');
  await expect(timer.getByRole('timer')).toContainText('3:00');
  await expect(timer.getByRole('status')).toHaveText('المؤقّت لسه ما بلّش.');
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await timer.getByRole('button', { name: 'ابدأ التدريب' }).press('Enter');
  await toggle.focus();
  await expect(cue).toContainText('طالب الجامعة بيتابع مواعيد واجباته');
  await expect(cue).toContainText('0:00–0:25');
  await expect(cue.locator('p').filter({ hasText: 'الجزء التالي:' })).toContainText(/اعرض رحلة واحدة.*0:25/);
  await page.clock.fastForward(26_000);
  await expect(cue).toContainText('أضف واجب برمجة بموعد تجريبي');
  await expect(cue).toContainText('0:25–1:35');
  await expect(cue.locator('p').filter({ hasText: 'الجزء التالي:' })).toContainText('1:35');
  await expect(cue).not.toContainText('طالب الجامعة بيتابع مواعيد واجباته');
  await expect(toggle).toBeFocused();
  await toggle.press('Enter');
  await expect(cue).toHaveCount(0);
  await expect(timer.getByRole('status')).toHaveText('الآن: اعرض رحلة واحدة');
  await toggle.press('Enter');
  await page.clock.fastForward(125_000);
  await expect(cue.locator('p').filter({ hasText: 'الجزء التالي:' })).toHaveCount(0);
  await expect(cue).toContainText('هذا آخر جزء قبل نهاية الثلاث دقائق.');
  await expect(toggle).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`the demo credit example leads to the exact attribution prompt (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20');
      const summary = page.locator('#demo-case-study-worksheet');
      await summary.press('Enter');
      const jump = summary.locator('..').getByRole('link', { name: 'افتح برومبت مراجعة ملف الإنجاز' });
      await expect(jump).toBeVisible();
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#step-portfolio');
      const target = page.locator('#step-portfolio');
      if (javaScriptEnabled) await expect(target).toBeFocused();
      else await target.press('Enter');
      const prompt = target.locator('..').getByRole('textbox', { name: 'نص البرومبت' });
      await expect(prompt).toHaveValue(/ما نفّذته أو اختبرته أنا، وما نفّذه الزملاء، وما اقترحه الوكيل/);
      await expect(prompt).toHaveValue(/اسألني بدل التخمين/);
      await expect(prompt).toHaveValue(/إذا لم يُشغّل الاختبار، اكتب لم يُنفّذ/);
      await expect(prompt).toHaveValue(/لا تنشر ولا تشارك أي رابط أو ملف/);
      const downloadLink = target.locator('..').getByRole('link', { name: /^تنزيل النص الأصلي/ });
      const [file] = await Promise.all([page.waitForEvent('download'), downloadLink.press('Enter')]);
      expect(file.suggestedFilename()).toBe('workshop-prompt-portfolio-original.txt');
      expect(readFileSync(await file.path(), 'utf8')).toBe(await prompt.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


test('the demo separates a cut recording from proof of the operation without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-edited-evidence');
    const summary = page.locator('#demo-edited-evidence');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('الحفظ غير مؤكّد من هالمقطع');
    await expect(example).toContainText('لا تحسب زمن الاستجابة من فيديو فيه قصّ');
    await example.getByRole('link', { name: 'افتح قالب توثيق التسجيل المختصر' }).press('Enter');
    const sheet = page.locator('#demo-case-study-worksheet');
    await expect(sheet).toBeFocused();
    if (await sheet.locator('..').getAttribute('open') === null) await sheet.press('Enter');
    const template = sheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/إذا التسجيل مختصر:.*شو انقصّ.*الدليل المتاح/);
    await expect(template).not.toHaveValue(/بيبين الضغطة/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`lecture contents jumps to the demo example index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20');
      await page.getByRole('navigation', { name: 'داخل المحاضرة' }).getByRole('link', { name: 'أمثلة قرارات العرض' }).press('Enter');
      const index = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
      const heading = index.getByRole('heading', { name: 'أمثلة قرارات العرض', exact: true });
      await expect(heading).toBeFocused();
      const links = index.getByRole('link');
      await expect(links).toHaveCount(15);
      const groups = [
        ['إذا تعثّر العرض أو احتاج مساعدة', ['#demo-older-recording', '#demo-planned-not-shown', '#demo-manual-fallback', '#demo-assisted-first-use']],
        ['إذا بدك تحدّد شو بيثبت الدليل', ['#demo-edited-evidence', '#demo-mocked-service', '#demo-same-browser-reload', '#demo-match-run', '#demo-pin-evidence', '#demo-timing-comparison', '#demo-attempts-not-users']],
        ['إذا بدك تتأكد شو وصل للجمهور', ['#demo-viewer-scope', '#demo-sharing-check', '#demo-without-audio', '#demo-follow-up-experiment']],
      ] as const;
      for (const [label, targets] of groups) {
        const group = index.getByRole('region', { name: label, exact: true });
        expect(await group.getByRole('link').evaluateAll(anchors => anchors.map(anchor => anchor.getAttribute('href')))).toEqual(targets);
      }
      await page.keyboard.press('Tab');
      await expect(links.first()).toBeFocused();
      const entries = await links.all();
      for (const [i, link] of entries.entries()) {
        const fragment = (await link.getAttribute('href'))!;
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        const summary = page.locator('summary' + fragment);
        await expect(summary).toBeFocused();
        const details = summary.locator('..');
        if (!javaScriptEnabled && await details.getAttribute('open') === null) await summary.press('Enter');
        const back = details.getByRole('link', { name: 'ارجع لنفس المثال في فهرس العرض' });
        await expect(back).toBeVisible();
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(back).toHaveAttribute('href', '#demo-index-link-' + fragment.slice(1));
        await expect(back).toHaveAccessibleDescription((await link.innerText()).trim());
        if (fragment === '#demo-follow-up-experiment') {
          const feedback = details.getByRole('region', { name: 'الطالب عرف وين الواجب بعد ما دلّيناه. هل النص الجديد كفى؟' });
          await expect(feedback).toContainText('وجد الواجب بعد تلميح؛ الفهم من دون تلميح لم يُفحص');
          await expect(feedback).toContainText('توقعه قبل الضغط وأول مكان بحث فيه');
          await expect(feedback).toContainText('ما انعمل فحص مستخدمين حقيقي');
        }
        await back.press('Enter');
        await expect(page).toHaveURL('/learn/production/20#demo-index-link-' + fragment.slice(1));
        await expect(link).toBeFocused();
        await expect(link).toBeInViewport();
        await expect(details).toHaveAttribute('open', '');
        if (entries[i + 1]) {
          await page.keyboard.press('Tab');
          await expect(entries[i + 1]).toBeFocused();
        }
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('Demo Day separates fictional input from a mocked service and keeps the worksheet download blank', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    const index = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
    await index.getByRole('link', { name: 'عرض ببيانات اصطناعية أو ردّ تمثيلي', exact: true }).press('Enter');
    const summary = page.locator('#demo-mocked-service');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (!(await example.evaluate(el => (el as HTMLDetailsElement).open))) await summary.press('Enter');
    await expect(example).toContainText('المدخلات اصطناعية بالعرضين');
    await expect(example).toContainText('ما جرّبنا الحفظ بالخادم هون');
    await expect(example).toContainText('النتيجة ما بتثبت نشرًا أو حفظًا على الإنتاج');
    await expect(example).toContainText('مش نتائج تشغيل حقيقية');
    const configCase = example.getByRole('region', { name: 'اشتغل بالعرض على نفس نسخة الكود. هل صار جاهز للإصدار؟', exact: true });
    await expect(configCase).toContainText('قراءة مستقلة أكّدت السجلين بمعرّفيهما');
    await expect(configCase).toContainText('فحصه بإعداد التفعيل المقصود للإصدار لم يُنفّذ');
    await expect(configCase).toContainText('ما غيّرنا إعدادًا فعليًا');
    const role = example.getByRole('region', { name: 'المقدّم حفظ بحساب مشرف. هل انعرضت رحلة الطالب؟', exact: true });
    await expect(role).toContainText('إنشاء الواجب من حساب الطالب وظهوره في قائمته لم يُعرضا');
    await expect(role).toContainText('افصل العمليتين');
    await expect(role).toContainText('المتابعة لم تُنفّذ');
    await expect(role.getByRole('link', { name: 'راجع مثال فحص دور الطالب قبل الإصدار' })).toHaveAttribute('href', '/learn/production/18#release-student-role');
    const releaseLink = configCase.getByRole('link', { name: 'راجع قرار التفعيل في محاضرة الإصدار', exact: true });
    expect((await releaseLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await releaseLink.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-feature-flag');
    await expect(page.locator('#release-feature-flag')).toBeFocused();
    await page.goBack();
    if (!(await example.evaluate(el => (el as HTMLDetailsElement).open))) await summary.press('Enter');
    const worksheetLink = example.getByRole('link', { name: 'افتح قالب توثيق الأجزاء المتّصلة' });
    await worksheetLink.press('Enter');
    const worksheet = page.locator('#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    if (!(await worksheet.locator('..').evaluate(el => (el as HTMLDetailsElement).open))) await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/الأجزاء المتّصلة في العرض.*وما الذي قرأته فعلًا بعد الحفظ/);
    await expect(field).toHaveValue(/طريقة العرض: لم يُعرض بعد/);
    await expect(field).toHaveValue(/إذا اختلف إعداد العرض عن إعداد الإصدار:.*البيئة والدور والإعداد المرصود.*حالة فحص إعداد الإصدار/);
    await expect(field).not.toHaveValue(/واجب برمجة تجريبي|هاي معاينة للواجهة|الطالب حفظ واجبين/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await example.getByRole('link', { name: 'راجع مثال فحص الردّ التمثيلي' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-stubbed-response');
    await expect(page.locator('#qa-proof-stubbed-response')).toBeFocused();
  } finally {
    await context.close();
  }
});

test('the timing example does not treat different start points as measured savings', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    const examples = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
    await examples.getByRole('link', { name: 'مقارنة زمن العمل اليدوي وبمساعدة الوكيل' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-timing-comparison');
    const summary = page.locator('#demo-timing-comparison');
    await expect(summary).toBeFocused();
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('ما بنقدر نحكي إن الوكيل وفّر ٣٠ ثانية');
    await expect(example).toContainText('انتظار المسودة ومراجعتها وتصحيحها');
    await expect(example).toContainText('فرق الزمن غير متحقّق');
    const correct = example.getByRole('region', { name: 'أول رسالة نجاح ظهرت أسرع. هل النتيجة الصح وصلت أسرع؟', exact: true });
    await expect(correct).toContainText('١٤ ثانية لأول رسالة، و٥٠ ثانية للنتيجة الصحيحة');
    await expect(correct).toContainText('أخذ ١٠ ثوانٍ أكثر');
    await expect(correct).toContainText('المحاولة الأولى خالفت الشرط');
    await expect(correct).toContainText('التصحيح فحص متابعة منفصل');
    const setup = example.getByRole('region', { name: 'كل واجب أسرع مع الوكيل. هل الجلسة كلها أسرع؟', exact: true });
    await expect(setup).toContainText('٣٥ ثانية يدويًا، مقابل ١١٠ ثوانٍ مع التجهيز');
    await expect(setup).toContainText('٢١٠ ثوانٍ في كل مسار');
    await expect(setup).toContainText('مقابل ٢٣٠ ثانية مع التجهيز، إذا بقي نفس الإعداد صالحًا');
    await expect(setup).toContainText('ما انعمل قياس على تطبيق أو نموذج فعلي');
    await example.getByRole('link', { name: 'افتح قالب توثيق مقارنة الزمن' }).press('Enter');
    const worksheet = page.locator('#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    await worksheet.press('Enter');
    const panel = worksheet.locator('..');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/بداية ونهاية موحّدتان، شرط صحة النتيجة، أزمنة المحاولات وحالاتها/);
    await expect(field).toHaveValue(/إذا سبقت رسالة النجاح النتيجة الصحيحة:.*وقت الرسالة ووقت التحقّق من البداية نفسها.*قاعدة التصحيح المتفق عليها/);
    await expect(field).toHaveValue(/إذا تطلّبت المقارنة تجهيزًا:.*متى يتكرّر.*مجموع الزمن مع التجهيز.*لم يُقس/);
    await expect(field).not.toHaveValue(/٤٥ ثانية|١٥ ثانية|وفّر ٣٠|١٤ ثانية|٥٠ ثانية|٢١٠ ثوانٍ|٢٣٠ ثانية/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a repeated assisted demo is not evidence of independent first use', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    const index = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
    await index.getByRole('link', { name: 'عرض بمساعدة واستخدام أول مرة' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-assisted-first-use');
    const summary = page.locator('#demo-assisted-first-use');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('طالب واحد كمّل أول محاولة بعد تلميح، وكمل الإعادة دون تلميح جديد');
    await expect(example).toContainText('حساب جديد مش طالب جديد');
    await expect(example).toContainText('ما بتحسبها تجربة استخدام أولى بلا مساعدة');
    await expect(example).toContainText('الفحص التالي لم يُنفّذ');
    await example.getByRole('link', { name: 'افتح قالب توثيق المساعدة أثناء العرض' }).press('Enter');
    const worksheet = page.locator('#demo-case-study-worksheet');
    const panel = worksheet.locator('..');
    await expect(worksheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إن جرّب مشارك المهمة:.*أول استخدام أو إعادة.*التلميح إن حصل.*بدون بيانات شخصية/);
    await expect(field).not.toHaveValue(/اختَر قائمتي|طالب واحد كمّل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a pending example jump does not steal focus from the return-to-index link', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/20');
  await expect(page.getByRole('button', { name: 'ابدأ التدريب' })).toBeEnabled();
  const index = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
  const link = index.getByRole('link', { name: 'عرض بمساعدة واستخدام أول مرة' });
  await page.evaluate(() => {
    const request = window.requestAnimationFrame.bind(window);
    const cancel = window.cancelAnimationFrame.bind(window);
    let id = -1;
    const callbacks = new Map<number, FrameRequestCallback>();
    window.requestAnimationFrame = callback => {
      const key = id--;
      callbacks.set(key, callback);
      return key;
    };
    window.cancelAnimationFrame = key => {
      if (key < 0) callbacks.delete(key);
      else cancel(key);
    };
    Object.assign(window, {
      pendingDemoFrames: () => callbacks.size,
      releaseDemoFrames: () => {
        window.requestAnimationFrame = request;
        window.cancelAnimationFrame = cancel;
        for (const callback of callbacks.values()) callback(performance.now());
        callbacks.clear();
      },
    });
  });
  try {
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-assisted-first-use');
    const caseHeading = page.locator('#demo-assisted-first-use');
    const details = caseHeading.locator('..');
    await expect(details).toHaveAttribute('open', '');
    await expect.poll(() => page.evaluate(() => Reflect.get(window, 'pendingDemoFrames')())).toBeGreaterThan(0);
    const back = details.getByRole('link', { name: 'ارجع لنفس المثال في فهرس العرض' });
    await back.focus();
    await expect(back).toBeFocused();
    await page.evaluate(() => Reflect.get(window, 'releaseDemoFrames')());
    await expect(back).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-index-link-demo-assisted-first-use');
    await expect(link).toBeFocused();
    await expect(details).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await page.evaluate(() => Reflect.get(window, 'releaseDemoFrames')());
  }
});

test('the demo script points to the handoff access check without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-case-study-worksheet');
    const summary = page.locator('#demo-case-study-worksheet');
    await summary.press('Enter');
    const draft = summary.locator('..');
    await expect(draft).toContainText('التسليم خطوة ثانية');
    const link = draft.getByRole('link', { name: 'شوف مثال التسليم إذا دليل الاختبار ما فتح للمستلم', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/templates#handoff-access-example');
    const example = page.locator('#handoff-access-example');
    await expect(example).toBeFocused();
    await example.press('Enter');
    await expect(example.locator('..')).toContainText('الوصول لدليل الاختبار: متعذّر');
    await expect(example.locator('..')).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the muted-demo example gives a text alternative without claiming database or video verification', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    await page.getByRole('navigation', { name: 'أمثلة قرارات العرض' }).getByRole('link', { name: 'عرض مفهوم بدون صوت' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-without-audio');
    const summary = page.locator('#demo-without-audio');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example.locator('dd').filter({ hasText: /^صف الإجراء والنتيجة المرئية.*الحفظ في قاعدة البيانات لم يُفحص/ })).toBeVisible();
    await expect(example.getByText('فحص التسجيل الفعلي لسه «لم يُنفّذ»', { exact: false })).toBeVisible();
    const edited = example.getByRole('region', { name: 'النص كان مضبوط قبل القص. هل ظلّ متزامن بعده؟' });
    await expect(edited.locator('bdi')).toHaveText(['00:45', '00:35', '00:45']);
    await expect(edited).toContainText('النص تأخّر عشر ثوانٍ');
    await expect(edited).toContainText('ما راجعنا تسجيلًا فعليًا');
    const withoutColor = example.getByRole('region', { name: 'إذا اختفى اللون، بتقدر تميّز النتيجتين؟', exact: true });
    await expect(withoutColor.getByRole('term')).toHaveText(['المحاولة الأولى', 'المحاولة الثانية']);
    await expect(withoutColor.getByRole('definition')).toHaveText([
      'ظهر الواجب بالقائمة. الحفظ في قاعدة البيانات لم يُفحص.',
      'ظلّ طلب الحفظ قيد الانتظار عند انتهاء العرض. النتيجة النهائية غير معروفة، مش فشل مؤكّد.',
    ]);
    await expect(withoutColor).toContainText('هذا فحص لقراءة ملخّص العرض، مش اختبار للحفظ');
    await expect(withoutColor).toContainText('ما فحصنا ملفًا حقيقيًا في المثال');
    await example.getByRole('link', { name: 'افتح قالب العرض وسجّل رابط البديل النصي' }).press('Enter');
    const worksheet = page.locator('#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const draft = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(draft).toHaveValue(PRODUCTION_WORKSHEET_TEXT[20]);
    await expect(draft).toHaveValue(/رابط البديل المسموح، مواضع النص التي فُحص تزامنها عند كتم الصوت/);
    await expect(draft).not.toHaveValue(/00:35|00:45|ظلّ طلب الحفظ قيد الانتظار/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a report for a different record does not prove the save shown in the demo', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    const jump = page.getByRole('link', { name: 'مطابقة دليل الحفظ: إنشاء جديد أم إعادة نتيجة سابقة؟', exact: true });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    const summary = page.locator('#demo-match-run');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (!await example.evaluate((element: HTMLDetailsElement) => element.open)) await summary.press('Enter');
    await expect(example.locator(':scope > p').first().locator('bdi[dir="ltr"]')).toHaveText(['DEMO-17', 'DEMO-11']);
    await expect(example).toContainText('نفس الإصدار، بس مش من نفس المحاولة');
    await expect(example).toContainText('حفظ هذا الواجب في قاعدة الاختبار لسه غير مؤكّد');
    await expect(example).toContainText('اختلاف المعرّف مش دليل إن الحفظ فشل');
    const exportExample = example.getByRole('region', { name: 'ظهر إن التنزيل اكتمل. هل هيك شفنا محتوى التقرير؟' });
    await expect(exportExample.locator('bdi[dir="ltr"]')).toHaveText('assignments-april.pdf');
    await expect(exportExample).toContainText('اكتمل التنزيل حسب المتصفح؛ محتوى التقرير لم يُفحص');
    await expect(exportExample).toContainText('إذا فحصته بعد العرض، سجّلها متابعة منفصلة');
    await expect(exportExample).toContainText('فتح الملف ومطابقة المحتوى لم يُنفّذا في المثال');
    await example.getByRole('link', { name: 'افتح قالب ربط الدليل بمحاولة العرض' }).press('Enter');
    const worksheet = page.locator('#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (!await panel.evaluate((element: HTMLDetailsElement) => element.open)) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/ربط الدليل بمحاولة العرض.*دليل مطابق من نفس المحاولة/);
    await expect(template).toHaveValue(/هل فُتح ملف نفس المحاولة.*محتوى متوقّع ومشاهَد أو لم يُفحص/);
    await expect(template).not.toHaveValue(/DEMO-17|DEMO-11|assignments-april/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md' }).press('Enter'),
    ]);
    expect(readFileSync((await download.path())!, 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the Demo Day worksheet keeps an unshown planned step separate from earlier test evidence', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    const jump = page.getByRole('link', { name: 'مسار مخطّط وما انعرض', exact: true });
    expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await jump.press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-planned-not-shown');
    const summary = page.locator('#demo-planned-not-shown');
    await expect(summary).toBeFocused();
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('مخطّط، لم يُعرض');
    await expect(example).toContainText('مش دليل إنه فشل أو إنه ما اتفحص من قبل');
    await expect(example).toContainText('لا تقول إن الجمهور شاف الرفض أو راجع التقرير');
    const question = example.getByRole('region', { name: 'الجمهور سأل عن حالة ما جرّبناها أصلًا. شو نحكي؟', exact: true });
    await expect(question).toBeVisible();
    await expect(question).toContainText('إعلانها بقارئ الشاشة لسه ما فحصناه');
    await expect(question).toContainText('غياب الفحص مش دليل إن الإعلان فشل');
    await expect(question).toContainText('كمحاولة منفصلة بعد العرض');
    await example.getByRole('link', { name: 'افتح قالب توثيق ما لم يُعرض' }).press('Enter');
    const worksheet = page.locator('#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/ما كان مخطّطًا ولم يُعرض:.*دليل منفصل إن وُجد دون نسبته للعرض/);
    await expect(template).toHaveValue(/طريقة العرض: لم يُعرض بعد/);
    await expect(template).toHaveValue(/سؤال من الجمهور عن حالة غير مفحوصة:.*السؤال بلا أسماء.*معرّف المتابعة/);
    await expect(template).not.toHaveValue(/رفض العنوان الفارغ|انتهى وقت العرض|قارئ الشاشة بيعلن التأكيد/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md' }).press('Enter'),
    ]);
    const downloaded = await download.createReadStream();
    const chunks: Uint8Array[] = [];
    for await (const chunk of downloaded) chunks.push(chunk);
    expect(Buffer.concat(chunks).toString('utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the Demo Day case distinguishes presenter output from one viewer’s screen', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-planned-not-shown');
    const summary = page.locator('#demo-planned-not-shown');
    const example = summary.locator('..');
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await example.getByRole('link', { name: 'افتح مثال شاشة المشاهد', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-viewer-scope');
    const viewerSummary = page.locator('summary#demo-viewer-scope');
    const scope = viewerSummary.locator('..');
    await expect(viewerSummary).toBeFocused();
    if (await scope.getAttribute('open') === null) await viewerSummary.press('Enter');
    await expect(scope).toHaveAttribute('open', '');
    await expect(scope.getByRole('link', { name: 'رابط مثال شاشة المشاهد', exact: true })).toHaveAttribute('href', '#demo-viewer-scope');
    await expect(scope).toContainText('ظهر الواجب عند المقدّم، لكن مشاهدًا واحدًا ما شافه');
    await expect(scope).toContainText('ما انتحقّقنا شو ظهر عند الباقي');
    await expect(scope).toContainText('مش كإثبات للتخزين أو نتيجة للعرض الأصلي');
    await expect(scope).toContainText('ما ظهر عنده مباشرة');
    await expect(scope).toContainText('ظهر له لما شغّل التسجيل لاحقًا');
    await expect(scope).toContainText('مش إن المشاركة المباشرة وصلت له وقتها');
    await expect(scope).toContainText('اتركه غير مؤكّد');
    await scope.getByRole('link', { name: 'افتح قالب توثيق ما شافه المشاهد' }).press('Enter');
    const worksheet = page.locator('#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/ما ظهر لكل طرف، مصدر الملاحظة، وما بقي غير مؤكّد/);
    await expect(field).toHaveValue(/ما ظهر مباشرة وما ظهر في التسجيل، ووقت ومصدر كل ملاحظة/);
    await expect(field).not.toHaveValue(/ظهر الواجب عند المقدّم|مشاهدًا واحدًا ما شافه|ظهر له لما شغّل التسجيل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('a shared viewer example link opens the exact disclosure in a fresh tab', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/20#demo-viewer-scope');
  const summary = page.locator('summary#demo-viewer-scope');
  await expect(summary).toBeFocused();
  await expect(summary).toBeInViewport();
  const panel = summary.locator('..');
  await expect(panel).toHaveAttribute('open', '');
  await expect(panel).toContainText('ظهر له لما شغّل التسجيل لاحقًا');
  await panel.getByRole('link', { name: 'ارجع لنفس المثال في فهرس العرض', exact: true }).press('Enter');
  const index = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
  await expect(page).toHaveURL('/learn/production/20#demo-index-link-demo-viewer-scope');
  const row = index.getByRole('link', { name: 'الفرق بين شاشة المقدّم وشاشة المشاهد' });
  await expect(row).toBeFocused();
  await expect(row).toHaveAttribute('href', '#demo-viewer-scope');
});

test('rehearsal catches up on visibility change without trusting the device clock or counting paused time', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    let elapsed = 0;
    let visibility: DocumentVisibilityState = 'visible';
    Object.defineProperty(performance, 'now', { value: () => elapsed });
    Object.defineProperty(document, 'visibilityState', { get: () => visibility });
    const interval = window.setInterval.bind(window);
    window.setInterval = (handler, timeout, ...args) => {
      // Suppress the rehearsal interval so only the return-to-tab event can catch up.
      return interval(timeout === 200 ? () => {} : handler, timeout, ...args);
    };
    Object.assign(window, {
      moveRehearsalTestTime(ms: number, nextVisibility: DocumentVisibilityState, wallTime: number) {
        elapsed = ms;
        Date.now = () => wallTime;
        visibility = nextVisibility;
        document.dispatchEvent(new Event('visibilitychange'));
      },
    });
  });
  const move = (ms: number, visibility: DocumentVisibilityState, wallTime: number) => page.evaluate(
    ([elapsed, state, wall]) => (window as typeof window & {
      moveRehearsalTestTime(ms: number, nextVisibility: DocumentVisibilityState, wallTime: number): void;
    }).moveRehearsalTestTime(elapsed, state, wall), [ms, visibility, wallTime] as const,
  );
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const rehearsal = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  const time = rehearsal.getByRole('timer');
  await expect(rehearsal).toContainText('التنقّل لتبويب ثاني ما بوقّف التدريب');
  await rehearsal.getByRole('button', { name: 'ابدأ التدريب' }).press('Enter');
  await move(35_000, 'hidden', 999_999_999);
  await expect(time).toContainText('3:00');
  await move(35_000, 'visible', 1);
  await expect(time).toContainText('2:25');
  const pause = rehearsal.getByRole('button', { name: 'وقّف مؤقتًا' });
  await expect(pause).toBeFocused();
  await pause.press('Enter');
  await move(500_000, 'hidden', 500);
  await move(500_000, 'visible', 100);
  await expect(time).toContainText('2:25');
  await expect(rehearsal.getByRole('status')).toContainText('متوقف مؤقتًا');
  await rehearsal.getByRole('button', { name: 'كمّل التدريب' }).press('Enter');
  await move(700_000, 'visible', 200);
  await expect(time).toContainText('0:00');
  await expect(rehearsal.getByRole('status')).toHaveText('خلصت الثلاث دقائق.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('pausing with zero elapsed time is distinct from never starting the rehearsal', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(performance, 'now', { value: () => 0 });
  });
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const rehearsal = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  const time = rehearsal.getByRole('timer');
  const status = rehearsal.getByRole('status');
  const reset = rehearsal.getByRole('button', { name: 'صفّر المؤقّت' });
  const start = rehearsal.getByRole('button', { name: 'ابدأ التدريب', exact: true });
  const pause = rehearsal.getByRole('button', { name: 'وقّف مؤقتًا', exact: true });
  const resume = rehearsal.getByRole('button', { name: 'كمّل التدريب', exact: true });
  await expect(reset).toHaveCount(0);
  await start.press('Enter');
  await expect(pause).toBeFocused();
  await expect(reset).toBeVisible();
  await pause.press('Enter');
  await expect(resume).toBeFocused();
  await expect(status).toHaveText('متوقف مؤقتًا عند: احكِ المشكلة');
  await expect(time).toContainText('3:00');
  await resume.press('Enter');
  await expect(pause).toBeFocused();
  await expect(status).toHaveText('الآن: احكِ المشكلة');
  await reset.press('Enter');
  const confirmation = rehearsal.getByRole('group', { name: 'تصفّر مؤقّت التدريب؟' });
  await expect(confirmation.getByRole('button', { name: 'لا، خلي الوقت' })).toBeFocused();
  await confirmation.getByRole('button', { name: 'أكّد التصفير', exact: true }).press('Enter');
  await expect(start).toBeFocused();
  await expect(reset).toHaveCount(0);
  await expect(status).toHaveText('المؤقّت لسه ما بلّش.');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

for (const javaScriptEnabled of [true, false]) {
  test(`a demo claim counts attempts separately from people (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20');
      const index = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
      const jump = index.getByRole('link', { name: 'عدد المحاولات مش عدد المستخدمين' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      const summary = page.locator('#demo-attempts-not-users');
      const example = summary.locator('..');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await summary.press('Enter');
      await expect(example).toHaveAttribute('open', '');
      await expect(example).toContainText('١٠ من ١٠ محاولات على نسخة الاختبار، نفّذها شخصان من الفريق');
      await expect(example).toContainText('عدد الأشخاص غير معروف');
      await expect(example).toContainText('فحص الاستخدام لأول مرة لسه ما انعمل');
      await example.getByRole('link', { name: 'افتح قالب توثيق نطاق النتيجة' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
      const draft = page.locator('#demo-case-study-worksheet');
      await expect(draft).toBeFocused();
      if (!javaScriptEnabled && await draft.locator('..').getAttribute('open') === null) await draft.press('Enter');
      await expect(draft.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/١٠ من ١٠/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('same-browser reload in a recording does not establish server persistence', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-case-index');
    const index = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
    await index.getByRole('link', { name: 'بقاء السجل بعد تحديث نفس المتصفح', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-same-browser-reload');
    const heading = page.locator('summary#demo-same-browser-reload');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    for (const text of ['الحفظ بالخادم لم يُتحقّق منه', 'تغيير المتصفح وحده ما بيثبت كتابة السجل', 'لا تمسح بيانات متصفحك الأساسي', 'الفحص المقترح لم يُنفّذ']) await expect(example).toContainText(text);
    await example.getByRole('link', { name: 'افتح قالب توثيق التحديث ومصدر القراءة', exact: true }).press('Enter');
    const worksheet = page.locator('summary#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/هل كان نفس ملف المتصفح.*معرّف السجل ومصدر القراءة.*جُرّبت جلسة مستقلة/);
    await expect(field).not.toHaveValue(/الواجب ظلّ ظاهر/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await file.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an expiring demo link separates a successful access check from availability at review time', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-case-index');
    await page.getByRole('navigation', { name: 'أمثلة قرارات العرض' })
      .getByRole('link', { name: 'أمان مشاركة التسجيل', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-sharing-check');
    const heading = page.locator('#demo-sharing-check');
    await expect(heading).toBeFocused();
    const example = heading.locator('..');
    if (await example.getAttribute('open') === null) await heading.press('Enter');
    await expect(example.locator('p').filter({ hasText: /ولو الرابط بيفتح اليوم/ })).toContainText('الرابط بينتهي قبل المراجعة');
    await expect(example).toContainText('نجاح فتحه الخميس ما بيثبت إن دليل الفيديو متاح الأحد');
    await expect(example).toContainText('لا توسّع الصلاحيات لمجرّد إن الرابط بينتهي');
    const template = example.getByRole('link', { name: 'ارجع للقالب وسجّل شو فحصت قبل المشاركة', exact: true });
    expect((await template.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await template.press('Enter');
    const worksheet = page.locator('#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' }))
      .toHaveValue(/وقت فحص الوصول، وقت انتهاء الرابط والمنطقة الزمنية، موعد المراجعة/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the demo guides the reviewer to the evidence for one claim (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const route = '/learn/production/20';
      await page.goto(route);
      const nav = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' });
      await nav.getByRole('link', { name: 'وين بالملف دليل الجملة؟', exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#demo-pin-evidence');
      const summary = page.locator('summary#demo-pin-evidence');
      const answer = summary.locator('..');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled && await answer.getAttribute('open') === null) await summary.press('Enter');
      await expect(answer).toContainText('ظل العدد صفرًا بعده ضمن مدة الفحص');
      await expect(answer).toContainText('مش عدم إنشاء سجل');
      await expect(answer).toContainText('بيقدر المراجع يلاقي الصف بالمعرّف والصفحة');
      await expect(answer).toContainText('ما في تقرير فعلي مرفق');
      const jump = answer.getByRole('link', { name: 'افتح قالب توثيق موضع الدليل' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL(route + '#demo-case-study-worksheet');
      const sheet = page.locator('summary#demo-case-study-worksheet');
      const panel = sheet.locator('..');
      await expect(sheet).toBeFocused();
      if (!javaScriptEnabled && await panel.getAttribute('open') === null) await sheet.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/موضع الدليل في الملف:.*الجملة التي يدعمها.*الصفحة أو عنوان القسم ومعرّف الحالة.*ما لا يثبته/);
      await expect(field).not.toHaveValue(/SAVE-04|الصفحة ٣/);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: case-study.md' }).press('Enter'),
      ]);
      expect(download.suggestedFilename()).toBe('case-study.md');
      expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
      await page.goBack();
      await expect(page).toHaveURL(route + '#demo-pin-evidence');
      await expect(answer).toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the demo worksheet hands off observed evidence to the separate blank portfolio index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20#demo-case-study-worksheet');
      const worksheet = page.locator('#demo-case-study-worksheet');
      if (!javaScriptEnabled && await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
      const bridge = page.getByRole('region', { name: 'شو بتنقل من العرض لفهرس أدلة المشروع؟' });
      await expect(bridge).toContainText('لم تُعرض');
      await expect(bridge).toContainText('لم تُفحص');
      const direct = bridge.getByRole('link', { name: 'راجع مثال تحديد موضع الدليل داخل التقرير', exact: true });
      expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const link = bridge.getByRole('link', { name: 'افتح قالب فهرس أدلة المشروع', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-sheet-source');
      const summary = page.locator('#portfolio-sheet-source');
      await expect(summary).toBeFocused();
      const index = summary.locator('..');
      if (!javaScriptEnabled && await index.getAttribute('open') === null) await summary.press('Enter');
      await expect(index.getByRole('heading', { name: 'تقرير واحد فيه أكثر من نتيجة. وين أشير داخل الملف؟' })).toBeVisible();
      const source = index.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toBeVisible();
      await expect(source).not.toHaveValue(/QA-11|QA-12/);
      await page.goBack();
      if (!javaScriptEnabled && await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
      await direct.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-exact-evidence');
      const exampleTitle = page.locator('#portfolio-exact-evidence');
      await expect(exampleTitle).toBeFocused();
      await expect(exampleTitle).toBeInViewport();
      await expect(exampleTitle.locator('..')).toContainText('فتح التقرير لحاله ما بيثبت كل الحالات');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the manual fallback demo does not turn a missing AI suggestion into a demonstrated feature', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    const opener = page.getByRole('navigation', { name: 'أمثلة قرارات العرض' }).getByRole('link', { name: 'عرض المسار اليدوي بدل اقتراح الذكاء', exact: true });
    await opener.press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-manual-fallback');
    const summary = page.locator('#demo-manual-fallback');
    const example = summary.locator('..');
    await expect(summary).toBeFocused();
    if (await example.getAttribute('open') === null) await summary.press('Enter');
    await expect(example).toContainText('فكتبنا العنوان يدويًا');
    await expect(example).toContainText('جودته لم تُفحص');
    await expect(example).toContainText('بقاء الواجب بعد إعادة التحميل لم يُفحص');
    await expect(example).toContainText('ما شغّلنا نموذجًا أو نفّذنا عرضًا حيًا');
    await example.getByRole('link', { name: 'افتح قالب توثيق المسار اليدوي في العرض' }).press('Enter');
    const sheet = page.locator('#demo-case-study-worksheet');
    const panel = sheet.locator('..');
    await expect(sheet).toBeFocused();
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا تحوّلت للمسار اليدوي:.*آخر خطوة في المسار الأصلي.*ما ظهر للجمهور.*بقي غير معروف/);
    await expect(blank).not.toHaveValue(/فكتبنا العنوان يدويًا/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md' }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await blank.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a new rehearsal starts without inheriting the previous rehearsal pause', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const region = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  const state = region.getByRole('status');
  await region.getByRole('button', { name: 'ابدأ التدريب' }).press('Enter');
  await page.clock.fastForward(5_000);
  await region.getByRole('button', { name: 'وقّف مؤقتًا' }).press('Enter');
  await page.clock.fastForward(10_000);
  await region.getByRole('button', { name: 'كمّل التدريب' }).press('Enter');
  await page.clock.fastForward(181_000);
  await expect(state).toHaveText('خلصت الثلاث دقائق.');
  await expect(region).toContainText('وقت التوقّف مش محسوب');

  await region.getByRole('button', { name: 'ابدأ من جديد' }).press('Enter');
  await expect(region.getByRole('button', { name: 'وقّف مؤقتًا' })).toBeFocused();
  await page.clock.fastForward(181_000);
  await expect(state).toHaveText('خلصت الثلاث دقائق.');
  await expect(region).toContainText('العدّ مشي بدون ما توقّفه');
  await expect(region).toContainText('المؤقّت ما بيقدر يعرف');
  await expect(region).not.toContainText('وقت التوقّف مش محسوب');
});

test('a working link in source slides does not prove the delivered file links to evidence', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-pin-evidence');
    const summary = page.locator('#demo-pin-evidence');
    const details = summary.locator('..');
    if (await details.getAttribute('open') === null) await summary.press('Enter');
    const example = page.locator('#demo-final-link').locator('..');
    await expect(example).toContainText('الرابط اشتغل في المصدر؛ ما اشتغل من الملف المسلّم');
    await expect(example).toContainText('هذا عائق وصول، مش فشل للاختبار');
    await expect(example).toContainText('مرجعًا مسموحًا وقابلًا للنسخ');
    const numbering = details.getByRole('region', { name: 'أضفنا غلافًا للتقرير. على أي صفحة صار الدليل؟' });
    await expect(numbering).toContainText('الصفحة الرابعة من الملف، بينما الرقم المطبوع أسفلها ظلّ ٣');
    await expect(numbering).toContainText('رابع صفحة في الملف (٣ مطبوعة)');
    await expect(numbering).toContainText('وتأكد إن الصف نفسه ما انحذف');
    const pdfCheck = numbering.getByRole('link', { name: 'راجع فحص البحث والنسخ من ملف PDF' });
    expect((await pdfCheck.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await details.getByRole('link', { name: 'افتح قالب توثيق موضع الدليل' }).press('Enter');
    const worksheet = page.locator(new URL(page.url()).hash);
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const field = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/نتيجة فتح الموضع من الملف النهائي/);
    await expect(field).toHaveValue(/إذا تغيّر ترقيم صفحات الدليل: .*ترتيب الصفحة في العارض والرقم المطبوع.*عنوان القسم ومعرّف الحالة/);
    await expect(field).not.toHaveValue(/QA-31/);
    await expect(field).not.toHaveValue(/المراجع استلم|ما اشتغل من الملف المسلّم/);
    await pdfCheck.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-pdf-text-layer');
    const textCheck = page.locator('#release-pdf-text-layer');
    await expect(textCheck).toBeInViewport();
    await expect(textCheck.locator('..')).toContainText('النسخ لم يُفحص');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`rehearsal preparation links open exact evidence without starting time (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20#demo-rehearsal-title');
      const timer = page.getByRole('region', { name: 'مؤقّت التدريب على العرض', exact: true });
      const summary = timer.getByText('شو أجهّز قبل ما أشغّل المؤقّت؟', { exact: true });
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      const prepare = summary.locator('..');
      await expect(prepare.getByRole('listitem')).toHaveCount(3);
      await expect(prepare).toContainText('مدخلًا اصطناعيًا معروفًا');
      await expect(prepare).toContainText('بالتقرير المرتبط بالنسخة والمحاولة');
      await expect(prepare).toContainText('ما تعرضها كتأكيد على محاولة العرض الحي');
      for (const [label, id] of [
        ['راجع كيف تحدّد موضع الدليل', 'demo-pin-evidence'],
        ['راجع كيف تذكر مصدر التسجيل', 'demo-older-recording'],
      ]) {
        const link = prepare.getByRole('link', { name: label, exact: true });
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/learn/production/20#' + id);
        const target = page.locator('#' + id);
        await expect(target).toBeFocused();
        await expect(target).toBeInViewport();
      }
      if (javaScriptEnabled) {
        await expect(timer.getByRole('status')).toHaveText('المؤقّت لسه ما بلّش.');
        await expect(timer.getByRole('timer')).toContainText('3:00');
      } else {
        await expect(timer.getByRole('timer')).toHaveCount(0);
        await expect(timer.getByRole('link', { name: 'ارجع للتقسيم الزمني المكتوب' })).toHaveAttribute('href', '#three-minute-demo');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('dismissing reset preserves both a running and a paused rehearsal clock', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const rehearsal = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  const time = rehearsal.getByRole('timer');
  const status = rehearsal.getByRole('status');
  await rehearsal.getByRole('button', { name: 'ابدأ التدريب', exact: true }).press('Enter');
  const reset = rehearsal.getByRole('button', { name: 'صفّر المؤقّت', exact: true });
  const confirmation = rehearsal.getByRole('group', { name: 'تصفّر مؤقّت التدريب؟' });
  const cancel = confirmation.getByRole('button', { name: 'لا، خلي الوقت' });
  await reset.press('Enter');
  await expect(cancel).toBeFocused();
  await expect(reset).toHaveAttribute('aria-expanded', 'true');
  expect((await cancel.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await page.clock.fastForward(27_000);
  await expect(status).toHaveText('الآن: اعرض رحلة واحدة');
  await expect(time).not.toContainText('3:00');
  await cancel.press('Escape');
  await expect(confirmation).toBeHidden();
  await expect(reset).toBeFocused();
  await expect(reset).toHaveAttribute('aria-expanded', 'false');

  await rehearsal.getByRole('button', { name: 'وقّف مؤقتًا', exact: true }).press('Enter');
  const paused = await time.textContent();
  await reset.press('Enter');
  await expect(cancel).toBeFocused();
  await page.clock.fastForward(65_000);
  await cancel.press('Enter');
  await expect(reset).toBeFocused();
  await expect(time).toHaveText(paused!);
  await expect(status).toHaveText('متوقف مؤقتًا عند: اعرض رحلة واحدة');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('opening a second rehearsal tab is independent and reloading the original does not restore elapsed time', async ({ page, context }) => {
  const path = '/learn/production/20#demo-rehearsal-title';
  const rehearsal = (tab: typeof page) => tab.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto(path);
  const first = rehearsal(page);
  await expect(first).toContainText('بتلاقي مؤقّت جديد مش شغّال');
  await expect(first).toContainText('وقت المحاولة الحالية ما برجع');
  await first.getByRole('button', { name: 'ابدأ التدريب' }).press('Enter');
  await expect(first.getByRole('status')).toHaveText('الآن: احكِ المشكلة');

  const secondPage = await context.newPage();
  try {
    await secondPage.setViewportSize({ width: 320, height: 800 });
    await secondPage.goto(path);
    const second = rehearsal(secondPage);
    await expect(second.getByRole('timer')).toContainText('3:00');
    await expect(second.getByRole('status')).toHaveText('المؤقّت لسه ما بلّش.');
    await page.clock.fastForward(27_000);
    await page.bringToFront();
    await expect(first.getByRole('status')).toHaveText('الآن: اعرض رحلة واحدة');
    await expect(second.getByRole('status')).toHaveText('المؤقّت لسه ما بلّش.');

    await first.getByRole('button', { name: 'وقّف مؤقتًا' }).press('Enter');
    await expect(first.getByRole('status')).toHaveText('متوقف مؤقتًا عند: اعرض رحلة واحدة');
    await expect(first.getByRole('timer')).not.toContainText('3:00');
    await page.reload();
    await expect(page).toHaveURL(path);
    await expect(first.getByRole('status')).toHaveText('المؤقّت لسه ما بلّش.');
    await expect(first.getByRole('timer')).toContainText('3:00');
    await expect(first.getByRole('button', { name: 'ابدأ التدريب' })).toBeEnabled();
    await expect(first.getByRole('button', { name: 'كمّل التدريب' })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await secondPage.close();
  }
});

test('demo timing compares completed pairs without discarding unfinished trials', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-timing-comparison');
    const summary = page.locator('summary#demo-timing-comparison');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'حتى مع نفس البداية، هل نحذف الحالة اللي ما اكتملت؟', exact: true });
    await expect(example.locator('dd').nth(0)).toContainText('الـ٦٠ ثانية هي حدّ الرصد، مش زمن حفظ');
    await expect(example.locator('dd').nth(1)).toContainText('اليدوي ٣ من ٣، وبمساعدة الوكيل ٢ من ٣');
    await expect(example).toContainText('مسار الإكمال اليدوي بعد التعثّر لم يُفحص');
    const order = page.getByRole('region', { name: 'لو المسار الثاني أسرع مهما كان، شو بنستنتج؟', exact: true });
    await expect(order.getByRole('listitem')).toHaveText([
      'المتدرّب الأول: يدوي أولًا في ٥٠ ثانية، وبمساعدة الوكيل ثانيًا في ٣٠ ثانية.',
      'المتدرّب الثاني: بمساعدة الوكيل أولًا في ٤٩ ثانية، ويدوي ثانيًا في ٣١ ثانية.',
    ]);
    await expect(order).toContainText('الحالتين ما بيثبتوا السبب');
    await expect(order).toContainText('قياس المتابعة ما انعمل في المثال.');
    await summary.locator('..').getByRole('link', { name: 'افتح قالب توثيق مقارنة الزمن', exact: true }).press('Enter');
    const sheet = page.locator('summary#demo-case-study-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/لم تكتمل كل محاولات مقارنة الزمن:.*المكتمل من إجمالي كل مسار.*الحالات المشتركة المكتملة/);
    await expect(field).toHaveValue(/ترتيب مساري مقارنة الزمن:.*جاء أولًا وثانيًا لكل مشارك برمز.*لم يُقس/);
    await expect(field).not.toHaveValue(/٣ من ٣|٢ من ٣|٤٠، ٤٥|٤٩ ثانية|٣١ ثانية/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('holding Enter changes the rehearsal controls only once per deliberate press', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const rehearsal = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  const action = rehearsal.getByRole('button', { name: 'ابدأ التدريب', exact: true });
  const status = rehearsal.getByRole('status');
  await expect(action).toBeEnabled();
  await action.focus();
  const holdEnter = async () => {
    await page.keyboard.down('Enter');
    try {
      await page.keyboard.down('Enter');
    } finally { await page.keyboard.up('Enter'); }
  };
  await holdEnter();
  const pause = rehearsal.getByRole('button', { name: 'وقّف مؤقتًا', exact: true });
  await expect(pause).toBeFocused();
  await expect(status).toHaveText('الآن: احكِ المشكلة');
  await page.clock.fastForward(26_000);
  await expect(status).toHaveText('الآن: اعرض رحلة واحدة');
  await holdEnter();
  const resume = rehearsal.getByRole('button', { name: 'كمّل التدريب', exact: true });
  await expect(resume).toBeFocused();
  const pausedTime = await rehearsal.getByRole('timer').textContent();
  await page.clock.fastForward(10_000);
  await expect(rehearsal.getByRole('timer')).toHaveText(pausedTime!);

  const reset = rehearsal.getByRole('button', { name: 'صفّر المؤقّت', exact: true });
  await reset.focus();
  await holdEnter();
  const confirm = rehearsal.getByRole('group', { name: 'تصفّر مؤقّت التدريب؟', exact: true });
  await expect(confirm.getByRole('button', { name: 'لا، خلي الوقت' })).toBeFocused();
  await expect(confirm).toBeVisible();
  await expect(rehearsal.getByRole('timer')).toHaveText(pausedTime!);
  await page.keyboard.press('Escape');
  await expect(reset).toBeFocused();
  await expect(confirm).toBeHidden();
  await expect(rehearsal.getByRole('timer')).toHaveText(pausedTime!);
  await resume.press('Enter');
  await expect(pause).toBeFocused();
  await expect(status).toHaveText('الآن: اعرض رحلة واحدة');
});


test('a paused rehearsal shows elapsed active time without adding the pause', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const region = page.getByRole('region', { name: 'مؤقّت التدريب على العرض' });
  const elapsed = region.getByText('وقت التدريب المنقضي (بدون التوقّف):', { exact: true }).locator('..').locator('dd');
  const remaining = region.getByRole('timer').locator('dd');
  const pauseTime = region.getByText('مجموع وقت التوقّف حتى هسّا:', { exact: true }).locator('..');
  const pauseValue = pauseTime.locator('bdi');
  const seconds = (value: string) => {
    const [minutes, extra] = value.split(':').map(Number);
    return minutes * 60 + extra;
  };
  await expect(elapsed).toHaveCount(0);
  await expect(pauseTime).toHaveCount(0);
  await region.getByRole('button', { name: 'ابدأ التدريب' }).press('Enter');
  await page.clock.fastForward(11_000);
  await region.getByRole('button', { name: 'وقّف مؤقتًا' }).press('Enter');
  await expect(elapsed).toHaveText(/^0:1[1-4]$/);
  const first = await elapsed.innerText();
  expect(seconds(first) + seconds(await remaining.innerText())).toBe(180);
  await page.clock.fastForward(28_000);
  await expect(elapsed).toHaveText(first);
  await expect(pauseTime).toHaveAttribute('aria-live', 'off');
  await expect(pauseTime).toContainText('يشمل التوقفات السابقة والحالية');
  await expect(pauseValue).toHaveText(/^0:2[8-9]$|^0:30$/);
  const firstStopped = seconds(await pauseValue.innerText());
  await region.getByRole('button', { name: 'كمّل التدريب' }).press('Enter');
  await expect(elapsed).toHaveCount(0);
  await expect(pauseTime).toHaveCount(0);
  await page.clock.fastForward(7_000);
  await region.getByRole('button', { name: 'وقّف مؤقتًا' }).press('Enter');
  const second = await elapsed.innerText();
  expect(seconds(second) - seconds(first)).toBeGreaterThanOrEqual(7);
  expect(seconds(second) - seconds(first)).toBeLessThan(12);
  expect(seconds(second) + seconds(await remaining.innerText())).toBe(180);
  await page.clock.fastForward(5_000);
  await expect(elapsed).toHaveText(second);
  const secondStopped = seconds(await pauseValue.innerText());
  expect(secondStopped - firstStopped).toBeGreaterThanOrEqual(5);
  expect(secondStopped - firstStopped).toBeLessThan(9);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await region.getByRole('button', { name: 'صفّر المؤقّت' }).press('Enter');
  await region.getByRole('button', { name: 'أكّد التصفير' }).press('Enter');
  await expect(elapsed).toHaveCount(0);
  await expect(remaining).toHaveText('3:00');
  await expect(pauseTime).toHaveCount(0);
});

test('matching the demo record ID does not prove its older saved value', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 }, acceptDownloads: true });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-match-run');
    const summary = page.locator('summary#demo-match-run');
    await expect(summary).toBeFocused();
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const region = page.getByRole('region', { name: 'المعرّف نفسه، بس الموعد تغيّر بعد العرض. شو بيأكد التقرير؟' });
    await expect(region.locator('bdi[dir="ltr"] code')).toHaveText('DEMO-22');
    await expect(region).toContainText('ظهر الاثنين في واجهة العرض، وتحقّقنا لاحقًا من الأربعاء لنفس السجل');
    await expect(region).toContainText('الموعد المحفوظ لحظة العرض غير مؤكّد');
    await expect(region).toContainText('مش دليل إن حفظ الاثنين فشل');
    const link = region.getByRole('link', { name: 'افتح قالب توثيق قراءة السجل بعد العرض' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const sheet = page.locator('summary#demo-case-study-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا تغيّر السجل بعد العرض:.*القيمة التي ظهرت وقت العرض.*وقت وقيمة القراءة اللاحقة.*غير مؤكّدة/);
    await expect(field).not.toHaveValue(/DEMO-22|ظهر الاثنين|الأربعاء لنفس السجل/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      panel.getByRole('link', { name: 'تنزيل القالب: case-study.md', exact: true }).press('Enter'),
    ]);
    expect(readFileSync(await download.path(), 'utf8')).toBe(await field.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('rehearsal phase markers follow the allotted time without claiming evidence', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.clock.install();
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const region = page.getByRole('region', { name: 'مؤقّت التدريب على العرض', exact: true });
  const phases = region.getByRole('list', { name: 'ترتيب أجزاء التدريب', exact: true });
  const steps = phases.getByRole('listitem');
  await expect(steps).toHaveCount(4);
  await expect(phases.locator('bdi')).toHaveText(['0:00–0:25', '0:25–1:35', '1:35–2:30', '2:30–3:00']);
  await expect(phases.locator('[aria-current]')).toHaveCount(0);
  await expect(steps.first()).toContainText('عند البدء');
  await region.getByRole('button', { name: 'ابدأ التدريب', exact: true }).press('Enter');
  await expect(steps.first()).toHaveAttribute('aria-current', 'step');
  await page.clock.fastForward(26_000);
  await expect(steps.nth(1)).toHaveAttribute('aria-current', 'step');
  await expect(steps.first()).toContainText('مرّ وقته');
  await region.getByRole('button', { name: 'وقّف مؤقتًا', exact: true }).press('Enter');
  await page.clock.fastForward(71_000);
  await expect(steps.nth(1)).toHaveAttribute('aria-current', 'step');
  await expect(steps.nth(1)).toContainText('متوقّف هون');
  await expect(steps.nth(2)).toContainText('لاحقًا');
  await region.getByRole('button', { name: 'كمّل التدريب', exact: true }).press('Enter');
  await page.clock.fastForward(181_000);
  await expect(phases.locator('[aria-current]')).toHaveCount(0);
  await expect(steps.filter({ hasText: 'مرّ وقته' })).toHaveCount(4);
  await expect(region).toContainText('انتهاء المؤقّت ما بيثبت إنك عرضت كل الخطوات');
  await region.getByRole('button', { name: 'ابدأ من جديد', exact: true }).press('Enter');
  await expect(steps.first()).toHaveAttribute('aria-current', 'step');
  await expect(steps.nth(1)).toContainText('لاحقًا');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: 'print' });
  await expect(phases).toBeHidden();
});

for (const javaScriptEnabled of [true, false]) {
  test(`the demo introduction has touch-sized evidence links (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      const intro = '/learn/production/20#three-minute-demo';
      await page.goto(intro);
      const guide = page.getByRole('region', { name: 'اعرض مشروعك في ثلاث دقائق', exact: true });
      const practice = guide.getByRole('link', { name: 'تمرين اختيار نوع الاختبار', exact: true });
      const portfolio = guide.getByRole('link', { name: 'افتح قالب أدلة ملف الإنجاز', exact: true });
      for (const link of [practice, portfolio]) {
        const bounds = (await link.boundingBox())!;
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        await link.focus();
        await expect(link).toBeFocused();
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await practice.focus();
      await page.keyboard.press('Tab');
      await expect(portfolio).toBeFocused();
      await portfolio.press('Enter');
      await expect(page).toHaveURL('/learn/production#portfolio-evidence');
      await expect(page.locator('#portfolio-evidence')).toBeFocused();
      await page.goto(intro);
      await practice.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#test-level-title');
      await expect(page.locator('#test-level-title')).toBeFocused();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`the demo worksheet records a blank color-independent readability check (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      const route = '/learn/production/20';
      await page.goto(route + '#demo-case-study-worksheet');
      const worksheet = page.locator('#demo-case-study-worksheet');
      await expect(worksheet).toBeFocused();
      if (!javaScriptEnabled) await worksheet.press('Enter');
      const panel = worksheet.locator('..');
      const draft = panel.getByRole('textbox', { name: 'قالب Markdown' });
      const blankField = '- إذا اللون بيميّز حالات في ملخّص العرض: [نسخة الملف النهائي، النص بجانب كل حالة، شو بقي ملتبسًا عند القراءة بدون الاعتماد على اللون / لم يُفحص / لا ينطبق]';
      await expect(draft).toHaveValue(PRODUCTION_WORKSHEET_TEXT[20]);
      expect((await draft.inputValue()).split('\n')).toContain(blankField);
      const exampleLink = panel.getByRole('link', { name: 'راجع مثال قراءة حالات العرض بدون لون', exact: true });
      expect((await exampleLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await exampleLink.press('Enter');
      await expect(page).toHaveURL(route + '#demo-status-without-color');
      const example = page.getByRole('region', { name: 'إذا اختفى اللون، بتقدر تميّز النتيجتين؟', exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      const back = example.getByRole('link', { name: 'ارجع للقالب وسجّل فحص وضوح الحالات', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL(route + '#demo-case-study-worksheet');
      await expect(worksheet).toBeFocused();
      await expect(draft).toHaveValue(PRODUCTION_WORKSHEET_TEXT[20]);
      await expect(draft).not.toHaveValue(/النتيجة النهائية غير معروفة|نقطة خضراء/);
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('a portrait crop of a desktop recording is not narrow viewport evidence', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-edited-evidence');
    const summary = page.locator('#demo-edited-evidence');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const sample = page.getByRole('region', { name: 'الفيديو صار عمودي بعد القصّ. هل جرّبنا واجهة الموبايل؟', exact: true });
    await expect(sample.locator('bdi[dir="ltr"]')).toHaveText(['1280px', '320px']);
    await expect(sample).toContainText('رحلة الحفظ على شاشة ضيّقة لم تُفحص');
    await expect(sample).toContainText('تجربة عرض ضيّق بالماوس ما تثبت تجربة لمس حقيقية');
    const qa = sample.getByRole('link', { name: 'راجع الفرق بين عرض الموبايل وفحص اللمس' });
    expect((await qa.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const worksheetLink = sample.getByRole('link', { name: 'افتح قالب توثيق عرض المتصفح الفعلي' });
    await worksheetLink.press('Enter');
    await expect(page).toHaveURL(/#demo-case-study-worksheet$/);
    const worksheet = page.locator('#demo-case-study-worksheet');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    await expect(worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/1280px|320px/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a clickable evidence link does not prove the file was included in the delivered archive', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-pin-evidence');
    const summary = page.locator('#demo-pin-evidence');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'الرابط موجود، بس هل ملف الدليل ضمن حزمة التسليم؟', exact: true });
    await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['evidence/save-check.pdf', 'case-study.md', 'QA-24']);
    await expect(example).toContainText('الرابط قابل للضغط، بس ملف الدليل نفسه مش ضمن الحزمة');
    await expect(example).toContainText('هذا مش دليل إن نتيجة الاختبار غلط');
    await expect(example).toContainText('ما استخرجنا حزمة فعلية');
    await expect(example.getByRole('link', { name: 'راجع مثال الفحص من الحزمة بدل مجلد العمل' })).toHaveAttribute('href', '/learn/production/17#clean-start-delivered-archive');
    const link = example.getByRole('link', { name: 'افتح قالب توثيق دليل الحزمة', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
    const sheet = page.locator('#demo-case-study-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/QA-24|evidence\/save-check\.pdf/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a clean replacement recording does not make an old caption file shareable', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-sharing-check');
    const summary = page.locator('#demo-sharing-check');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'الفيديو الجديد ببيانات تدريب. هل النص المصاحب من نفس النسخة؟', exact: true });
    await expect(example).toContainText('استبدال الفيديو وحده ما بيحدّث النص');
    await expect(example).toContainText('النص المصاحب غير صالح للمشاركة');
    await expect(example).toContainText('لا تقل إن العرض متاح بالنص');
    await expect(example).toContainText('ما فحصنا أو شاركنا ملفات حقيقية');
    const link = example.getByRole('link', { name: 'افتح قالب مراجعة النص قبل المشاركة', exact: true });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
    const sheet = page.locator('#demo-case-study-worksheet');
    await expect(sheet).toBeFocused();
    const panel = sheet.locator('..');
    if (await panel.getAttribute('open') === null) await sheet.press('Enter');
    await expect(panel.getByRole('textbox', { name: 'قالب Markdown' })).not.toHaveValue(/الصورة الجديدة روجعت/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('the demo distinguishes less hands-on work from a longer time to a correct result', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20#demo-timing-comparison');
    const summary = page.locator('#demo-timing-comparison');
    if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
    const example = page.getByRole('region', { name: 'قلّ وقت الشغل بإيدك. هل وصلت النتيجة أسرع؟', exact: true });
    await expect(example).toContainText('قلّ العمل المباشر في هذه المحاولة بمقدار ٢٨ ثانية');
    await expect(example).toContainText('٤٥ بدل ٤٠ ثانية؛ النتيجة وصلت بعد ٥ ثوانٍ إضافية');
    await expect(example).toContainText('لا تفترض إن وقت الانتظار صار وقتًا مُستفادًا منه');
    const link = example.getByRole('link', { name: 'افتح قالب فصل العمل المباشر عن الانتظار' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const target = (await link.getAttribute('href'))!;
    await link.press('Enter');
    const worksheet = page.locator(target);
    await expect(worksheet).toBeFocused();
    const panel = worksheet.locator('..');
    if (await panel.getAttribute('open') === null) await worksheet.press('Enter');
    const blank = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/إذا اختلف العمل المباشر عن زمن الرحلة: .*زمن الوصول إلى نتيجة صحيحة بكل مسار/);
    await expect(blank).not.toHaveValue(/٢٨ ثانية|٤٥ بدل ٤٠/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`the worksheet opens the exact report numbering example and back (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20#demo-case-study-worksheet');
      const summary = page.locator('#demo-case-study-worksheet');
      const panel = summary.locator('..');
      if (javaScriptEnabled) await expect(panel).toHaveAttribute('open', '');
      else if (await panel.getAttribute('open') === null) await summary.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      const original = await field.inputValue();
      const exampleLink = panel.getByRole('link', { name: 'راجع مثال اختلاف رقم الصفحة في الملف والمطبوع' });
      expect((await exampleLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => { downloads += 1; });
      await exampleLink.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-final-page-number');
      const title = page.locator('#demo-final-page-number');
      await expect(title).toBeFocused();
      await expect(title).toBeInViewport();
      const section = title.locator('..');
      await expect(section).toContainText('رابع صفحة في الملف (٣ مطبوعة)');
      const back = section.getByRole('link', { name: 'ارجع لقالب توثيق ترقيم الدليل' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
      await expect(summary).toBeFocused();
      await expect(field).toHaveValue(original);
      expect(downloads).toBe(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.emulateMedia({ media: 'print' });
      await expect(exampleLink).toBeHidden();
      await expect(back).toBeHidden();
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`first demo summary aligns with the timeline and does not claim an unshown result (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20#three-minute-demo');
      const exercise = page.getByRole('region', { name: 'اعرض مشروعك في ثلاث دقائق' });
      const timeline = exercise.getByRole('list').first();
      const phases = await timeline.locator('li > bdi').allTextContents();
      expect(phases).toHaveLength(4);
      const forward = exercise.getByRole('link', { name: 'شوف كيف تكتب أول ملخّص عرض', exact: true });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads = 0;
      page.on('download', () => downloads++);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-first-case-study');
      const card = page.getByRole('region', { name: 'أول ملخّص: من خطة العرض إلى ما ظهر للجمهور' });
      await expect(card.getByRole('heading')).toBeFocused();
      await expect(card.getByRole('heading')).toBeInViewport();
      expect(await card.locator('ol li strong bdi').allTextContents()).toEqual(phases);
      await expect(card).toContainText('بطاقة افتراضية للتعلّم');
      await expect(card).toContainText('الرفض مخطّط، لم يُعرض');
      await expect(card).toContainText('إذا ما عندك قراءة مستقلة');
      await expect(card).toContainText('كدليل منفصل لم يُعرض');
      await expect(card).toContainText('ما قسنا زمن عرض فعلي');
      const apply = card.getByRole('link', { name: 'ابدأ ملخّص مشروعك في القالب الفارغ', exact: true });
      expect((await apply.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await apply.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-case-study-blank');
      const blank = page.getByRole('region', { name: 'نص قالب عرض المشروع الفارغ' });
      await expect(blank.getByRole('heading')).toBeFocused();
      const field = blank.getByRole('textbox', { name: 'قالب Markdown' });
      const template = await field.inputValue();
      expect(template).toContain('طريقة العرض: لم يُعرض بعد');
      expect(template).not.toContain('الرفض مخطّط، لم يُعرض');
      expect(downloads).toBe(0);
      const [download] = await Promise.all([page.waitForEvent('download'), blank.getByRole('link', { name: 'تنزيل القالب: case-study.md', exact: true }).press('Enter')]);
      expect(readFileSync((await download.path())!, 'utf8')).toBe(template);
      await blank.getByRole('link', { name: 'ارجع لمثال أول ملخّص عرض', exact: true }).press('Enter');
      await expect(card.getByRole('heading')).toBeFocused();
      if (javaScriptEnabled) await expect(page.locator('#demo-case-study-worksheet').locator('..').locator('button').filter({hasText:'نسخ القالب'})).toBeEnabled();
      await card.getByRole('link', { name: 'ارجع لمثال ما لم يُعرض', exact: true }).press('Enter');
      const planned = page.locator('#demo-planned-not-shown');
      await expect(planned).toBeFocused();
      if (javaScriptEnabled) await expect(planned.locator('..')).toHaveAttribute('open','');
      else if (await planned.locator('..').getAttribute('open') === null) await planned.press('Enter');
      await planned.locator('..').getByRole('link', { name: 'راجع الملخّص بعد انتهاء وقت العرض', exact: true }).press('Enter');
      await expect(card.getByRole('heading')).toBeFocused();
      await exercise.getByRole('link', { name: 'تخطّ الأمثلة وافتح قالب العرض الفارغ', exact: true }).press('Enter');
      await expect(blank.getByRole('heading')).toBeFocused();
      expect(downloads).toBe(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`handoff evidence verifies the file revision separately from a working link (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }, testInfo) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/20#demo-case-study-worksheet');
      const worksheetTitle = page.locator('#demo-case-study-worksheet');
      const worksheet = worksheetTitle.locator('..');
      if (!(await worksheet.evaluate(node => (node as HTMLDetailsElement).open))) await worksheetTitle.press('Enter');
      const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
      expect(await source.inputValue()).toContain('مرجع النسخة المراجَعة والنسخة المسلّمة وبصمة آمنة إن توفّرت');
      expect(await source.inputValue()).not.toContain('ملف R2 مختلف');
      const jump = worksheet.getByRole('link', { name: 'راجع مثال تغيّر الملف على نفس الرابط' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-replaced-evidence-file');
      const title = page.locator('#demo-replaced-evidence-file');
      await expect(title).toBeFocused();
      await expect(title).toBeInViewport();
      const section = title.locator('..');
      await expect(section).toContainText('نفس الرابط، وبقي اسم الملف ومعرّف الحالة موجودين');
      await expect(section).toContainText('اختلفت بصمة الملف عن R1');
      await expect(section).toContainText('ممكن التغيير بس تنسيق أو تنقيح');
      await expect(section).toContainText('محتوى الدليل وحدوده وإذن مشاركته لم تُراجع بعد');
      await expect(section).toContainText('مش صحة الادعاء أو إذن مشاركته');
      await expect(section).toContainText('مراجعة R2 لم تُنفّذ');
      await expect(section.getByRole('link', { name: 'جرّب مقارنة البايتات في المختبر الإضافي' })).toHaveAttribute('href', '#demo-handoff-evidence-lab');
      await section.screenshot({ path: testInfo.outputPath('evidence-replacement-320.png') });
      const back = section.getByRole('link', { name: 'ارجع لقالب توثيق تغيّر نسخة الدليل' });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
      await expect(worksheetTitle).toBeFocused();
      await expect(source).toHaveValue(PRODUCTION_WORKSHEET_TEXT[20]);
      await context.setOffline(true);
      const [file] = await Promise.all([page.waitForEvent('download'), worksheet.getByRole('link', { name: 'تنزيل القالب: case-study.md', exact: true }).press('Enter')]);
      expect(file.suggestedFilename()).toBe('case-study.md');
      expect(readFileSync((await file.path())!, 'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[20]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('completed rehearsal exports only explicit timer notes and never modifies the blank case study',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.clock.install();
  await page.goto('/learn/production/20#demo-rehearsal-title');
  const region=page.getByRole('region',{name:'مؤقّت التدريب على العرض'});
  const note=region.getByRole('link',{name:/نزّل قراءة المؤقّت فقط/});
  const timer=region.getByRole('timer');
  const downloads:string[]=[];
  page.on('download',file=>downloads.push(file.suggestedFilename()));
  await expect(note).toHaveCount(0);
  await region.getByRole('button',{name:'ابدأ التدريب'}).press('Enter');
  await page.clock.fastForward(20_000);
  await region.getByRole('button',{name:'وقّف مؤقتًا'}).press('Enter');
  await page.clock.fastForward(30_000);
  await expect(note).toHaveCount(0);
  await region.getByRole('button',{name:'كمّل التدريب'}).press('Enter');
  await page.clock.fastForward(180_000);
  await expect(timer).toContainText('0:00');
  await expect(note).toHaveAttribute('download','demo-rehearsal-timer-note.md');
  await expect(note).toHaveAccessibleDescription(/بدون نص العرض أو بيانات المشروع.*لا يعدّل قالب دراسة الحالة ولا يثبت نتيجة العرض/);
  expect((await note.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  expect(downloads).toEqual([]);
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(()=>{document.documentElement.style.fontSize='';});
  const pause=(await region.getByText(/مجموع وقت التوقّف خارج العدّ/).locator('bdi').innerText()).trim();
  expect(pause).toMatch(/^0:3[01]$/);
  // Inspect the actual native download, not merely the data URL.
  await context.setOffline(true);
  const [file]=await Promise.all([page.waitForEvent('download'),note.press('Enter')]);
  const chunks:Uint8Array[]=[];for await(const chunk of await file.createReadStream())chunks.push(chunk);
  const bytes=Buffer.concat(chunks).toString('utf8');
  expect(file.suggestedFilename()).toBe('demo-rehearsal-timer-note.md');
  expect(bytes).toContain('وقت العدّ المنقضي: 3:00');
  expect(bytes).toContain('هل توقّف العدّ مؤقتًا؟ نعم');
  expect(bytes).toContain('مجموع وقت التوقّف خارج العدّ: '+pause);
  expect(bytes).toContain('ما عُرض فعلًا: [دوّن ملاحظتك يدويًا]');
  expect(bytes).toContain('مش دليل نجاح للعرض أو للحفظ');
  expect(downloads).toEqual(['demo-rehearsal-timer-note.md']);
  await context.setOffline(false);
  await region.getByRole('link',{name:'افتح قالب العرض لتدوّن ملاحظاتك'}).press('Enter');
  const sheet=page.locator('#demo-case-study-worksheet');
  await expect(sheet).toBeFocused();
  const field=sheet.locator('..').getByRole('textbox',{name:'قالب Markdown'});
  await expect(field).toHaveValue(/لم يُعرض بعد/);
  await expect(field).not.toHaveValue(/قراءة مؤقّت التدريب المحلي|هل توقّف العدّ مؤقتًا؟ نعم/);
  await region.getByRole('button',{name:'صفّر المؤقّت'}).press('Enter');
  await region.getByRole('button',{name:'أكّد التصفير'}).press('Enter');
  await expect(note).toHaveCount(0);
  await expect(timer).toContainText('3:00');
  await expect(region.getByRole('button',{name:'ابدأ التدريب'})).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

for(const javaScriptEnabled of [true,false]){
  test(`mean task savings and total time savings answer different questions (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/learn/production/20#demo-timing-comparison');
      const summary=page.locator('#demo-timing-comparison');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:'متوسط نسب التوفير ٣٠٪. هل وقت المهمتين كله قلّ ٣٠٪؟',exact:true});
      await expect(example.locator('bdi[dir="ltr"]')).toHaveText(['(50% + 10%) / 2 = 30%','(110 - 95) / 110 × 100 ≈ 13.6%']);
      await expect(example).toContainText('يعطي كل مهمة الوزن نفسه');
      await expect(example).toContainText('١١٠ ثوانٍ يدويًا، و٩٥ بمساعدة الوكيل');
      await expect(example).toContainText('فرق ١٥ ثانية');
      await expect(example).toContainText('نسبة التوفير لتلك المهمة غير قابلة للحساب');
      await expect(example).toContainText('افصلها عن أزمنة المهام المكتملة');
      await expect(example).toContainText('لا تعتبرها توفيرًا ماليًا');
      await expect(example).toContainText('ما قسنا تطبيقًا أو استدعينا نموذجًا');

      // Arithmetic on the illustrative paired durations, not a live benchmark.
      const pairs=[{manual:10,assisted:5},{manual:100,assisted:90}];
      const total=(key:'manual'|'assisted')=>pairs.reduce((n,pair)=>n+pair[key],0);
      const percent=(manual:number,assisted:number)=>manual===0?null:100*(manual-assisted)/manual;
      const mean=pairs.reduce((n,pair)=>n+percent(pair.manual,pair.assisted)!,0)/pairs.length;
      expect(mean).toBe(30);
      expect(total('manual')).toBe(110);
      expect(total('assisted')).toBe(95);
      expect(percent(total('manual'),total('assisted'))!.toFixed(1)).toBe('13.6');
      expect(percent(0,0)).toBeNull();

      await expect(example.getByRole('link',{name:'راجع كيف توثّق المحاولة غير المكتملة'})).toHaveAttribute('href','#demo-timing-incomplete-attempts');
      const link=example.getByRole('link',{name:'وثّق طريقة تجميع زمن المقارنة في القالب الفارغ'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const heading=page.locator('#demo-case-study-blank');
      await expect(heading).toBeFocused();
      const panel=heading.locator('..'),field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا حسبت نسبة توفير الزمن:.*زمن الأساس والزمن المقارن لكل زوج.*قاعدة متوسط النسب أو نسبة الفرق من الإجمالي والمقام.*الحالات ذات المقام صفر أو غير المكتملة/);
      await expect(field).not.toHaveValue(/13\.6%|٣٠٪|فرق ١٥ ثانية/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: case-study.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`demo replay evidence is not evidence of a new record during the live presentation (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/20#demo-case-index');
      const index=page.getByRole('navigation',{name:'أمثلة قرارات العرض',exact:true});
      const entry=index.getByRole('link',{name:'مطابقة دليل الحفظ: إنشاء جديد أم إعادة نتيجة سابقة؟',exact:true});
      await expect(index.getByRole('link')).toHaveCount(15);
      await expect(entry).toHaveAttribute('href','#demo-match-run');
      expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await entry.press('Enter');
      const summary=page.locator('#demo-match-run');
      await expect(summary).toBeFocused();
      await expect(summary).toContainText('أنشأنا سجلًا جديدًا أم أعدنا نتيجة سابقة');
      const drawer=summary.locator('..');
      if(await drawer.getAttribute('open')===null)await summary.press('Enter');
      const direct=drawer.getByRole('link',{name:'انتقل لمثال إنشاء جديد مقابل إعادة نتيجة سابقة',exact:true});
      await expect(direct).toHaveAttribute('href','#demo-existing-operation-replay');
      expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await direct.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-existing-operation-replay');
      const example=page.getByRole('region',{name:'ردّ الحفظ نجح والمعرّف صحيح. هل أنشأنا واجبًا جديدًا في العرض؟',exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      await expect(example.locator('bdi code')).toHaveText(['OP-DEMO-4','HW-DEMO-4']);
      await expect(example).toContainText('قبل العرض أثبتت قراءة مستقلة وجوده مرة واحدة');
      await expect(example).toContainText('بقاء السجل الواحد بنفس القيم');
      await expect(example).toContainText('إنشاء واجب جديد في العرض الحي لم يُفحص');
      await expect(example).toContainText('نفس المعرّف وحده ما بيحسم');
      await expect(example).toContainText('نوع العملية غير مؤكّد');
      await expect(example).toContainText('ما نفّذنا أي كتابة أو إعادة محاولة حقيقية');
      await expect(example.getByRole('link',{name:'راجع مختبر التزام الطلب ومفتاحه'})).toHaveAttribute('href','/learn/services-selectors#services-replay-atomicity-proof');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const back=drawer.getByRole('link',{name:'ارجع لنفس المثال في فهرس العرض'});
      await expect(back).toHaveAccessibleDescription(await entry.innerText());
      await back.press('Enter');
      await expect(entry).toBeFocused();
      await expect(entry).toBeInViewport();
      await expect(page).toHaveURL('/learn/production/20#demo-index-link-demo-match-run');
      await expect(drawer).toHaveAttribute('open','');
      await entry.press('Enter');
      await expect(summary).toBeFocused();
      await direct.press('Enter');
      await expect(example.getByRole('heading')).toBeFocused();
      const link=example.getByRole('link',{name:'افتح قالب توثيق حالة السجل قبل العرض'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      const sheet=page.locator('#demo-case-study-worksheet');
      await expect(sheet).toBeFocused();
      const panel=sheet.locator('..');
      if(await panel.getAttribute('open')===null)await sheet.press('Enter');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(/إذا كانت الرحلة إنشاءً أو إعادة عملية سابقة:.*سجل مرتبط بها قبل العرض أو غير مؤكّد.*عدد السجلات وقيمها.*نوع العملية المثبت وما لم يُعرض/);
      await expect(field).not.toHaveValue(/OP-DEMO-4|HW-DEMO-4|إنشاء واجب جديد في العرض الحي لم يُفحص/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: case-study.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
