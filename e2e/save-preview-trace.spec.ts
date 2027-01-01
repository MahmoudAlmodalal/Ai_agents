import { expect,test } from '@playwright/test';

const route='/learn/production/14#save-preview-title';
const title='ظهر الصف فورًا. هل تأكّد الحفظ؟';
const traceLabel='تسلسل أحداث المحاولة الحالية';

test('local save trace retains earlier uncertainty after the matching read and resets only this simulation',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const practice=page.getByRole('region',{name:title,exact:true});
  const start=practice.getByRole('button',{name:'حاكِ ضغط زر الحفظ',exact:true});
  const status=practice.getByRole('status');
  const trace=practice.locator('details[data-save-preview-history]');
  const summary=trace.locator('summary');
  const events=trace.getByRole('list',{name:traceLabel}).getByRole('listitem');
  const reset=practice.getByRole('button',{name:'ارجع لبداية المحاكاة',exact:true});
  await expect(start).toBeEnabled();
  const storage=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}));
  let downloads=0; const writes:string[]=[];
  page.on('download',()=>downloads++);
  page.on('request',r=>{if(['POST','PUT','PATCH','DELETE'].includes(r.method()))writes.push(r.url());});
  await expect(trace).toHaveCount(0);
  await context.setOffline(true);
  await start.press('Enter');
  await expect(status).toBeFocused();
  await expect(summary).toContainText('1');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  await expect(events).toHaveCount(1);
  await expect(events.first()).toContainText('إرسال الحفظ');
  async function act(name:string){await practice.getByRole('button',{name,exact:true}).press('Enter');await expect(status).toBeFocused();}
  await act('حاكِ انقطاع الرد');
  await act('حاكِ تعذّر قراءة المتابعة');
  await act('حاكِ قراءة ما لقت السجل');
  await act('حاكِ قراءة لقت واجب بنفس العنوان');
  await act('حاكِ قراءة لقت السجل المطابق');
  await expect(summary).toContainText('6');
  await expect(events).toHaveCount(6);
  for(const [index,part] of ['إرسال الحفظ','انقطاع الرد','تعذّر القراءة','قراءة بلا سجل','قراءة لطلب مختلف','قراءة مطابقة'].entries()){
    await expect(events.nth(index)).toContainText(part);
  }
  await expect(events.nth(1)).toContainText('لا يوجد تأكيد');
  await expect(events.nth(2)).toContainText('لا يوجد تأكيد');
  await expect(events.nth(3)).toContainText('لا يوجد تأكيد');
  await expect(events.nth(4)).toContainText('REQ-B24');
  await expect(events.nth(4)).toContainText('لا يوجد تأكيد');
  await expect(events.nth(5)).toContainText('REQ-A17');
  await expect(events.nth(5)).toContainText('واجب واحد');
  await expect(practice.getByRole('button',{name:'حاكِ ضغط زر الحفظ'})).toHaveCount(0);
  await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  const geometry=await trace.evaluate(el=>{
    const overflow=[el,...el.querySelectorAll('*')].map(node=>{
      const r=node.getBoundingClientRect(),display=getComputedStyle(node).display;
      return {left:r.left,right:r.right,overflow:node.scrollWidth>node.clientWidth+1,display,width:r.width};
    }).filter(r=>r.width>0&&(r.left<-.1||r.right>innerWidth+.1||(r.overflow&&r.display!=='inline')));
    return overflow;
  });
  expect(geometry).toEqual([]);
  await page.emulateMedia({media:'print'});
  await expect(trace).toBeHidden();
  await page.emulateMedia({media:'screen'});
  await expect(events).toHaveCount(6);
  await reset.press('Enter');
  await expect(status).toBeFocused();
  await expect(trace).toHaveCount(0);
  await start.press('Enter');
  await expect(summary).toContainText('1');
  await summary.press('Enter');
  await expect(events).toHaveCount(1);
  expect(downloads).toBe(0);expect(writes).toEqual([]);
  expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}))).toBe(storage);
  await context.setOffline(false);await page.reload();
  await expect(start).toBeEnabled();
  await expect(trace).toHaveCount(0);
});

