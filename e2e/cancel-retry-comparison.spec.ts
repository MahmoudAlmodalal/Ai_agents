import { expect, test } from '@playwright/test';
import { QA_CANCEL_RETRY_ID } from '../src/lib/productionAnchors';

test('manual completion of both orders retains intermediate failures and never downloads', async ({ page, context }, testInfo) => {
  await page.setViewportSize({ width: 320, height: 800 });
  let downloads = 0;
  page.on('download', () => downloads++);
  await page.goto('/learn/production/15#' + QA_CANCEL_RETRY_ID);
  const summary = page.locator('#' + QA_CANCEL_RETRY_ID);
  await expect(summary.locator('..')).toHaveAttribute('open','');
  const lab = page.getByRole('region', { name: 'محاكاة ترتيب الإلغاء والإعادة' });
  const a = lab.getByRole('button', { name: 'وصّل ردّ A', exact: true });
  const b = lab.getByRole('button', { name: 'وصّل ردّ B', exact: true });
  const reset = lab.getByRole('button', { name: 'صفّر التجربة', exact: true });
  const status = lab.getByRole('status');
  await expect(a).toBeEnabled();
  for (const button of [a, b, reset]) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(status).toContainText('لم تصل أي ردود');
  await expect(reset).toHaveAttribute('aria-disabled', 'true');
  await lab.getByText('شو الفرق في منطق الإكمال؟', { exact: true }).press('Enter');
  await expect(lab).toContainText('افحص الملكية عند الأثر وفي الإنهاء أيضًا');
  await lab.getByText('شو الفرق في منطق الإكمال؟', { exact: true }).press('Enter');
  const bad = lab.getByRole('list', { name: 'بدون حماية كاملة' });
  const good = lab.getByRole('list', { name: 'مع فحص معرّف المحاولة' });
  await context.setOffline(true);
  await a.press('Enter');
  await expect(a).toBeFocused();
  await expect(a).toHaveAttribute('aria-disabled', 'true');
  await expect(bad.getByRole('listitem').first()).toContainText('مخالف للشرط');
  await expect(good.getByRole('listitem').first()).toContainText('مطابق للشرط');
  await expect(bad.getByRole('listitem').first()).toContainText('المشاهَد في المحاكاةجاهز');
  await expect(good.getByRole('listitem').first()).toContainText('المشاهَد في المحاكاةجاري التجهيز');
  await a.press('Enter');
  await expect(bad.getByRole('listitem')).toHaveCount(1);
  await b.press('Enter');
  await expect(status).toContainText('A → B');
  await expect(status).toContainText('رُصدت مخالفة');
  await expect(bad.getByRole('listitem')).toHaveCount(2);
  await expect(bad.getByRole('listitem').last()).toContainText('مطابق للشرط');
  await expect(bad.getByRole('listitem').last()).toContainText('طلبات: 1 · B');
  await expect(lab).toContainText('حتى لو طابقت الحالة الأخيرة');
  await expect(good.getByText('مطابق للشرط', { exact: true })).toHaveCount(2);
  await expect(lab).toContainText('طابقت الخطوتان الشرط في هذا الترتيب فقط');
  await reset.press('Enter');
  await expect(a).toBeFocused();
  await expect(status).toContainText('لم تصل أي ردود');
  await expect(bad).toHaveCount(0);
  await b.press('Enter');
  await a.press('Enter');
  await expect(status).toContainText('B → A');
  await expect(bad.getByRole('listitem').last()).toContainText('طلبات: 2 · B, A');
  await expect(bad.getByRole('listitem').last()).toContainText('مخالف للشرط');
  await expect(good.getByRole('listitem').last()).toContainText('طلبات: 1 · B');
  await expect(good.getByText('مطابق للشرط', { exact: true })).toHaveCount(2);
  await expect(lab).toContainText('مش تنزيلات حقيقية');
  expect(downloads).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await lab.screenshot({ path: testInfo.outputPath('cancel-retry-320.png') });
});

test('script-disabled readers retain the written comparison without dead controls', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn/production/15#' + QA_CANCEL_RETRY_ID);
    const summary = page.locator('#' + QA_CANCEL_RETRY_ID);
    if (!(await summary.locator('..').evaluate(el => (el as HTMLDetailsElement).open))) await summary.press('Enter');
    const lab = page.getByRole('region', { name: 'محاكاة ترتيب الإلغاء والإعادة' });
    await expect(lab).toContainText('ترتيبَا التجربة وتوقعاتهما موضّحان');
    await expect(lab.getByRole('button')).toHaveCount(0);
    await lab.getByText('شو الفرق في منطق الإكمال؟', { exact: true }).press('Enter');
    await expect(lab).toContainText('if (active === id || active === null)');
    await expect(lab).toContainText('if (active === id) {');
    await expect(summary.locator('..')).toContainText('عدد الطلبات النهائي طابق، لكن حالة التجهيز خلال الانتظار فشلت');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally { await context.close(); }
});

