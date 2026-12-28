import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { ACCEPTANCE_SCENARIOS } from '../src/app/borrowhub/scenarioLab';
import { scenarioAcceptanceDraft } from '../src/app/borrowhub/scenarioDraft';
import { flow, reviewPrompt } from '../src/app/borrowhub/caseStudy';

test('BorrowHub downloads its two inline sources exactly with scripts and network off', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub');
    const diagram = page.getByRole('region', { name: 'مسار الطالب الأساسي' });
    const review = page.getByRole('region', { name: 'برومبت مراجعة الحالة' });
    await context.setOffline(true);
    await diagram.getByText('كود Mermaid القابل للمراجعة', { exact: true }).press('Enter');
    await expect(diagram.getByRole('img', { name: 'مخطط مسار الاستعارة' })).toHaveCount(0);
    for (const [section, name, file, expected] of [
      [diagram, /نزّل مصدر المخطط/, 'borrowhub-student-flow.mmd', flow],
      [review, /نزّل نص برومبت المراجعة/, 'borrowhub-review-prompt.txt', reviewPrompt],
    ] as const) {
      const link = section.getByRole('link', { name });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(download.suggestedFilename()).toBe(file);
      expect(await readFile(await download.path(), 'utf8')).toBe(expected);
      await expect.poll(() => section.locator('pre').textContent()).toBe(expected);
    }
    await expect(page.getByRole('region', { name: 'ملفات دراسة الحالة' }).locator('a[download]')).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a BorrowHub return report does not confirm return before staff inspection', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/borrowhub#borrowhub-case-unconfirmed-return-report');
  const scenario = ACCEPTANCE_SCENARIOS.find(item => item.id === 'unconfirmed-return-report')!;
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: scenario.title, exact: true }) });
  const review = card.getByRole('button', { name: 'راجع اختياري' });
  await card.getByRole('radio', { name: /نرفع المتاح إلى أربع وحدات/ }).check();
  await review.press('Enter');
  await expect(card.getByText(/مش تأكيد مسؤول المعمل للإرجاع الفعلي/)).toBeVisible();
  await card.getByRole('radio', { name: /المتاح يضل ثلاث وحدات/ }).check();
  await review.press('Enter');
  await expect(card.getByText(scenario.testCase.then, { exact: true })).toBeVisible();
  await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
  const draft = card.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
  await expect(draft).toHaveValue(scenarioAcceptanceDraft(scenario));
  expect(await draft.inputValue()).toContain('الحالة: لم يُنفّذ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the pickup timing case flags an undefined start instead of marking expiry', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/borrowhub#borrowhub-case-pickup-start-unknown');
  const scenario = ACCEPTANCE_SCENARIOS.find(item => item.id === 'pickup-start-unknown')!;
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: scenario.title, exact: true }) });
  const review = card.getByRole('button', { name: 'راجع اختياري' });
  await card.getByRole('radio', { name: /مرّت 50 ساعة/ }).check();
  await review.press('Enter');
  await expect(card.getByText(/مرّت 26 ساعة فقط/)).toBeVisible();
  await card.getByRole('radio', { name: /شو المقصود ببداية الطلب/ }).check();
  await review.press('Enter');
  await expect(card.getByText(scenario.testCase.then, { exact: true })).toBeVisible();
  await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
  const draft = card.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
  await expect(draft).toHaveValue(scenarioAcceptanceDraft(scenario));
  expect(await draft.inputValue()).toContain('الحالة: لم يُنفّذ');
});

