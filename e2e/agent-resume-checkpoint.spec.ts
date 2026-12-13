import { expect, test, type Page } from '@playwright/test';

const path = '/learn/ai-coding-agent';
const title = 'قبل ما تكمّل: شو ضاع من ملخص الجلسة؟';
const answer = 'قارن جوابك مع نقطة حفظ من ٣ أسطر';

async function openCheckpoint(page: Page) {
  const example = page.getByRole('region', { name: title });
  await expect(example).toContainText('عالِج حالات التأخر في الإرجاع');
  await expect(example).toContainText('OQ-03');
  await expect(example).toContainText('اقتراح غير معتمد');
  const summary = example.getByText(answer, { exact: true });
  const checkpoint = example.getByRole('list');
  await expect(checkpoint).toBeHidden();
  await summary.press('Enter');
  await expect(summary).toBeFocused();
  await expect(checkpoint.getByRole('listitem')).toHaveCount(3);
  await expect(checkpoint).toContainText('ما غيّرنا الكود');
  await expect(checkpoint).toContainText('اختبار التطبيق: لم يُنفّذ');
  return { example, summary, checkpoint };
}

test('the resume exercise works at 320px with no JavaScript and links to the original decision', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(path + '#agent-resume-checkpoint');
    const { example, summary, checkpoint } = await openCheckpoint(page);
    for (const locator of [example, summary, checkpoint, example.locator('code[dir=ltr]').first()]) {
      const bounds = await locator.boundingBox();
      expect(bounds?.x).toBeGreaterThanOrEqual(0);
      expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(321);
    }
    await summary.press('Space');
    await expect(checkpoint).toBeHidden();
    await summary.press('Enter');
    await expect(checkpoint).toBeVisible();
    await example.getByRole('link', { name: 'ارجع لمثال القرار المفتوح في درس Grill Me' }).press('Enter');
    await expect(page).toHaveURL(/\/learn\/discovery-grill-me#grill-me-one-question-example$/);
    const source = page.getByRole('region', { name: '3. مثال BorrowHub: سؤال واحد في كل دور' });
    await expect(source).toContainText('OQ-03');
    await expect(source).toContainText('توقيف الحساب آليًا عند التأخير');
  } finally {
    await context.close();
  }
});

test('an actual saved lesson keeps the checkpoint and keyboard interaction offline', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.goto(path);
  await expect.poll(
    () => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 },
  ).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 90_000 });
  if (await error.isVisible()) throw new Error('Offline save was refused: ' + await error.innerText());
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await context.setOffline(true);
  const response = await page.reload();
  expect(response?.fromServiceWorker()).toBe(true);
  await openCheckpoint(page);
});

test('the learner can save the exact practice as a reading place without recording an answer', async ({ page }) => {
  await page.goto(path);
  const picker = page.getByRole('region', { name: 'موضع الرجوع في هذا الدرس' });
  await picker.locator('summary').press('Enter');
  const field = picker.getByRole('combobox', { name: 'القسم اللي بدك ترجع له' });
  await field.selectOption('agent-resume-checkpoint');
  await picker.getByRole('button', { name: 'احفظ الموضع' }).press('Enter');
  await expect(picker.getByRole('status')).toContainText(title);
  await page.reload();
  await picker.getByRole('link', { name: 'تابع من: ' + title }).press('Enter');
  await expect(page).toHaveURL(path + '#agent-resume-checkpoint');
  await expect(page.getByRole('heading', { name: title })).toBeFocused();
  await expect(page.getByRole('region', { name: title }).getByRole('list')).toBeHidden();
});
