import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='project-handoff-package',route='/learn/'+slug,id='handoff-executable-mode-proof';
const title='مختبر التسليم: الملف نفسه، ليش أمر التشغيل المباشر ما اشتغل؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'same blob; distinct trees: 100644 -> 100755',
    'TAR A/B: same bytes; executable flag false/true (no extraction)',
    'A: sh succeeds; direct invocation denied',
    'B: direct invocation succeeds',
    'C: file exists and is executable; sh succeeds; direct interpreter lookup fails',
    'B reread: LF shebang and direct invocation succeed',
    'Temporary Git and fixed shell fixture only; project and remote NOT RUN',
  ]);
  for(const [before,after] of [
    ['path.chmod(0o755)','path.chmod(0o644)'],
    ['bool(item.mode & 0o111)','False'],
    ['        run([str(path)])','        run(["/bin/sh",str(path)])'],
    ['crlf = script.replace(b"#!/bin/sh\\n", b"#!/bin/sh\\r\\n", 1)','crlf = script'],
    ['        run(["./verify.sh"])','        run(["/bin/sh","./verify.sh"])'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const bad=run(mutation);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toMatch(/AssertionError|CalledProcessError/);
    expect(bad.stdout).not.toContain('Temporary Git and fixed shell fixture only');
  }
}
for(const javaScriptEnabled of [true,false]){
  test('Git file mode handoff fixture runs from exact lesson code, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab).toContainText('في checkout التدريبي A ينجح أمر sh');
      await expect(lab).toContainText('ظل وضع 100755 لكن تغيّر blob');
      await expect(lab).toContainText('خطأ عدم العثور على الملف في أمر التشغيل المباشر لا يعني دائمًا');
      await expect(lab).toContainText('لا تدّع اختبار استخراج أو بيئة Windows');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر وضع ملف التسليم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع اختلاف محتوى أرشيف التسليم'}).press('Enter');
      await expect(page.locator('#handoff-archive-attribute-proof')).toBeFocused();
    }finally{await context.close();}
  });
}
test('fresh saved handoff copy preserves exact mode fixture offline',async({page,context})=>{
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
test('both actual extracted archives preserve the executable-mode fixture and reciprocal navigation',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('في checkout التدريبي A ينجح أمر sh');
      await expect(lab).toContainText('ظل وضع 100755 لكن تغيّر blob');
      await expect(lab).toContainText('خطأ عدم العثور على الملف في أمر التشغيل المباشر لا يعني دائمًا');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      await lab.getByRole('link',{name:'راجع اختلاف محتوى أرشيف التسليم'}).press('Enter');
      await expect(reader.locator('#handoff-archive-attribute-proof')).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
