import { expect, test } from '@playwright/test';

test('printed lessons keep authored quiz material without learner results or opened explanations', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 820 });
  await page.goto('/learn/project-idea-mvp?note=private-print-fixture#reader-quiz');
  const printSource = page.getByText(/مرجع الدرس على الموقع/);
  await expect(printSource).toBeHidden();
  const quiz = page.getByRole('region', { name: 'فحص ذاتي للمفاهيم', exact: true });
  const question = quiz.getByRole('group', { name: /لم تتحدث بعد/ });
  const example = 'افتراض يحتاج تحققاً مع ذكر من يمكن سؤاله';
  const answer = question.getByRole('radio', { name: example });
  await expect(answer).toBeEnabled();
  const before = await page.pdf({ path: testInfo.outputPath('quiz-before.pdf'), preferCSSPageSize: true });
  expect(before.subarray(0, 5).toString()).toBe('%PDF-');
  expect(before.includes(Buffer.from('/learn/project-idea-mvp'))).toBe(true);
  expect(before.includes(Buffer.from('private-print-fixture'))).toBe(false);

  await answer.check();
  await quiz.getByRole('button', { name: 'إرسال الإجابات' }).press('Enter');
  const latest = quiz.getByText(/آخر نتيجة محفوظة في هذا المتصفح/);
  const history = quiz.getByText('عرض سجل المحاولات (1)', { exact: true }).locator('..');
  await expect(latest).toBeVisible();
  await history.locator(':scope > summary').press('Enter');
  await history.getByText('تفاصيل المحاولة 1', { exact: true }).press('Enter');
  await expect(history.getByText(/المسجّل في هذه المحاولة/)).toBeVisible();
  await expect(history.locator('li').first()).toBeVisible();
  await expect(question.getByText('إجابة صحيحة في هذا الفحص الذاتي')).toBeVisible();
  const after = await page.pdf({ path: testInfo.outputPath('quiz-after.pdf'), preferCSSPageSize: true });
  expect(after.subarray(0, 5).toString()).toBe('%PDF-');

  await page.emulateMedia({ media: 'print' });
  await expect(printSource).toBeVisible();
  await expect(printSource).toContainText('إصدار محتوى الدرس');
  const sourceLink = printSource.getByRole('link', { name: '/learn/project-idea-mvp', exact: true });
  await expect(sourceLink).toHaveAttribute('href', '/learn/project-idea-mvp');
  await expect(sourceLink.locator('bdi')).toHaveAttribute('dir', 'ltr');
  await expect(printSource).not.toContainText('private-print-fixture');
  await expect(question.locator('label').getByText(example, { exact: true })).toBeVisible();
  await expect(question.getByText(/إجابتك في المحاولة المعروضة/)).toBeHidden();
  await expect(page.getByText('مخرجات المشروع لمراجعتها', { exact: true })).toBeVisible();
  await expect(latest).toBeHidden();
  await expect(history).toBeHidden();
  await expect(question.getByText('إجابة صحيحة في هذا الفحص الذاتي')).toBeHidden();
  await expect(quiz.getByText(/اخترت إجابة لـ/)).toBeHidden();

  await page.emulateMedia({ media: 'screen' });
  await expect(latest).toBeVisible();
  await expect(history.locator('li').first()).toBeVisible();
  await expect(answer).toBeChecked();
  await quiz.getByRole('button', { name: 'مراجعة بدون تسجيل نتيجة' }).press('Enter');
  const disclosure = quiz.getByText('اقرأ تفسير السؤال 1', { exact: true });
  await disclosure.press('Enter');
  const explanation = disclosure.locator('..').locator('p');
  await expect(explanation).toBeVisible();
  await page.emulateMedia({ media: 'print' });
  const review = await page.pdf({ path: testInfo.outputPath('quiz-review-open.pdf'), preferCSSPageSize: true });
  expect(review.subarray(0, 5).toString()).toBe('%PDF-');
  await expect(disclosure.locator('..').locator('..').getByText(example, { exact: true })).toBeVisible();
  await expect(explanation).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  await expect(explanation).toBeVisible();
});


