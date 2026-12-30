import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const route='/learn/discovery-grill-me', id='discovery-decision-chain-proof';
const title='مختبر سجل القرارات: هل آخر قرار صالح إذا سلسلة الاستبدال نفسها فيها مشكلة؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'empty: open','valid unordered chain: draft:D3=60','late proposal: draft:D3=60',
    'missing predecessor: hold:invalid-reference','other question: hold:invalid-reference',
    'unapproved predecessor: hold:invalid-reference','duplicate id: hold:duplicate-id',
    'self reference: hold:cycle','cycle plus apparent active: hold:cycle','fork: hold:multiple-active',
    'withdrawal: open:withdrawn:D4','proposal to withdraw: draft:D3=60','new approval: draft:D5=75',
    'withdraw unknown: hold:invalid-reference','withdraw no predecessor: hold:invalid-withdrawal',
    'withdraw with value: hold:invalid-withdrawal','withdraw old replaced rule: hold:multiple-active',
    'withdraw withdrawal: hold:invalid-withdrawal','unknown event kind: hold:invalid-kind',

  ].map(line=>line+' display=draft product-test=not-run'));
  const duplicate=source.replace('if any(counts[r["id"]] != 1 for r in approved):','if False:');
  expect(duplicate).not.toBe(source);
  const first=run(duplicate);
  expect(first.status).not.toBe(0);
  expect(first.stderr).toContain("AssertionError: ('duplicate id'");
  // Silently stopping a traversal at a repeated ID would let an unrelated
  // apparent active decision through. Verify this specific counterexample.
  const prelude=source.split('for label, rows, expected in cases:')[0];
  const mutation=prelude.replace('while cursor is not None:', 'while cursor is not None and cursor not in seen:');
  expect(mutation).not.toBe(prelude);
  const second=run(mutation+'\nassert resolve([display, *cases[8][1]], "duration") == "hold:cycle"');
  expect(second.status).not.toBe(0);
  expect(second.stderr).toContain('AssertionError');
  for(const [before,after,diagnostic] of [
    ['return "open:withdrawn:" + tip["id"]','return "draft:D3=60"','withdrawal'],
    ['if row["kind"] not in ("rule", "withdrawal"):','if False:','unknown event kind'],
    ['prev is None or row["value"] is not None or','prev is None or','withdraw with value'],
    ['index[prev]["kind"] != "rule"','False','withdraw withdrawal'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('decision chain integrity exercises all exact cases (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('حتى الحلقة المنفصلة تمنع مسودة هذا السؤال');
      await expect(lab.locator('details')).toContainText('open:withdrawn:D4');
      await expect(lab.locator('details')).toContainText('لا نعود إلى 45 أو 30');
      await expect(lab.locator('details')).toContainText('المتطلب المستقل المتعلق بعرض الجدول يبقى مسودة ممكنة');
      await expect(lab).toContainText('لا يتحقق من صحة المصدر أو صلاحية الشخص الحقيقية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر سلسلة استبدال القرارات'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمختبر تصنيف القرارات والاقتراحات'}).press('Enter');
      await expect(page.locator('#discovery-decision-local-lab')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both actual extracted archives preserve decision history exercise for offline use',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/discovery-grill-me/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('حتى الحلقة المنفصلة تمنع مسودة هذا السؤال');
      await expect(lab).toContainText('open:withdrawn:D4');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('genuine saved discovery lesson retains withdrawal and explicit new approval source',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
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
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  verify(source);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('open:withdrawn:D4');
  await expect(lab).toContainText('لا نعود إلى 45 أو 30');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version','7');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
