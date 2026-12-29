import { readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {PRODUCTION_WORKSHEET_TEXT} from '../src/data/productionWorksheets';

test('the homepage entry leads to seven ordered lessons and a complete next/previous flow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'افتح مسار الإنتاج' }).click();
  await expect(page).toHaveURL(/\/learn\/production$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const list = page.getByRole('region', { name: 'سبع خطوات لتسليم منتج' });
  await expect(list.locator('a[id^="production-lecture-"]')).toHaveCount(7);
  await expect(list.getByRole('link', { name: /^طبّق المحاضرة/ })).toHaveCount(7);
  await page.getByRole('link', { name: 'ابدأ بالمحاضرة ١٤' }).click();
  for (let number = 14; number <= 20; number++) {
    await expect(page).toHaveURL(new RegExp('/learn/production/' + number + '$'));
    await expect(page.getByRole('heading', { name: 'طبّق على مشروعك' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /مخرج المحاضرة/ })).toBeVisible();
    await expect(page.getByRole('list', { name: 'تسلسل المثال' })).toBeVisible();
    if (number < 20) await page.getByRole('link', { name: /المحاضرة التالية/ }).click();
  }
  await page.getByRole('navigation', { name: 'التنقل بين المحاضرات' }).getByRole('link', { name: /المحاضرة السابقة/ }).click();
  await expect(page).toHaveURL(/\/learn\/production\/19$/);
});

test('the track fits a 390px screen and exposes working lesson links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn');
  await page.getByRole('link', { name: 'افتح مسار الإنتاج' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await fits()).toBe(true);
  await page.locator('#production-lecture-20').click();
  await expect(page).toHaveURL(/\/learn\/production\/20$/);
  expect(await fits()).toBe(true);
  await page.getByRole('link', { name: 'العودة إلى المحاضرات' }).click();
  await expect(page).toHaveURL('/learn/production#production-lecture-20');
  await expect(page.locator('#production-lecture-20')).toBeFocused();
});

test('a beginner can personalize, copy, and advance through the guided prompts on mobile', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/prompts');
  await page.getByRole('link', { name: 'افتح البرومبتات الموجّهة للمبتدئ' }).click();
  await expect(page).toHaveURL(/\/learn\/production\/start$/);
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const promptDetails = workshop.locator('details').filter({ has: page.locator('textarea[id^="prompt-"]') });
  await expect(promptDetails).toHaveCount(7);
  await workshop.getByRole('textbox', { name: 'فكرة المشروع' }).fill('أداة تعليمية للطلاب');
  await expect(workshop.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/أداة تعليمية للطلاب/);
  await workshop.getByRole('button', { name: /نسخ البرومبت/ }).click();
  await expect(workshop.getByRole('status').filter({ hasText: 'تم النسخ' })).toHaveText('تم النسخ');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('أداة تعليمية للطلاب');
  await workshop.getByRole('textbox', { name: 'آخر خطوة أنجزتها' }).fill('حددنا المستخدم والمشكلة');
  const stepTwo = promptDetails.nth(1);
  await stepTwo.locator('summary').click();
  await expect(stepTwo.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/حددنا المستخدم والمشكلة/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('link', { name: 'تابع إلى المحاضرة ١٤' }).click();
  await expect(page).toHaveURL(/\/learn\/production\/14$/);
  const lecture = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  await expect(lecture.locator('details')).toHaveCount(2);
  await expect(page.locator('main')).not.toContainText(/TaskFlow/i);
});

test('beginners can opt in to local progress, resume after reload, and turn off saving', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const promptDetails = workshop.locator('details').filter({ has: page.locator('textarea[id^="prompt-"]') });
  await expect(promptDetails).toHaveCount(7);
  const storage = workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' });
  await expect(storage).not.toBeChecked();
  await workshop.getByRole('textbox', { name: 'فكرة المشروع' }).fill('أداة لتنظيم المواعيد');
  await expect.poll(() => page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'))).toBeNull();
  await storage.check();
  await workshop.getByRole('button', { name: 'تحققت من النتيجة، كمّل' }).click();
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '1');
  await expect(promptDetails.nth(1).locator('summary')).toBeFocused();
  await page.reload();
  await expect(storage).toBeChecked();
  await expect(workshop.getByRole('textbox', { name: 'فكرة المشروع' })).toHaveValue('أداة لتنظيم المواعيد');
  await expect(promptDetails.nth(1).getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/أداة لتنظيم المواعيد/);
  await storage.uncheck();
  await page.reload();
  await expect(storage).not.toBeChecked();
  await expect(workshop.getByRole('textbox', { name: 'فكرة المشروع' })).toHaveValue('');
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '0');
});

test('turning off workshop saving does not imply that a blocked deletion succeeded', async ({ page }) => {
  await page.addInitScript(() => {
    const remove = Storage.prototype.removeItem;
    Storage.prototype.removeItem = function (key: string) {
      if (this === window.localStorage && key === 'ai-agents:beginner-workshop:v1' && sessionStorage.getItem('test-workshop-remove-blocked')) {
        throw new DOMException('Removal blocked in this test', 'SecurityError');
      }
      return remove.call(this, key);
    };
  });
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const idea = workshop.getByRole('textbox', { name: 'فكرة المشروع', exact: true });
  const remember = workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' });
  const stored = () => page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'));
  await idea.fill('فكرة اختبار محفوظة');
  await remember.check();
  await expect.poll(stored).toContain('فكرة اختبار محفوظة');
  await page.evaluate(() => sessionStorage.setItem('test-workshop-remove-blocked', '1'));
  await remember.uncheck();
  await expect(workshop.getByRole('alert')).toContainText('ما قدرنا نمسح النسخة القديمة');
  await expect(workshop.getByRole('alert')).toContainText('الحفظ الجديد متوقّف في هذه الجلسة');
  await idea.fill('فكرة اختبار لهذه الجلسة فقط');
  expect(await stored()).toContain('فكرة اختبار محفوظة');

  await page.evaluate(() => sessionStorage.removeItem('test-workshop-remove-blocked'));
  await workshop.getByRole('button', { name: 'أعد محاولة مسح النسخة المحفوظة' }).press('Enter');
  await expect.poll(stored).toBeNull();
  await expect(workshop.getByText('انمسحت النسخة المحفوظة. اللي كتبته في هالجلسة لسه ظاهر.', { exact: true })).toBeVisible();
  await expect(remember).not.toBeChecked();
  await expect(remember).toBeFocused();
  await expect(idea).toHaveValue('فكرة اختبار لهذه الجلسة فقط');
});

test('an open workshop in another tab does not rewrite a deleted saved draft', async ({ page, context }) => {
  const route = '/learn/production/start';
  const label = 'احفظ تقدّمي وفكرتي على هذا المتصفح';
  await page.goto(route);
  await page.getByRole('textbox', { name: 'فكرة المشروع', exact: true }).fill('فكرة تجريبية مشتركة');
  await page.getByRole('checkbox', { name: label }).check();
  const stored = () => page.evaluate(() => localStorage.getItem('ai-agents:beginner-workshop:v1'));
  await expect.poll(stored).toContain('فكرة تجريبية مشتركة');

  const other = await context.newPage();
  await other.goto(route);
  const otherRemember = other.getByRole('checkbox', { name: label });
  const otherIdea = other.getByRole('textbox', { name: 'فكرة المشروع', exact: true });
  await expect(otherRemember).toBeChecked();
  await expect(otherIdea).toHaveValue('فكرة تجريبية مشتركة');

  await page.getByRole('checkbox', { name: label }).uncheck();
  await expect(otherRemember).not.toBeChecked();
  await expect(other.getByText('انمسحت النسخة المحفوظة بتبويب ثاني. اللي كتبته هنا ما تغيّر، والحفظ متوقّف.', { exact: true })).toBeVisible();
  await expect(otherIdea).toHaveValue('فكرة تجريبية مشتركة');
  await otherIdea.fill('تعديل غير محفوظ');
  await expect.poll(stored).toBeNull();
  await otherRemember.check();
  await expect.poll(stored).toContain('تعديل غير محفوظ');
});

test('the beginner example explains scope and verification before the workshop', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/production/start');

  const example = page.getByRole('region', { name: 'كيف تحوّل فكرة عامة لأول ميزة؟' });
  const cards = example.locator(':scope > ol').getByRole('listitem');
  await expect(cards).toHaveCount(3);
  await expect(cards.nth(0)).toContainText('ينسى موعد التسليم');
  await expect(cards.nth(1)).toContainText('أجّل تسجيل الدخول والإشعارات');
  await expect(cards.nth(2)).toContainText('الإضافة بدون اسم');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole('link', { name: 'افتح ورشة المشروع' }).click();
  await expect(page).toHaveURL(/#project-prompts$/);
  await expect(page.getByRole('textbox', { name: 'فكرة المشروع' })).toHaveValue('');
});

test('the workshop recommends the earliest unverified step even after exploring a later one', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/production/start');

  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const recommended = workshop.getByRole('button', { name: 'افتح الخطوة المقترحة' });
  const idea = workshop.locator('#step-idea');
  const scope = workshop.locator('#step-scope');
  await expect(recommended).toHaveAttribute('aria-controls', 'step-idea-content');
  await scope.click();
  await expect(scope.locator('xpath=..')).toHaveAttribute('open', '');

  await recommended.focus();
  await recommended.press('Enter');
  await expect(idea).toBeFocused();
  await expect(scope.locator('xpath=..')).not.toHaveAttribute('open', '');
  await workshop.getByRole('button', { name: 'تحققت من النتيجة، كمّل' }).click();

  await expect(recommended).toHaveAttribute('aria-controls', 'step-scope-content');
  await expect(scope).toBeFocused();
  await expect(workshop.getByRole('progressbar')).toHaveAttribute('value', '1');
});

test('lecture 14 compares expected and observed behavior without crowding a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/14');

  const trace = page.getByRole('region', { name: 'تتبّع زر «حفظ الواجب»' });
  await expect(trace).toBeVisible();
  await expect(trace.getByText('الملاحظ في المثال', { exact: true })).toHaveCount(2);
  await expect(trace.getByText('أعاد الخادم معرّف الواجب', { exact: false })).toBeVisible();
  await expect(trace.getByText('وبقيت القائمة كما هي.', { exact: false })).toBeVisible();
  await expect(trace.getByText('افحص كيف تستقبل الواجهة نتيجة الحفظ', { exact: false })).toBeVisible();
  await expect(trace.getByText('ونتيجة إعادة التجربة بعد الإصلاح.', { exact: false })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.getByRole('link', { name: /المحاضرة التالية/ }).click();
  await expect(page).toHaveURL(/\/learn\/production\/15$/);
  await expect(trace).toHaveCount(0);
});