test('the recent trace is bounded and does not turn repeated read outcomes into new save requests',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const practice=page.getByRole('region',{name:title,exact:true});
  const trace=practice.locator('details[data-save-preview-history]');
  await practice.getByRole('button',{name:'حاكِ ضغط زر الحفظ'}).press('Enter');
  await practice.getByRole('button',{name:'حاكِ انقطاع الرد'}).press('Enter');
  for(let i=0;i<9;i++){
    await practice.getByRole('button',{name:i%2===0?'حاكِ تعذّر قراءة المتابعة':'حاكِ قراءة ما لقت السجل',exact:true}).press('Enter');
  }
  const summary=trace.locator('summary');
  await expect(summary).toContainText('11');
  await summary.press('Enter');
  await expect(trace).toContainText('3 أحداث أقدم');
  const list=trace.getByRole('list',{name:traceLabel});
  await expect(list).toHaveAttribute('start','4');
  await expect(list.getByRole('listitem')).toHaveCount(8);
  await expect(list.getByRole('listitem').first()).toContainText('قراءة بلا سجل');
  await expect(list.getByRole('listitem').last()).toContainText('تعذّر القراءة');
  await expect(practice.getByRole('group',{name:'معرّفات المحاكاة',exact:true}).locator('dd').first()).toHaveText('REQ-A17');
  await expect(practice.getByRole('button',{name:'حاكِ ضغط زر الحفظ'})).toHaveCount(0);
  await expect(practice.getByRole('status')).toContainText('ما رجّعت نتيجة أصلًا');
});

