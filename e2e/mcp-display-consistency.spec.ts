import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='mcp-protocol',route='/learn/'+slug,id='mcp-display-consistency-proof';
const title='مختبر نتيجة الأداة: البيانات تقول 2، والملخص يقول 1. شو نبلّغ الطالب؟';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module','-e',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'matching: MATCH_FIXTURE; count=2',
    'old summary: DISPLAY_MISMATCH; count=not-confirmed',
    'old data: DISPLAY_MISMATCH; count=not-confirmed',
    'both old: SCOPE_MISMATCH; count=not-confirmed',
    'both other screen: SCOPE_MISMATCH; count=not-confirmed',
    'both zero but expected two: REFERENCE_MISMATCH; count=not-confirmed',
    'known zero: MATCH_FIXTURE; count=0',
    'no reference: REFERENCE_UNKNOWN; count=not-confirmed',
    'missing summary: DISPLAY_MISSING; count=not-confirmed',
    'invalid count: DATA_INVALID; count=not-confirmed',
    'extra text: DISPLAY_MISMATCH; count=not-confirmed',
    'missing data: DATA_INVALID; count=not-confirmed',
    'null reply: REPLY_INVALID; count=not-confirmed',
    'array reply: REPLY_INVALID; count=not-confirmed',
    'blank screen: DATA_INVALID; count=not-confirmed',
    'blank revision: DATA_INVALID; count=not-confirmed',
    'inherited screen: DATA_INVALID; count=not-confirmed',
    'inherited data: DATA_INVALID; count=not-confirmed',
    'inherited display: DISPLAY_MISSING; count=not-confirmed',
    'invalid reference count: REFERENCE_INVALID; count=not-confirmed',
    'invalid reference flag: REFERENCE_INVALID; count=not-confirmed',
    'invalid reference extra: REFERENCE_INVALID; count=not-confirmed',
    'Host fixture only; MCP, model, network and writes NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['if (reply.display !== render(data))','if (false)','old summary'],
    ['data.screen !== reference.screen || data.revision !== reference.revision','false','both old'],
    ['if (data.count !== reference.count)','if (false)','both zero but expected two'],
    ['if (!isRecord(reply)) return outcome("REPLY_INVALID");','if (false) return outcome("REPLY_INVALID");','TypeError'],
    ['["screen","revision","count"].every(name => Object.hasOwn(data,name)) &&','true &&','inherited screen'],
    ['data.screen.trim() !== ""','true','blank screen'],
    ['data.revision.trim() !== ""','true','blank revision'],
    ['!Object.hasOwn(reply,"data") || ','','inherited data'],
    ['!Object.hasOwn(reply,"display") || ','','inherited display'],
    ['if (!validShape(reference))','if (false)','invalid reference count'],
    ['reference === null || reference === undefined','!reference','invalid reference flag'],
    ['Object.keys(data).length === 3','true','invalid reference extra'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const bad=run(mutation);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('MCP display consistency fixture runs from exact lesson code, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('الصفر المقبول مع مرجع صفر يعيد MATCH_FIXTURE');
      await expect(lab).toContainText('مرجع موجود لكن شكله غير صالح');
      await expect(lab).toContainText('لا تعتبر تطابق العينة دليل تشغيل خادم');
      await expect(lab).toContainText('REFERENCE_UNKNOWN');
      await expect(lab).toContainText('REFERENCE_INVALID');
      await expect(lab).toContainText('حقل موروث من prototype');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر اتساق نتيجة الأداة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع نتيجة القراءة المفردة'}).press('Enter');
      await expect(page.locator('#mcp-tool-result-local-lab')).toBeFocused();
    }finally{await context.close();}
  });
}
test('fresh saved MCP copy preserves exact display fixture offline',async({page,context})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);verify(recovered);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both actual extracted archives preserve executable review fixture and reciprocal navigation',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);verify(recovered);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الصفر المقبول مع مرجع صفر يعيد MATCH_FIXTURE');
      await expect(lab).toContainText('مرجع موجود لكن شكله غير صالح');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      await lab.getByRole('link',{name:'راجع نتيجة القراءة المفردة'}).press('Enter');
      await expect(reader.locator('#mcp-tool-result-local-lab')).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