test('lecture 14 never counts a temporary row as saved and preserves the draft on explicit rejection', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/14');
  const exercise = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
  const feedback = exercise.getByRole('status');
  const labels = exercise.locator(':scope > div.no-print > dl > div > dd'); // live values, not the fixed print scenario
  const start = exercise.getByRole('button', { name: 'حاكِ ضغط زر الحفظ' });
  const writes: string[] = [];
  page.on('request', request => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) writes.push(request.url()); });
  await expect(start).toBeEnabled();
  await start.press('Enter');
  await expect(feedback).toBeFocused();
  await expect(labels).toHaveText(['واجب البرمجة', 'واجب البرمجة · بانتظار التأكيد', 'لا يوجد']);
  await exercise.getByRole('button', { name: 'حاكِ رفض الخادم' }).press('Enter');
  await expect(feedback).toBeFocused();
  await expect(labels).toHaveText(['واجب البرمجة', 'ما في صف بالقائمة', 'لا يوجد']);
  await expect(feedback).toContainText('رفض الحفظ صراحةً');
  await exercise.getByRole('button', { name: 'ارجع لبداية المحاكاة' }).press('Enter');
  await start.press('Enter');
  await expect(feedback).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(exercise.getByRole('button', { name: 'حاكِ قبول الخادم' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(labels).toHaveText(['أُغلقت بعد التأكيد', 'واجب البرمجة · حُفظ بتأكيد الخادم', 'واجب واحد']);
  expect(writes).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  await exercise.getByRole('link', { name: 'مثال الحفظ مع انقطاع الاتصال' }).press('Enter');
  await expect(page).toHaveURL('/learn/frontend-backend-integration#uncertain-write-title');
  await expect(page.getByRole('heading', { name: 'انقطع الاتصال بعد الإرسال: هل سجّل الخادم الطلب؟' })).toBeInViewport();
});

test('lecture 14 distinguishes a conflicting saved edit from the preserved draft without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14');
    const question = page.getByText('فتحنا نفس الواجب بتبويبين. أي تعديل لازم يبقى؟', { exact: true });
    const example = question.locator('..');
    await expect(example.getByText('مسودة التبويب الثاني', { exact: true }).locator('..')).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example.getByText('الحالة المحفوظة', { exact: true }).locator('..')).toContainText('الأربعاء');
    await expect(example.getByText('مسودة التبويب الثاني', { exact: true }).locator('..')).toContainText('الخميس يظل مسودة');
    await expect(example).toContainText('لا تعد إرسال المسودة تلقائيًا');
    await expect(example).toContainText('افحص السجل بقراءة جديدة');
    const worksheet = page.getByText('افتح قالب توثيق رحلة الحفظ', { exact: true });
    await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/عند تعديل السجل من مكانين/);
    await expect(blank).not.toHaveValue(/الأربعاء|الخميس/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(example.getByRole('heading', { name: 'شو توثّق بفحص التعارض؟' })).toBeVisible();
    await expect(example).toContainText('المتوقّع ما يطلع طلب كتابة جديد');
    await expect(example).toContainText('لقطة المسودة ما بتثبت قيمة السجل المحفوظة');
    await expect(example).toContainText('سجّل «لم يُنفّذ»');
    const secondConflict = example.getByText('شو لو تغيّر الموعد مرة ثانية بعد المراجعة؟', { exact: true });
    await secondConflict.press('Enter');
    await expect(secondConflict).toBeFocused();
    const answer = example.getByText('راجع الجواب: أي موعد محفوظ وأي موعد مسودة؟', { exact: true });
    const reply = answer.locator('..').getByText(/الجمعة تظل محفوظة، والخميس يظل مسودة/);
    await expect(reply).toBeHidden();
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(reply).toContainText('يقارنه بالإصدار ٣ عند الكتابة');
    await expect(reply).toContainText('لا يبدّل التطبيق الإصدار إلى ٣ ويعيد الطلب عن الطالب');
    const evidence = example.getByRole('link', { name: 'وثّق فحوصات التعارض في ورقة الاختبار' });
    expect((await evidence.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await evidence.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
    const evidenceSummary = page.locator('summary#qa-evidence-worksheet');
    await expect(evidenceSummary).toBeFocused();
    if (await evidenceSummary.locator('..').getAttribute('open') === null) await evidenceSummary.press('Enter');
    const qa = evidenceSummary.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(qa).toBeVisible();
    await expect(qa).not.toHaveValue(/الأربعاء|الخميس/);
  } finally {
    await context.close();
  }
});

test('lecture 14 keeps a later edit separate from the confirmed save without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14#save-response-after-edit');
    const question = page.locator('#save-response-after-edit');
    expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await question.press('Enter');
    await expect(question).toBeFocused();
    const answer = question.locator('..');
    await expect(answer.getByText(/تعرض «واجب البرمجة» كسجل محفوظ/)).toBeVisible();
    await expect(answer.getByText(/أبقِ «واجب البرمجة النهائي» كمسودة غير محفوظة/)).toBeVisible();
    await expect(answer).toContainText('ما صار طلب كتابة ثاني بلا قرار الطالب');
    const worksheet = page.locator('#integration-review-worksheet');
    await worksheet.press('Enter');
    const field = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(field).toHaveValue(/إذا عُدّل النص أثناء انتظار التأكيد.*مسودة دون إرسال جديد/);
    await expect(field).toHaveValue(/النتيجة الفعلية: لم يُشغّل/);
    await expect(field).not.toHaveValue(/واجب البرمجة النهائي/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 14 copies a blank integration review template with before-and-after observations', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/14');
  const disclosure = page.getByText('افتح قالب توثيق رحلة الحفظ', { exact: true });
  const panel = disclosure.locator('..');
  const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(template).toBeHidden();
  const artifactLink = page.getByRole('link', { name: 'افتح قالب مراجعة الربط' });
  await artifactLink.press('Enter');
  await expect(page).toHaveURL(/#integration-review-worksheet$/);
  await expect(disclosure).toBeFocused();
  await disclosure.press('Enter');
  await expect(template).toBeHidden();
  await artifactLink.press('Enter');
  await expect(disclosure).toBeFocused();
  await expect(disclosure).toBeInViewport();
  await expect(template).toHaveValue(/بعد الرد وقبل إعادة التحميل/);
  await expect(template).toHaveValue(/النتيجة الفعلية: لم يُشغّل/);
  await expect(panel).toContainText('محاكاة الدرس لا تثبت أن الحفظ اشتغل بمشروعك');
  const copy = panel.getByRole('button', { name: 'نسخ القالب' });
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect(copy.locator('..').getByRole('status')).toHaveText('تم نسخ القالب.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await template.inputValue());
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('lecture 15 explains which level proves each scenario and lets learners retry', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/15');

  const practice = page.getByRole('region', { name: 'أي اختبار يعطيك الدليل اللي بدك إياه؟' });
  const rule = practice.getByRole('group', { name: 'قاعدة الاسم', exact: true });
  const ruleCard = rule.locator('xpath=..');
  const checkRule = ruleCard.getByRole('button', { name: 'تحقّق من اختياري' });
  await expect(checkRule).toBeDisabled();
  const incorrect = rule.getByRole('radio', { name: 'اختبار تكامل', exact: true });
  await incorrect.focus();
  await incorrect.press('Space');
  await expect(incorrect).toBeChecked();
  await checkRule.click();
  await expect(ruleCard.getByRole('status')).toContainText('الأنسب لهدف الحالة: اختبار وحدة');
  await rule.getByRole('radio', { name: 'اختبار وحدة', exact: true }).check();
  await expect(ruleCard.getByRole('status')).toBeEmpty();
  await checkRule.click();
  await expect(ruleCard.getByRole('status')).toContainText('اختيار مناسب');

  const save = practice.getByRole('group', { name: 'الحفظ الفعلي', exact: true });
  await save.getByRole('radio', { name: 'اختبار تكامل', exact: true }).check();
  await save.locator('xpath=..').getByRole('button').click();
  await expect(save.locator('xpath=..').getByRole('status')).toContainText('الخدمة وقاعدة البيانات مع بعض');
  const journey = practice.getByRole('group', { name: 'النتيجة في المتصفح', exact: true });
  await journey.getByRole('radio', { name: 'اختبار من طرف لطرف', exact: true }).check();
  await journey.locator('xpath=..').getByRole('button').click();
  await expect(journey.locator('xpath=..').getByRole('status')).toContainText('ما بيثبت إن القائمة تحدّثت');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.reload();
  await expect(checkRule).toBeDisabled();
  await expect(ruleCard.getByRole('status')).toBeEmpty();
});

test('lecture 15 preserves an answer opened before scripts arrive and can switch to interactive practice', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let releaseScripts!: () => void;
  const gate = new Promise<void>(resolve => { releaseScripts = resolve; });
  await page.route('**/_next/**', async route => {
    if (route.request().resourceType() === 'script') await gate;
    await route.continue();
  });
  try {
    await page.goto('/learn/production/15', { waitUntil: 'commit' });
    const exercise = page.getByRole('region', { name: 'أي اختبار يعطيك الدليل اللي بدك إياه؟' });
    const reading = exercise.getByRole('article').filter({ has: page.getByRole('heading', { name: 'قاعدة الاسم', exact: true }) });
    const answer = reading.locator('summary');
    await expect(answer).toHaveAccessibleName('اقرأ نوع الاختبار المناسب قاعدة الاسم');
    const toggle = exercise.getByRole('button', { name: 'وضع القراءة بدون تصحيح' });
    await expect(toggle).toHaveCount(0);
    await answer.press('Enter');
    await expect(answer.locator('..')).toHaveAttribute('open', '');
    releaseScripts();
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(answer).toBeFocused();
    await expect(answer.locator('..')).toHaveAttribute('open', '');
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toBeFocused();
    const rule = exercise.getByRole('group', { name: 'قاعدة الاسم', exact: true });
    const correct = rule.getByRole('radio', { name: 'اختبار وحدة', exact: true });
    await page.keyboard.press('Tab');
    await expect(correct).toBeFocused();
    await correct.press('Space');
    await rule.locator('..').getByRole('button').press('Enter');
    await expect(rule.locator('..').getByRole('status')).toContainText('اختيار مناسب');
    await toggle.press('Enter');
    await expect(answer.locator('..')).toHaveAttribute('open', '');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    releaseScripts();
  }
});

test('lecture 15 labels a browser mock honestly and links to the exact simulation without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const question = page.getByText('لو اختبار المتصفح نجح بردّ تمثيلي، شو أثبت؟', { exact: true });
    const answer = question.locator('..');
    const link = answer.getByRole('link', { name: 'ارجع لمحاكاة الصف المؤقت والتأكيد' });
    await expect(link).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(answer).toContainText('الواجهة استقبلت الردّ التمثيلي وحدثّت القائمة');
    await expect(answer).toContainText('خدمة الحفظ الحقيقية وقاعدة البيانات ما انجرّبوا');
    await expect(answer).toContainText('اقرأ نفس الواجب بمعرّفه');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    await link.press('Enter');
    await expect(page).toHaveURL(/\/learn\/production\/14#save-preview-title$/);
    const target = page.locator('#save-preview-title');
    await expect(target).toBeInViewport();
    expect(await target.evaluate(node => node.getBoundingClientRect().top)).toBeGreaterThanOrEqual(70);
  } finally {
    await context.close();
  }
});

test('lecture 15 records both outcomes when a browser test passes on retry without claiming a fix', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15');
    const question = page.getByText('فشل الاختبار وبعدين نجح على نفس النسخة. شو نكتب؟', { exact: true });
    const example = question.locator('..');
    await expect(example.getByText('المحاولة الأولى', { exact: true })).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example.getByText('المحاولة الأولى', { exact: true }).locator('..')).toContainText('فشل: ما ظهر السجل');
    await expect(example.getByText('إعادة نفس الحالة', { exact: true }).locator('..')).toContainText('نجح عند الإعادة');
    await expect(example).toContainText('وجوده بالقائمة عند الإعادة ما بيثبت إن الحفظ الثاني أنشأه');
    await expect(example).toContainText('سجّل نتيجة الإعادة «غير مؤكدة»');
    await expect(example).toContainText('ولا تستبدل الفشل بنجاح الإعادة');
    await expect(example).toContainText('ما ثبت إصلاح');
    const worksheet = page.getByText('افتح قالب توثيق أدلة الاختبار', { exact: true });
    await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(blank).toHaveValue(/احتفظ بنتيجة كل محاولة/);
    await expect(blank).toHaveValue(/دليل استقلال الإعادة:.*حالة البيانات قبل كل محاولة، معرّف المحاولة الجديدة/);
    const [qaFile] = await Promise.all([page.waitForEvent('download'), worksheet.locator('..').getByRole('link', { name: 'تنزيل القالب: qa-evidence.md' }).press('Enter')]);
    expect(readFileSync(await qaFile.path(), 'utf8')).toBe(await blank.inputValue());
    await expect(blank).not.toHaveValue(/فشل: ما ظهر السجل/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 16 explains approval, unsupported details, and manual fallback', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/16');
  const example = page.getByRole('region', { name: 'من اقتراح إلى واجب يختار الطالب حفظه' });
  const caseHeadings = example.getByRole('heading', {
    level: 3,
    name: /^(مسودة مطابقة للنص|موعد غير موجود في النص|خدمة الاقتراح غير متاحة)$/,
  });
  await expect(caseHeadings).toHaveCount(3);
  const caseCard = (title: string) => example.getByRole('heading', { name: title }).locator('xpath=..');
  await expect(caseCard('مسودة مطابقة للنص')).toContainText('بعد الحفظ الصريح');
  await expect(caseCard('موعد غير موجود في النص')).toContainText('اترك الحقل فارغًا');
  await expect(caseCard('خدمة الاقتراح غير متاحة')).toContainText('أبقِ النص المدخَل');
  await expect(example.getByText('ai-evaluation.md', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await page.setViewportSize({ width: 1280, height: 900 });
  const tops = await caseHeadings.evaluateAll(headings =>
    headings.map(heading => Math.round(heading.getBoundingClientRect().top))
  );
  expect(new Set(tops).size).toBe(1);
});

test('lecture 16 separates structurally valid JSON from unsupported dates in a draft', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const decision = page.getByText('JSON صحيح، بس هل الموعد صحيح؟', { exact: true });
    const answer = decision.locator('..');
    await expect(answer.locator('pre')).toBeHidden();
    await decision.press('Enter');
    await expect(decision).toBeFocused();
    const sample = JSON.parse((await answer.locator('pre').textContent()) ?? 'null');
    expect(sample.dueDate).toBe('2026-12-17');
    await expect(answer).toContainText('الموعد غير مدعوم بالنص');
    await expect(answer).toContainText('اطلب من الطالب اختياره قبل الحفظ');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  } finally {
    await context.close();
  }
});

