import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { ACCEPTANCE_SCENARIOS, scenariosForBorrowHubRule } from '../src/app/borrowhub/scenarioLab';

for (const javaScriptEnabled of [true, false]) {
  test(`BorrowHub returns to the case index without clearing your work (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub#borrowhub-case-unconfirmed-return-report');
      const heading = page.locator('#borrowhub-case-unconfirmed-return-report');
      const card = heading.locator('..');
      const answer = card.getByRole('radio', { name: /المتاح يضل ثلاث وحدات/ });
      const reading = card.getByText('اقرأ الحل واختبار القبول', { exact: true });
      if (javaScriptEnabled) {
        await answer.check();
        await card.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
      } else {
        await reading.press('Enter');
        await expect(card.getByRole('link', { name: 'افتح رابط الحالة للمشاركة', exact: true }))
          .toHaveAttribute('href', '/borrowhub#borrowhub-case-unconfirmed-return-report');
        await expect(card.getByRole('button', { name: 'نسخ رابط الحالة', exact: true })).toHaveCount(0);
      }
      const back = card.getByRole('link', { name: 'ارجع لموضع هاي الحالة في الفهرس', exact: true });
      expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await back.press('Enter');
      await expect(page).toHaveURL('/borrowhub#borrowhub-index-unconfirmed-return-report');
      const index = page.getByRole('navigation', { name: 'التنقل بين حالات BorrowHub' });
      const exactEntry = index.getByRole('link', { name: 'الطالب بلّغ عن الإرجاع، والتأكيد لسه ما صار', exact: true });
      await expect(exactEntry).toBeFocused();
      await expect(exactEntry).toBeInViewport();
      await page.keyboard.press('Enter');
      await expect(heading).toBeFocused();
      await expect(heading).toBeInViewport();
      if (javaScriptEnabled) {
        await expect(answer).toBeChecked();
        await expect(card.getByText('اختيارك يطابق القاعدة.', { exact: true })).toBeVisible();
      } else {
        await expect(reading.locator('..')).toHaveAttribute('open', '');
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });

  test(`BorrowHub case links focus an exact shareable case (JavaScript ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 360, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub#borrowhub-scenario-lab');
      const index = page.getByRole('navigation', { name: 'التنقل بين حالات BorrowHub' });
      const labId = '#borrowhub-scenario-lab';
      await expect(index.getByRole('link')).toHaveCount(ACCEPTANCE_SCENARIOS.length);
      for (const scenario of ACCEPTANCE_SCENARIOS) {
        const link = index.getByRole('link', { name: scenario.title });
        const caseId = `borrowhub-case-${scenario.id}`;
        await expect(link).toHaveAttribute('href', `#${caseId}`);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        const heading = page.locator(`#${caseId}`);
        await expect(page).toHaveURL(`/borrowhub#${caseId}`);
        await expect(heading).toBeFocused();
        await expect(heading).toBeInViewport();
        await page.goBack();
        await expect(page).toHaveURL(`/borrowhub${labId}`);
      }
      await expect(page.locator('#borrowhub-scenario-lab input:checked')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360);
    } finally {
      await context.close();
    }
  });
}

