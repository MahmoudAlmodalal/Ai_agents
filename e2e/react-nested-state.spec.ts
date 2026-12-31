import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug='react-components-state';
const route='/learn/'+slug;
const id='react-nested-state-proof';
const title='مختبر الحالة المتداخلة: نسخت الصف، ليش تغيّرت اللقطة السابقة؟';
function run(source:string){
  return spawnSync(process.execPath,['--input-type=module','-e',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
}
function verify(source:string){
  const base=run(source);
  expect(base.status,base.stderr).toBe(0);
  expect(base.stderr).toBe('');
  expect(base.stdout.trim().split('\n')).toEqual([
    'shallow: previous B=updated next B=updated snapshot-preserved=false',
    'same identity: array=false A=true B=false B.details=true',
    'immutable: previous B=second next B=updated snapshot-preserved=true',
    'same identity: array=false A=true B=false B.details=false',
    'map missing: new array, same rows and values',
    'map repeated: new array and B, same values',
    'missing id: missing; same array=true',
    'same note: unchanged; same array=true',
    'new note: changed; same array=false',
    'repeat new note: unchanged; same array=true',
    'Local JavaScript objects only; React render and API NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['details: { ...row.details, note: "updated" },','details: Object.assign(row.details, { note: "updated" }),','immutable references/snapshot'],
    ['return rows.map(row => row.id !== id ? row : {','return rows.map(row => row.id !== "R-A" ? row : {','immutable references/snapshot'],
    ['details: { ...row.details, note: "updated" },','details: { note: "updated" },','immutable exact rows'],
    ['if (!target) return { kind: "missing", rows };','if (!target) return { kind: "unchanged", rows };','missing id outcome'],
    ['if (target.details.note === note) return { kind: "unchanged", rows };','if (false) return { kind: "unchanged", rows };','same note outcome'],
    ['if (target.details.note === note) return { kind: "unchanged", rows };','if (target.details.note === note) return { kind: "unchanged", rows: [...rows] };','same note reference'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual JavaScript nested state copy distinguishes references and prior snapshot scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('لقطة البداية تغيرت');
      await expect(lab.locator('details')).toContainText('الكمية 2 لم تتغير');
      await expect(lab).toContainText('تغيّر المرجع ليس دليل تغيير البيانات');
      await expect(lab).toContainText('لا يحسب عدد مرات render أو يثبت سلوك memo');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر نسخة الحالة المتداخلة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لفحص التحديث من لقطة الحالة السابقة'}).press('Enter');
      await expect(page.locator('#react-state-snapshot-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both actual extracted ZIPs preserve exact nested state fixture and limitations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(), network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الكمية 2 لم تتغير');
      await expect(lab).toContainText('تغيّر المرجع ليس دليل تغيير البيانات');
      await expect(lab.locator('.archive-online-reference').filter({hasText:route+'#react-nested-state-practice'})).toHaveCount(1);
      await expect(reader.locator('#react-nested-state-practice')).toHaveCount(0);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نسخ المصفوفة والصف لا يكفي إذا بقي كائن التفاصيل مشتركًا');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});

const interactiveId='react-nested-state-practice';
const interactiveTitle='جرّب أثر النسخ السطحي على اللقطة السابقة';

test('visible local comparison runs independent fixtures and exposes the actual previous values',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const written=page.getByRole('region',{name:title,exact:true});
  await written.getByRole('link',{name:'جرّب المقارنة المرئية للكائنات في الموقع'}).press('Enter');
  await expect(page).toHaveURL(route+'#'+interactiveId);
  const panel=page.getByRole('region',{name:interactiveTitle,exact:true});
  await expect(panel.getByRole('heading',{name:interactiveTitle})).toBeFocused();
  const run=panel.getByRole('button',{name:'شغّل المقارنتين من نفس البداية'});
  const clear=panel.getByRole('button',{name:'امسح نتيجة التجربة'});
  const shallow=panel.getByTestId('react-nested-shallow'),isolated=panel.getByTestId('react-nested-isolated');
  await expect(panel.getByRole('status')).toContainText('لم تشغّل المقارنة بعد');
  await expect(shallow).toHaveCount(0);
  const storage=await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}));
  for(const control of [run,clear])expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await context.setOffline(true);
  for(const key of ['Enter','Space']){
    await run.press(key);
    await expect(run).toBeFocused();
    await expect(shallow.locator('dd')).toHaveText(['second','updated','updated','2','نعم','نعم','لا']);
    await expect(isolated.locator('dd')).toHaveText(['second','second','updated','2','نعم','لا','نعم']);
    await expect(panel.getByRole('status')).toContainText('اكتمل تشغيل المقارنتين');
  }
  await page.emulateMedia({media:'print'});
  await expect(shallow).toBeHidden();
  await expect(isolated).toBeHidden();
  await page.emulateMedia({media:'screen'});
  await expect(shallow).toBeVisible();
  await clear.press('Enter');
  await expect(clear).toBeFocused();
  await expect(shallow).toHaveCount(0);
  await expect(isolated).toHaveCount(0);
  await expect(panel.getByRole('status')).toContainText('لم تشغّل المقارنة بعد');
  expect(await page.evaluate(()=>JSON.stringify({...localStorage,...sessionStorage}))).toBe(storage);
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(panel.getByRole('link',{name:'شوف الفرق بين readonly واللقطة المستقلة'})).toHaveAttribute('href','/learn/typescript-types#ts-readonly-snapshot-proof');
  await panel.getByRole('link',{name:'ارجع لنفس التمرين في فهرس الأمثلة'}).press('Enter');
  await expect(page.locator('#reader-example-index-link-'+interactiveId)).toBeFocused();
  await panel.getByRole('link',{name:'شوف الفرق بين readonly واللقطة المستقلة'}).press('Enter');
  await expect(page).toHaveURL('/learn/typescript-types#ts-readonly-snapshot-proof');
  await expect(page.locator('#ts-readonly-snapshot-proof')).toBeFocused();
});
test('scriptless reader explains the expected nested comparison without claiming it ran',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route+'#'+interactiveId);
    const panel=page.getByRole('region',{name:interactiveTitle,exact:true});
    await expect(panel.getByRole('heading',{name:interactiveTitle})).toBeFocused();
    await expect(panel.getByRole('button')).toHaveCount(0);
    await expect(panel.getByTestId('react-nested-shallow')).toHaveCount(0);
    await expect(panel).toContainText('هذه توقعات، مش تشغيلًا مرصودًا');
    await expect(panel.getByRole('link',{name:'شوف الفرق بين readonly واللقطة المستقلة'})).toHaveAttribute('href','/learn/typescript-types#ts-readonly-snapshot-proof');
    await panel.getByRole('link',{name:'ارجع للمثال المكتوب'}).press('Enter');
    await expect(page.locator('#'+id)).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});

test('a saved React lesson reopens the nested comparison with the latest content version and no HTTP cache',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+interactiveId);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const version=await page.locator('[data-offline-content-version]').getAttribute('data-offline-content-version');
  const exactSource=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();await save.press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await fresh.addInitScript(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#'+interactiveId))?.fromServiceWorker()).toBe(true);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',version!);
  const recovered=(await fresh.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  expect(recovered).toBe(exactSource);verify(recovered);
  const panel=fresh.getByRole('region',{name:interactiveTitle,exact:true});
  await expect(panel.getByRole('heading',{name:interactiveTitle})).toBeFocused();
  await panel.getByRole('button',{name:'شغّل المقارنتين من نفس البداية'}).press('Enter');
  await expect(panel.getByTestId('react-nested-shallow').locator('dd')).toHaveText(['second','updated','updated','2','نعم','نعم','لا']);
  await expect(panel.getByTestId('react-nested-isolated').locator('dd')).toHaveText(['second','second','updated','2','نعم','لا','نعم']);
  const related=panel.getByRole('link',{name:'شوف الفرق بين readonly واللقطة المستقلة'});
  await expect(related).toHaveAttribute('aria-disabled','true');
  expect(await related.getAttribute('href')).toBeNull();
  await related.press('Enter');
  await expect(related).toBeFocused();
  await expect(fresh).toHaveURL(route+'#'+interactiveId);
  await expect(panel.getByTestId('react-nested-shallow')).toBeVisible();
});

test('nested comparison pauses its related online link while disconnected, then Back restores the exact observation',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const origin=route+'#'+interactiveId,target='/learn/typescript-types#ts-readonly-snapshot-proof';
  await page.goto(origin);
  const panel=page.getByRole('region',{name:interactiveTitle,exact:true});
  const run=panel.getByRole('button',{name:'شغّل المقارنتين من نفس البداية'});
  const clear=panel.getByRole('button',{name:'امسح نتيجة التجربة'});
  const related=panel.getByRole('link',{name:'شوف الفرق بين readonly واللقطة المستقلة',exact:true});
  const shallow=panel.getByTestId('react-nested-shallow'),isolated=panel.getByTestId('react-nested-isolated');
  await expect(run).toBeEnabled();
  await run.press('Enter');
  await expect(shallow.locator('dd')).toHaveText(['second','updated','updated','2','نعم','نعم','لا']);
  await expect(isolated.locator('dd')).toHaveText(['second','second','updated','2','نعم','لا','نعم']);
  await expect(related).toHaveAttribute('href',target);
  const storage=await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}));
  await related.focus();
  await context.setOffline(true);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  await expect(related).toHaveAttribute('aria-disabled','true');
  expect(await related.getAttribute('href')).toBeNull();
  await expect(related).toBeFocused();
  await related.press('Enter');
  await expect(page).toHaveURL(origin);
  await expect(related).toBeFocused();
  await expect(shallow).toBeVisible();
  await expect(panel).toContainText('المرجع ينتظر الاتصال');
  expect(await page.evaluate(()=>JSON.stringify({local:{...localStorage},session:{...sessionStorage},history:history.state}))).toBe(storage);
  await context.setOffline(false);
  await page.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(related).toHaveAttribute('href',target);
  await expect(related).toBeFocused();
  await related.press('Enter');
  await expect(page).toHaveURL(target);
  await expect(page.locator('#ts-readonly-snapshot-proof')).toBeFocused();
  await page.goBack();
  await expect(page).toHaveURL(origin);
  await expect(related).toBeFocused();
  await expect(shallow.locator('dd')).toHaveText(['second','updated','updated','2','نعم','نعم','لا']);
  await expect(isolated.locator('dd')).toHaveText(['second','second','updated','2','نعم','لا','نعم']);
  await clear.press('Enter');
  await expect(shallow).toHaveCount(0);
  await related.press('Enter');await expect(page).toHaveURL(target);
  await page.goBack();await expect(page).toHaveURL(origin);
  await expect(related).toBeFocused();
  await expect(shallow).toHaveCount(0);
  await page.reload();
  await expect(run).toBeEnabled();
  await expect(panel.getByRole('status')).toContainText('لم تشغّل المقارنة بعد');
  await expect(shallow).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