test('lecture 16 keeps uncertain source dates separate from an explicit correction', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const question = page.getByText('النص ذكر موعدين. هل نعتمد آخر واحد؟', { exact: true });
    const example = question.locator('..');
    await expect(example.locator('dd').first()).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example).toContainText('حوّلت احتمالًا إلى قرار');
    await expect(example).toContainText('اترك الموعد فارغًا');
    await expect(example).toContainText('تصحيح صريح');
    await expect(example).toContainText('قبل التأكيد');
    const template = page.locator('#ai-evaluation-worksheet');
    await template.press('Enter');
    const section = template.locator('..');
    const blank = section.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/تردّد أو تصحيح صريح/);
    const [download] = await Promise.all([page.waitForEvent('download'), section.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter')]);
    const body = readFileSync((await download.path())!, 'utf8');
    expect(body).toBe(await blank.inputValue());
    expect(body).not.toContain('الاثنين أو الثلاثاء');
    expect(body).toContain('الحالة: لم تُختبر');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 16 distinguishes an omitted constraint from an invented detail without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/16');
    const question = page.getByText('الاقتراح ما اخترع معلومة، بس أسقط شرطًا. هل هو كامل؟', { exact: true });
    const example = question.locator('..');
    await expect(example.getByText('فحص الالتزام بالمصدر', { exact: true })).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example).toContainText('شرط «بدون أسماء طلاب» اختفى');
    await expect(example).toContainText('ما في معلومة مخترعة، لكن الاقتراح ناقص');
    await expect(example).toContainText('اعرض النص الأصلي جنب المسودة');
    const worksheet = page.getByText('افتح قالب تقييم الاقتراح أو الحل الأبسط', { exact: true });
    await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/شروط المصدر والقيود التي بقيت أو سقطت/);
    await expect(blank).not.toHaveValue(/بدون أسماء طلاب/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 17 distinguishes clean-start proof and exposes a usable evidence template', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/17');
  const example = page.getByRole('region', { name: 'هل يشتغل المشروع على جهاز زميلك؟' });
  await expect(example.locator('ol').getByRole('listitem')).toHaveCount(3);
  await expect(example.getByText('لا تسجّل تجربة على جهاز آخر', { exact: false })).toBeVisible();
  const retention = example.getByText('شو الفرق بين حفظ المتصفح وحفظ الخادم؟', { exact: true });
  const retest = example.getByText('في بيئة الاختبار، افتح ملف متصفح جديد', { exact: false });
  await expect(retest).toBeHidden();
  await retention.press('Enter');
  await expect(retention).toBeFocused();
  await expect(retest).toContainText('بنفس الحساب التجريبي');
  await expect(retest).toContainText('ما بيثبت تعافيه بعد إعادة تشغيل قاعدة البيانات');
  await expect(example.getByText('السلوك المطلوب مختلف:', { exact: false })).toContainText('بدل ما توعده بالمزامنة');
  const disclosure = example.getByText('افتح قالب دليل التشغيل', { exact: true });
  const template = example.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(template).toBeHidden();
  await disclosure.focus();
  await disclosure.press('Enter');
  await expect(disclosure).toBeFocused();
  await expect(template).toBeVisible();
  await expect(template).toHaveValue(/النتيجة الفعلية قبل إعادة التشغيل وبعدها: لم تُنفّذ التجربة/);
  await expect(template).toHaveValue(/والخدمة التي أعدت تشغيلها فعليًا/);
  await expect(example.locator('code').getByText('local-deployment.md', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('lecture 17 distinguishes a reused image tag from the image actually tested', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const question = page.getByText('نفس وسم الصورة، يعني شغّلنا نفس النسخة؟', { exact: true });
    const example = question.locator('..');
    await expect(example.getByText('الوسم اسم', { exact: true })).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example).toContainText('تطابق الاسم ما بثبت تطابق الصورة');
    await expect(example).toContainText('مش بصمة الوسم اليوم');
    await expect(example).toContainText('الإعدادات والتخزين ممكن يختلفوا');
    await expect(example.getByRole('link', { name: 'مرجع Docker لوسوم الصور وبصماتها' })).toHaveAttribute('href', 'https://docs.docker.com/dhi/explore/security-concepts/digests/');
    const worksheet = page.getByText('افتح قالب دليل التشغيل', { exact: true });
    await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/معرّف الصورة التي اشتغلت فعلًا والمنصة/);
    await expect(blank).not.toHaveValue(/assignments:demo/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 17 separates container startup from readiness of the save journey', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const question = page.getByText('الحاوية اشتغلت. هل صار حفظ الواجب جاهز؟', { exact: true });
    const example = question.locator('..');
    await expect(example.getByText('بداية التشغيل', { exact: true })).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example).toContainText('ظهور الصفحة ما اختبر الحفظ');
    await expect(example).toContainText('اقرأ نفس السجل');
    await expect(example).toContainText('ولا تعِد إرسال الحفظ بصمت');
    const worksheet = page.getByText('افتح قالب دليل التشغيل', { exact: true });
    await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/الجاهزية بعد تشغيل جديد/);
    await expect(blank).not.toHaveValue(/محاولة الحفظ الأولى فشلت/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 18 reveals a separate decision for each staging scenario', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/18');
  const practice = page.getByRole('region', { name: 'ننشر النسخة ولا نوقف؟' });
  const cards = practice.locator(':scope > ol').getByRole('listitem');
  await expect(cards).toHaveCount(4);
  const failure = cards.nth(1).getByText('لا تنقل النسخة إلى الإنتاج.', { exact: true });
  await expect(failure).toBeHidden();
  const answer = cards.nth(1).getByText('راجع القرار', { exact: true });
  await answer.focus();
  await answer.press('Enter');
  await expect(answer).toBeFocused();
  await expect(failure).toBeVisible();
  await expect(cards.nth(0).getByText('أوقف الإصدار قبل النشر.', { exact: true })).toBeHidden();
  await cards.nth(2).getByText('راجع القرار', { exact: true }).click();
  await expect(cards.nth(2).getByText('النسخة جاهزة لمراجعة قرار النشر.', { exact: true })).toBeVisible();
  const skipped = cards.filter({ hasText: 'التشغيل أخضر لكن اختبار الرحلة ما انشغّل' });
  await expect(skipped).toContainText('على نسخة أقدم');
  const waiting = skipped.getByText('خلّي قرار النشر معلّقًا.', { exact: true });
  await expect(waiting).toBeHidden();
  await skipped.getByText('راجع القرار', { exact: true }).press('Enter');
  await expect(waiting).toBeVisible();
  await expect(skipped).toContainText('«لم يُفحص»، مش «ناجح» ولا «فشل»');
  await expect(skipped).toContainText('نفس النسخة المرشّحة في بيئة التجربة');
  await expect(practice.locator('code').getByText('release-checklist.md', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const rows = () => cards.evaluateAll(items => {
    const tops = items.map(item => Math.round(item.getBoundingClientRect().top));
    return [...new Set(tops)].map(top => tops.filter(value => value === top).length);
  });
  expect(await rows()).toEqual([1, 1, 1, 1]);
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect.poll(rows).toEqual([2, 2]);
  await expect(waiting).toBeVisible();
});

