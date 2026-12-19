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
  await history.locator('summary').press('Enter');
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
  await expect(quiz.getByText(example, { exact: true })).toBeVisible();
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
  await expect(quiz.getByText(example, { exact: true })).toBeVisible();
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
