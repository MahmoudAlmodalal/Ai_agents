import { expect, test } from '@playwright/test';

const lesson = '/learn/ai-coding-agent';
const id = '#saved-lesson-ai-coding-agent';

test('long saved titles stay readable and reading and removal are touch-sized on a 320px phone', async ({ page, context }) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(lesson);
  await expect.poll(
    () => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)), { timeout: 20_000 },
  ).toBe(true);
  await page.getByRole('button', { name: 'حفظ للمطالعة بدون إنترنت', exact: true }).click();
  const saved = page.getByRole('button', { name: 'إزالة النسخة المحفوظة بدون إنترنت', exact: true });
  const error = page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({ timeout: 90_000 });
  if (await error.isVisible()) throw new Error('Offline save was refused: ' + await error.innerText());

  await page.goto('/saved');
  const title = page.locator(id);
  await expect(title).toBeVisible();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await context.setOffline(true);
  expect((await page.reload())?.fromServiceWorker()).toBe(true);

  const guide = page.getByText('ليش أحيانًا ما بيظهر «تابع من»؟', { exact: true });
  const guideAnswer = guide.locator('..').locator('p');
  await expect(guideAnswer).toBeHidden();
  expect((await guide.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await guide.press('Enter');
  await expect(guide).toBeFocused();
  await expect(guideAnswer).toContainText('غياب الاختصار لحاله ما يعني إن الموضع انمسح');
  await expect(guideAnswer).toContainText('إذا إصدار الموقع مختلف عن المحفوظ');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await guide.press('Enter');
  await expect(guideAnswer).toBeHidden();

  const card = title.locator('xpath=ancestor::article[1]');
  const read = card.getByRole('link', { name: `قراءة الدرس : ${await title.innerText()}`, exact: true });
  const remove = card.getByRole('button', { name: /إزالة موضوع وكيل البرمجة/ });
  const subtitle = card.getByText(/مفهوم الوكيل، صلاحيات الملفات والأوامر/);
  await expect(subtitle).toBeVisible();
  for (const text of [title, subtitle]) {
    const layout = await text.evaluate(node => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const card = node.closest('article')!.getBoundingClientRect();
      return {
        overflow: node.scrollWidth - node.clientWidth,
        whiteSpace: getComputedStyle(node).whiteSpace,
        clipped: [...range.getClientRects()].some(rect => rect.left < card.left - 1 || rect.right > card.right + 1),
      };
    });
    expect(layout.overflow, 'saved lesson text should wrap without ellipsis').toBeLessThanOrEqual(1);
    expect(layout.whiteSpace).not.toBe('nowrap');
    expect(layout.clipped).toBe(false);
  }
  for (const button of [read, remove]) {
    const rect = await button.boundingBox();
    expect(rect?.height).toBeGreaterThanOrEqual(44);
    expect(rect?.width).toBeGreaterThanOrEqual(44);
  }
  await expect(remove.getByText('إزالة', { exact: true })).toBeVisible();
  await read.press('Enter');
  await expect(page).toHaveURL(lesson);
  await expect(page.getByRole('heading', { name: 'قبل ما تكمّل: شو ضاع من ملخص الجلسة؟' })).toBeVisible();
});
