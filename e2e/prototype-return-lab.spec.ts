import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const route = '/learn/interactive-prototype';
const anchor = 'prototype-return-local-lab';
const title = 'مختبر محلي: الإلغاء والرجوع إلى نفس سياق الرحلة';

for (const javaScriptEnabled of [true, false]) {
  test(`Prototype return lab is readable from the exact index (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route);
      const index = page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link', { name: title, exact: true }).press('Enter');
      await expect(page).toHaveURL(route + '#' + anchor);
      await expect(page.locator('#' + anchor)).toBeFocused();
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example).toContainText('الإلغاء قبل الإرسال يغلق النافذة');
      await expect(example).toContainText('بقي فلتر الكاميرات');
      const code = example.locator('pre code');
      await expect(code).toBeVisible();
      await expect(code).toContainText('dialog.close("cancel")');
      await expect(example).toContainText('إلغاء طلب مرسل إجراء آخر');
      await expect(example).toContainText('العداد الصحيح وحده لا يثبت أنك أكّدت العنصر الصحيح');
      await expect(code).toContainText('dialogSelection.label');
      await expect(code).toContainText('confirmed-id');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await example.getByRole('button', { name: 'نسخ مختبر الإلغاء والرجوع' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(await code.textContent());
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + anchor)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('the actual extracted Prototype return lab preserves origin and cancellation without a network', async ({ page, browser }, testInfo) => {
  await page.goto('/dashboard');
  const [archive] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'تنزيل مواد المسار فقط', exact: true }).click(),
  ]);
  const root = testInfo.outputPath('prototype-archive');
  const extracted = spawnSync('python3', ['-m', 'zipfile', '-e', await archive.path(), root], { encoding: 'utf8' });
  expect(extracted.status, extracted.stderr).toBe(0);
  const context = await browser.newContext({ offline: true, viewport: { width: 320, height: 800 } });
  await context.route(/^https?:/, route => route.abort());
  try {
    const reader = await context.newPage();
    await reader.goto(pathToFileURL(root + '/course/topics/interactive-prototype/lesson.html').href + '#' + anchor);
    const section = reader.getByRole('region', { name: title, exact: true });
    const code = await section.locator('pre code').textContent();
    expect(code).toContain('dialog.close("cancel")');
    await section.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
    await expect(reader.locator('#archive-example-link-' + anchor)).toBeFocused();
    const directory = testInfo.outputPath('training');
    mkdirSync(directory, { recursive: true });
    const file = directory + '/prototype_return_lab.html';
    writeFileSync(file, code!, 'utf8');
    const lab = await context.newPage();
    await lab.goto(pathToFileURL(file).href);
    const filter = lab.getByLabel('التصنيف', { exact: true });
    const camera = lab.getByRole('button', { name: 'تفاصيل كاميرا التدريب' });
    const laptop = lab.getByRole('button', { name: 'تفاصيل حاسوب التدريب' });
    const heading = lab.locator('#detail-title');
    const open = lab.getByRole('button', { name: 'فتح تأكيد الطلب التدريبي' });
    const dialog = lab.getByRole('dialog', { name: 'تأكيد الطلب التدريبي' });
    const count = lab.locator('#count');
    await filter.selectOption('camera');
    await expect(laptop).toBeHidden();
    await camera.press('Enter');
    await expect(heading).toBeFocused();
    await expect(heading).toHaveText('تفاصيل كاميرا التدريب');
    await expect(lab.locator('#detail-id')).toHaveText('CAM-01');
    await expect(lab.locator('#confirmed-id')).toHaveText('');
    await open.press('Enter');
    await expect(dialog).toBeVisible();
    const cancel = dialog.getByRole('button', { name: 'إلغاء قبل الإرسال' });
    await expect(cancel).toBeFocused();
    await expect(dialog.locator('#item')).toHaveText('تفاصيل كاميرا التدريب');
    await expect(dialog.locator('#dialog-item-id')).toHaveText('CAM-01');
    await cancel.press('Enter');
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    await expect(count).toHaveText('0');
    await open.press('Enter');
    await lab.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
    await expect(count).toHaveText('0');
    await lab.getByRole('button', { name: 'الرجوع للكتالوج' }).press('Enter');
    await expect(filter).toHaveValue('camera');
    await expect(camera).toBeFocused();
    await expect(laptop).toBeHidden();
    await filter.selectOption('laptop');
    await laptop.press('Enter');
    await expect(heading).toHaveText('تفاصيل حاسوب التدريب');
    await expect(lab.locator('#detail-id')).toHaveText('LAP-02');
    await open.press('Enter');
    await expect(dialog.locator('#item')).toHaveText('تفاصيل حاسوب التدريب');
    await expect(dialog.locator('#dialog-item-id')).toHaveText('LAP-02');
    await dialog.getByRole('button', { name: 'تأكيد المحاكاة' }).press('Enter');
    await expect(lab.locator('#result-title')).toBeFocused();
    await expect(lab.locator('#confirmed-id')).toHaveText('LAP-02');
    await expect(lab.locator('#confirmed-label')).toHaveText('تفاصيل حاسوب التدريب');
    await expect(count).toHaveText('1');
    await lab.getByRole('button', { name: 'العودة للتصفح دون إلغاء' }).press('Enter');
    await expect(filter).toHaveValue('laptop');
    await expect(laptop).toBeFocused();
    await expect(count).toHaveText('1');
    await laptop.press('Enter');
    await open.press('Enter');
    await lab.keyboard.press('Escape');
    await expect(open).toBeFocused();
    await expect(count).toHaveText('1');
    await lab.getByRole('button', { name: 'الرجوع للكتالوج' }).press('Enter');
    await filter.selectOption('camera');
    await camera.press('Enter');
    await open.press('Enter');
    await expect(dialog.locator('#dialog-item-id')).toHaveText('CAM-01');
    await lab.keyboard.press('Escape');
    await expect(open).toBeFocused();
    await expect(count).toHaveText('1');
    await expect(lab.locator('#confirmed-id')).toHaveText('LAP-02');
    await expect(lab.locator('#confirmed-label')).toHaveText('تفاصيل حاسوب التدريب');
    expect(await lab.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect((await open.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await open.press('Enter');
    await dialog.getByRole('button', { name: 'تأكيد المحاكاة' }).press('Enter');
    await expect(lab.locator('#result-title')).toBeFocused();
    await expect(count).toHaveText('2');
    await expect(lab.locator('#confirmed-id')).toHaveText('CAM-01');
    await expect(lab.locator('#confirmed-label')).toHaveText('تفاصيل كاميرا التدريب');
    await lab.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await lab.evaluate(() => document.documentElement.scrollWidth)).toBe(320);

    for (const [name, from, to] of [
      ['lost-filter', 'catalog.hidden = false;\n    applyFilter();', 'catalog.hidden = false;\n    filter.value = "all";\n    applyFilter();'],
      ['cancel-confirms', 'if (dialog.returnValue === "confirm" && selection) {', 'if (true) {'],
      ['fixed-result', 'byId("confirmed-id").textContent = selection.id;', 'byId("confirmed-id").textContent = "CAM-01";'],
    ]) {
      const patched = code!.replace(from, to);
      expect(patched).not.toBe(code);
      const broken = directory + '/' + name + '.html';
      writeFileSync(broken, patched, 'utf8');
      await lab.goto(pathToFileURL(broken).href);
      if(name==='fixed-result'){
        await filter.selectOption('laptop');
        await laptop.press('Enter');
        await open.press('Enter');
        await expect(dialog.locator('#dialog-item-id')).toHaveText('LAP-02');
        await dialog.getByRole('button', { name: 'تأكيد المحاكاة' }).press('Enter');
        await expect(count).toHaveText('1');
        await expect(lab.locator('#confirmed-label')).toHaveText('تفاصيل حاسوب التدريب');
        await expect(lab.locator('#confirmed-id')).toHaveText('CAM-01');
        continue;
      }
      await filter.selectOption('camera');
      await camera.press('Enter');
      if (name === 'lost-filter') {
        await lab.getByRole('button', { name: 'الرجوع للكتالوج' }).press('Enter');
        await expect(filter).toHaveValue('all');
        await expect(laptop).toBeVisible();
      } else {
        await open.press('Enter');
        await lab.keyboard.press('Escape');
        await expect(count).toHaveText('1');
        await expect(lab.locator('#result-title')).toBeVisible();
      }
    }
    const noScripts = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
    try {
      const disabled = await noScripts.newPage();
      await disabled.goto(pathToFileURL(file).href);
      await expect(disabled.getByLabel('التصنيف', { exact: true })).toBeDisabled();
      await expect(disabled.getByRole('button', { name: 'تفاصيل كاميرا التدريب' })).toBeDisabled();
      await expect(disabled.locator('#status')).toContainText('لم يبدأ النموذج');
      await expect(disabled.locator('#count')).toHaveText('0');
    } finally { await noScripts.close(); }
  } finally { await context.close(); }
});


test('saved prototype example keeps the selection snapshot and current edition',async({page,context,baseURL},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  const worker=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+anchor);
  await worker.wait();
  const original=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+anchor))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  const savedSource=(await lab.locator('pre code').textContent())!;
  expect(savedSource).toBe(original);
  await expect(lab).toContainText('العداد الصحيح وحده لا يثبت أنك أكّدت العنصر الصحيح');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('interactive-prototype')!.contentVersion));
  const directory=testInfo.outputPath('local-fixture');
  mkdirSync(directory,{recursive:true});
  const filename=directory+'/prototype_return_lab.html';
  writeFileSync(filename,savedSource,'utf8');
  const runner=await context.newPage();
  await runner.setViewportSize({width:320,height:800});
  await runner.goto(pathToFileURL(filename).href);
  await runner.getByLabel('التصنيف',{exact:true}).selectOption('laptop');
  await runner.getByRole('button',{name:'تفاصيل حاسوب التدريب'}).press('Enter');
  await runner.getByRole('button',{name:'فتح تأكيد الطلب التدريبي'}).press('Enter');
  await runner.getByRole('button',{name:'تأكيد المحاكاة'}).press('Enter');
  await expect(runner.locator('#confirmed-id')).toHaveText('LAP-02');
  await expect(runner.locator('#count')).toHaveText('1');
  expect(await runner.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
