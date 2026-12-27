import { expect, test } from '@playwright/test';

test('two homework projects start independently and the actual sample rejects blank names and reopens locally', async ({ page, context }, info) => {
  await page.goto('/projects');
  await page.locator('#homework-v1 summary').click();
  const item = page.locator('#homework-v1');
  const create = item.getByRole('button', { name: 'أنشئ نسخة من قائمة الواجبات' });
  for (const total of [1, 2]) {
    await create.click();
    await expect(page.getByRole('article').filter({ hasText: 'قائمة الواجبات' })).toHaveCount(total);
  }
  await expect(page.locator('article[aria-current=true]')).toContainText('0 من 16');
  const [download] = await Promise.all([page.waitForEvent('download'), item.getByRole('link', { name: /نزّل ملف/ }).click()]);
  expect(download.suggestedFilename()).toBe('homework.html');
  const example = await context.newPage();
  await example.setViewportSize({ width: 320, height: 810 });
  const path = info.outputPath('homework.html');
  await download.saveAs(path);
  await example.goto('file://' + path);
  await example.getByRole('button', {name: /فعّل حفظ المثال/}).click();
  const title = example.getByLabel('اسم الواجب');
  await title.fill('   ');
  await title.press('Enter');
  await expect(example.getByRole('status')).toContainText('اكتب اسم الواجب');
  await expect(example.getByRole('listitem')).toHaveCount(0);
  await title.fill('حلّ مسألة');
  await title.press('Enter');
  const done = example.getByRole('checkbox', { name: 'حلّ مسألة' });
  await done.check();
  await example.reload();
  await expect(done).toBeChecked();
  await done.uncheck();
  await expect(done).not.toBeChecked();
  expect(await example.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('booking shows both results without making any booking requests', async ({ page }) => {
  await page.goto('/projects');
  await page.locator('#booking-v1 summary').click();
  await expect(page.locator('#booking-v1')).toContainText('لم نختبر جهازين');
  const create = page.getByRole('button', { name: 'أنشئ نسخة من حجز موعد' });
  for (const total of [1, 2]) {
    await create.click();
    await expect(page.locator('article').filter({ hasText: 'حجز موعد' })).toHaveCount(total);
  }
  await expect(page.locator('article[aria-current=true]')).toContainText('خادم');
  await page.setViewportSize({width:320,height:800});
  await page.goto('/examples/booking.html');
  const requests: string[] = [];
  page.on('request', request => requests.push(request.url()));
  await page.getByRole('button', { name: /09:00/ }).click();
  const confirm = page.getByRole('button', { name: 'أكّد الحجز التجريبي' });
  await confirm.click();
  await expect(page.getByRole('status')).toContainText('قُبل الموعد');
  await page.getByRole('button', { name: 'عد للأوقات' }).click();
  await page.getByRole('button', { name: /09:00.*محجوز/ }).click();
  await confirm.click();
  await expect(page.getByRole('status')).toContainText('رُفض التكرار');
  expect(requests).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
