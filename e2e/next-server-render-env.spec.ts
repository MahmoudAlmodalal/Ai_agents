import {expect,test} from '@playwright/test';
import {spawn,spawnSync} from 'node:child_process';
import {existsSync,mkdtempSync,mkdirSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='vercel-frontend-deployment',route='/learn/'+slug;
const id='next-server-render-env-proof';
const title='مختبر Next.js: حتى مكوّن الخادم ممكن يعرض قيمة البناء القديمة';
const staticPath='app/render-static-lab/page.jsx',dynamicPath='app/render-dynamic-lab/page.jsx';
const staticRoute='/render-static-lab',dynamicRoute='/render-dynamic-lab';

for(const javaScriptEnabled of [true,false]){
  test('Next server render environment local lesson at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await ctx.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toContain('export const dynamic = "force-dynamic"');
      expect(code).toContain('process.env.LAB_RENDER_MARKER');
      expect(code).not.toContain('use client');
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('run-C');
      await expect(lab).toContainText('حتى النافذة الجديدة قد تستلم صفحة ثابتة');
      await expect(lab).toContainText('عدم وجود البادئة لا يجعل القيمة المعروضة في HTML سرية');
      if(javaScriptEnabled){
        await ctx.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر وقت عرض الخادم'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع قيمة كود المتصفح المبنية'}).press('Enter');
      await expect(page.locator('#next-public-build-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await ctx.close();}
  });
}

async function freePort(){
  const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');
  const address=listener.address();if(!address||typeof address==='string')throw Error('No loopback port');
  const port=address.port;await new Promise<void>((done,fail)=>listener.close(err=>err?fail(err):done()));return port;
}

test('one actual Next production build serves static build marker and dynamic runtime marker across two starts',async({page,browser})=>{
  test.skip(process.env.AI_NEXT_BUILD_LAB!=='1','Opt in to one isolated local Next build.');
  test.setTimeout(180000);
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=mkdtempSync(join(tmpdir(),'course-next-render-env-'));
  const modules=resolve(process.cwd(),'node_modules'),next=join(modules,'next','dist','bin','next');
  const deps=Object.fromEntries(['next','react','react-dom'].map(name=>[name,JSON.parse(readFileSync(join(modules,name,'package.json'),'utf8')).version]));
  console.log('Isolated rendering versions',JSON.stringify(deps));
  const env=(marker:string):NodeJS.ProcessEnv=>({PATH:process.env.PATH!,HOME:root,NODE_ENV:'production',NEXT_TELEMETRY_DISABLED:'1',LAB_RENDER_MARKER:marker});
  try{
    mkdirSync(join(root,'app/render-static-lab'),{recursive:true});mkdirSync(join(root,'app/render-dynamic-lab'),{recursive:true});
    const staticCode=source.replace('export const dynamic = "force-dynamic"','export const dynamic = "force-static"');
    expect(staticCode).not.toBe(source);
    writeFileSync(join(root,dynamicPath),source,'utf8');writeFileSync(join(root,staticPath),staticCode,'utf8');
    expect(readFileSync(join(root,dynamicPath),'utf8')).toBe(source);
    expect(readFileSync(join(root,staticPath),'utf8').replace('export const dynamic = "force-static"','export const dynamic = "force-dynamic"')).toBe(source);
    symlinkSync(modules,join(root,'node_modules'),'dir');
    writeFileSync(join(root,'package.json'),JSON.stringify({private:true,dependencies:deps}));
    writeFileSync(join(root,'next.config.mjs'),'export default { experimental: { cpus: 2 } };\n');
    writeFileSync(join(root,'app/layout.jsx'),'export default function Layout({children}) { return <html lang="ar" dir="rtl"><body>{children}</body></html> }\n');
    const build=spawnSync(process.execPath,[next,'build'],{cwd:root,env:env('build-A'),encoding:'utf8',timeout:90000});
    expect(build.status,build.stdout+'\n'+build.stderr).toBe(0);
    const buildId=readFileSync(join(root,'.next/BUILD_ID'),'utf8').trim();
    const manifest=JSON.parse(readFileSync(join(root,'.next/prerender-manifest.json'),'utf8'));
    expect(buildId).toBeTruthy();
    expect(manifest.routes).toHaveProperty(staticRoute);
    expect(manifest.routes).not.toHaveProperty(dynamicRoute);
    for(const marker of ['run-B','run-C']){
      const port=await freePort(),url='http://127.0.0.1:'+port;
      const server=spawn(process.execPath,[next,'start','--hostname','127.0.0.1','--port',String(port)],{cwd:root,env:env(marker),stdio:['ignore','pipe','pipe']});
      let logs='';server.stdout.on('data',x=>logs+=String(x));server.stderr.on('data',x=>logs+=String(x));const exited=once(server,'exit');
      const ctx=await browser.newContext({viewport:{width:320,height:800},javaScriptEnabled:false});
      try{
        await expect.poll(async()=>{if(server.exitCode!==null)throw Error(logs);try{return (await fetch(url+staticRoute)).status;}catch{return 0;}},{timeout:20000}).toBe(200);
        const fixture=await ctx.newPage(),outside:string[]=[];
        fixture.on('request',r=>{if(/^https?:/.test(r.url())&&!r.url().startsWith(url+'/'))outside.push(r.url());});
        for(const [path,value,wrong] of [[staticRoute,'build-A',marker],[dynamicRoute,marker,'build-A']]){
          const response=await fixture.goto(url+path);
          expect(response?.status()).toBe(200);
          await expect(fixture.getByRole('heading',{name:'فحص وقت العرض'})).toBeVisible();
          await expect(fixture.getByRole('status',{name:'قيمة العرض'})).toHaveText(value);
          expect(await response!.text()).toContain(value);
          expect(await fixture.locator('output').textContent()).not.toBe(wrong);
          expect(await fixture.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        }
        expect(outside).toEqual([]);
        expect(readFileSync(join(root,'.next/BUILD_ID'),'utf8').trim()).toBe(buildId);
        console.log('same build',buildId,'static build-A dynamic',marker);
      }finally{
        await ctx.close();if(server.exitCode===null)server.kill('SIGTERM');let timer:ReturnType<typeof setTimeout>|undefined;
        try{await Promise.race([exited,new Promise<void>(done=>{timer=setTimeout(done,4000);})]);}finally{clearTimeout(timer);}
        if(server.exitCode===null&&server.signalCode===null){server.kill('SIGKILL');await exited;}
      }
    }
  }finally{rmSync(root,{recursive:true,force:true});}
});

test('genuine saved Next render lesson keeps source and exact revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await lab.locator(':scope > details > summary').press('Enter');await expect(lab).toContainText('run-C');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both extracted ZIPs keep copy-only server rendering example and original public-build source pack',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),requests:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      expect(await lab.locator('pre code').textContent()).toBe(source);
      await lab.locator(':scope > details > summary').press('Enter');await expect(lab).toContainText('run-C');
      expect(existsSync(folder+'build-sources/'+dynamicPath)).toBe(false);
      expect(existsSync(folder+'build-sources/'+staticPath)).toBe(false);
      expect(readFileSync(folder+'build-sources/app/page.jsx','utf8')).toContain('NEXT_PUBLIC_LAB_TARGET');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