test('print guidance opens the selected checklist before sharing a PDF without altering it', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/project-idea-mvp#reader-print');
  const guidance = page.getByRole('group', { name: 'طباعة هذا الدرس', exact: true });
  await expect(guidance).toContainText('مش نسخة بتسترجع منها محاولاتك أو موضع القراءة');
  const link = guidance.getByRole('link', { name: 'راجع علامات القائمة قبل الطباعة', exact: true });
  await expect(link).toHaveAccessibleDescription(/بتظل ظاهرة في الطباعة/);
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');
  const checklist = page.getByRole('region', { name: 'قائمة تحقق التطبيق', exact: true });
  await expect(checklist.getByRole('heading')).toBeFocused();
  const first = checklist.getByRole('checkbox').first();
  await expect(first).toBeEnabled();
  await first.check();
  await link.press('Enter');
  await expect(first).toBeChecked();
  await page.emulateMedia({ media: 'print' });
  await expect(link).toBeHidden();
  await expect(checklist.locator('.print-checklist-mark').first()).toBeVisible();
});

test('a blank print checklist leaves selected items and browser storage unchanged', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/project-idea-mvp#reader-print');
  const guidance = page.getByRole('group', { name: 'طباعة هذا الدرس', exact: true });
  const choice = guidance.getByRole('checkbox', { name: 'اطبع قائمة التطبيق بدون علاماتي', exact: true });
  await expect(choice).toBeEnabled();
  await expect(choice).not.toBeChecked();
  await expect(choice).toHaveAccessibleDescription(/ما بمسح اختياراتك/);
  expect((await choice.locator('..').boundingBox())!.height).toBeGreaterThanOrEqual(44);
  const checklist = page.getByRole('region', { name: 'قائمة تحقق التطبيق', exact: true });
  const first = checklist.getByRole('checkbox').first();
  await first.check();
  const stored = () => page.evaluate(() => Object.keys(localStorage).filter(key => /checklist/i.test(key)).sort().map(key => [key, localStorage.getItem(key)]));
  const before = await stored();
  expect(before.length).toBeGreaterThan(0);
  const blankCaption = checklist.getByText('ورقة تطبيق فارغة: الخانات جاهزة للتعبئة، وما بتعرض اختيارات أي طالب.', { exact: true });
  await expect(blankCaption).toBeHidden();
  const mark = checklist.locator('.print-checklist-mark').first();
  const count = checklist.getByText(/البنود المحدّدة: ١ من ٥/);
  const rowLabels = checklist.locator('.application-checklist-row span:last-child');
  const markContent = () => mark.evaluate(el => getComputedStyle(el, '::after').content);

  await page.emulateMedia({ media: 'print' });
  await expect(mark).toBeVisible();
  expect(await markContent()).not.toBe('none');
  await expect(count).toBeVisible();
  await expect(blankCaption).toBeHidden();
  await expect(rowLabels.filter({ visible: true })).toHaveCount(5);
  const markedPdf = await page.pdf({ path: testInfo.outputPath('lesson-marked-print-checklist.pdf'), preferCSSPageSize: true });
  expect(markedPdf.subarray(0, 5).toString()).toBe('%PDF-');
  await page.emulateMedia({ media: 'screen' });
  await choice.press('Space');
  await expect(choice).toBeChecked();
  await expect(guidance).toContainText('بخانات فارغة في الطباعة');
  await page.evaluate(() => {
    window.print = () => { document.body.dataset.printCalled = 'true'; };
  });
  const review = guidance.getByRole('link', { name: 'راجع علامات القائمة قبل الطباعة', exact: true });
  const returnToPrint = checklist.getByRole('link', { name: 'ارجع لخيارات طباعة الدرس', exact: true });
  await review.press('Enter');
  await expect(checklist.getByRole('heading')).toBeFocused();
  expect((await returnToPrint.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await returnToPrint.press('Enter');
  await expect(page).toHaveURL('/learn/project-idea-mvp#reader-print');
  await expect(guidance).toBeFocused();
  await expect(guidance).toBeInViewport();
  await expect(choice).toBeChecked();
  await expect(page.locator('body')).not.toHaveAttribute('data-print-called');
  await expect(first).toBeChecked();
  expect(await stored()).toEqual(before);

  await page.emulateMedia({ media: 'print' });
  await expect(mark).toBeVisible();
  expect(await markContent()).toBe('none');
  await expect(count).toBeHidden();
  await expect(blankCaption).toBeVisible();
  await expect(rowLabels.filter({ visible: true })).toHaveCount(5);
  await expect(choice).toBeHidden();
  await expect(returnToPrint).toBeHidden();
  const firstPrintInput = checklist.getByRole('checkbox', { includeHidden: true }).first();
  await expect(firstPrintInput).toBeHidden();
  expect(await firstPrintInput.evaluate(input => (input as HTMLInputElement).checked)).toBe(true);
  const pdf = await page.pdf({ path: testInfo.outputPath('lesson-blank-print-checklist.pdf'), preferCSSPageSize: true });
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  await page.emulateMedia({ media: 'screen' });
  await expect(count).toBeVisible();
  await expect(blankCaption).toBeHidden();
  await expect(first).toBeChecked();
  expect(await stored()).toEqual(before);

  await choice.press('Space');
  await page.emulateMedia({ media: 'print' });
  await expect(mark).toBeVisible();
  expect(await markContent()).not.toBe('none');
  await expect(count).toBeVisible();
  await expect(blankCaption).toBeHidden();
  await page.emulateMedia({ media: 'screen' });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('scriptless print labels blank checklist marks without changing a previously saved selection', async ({ page: savedPage, browser, baseURL }, testInfo) => {
  await savedPage.goto('/learn/project-idea-mvp');
  const savedFirst = savedPage.getByRole('region', { name: 'قائمة تحقق التطبيق', exact: true }).getByRole('checkbox').first();
  await savedFirst.check();
  const storageState = await savedPage.context().storageState();
  const savedSelections = storageState.origins[0].localStorage.find(item => item.name === 'application-checklists-v1');
  expect(savedSelections?.value).toContain('project-idea-mvp');

  const context = await browser.newContext({ baseURL, storageState, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/project-idea-mvp#reader-print');
    const guidance = page.getByRole('group', { name: 'طباعة هذا الدرس', exact: true });
    const checklist = page.getByRole('region', { name: 'قائمة تحقق التطبيق', exact: true });
    await expect(guidance).toContainText('العلامات المحفوظة مش محمّلة');
    await expect(guidance).not.toContainText('بتظل ظاهرة في الطباعة');
    await guidance.getByRole('link', { name: 'راجع بنود القائمة قبل الطباعة', exact: true }).press('Enter');
    await expect(page).toHaveURL('/learn/project-idea-mvp#reader-checklist');
    await expect(checklist.getByRole('heading')).toBeFocused();
    const returnToPrint = checklist.getByRole('link', { name: 'ارجع لخيارات طباعة الدرس', exact: true });
    expect((await returnToPrint.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await returnToPrint.press('Enter');
    await expect(page).toHaveURL('/learn/project-idea-mvp#reader-print');
    await expect(guidance).toBeFocused();
    await expect(guidance).toBeInViewport();
    await expect(guidance).toContainText('قائمة المتصفح');
    await expect(guidance.getByRole('button', { name: 'طباعة كملف PDF', exact: true })).toHaveCount(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await expect(checklist.locator('[data-application-checklist-blank-handout]')).toBeHidden();
    const printNotice = checklist.getByText('خانات الطباعة فارغة لأن العلامات المحفوظة مش محمّلة، مش لأنها ممسوحة.', { exact: true });
    await expect(printNotice).toBeHidden();
    await page.emulateMedia({ media: 'print' });
    await expect(printNotice).toBeVisible();
    await expect(checklist.locator('[data-application-checklist-selection-count]')).toBeHidden();
    const marks = checklist.locator('.print-checklist-mark');
    await expect(marks.filter({ visible: true })).toHaveCount(5);
    expect(await marks.evaluateAll(nodes => nodes.map(node => getComputedStyle(node, '::after').content))).toEqual(Array(5).fill('none'));
    const pdf = await page.pdf({ path: testInfo.outputPath('lesson-scriptless-checklist.pdf'), preferCSSPageSize: true });
    expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
    const after = await context.storageState();
    expect(after.origins[0].localStorage.find(item => item.name === 'application-checklists-v1')).toEqual(savedSelections);
  } finally {
    await context.close();
  }
});

for (const failure of ['read', 'write'] as const) {
  test(`checklist ${failure} failure prints a session limitation only with marked output`, async ({ page }, testInfo) => {
    const key = 'application-checklists-v1';
    const stored = '{"project-idea-mvp":["synthetic existing storage"]}';
    await page.addInitScript(({ failure, key, stored }) => {
      localStorage.setItem(key, stored);
      if (failure === 'read') {
        const read = Storage.prototype.getItem;
        Storage.prototype.getItem = function (name: string) {
          if (name === key) throw new Error('Synthetic read denied');
          return read.call(this, name);
        };
        Reflect.set(window, 'readChecklistForTest', () => read.call(localStorage, key));
      } else {
        const write = Storage.prototype.setItem;
        Storage.prototype.setItem = function (name: string, value: string) {
          if (name === key) throw new Error('Synthetic write denied');
          return write.call(this, name, value);
        };
        Reflect.set(window, 'readChecklistForTest', () => localStorage.getItem(key));
      }
    }, { failure, key, stored });
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/learn/project-idea-mvp#reader-print');
    const guidance = page.getByRole('group', { name: 'طباعة هذا الدرس', exact: true });
    const blank = guidance.getByRole('checkbox', { name: 'اطبع قائمة التطبيق بدون علاماتي' });
    const checklist = page.getByRole('region', { name: 'قائمة تحقق التطبيق', exact: true });
    const first = checklist.getByRole('checkbox').first();
    await expect(first).toBeEnabled();
    await first.focus();
    await page.keyboard.press('Space');
    await expect(first).toBeChecked();
    const diagnostic = checklist.getByText(failure === 'read' ? /تعذر قراءة الاختيارات المحفوظة/ : /تعذر حفظ الاختيارات على هذا الجهاز/);
    const sessionNote = checklist.locator('[data-application-checklist-print-limitation]');
    await expect(diagnostic).toBeVisible();
    await expect(sessionNote).toBeHidden();
    const mark = checklist.locator('.print-checklist-mark').first();
    const markContent = () => mark.evaluate(el => getComputedStyle(el, '::after').content);
    const count = checklist.locator('[data-application-checklist-selection-count]');
    await page.emulateMedia({ media: 'print' });
    await expect(diagnostic).toBeHidden();
    await expect(sessionNote).toBeVisible();
    await expect(sessionNote).toContainText('ما بتأكد إن العلامات المحفوظة انقرأت أو إن التعديلات انحفظت');
    await expect(count).toBeVisible();
    expect(await markContent()).not.toBe('none');
    const markedPdf = await page.pdf({ path: testInfo.outputPath('session-marked.pdf'), preferCSSPageSize: true });
    expect(markedPdf.subarray(0, 5).toString()).toBe('%PDF-');

    await page.emulateMedia({ media: 'screen' });
    await blank.press('Space');
    await expect(blank).toBeChecked();
    await page.emulateMedia({ media: 'print' });
    await expect(diagnostic).toBeHidden();
    await expect(sessionNote).toBeHidden();
    await expect(checklist.locator('[data-application-checklist-blank-handout]')).toBeVisible();
    await expect(count).toBeHidden();
    await expect(checklist.locator('.print-checklist-mark').filter({ visible: true })).toHaveCount(5);
    expect(await markContent()).toBe('none');
    const blankPdf = await page.pdf({ path: testInfo.outputPath('session-blank.pdf'), preferCSSPageSize: true });
    expect(blankPdf.subarray(0, 5).toString()).toBe('%PDF-');

    await page.emulateMedia({ media: 'screen' });
    await expect(first).toBeChecked();
    await expect(diagnostic).toBeVisible();
    expect(await page.evaluate(() => Reflect.get(window, 'readChecklistForTest')())).toBe(stored);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
