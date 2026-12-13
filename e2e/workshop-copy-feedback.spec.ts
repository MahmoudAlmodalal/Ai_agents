import { expect, test, type Page } from '@playwright/test';

type Attempt = { text: string; finish: (success: boolean) => void };
type ClipboardTestWindow = Window & { workshopCopyAttempts?: Attempt[] };

async function openWorkshop(page: Page) {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.addInitScript(() => {
    const state = window as ClipboardTestWindow;
    const attempts: Attempt[] = [];
    state.workshopCopyAttempts = attempts;
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: {
        writeText(text: string) {
          return new Promise<void>((resolve, reject) => {
            attempts.push({ text, finish: success => success ? resolve() : reject(new Error('Clipboard blocked')) });
          });
        },
      },
    });
  });
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  await expect(workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' })).toBeEnabled();
  return {
    idea: workshop.getByRole('textbox', { name: 'فكرة المشروع' }),
    copy: workshop.getByRole('button', { name: /^نسخ البرومبت:/ }),
    details: workshop.locator('details[open]').filter({ has: page.locator('textarea[id^="prompt-"]') }),
  };
}

async function finish(page: Page, success: boolean) {
  await expect.poll(() => page.evaluate(() => (window as ClipboardTestWindow).workshopCopyAttempts?.length)).toBe(1);
  return page.evaluate(async result => {
    const attempt = (window as ClipboardTestWindow).workshopCopyAttempts?.shift();
    if (!attempt) throw new Error('Expected a pending clipboard request');
    attempt.finish(result);
    await new Promise(requestAnimationFrame);
    return attempt.text;
  }, success);
}

test('workshop clipboard feedback does not label an updated prompt as copied by an older attempt', async ({ page }) => {
  const { idea, copy, details } = await openWorkshop(page);
  await idea.fill('أداة تنظيم الواجبات');
  await copy.press('Enter');
  await idea.fill('متابعة حصص المختبر');
  await expect(details.getByRole('status')).toHaveText('جارٍ إنهاء محاولة النسخ السابقة…');
  expect(await finish(page, true)).toContain('أداة تنظيم الواجبات');
  await expect(details.getByRole('textbox', { name: 'نص البرومبت' })).toHaveValue(/متابعة حصص المختبر/);
  await expect(details.getByRole('status')).not.toContainText('تم النسخ');
  await copy.press('Enter');
  expect(await finish(page, true)).toContain('متابعة حصص المختبر');
  await expect(details.getByRole('status')).toHaveText('تم النسخ');
});

test('workshop clipboard failure leaves newer focus alone and offers explicit exact selection', async ({ page }) => {
  const { idea, copy, details } = await openWorkshop(page);
  await idea.fill('بطاقات مراجعة للطلاب');
  await copy.press('Enter');
  await idea.focus();
  await finish(page, false);
  await expect(idea).toBeFocused();
  await expect(details.getByRole('status')).toContainText('تعذّر النسخ التلقائي');
  await details.getByRole('button', { name: 'تحديد البرومبت للنسخ' }).press('Enter');
  const prompt = details.getByRole('textbox', { name: 'نص البرومبت' });
  await expect(prompt).toBeFocused();
  expect(await prompt.evaluate((el: HTMLTextAreaElement) => el.value.slice(el.selectionStart, el.selectionEnd))).toBe(await prompt.inputValue());
  await copy.press('Enter');
  await finish(page, false);
  await expect(prompt).toBeFocused();
  await expect(details.getByRole('status')).toHaveText('النص محدّد لتنسخه يدويًا.');
});