test('scriptless save example provides the written cases without a fabricated observed trace',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route);
    const practice=page.getByRole('region',{name:title,exact:true});
    await expect(practice.locator('details[data-save-preview-history]')).toHaveCount(0);
    const written=practice.getByText('اقرأ حالات تأكيد الحفظ بدون المحاكاة',{exact:true});
    await written.press('Enter');
    await expect(written.locator('..')).toContainText('تعذّر قراءة المتابعة بعد انقطاع الرد');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('local save trace stays available when reference links are paused offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const lab=page.getByRole('region',{name:title,exact:true});
  const start=lab.getByRole('button',{name:'حاكِ ضغط زر الحفظ',exact:true});
  await expect(start).toBeEnabled();
  await start.press('Enter');
  await lab.getByRole('button',{name:'حاكِ انقطاع الرد',exact:true}).press('Enter');
  const trace=lab.locator('details[data-save-preview-history]');
  await trace.locator('summary').press('Enter');
  const refs=[
    lab.getByRole('link',{name:'مثال الحفظ مع انقطاع الاتصال',exact:true}),
    lab.getByRole('link',{name:'افتح تعريف معرّف الطلب',exact:true}),
  ];
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  for(const reference of refs){
    await reference.focus();
    await expect(reference).toHaveAttribute('aria-disabled','true',{timeout:1500});
    expect(await reference.getAttribute('href')).toBeNull();
    await reference.press('Enter');
    await expect(page).toHaveURL(route);
    await expect(reference).toBeFocused();
    await expect(trace).toHaveAttribute('open','');
    await expect(trace.getByRole('listitem')).toHaveCount(2);
  }
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(refs[0]).toHaveAttribute('href','/learn/frontend-backend-integration#uncertain-write-title');
  await expect(refs[1]).toHaveAttribute('href','/glossary#term-request-id');
  await expect(refs[1]).toBeFocused();
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('Back from a related reference restores the bounded save trace and exact opener; reload clears it',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const lab=page.getByRole('region',{name:title,exact:true});
  const start=lab.getByRole('button',{name:'حاكِ ضغط زر الحفظ',exact:true});
  await expect(start).toBeEnabled();
  await start.press('Enter');
  await lab.getByRole('button',{name:'حاكِ انقطاع الرد',exact:true}).press('Enter');
  await lab.getByRole('button',{name:'حاكِ قراءة لقت واجب بنفس العنوان',exact:true}).press('Enter');
  const trace=lab.locator('details[data-save-preview-history]');
  await trace.locator('summary').press('Enter');
  const expected=await trace.getByRole('listitem').allTextContents();
  const nested=lab.locator('#save-value-without-request');
  await nested.press('Enter');
  await expect(nested.locator('..')).toHaveAttribute('open','');
  const refs=[
    [lab.getByRole('link',{name:'مثال الحفظ مع انقطاع الاتصال',exact:true}),'/learn/frontend-backend-integration#uncertain-write-title'],
    [lab.getByRole('link',{name:'افتح تعريف معرّف الطلب',exact:true}),'/glossary#term-request-id'],
    [lab.getByRole('link',{name:'افتح تعريف معرّف السجل',exact:true}),'/glossary#term-record-id'],
  ] as const;
  for(const [reference,destination] of refs){
    await reference.press('Enter');
    await expect(page).toHaveURL(destination);
    await expect(page.locator('#'+destination.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(reference).toBeFocused();
    await expect(trace).toHaveAttribute('open','');
    await expect(trace.getByRole('listitem')).toHaveText(expected);
    await expect(nested.locator('..')).toHaveAttribute('open','');
    await expect(lab.getByRole('status')).toContainText('معرّف طلبه مختلف');
    await expect(lab.getByRole('group',{name:'معرّفات المحاكاة'})).toContainText('REQ-B24');
  }
  await page.reload();
  await expect(start).toBeEnabled();
  await expect(trace).toHaveCount(0);
});

test('same production track references restore trace only on browser Back, not a fresh lesson link',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const lab=page.getByRole('region',{name:title,exact:true});
  const start=lab.getByRole('button',{name:'حاكِ ضغط زر الحفظ',exact:true});
  await expect(start).toBeEnabled();
  await start.press('Enter');
  await lab.getByRole('button',{name:'حاكِ انقطاع الرد',exact:true}).press('Enter');
  const trace=lab.locator('details[data-save-preview-history]');
  await trace.locator('summary').press('Enter');
  const expected=await trace.getByRole('listitem').allTextContents();
  const cases=[
    ['/learn/production/17#clean-start-browser-storage','قارن حفظ المتصفح والخادم في المحاضرة ١٧'],
    ['/learn/production/15#qa-evidence-worksheet','وثّق فحوصات التعارض في ورقة الاختبار'],
  ] as const;
  for(const [destination,label] of cases){
    const reference=lab.locator('a[data-save-preview-related="'+destination+'"]');
    const enclosing=reference.locator('xpath=ancestor::details[1]');
    if(await enclosing.getAttribute('open')===null)await enclosing.locator(':scope > summary').press('Enter');
    await expect(reference).toHaveAccessibleName(label);
    await reference.press('Enter');
    await expect(page).toHaveURL(destination);
    await expect(page.locator('#'+destination.split('#')[1])).toBeFocused();
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(reference).toBeFocused();
    await expect(enclosing).toHaveAttribute('open','');
    await expect(trace.getByRole('listitem')).toHaveText(expected);
  }
  const qa=lab.locator('a[data-save-preview-related="/learn/production/15#qa-evidence-worksheet"]');
  await qa.press('Enter');
  await expect(page).toHaveURL('/learn/production/15#qa-evidence-worksheet');
  const stub=page.locator('#qa-proof-stubbed-response');
  if(await stub.locator('..').getAttribute('open')===null)await stub.press('Enter');
  await page.getByRole('link',{name:'ارجع لمحاكاة الصف المؤقت والتأكيد',exact:true}).press('Enter');
  await expect(page).toHaveURL(route);
  await expect(start).toBeEnabled();
  await expect(trace).toHaveCount(0);
});