for (const javaScriptEnabled of [true, false]) {
  test(`linked BorrowHub rules and cases keep the open answer on return (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub#case-rules');
      const rules = page.getByRole('region', { name: 'قواعد العمل الموثقة' });
      for (let n = 1; n <= 9; n++) {
        const expected = scenariosForBorrowHubRule(n);
        expect(expected.length).toBeGreaterThan(0);
        const rule = rules.locator(`#borrowhub-rule-${n}`);
        await expect(rule.getByRole('link')).toHaveCount(expected.length);
        expect(await rule.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href'))))
          .toEqual(expected.map(scenario => `#borrowhub-case-${scenario.id}`));
      }
      const unitRule = rules.locator('#borrowhub-rule-2');
      const forward = unitRule.getByRole('link', { name: /الكمية وسبب الاستعارة/ });
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL('/borrowhub#borrowhub-case-quantity-and-reason');
      const heading = page.locator('#borrowhub-case-quantity-and-reason');
      await expect(heading).toBeFocused();
      const card = heading.locator('..');
      if (javaScriptEnabled) {
        await card.getByRole('radio', { name: /غيّر شرطًا واحدًا/ }).check();
        await card.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
      } else {
        await card.locator('summary').filter({ hasText: 'اقرأ الحل واختبار القبول' }).press('Enter');
      }
      const source = card.getByRole('link', { name: 'القاعدة 2', exact: true });
      expect((await source.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await source.press('Enter');
      await expect(page).toHaveURL('/borrowhub#borrowhub-rule-2');
      await expect(unitRule).toBeFocused();
      await expect(unitRule).toBeInViewport();
      await expect(unitRule).toContainText('وحدة واحدة لكل طلب');
      await forward.press('Enter');
      await expect(heading).toBeFocused();
      await expect(source).toBeVisible();
      if (javaScriptEnabled) await expect(card.getByText('اختيارك يطابق القاعدة.', { exact: true })).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('handover and damage link to distinct state diagram examples without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    for (const [card, linkName, fragment, wording] of [
      ['طلب موافَق عليه ولسه ما تسلّم', 'في درس مخطط الحالات: شو شرط الانتقال بعد الموافقة؟', 'state-guard-handover-title', 'الطالب حضر'],
      ['إرجاع وحدة تالفة', 'في درس مخطط الحالات: كيف نفصل الإرجاع عن توافر القطعة؟', 'state-return-inventory-proof', 'هل القطعة صارت متاحة'],
    ]) {
      await page.goto('/borrowhub');
      const link = page.getByRole('article', { name: card, exact: true }).getByRole('link', { name: linkName, exact: true });
      await expect(link).toHaveAttribute('href', `/learn/state-diagram#${fragment}`);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(`/learn/state-diagram#${fragment}`);
      const heading = page.locator('#' + fragment);
      await expect(heading).toContainText(wording);
      await expect(heading).toBeInViewport();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally {
    await context.close();
  }
});

test('a BorrowHub solution opened before scripts arrive stays open with its keyboard focus', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, serviceWorkers: 'block', viewport: { width: 320, height: 800 } });
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  try {
    const page = await context.newPage();
    await page.route('**/_next/static/**/*.js', async route => { await gate; await route.continue(); });
    await page.goto('/borrowhub#borrowhub-case-calendar-limit', { waitUntil: 'commit' });
    const card = page.locator('#borrowhub-case-calendar-limit').locator('..');
    const solution = card.getByText('اقرأ الحل واختبار القبول', { exact: true });
    await expect(solution).toBeVisible();
    await expect(card.getByRole('radio')).toHaveCount(0);
    await solution.press('Enter');
    await expect(solution).toBeFocused();
    const draft = card.getByText('افتح مسودة اختبار القبول', { exact: true });
    await draft.press('Enter');
    await expect(draft).toBeFocused();
    await expect(card.getByRole('textbox')).toHaveValue(/لم يُنفّذ/);

    release();
    const toggle = card.getByRole('button', { name: 'وضع القراءة: عند حدّ مدة الاستعارة', exact: true });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(solution.locator('..')).toHaveAttribute('open', '');
    await expect(draft).toBeFocused();
    await expect(card.getByRole('textbox')).toBeVisible();
    await expect(card.getByRole('radio')).toHaveCount(0);
    await expect(page.locator('#borrowhub-case-active-limit').locator('..').getByRole('radio')).toHaveCount(2);

    expect((await toggle.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await toggle.focus();
    await page.keyboard.down('Enter');
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.down('Enter');
    await page.keyboard.up('Enter');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(card.getByRole('radio')).toHaveCount(2);
    await expect(page.locator('#borrowhub-case-active-limit').locator('..').getByRole('radio')).toHaveCount(2);
    await expect(card.locator(':checked')).toHaveCount(0);
    await expect(card.getByRole('button', { name: 'راجع اختياري' })).toBeDisabled();
    const choice = card.getByRole('radio').first();
    await choice.check();
    await toggle.press('Enter');
    await expect(toggle).toBeFocused();
    await expect(solution.locator('..')).toHaveAttribute('open', '');
    await expect(draft.locator('..')).toHaveAttribute('open', '');
    await expect(card.getByRole('textbox')).toBeVisible();
    await draft.press('Enter');
    await expect(draft.locator('..')).not.toHaveAttribute('open');
    await toggle.press('Enter');
    await expect(choice).toBeChecked();
    await toggle.press('Enter');
    await expect(solution.locator('..')).toHaveAttribute('open', '');
    await expect(draft.locator('..')).not.toHaveAttribute('open');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    release();
    await context.close();
  }
});

test('About opens the exact BorrowHub case as a native anchor before and after destination scripts arrive', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/about');
  await expect(page.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية' })).toBeEnabled();
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  let nativeRequests = 0;
  let heldScripts = 0;
  page.on('request', request => {
    if (request.isNavigationRequest() && new URL(request.url()).pathname === '/borrowhub') nativeRequests++;
  });
  await page.route('**/_next/static/chunks/**/*.js', async route => {
    const referer = route.request().headers().referer;
    if (referer && new URL(referer).pathname === '/borrowhub') {
      heldScripts++;
      await held;
    }
    await route.continue();
  });
  try {
    const overview = page.getByRole('region', { name: 'شو بتطلع بإيدك من المسار؟' });
    const link = overview.getByRole('link', { name: 'شوف الحالة ومسودة الاختبار' });
    await link.press('Enter', { noWaitAfter: true });
    await expect(page).toHaveURL('/borrowhub#borrowhub-case-calendar-limit');
    const heading = page.getByRole('heading', { name: 'عند حدّ مدة الاستعارة', exact: true });
    expect(nativeRequests).toBe(1);
    await expect.poll(() => heldScripts).toBeGreaterThan(0);
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    const card = heading.locator('..');
    await expect(card.getByText('اقرأ الحل واختبار القبول', { exact: true })).toBeVisible();
    await expect(card.getByRole('radio')).toHaveCount(0);
    release();
    await expect(card.getByRole('radio').first()).toBeVisible();
    await expect(heading).toBeFocused();
    await expect(heading).toBeInViewport();
    await expect.poll(() => heading.evaluate(element => element.getBoundingClientRect().top >=
      (document.querySelector('.site-header-main')?.getBoundingClientRect().bottom ?? 0))).toBe(true);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.goBack();
    await expect(page).toHaveURL('/about');
    await expect(overview.getByRole('link', { name: 'شوف الحالة ومسودة الاختبار' })).toBeVisible();
  } finally {
    release();
    await page.unrouteAll({ behavior: 'wait' });
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`an unresolved pickup rule leads to a blank decision log, not a test result (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub#borrowhub-case-pickup-start-unknown');
      const card = page.getByRole('article', { name: 'مهلة الاستلام وبدايتها مش واضحة', exact: true });
      if (javaScriptEnabled) {
        await card.getByRole('radio', { name: /لا، لازم نعرف/ }).check();
        await card.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
      } else {
        await card.getByText('اقرأ الحل واختبار القبول', { exact: true }).press('Enter');
      }
      const note = card.getByRole('complementary', { name: 'كيف توثّق بداية مهلة الاستلام' });
      await expect(note).toContainText('من إرسال الطلب أو من موافقة المسؤول؟');
      await expect(note).toContainText('سؤال مفتوح');
      await expect(note).toContainText('إذا ما شغّلت الحالة، اكتب «لم يُنفّذ»');
      const link = note.getByRole('link', { name: 'افتح مسودة سجل القرارات الفارغة', exact: true });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL('/templates#starter-decisions-log');
      const target = page.locator('#starter-decisions-log');
      await expect(target).toBeFocused();
      const draft = target.locator('..');
      if (await draft.getAttribute('open') === null) await target.press('Enter');
      await expect(draft.locator('pre')).toContainText('## سؤال مفتوح');
      await expect(draft.locator('pre')).not.toContainText('موافقة المسؤول');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the BorrowHub share link contains only the public case and opens without the sender answer', async ({ browser, baseURL }) => {
  const sender = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 } });
  const recipient = await browser.newContext({ baseURL, viewport: { width: 320, height: 800 } });
  try {
    const page = await sender.newPage();
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('Denied')) } });
    });
    const id = '#borrowhub-case-pickup-start-unknown';
    await page.goto('/borrowhub?note=private-fixture' + id);
    const title = 'مهلة الاستلام وبدايتها مش واضحة';
    const card = page.getByRole('article', { name: title, exact: true });
    await card.getByRole('radio', { name: /لا، لازم نعرف/ }).check();
    await card.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
    const copy = card.getByRole('button', { name: 'نسخ رابط الحالة', exact: true });
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copy.press('Enter');
    const manual = card.getByRole('textbox', { name: 'رابط الحالة للنسخ اليدوي', exact: true });
    const url = new URL('/borrowhub' + id, page.url()).href;
    await expect(manual).toHaveValue(url);
    await expect(card.getByText(/تعذّر النسخ التلقائي/)).toBeVisible();
    await card.getByRole('button', { name: 'تحديد رابط الحالة', exact: true }).press('Enter');
    await expect(manual).toBeFocused();
    expect(await manual.evaluate((field: HTMLInputElement) => field.value.slice(field.selectionStart!, field.selectionEnd!))).toBe(url);

    const received = await recipient.newPage();
    await received.goto(url);
    const otherCard = received.getByRole('article', { name: title, exact: true });
    await expect(otherCard.getByRole('radio', { name: /لا، لازم نعرف/ })).not.toBeChecked();
    await expect(otherCard.getByRole('button', { name: 'راجع اختياري' })).toBeDisabled();
    await expect(otherCard.getByText('اختيارك يطابق القاعدة.', { exact: true })).toHaveCount(0);
    await expect(received.locator(id)).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await sender.close();
    await recipient.close();
  }
});

test('last unit records one real handover without inventing a priority policy', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub#borrowhub-scenario-lab');
    const index = page.getByRole('navigation', { name: 'التنقل بين حالات BorrowHub' });
    const link = index.getByRole('link', { name: 'آخر كاميرا: تأكيدان لتسليم حصل مرة واحدة', exact: true });
    await link.press('Enter');
    const heading = page.locator('#borrowhub-case-one-physical-handover');
    await expect(heading).toBeFocused();
    const card = heading.locator('..');
    const solution = card.getByText('اقرأ الحل واختبار القبول', { exact: true });
    await solution.press('Enter');
    const answer = solution.locator('..');
    await expect(answer).toContainText('نثبّت التسليم الفعلي مرة واحدة، ونترك قاعدة الأولوية سؤالًا مفتوحًا');
    await expect(answer).toContainText('لا تُحتسب الوحدة متاحة أو مسلّمة للطلب الآخر');
    await expect(answer).toContainText('قرار الأولوية وحالة الطلب الآخر يحتاجان مواصفة');
    await expect(answer.getByRole('link', { name: 'القاعدة 7' })).toHaveAttribute('href', '#borrowhub-rule-7');
    await answer.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
    const draft = answer.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
    await expect(draft).toHaveValue(/الحالة: لم يُنفّذ/);
    await expect(draft).toHaveValue(/قيد تسليم فعلي واحد/);
    const [download] = await Promise.all([
      page.waitForEvent('download'), answer.getByRole('link', { name: 'نزّل مسودة الاختبار (Markdown)' }).press('Enter'),
    ]);
    expect(download.suggestedFilename()).toBe('borrowhub-one-physical-handover-acceptance.md');
    const chunks: Uint8Array[] = [];
    for await (const chunk of await download.createReadStream()) chunks.push(chunk);
    expect(Buffer.concat(chunks).toString('utf8')).toBe(await draft.inputValue());
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});


test('a cancelled request does not imply an inventory effect without a documented rule', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub#case-rules');
    const summary = page.getByText('الطلب اتلغى. هل تزيد الكمية المتاحة؟', { exact: true });
    expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await summary.press('Enter');
    const example = summary.locator('..');
    await expect(example).toContainText('ما في وحدة تتحرّر بسببه');
    await expect(example).toContainText('نتيجة المخزون المتوقعة «لم تُحسم»');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await example.getByRole('link', { name: 'سجّل سؤال أثر الإلغاء على المخزون' }).press('Enter');
    await expect(page).toHaveURL('/templates#starter-decisions-log');
    const draft = page.locator('#starter-decisions-log');
    await expect(draft).toBeFocused();
    const panel = draft.locator('..');
    if (await panel.getAttribute('open') === null) await draft.press('Enter');
    const source = panel.locator('pre');
    await expect(source).toContainText('مهمة مستقلة وسبب استقلالها');
    await expect(source).toContainText('لا تملأ المتوقّع للحالة المعلّقة');
    await expect(source).not.toContainText('هل تزيد الكمية المتاحة؟');
  } finally {
    await context.close();
  }
});

test('the learner can retry one BorrowHub case without losing another checked case or its open draft', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/borrowhub#borrowhub-case-calendar-limit');
  const first = page.getByRole('article', { name: 'عند حدّ مدة الاستعارة' });
  const second = page.getByRole('article', { name: 'محاولة تقديم طلب ثالث' });
  const firstChoice = first.getByRole('radio').first();
  const wrongChoice = first.getByRole('radio').last();
  const secondChoice = second.getByRole('radio').last();
  const resetName = 'امسح اختياري في هاي الحالة';
  const reset = first.getByRole('button', { name: resetName });
  await expect(reset).toHaveCount(0);
  await wrongChoice.check();
  await first.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
  await expect(first.getByText('هنا في شرط لازم تراجعه.')).toBeVisible();
  await secondChoice.check();
  await second.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
  await second.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
  const secondDraft = second.getByRole('textbox', { name: 'نص مسودة اختبار القبول' });
  const before = await secondDraft.inputValue();
  await expect(reset).toHaveAccessibleDescription('عند حدّ مدة الاستعارة');
  expect((await reset.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await reset.press('Enter');
  await expect(firstChoice).toBeFocused();
  await expect(firstChoice).toBeInViewport();
  await expect(first.locator('input:checked')).toHaveCount(0);
  await expect(first.getByRole('button', { name: 'راجع اختياري' })).toBeDisabled();
  await expect(first.getByText('هنا في شرط لازم تراجعه.')).toHaveCount(0);
  await expect(first.getByText('افتح مسودة اختبار القبول', { exact: true })).toHaveCount(0);
  await expect(secondChoice).toBeChecked();
  await expect(second.getByText('اختيارك يطابق القاعدة.')).toBeVisible();
  await expect(secondDraft).toBeVisible();
  await expect(secondDraft).toHaveValue(before);
  await expect(page).toHaveURL('/borrowhub#borrowhub-case-calendar-limit');

  await page.keyboard.press('Space');
  await expect(firstChoice).toBeChecked();
  await first.getByRole('button', { name: 'راجع اختياري' }).press('Enter');
  await expect(first.getByText('اختيارك يطابق القاعدة.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('two open reading-mode drafts expose different files and accessible controls without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/borrowhub#borrowhub-scenario-lab');
    const cases = [
      ['عند حدّ مدة الاستعارة', 'borrowhub-calendar-limit-acceptance.md'],
      ['محاولة تقديم طلب ثالث', 'borrowhub-active-limit-acceptance.md'],
    ] as const;
    for (const [title, filename] of cases) {
      const card = page.getByRole('article', { name: title, exact: true });
      await card.getByText('اقرأ الحل واختبار القبول', { exact: true }).press('Enter');
      await card.getByText('افتح مسودة اختبار القبول', { exact: true }).press('Enter');
      await expect(card.getByText(filename, { exact: true })).toHaveAttribute('dir', 'ltr');
    }
    const checklistTexts: string[] = [];
    for (const [title, filename] of cases) {
      const field = page.getByRole('textbox', { name: `نص مسودة اختبار القبول : ${title}`, exact: true });
      const download = page.getByRole('link', { name: `نزّل مسودة الاختبار (Markdown) : ${title}`, exact: true });
      await expect(field).toBeVisible();
      await expect(download).toHaveAttribute('download', filename);
      expect((await download.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
      expect(file.suggestedFilename()).toBe(filename);
      const text = await field.inputValue();
      expect(await readFile(await file.path(), 'utf8')).toBe(text);
      checklistTexts.push(text);
    }
    expect(checklistTexts[0]).not.toBe(checklistTexts[1]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

for (const javaScriptEnabled of [true, false]) {
  test(`case-specific controls identify their own question without changing visible labels (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto('/borrowhub#borrowhub-scenario-lab');
      const lab = page.getByRole('region', { name: 'مختبر BorrowHub: من قاعدة إلى اختبار' });
      for (const scenario of ACCEPTANCE_SCENARIOS.slice(0, 2)) {
        const card = lab.getByRole('article', { name: scenario.title, exact: true });
        const answer = card.getByText('اقرأ الحل واختبار القبول', { exact: true });
        if (javaScriptEnabled) {
          const review = lab.getByRole('button', { name: `راجع اختياري: ${scenario.title}`, exact: true });
          const toggle = lab.getByRole('button', { name: `وضع القراءة: ${scenario.title}`, exact: true });
          await expect(review).toBeDisabled();
          await expect(toggle).toHaveAttribute('aria-pressed', 'false');
          const choice = card.getByRole('radio').first();
          await choice.press('Space');
          await expect(choice).toBeChecked();
          await review.press('Enter');
          await expect(review).toBeFocused();
          expect((await review.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          const reset = lab.getByRole('button', { name: `امسح اختياري في هاي الحالة: ${scenario.title}`, exact: true });
          await expect(reset).toBeVisible();
          await toggle.press('Enter');
          await expect(toggle).toHaveAttribute('aria-pressed', 'true');
        }
        await expect(answer).toHaveAccessibleName(`اقرأ الحل واختبار القبول: ${scenario.title}`);
        expect((await answer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await answer.press('Enter');
        await expect(answer).toBeFocused();
        const draft = card.getByText('افتح مسودة اختبار القبول', { exact: true });
        await expect(draft).toHaveAccessibleName(`افتح مسودة اختبار القبول: ${scenario.title}`);
        await draft.press('Enter');
        await expect(card.getByRole('textbox')).toHaveValue(/الحالة: لم يُنفّذ/);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

for(const javaScriptEnabled of [true,false]){
  test('repeated confirmation of the same physical return checks one stock movement, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/borrowhub#borrowhub-rule-7');
      const rule=page.locator('#borrowhub-rule-7');
      const title='إرجاع كاميرا سليمة: التأكيد وصل مرتين';
      const forward=rule.getByRole('link',{name:'تمرين: '+title,exact:true});
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL('/borrowhub#borrowhub-case-repeated-return-confirmation');
      const heading=page.locator('#borrowhub-case-repeated-return-confirmation');
      await expect(heading).toBeFocused();
      const card=heading.locator('..');
      if(javaScriptEnabled){
        const wrong=card.getByRole('radio',{name:'لو التأكيد الثاني نجح، نزيد المتاح إلى خمس كاميرات.',exact:true});
        const correct=card.getByRole('radio',{name:'المتاح أربع كاميرات، وحركة إرجاع فعلية واحدة لنفس الوحدة.',exact:true});
        const review=card.getByRole('button',{name:'راجع اختياري: '+title,exact:true});
        await wrong.check();await review.press('Enter');
        await expect(card).toContainText('هنا في شرط لازم تراجعه');
        await correct.check();
        await expect(card.getByText('هنا في شرط لازم تراجعه.',{exact:true})).toHaveCount(0);
        await review.press('Enter');
        await expect(card).toContainText('اختيارك يطابق القاعدة');
      }else{
        await card.getByText('اقرأ الحل واختبار القبول',{exact:true}).press('Enter');
        await expect(card).toContainText('المتاح أربع كاميرات، وحركة إرجاع فعلية واحدة لنفس الوحدة');
      }
      await expect(card).toContainText('لا نخترع رمز HTTP أو سياسة إعادة المحاولة');
      await expect(card).toContainText('محاولة التدقيق ليست حركة مخزون');
      await expect(card).toContainText('اختبار التزامن غير منفّذ');
      const evidence=card.getByRole('link',{name:'القاعدة 8',exact:true});
      await evidence.press('Enter');
      await expect(page.locator('#borrowhub-rule-8')).toBeFocused();
      await page.locator('#borrowhub-rule-8').getByRole('link',{name:'تمرين: '+title,exact:true}).press('Enter');
      await expect(heading).toBeFocused();
      await expect(evidence).toBeVisible();
      const open=card.getByText('افتح مسودة اختبار القبول',{exact:true});
      await open.press('Enter');
      const draft=card.getByRole('textbox',{name:'نص مسودة اختبار القبول'});
      await expect(draft).toHaveValue(/المتاح أربع وحدات.*حركة إرجاع واحدة فقط/);
      await expect(draft).toHaveValue(/الحالة: لم يُنفّذ/);
      await expect(draft).toHaveValue(/النتيجة التي شاهدتها: \[املأ بعد التنفيذ\]/);
      await expect(draft).not.toHaveValue(/اختيارك يطابق القاعدة|نجح الاختبار/);
      await context.setOffline(true);
      const [download]=await Promise.all([page.waitForEvent('download'),card.getByRole('link',{name:'نزّل مسودة الاختبار (Markdown)'}).press('Enter')]);
      expect(download.suggestedFilename()).toBe('borrowhub-repeated-return-confirmation-acceptance.md');
      expect(await readFile(await download.path(),'utf8')).toBe(await draft.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await context.setOffline(false);
      const lab=card.getByRole('link',{name:'في درس مخطط الحالات: افحص تاريخ الانتقالات وليس الحالة النهائية فقط',exact:true});
      expect((await lab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await lab.press('Enter');
      await expect(page).toHaveURL('/learn/state-diagram#state-transition-local-lab');
      await expect(page.locator('#state-transition-local-lab')).toBeFocused();
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test('student handover permission exercise separates hidden UI from actual denied write and allowed staff, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/borrowhub#borrowhub-rule-7');
      const rule=page.locator('#borrowhub-rule-7');
      const title='زر التسليم مخفي عن الطالب: هل الصلاحية محمية؟';
      const forward=rule.getByRole('link',{name:'تمرين: '+title,exact:true});
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL('/borrowhub#borrowhub-case-handover-role-enforcement');
      const heading=page.locator('#borrowhub-case-handover-role-enforcement');
      await expect(heading).toBeFocused();
      const card=heading.locator('..');
      if(javaScriptEnabled){
        const wrong=card.getByRole('radio',{name:'إخفاء الزر كافٍ؛ ما في داعي نختبر رفض العملية عند الخادم.',exact:true});
        const correct=card.getByRole('radio',{name:'افحص رفض الطالب عند الخادم وبقاء السجل، وقارن بتأكيد مسؤول مخوّل.',exact:true});
        const review=card.getByRole('button',{name:'راجع اختياري: '+title,exact:true});
        await wrong.check();await review.press('Enter');
        await expect(card).toContainText('هنا في شرط لازم تراجعه');
        await expect(card).toContainText('لا يثبت أن الخادم يرفض إجراء التسليم');
        await correct.check();
        await expect(card.getByText('هنا في شرط لازم تراجعه.',{exact:true})).toHaveCount(0);
        await review.press('Enter');
        await expect(card).toContainText('اختيارك يطابق القاعدة');
      }else{
        await card.getByText('اقرأ الحل واختبار القبول',{exact:true}).press('Enter');
        await expect(card).toContainText('افحص رفض الطالب عند الخادم وبقاء السجل');
      }
      await expect(card).toContainText('ملكية الطالب للطلب لا تمنحه صلاحية تأكيد التسليم');
      await expect(card).toContainText('لا نخترع رمز HTTP');
      await expect(card).toContainText('لا ينشأ قيد تسليم أو حركة مخزون');
      await expect(card).toContainText('فحص الخادم الحقيقي غير منفّذ');
      await card.getByRole('link',{name:'القاعدة 7',exact:true}).press('Enter');
      await expect(rule).toBeFocused();
      await forward.press('Enter');
      await expect(heading).toBeFocused();
      await card.getByText('افتح مسودة اختبار القبول',{exact:true}).press('Enter');
      const draft=card.getByRole('textbox',{name:'نص مسودة اختبار القبول'});
      await expect(draft).toHaveValue(/حالتا بداية مستقلتان/);
      await expect(draft).toHaveValue(/يرفض الخادم تأكيد الطالب حسب العقد.*تسليمًا واحدًا مرتبطًا بمعرّف الطلب والوسم والمسؤول الصحيحين/);
      await expect(draft).toHaveValue(/الحالة: لم يُنفّذ/);
      await expect(draft).toHaveValue(/النتيجة التي شاهدتها: \[املأ بعد التنفيذ\]/);
      await expect(draft).not.toHaveValue(/اختيارك يطابق القاعدة|نجح الاختبار/);
      await context.setOffline(true);
      const [download]=await Promise.all([page.waitForEvent('download'),card.getByRole('link',{name:'نزّل مسودة الاختبار (Markdown)'}).press('Enter')]);
      expect(download.suggestedFilename()).toBe('borrowhub-handover-role-enforcement-acceptance.md');
      expect(await readFile(await download.path(),'utf8')).toBe(await draft.inputValue());
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await context.setOffline(false);
      const lab=card.getByRole('link',{name:'في درس الاختبار: تحقق من السجل عند الرفض، مش الرسالة وحدها',exact:true});
      expect((await lab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await lab.press('Enter');
      await expect(page).toHaveURL('/learn/full-stack-journey-testing#test-rejection-snapshot-proof');
      await expect(page.locator('#test-rejection-snapshot-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('the four precise scenario lesson links use document navigation after reconnect', async ({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const destinations=[
    ['confirmed-handover','/learn/state-diagram#state-guard-handover-title'],
    ['damaged-return','/learn/state-diagram#state-return-inventory-proof'],
    ['repeated-return-confirmation','/learn/state-diagram#state-transition-local-lab'],
    ['handover-role-enforcement','/learn/full-stack-journey-testing#test-rejection-snapshot-proof'],
  ] as const;
  for(const [id,href] of destinations){
    await page.goto('/borrowhub#borrowhub-case-'+id);
    const card=page.locator('#borrowhub-case-'+id).locator('..');
    await expect(card.getByRole('button',{name:/وضع القراءة/})).toBeVisible();
    const link=card.locator('a[href="'+href+'"]');
    await expect(link).toHaveCount(1);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await context.setOffline(true);
    await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(false);
    await context.setOffline(false);
    await expect.poll(()=>page.evaluate(()=>navigator.onLine)).toBe(true);
    const [path,fragment]=href.split('#');
    // A native document request is deliberate: a router fallback using a
    // prefetched generic lesson URL must not discard the chosen fragment.
    await Promise.all([
      page.waitForRequest(request=>request.isNavigationRequest() && new URL(request.url()).pathname===path),
      link.press('Enter'),
    ]);
    await expect(page).toHaveURL(href);
    await expect(page.locator('#'+fragment)).toBeFocused();
  }
});
