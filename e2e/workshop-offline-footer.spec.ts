import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { BEGINNER_WORKSHOP_KEY } from '../src/lib/beginnerWorkshop';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

test('offline starter footer retains the draft, local summary and exact continuation links', async ({ page, context }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/learn/production/start');
  const workshop = page.getByRole('region', { name: 'برومبتات تطبّقها على مشروعك' });
  await expect(workshop.getByRole('checkbox', { name: 'احفظ تقدّمي وفكرتي على هذا المتصفح' })).toBeEnabled();
  const field = workshop.getByRole('textbox', { name: 'آخر خطوة أنجزتها', exact: true });
  const fixture = 'مسودة اصطناعية قبل الانتقال للمحاضرة';
  await field.fill(fixture);
  const links = [
    page.getByRole('link', { name: 'تابع إلى المحاضرة ١٤', exact: true }),
    page.getByRole('link', { name: 'افتح المحاضرة ١٤ (تبويب جديد)', exact: true }),
    page.getByRole('link', { name: 'افتح قالب مراجعة الربط (تبويب جديد)', exact: true }),
  ];
  await expect(links[0]).toBeVisible();
  await links[0].focus();
  await context.setOffline(true);
  await expect.poll(() => page.evaluate(() => navigator.onLine)).toBe(false);
  await expect(links[0]).toHaveAttribute('aria-disabled', 'true', { timeout: 3000 });
  await expect(links[0]).toBeFocused();
  for (const link of links) {
    await expect(link).toHaveAttribute('aria-disabled', 'true');
    await expect(link).not.toHaveAttribute('href');
    await expect(link).toHaveAccessibleDescription(/الاتصال.*المحاضرة/);
    await link.press('Enter');
    await expect(link).toBeFocused();
    await link.click({ force: true });
    await link.click({ force: true, button: 'middle' });
    expect(context.pages()).toHaveLength(1);
    await expect(page).toHaveURL('/learn/production/start');
  }
  await expect(field).toHaveValue(fixture);
  const guide = page.getByRole('link', { name: 'ارجع لدليل ملخّص الورشة قبل الانتقال', exact: true });
  await guide.press('Enter');
  await expect(page).toHaveURL('/learn/production/start#workshop-export-guide');
  await expect(page.locator('#workshop-export-guide')).toBeFocused();
  const summary = workshop.getByText('افتح ملخّص تقدّمك للنسخ أو التنزيل', { exact: true });
  if (await summary.locator('..').getAttribute('open') === null) await summary.press('Enter');
  const preview = workshop.getByRole('textbox', { name: 'نص ملخّص الورشة' });
  await expect(preview).toHaveValue(new RegExp(fixture));
  const download = workshop.getByRole('button', { name: 'تنزيل الملخّص النصي' });
  const [file] = await Promise.all([page.waitForEvent('download'), download.press('Enter')]);
  expect(await readFile(await file.path(), 'utf8')).toBe(await preview.inputValue());
  expect(await page.evaluate(key => localStorage.getItem(key), BEGINNER_WORKSHOP_KEY)).toBeNull();
  await links[2].focus();
  await page.evaluate(() => { document.documentElement.style.fontSize = '32px'; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);
  const targets = ['/learn/production/14','/learn/production/14','/learn/production/14#integration-review-worksheet'];
  for (let i=0;i<links.length;i++) {
    await expect(links[i]).toHaveAttribute('href', targets[i]);
    await expect(links[i]).not.toHaveAttribute('aria-disabled');
  }
  await expect(links[2]).toBeFocused();
  for (const i of [2,1]) {
    const [reference] = await Promise.all([page.waitForEvent('popup'), links[i].press('Enter')]);
    await expect(reference).toHaveURL(targets[i]);
    expect(await reference.evaluate(() => window.opener)).toBeNull();
    if(i===2) {
      const worksheet=reference.locator('#integration-review-worksheet').locator('..').getByRole('textbox',{name:'قالب Markdown'});
      await expect(worksheet).toHaveValue(PRODUCTION_WORKSHEET_TEXT[14]);
      await expect(worksheet).not.toHaveValue(new RegExp(fixture));
    }
    await reference.close();
    await expect(field).toHaveValue(fixture);
    expect(await page.evaluate(key => localStorage.getItem(key), BEGINNER_WORKSHOP_KEY)).toBeNull();
  }
  await links[0].press('Enter');
  await expect(page).toHaveURL('/learn/production/14');
});
