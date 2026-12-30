import { expect, test } from '@playwright/test';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/frontend-incremental-implementation';
const id = 'frontend-catalog-practice';
const title = 'جرّب حالات تحميل الكتالوج وإعادة المحاولة';

test('the actual mock catalog differentiates failure, empty, no match and retry for the same request', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#frontend-empty-vs-failure');
  const written = page.getByRole('region', { name: 'تمرين: القائمة فاضية، ولا التحميل فشل؟' });
  await written.getByRole('link', { name: 'جرّب الحالات التمثيلية في الموقع' }).press('Enter');
  await expect(page).toHaveURL(route + '#' + id);
  const lab = page.getByRole('region', { name: title });
  await expect(lab.getByRole('heading', { name: title })).toBeFocused();
  const query = lab.getByRole('searchbox', { name: 'كلمة البحث' });
  const category = lab.getByRole('combobox', { name: 'التصنيف' });
  const fixture = lab.getByRole('combobox', { name: 'بيانات الرد التمثيلي' });
  const start = lab.getByRole('button', { name: 'ابدأ التحميل التمثيلي' });
  const reset = lab.getByRole('button', { name: 'أعد التجربة من البداية' });
  const success = lab.getByRole('button', { name: 'أرسل ردًا ناجحًا تمثيليًا' });
  const fail = lab.getByRole('button', { name: 'أرسل ردًا فاشلًا تمثيليًا' });
  const retry = lab.getByRole('button', { name: 'إعادة المحاولة لنفس البحث' });
  const clear = lab.getByRole('button', { name: 'امسح البحث والفلاتر' });
  const result = lab.getByRole('status');
  const heading = lab.getByRole('heading', { name: 'نتيجة المحاكاة' });
  const rows = lab.getByRole('list', { name: 'المعدات المطابقة' });
  await expect(result).toContainText('لم تبدأ');
  for (const control of [query, category, fixture, start, reset]) {
    expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  // A true empty fixture and no filters.
  await fixture.selectOption('empty');
  await start.press('Enter');
  await expect(heading).toBeFocused();
  await expect(result).toContainText('جارٍ تحميل');
  await expect(query).toBeDisabled();
  await success.press('Enter');
  await expect(result).toContainText('الكتالوج التمثيلي فارغ');
  await expect(clear).toHaveCount(0);
  await expect(retry).toHaveCount(0);
  await expect(rows).toHaveCount(0);
  // Failure does not announce zero results, and retry keeps the original inputs.
  await reset.press('Enter');
  await expect(query).toBeFocused();
  await expect(fixture).toHaveValue('present');
  await query.fill('كاميرا');
  await category.selectOption('photo');
  await start.press('Enter');
  await fail.press('Enter');
  await expect(heading).toBeFocused();
  await expect(result).toContainText('العدد غير معروف');
  await expect(result).not.toContainText('فارغ');
  await expect(rows).toHaveCount(0);
  await expect(query).toHaveValue('كاميرا');
  await expect(category).toHaveValue('photo');
  await expect(clear).toHaveCount(0);
  expect((await retry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await retry.press('Enter');
  await expect(heading).toBeFocused();
  await success.press('Enter');
  await expect(rows.getByRole('listitem')).toHaveCount(1);
  await expect(rows).toContainText('BH-01');
  await expect(rows).not.toContainText('BH-02');
  await expect(result).toContainText('نجح التحميل: 1');
  // Edited draft is a new request, not a retry of an obsolete snapshot.
  await start.press('Enter');
  await fail.press('Enter');
  await category.selectOption('audio');
  await expect(retry).toHaveCount(0);
  await expect(lab).toContainText('غيّرت مدخلات البحث');
  await start.press('Enter');
  await success.press('Enter');
  await expect(result).toContainText('لا توجد نتائج تطابق البحث والفلاتر');
  await expect(rows).toHaveCount(0);
  await expect(query).toHaveValue('كاميرا');
  await expect(category).toHaveValue('audio');
  await clear.press('Enter');
  await expect(result).toContainText('جارٍ تحميل');
  await expect(query).toHaveValue('');
  await expect(category).toHaveValue('all');
  await success.press('Enter');
  await expect(rows.getByRole('listitem')).toHaveCount(2);
  await expect(rows).toContainText('BH-02');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.reload();
  await expect(lab.getByRole('status')).toContainText('لم تبدأ');
  await expect(lab.getByRole('list', { name: 'المعدات المطابقة' })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem('ai-agents-reader-place-v1:frontend-incremental-implementation'))).toBeNull();
});

test('successful rows and empty messages belong to the sent request, not edited draft filters', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#' + id);
  const lab = page.getByRole('region', { name: title });
  const query = lab.getByRole('searchbox', { name: 'كلمة البحث' });
  const category = lab.getByRole('combobox', { name: 'التصنيف' });
  const fixture = lab.getByRole('combobox', { name: 'بيانات الرد التمثيلي' });
  const start = lab.getByRole('button', { name: 'ابدأ التحميل التمثيلي' });
  const success = lab.getByRole('button', { name: 'أرسل ردًا ناجحًا تمثيليًا' });
  const clear = lab.getByRole('button', { name: 'امسح البحث والفلاتر' });
  const result = lab.getByRole('status');
  const rows = lab.getByRole('list', { name: 'المعدات المطابقة' });
  const stale = 'هذه نتيجة الطلب السابق؛ المدخلات الحالية لم تُرسل بعد.';
  await query.fill('كاميرا');
  await category.selectOption('photo');
  await start.press('Enter');
  await success.press('Enter');
  await expect(rows).toContainText('BH-01');
  await expect(result).not.toContainText(stale);

  // Editing a filter does not silently create a new result or shift focus.
  await category.focus();
  await category.selectOption('audio');
  await expect(category).toBeFocused();
  await expect(result).toContainText(stale);
  await expect(rows).toContainText('BH-01');
  await expect(rows).not.toContainText('BH-02');
  await expect(lab.getByText('الطلب المرسل:', { exact: false })).toContainText('تصوير');
  // Restoring the request inputs restores the match, without issuing another request.
  await category.selectOption('photo');
  await expect(result).not.toContainText(stale);
  await fixture.selectOption('empty');
  await expect(result).toContainText(stale);
  await fixture.selectOption('present');
  await expect(result).not.toContainText(stale);

  await category.selectOption('audio');
  await start.press('Enter');
  await expect(result).toContainText('جارٍ تحميل');
  await expect(result).not.toContainText(stale);
  await expect(rows).toHaveCount(0);
  await success.press('Enter');
  await expect(result).toContainText('لا توجد نتائج تطابق البحث والفلاتر');
  await expect(result).not.toContainText(stale);
  await expect(clear).toBeVisible();

  await query.fill('ميكروفون');
  await expect(query).toBeFocused();
  await expect(result).toContainText(stale);
  await expect(result).toContainText('لا توجد نتائج تطابق البحث والفلاتر');
  await expect(lab.getByText('الطلب المرسل:', { exact: false })).toContainText('كاميرا');
  await expect(clear).toHaveCount(0);
  await start.press('Enter');
  await success.press('Enter');
  await expect(rows).toContainText('BH-02');
  await expect(rows).not.toContainText('BH-01');
  await expect(result).not.toContainText(stale);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test('the catalog practice returns to the written example without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto(route + '#' + id);
    const lab = page.getByRole('region', { name: title });
    await expect(lab.getByRole('heading', { name: title })).toBeFocused();
    await expect(lab).toContainText('التفاعل يحتاج JavaScript');
    await expect(lab.getByRole('button')).toHaveCount(0);
    await lab.getByRole('link', { name: 'ارجع للتمرين المكتوب' }).press('Enter');
    await expect(page).toHaveURL(route + '#frontend-empty-vs-failure');
    const written = page.locator('#frontend-empty-vs-failure').locator('..');
    await written.getByText('راجع الحالة الثالثة', { exact: true }).press('Enter');
    await expect(written.locator('details').last()).toContainText('لا تحوّل فشل الطلب إلى قائمة فارغة');
    await written.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
    await expect(page.locator('#reader-example-index-link-frontend-empty-vs-failure')).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});

test('a known empty fixture with active filters is not a no-match result or a filter-reset remedy', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto(route + '#' + id);
  const lab = page.getByRole('region', { name: title });
  const query = lab.getByRole('searchbox', { name: 'كلمة البحث' });
  const category = lab.getByRole('combobox', { name: 'التصنيف' });
  const fixture = lab.getByRole('combobox', { name: 'بيانات الرد التمثيلي' });
  const start = lab.getByRole('button', { name: 'ابدأ التحميل التمثيلي' });
  const success = lab.getByRole('button', { name: 'أرسل ردًا ناجحًا تمثيليًا' });
  const fail = lab.getByRole('button', { name: 'أرسل ردًا فاشلًا تمثيليًا' });
  const clear = lab.getByRole('button', { name: 'امسح البحث والفلاتر' });
  const retry = lab.getByRole('button', { name: 'إعادة المحاولة لنفس البحث' });
  const result = lab.getByRole('status');
  await fixture.selectOption('empty');
  await query.fill('كاميرا');
  await category.selectOption('audio');
  await start.press('Enter');
  await fail.press('Enter');
  await expect(result).toContainText('العدد غير معروف');
  await expect(result).not.toContainText('الكتالوج التمثيلي فارغ');
  await retry.press('Enter');
  await success.press('Enter');
  await expect(result).toContainText('الكتالوج التمثيلي فارغ حتى قبل الفلترة', {timeout:3000});
  await expect(clear).toHaveCount(0);
  await expect(retry).toHaveCount(0);
  await expect(query).toHaveValue('كاميرا');
  await expect(category).toHaveValue('audio');
  await expect(lab.getByRole('list',{name:'المعدات المطابقة'})).toHaveCount(0);
  await fixture.selectOption('present');
  await expect(result).toContainText('هذه نتيجة الطلب السابق');
  await expect(result).toContainText('الكتالوج التمثيلي فارغ حتى قبل الفلترة');
  await start.press('Enter');
  await success.press('Enter');
  await expect(result).toContainText('لا توجد نتائج تطابق البحث والفلاتر');
  await expect(clear).toBeVisible();
  await query.fill('A'.repeat(180));
  await start.press('Enter');
  await success.press('Enter');
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('fresh saved lesson retains the known-empty distinction when reopened offline', async ({ page, context }) => {
  await page.goto(route + '#' + id);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title});
  await expect(lab.getByRole('heading',{name:title})).toBeFocused();
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('frontend-incremental-implementation')!.contentVersion));
  await lab.getByRole('combobox',{name:'بيانات الرد التمثيلي'}).selectOption('empty');
  await lab.getByRole('combobox',{name:'التصنيف'}).selectOption('audio');
  await lab.getByRole('button',{name:'ابدأ التحميل التمثيلي'}).press('Enter');
  await lab.getByRole('button',{name:'أرسل ردًا ناجحًا تمثيليًا'}).press('Enter');
  await expect(lab.getByRole('status')).toContainText('الكتالوج التمثيلي فارغ حتى قبل الفلترة');
  await expect(lab.getByRole('button',{name:'امسح البحث والفلاتر'})).toHaveCount(0);
});
