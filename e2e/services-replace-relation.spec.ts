import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='services-selectors',route='/learn/'+slug,id='services-replace-relation-proof';
const title='مختبر SQLite: تغيّر اسم المعدّة، ليش اختفى طلب الإعارة المرتبط؟';
const run=(source:string,flags:string[]=[],extra:Record<string,string>={})=>spawnSync('python3',[...flags,'-B','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!,PYTHONNOUSERSITE:'1',...extra},encoding:'utf8',timeout:15000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    "replace parent= [('EQ-41', 'New')] children= [] violations= []",
    "update parent= [('EQ-41', 'New')] children= [('REQ-17', 'EQ-41')] violations= []",
    "upsert parent= [('EQ-41', 'New')] children= [('REQ-17', 'EQ-41')] violations= []",
    'synthetic relationship checks: OK',
  ]);
  for(const [before,after,message] of [
    ['INSERT INTO items VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET name=excluded.name','INSERT OR REPLACE INTO items VALUES (?, ?)','UPSERT must keep linked request'],
    ['PRAGMA foreign_keys=ON','PRAGMA foreign_keys=OFF','foreign keys required'],
    ['ON DELETE CASCADE','ON DELETE RESTRICT','FOREIGN KEY constraint failed'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);expect(bad.status).not.toBe(0);expect(bad.stderr).toContain(message);
  }
  for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}]] as [string[],Record<string,string>][]){
    const refused=run(source,flags,extra);
    expect(refused.status).toBe(1);
    expect(refused.stdout).toBe('');
    expect(refused.stderr.trim()).toBe('Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.');
  }
}

for(const javaScriptEnabled of [true,false]){
  test(`the replacement fixture distinguishes a parent update from preserving dependent rows (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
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
      await expect(lab).toContainText('شرط إبقاء REQ-17 فشل');
      await expect(lab).toContainText('لا تطفئ القيود');
      await expect(lab).toContainText('فحص foreign_key_check يختبر المراجع الموجودة');
      await expect(lab).toContainText('لا تنقل سياسة ON DELETE CASCADE الاصطناعية');
      await expect(lab).toContainText('upsert قد يُنشئ سجلًا عند غيابه');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر الاستبدال والعلاقات'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع سياسة معالجة تعارض بيانات التدريب'}).press('Enter');
      await expect(page.locator('#services-seed-conflict-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('a genuinely saved services lesson keeps exact replacement source and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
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

test('both actual extracted archives preserve the replacement trial source and outputs',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('شرط إبقاء REQ-17 فشل');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