test('lecture 18 copies a blank release checklist and links to the exact compatibility example', async ({ page, context }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/learn/production/18');
  const practice = page.getByRole('region', { name: 'ننشر النسخة ولا نوقف؟' });
  const template = practice.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(template).toBeHidden();
  await practice.getByText('افتح قالب دليل قرار الإصدار').press('Enter');
  await expect(template).toHaveValue(/ما لم يُفحص ولماذا/);
  await expect(template).toHaveValue(/ما انشغّل فعلًا \/ ما استُبعد \/ السبب/);
  await expect(template).toHaveValue(/نسخ الواجهة المدعومة \/ نسخة API \/ النتيجة التي ظهرت بكل واجهة/);
  await expect(template).toHaveValue(/ما الذي لا يعيده رجوع الكود/);
  expect(await template.inputValue()).not.toContain('Passed');
  const copy = practice.getByRole('button', { name: 'نسخ القالب' });
  await copy.click();
  await expect(copy.locator('..').getByRole('status')).toHaveText('تم نسخ القالب.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(await template.inputValue());
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

  await practice.getByRole('link', { name: /تغيير اسم عمود بدون كسر النسخة القديمة/ }).click();
  await expect(page).toHaveURL(/\/backend-database-deployment#compatible-column-rename$/);
  const heading = page.getByRole('heading', { name: /غيّر اسم العمود من غير ما تكسر النسخة القديمة/ });
  await expect(heading).toBeInViewport();
  await expect.poll(() => heading.evaluate(node => Math.round(node.getBoundingClientRect().top - (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0)))).toBeGreaterThanOrEqual(8);
});

test('lecture 18 distinguishes old-browser API compatibility from a database migration', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/18');
  const practice = page.getByRole('region', { name: 'ننشر النسخة ولا نوقف؟' });
  const answer = practice.getByText('إذا اشتغلت النسخة الجديدة، هل نتجاهل التبويب القديم؟', { exact: true });
  const solution = answer.locator('..');
  await expect(practice).toContainText('ما في ترحيل قاعدة بيانات في هاي الحالة');
  await expect(solution.getByText('لا. فحص التوافق فشل.', { exact: true })).toBeHidden();
  await answer.press('Enter');
  await expect(answer).toBeFocused();
  await expect(solution).toContainText('أعد نفس الفحص على النسختين');
  await expect(solution).toContainText('«لا ينطبق» مع السبب: هذا الإصدار لا يتضمن ترحيلًا');
  await expect(solution).toContainText('لو فيه ترحيل مطلوب لكن ما جرّبته، اكتب «لم يُفحص»');
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await solution.getByRole('link', { name: 'شوف كيف تغيير اسم حقل JSON يكسر واجهة أقدم' }).press('Enter');
  await expect(page).toHaveURL(/\/backend-architecture-api-contracts#api-old-client-example$/);
  await expect(page.getByRole('heading', { name: 'ردّ 200، ليش اختفى العدد من الواجهة القديمة؟' })).toBeInViewport();
});

test('lecture 18 evaluates a limited rollout separately from the combined metric without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const worksheet = page.locator('#release-decision-worksheet');
    await worksheet.press('Enter');
    const details = worksheet.locator('..');
    const draft = details.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(draft).toHaveValue(/النسخة والعدد والنتيجة لكل مجموعة.*شرط التوسيع أو التوقّف/);
    await expect(draft).not.toHaveValue(/فشل واحد من ٥/);
    const link = details.getByRole('link', { name: 'راجع مثال قرار توسيع التجربة' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/18#release-cohort-expansion');
    const question = page.locator('#release-cohort-expansion');
    await expect(question).toBeFocused();
    await question.press('Enter');
    const answer = question.locator('..');
    await expect(answer.getByText(/فشل واحد من ١٠٠، أي ١٪/)).toBeVisible();
    await expect(answer.getByText(/فشل واحد من ٥، أي ٢٠٪/)).toBeVisible();
    await expect(answer).toContainText('وقّف التوسيع حسب الشرط المتّفق عليه');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 18 requires separate evidence for an exported Arabic document before release', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const question = page.getByText('القائمة بالعربي، هل هيك تأكّدنا من ملف PDF؟', { exact: true });
    const example = question.locator('..');
    await expect(example.getByText('قرار الإصدار', { exact: true })).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example).toContainText('الواجهة فُحصت؛ ملف PDF لم يُفحص');
    const changedLocale = example.getByText('بدّلنا لغة الشاشة. شو لو التنزيل الجديد ظل باللغة القديمة؟', { exact: true });
    const changedOutcome = changedLocale.locator('..').getByText(/تصدير العربي بعد التبديل فشل/);
    await expect(changedOutcome).toBeHidden();
    await changedLocale.press('Enter');
    await expect(changedLocale).toBeFocused();
    await expect(changedOutcome).toContainText('ما نفترض إن السبب التخزين المؤقت');
    await expect(changedOutcome).toContainText('التبديل العكسي لم يُفحص');
    await expect(example).toContainText('راجع اتجاه القراءة واتصال الحروف وأي نص مقصوص');
    const pdfText = example.getByRole('region', { name: 'الملف واضح بالعين. هل النص قابل للبحث والنسخ؟' });
    await expect(pdfText).toContainText('البحث عن العنوان فشل في العارض، والنسخ لم يُفحص');
    await expect(pdfText).toContainText('الصق المعرّف والعنوان في محرّر نص عادي');
    await expect(pdfText).toContainText('لا تفترض من فشل البحث وحده إن الملف كله صور');
    await expect(pdfText).toContainText('المثال ما استخدم ملفًا حقيقيًا');
    await expect(example.locator('bdi[dir="ltr"]').filter({ hasText: 'HW-17/A' })).toBeVisible();
    await expect(example).toContainText('خلّي القرار معلّقًا');
    const worksheet = page.getByText('افتح قالب دليل قرار الإصدار', { exact: true });
    const link = example.getByRole('link', { name: 'افتح قالب توثيق لغة الملف' });
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    await expect(worksheet).toBeFocused();
    if (await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/الملف الذي فتحته فعليًا/);
    await expect(blank).toHaveValue(/إذا اشترط الملف البحث أو النسخ: .*العارض المدعوم.*نتيجة القراءة بالعين والبحث ومطابقة المنسوخ كلٌّ على حدة/);
    await expect(blank).not.toHaveValue(/ملخّص الشبكات/);
    await expect(blank).not.toHaveValue(/HW-17\/A/);
    await expect(blank).toHaveValue(/اللغة المطلوبة عند الطلب، مرجع غير حسّاس يربط الملف بالمحاولة، اللغة التي قرأتها في محتوى الملف/);
    await expect(blank).not.toHaveValue(/تصدير العربي بعد التبديل فشل/);
    const [exported] = await Promise.all([
      page.waitForEvent('download'),
      worksheet.locator('..').getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(exported.suggestedFilename()).toBe('release-checklist.md');
    expect(await readFile(await exported.path(), 'utf8')).toBe(await blank.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 18 separates untested student permissions from a failed authorized save', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18');
    const summary = page.getByText('الحفظ نجح للمشرف. هل جرّبنا رحلة الطالب؟', { exact: true });
    const example = summary.locator('..');
    await expect(example.locator('dd').first()).toBeHidden();
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(example).toContainText('رحلة الطالب «لم تُفحص»');
    await expect(example).toContainText('403');
    await expect(example).toContainText('الفحص فشل لهذا الدور');
    await expect(example).toContainText('لا تعطِ الطالب دور المشرف');
    const template = page.getByText('افتح قالب دليل قرار الإصدار', { exact: true });
    await template.press('Enter');
    const section = template.locator('..');
    const blank = section.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/الأدوار المطلوبة:.*لم يُفحص/);
    const [download] = await Promise.all([page.waitForEvent('download'), section.getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter')]);
    const body = readFileSync((await download.path())!, 'utf8');
    expect(body).toBe(await blank.inputValue());
    expect(body).not.toContain('403');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 19 visualizes failure rates instead of counts at narrow width', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/19');
  const example = page.getByRole('region', { name: 'أخطاء أقل، بس نسبة الفشل أعلى؟' });
  const chart = example.getByRole('figure', { name: 'نسبة فشل الحفظ لكل فترة' });
  await expect(chart).toContainText('٢٠ محاولة فاشلة من ٢٬٠٠٠ محاولة');
  await expect(chart).toContainText('١٢ محاولة فاشلة من ٤٠٠ محاولة');
  const bars = chart.locator('[style*="inline-size"]');
  await expect(bars.nth(0)).toHaveCSS('inline-size', /^[0-9.]+px$/);
  const widths = await bars.evaluateAll(items => items.map(item => item.getBoundingClientRect().width));
  expect(widths).toHaveLength(2);
  expect(widths[1] / widths[0]).toBeCloseTo(3, 2);
  const zero = example.getByText('شو معنى ما ظهر ولا خطأ؟', { exact: true });
  const signals = zero.locator('..');
  await expect(signals.getByText('٠ فشل من ١٠٠ محاولة', { exact: true })).toBeHidden();
  await zero.press('Enter');
  await expect(zero).toBeFocused();
  const readings = signals.locator('dd');
  await expect(readings).toHaveCount(3);
  await expect(readings.nth(0)).toContainText('نسبة الفشل المرصودة ٠٪');
  await expect(readings.nth(1)).toContainText('النسبة غير قابلة للحساب');
  await expect(readings.nth(2)).toContainText('لا توجد بيانات');
  await expect(example.getByText('التوقيت ما بثبت السبب', { exact: false })).toBeVisible();
  await expect(example.getByText('runbook.md', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('lecture 19 preserves partial coverage in the downloaded report without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const question = page.getByText('شو نكتب إذا جزء من نتائج الحفظ ما وصل؟', { exact: true });
    const report = question.locator('..');
    const link = report.getByRole('link', { name: 'نزّل مثال التقرير (Markdown)' });
    await expect(link).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(report).toContainText('التغطية غير معروفة');
    const reading = report.getByText(/٠ فشل من ٦٠ محاولة وصلت نتيجتها/);
    await expect(reading).toContainText('نتيجة ٤٠ محاولة غير معروفة؛ تغطية القياس ٦٠ من أصل ١٠٠ محاولة.');
    await expect(reading).toContainText('ما في دليل كافٍ لإغلاق الحادث.');
    const downloadPromise = page.waitForEvent('download');
    await link.press('Enter');
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('incident-coverage-example.md');
    expect(await readFile((await download.path())!, 'utf8')).toBe('# تقرير تغطية القياس (مثال افتراضي)\n\n' + await reading.innerText() + '\n');
    const toBlank = report.getByRole('link', { name: 'افتح قالب سجل الحادث الفارغ' });
    expect((await toBlank.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await toBlank.press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-runbook-worksheet');
    const worksheet = page.getByText('افتح قالب توثيق نسبة الفشل', { exact: true });
    await expect(worksheet).toBeFocused();
    await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/تغطية القياس: \[اذكر عدد المحاولات/);
    await expect(blank).not.toHaveValue(/٦٠ من أصل ١٠٠/);
    await worksheet.locator('..').getByRole('link', { name: 'ارجع لمثال تغطية القياس' }).press('Enter');
    await expect(page).toHaveURL('/learn/production/19#incident-coverage-example');
    await expect(question).toBeFocused();
    await expect(reading).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 19 links the blank restore-evidence fields to the worked recovery example by keyboard', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const worksheet = page.getByText('افتح قالب توثيق نسبة الفشل', { exact: true });
    const panel = worksheet.locator('..');
    await worksheet.press('Enter');
    const template = panel.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/الحالة: \[تمّ وفُحص \/ لم يُشغّل مع السبب \/ لا ينطبق مع السبب\]/);
    await expect(template).toHaveValue(/نقطة البيانات المستعادة، بداية الانقطاع، وانتهاء فحوص التحقق/);
    await expect(template).not.toHaveValue(/٩٠ دقيقة|٣٣ دقيقة/);
    await expect(panel).toContainText('وجود نسخة احتياطية ما بثبت إنها ترجع');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await panel.getByRole('link', { name: 'افتح المثال المحلول لاستعادة البيانات' }).press('Enter');
    await expect(page).toHaveURL(/\/learn\/project-operations-runbook#restore-drill-title$/);
    const example = page.getByRole('region', { name: 'مثال محلول: هل تنجح الاستعادة ضمن الهدف؟' });
    await expect(example.getByRole('heading')).toBeInViewport();
    await expect(example).toContainText('فجوة فقد البيانات المحتملة: ٩٠ دقيقة');
    await expect(example).toContainText('زمن التعافي في المحاكاة: ٣٣ دقيقة');
  } finally {
    await context.close();
  }
});

test('lecture 19 shows different slow-attempt counts at the same average with no scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const question = page.getByText('متوسط الحفظ نفسه. هل التجربة ظلت بنفس السرعة؟', { exact: true });
    const example = question.locator('..');
    await expect(example.getByText('الفترة الثانية', { exact: true })).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example.getByText('الفترة الأولى', { exact: true }).locator('..')).toContainText('المتوسط ٤٤٠ مللي ثانية؛ ٠ من ١٠٠ تجاوزت ثانيتين');
    await expect(example.getByText('الفترة الثانية', { exact: true }).locator('..')).toContainText('المتوسط لسه ٤٤٠ مللي ثانية؛ ٥ من ١٠٠ تجاوزت ثانيتين');
    await expect(example).toContainText('السبب لسه غير معروف');
    const clocks = example.getByRole('region', { name: 'الخادم ردّ بنفس السرعة. وين طال انتظار الطالب؟' });
    await expect(clocks).toBeVisible();
    await expect(clocks).toContainText('١٨٠٠ مللي ثانية من الضغط حتى إرسال الطلب');
    await expect(clocks).toContainText('لكنه ما بيحدّد السبب');
    await expect(clocks).toContainText('لا تطرح وقتًا مطلقًا من ساعة الخادم من وقت ساعة المتصفّح');
    await expect(clocks).toContainText('توزيع الانتظار غير معروف');
    const worksheet = page.getByText('افتح قالب توثيق نسبة الفشل', { exact: true });
    await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/تعريف حدّ البطء/);
    await expect(blank).toHaveValue(/إذا قست زمن الخادم وزمن المتصفّح: .*بداية ونهاية كل قياس ومصدر ساعته.*ما رصدته قبل الإرسال/);
    await expect(blank).not.toHaveValue(/١٨٠٠ مللي ثانية/);
    await expect(blank).not.toHaveValue(/٤٤٠ مللي ثانية/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 19 keeps network retries separate from final save outcomes without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/19');
    const summary = page.getByText('محاولتان فشلتا. هل فشلت عمليتا حفظ؟', { exact: true });
    const example = summary.locator('..');
    await expect(example.locator('dd').first()).toBeHidden();
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(example).toContainText('٢ من ١٢ محاولة شبكة');
    await expect(example).toContainText('٠ من ١٠ عمليات حفظ انتهت بالفشل');
    await expect(example).toContainText('إذا ما قدرت، سجّل إنها غير مؤكدة');
    await expect(example).toContainText('مش دعوة لإعادة إرسال الحفظ تلقائيًا');
    const template = page.getByText('افتح قالب توثيق نسبة الفشل', { exact: true });
    await template.press('Enter');
    const section = template.locator('..');
    const blank = section.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/وحدة القياس:.*لا تخلط العدّادين/);
    const [download] = await Promise.all([page.waitForEvent('download'), section.getByRole('link', { name: 'تنزيل القالب: runbook.md', exact: true }).press('Enter')]);
    const body = readFileSync((await download.path())!, 'utf8');
    expect(body).toBe(await blank.inputValue());
    expect(body).not.toContain('٢ من ١٢');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 20 presents a three-minute flow, evidence and offline fallback', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/20');
  const plan = page.getByRole('region', { name: 'اعرض مشروعك في ثلاث دقائق' });
  const timeline = plan.locator(':scope > ol').getByRole('listitem');
  await expect(timeline).toHaveCount(4);
  await expect(timeline.locator('bdi')).toHaveText(['0:00–0:25', '0:25–1:35', '1:35–2:30', '2:30–3:00']);
  await expect(plan.getByText('وقل إنها مسجّلة', { exact: false })).toBeVisible();
  const deliverable = plan.locator('p').filter({ hasText: 'رتّب ملف الإنجاز:' });
  await expect(deliverable.getByText('case-study.md', { exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await plan.getByRole('link', { name: 'تمرين اختيار نوع الاختبار' }).click();
  await expect(page).toHaveURL('/learn/production/15#test-level-title');
  await expect(page.locator('#test-level-title')).toBeFocused();
});

test('lecture 17 distinguishes successful assisted startup from untested standalone instructions', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/17');
    const summary = page.getByText('اشتغل بعد رسالة منك. هل التعليمات لحالها كفَت؟', { exact: true });
    const example = summary.locator('..');
    await expect(example.locator('dd').first()).toBeHidden();
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    await expect(example).toContainText('تشغيل بمساعدة');
    await expect(example).toContainText('مجلد تنفيذ الأمر');
    await expect(example).toContainText('إعادة التشغيل من الدليل وحده: لم تُنفّذ');
    const template = page.getByText('افتح قالب دليل التشغيل', { exact: true });
    await template.press('Enter');
    const section = template.locator('..');
    const blank = section.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/المساعدة الإضافية، وأين وثّقتها/);
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      section.getByRole('link', { name: 'تنزيل القالب: local-deployment.md', exact: true }).press('Enter'),
    ]);
    const body = readFileSync((await download.path())!, 'utf8');
    expect(body).toBe(await blank.inputValue());
    expect(body).not.toContain('web/');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('an older demo recording does not establish that the current version saved the task', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    const question = page.getByText('لو التسجيل من نسخة أقدم، شو أحكي للجمهور؟', { exact: true });
    const example = question.locator('..');
    await expect(example.locator('dd').first()).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example).toContainText('هذا تسجيل من النسخة A');
    await expect(example).toContainText('ما بيثبت إن الحفظ تم على B');
    await expect(example).toContainText('انقطاع الاتصال لحاله ما بيثبت إنه فشل');
    await expect(example).toContainText('ابحث عن نتيجة نفس المحاولة بقراءة مصرّح بها قبل أي إعادة إرسال');
    await expect(example).toContainText('نفس رقم الإصدار ما بيخلّي التسجيل دليلًا على المحاولة');
    const heading = page.getByText('افتح قالب عرض الثلاث دقائق', { exact: true });
    await heading.press('Enter');
    const worksheet = heading.locator('..');
    const blank = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/نسخة التسجيل أو اللقطة وما ظهر فيها/);
    await expect(blank).toHaveValue(/غير مؤكدة إذا لم تتحقق منها/);
    await expect(blank).toHaveValue(/متابعة المحاولة بعد العرض:.*وقت القراءة ومصدرها والنتيجة/);
    await expect(blank).toHaveValue(/لا تسجّل المتابعة كأنها ظهرت في العرض الحي/);
    const link = worksheet.getByRole('link', { name: 'تنزيل القالب: case-study.md', exact: true });
    const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(download.suggestedFilename()).toBe('case-study.md');
    const body = readFileSync((await download.path())!, 'utf8');
    expect(body).toBe(await blank.inputValue());
    expect(body).not.toContain('هذا تسجيل من النسخة A');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('lecture 20 turns one fictional audience observation into an unrun next-version trial', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/20');
    const question = page.getByText('كيف تحوّل ملاحظة من العرض لتجربة صغيرة؟', { exact: true });
    const example = question.locator('..');
    await expect(example.getByText('الملاحظة، مش السبب', { exact: true })).toBeHidden();
    await question.press('Enter');
    await expect(question).toBeFocused();
    await expect(example).toContainText('احفظ بقائمتي');
    await expect(example).toContainText('بدون تغيير طريقة الحفظ أو إضافة إرسال');
    await expect(example).toContainText('من غير تلميح');
    await expect(example).toContainText('ولا تقل إن النص الجديد أفضل إذا لسه ما جرّبته');
    const worksheet = page.getByText('افتح قالب عرض الثلاث دقائق', { exact: true });
    await worksheet.press('Enter');
    const blank = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(blank).toHaveValue(/نتيجة التجربة التالية: لم تُجرَ بعد/);
    await expect(blank).not.toHaveValue(/احفظ بقائمتي/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('storage, release, incident and demo evidence remain readable with JavaScript disabled', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14');
    const savePreview = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
    await expect(savePreview.getByRole('button', { name: 'حاكِ ضغط زر الحفظ' })).toHaveCount(0);
    const written = savePreview.getByText('اقرأ حالات تأكيد الحفظ بدون المحاكاة', { exact: true });
    await written.press('Enter');
    const notes = written.locator('..');
    await expect(notes.locator('dt').filter({ hasText: /^قبول صريح$/ })).toBeVisible();
    await expect(notes.locator('dt').filter({ hasText: /^رفض صريح$/ })).toBeVisible();
    await expect(notes.locator('dt').filter({ hasText: /^انقطاع الرد$/ })).toBeVisible();
    await expect(notes.getByText('تعذّر قراءة المتابعة بعد انقطاع الرد', { exact: true })).toBeVisible();
    await expect(notes).toContainText('ما في نتيجة قراءة أصلًا، مش قائمة رجعت فارغة');
    await expect(savePreview.getByRole('button', { name: 'حاكِ تعذّر قراءة المتابعة' })).toHaveCount(0);
    await expect(notes).toContainText('بدون إرسال جديد');
    await expect(notes.locator('bdi code')).toHaveText(['REQ-A17', 'REQ-B24', 'REQ-A17']);
    const review = page.getByText('افتح قالب توثيق رحلة الحفظ', { exact: true });
    await review.press('Enter');
    await expect(review.locator('..').getByRole('textbox', { name: 'قالب Markdown' })).toHaveValue(/النتيجة الفعلية: لم يُشغّل/);
    await expect(review.locator('..').getByRole('button', { name: 'نسخ القالب' })).toBeDisabled();
    await expect(review.locator('..')).toContainText('يمكن تحديد نص القالب ونسخه يدويًا');

    await page.goto('/learn/production/17');
    const storageAnswer = page.getByText('شو الفرق بين حفظ المتصفح وحفظ الخادم؟', { exact: true });
    await storageAnswer.press('Enter');
    await expect(storageAnswer.locator('..')).toContainText('تبويب ثاني على نفس الملف الشخصي مش تجربة مستقلة');

    await page.goto('/learn/production/18');
    const releaseAnswer = page.getByLabel('راجع القرار: التشغيل أخضر لكن اختبار الرحلة ما انشغّل', { exact: true });
    await releaseAnswer.press('Enter');
    await expect(page.getByText('خلّي قرار النشر معلّقًا.', { exact: true })).toBeVisible();
    const rollback = page.getByText('شو بيصير لو رجّعنا الكود لحاله؟', { exact: true });
    await rollback.press('Enter');
    await expect(rollback).toBeFocused();
    await expect(rollback.locator('..')).toContainText('رجوع الكود ما بيرجّع العمود');
    await expect(rollback.locator('..')).toContainText('أجّل النشر إذا كانت خطة الرجوع شرطًا وما ثبتت');
    const compatibility = page.getByText('إذا اشتغلت النسخة الجديدة، هل نتجاهل التبويب القديم؟', { exact: true });
    const answer = compatibility.locator('..').getByText('لا. فحص التوافق فشل.', { exact: true });
    await expect(answer).toBeHidden();
    await compatibility.press('Enter');
    await expect(compatibility).toBeFocused();
    await expect(answer).toBeVisible();
    await expect(compatibility.locator('..')).toContainText('مش في خانة ترحيل القاعدة');
    await expect(compatibility.locator('..')).toContainText('ولا وحدة تعني إن الفحص نجح');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

    await page.goto('/learn/production/19');
    const zero = page.getByText('شو معنى ما ظهر ولا خطأ؟', { exact: true });
    await zero.press('Enter');
    await expect(zero.locator('..')).toContainText('النسبة غير قابلة للحساب');
    await expect(zero.locator('..')).toContainText('لا توجد بيانات');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);

    await page.goto('/learn/production/20');
    const sharing = page.getByText('جاهز تشارك التسجيل؟ جرّب قرارًا قبل النشر', { exact: true });
    const recording = page.getByText('لا تشارك هذا التسجيل.', { exact: false });
    await expect(recording).toBeHidden();
    await sharing.press('Enter');
    await expect(sharing).toBeFocused();
    await expect(recording).toContainText('بحساب وبيانات اصطناعية');
    await expect(sharing.locator('..').getByText('لا تفتح المستودع أو سجل التشغيل الأصلي للجميع.', { exact: false })).toBeVisible();
    await expect(sharing.locator('..').getByText('من حساب بصلاحيات المشاهد', { exact: false })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  } finally {
    await context.close();
  }
});

test('the track cards show each learner deliverable and match the linked lesson', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production');
  const list = page.getByRole('region', { name: 'سبع خطوات لتسليم منتج' });
  const files = ['integration-review.md', 'qa-evidence.md', 'ai-evaluation.md', 'local-deployment.md', 'release-checklist.md', 'runbook.md', 'case-study.md'];
  await expect(list.locator('code')).toHaveText(files);
  await expect(list.locator('a[id^="production-lecture-"]')).toHaveCount(7);
  await expect(list.getByRole('link', { name: /^طبّق المحاضرة/ })).toHaveCount(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  const release = list.locator('a[href="/learn/production/18"]');
  await expect(release).toContainText('نتيجة فحص رحلة أساسية في بيئة التجربة');
  await release.focus();
  await release.press('Enter');
  await expect(page).toHaveURL(/\/learn\/production\/18$/);
  const evidence = page.getByRole('region', { name: /مخرج المحاضرة/ });
  await expect(evidence).toContainText('release-checklist.md');
  await expect(evidence).toContainText('نتيجة فحص رحلة أساسية في بيئة التجربة');
});

test('the lesson contents link works by keyboard and keeps the target below the sticky header', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/15');

  const contents = page.getByRole('navigation', { name: 'داخل المحاضرة' });
  const expectedDestinations = [
    '#lesson-entry', '#lesson-concepts', '#lesson-example', '#lab-title',
    '#gate-title', '#evidence-title', '#project-prompts-title',
    '#qa-evidence-worksheet', '#qa-assertion-reach-lab', '#qa-evidence-example-index',
  ];
  await expect(contents.getByRole('link')).toHaveCount(expectedDestinations.length);
  expect(await contents.getByRole('link').evaluateAll(links=>links.map(link=>link.getAttribute('href')))).toEqual(expectedDestinations);
  await expect(contents.getByRole('link', { name: 'أمثلة تطبيقية من المحاضرة' })).toHaveAttribute('href', '#qa-evidence-example-index');
  for (const link of await contents.getByRole('link').all()) {
    const href = await link.getAttribute('href');
    expect(href).toMatch(/^#/);
    await expect(page.locator(href!)).toHaveCount(1);
  }

  const prompts = contents.getByRole('link', { name: 'البرومبتات' });
  await prompts.focus();
  await prompts.press('Enter');
  await expect(page).toHaveURL(/#project-prompts-title$/);
  const heading = page.locator('#project-prompts-title');
  await expect(heading).toBeFocused();
  await expect.poll(() => heading.evaluate(h => {
    const header = document.querySelector('.site-header-main');
    return h.getBoundingClientRect().top >= (header?.getBoundingClientRect().bottom ?? 0);
  })).toBe(true);
  await expect(page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('lecture 16 supports a documented choice not to add AI', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/16');
  const example = page.getByRole('complementary', { name: 'مثال توثيق قرار بدون نموذج' });
  await expect(example).toContainText('ما بيستخرج موعدًا من نص حر');
  await expect(example).toContainText('فحوص النموذج اللغوي: لا تنطبق');
  await expect(example).toContainText('بقاء الواجب بعد إعادة التحميل: لم يُختبر');
  await expect(page.getByRole('region', { name: 'قبل أن تسلّم' })).toContainText('إذا اخترت الحل الأبسط');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  const prompt = workshop.locator('summary#step-ai-output');
  await expect(prompt).toHaveText('وثّق اختيارك أو صمّم اقتراحًا قابلًا للمراجعة');
  await prompt.click();
  await expect(prompt.locator('xpath=..').getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/إذا لم أستخدم نموذجًا/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('the portfolio sheet copies the seven deliverables from the demo page', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/learn/production/20');
  await page.getByRole('link', { name: 'افتح قالب أدلة ملف الإنجاز' }).click();
  await expect(page).toHaveURL(/\/learn\/production#portfolio-evidence$/);
  const sheet = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
  await sheet.getByText('افتح قالب أدلة ملف الإنجاز', { exact: true }).click();
  await expect(sheet.getByRole('textbox', { name: 'قالب Markdown' })).toBeVisible();
  await sheet.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(sheet.getByRole('status')).toContainText('تم نسخ القالب');
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain('integration-review.md');
  expect(copied).toContain('case-study.md');
  expect(copied.match(/: لم يُشغّل/g)).toHaveLength(7);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test('the evidence sheet links straight to the seven deliverables at phone width without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production#portfolio-evidence');
    const links = page.getByRole('navigation', { name: 'ارجع إلى مخرجات المحاضرات' }).getByRole('link', { name: /^راجع المخرج المطلوب:/ });
    await expect(links).toHaveCount(7);
    expect(await links.evaluateAll(nodes => nodes.map(node => node.getAttribute('href')))).toEqual(
      [14, 15, 16, 17, 18, 19, 20].map(number => `/learn/production/${number}#evidence-title`),
    );
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.getByRole('link', { name: 'راجع المخرج المطلوب: qa-evidence.md', exact: true }).press('Enter');
    await expect(page).toHaveURL(/\/learn\/production\/15#evidence-title$/);
    const target = page.getByRole('heading', { name: /مخرج المحاضرة: qa-evidence\.md/ });
    await expect(target).toBeInViewport();
    expect(await target.evaluate(node => node.getBoundingClientRect().top)).toBeGreaterThanOrEqual(70);
  } finally {
    await context.close();
  }
});

test('if the browser refuses clipboard access, the evidence sheet selects the template', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: () => Promise.reject(new DOMException('Blocked in test', 'NotAllowedError')) },
    });
  });
  await page.goto('/learn/production');
  const sheet = page.getByRole('region', { name: 'اجمع أدلة مشروعك لملف الإنجاز' });
  await sheet.getByText('افتح قالب أدلة ملف الإنجاز', { exact: true }).click();
  await sheet.getByRole('button', { name: 'نسخ القالب' }).click();
  await expect(sheet.getByRole('status')).toContainText('تنسخه يدويًا');
  const template = sheet.getByRole('textbox', { name: 'قالب Markdown' });
  await expect(template).toBeFocused();
  expect(await template.evaluate(node => {
    const field = node as HTMLTextAreaElement;
    return field.selectionStart === 0 && field.selectionEnd === field.value.length;
  })).toBe(true);
});

test('the start page offers distinct paths for an idea, agreed requirements, a reviewed design and a working feature', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/start');

  const choices = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
  await expect(choices.getByRole('article')).toHaveCount(4);
  const newIdea = choices.getByRole('link', { name: 'ابدأ بالموضوع الأول' });
  const approvedDesign = choices.getByRole('link', { name: 'خطّط أول مهمة للواجهة' });
  const existing = choices.getByRole('link', { name: 'افتح مسار الإنتاج' });
  await expect(newIdea).toHaveAttribute('href', '/learn/project-idea-mvp');
  await expect(choices.getByRole('link', { name: 'ارسم أول رحلة مستخدم' })).toHaveAttribute('href', '/learn/user-flow-modeling');
  await expect(approvedDesign).toHaveAttribute('href', '/learn/frontend-architecture-planning');
  await expect(choices.getByRole('link', { name: 'افتح قسم التخطيط في الجلسة التطبيقية' })).toHaveAttribute('href', '/learn/stitch-to-frontend#plan');
  await expect(existing).toHaveAttribute('href', '/learn/production');
  await expect(choices.getByRole('link', { name: 'خارطة المشروع' })).toHaveAttribute('href', '/start#project-path');
  await expect(page.getByRole('region', { name: 'مسار مشروعك' }).getByRole('listitem')).toHaveCount(58);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);

  await approvedDesign.press('Enter');
  await expect(page).toHaveURL(/\/learn\/frontend-architecture-planning$/);
  await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toContainText('تخطيط واجهة المستخدم وهندسة الفرونت إند');
  await page.goBack();
  await expect(page).toHaveURL('/start');

  await existing.focus();
  await existing.press('Enter');
  await expect(page).toHaveURL(/\/learn\/production$/);
  await expect(page.getByRole('link', { name: 'ابدأ بالمحاضرة ١٤' })).toBeVisible();
});

test('agreed requirements lead to one user flow and its exact reference without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    const card = page.getByRole('article').filter({ hasText: 'عندك متطلبات متفق عليها ولسه ما صمّمت الشاشات؟' });
    await expect(card).toContainText('وثّق أي قرار لسه مفتوح');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const lesson = card.getByRole('link', { name: 'ارسم أول رحلة مستخدم', exact: true });
    expect((await lesson.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await lesson.press('Enter');
    await expect(page).toHaveURL('/learn/user-flow-modeling');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('نمذجة مسارات تدفق المستخدم');
    await page.goBack();
    const reference = card.getByRole('link', { name: 'شوف حقول مرجع رحلة المستخدم', exact: true });
    expect((await reference.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await reference.press('Enter');
    await expect(page).toHaveURL('/templates#reference-user-flow');
    const target = page.locator('#reference-user-flow');
    await expect(target.getByRole('heading', { name: 'User Flow Template', exact: true })).toBeInViewport();
    await expect(target).toContainText('غير متاح للتنزيل');
    await page.goBack();
    let downloads = 0;
    page.on('download', () => { downloads += 1; });
    const review = card.getByRole('link', { name: 'سجّل القرار المفتوح في مسودة مراجعة المتطلبات', exact: true });
    expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await review.press('Enter');
    await expect(page).toHaveURL('/templates#starter-prd-review');
    const summary = page.locator('#starter-prd-review');
    await expect(summary).toBeInViewport();
    await summary.press('Enter');
    await expect(summary).toBeFocused();
    const details = summary.locator('..');
    const draft = details.getByLabel('نص مسودة مراجعة PRD', { exact: true });
    await expect(draft).toContainText('الحالة: [مفتوح / تصحيح معتمد / مؤجّل]');
    await expect(draft).toContainText('نوع الملاحظة: [تعارض مع قرار موثّق / سؤال يحتاج قرارًا جديدًا / تحسين صياغة]');
    await expect(draft).toContainText('اكتب لا يوجد قرار موثّق إذا كان السؤال مفتوحًا');
    await expect(draft).not.toContainText('الاعتماد خلال يوم');
    await expect(draft).toContainText('صاحب القرار ومصدره');
    expect(downloads).toBe(0);
    const [file] = await Promise.all([page.waitForEvent('download'), details.getByRole('link', { name: 'تنزيل المسودة: PRD_REVIEW.md', exact: true }).press('Enter')]);
    expect(file.suggestedFilename()).toBe('PRD_REVIEW.md');
    expect(await readFile(await file.path(), 'utf8')).toBe(await draft.textContent());
  } finally {
    await context.close();
  }
});

test('a learner with a reviewed design can jump to the planning section without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    const choices = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
    const design = choices.getByRole('article').filter({ hasText: 'الشاشات معتمدة ولسه ما بلّشت التنفيذ؟' });
    await expect(design).toContainText('لقطة الشاشة وحدها');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await design.getByRole('link', { name: 'شوف مثال من جرد الشاشات', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/screen-inventory#screen-reference-scope');
    await expect(page.locator('#screen-reference-scope')).toBeInViewport();
    await page.goBack();
    await expect(page).toHaveURL('/start');
    await design.getByRole('link', { name: 'افتح قسم التخطيط في الجلسة التطبيقية' }).press('Enter');
    await expect(page).toHaveURL('/learn/stitch-to-frontend#plan');
    await expect(page.locator('#plan').getByRole('heading', { name: 'إعداد خطة Frontend كاملة', exact: true })).toBeInViewport();
  } finally {
    await context.close();
  }
});

test('a learner with only a mocked feature reaches the evidence gap without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/start');
    const choices = page.getByRole('region', { name: 'اختَر نقطة البداية حسب مشروعك' });
    const feature = choices.getByRole('article').filter({ hasText: 'عندك ميزة بتشتغل على جهازك؟' });
    await expect(feature).toContainText('مش دليل إن البيانات انحفظت');
    await expect(feature.getByRole('link', { name: 'افتح مسار الإنتاج' })).toHaveAttribute('href', '/learn/production');
    const link = feature.getByRole('link', { name: 'شوف شو بيثبت الردّ التمثيلي' });
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/production/15#qa-proof-stubbed-response');
    const example = page.locator('#qa-proof-stubbed-response');
    await expect(example).toBeFocused();
    await expect(example).toBeInViewport();
    const disclosure = example.locator('..');
    if (await disclosure.getAttribute('open') === null) await page.keyboard.press('Enter');
    await expect(disclosure.getByText(/خدمة الحفظ الحقيقية وقاعدة البيانات ما انجرّبوا/)).toBeVisible();
    await expect(disclosure).toContainText('واقرأ نفس الواجب بمعرّفه');
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test.describe('the curriculum number distinction without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 780 } });

  test('topic 20 and production lecture 20 lead to different lessons with clear names', async ({ page }) => {
    await page.goto('/learn');
    await page.getByRole('link', { name: 'شو الفرق بين رقم الموضوع ورقم المحاضرة؟' }).press('Enter');
    await expect(page).toHaveURL(/\/learn\/production#production-numbering$/);
    const explanation = page.getByRole('region', { name: 'رقم الموضوع مش رقم المحاضرة' });
    await expect(explanation.getByRole('heading')).toBeInViewport();
    await expect(explanation).toContainText('إلها ترتيب مستقل');
    const inventory = explanation.getByRole('link', { name: 'موضوع ٢٠: جرد الشاشات' });
    const demo = explanation.getByRole('link', { name: 'محاضرة ٢٠: يوم العرض' });
    for (const link of [inventory, demo]) expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
    await inventory.press('Enter');
    await expect(page).toHaveURL(/\/learn\/screen-inventory$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('جرد الشاشات');
    await page.goBack();
    await demo.press('Enter');
    await expect(page).toHaveURL(/\/learn\/production\/20$/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('يوم العرض');
  });
});

test('a lost save response stays unresolved until a matching follow-up read without sending again', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/14');
  const exercise = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
  const feedback = exercise.getByRole('status');
  const labels = exercise.locator(':scope > div.no-print > dl > div > dd'); // live values, not the fixed print scenario
  const trace = exercise.getByRole('group', { name: 'معرّفات المحاكاة', exact: true });
  const writes: string[] = [];
  page.on('request', request => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) writes.push(request.url()); });
  const save = exercise.getByRole('button', { name: 'حاكِ ضغط زر الحفظ' });
  await expect(save).toBeEnabled();
  await save.press('Enter');
  await exercise.getByRole('button', { name: 'حاكِ انقطاع الرد' }).press('Enter');
  await expect(trace.locator('dd')).toHaveText(['REQ-A17', 'ما جرّبنا قراءة متابعة بعد']);
  await expect(feedback).toBeFocused();
  await expect(feedback).toContainText('فما منعرف إذا السجل انحفظ');
  await expect(labels).toHaveText(['واجب البرمجة', 'واجب البرمجة · الحفظ غير مؤكّد', 'لا يوجد تأكيد']);
  const unavailableRead = exercise.getByRole('button', { name: 'حاكِ تعذّر قراءة المتابعة', exact: true });
  expect((await unavailableRead.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await unavailableRead.press('Enter');
  await expect(feedback).toBeFocused();
  await expect(feedback).toContainText('ما رجّعت نتيجة أصلًا');
  await expect(trace.locator('dd')).toHaveText(['REQ-A17', 'تعذّرت القراءة؛ ما وصل ناتج']);
  await expect(labels).toHaveText(['واجب البرمجة', 'واجب البرمجة · ما زال الحفظ غير مؤكّد', 'لا يوجد تأكيد']);
  await expect(save).toHaveCount(0);
  await exercise.getByRole('button', { name: 'حاكِ قراءة ما لقت السجل' }).press('Enter');
  await expect(feedback).toBeFocused();
  await expect(feedback).toContainText('هذا مش رفض صريح');
  await expect(trace.locator('dd')).toHaveText(['REQ-A17', 'ما ظهر سجل بالقراءة']);
  await expect(labels).toHaveText(['واجب البرمجة', 'واجب البرمجة · ما زال الحفظ غير مؤكّد', 'لا يوجد تأكيد']);
  await exercise.getByRole('button', { name: 'حاكِ قراءة لقت واجب بنفس العنوان' }).press('Enter');
  await expect(feedback).toBeFocused();
  await expect(feedback).toContainText('معرّف طلبه مختلف عن معرّف طلبنا');
  await expect(trace.locator('dd')).toHaveText(['REQ-A17', 'REQ-B24']);
  for (const id of await trace.locator('bdi').all()) await expect(id).toHaveAttribute('dir', 'ltr');
  await expect(labels).toHaveText(['واجب البرمجة', 'واجب البرمجة · ما زال الحفظ غير مؤكّد', 'لا يوجد تأكيد']);
  await expect(save).toHaveCount(0);
  await page.keyboard.press('Tab');
  const verifiedRead = exercise.getByRole('button', { name: 'حاكِ قراءة لقت السجل المطابق' });
  await expect(verifiedRead).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(feedback).toBeFocused();
  await expect(feedback).toContainText('تأكّد الحفظ من القراءة، من غير إرسال الطلب مرة ثانية');
  await expect(trace.locator('dd')).toHaveText(['REQ-A17', 'REQ-A17']);
  await expect(labels).toHaveText(['أُغلقت بعد التأكيد', 'واجب البرمجة · مؤكّد بقراءة المتابعة', 'واجب واحد']);
  await expect(exercise.getByRole('button', { name: 'ارجع لبداية المحاكاة' })).toBeVisible();
  expect(writes).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the save simulation can reset while waiting or uncertain without touching a real request', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/14');
  const exercise = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
  const feedback = exercise.getByRole('status');
  const labels = exercise.locator(':scope > div.no-print > dl > div > dd'); // live values, not the fixed print scenario
  const trace = exercise.getByRole('group', { name: 'معرّفات المحاكاة', exact: true });
  const save = exercise.getByRole('button', { name: 'حاكِ ضغط زر الحفظ' });
  const reset = exercise.getByRole('button', { name: 'ارجع لبداية المحاكاة', exact: true });
  const writes: string[] = [];
  page.on('request', request => { if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method())) writes.push(request.url()); });
  await expect(save).toBeEnabled();
  for (const uncertain of [false, true]) {
    await expect(reset).toHaveCount(0);
    await save.press('Enter');
    if (uncertain) await exercise.getByRole('button', { name: 'حاكِ انقطاع الرد' }).press('Enter');
    await expect(labels.nth(1)).toContainText(uncertain ? 'الحفظ غير مؤكّد' : 'بانتظار التأكيد');
    await expect(reset).toHaveAccessibleDescription(/ما بيلغي طلبًا حقيقيًا ولا بيعيد إرساله/);
    expect((await reset.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(trace.locator('dd').first()).toHaveText('REQ-A17');
    await reset.press('Enter');
    await expect(trace).toHaveCount(0);
    await expect(feedback).toBeFocused();
    await expect(labels).toHaveText(['واجب البرمجة', 'ما في صف بالقائمة', 'لا يوجد']);
    await page.keyboard.press('Tab');
    await expect(save).toBeFocused();
  }
  expect(writes).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('the title-matching warning and the blank integration worksheet work without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/14');
    const exercise = page.getByRole('region', { name: 'ظهر الصف فورًا. هل تأكّد الحفظ؟' });
    await expect(exercise).toContainText('تطابق العنوان مش دليل');
    await expect(exercise.getByRole('button', { name: 'حاكِ ضغط زر الحفظ' })).toHaveCount(0);
    const summary = page.locator('#integration-review-worksheet');
    await summary.press('Enter');
    const template = summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toBeVisible();
    await expect(template).toHaveValue(/معرّف نفس الطلب.*تشابه العنوان لا يكفي/);
    await expect(template).toHaveValue(/النتيجة الفعلية: لم يُشغّل/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const panel = summary.locator('..');
    await expect(panel).toContainText('لا تسجّل الحفظ كمكتمل');
    const example = panel.getByRole('link', { name: 'راجع مثال القبول قبل الاكتمال' });
    expect((await example.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await example.press('Enter');
    await expect(page).toHaveURL('/learn/sequence-diagram-modeling#sequence-accepted-vs-finished');
    await expect(page.locator('#sequence-accepted-vs-finished')).toBeInViewport();
  } finally {
    await context.close();
  }
});


for (const javaScriptEnabled of [true, false]) {
  test(`lecture 15 distinguishes before, exactly at, and after the same deadline (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15#qa-proof-deadline');
      const summary = page.locator('#qa-proof-deadline');
      if (javaScriptEnabled) {
        await expect(summary).toBeFocused();
        await expect(summary).toBeInViewport();
      } else {
        await summary.press('Enter');
      }
      const example = summary.locator('..');
      await expect(example).toHaveAttribute('open', '');
      await expect(example.getByText(/نفس اللحظة تظهر/)).toBeVisible();
      await expect(example.getByText(/21:59:59 UTC.*متوقّع قبول التسليم/)).toBeVisible();
      await expect(example.getByText(/22:00:00 UTC.*متوقّع الرفض، لأن الشرط/)).toBeVisible();
      await expect(example.getByText(/22:00:01 UTC.*متوقّع الرفض/)).toBeVisible();
      await expect(example.getByText(/مش نتائج اختبار منفّذ/)).toBeVisible();
      const arrival = example.getByRole('region', { name: 'ضغط قبل الموعد، بس الطلب وصل متأخّر. أي وقت نحسب؟', exact: true });
      await expect(arrival).toContainText('الطلب وصل بعد الموعد بثانية. المتوقّع رفضه');
      await expect(arrival).toContainText('المتوقّع يجتاز شرط الموعد؛ هذا ما بيضمن القبول');
      await expect(arrival).toContainText('وقت الاستلام غير مؤكّد');
      await arrival.getByRole('link', { name: 'افتح قالب توثيق توقيت التسليم' }).press('Enter');
      const worksheet = page.locator('#qa-evidence-worksheet');
      await expect(worksheet).toBeFocused();
      if (!javaScriptEnabled && await worksheet.locator('..').getAttribute('open') === null) await worksheet.press('Enter');
      const template = worksheet.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(template).toHaveValue(/المنطقة الزمنية.*قبل الحدّ وعنده وبعده/);
      await expect(template).toHaveValue(/إذا اختلف وقت الضغط والاستلام والمعالجة:.*أي وقت تعتمد القاعدة.*حكم الموعد منفصلًا عن الحفظ/);
      await expect(template).not.toHaveValue(/ضغط قبل الموعد بثانيتين|وقت الاستلام غير مؤكّد/);
      await expect(template).toHaveValue(/الحالة: لم يُنفّذ/);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`a passed old save path does not justify enabling untested bulk save (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18');
      const question = page.getByText('اختبار الحفظ نجح والميزة مطفّية. هل نفعّلها؟', { exact: true });
      expect((await question.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await question.press('Enter');
      await expect(question).toBeFocused();
      const example = question.locator('..');
      await expect(example.getByText(/الحفظ الفردي اشتغل.*الحفظ الجماعي «لم يُفحص»/)).toBeVisible();
      await expect(example.getByText(/طالب \+ الحفظ الجماعي مفعّل: لم يُفحص/)).toBeVisible();
      await expect(example).toContainText('ما تجمع نجاح المحاولتين وتعتبره دليلًا على حالة ثالثة');
      await expect(example.getByText(/خلّي تفعيل الميزة معلّق/)).toBeVisible();
      await expect(example.getByText(/ما بحذف الواجبات اللي انحفظت قبل الإطفاء/)).toBeVisible();
      const boundary = example.getByRole('region', { name: 'الميزة لمجموعة تجريبية. شو ظهر للطالب اللي برّاها؟', exact: true });
      await expect(boundary).toContainText('الحفظ الجماعي نجح بالقراءة بعد الحفظ');
      await expect(boundary).toContainText('شرط إخفاء الزر فشل');
      await expect(boundary).toContainText('الحفظ الجماعي والحفظ الفردي لم يُفحصا');
      await expect(boundary).toContainText('ظهور الزر ما بيثبت إن الخدمة بتقبل طلب الحفظ');
      const worksheetLink = example.getByRole('link', { name: 'سجّل الدور والإعداد مع نتيجة الفحص' });
      expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheetLink.press('Enter');
      const summary = page.locator('#release-decision-worksheet');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled) await summary.press('Enter');
      const field = summary.locator('..').getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/إعداد تفعيل.*أي مسار جُرّب، وما ظلّ غير مفحوص/);
      await expect(field).toHaveValue(/دور الحساب الاصطناعي \+ حالة التفعيل \+ المسار الفعلي \+ المتوقع والمشاهَد \+ مرجع الدليل/);
      await expect(field).toHaveValue(/لكل ميزة محصورة في مجموعة:.*مجموعة الحساب الاصطناعي.*الإعداد المطبّق أو غير مؤكّد.*ظهور الإجراء والحفظ في كل مسار/);
      await expect(field).not.toHaveValue(/شرط إخفاء الزر فشل/);
      await expect(field).not.toHaveValue(/الحفظ الجماعي/);
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        summary.locator('..').getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter'),
      ]);
      expect(await readFile(await file.path(), 'utf8')).toBe(await field.inputValue());
      await summary.locator('..').getByRole('link', { name: 'راجع مثال الدور وإعداد التفعيل' }).press('Enter');
      await expect(question).toBeFocused();
      await expect(example).toHaveAttribute('open', '');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the release worksheet separates app rollback from pending and delivered notifications without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/18#release-side-effect-rollback');
    const example = page.locator('#release-side-effect-rollback');
    await example.press('Enter');
    await expect(example).toBeFocused();
    const panel = example.locator('..');
    await expect(panel).toContainText('صندوق بريد تجريبي معزول');
    await expect(panel).toContainText('رجوع الكود ما بسحب الرسالة من الصندوق');
    await expect(panel).toContainText('مصيره بعد الرجوع غير مؤكّد');
    await expect(panel).toContainText('ولا تعيد إرساله بلا تحقق');
    const summary = page.locator('#release-decision-worksheet');
    await summary.press('Enter');
    const worksheet = summary.locator('..');
    const template = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
    await expect(template).toHaveValue(/ما بقي بالطابور وما ثبت وصوله في الاختبار؛ أو لم يُفحص/);
    await expect(template).not.toHaveValue(/صندوق بريد تجريبي معزول/);
    const [file] = await Promise.all([
      page.waitForEvent('download'),
      worksheet.getByRole('link', { name: 'تنزيل القالب: release-checklist.md' }).press('Enter'),
    ]);
    expect(file.suggestedFilename()).toBe('release-checklist.md');
    expect(readFileSync(await file.path(), 'utf8')).toBe(await template.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`lecture 18 separates the candidate build from the version that served the test (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18#release-observed-build');
      const summary = page.locator('#release-observed-build');
      await expect(summary).toBeFocused();
      const example = summary.locator('..');
      if (!javaScriptEnabled && !(await example.evaluate(node => (node as HTMLDetailsElement).open))) await summary.press('Enter');
      await expect(example.getByText(/الحفظ اشتغل على النسخة A/)).toBeVisible();
      await expect(example).toContainText('فحص الحفظ على B لم يُنفّذ');
      await expect(example).toContainText('النسخة المشاهَدة غير مؤكّدة');
      const transactions = example.getByRole('region', { name: 'صفحة حالة الخدمة بتقول إنها محدّثة. هل هي اللي حفظت؟' });
      await expect(transactions).toContainText('والواجب ظهر في تجربة الحفظ والقراءة');
      await expect(transactions).toContainText('نسخة معالجة هالطلبين غير مؤكّدة');
      await expect(transactions.getByText('API-2').first().locator('..')).toHaveAttribute('dir', 'ltr');
      const jump = example.getByRole('link', { name: 'افتح قالب توثيق النسخة المشاهَدة' });
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
      const target = page.locator('summary#release-decision-worksheet');
      await expect(target).toBeFocused();
      const panel = target.locator('..');
      if (!javaScriptEnabled && !(await panel.evaluate(node => (node as HTMLDetailsElement).open))) await target.press('Enter');
      const field = panel.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/النسخة التي خدمت رحلة الاختبار فعلًا.*معرّفها ودليل الربط بها/);
      await expect(field).not.toHaveValue(/فحص الحفظ على B/);
      await expect(field).toHaveValue(/معرّف آمن لكل خطوة مثل الحفظ والقراءة.*افصل ذلك عن معرّف صفحة الحالة/);
      await expect(field).not.toHaveValue(/API-2/);
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        panel.getByRole('link', { name: 'تنزيل القالب: release-checklist.md', exact: true }).press('Enter'),
      ]);
      expect(readFileSync(await file.path(), 'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`equal AI evaluation counts do not override a mandatory criterion (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/16#ai-evaluation-worksheet');
      const parent = page.getByText('افتح قالب تقييم الاقتراح أو الحل الأبسط', { exact: true });
      const worksheet = parent.locator('..');
      if (!javaScriptEnabled && !await worksheet.evaluate((element: HTMLDetailsElement) => element.open)) {
        await parent.press('Enter');
      }
      const toggle = worksheet.getByText('اقتراحان طابقوا ثلاثة من أربعة شروط. ليش قرارهم مختلف؟', { exact: true });
      await expect(toggle).toBeVisible();
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      const example = toggle.locator('..');
      await expect(example).toContainText('ما اجتاز شروط قبول الاقتراح');
      await expect(example).toContainText('اجتاز شروط قبول الاقتراح في المثال، مع ملاحظة عرض');
      await expect(example).toContainText('خطوة الحفظ لم تُختبر');
      const source = await worksheet.getByRole('textbox', { name: 'قالب Markdown' }).inputValue();
      expect(source).toContain('إلزامي أو تفضيل قبل التشغيل');
      expect(source).not.toContain('التسليم الثلاثاء');
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        worksheet.getByRole('link', { name: 'تنزيل القالب: ai-evaluation.md', exact: true }).press('Enter'),
      ]);
      expect(file.suggestedFilename()).toBe('ai-evaluation.md');
      expect(Buffer.from(source, 'utf8')).toEqual(await readFile(await file.path()));
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`a green case does not prove an unexecuted assertion (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/15#qa-proof-unreached-assertion');
      const summary = page.locator('#qa-proof-unreached-assertion');
      const example = summary.locator('..');
      await expect(summary).toBeFocused();
      if (!javaScriptEnabled && await example.getAttribute('open') === null) await summary.press('Enter');
      const assertion = example;
      await expect(assertion).toBeVisible();
      await expect(assertion).toContainText('التقرير علّم الحالة «ناجحة»');
      await expect(assertion).toContainText('التحقّق من ظهور الواجب لم يُنفّذ');
      await expect(assertion).toContainText('سجّل الفشل عند الوصول للزر');
      const worksheetLink = example.getByRole('link', { name: 'افتح قالب تسجيل التحقّق الذي نُفّذ' });
      expect((await worksheetLink.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await worksheetLink.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
      const target = page.locator('#qa-evidence-worksheet');
      const worksheet = target.locator('..');
      if (!javaScriptEnabled && await worksheet.getAttribute('open') === null) await target.press('Enter');
      const field = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(field).toHaveValue(/التحقّق المطلوب داخل الحالة.*خطوة لم تُنفّذ أو غير مؤكّدة/);
      await expect(field).not.toHaveValue(/التقرير علّم الحالة/);
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        worksheet.getByRole('link', { name: 'تنزيل القالب: qa-evidence.md', exact: true }).press('Enter'),
      ]);
      expect(readFileSync(await file.path(), 'utf8')).toBe(await field.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}


for (const javaScriptEnabled of [true, false]) {
  test(`one displayed record does not prove a retry created no duplicate (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/14#integration-review-worksheet');
      const summary = page.locator('#integration-review-worksheet');
      const worksheet = summary.locator('..');
      if (!javaScriptEnabled && await worksheet.getAttribute('open') === null) await summary.press('Enter');
      const toggle = worksheet.getByText('ردّ الإعادة رجّع نفس المعرّف. هل تأكّدنا إنه ما في سجل مكرّر؟', { exact: true });
      await expect(toggle).toBeVisible();
      expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await toggle.press('Enter');
      await expect(toggle).toBeFocused();
      const example = toggle.locator('..');
      await expect(example).toContainText('فحص عدم التكرار في التخزين لم يُنفّذ');
      await expect(example).toContainText('نفس العملية أو علامة الاختبار');
      await expect(example).toContainText('الفلتر أو الصفحة ممكن يخفوا سجلًا ثانيًا');
      const source = worksheet.getByRole('textbox', { name: 'قالب Markdown' });
      await expect(source).toHaveValue(/نطاق القراءة المستقلة، العدد والمعرّفات قبل وبعد/);
      await expect(source).not.toHaveValue(/HW-52/);
      const [file] = await Promise.all([
        page.waitForEvent('download'),
        worksheet.getByRole('link', { name: 'تنزيل القالب: integration-review.md', exact: true }).press('Enter'),
      ]);
      expect(readFileSync(await file.path(), 'utf8')).toBe(await source.inputValue());
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`saved date and export day examples link to the exact separate check (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/learn/production/18#release-export-day-boundary');
      const exportHeading = page.locator('#release-export-day-boundary');
      await expect(exportHeading).toBeFocused();
      await expect(exportHeading).toBeInViewport();
      const exportExample = exportHeading.locator('..');
      const next = exportExample.getByRole('link', { name: 'راجع مثال تبديل اللغة قبل حفظ الموعد', exact: true });
      expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await next.press('Enter');
      await expect(page).toHaveURL('/learn/production/15#qa-proof-switch-locale-draft');
      const savedHeading = page.locator('#qa-proof-switch-locale-draft');
      await expect(savedHeading).toBeFocused();
      await expect(savedHeading).toBeInViewport();
      const savedExample = savedHeading.locator('..');
      await expect(savedExample).toContainText('فحص أي واجب يدخل في تقرير يومي يظلّ منفصل');
      await expect(page.locator('#qa-evidence-worksheet').locator('..')).not.toHaveAttribute('open');
      const back = savedExample.getByRole('link', { name: 'افتح مثال توقيت يوم التقرير', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-export-day-boundary');
      await expect(exportHeading).toBeFocused();
      await expect(exportExample).toContainText('هداك فحص للمسودة وقراءة نفس السجل، مش لمحتوى التقرير');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`lecture 19 starts recovery clock at outage and ends only at verified target and journey (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/19');
      const worksheet=page.locator('#incident-runbook-worksheet');
      const panel=worksheet.locator('..');
      await worksheet.press('Enter');
      const jump=panel.getByRole('link',{name:'راجع متى يتوقف حساب زمن التعافي'});
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-restore-clock');
      const top=page.locator('#incident-restore-clock');
      await expect(top).toBeFocused();
      const detail=top.locator('..');
      if(await detail.getAttribute('open')===null)await top.press('Enter');
      const timeline=detail.getByRole('list',{name:'التسلسل الزمني الافتراضي'});
      await expect(timeline.getByRole('listitem')).toHaveCount(4);
      for(const [index,label] of ['10:30','10:50','10:55','11:12'].entries())await expect(timeline.getByRole('listitem').nth(index)).toContainText(label);
      await timeline.screenshot({path:testInfo.outputPath('recovery-clock-timeline.png')});
      const reveal=detail.getByText('اعرض الحساب وحدود الدليل',{exact:true});
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      const answer=reveal.locator('..');
      await expect(answer).toContainText('٢٠ دقيقة من البداية؛ ليس تعافي الخدمة');
      await expect(answer).toContainText('٢٥ دقيقة؛ فحص الرجوع غير مثبت');
      await expect(answer).toContainText('٤٢ دقيقة من البداية. تجاوز هدف ٤٠ دقيقة بفرق ٢ دقيقة');
      await expect(answer).toContainText('11:10');
      await expect(answer).toContainText('وقت التعافي المثبت غير مؤكّد');
      await expect(answer).toContainText('ما حسبناها هون');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await answer.screenshot({path:testInfo.outputPath('recovery-clock-answer.png')});
      let downloads=0;
      page.on('download',()=>downloads++);
      await detail.getByRole('link',{name:'افتح النص الفارغ لتسجيل دليلك'}).press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-runbook-blank');
      await expect(page.locator('#incident-runbook-blank')).toBeFocused();
      const template=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(template).toHaveValue(/انتهاء استعادة الملف مقابل التعافي: \[وقت انتهاء الإجراء، معرّف آمن لهدف الاستعادة، دليل هوية اتصال التطبيق/);
      await expect(template).not.toHaveValue(/10:30|10:50|10:55|11:12|٤٢ دقيقة/);
      expect(downloads).toBe(0);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: runbook.md',exact:true}).press('Enter')]);
      expect(file.suggestedFilename()).toBe('runbook.md');
      expect(readFileSync(await file.path(),'utf8')).toBe(await template.inputValue());
      await panel.getByRole('link',{name:'راجع متى يتوقف حساب زمن التعافي'}).press('Enter');
      await expect(top).toBeFocused();
      const reference=detail.getByRole('link',{name:'جرّب مثال هوية اتصال الاستعادة (الموضوع 55)'});
      await reference.press('Enter');
      await expect(page).toHaveURL('/learn/project-operations-runbook#restore-target-probe-proof');
      await expect(page.locator('#restore-target-probe-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`lecture 19 data recovery cutoff requires older committed records not just latest timestamp (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/19');
      const worksheet=page.locator('#incident-runbook-worksheet');
      await worksheet.press('Enter');
      const panel=worksheet.locator('..');
      const jump=panel.getByRole('link',{name:'راجع تغطية السجلات ونقطة فقد البيانات'});
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-restore-point-coverage');
      const summary=page.locator('#incident-restore-point-coverage');
      await expect(summary).toBeFocused();
      const example=summary.locator('..');
      if(await example.getAttribute('open')===null)await summary.press('Enter');
      const first=example.getByRole('list',{name:'السجلات في النسخة أ',exact:true});
      const second=example.getByRole('list',{name:'السجلات في النسخة ب',exact:true});
      await expect(first.getByRole('listitem')).toHaveCount(4);
      await expect(second.getByRole('listitem')).toHaveCount(4);
      await expect(first.getByRole('listitem').nth(1)).toContainText('B-102');
      await expect(first.getByRole('listitem').nth(1)).toContainText('موجود بالقيمة المتوقعة');
      await expect(second.getByRole('listitem').nth(1)).toContainText('B-102');
      await expect(second.getByRole('listitem').nth(1)).toContainText('غير موجود في هذه النسخة');
      await expect(second.getByRole('listitem').nth(1)).toContainText('ضمن البيانات المطلوب حفظها حتى الحد');
      for(const set of [first,second]){
        await expect(set.getByRole('listitem').nth(2)).toContainText('C-103');
        await expect(set.getByRole('listitem').nth(2)).toContainText('10:24');
        await expect(set.getByRole('listitem').nth(2)).toContainText('موجود بالقيمة المتوقعة');
        await expect(set.getByRole('listitem').nth(3)).toContainText('غير موجود في هذه النسخة');
        await expect(set.getByRole('listitem').nth(3)).toContainText('ضمن نافذة الفقد');
      }
      await expect(example).toContainText('٦ دقائق');
      await first.locator('..').screenshot({path:testInfo.outputPath('recovery-point-a.png')});
      await second.locator('..').screenshot({path:testInfo.outputPath('recovery-point-b.png')});
      const reveal=example.getByText('اعرض المقارنة حسب السجل المرجعي',{exact:true});
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      const answer=reveal.locator('..');
      await expect(answer).toContainText('تحقق شرط هذه العيّنة وحدها');
      await expect(answer).toContainText('10:12');
      await expect(answer).toContainText('10:15');
      await expect(answer).toContainText('الشرط المتفق عليه لا يتحقق في هذه العيّنة');
      await expect(answer).toContainText('النتيجة غير مؤكّدة، وليست نجاحًا أو صفر فقد');
      const conflict=answer.getByRole('region',{name:'حالة إضافية: معرّف صحيح ظهر مرتين بقيم متعارضة',exact:true});
      const duplicate=conflict.getByRole('list',{name:'القيم المتعارضة في لقطة الاستعادة'}).getByRole('listitem');
      await expect(duplicate).toHaveCount(2);
      await expect(duplicate.first()).toContainText('B-102');
      await expect(duplicate.first()).toContainText('Training B');
      await expect(duplicate.last()).toContainText('B-102');
      await expect(duplicate.last()).toContainText('Changed B');
      await expect(conflict.locator('dd')).toHaveText(['10:24','غير مؤكّدة؛ لم نعتمد عدد السجلات المفقودة']);
      await expect(conflict).toContainText('لا نحذف أو ندمج تلقائيًا');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      let downloads=0;
      page.on('download',()=>downloads++);
      await example.getByRole('link',{name:'افتح النص الفارغ لتسجيل التغطية'}).press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-runbook-blank');
      await expect(page.locator('#incident-runbook-blank')).toBeFocused();
      const template=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(template).toHaveValue(/اكتمال البيانات حتى حدّ RPO: \[مصدر السجل المرجعي/);
      await expect(template).toHaveValue(/التكرار\/التضارب أو السجلات خارج نطاق اللقطة/);
      await expect(template).not.toHaveValue(/A-101|B-102|C-103|D-104|10:12|10:24|Changed B/);
      expect(downloads).toBe(0);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: runbook.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await template.inputValue());
      await panel.getByRole('link',{name:'راجع تغطية السجلات ونقطة فقد البيانات'}).press('Enter');
      await expect(summary).toBeFocused();
      await example.getByRole('link',{name:'قارن مع مثال زمن التعافي'}).press('Enter');
      await expect(page.locator('#incident-restore-clock')).toBeFocused();
      const clock=page.locator('#incident-restore-clock');
      if(await clock.locator('..').getAttribute('open')===null)await clock.press('Enter');
      await clock.locator('..').getByRole('link',{name:'قارن مع حالة فقد بيانات داخل الفترة'}).press('Enter');
      await expect(summary).toBeFocused();
    }finally{await context.close();}
  });
}

test('hydrated recovery and release links reveal the target before native focus changes', async ({ page }) => {
  await page.setViewportSize({width:320,height:800});
  const routes = [
    {path:'/learn/production/19', source:'#incident-runbook-worksheet', links:[
      ['راجع متى يتوقف حساب زمن التعافي','incident-restore-clock'],
      ['راجع تغطية السجلات ونقطة فقد البيانات','incident-restore-point-coverage'],
    ]},
    {path:'/learn/production/18#release-csv-id-preview',source:'#release-csv-id-preview',links:[
      ['افتح قالب توثيق مقارنة الملف والقيم','release-decision-worksheet'],
    ]},
  ] as const;
  for(const {path,source,links} of routes){
    await page.goto(path);
    if(path.endsWith('/19'))await page.locator(source).press('Enter');
    const panel=page.locator(source).locator('..');
    await expect(panel).toHaveAttribute('open','');
    // A ready copy control on the same lecture establishes that the
    // client has hydrated. The release worksheet is closed, so inspect
    // its disabled attribute even while hidden.
    const template=page.locator(path.endsWith('/19')?'#incident-runbook-worksheet':'#release-decision-worksheet').locator('..');
    await expect(template.locator('button').filter({hasText:'نسخ القالب'})).toBeEnabled();
    for(const [label,id] of links){
      const top=page.locator('#'+id);
      const detail=top.locator('..');
      await expect(detail).not.toHaveAttribute('open','');
      await page.evaluate(id=>{
        delete document.documentElement.dataset.revealedAtNativeClick;
        window.addEventListener('click',()=>{
          const target=document.getElementById(id)?.closest('details');
          document.documentElement.dataset.revealedAtNativeClick=String(target?.open===true);
        },{once:true});
      },id);
      await panel.getByRole('link',{name:label,exact:true}).press('Enter');
      // At this point the native click has passed the document listener
      // but the default fragment navigation has not yet fired hashchange.
      await expect(page.locator('html')).toHaveAttribute('data-revealed-at-native-click','true');
      await expect(top).toBeFocused();
      await expect(detail).toHaveAttribute('open','');
      await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
      await top.press('Enter');
      await expect(detail).not.toHaveAttribute('open','');
      await expect(top).toBeFocused();
    }
  }
});


test('both actual archive runbook worksheets keep the recovery identity field blank',async({page},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
    const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
    expect(unzip.status,unzip.stderr).toBe(0);
    const text=readFileSync(root+'/resources/production-worksheets/runbook.md','utf8');
    expect(text).toBe(PRODUCTION_WORKSHEET_TEXT[19]);
    expect(text).toContain('التكرار/التضارب أو السجلات خارج نطاق اللقطة إن وُجدت');
    expect(text).not.toMatch(/A-101|B-102|C-103|D-104|Changed B|10:24/);
  }
});