test('without JavaScript the lab scenarios expose and download the same acceptance draft by keyboard', async ({ browser, baseURL }) => {
  // Native downloads are verified for every case, in bounded separate contexts.
  // Do not assume the browser permits twelve immediate downloads from one tab.
  for (const batch of [ACCEPTANCE_SCENARIOS.slice(0,6), ACCEPTANCE_SCENARIOS.slice(6)]) {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub#borrowhub-scenario-lab');
    const lab = page.getByRole('region', { name: 'مختبر BorrowHub: من قاعدة إلى اختبار' });
    await expect(lab.getByText('وضع القراءة:', { exact: true })).toBeVisible();
    await expect(lab.getByRole('radio')).toHaveCount(0);
    await expect(lab.getByRole('button', { name: 'راجع اختياري' })).toHaveCount(0);
    await context.setOffline(true);
    for (const scenario of batch) {
      const card = lab.getByRole('article').filter({ has: page.getByRole('heading', { name: scenario.title }) });
      const reading = card.getByText('اقرأ الحل واختبار القبول', { exact: true });
      const solution = reading.locator('..');
      expect((await reading.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(solution).not.toHaveAttribute('open', '');
      await reading.press('Enter');
      await expect(reading).toBeFocused();
      await expect(solution.getByText(scenario.testCase.then, { exact: true })).toBeVisible();
      await expect(solution.getByText('بفرض أن:', { exact: true })).toBeVisible();
      await expect(solution.getByText('عندما:', { exact: true })).toBeVisible();
      const openDraft = solution.getByText('افتح مسودة اختبار القبول', { exact: true });
      expect((await openDraft.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await openDraft.press('Enter');
      const draft = solution.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
      await expect(draft).toHaveValue(scenarioAcceptanceDraft(scenario));
      await expect(draft).toHaveAttribute('readonly', '');
      const link = solution.getByRole('link', { name: /^نزّل مسودة الاختبار \(Markdown\)\s*: / });
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
      expect(download.suggestedFilename()).toBe(`borrowhub-${scenario.id}-acceptance.md`);
      expect(await download.failure()).toBeNull();
      expect(await readFile(await download.path(), 'utf8')).toBe(await draft.inputValue());

    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
  } finally {
    await context.close();
  }
  }
});

test('a reviewed BorrowHub choice copies its draft without claiming the test ran', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/borrowhub#borrowhub-scenario-lab');
  const scenario = ACCEPTANCE_SCENARIOS[2];
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: scenario.title }) });
  await card.getByRole('radio', { name: /تبقى 3/ }).check();
  await card.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
  await expect(card.getByText('اختيارك يطابق القاعدة.', { exact: true })).toBeVisible();
  await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
  const field = card.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
  await expect(field).toHaveValue(scenarioAcceptanceDraft(scenario));
  await card.getByRole('button', { name: 'نسخ المسودة' }).click();
  await expect(field.locator('xpath=ancestor::details[1]').getByRole('status')).toContainText('تم نسخ المسودة');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await field.inputValue());
  expect(await field.inputValue()).toContain('الحالة: لم يُنفّذ');
  const link = card.getByRole('link', { name: /^نزّل مسودة الاختبار \(Markdown\)\s*: / });
  const [download] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
  expect(await readFile(await download.path(), 'utf8')).toBe(await field.inputValue());

});