test('comparison records only completed orders and keeps the first result when restarting the other',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/production/15#'+QA_CANCEL_RETRY_ID);
  const summary=page.locator('#'+QA_CANCEL_RETRY_ID);
  await expect(summary.locator('..')).toHaveAttribute('open','');
  const lab=page.getByRole('region',{name:'محاكاة ترتيب الإلغاء والإعادة'});
  const a=lab.getByRole('button',{name:'وصّل ردّ A',exact:true});
  const b=lab.getByRole('button',{name:'وصّل ردّ B',exact:true});
  const reset=lab.getByRole('button',{name:'صفّر التجربة',exact:true});
  const comparison=lab.getByRole('region',{name:'نتائج الترتيبين المكتملين في المحاكاة',exact:true});
  const ab=comparison.getByRole('region',{name:'A → B',exact:true});
  const ba=comparison.getByRole('region',{name:'B → A',exact:true});
  const clear=comparison.getByRole('button',{name:'امسح الجولة ونتائج المقارنة',exact:true});
  await expect(a).toBeEnabled();
  await expect(comparison).toContainText('الترتيبات المكتملة: 0 من 2');
  await expect(clear).toHaveAttribute('aria-disabled','true');
  await expect(ab).toContainText('لم يُنفّذ بعد');
  await expect(ba).toContainText('لم يُنفّذ بعد');
  const storage=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}));
  let downloads=0;page.on('download',()=>downloads++);
  await context.setOffline(true);
  await a.press('Enter');
  await expect(ab).toContainText('وصل ردّ واحد فقط');
  await expect(comparison).toContainText('الترتيبات المكتملة: 0 من 2');
  await reset.press('Enter');
  await expect(a).toBeFocused();
  await expect(ab).toContainText('لم يُنفّذ بعد');
  // A repeating Enter cannot accidentally deliver A after reset focused it.
  expect(await a.evaluate(node=>!node.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',repeat:true,bubbles:true,cancelable:true})))).toBe(true);
  await expect(comparison).toContainText('الترتيبات المكتملة: 0 من 2');
  await a.press('Enter');await b.press('Enter');
  await expect(comparison).toContainText('الترتيبات المكتملة: 1 من 2');
  await expect(ab).toContainText('أول مخالفة بعد A');
  await expect(ab).toContainText('طلبات النهاية: 1 · B');
  await expect(ab).toContainText('النموذج المحمي: 2 من 2 خطوات مطابقة');
  await expect(ba).toContainText('لم يُنفّذ بعد');
  await reset.press('Enter');
  await b.press('Enter');
  await expect(ba).toContainText('وصل ردّ واحد فقط');
  await expect(comparison).toContainText('الترتيبات المكتملة: 1 من 2');
  await expect(ab).toContainText('أول مخالفة بعد A');
  await a.press('Enter');
  await expect(comparison).toContainText('الترتيبات المكتملة: 2 من 2');
  await expect(ba).toContainText('أول مخالفة بعد A');
  await expect(ba).toContainText('طلبات النهاية: 2 · B, A');
  await expect(ab).toContainText('طلبات النهاية: 1 · B');
  await reset.press('Enter');await a.press('Enter');
  await expect(ab).toContainText('المحاولة الحالية لم تكتمل؛ المعروض آخر محاولة مكتملة');
  await expect(comparison).toContainText('الترتيبات المكتملة: 2 من 2');
  await expect(ba).toContainText('طلبات النهاية: 2 · B, A');
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  expect((await clear.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await clear.press('Enter');
  await expect(a).toBeFocused();
  await expect(ab).toContainText('لم يُنفّذ بعد');
  await expect(ba).toContainText('لم يُنفّذ بعد');
  await expect(comparison).toContainText('الترتيبات المكتملة: 0 من 2');
  await expect(clear).toHaveAttribute('aria-disabled','true');
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}))).toBe(storage);
  await context.setOffline(false);
  await page.reload();
  await expect(comparison).toContainText('الترتيبات المكتملة: 0 من 2');
});


for(const manualReading of [false,true]){
  test('delayed scripts reveal the linked example without a stale toggle; pre-hydration reading '+manualReading,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    let release!:()=>void;
    const gate=new Promise<void>(resolve=>{release=resolve;});
    await page.route('**/_next/static/**/*.js',async route=>{await gate;await route.continue();});
    try{
      await page.goto('/learn/production/15#'+QA_CANCEL_RETRY_ID,{waitUntil:'commit'});
      const summary=page.locator('#'+QA_CANCEL_RETRY_ID),panel=summary.locator('..');
      const lab=page.getByRole('region',{name:'محاكاة ترتيب الإلغاء والإعادة'});
      const nested=lab.getByText('شو الفرق في منطق الإكمال؟',{exact:true});
      const a=lab.getByRole('button',{name:'وصّل ردّ A',exact:true});
      await expect(summary).toBeVisible();
      // The closed state here is a real SSR snapshot, not a decision to
      // toggle after the asynchronous fragment handler has opened it.
      await expect(panel).not.toHaveAttribute('open','');
      if(manualReading){
        await summary.press('Enter');
        await expect(panel).toHaveAttribute('open','');
        await expect(lab).toContainText('ترتيبَا التجربة وتوقعاتهما موضّحان');
        await nested.press('Enter');
        await expect(nested).toBeFocused();
        await expect(nested.locator('..')).toHaveAttribute('open','');
      }
      release();
      await page.unrouteAll({behavior:'wait'});
      await expect(panel).toHaveAttribute('open','',{timeout:20000});
      await expect(a).toBeEnabled({timeout:20000});
      if(manualReading){
        await expect(nested).toBeFocused();
        await expect(nested.locator('..')).toHaveAttribute('open','');
      }else{
        await expect(summary).toBeFocused();
      }
      // Once revealed, a real explicit activation closes it, and another
      // opens it. This proves why the earlier stale conditional was unsafe.
      await summary.press('Enter');
      await expect(panel).not.toHaveAttribute('open','');
      await expect(summary).toBeFocused();
      await summary.press('Enter');
      await expect(panel).toHaveAttribute('open','');
      await expect(a).toBeEnabled();
      await expect(lab.getByRole('status')).toContainText('لم تصل أي ردود');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{release();await page.unrouteAll({behavior:'wait'});}
  });
}
