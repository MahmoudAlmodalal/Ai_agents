import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='react-components-state',route='/learn/'+slug,id='react-listener-cleanup-proof';
const title='مختبر تنظيف الاشتراك: غيّرنا المجموعة، ليش الرد القديم لسه يشتغل؟';
function run(source:string){
  return spawnSync(process.execPath,['--input-type=module','-e',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
}
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  const lines=result.stdout.trim().split('\n');
  const pinnedNode=process.version==='v24.24.0';
  if(!pinnedNode){
    expect(lines[13]).toMatch(/^duplicate signal \[1,[01],0\]$/);
    expect(lines[14]).toMatch(/^reuse signal \[1,[01],0\]$/);
  }
  expect(lines).toEqual([
    'wrong [["A"],["A","B"],["A","B"]]',
    'wrong cleanup verified',
    'correct [["A"],["B"],[]]',
    'correct cleanup verified',
    'wrong capture 1',
    'two capture values 2',
    'capture true remains 1',
    'both removed 0',
    'once alone [["A","B"],[]]',
    'once and abort [["B"],[]]',
    'already aborted signal 0',
    'cleanup only old-started=1 old-finished=1 displayed=A',
    'cleanup and guard old-started=1 old-finished=1 displayed=B',
    pinnedNode?'duplicate signal [1,0,0]':lines[13],
    pinnedNode?'reuse signal [1,0,0]':lines[14],
    'retire first signal [1,1,0]',
    'distinct callback signal [1,1,0]',
    'Local EventTarget only; React lifecycle and API NOT RUN',
  ]);
  const altered=source.replace('const toRemove = broken ? () => calls.push(group) : onRefresh;','const toRemove = () => calls.push(group);');
  expect(altered).not.toBe(source);
  const bad=run(altered);
  expect(bad.status).not.toBe(0);
  expect(bad.stderr).toContain('correct callbacks');
  const notCleaned=source.replace('target.removeEventListener("refresh", callback);','void callback;');
  expect(notCleaned).not.toBe(source);
  const dirty=run(notCleaned);
  expect(dirty.status).not.toBe(0);
  expect(dirty.stderr).toContain('wrong final cleanup');
  const captureMutations=[
    ['if (cancelOld) old.abort();','if (false) old.abort();','once after switch'],
    ['{ once: true, signal: current.signal }','{ once: false, signal: current.signal }','once after switch'],
    ['retired.abort();','void retired;','aborted signal cannot subscribe again'],
    ['old.abort(); // stop future events','void old; // stop future events','no new old callback after cleanup'],
    ['if (!guard || !old.signal.aborted) displayed = value;','if (true) displayed = value;','late completion guard'],
    ['target.removeEventListener("refresh", callback, { capture: false });\n    const wrongCapture', 'target.removeEventListener("refresh", callback, { capture: true });\n    const wrongCapture','wrong capture retains listener'],
    ['target.addEventListener("refresh", callback, { capture: false });\n    target.addEventListener("refresh", callback, { capture: false });','target.addEventListener("refresh", callback, { capture: false });\n    target.addEventListener("refresh", () => count++, { capture: false });','two distinct capture registrations'],
    ['target.removeEventListener("refresh", callback, { capture: true });\n    const none','target.removeEventListener("refresh", callback, { capture: false });\n    const none','both registrations removed'],
  ];
  captureMutations.push(
    ['target.addEventListener("refresh", next, withCurrent);','void next;','reuse initial callback count'],
  );
  if(pinnedNode)captureMutations.push(
    ['if (mode === "retire first") old.abort();','if (false) old.abort();','retire first isolated signal'],
    ['const next = mode === "distinct callback" ? newCallback : callback;','const next = callback;','distinct callback isolated signal'],
  );
  for(const [from,to,label] of captureMutations){
    const mutation=source.replace(from,to);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(label);
  }
}
for(const javaScriptEnabled of [true,false]){
  test(`exact event subscription source tests cleanup and distinct callback identity (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      verify(source);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('[["A"], ["B"], []]');
      await expect(lab.locator('details')).toContainText('لا يكرر جدولة React');
      await expect(lab.locator('details')).toContainText('التسجيل المطابق المكرر لا يضيف مستمعًا جديدًا');
      await expect(lab.locator('details')).toContainText('لا تسلسل مرور الحدث بعناصر DOM');
      await expect(lab.locator('details')).toContainText('إشارة أُلغيَت لا تُصفّر');
      await expect(lab.locator('details')).toContainText('يستجيب A وB معًا لأول حدث');
      await expect(lab.locator('details')).toContainText('العمل الذي بدأ ما زال يكمل');
      await expect(lab.locator('details')).toContainText('التنظيف صحيح في التجربتين');
      const comparison=lab.getByRole('group',{name:'مقارنة إشارة الاشتراك في Node والمتصفح'});
      await expect(comparison).toContainText('Node 24.24.0: [1,0,0]');
      await expect(comparison).toContainText('Chromium 158: [1,1,0]');
      await expect(comparison).toContainText('Node / Chromium: [1,0,0]');
      await expect(comparison).toContainText('لا حكم على كل إصدارات Node');
      await expect(lab).toContainText('المختبر المحلي ليس فحصًا لاعتماديات useEffect أو API');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تنظيف الاشتراك'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع الفرق بين تنظيف اشتراك ووصول رد بحث قديم'}).press('Enter');
      await expect(page.locator('#react-search-response-order')).toBeFocused();
    }finally{await context.close();}
  });
}
test('saved React lesson reopens the new cleanup source and version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const button=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(button).toBeEnabled();await button.press('Enter');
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
  expect(await lab.locator('pre code').textContent()).toBe(source);
  verify((await lab.locator('pre code').textContent())!);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await lab.locator(':scope > details > summary').press('Enter');
  await expect(lab).toContainText('بعد الإلغاء لا يستجيب أحد');
  await expect(lab).toContainText('إشارة أُلغيَت لا تُصفّر');
  await expect(lab).toContainText('التسجيل المطابق المكرر لا يضيف مستمعًا جديدًا');
  await expect(lab).toContainText('Chromium 158: [1,1,0]');
});
test('both extracted archives carry the same local cleanup source and authored return',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);verify(recovered);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا يستجيب أحد');
      await expect(lab).toContainText('التسجيل المطابق المكرر لا يضيف مستمعًا جديدًا');
  await expect(lab).toContainText('Chromium 158: [1,1,0]');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});


test('the exact isolated signal reuse probe runs in Chromium, separately from Node and React',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const start=source.indexOf('function signalReuseProbe(mode)');
  const end=source.indexOf('// End shared runtime probe.',start);
  expect(start).toBeGreaterThanOrEqual(0);
  expect(end).toBeGreaterThan(start);
  const probe=source.slice(start,end);
  const observed=await page.evaluate(code=>{
    const run=new Function(code+'; return signalReuseProbe;')() as (mode:string)=>number[];
    return ['duplicate','reuse','retire first','distinct callback'].map(mode=>[mode,run(mode)]);
  },probe);
  if(browser.version()==='158.0.8127.0'){
    expect(observed).toEqual([
      ['duplicate',[1,1,0]],['reuse',[1,0,0]],
      ['retire first',[1,1,0]],['distinct callback',[1,1,0]],
    ]);
  }else{
    for(const [mode,counts] of observed){
      expect((counts as number[])[0],String(mode)).toBe(1);
      expect((counts as number[])[2],String(mode)).toBe(0);
      if(mode==='retire first'||mode==='distinct callback')expect(counts).toEqual([1,1,0]);
    }
  }
});