test('blocked clipboard exposes and selects the exact BorrowHub diagram source without rendering it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async () => { throw new Error('Clipboard disabled'); } },
    });
  });
  await page.goto('/borrowhub');
  const diagram = page.getByRole('region', { name: 'مسار الطالب الأساسي' });
  const code = diagram.locator('pre');
  await expect(code).toBeHidden();
  const copyDiagram = diagram.getByRole('button', { name: 'نسخ كود مسار الطالب' });
  await copyDiagram.press('Enter');
  await expect(diagram.getByText(/تعذّر النسخ التلقائي/)).toBeVisible();
  await expect(code).toBeVisible();
  await diagram.getByRole('button', { name: 'تحديد كود Mermaid للنسخ' }).press('Enter');
  const copyCode = diagram.getByRole('textbox', { name: 'كود Mermaid للنسخ اليدوي' });
  await expect(copyCode).toBeFocused();
  expect(await copyCode.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(await code.textContent());
  await expect(diagram.getByRole('button', { name: 'عرض مخطط الاستعارة' })).toHaveAttribute('aria-expanded', 'false');
  await expect(diagram.getByRole('img', { name: 'مخطط مسار الاستعارة' })).toHaveCount(0);

  await copyCode.press('Escape');
  await expect(copyCode).toHaveCount(0);
  await expect(copyDiagram).toBeFocused();
  await expect(code).toBeVisible();
  await expect(diagram.getByRole('link', { name: /نزّل مصدر المخطط/ })).toBeVisible();

  const copyReview = page.getByRole('button', { name: 'نسخ برومبت مراجعة BorrowHub' });
  await copyReview.press('Enter');
  await page.getByRole('button', { name: 'تحديد برومبت المراجعة للنسخ' }).press('Enter');
  const reviewPanel = page.locator('section').filter({ has: copyReview });
  const review = reviewPanel.locator('pre');
  const manualReview = page.getByRole('textbox', { name: 'برومبت المراجعة للنسخ اليدوي' });
  await expect(manualReview).toBeFocused();
  expect(await manualReview.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(await review.textContent());
  await expect(reviewPanel.getByRole('status')).toContainText('النص محدّد');
  await expect(reviewPanel.getByRole('status')).not.toContainText('تم النسخ');
  await manualReview.press('ArrowLeft');
  await expect(reviewPanel.getByRole('status')).toContainText('حدّد النص وانسخه يدويًا');
  await reviewPanel.getByRole('button', { name: 'تحديد برومبت المراجعة للنسخ' }).press('Enter');
  await expect(reviewPanel.getByRole('status')).toContainText('النص محدّد');
  await copyReview.focus();
  await expect(reviewPanel.getByRole('status')).not.toContainText('النص محدّد');
  const close = reviewPanel.getByRole('button', { name: 'إغلاق مساعدة النسخ اليدوي', exact: true });
  expect((await close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await close.press('Enter');
  await expect(copyReview).toBeFocused();
  await expect(manualReview).toHaveCount(0);
  await expect(reviewPanel.getByRole('status')).toBeEmpty();
  await expect(review).toBeVisible();
  await expect(reviewPanel.getByRole('link', { name: 'نزّل نص برومبت المراجعة' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('BorrowHub leaves its source usable when the optional preview cannot load', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/borrowhub');
  const diagram = page.getByRole('region', { name: 'مسار الطالب الأساسي' });
  const show = diagram.getByRole('button', { name: 'عرض مخطط الاستعارة' });
  await expect(show).toBeVisible();
  await page.route('**/_next/**', route => route.request().resourceType() === 'script' ? route.abort() : route.continue());
  await show.press('Enter');
  const retry = diagram.getByRole('button', { name: 'إعادة محاولة عرض المخطط' });
  await expect(retry).toBeFocused();
  await expect(diagram.getByText('تعذر عرض الرسم. المسار النصي والكود متاحان للقراءة.')).toBeVisible();
  await expect(diagram.getByRole('img', { name: 'مخطط مسار الاستعارة' })).toHaveCount(0);

  await diagram.getByText('كود Mermaid القابل للمراجعة', { exact: true }).press('Enter');
  await expect(diagram.locator('pre')).toContainText('تأكيد المسؤول التسليم المادي');
  await page.unroute('**/_next/**');
  await retry.press('Enter');
  await expect(diagram.getByRole('img', { name: 'مخطط مسار الاستعارة' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
});

test('reloading a shared BorrowHub lab link restores its heading instead of a stale feedback scroll offset', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto('/borrowhub#borrowhub-scenario-lab');
  const lab = page.getByRole('region', { name: 'مختبر BorrowHub: من قاعدة إلى اختبار' });
  const heading = lab.getByRole('heading', { level: 2 });
  const card = lab.getByRole('article').last();
  await card.getByRole('radio').first().check();
  await card.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
  await expect(card.getByRole('heading', { name: 'من القاعدة إلى اختبار قبول' })).toBeVisible();
  await card.getByRole('heading', { name: 'من القاعدة إلى اختبار قبول' }).scrollIntoViewIfNeeded();
  await expect(heading).not.toBeInViewport();
  await page.reload();
  await expect(page).toHaveURL('/borrowhub#borrowhub-scenario-lab');
  await expect(heading).toBeFocused();
  await expect(heading).toBeInViewport();
  await expect(lab.locator('input:checked')).toHaveCount(0);
});

test('ordinary BorrowHub reload does not move focus to the optional lab', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/borrowhub');
  await page.reload();
  await expect(page).toHaveURL('/borrowhub');
  await expect(page.locator('#borrowhub-scenario-lab')).not.toBeFocused();
  await expect(page.getByRole('heading', { level: 1 })).toBeInViewport();
});


test('the overdue BorrowHub case teaches manual follow-up and still exports an unrun draft', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/borrowhub#borrowhub-case-overdue-return');
  const card = page.getByRole('article', { name: 'تأخّر إرجاع معدّة بعد تسليمها' });
  await expect(card.getByRole('heading', { level: 3 })).toBeFocused();
  const wrong = card.getByRole('radio', { name: /^نعم، نغلقها/ });
  await wrong.press('Space');
  const review = card.getByRole('button', { name: 'راجع اختياري' });
  await review.press('Enter');
  await expect(card.locator('[aria-live]')).toContainText('مهلة الاستلام تخص معدّة لم تُستلم');
  await card.getByRole('radio', { name: /التأخّر يحتاج متابعة يدوية/ }).press('Space');
  await review.press('Enter');
  await expect(card.locator('[aria-live]')).toContainText('لا يعني قبول أي طلب جديد');
  await expect(card.getByRole('link', { name: 'القاعدة 9', exact: true })).toHaveAttribute('href', '#borrowhub-rule-9');
  await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
  const draft = card.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
  await expect(draft).toHaveValue(/لا تُسجّل كانتهاء مهلة استلام، ولا يُحظر الحساب تلقائيًا/);
  await expect(draft).toHaveValue(/الحالة: لم يُنفّذ/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


test('the manual account approval case distinguishes eligibility from approval of the loan', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/borrowhub#borrowhub-case-account-approval');
  const card = page.getByRole('article', { name: 'حساب جديد مستني الاعتماد' });
  await expect(card.getByRole('heading')).toBeFocused();
  await card.getByRole('radio', { name: /لازم يعتمد المسؤول الحساب أولًا/ }).press('Space');
  await card.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
  await expect(card.locator('[aria-live]')).toContainText('مش قرار موافقة على إعارة الكاميرا');
  await expect(card.getByRole('link', { name: 'القاعدة 1', exact: true })).toHaveAttribute('href', '#borrowhub-rule-1');
  await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
  const draft = card.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
  await expect(draft).toHaveValue(/قبل الاعتماد لا يُنشأ طلب نشط.*بعد الاعتماد يصل الطلب للمراجعة فقط/);
  await expect(draft).toHaveValue(/الحالة: لم يُنفّذ/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});


for (const javaScriptEnabled of [true, false]) {
  test(`the BorrowHub lab hands off to a blank test-results draft (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub');
      const nav = page.getByRole('navigation', { name: 'طبّق الاختبار على مشروعك' });
      await expect(nav).toContainText('إذا ما شغّلته، خلّي الحالة «لم يُنفّذ»');
      const link = nav.getByRole('link', { name: 'افتح مسودة نتائج الاختبارات' });
      expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/templates#starter-test-results');
      const summary = page.locator('#starter-test-results');
      if (javaScriptEnabled) await expect(summary).toBeFocused();
      else await summary.press('Enter');
      const source = summary.locator('..').locator('pre');
      await expect(source).toBeVisible();
      await expect(source).toContainText('النتيجة التي رأيتها، أو لا مشاهدة إذا لم يُشغّل');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the handover exercise contrasts approval, student view and the staff delivery record', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/borrowhub#borrowhub-case-confirmed-handover');
  const card = page.getByRole('article', { name: 'طلب موافَق عليه ولسه ما تسلّم' });
  await expect(card.getByRole('heading')).toBeFocused();
  const submit = card.getByRole('button', { name: 'راجع اختياري' });
  await card.getByRole('radio', { name: /بمجرد ظهور الموافقة/ }).press('Space');
  await submit.press('Enter');
  await expect(card.locator('[aria-live]')).toContainText('ما بتثبت إن الكاميرا انتقلت للطالب');
  await card.getByRole('radio', { name: /بعد ما يسلّمها المسؤول فعليًا/ }).press('Space');
  await submit.press('Enter');
  await expect(card.locator('[aria-live]')).toContainText('حالة الطلب وسجلّ الإجراءات');
  await expect(card.getByRole('link', { name: 'القاعدة 7', exact: true })).toHaveAttribute('href', '#borrowhub-rule-7');
  await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
  const draft = card.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
  await expect(draft).toHaveValue(/ما في قيد تسليم.*بعد تأكيد المسؤول يظهر قيد التسليم باسمه/);
  await expect(draft).toHaveValue(/الحالة: لم يُنفّذ/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the one-unit BorrowHub exercise isolates missing reason from excess quantity', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/borrowhub#borrowhub-scenario-lab');
  const scenario = ACCEPTANCE_SCENARIOS.find(item => item.id === 'quantity-and-reason')!;
  const index = page.getByRole('navigation', { name: 'التنقل بين حالات BorrowHub' });
  await index.getByRole('link', { name: scenario.title, exact: true }).press('Enter');
  await expect(page).toHaveURL('/borrowhub#borrowhub-case-quantity-and-reason');
  const heading = page.getByRole('heading', { name: scenario.title, exact: true });
  await expect(heading).toBeFocused();
  const card = heading.locator('..');
  const review = card.getByRole('button', { name: 'راجع اختياري' });
  await card.getByRole('radio', { name: /الكاميرتين متاحتان/ }).check();
  await review.press('Enter');
  await expect(card.getByText(/التوافر ما بلغي حدّ الوحدة/)).toBeVisible();
  await card.getByRole('radio', { name: /غيّر شرطًا واحدًا/ }).check();
  await review.press('Enter');
  await expect(card.getByText(scenario.testCase.then, { exact: true })).toBeVisible();
  await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
  const draft = card.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
  await expect(draft).toHaveValue(scenarioAcceptanceDraft(scenario));
  expect(await draft.inputValue()).toContain('الحالة: لم يُنفّذ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the active-request limit checks both sides and downloads an unrun draft without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub#borrowhub-case-active-limit');
    const heading = page.locator('#borrowhub-case-active-limit');
    await expect(heading).toBeFocused();
    const card = heading.locator('..');
    await card.getByText('اقرأ الحل واختبار القبول', { exact: true }).press('Enter');
    await expect(card.getByText(/نظامًا يرفض كل الطلبات/).first()).toBeVisible();
    await expect(card.getByText(/شرط غير محسوم بدل تخمين الحالات/).first()).toBeVisible();
    await expect(card.getByText(/يصل الطلب الجديد للمراجعة فقط، ولا يُعتمد تلقائيًا/).first()).toBeVisible();
    await expect(card.getByText(/مع طلبين نشطين لا يُنشأ طلب نشط ثالث/).first()).toBeVisible();
    await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
    const draft = card.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
    await expect(draft).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(draft).toHaveValue(/عدد الطلبات النشطة هو الفرق الوحيد/);
    await context.setOffline(true);
    const link = card.getByRole('link', { name: 'نزّل مسودة الاختبار (Markdown)' });
    const [file] = await Promise.all([page.waitForEvent('download'), link.press('Enter')]);
    expect(file.suggestedFilename()).toBe('borrowhub-active-limit-acceptance.md');
    expect(await readFile(await file.path(), 'utf8')).toBe(await draft.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('BorrowHub does not report a blocked automatic selection as successful', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async () => { throw new Error('Clipboard disabled'); } },
    });
    HTMLTextAreaElement.prototype.select = function () { this.setSelectionRange(0, 0); };
  });
  await page.goto('/borrowhub');
  const review = page.getByRole('region', { name: 'برومبت مراجعة الحالة', exact: true });
  await review.getByRole('button', { name: 'نسخ برومبت مراجعة BorrowHub' }).press('Enter');
  await review.getByRole('button', { name: 'تحديد برومبت المراجعة للنسخ' }).press('Enter');
  const field = review.getByRole('textbox', { name: 'برومبت المراجعة للنسخ اليدوي' });
  await expect(field).toBeFocused();
  await expect(field).toHaveValue(reviewPrompt);
  await expect(review.getByRole('status')).toHaveText('تعذّر تحديد النص تلقائيًا. ظلّله وانسخه يدويًا.');
  expect(await field.evaluate((el: HTMLTextAreaElement) => el.selectionStart === el.selectionEnd)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('BorrowHub serializes the diagram and review clipboard writes without shifting focus', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => {
    const calls: Array<{ value: string; resolve: () => void; reject: (error: Error) => void }> = [];
    Object.assign(window, { borrowHubClipboardCalls: calls });
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (value: string) => new Promise<void>((resolve, reject) => calls.push({ value, resolve, reject })) },
    });
  });
  type CopyFixture = Window & { borrowHubClipboardCalls: Array<{ value: string; resolve: () => void; reject: (error: Error) => void }> };
  const readCalls = () => page.evaluate(() => (window as unknown as CopyFixture).borrowHubClipboardCalls.map(call => call.value));
  await page.goto('/borrowhub');
  const diagram = page.getByRole('region', { name: 'مسار الطالب الأساسي' });
  const review = page.getByRole('region', { name: 'برومبت مراجعة الحالة', exact: true });
  const diagramCopy = diagram.getByRole('button', { name: 'نسخ كود مسار الطالب' });
  const reviewCopy = review.getByRole('button', { name: 'نسخ برومبت مراجعة BorrowHub' });
  await diagramCopy.press('Enter');
  await reviewCopy.press('Enter');
  expect(await readCalls()).toEqual([await diagram.locator('pre').textContent()]);
  await expect(diagram.getByRole('status')).toHaveText('جارٍ نسخ كود مسار الطالب…');
  await expect(diagramCopy).toHaveAttribute('aria-disabled', 'true');
  await expect(reviewCopy).toHaveAttribute('aria-disabled', 'true');
  await page.evaluate(() => (window as unknown as CopyFixture).borrowHubClipboardCalls[0].resolve());
  await expect(diagram.getByRole('status')).toHaveText('تم النسخ إلى الحافظة.');
  await expect(reviewCopy).toBeFocused();
  await expect(reviewCopy).toBeEnabled();
  await reviewCopy.press('Enter');
  await expect(review.getByRole('status')).toHaveText('جارٍ نسخ برومبت المراجعة…');
  expect(await readCalls()).toEqual([await diagram.locator('pre').textContent(), reviewPrompt]);
  await page.evaluate(() => (window as unknown as CopyFixture).borrowHubClipboardCalls[1].reject(new Error('Clipboard blocked')));
  await expect(review.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
  await expect(review.getByRole('textbox', { name: 'برومبت المراجعة للنسخ اليدوي' })).toHaveValue(reviewPrompt);
  await expect(reviewCopy).toBeFocused();
  await expect(diagramCopy).toBeEnabled();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
