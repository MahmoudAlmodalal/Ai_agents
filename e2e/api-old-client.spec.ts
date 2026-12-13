import { expect, test } from '@playwright/test';

const route = '/learn/backend-architecture-api-contracts';
const title = 'ردّ 200، ليش اختفى العدد من الواجهة القديمة؟';

test('three real JSON examples distinguish HTTP success from old-client compatibility without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(route + '#api-old-client-example');
    const exercise = page.getByRole('region', { name: title });
    await expect(exercise).toContainText('في الحالات الثلاث وصلت استجابة 200');
    const source = exercise.locator('code.block');
    await expect(source).toHaveCount(3);
    const replies = (await source.allTextContents()).map(body => JSON.parse(body));
    expect(replies.map(body => body.availableQuantity)).toEqual([3, undefined, 3]);
    expect(replies.map(body => body.stockAvailable)).toEqual([undefined, 3, 3]);
    const answer = exercise.getByText('شوف النتيجة والفحص قبل النشر', { exact: true });
    const evidence = exercise.getByText(/افتح عميلًا قديمًا وآخر جديدًا/);
    await expect(evidence).toBeHidden();
    await answer.press('Enter');
    await expect(answer).toBeFocused();
    await expect(evidence).toContainText('لم يُنفّذ');
    await expect(exercise.getByText(/المدقّق القديم يرفض حقولًا غير معروفة/)).toBeVisible();
    for (const block of [exercise, ...await source.all(), answer]) {
      const bounds = await block.boundingBox();
      expect(bounds?.x).toBeGreaterThanOrEqual(0);
      expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(320.5);
    }
  } finally {
    await context.close();
  }
});

test('the in-lesson prompt uses the course handoff filenames and does not require a framework', async ({ page }) => {
  await page.goto(route);
  const prompt = page.locator('.code-container').filter({ hasText: 'Prompt 3 · صياغة وتوليد عقود الـ API' });
  const setup = prompt.locator('pre code');
  await expect(setup).toContainText('docs/API_CONTRACTS.md');
  await expect(setup).toContainText('docs/PERMISSIONS_MATRIX.md');
  await expect(setup).toContainText('الحالات التي لا ترجع جسمًا');
  const explanation = page.locator('#reader-explanation');
  await expect(explanation).not.toContainText('docs/API.md');
  await expect(explanation).not.toContainText('CamelCaseJSONRenderer');
});

test('a saved API lesson keeps the compatibility exercise available offline', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto(route);
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 }).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 90_000 });
  if (await error.isVisible()) throw new Error('Offline save was refused: ' + await error.innerText());
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const exercise = page.getByRole('region', { name: title });
  const answer = exercise.getByText('شوف النتيجة والفحص قبل النشر', { exact: true });
  await answer.press('Enter');
  await expect(exercise.getByText(/افتح عميلًا قديمًا وآخر جديدًا/)).toBeVisible();
});

test('the generic lesson and personalized generator copy the same four contract requirements', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(route);
  const lessonPrompt = page.locator('.code-container').filter({ hasText: 'Prompt 3 · صياغة وتوليد عقود الـ API' });
  await lessonPrompt.getByRole('button', { name: 'نسخ البرومبت', exact: true }).press('Enter');
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain('docs/API_CONTRACTS.md');
  const original = await page.evaluate(() => navigator.clipboard.readText());

  await page.goto('/prompts#backend-generator');
  const generator = page.locator('#backend-generator');
  await generator.locator('input[id$="-projectName"]').fill('مكتبة تجريبية');
  await generator.locator('input[id$="-targetUsers"]').fill('طلاب ومشرفو المختبر');
  await generator.getByRole('button', { name: 'نسخ البرومبت 3', exact: true }).press('Enter');
  await expect(generator.getByRole('status', { name: 'حالة نسخ البرومبت 3', exact: true })).toContainText('تم نسخ النص');
  const generated = await page.evaluate(() => navigator.clipboard.readText());
  const steps = (text: string) => text.split('\n').filter(line => /^[1-4]\. /u.test(line));
  expect(steps(generated)).toEqual(steps(original));
  expect(steps(generated)).toHaveLength(4);
  expect(generated).toContain('مكتبة تجريبية');
  expect(generated).toContain('طلاب ومشرفو المختبر');
});
