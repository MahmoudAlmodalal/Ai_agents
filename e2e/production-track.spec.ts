import { expect, test } from '@playwright/test';

test('the homepage entry leads to seven ordered lessons and a complete next/previous flow', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'افتح مسار الإنتاج' }).click();
  await expect(page).toHaveURL(/\/learn\/production$/);
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  const list = page.getByRole('region', { name: 'سبع خطوات لتسليم منتج' });
  await expect(list.getByRole('link')).toHaveCount(7);
  await page.getByRole('link', { name: 'ابدأ بالمحاضرة ١٤' }).click();
  for (let number = 14; number <= 20; number++) {
    await expect(page).toHaveURL(new RegExp('/learn/production/' + number + '$'));
    await expect(page.getByRole('heading', { name: 'طبّق على مشروعك' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /مخرج المحاضرة/ })).toBeVisible();
    await expect(page.getByRole('list', { name: 'تسلسل المثال' })).toBeVisible();
    if (number < 20) await page.getByRole('link', { name: /المحاضرة التالية/ }).click();
  }
  await page.getByRole('link', { name: /المحاضرة السابقة/ }).click();
  await expect(page).toHaveURL(/\/learn\/production\/19$/);
});

test('the track fits a 390px screen and exposes working lesson links', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn');
  await page.getByRole('link', { name: 'افتح مسار الإنتاج' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await fits()).toBe(true);
  await page.locator('#lectures').getByRole('link').last().click();
  await expect(page).toHaveURL(/\/learn\/production\/20$/);
  expect(await fits()).toBe(true);
  await page.getByRole('link', { name: 'العودة إلى المحاضرات' }).click();
  await expect(page).toHaveURL(/\/learn\/production$/);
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
