import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='docker-container-workflow',route='/learn/'+slug;
const id='docker-layer-removal-proof';
const title='مختبر طبقات الصورة: الملف اختفى، هل اختفت بياناته من الطبقة القديمة؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  const lines=result.stdout.trim().split('\n');
  expect(lines).toEqual([
    'removed: visible app.txt only; marker layers=[1]',
    'clean: visible app.txt only; marker layers=[]',
    expect.stringMatching(/^lower tar digest unchanged: [a-f0-9]{64}$/),
    'replacement: both entry orders keep new file; old marker remains',
    'Generated tar bytes only; no Docker, real image, or credential checked',
  ]);
  expect(run(source).stdout).toBe(result.stdout);
  const correctLoops=`        for name in entries:
            if name.startswith(".wh."):
                visible.pop(name[4:], None)
        for name, data in entries.items():
            if not name.startswith(".wh."):
                visible[name] = data`;
  const wrongLoop=`        for name, data in entries.items():
            if name.startswith(".wh."):
                visible.pop(name[4:], None)
            else:
                visible[name] = data`;
  for(const [before,after] of [
    ['visible.pop(name[4:], None)','pass'],
    ['if not name.startswith(".wh."):', 'if True:'],
    ['enumerate(layers, 1)','enumerate(layers[-1:], 1)'],
    [correctLoops,wrongLoop],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failure=run(mutation);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain('AssertionError');
  }
}

for(const javaScriptEnabled of [true,false]){
  test('OCI removal proof compares actual in-memory tar layers and visible files scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verify(code);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('مطابقة الملفات الظاهرة وحدها ليست فحص طبقات');
      await expect(lab).toContainText('لم نفحص المجلدات أو الروابط أو metadata أو cache');
      await expect(lab).toContainText('لا تعتبر إعادة البناء وحدها معالجة كاملة');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر إزالة ملف من طبقة الصورة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved Docker lesson keeps layer proof and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(code);
  verify(code);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both extracted ZIPs retain layer example, native Compose source and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('قائمة الطبقات المحتوية على العلامة فارغة');
      expect(existsSync(folder+'labs/oci_layer_lab.py')).toBe(false);
      expect(existsSync(folder+'labs/compose_config_lab.py')).toBe(true);
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
