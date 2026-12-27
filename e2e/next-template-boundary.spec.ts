import {expect,test} from '@playwright/test';
import {spawn,spawnSync} from 'node:child_process';
import {existsSync,mkdtempSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {createServer} from 'node:net';
import {once} from 'node:events';
import {pathToFileURL} from 'node:url';

const slug='nextjs-app-router',route='/learn/'+slug,id='next-template-boundary-proof';
const title='مختبر إضافي: Layout يبقى، متى يعاد تركيب Template؟';
const baseId='next-navigation-state-example',optionalFile='app/layout-lab/template.jsx';
const baseFiles=['app/layout-lab/Counter.jsx','app/layout-lab/layout.jsx','app/layout-lab/one/page.jsx','app/layout-lab/two/page.jsx'];

for(const javaScriptEnabled of [true,false]){
  test('Next template boundary optional example retains existing four-source pack (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      expect(await lab.locator('pre code').count()).toBe(1);
      const source=(await lab.locator('pre code').textContent())!;
      expect(source).toContain('export default function Template({ children })');
      expect(source).toContain('/layout-lab/one?view=compact');
      await expect(lab).toContainText('ليس جزءًا إضافيًا من ZIP');
      await lab.locator('summary').press('Enter');await expect(lab).toContainText('1 / 0 / 0');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ قالب التنقل الاختياري'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'راجع حزمة الملفات الأربعة الأصلية'}).press('Enter');
      await expect(page.locator('#'+baseId)).toBeFocused();
      await expect(page.locator('#'+baseId).locator('..').locator('.code-header .code-lang')).toHaveText(baseFiles);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Next template boundary exact optional code and four original sources execute in a real isolated Next production build',async({page,browser})=>{
  test.skip(process.env.AI_NEXT_BUILD_LAB!=='1','Opt in to an isolated Next production build.');
  test.setTimeout(180000);
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const base=page.locator('#'+baseId).locator('..').locator('.code-container');
  await expect(base).toHaveCount(4);
  const root=mkdtempSync(join(tmpdir(),'course-next-template-'));
  const modules=resolve(process.cwd(),'node_modules'),next=join(modules,'next','dist','bin','next');
  const dependencies=Object.fromEntries(['next','react','react-dom'].map(name=>[name,JSON.parse(readFileSync(join(modules,name,'package.json'),'utf8')).version]));
  console.log('Isolated training versions',JSON.stringify(dependencies));
  const env:NodeJS.ProcessEnv={PATH:process.env.PATH!,HOME:root,NODE_ENV:'production',NEXT_TELEMETRY_DISABLED:'1'};
  try{
    const link=page.getByRole('link',{name:'تنزيل حزمة مصادر المختبر: next-layout-lab-sources.zip',exact:true});
    const [download]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
    const unpack=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
    expect(unpack.status,unpack.stderr).toBe(0);expect(existsSync(join(root,optionalFile))).toBe(false);
    for(const [index,path] of baseFiles.entries()){
      expect(readFileSync(join(root,path),'utf8')).toBe(await base.nth(index).locator('pre code').textContent());
    }
    writeFileSync(join(root,optionalFile),source,'utf8');
    symlinkSync(modules,join(root,'node_modules'),'dir');
    writeFileSync(join(root,'package.json'),JSON.stringify({private:true,dependencies}));
    writeFileSync(join(root,'next.config.mjs'),'export default { experimental: { cpus: 2 } };\n');
    writeFileSync(join(root,'app/layout.jsx'),'export default function Layout({children}) { return <html lang="ar" dir="rtl"><body>{children}</body></html> }\n');
    const build=spawnSync(process.execPath,[next,'build'],{cwd:root,env,encoding:'utf8',timeout:90000});
    expect(build.status,build.stdout+'\n'+build.stderr).toBe(0);
    const listener=createServer();listener.listen(0,'127.0.0.1');await once(listener,'listening');
    const address=listener.address();if(!address||typeof address==='string')throw new Error('No TCP address');
    const port=address.port;await new Promise<void>((done,reject)=>listener.close(err=>err?reject(err):done()));
    const url='http://127.0.0.1:'+port;
    const one=url+'/layout-lab/one',two=url+'/layout-lab/two';
    const server=spawn(process.execPath,[next,'start','--hostname','127.0.0.1','--port',String(port)],{cwd:root,env,stdio:['ignore','pipe','pipe']});
    let logs='';server.stdout.on('data',x=>logs+=String(x));server.stderr.on('data',x=>logs+=String(x));const exited=once(server,'exit');
    const context=await browser.newContext({viewport:{width:320,height:800}});
    try{
      await expect.poll(async()=>{if(server.exitCode!==null)throw Error(logs);try{return (await fetch(one)).status;}catch{return 0;}},{timeout:20000}).toBe(200);
      const fixture=await context.newPage(),docs:string[]=[];fixture.on('request',request=>{if(request.resourceType()==='document')docs.push(request.url());});
      await fixture.goto(one);
      const counts=['التخطيط','القالب','الصفحة'].map(label=>fixture.getByRole('status',{name:'عداد '+label}));
      const buttons=['التخطيط','القالب','الصفحة'].map(label=>fixture.getByRole('button',{name:'زِد عداد '+label}));
      const check=async(expected:string[])=>{for(const [i,count] of counts.entries())await expect(count).toHaveText(expected[i]);};
      await check(['0','0','0']);
      for(const button of buttons){await expect(button).toBeEnabled();await button.press('Enter');}
      await check(['1','1','1']);
      await fixture.evaluate(()=>Reflect.set(window,'labDocumentMarker','original'));
      await fixture.getByRole('link',{name:'غيّر الاستعلام في الصفحة الأولى'}).press('Enter');
      await expect(fixture).toHaveURL(one+'?view=compact');await check(['1','1','1']);
      expect(await fixture.evaluate(()=>Reflect.get(window,'labDocumentMarker'))).toBe('original');
      expect(docs).toEqual([one]);
      await fixture.getByRole('link',{name:'افتح الصفحة الثانية باستخدام Link'}).press('Enter');
      await expect(fixture).toHaveURL(two);await expect(fixture.getByRole('heading',{name:'الصفحة الثانية'})).toBeVisible();
      await check(['1','0','0']);expect(docs).toEqual([one]);
      expect(await fixture.evaluate(()=>Reflect.get(window,'labDocumentMarker'))).toBe('original');
      await fixture.getByRole('link',{name:'افتح الصفحة الأولى برابط HTML عادي'}).press('Enter');
      await expect(fixture).toHaveURL(one);await expect(buttons[1]).toBeEnabled();await check(['0','0','0']);
      expect(docs).toEqual([one,one]);expect(await fixture.evaluate(()=>Reflect.get(window,'labDocumentMarker'))).toBeUndefined();
      expect(await fixture.evaluate(()=>({local:localStorage.length,session:sessionStorage.length,width:document.documentElement.scrollWidth}))).toEqual({local:0,session:0,width:320});
      const noJS=await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:800}});
      try{
        const plain=await noJS.newPage();await plain.goto(one);
        for(const label of ['التخطيط','القالب','الصفحة'])await expect(plain.getByRole('button',{name:'زِد عداد '+label})).toBeDisabled();
        await plain.getByRole('link',{name:'افتح الصفحة الثانية باستخدام Link'}).press('Enter');
        await expect(plain).toHaveURL(two);await expect(plain.getByRole('button',{name:'زِد عداد القالب'})).toBeDisabled();
      }finally{await noJS.close();}
    }finally{
      await context.close();if(server.exitCode===null)server.kill('SIGTERM');
      let timer:ReturnType<typeof setTimeout>|undefined;
      try{await Promise.race([exited,new Promise<void>(done=>{timer=setTimeout(done,4000);})]);}finally{clearTimeout(timer);}
      if(server.exitCode===null&&server.signalCode===null){server.kill('SIGKILL');await exited;}
    }
  }finally{rmSync(root,{recursive:true,force:true});}
});

test('both ZIPs keep optional Next template boundary source separate from the original pack',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);const unpack=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});expect(unpack.status,unpack.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug;
      await reader.goto(pathToFileURL(folder+'/lesson.html').href);const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      expect(await lab.locator('pre code').textContent()).toBe(source);
      await lab.locator(':scope > details > summary').press('Enter');await expect(lab).toContainText('1 / 0 / 0');
      await lab.getByRole('link',{name:'راجع حزمة الملفات الأربعة الأصلية'}).press('Enter');await expect(reader.locator('#'+baseId)).toBeFocused();
      const extractedSourceRoot=folder+'/build-sources';
      const list=spawnSync('python3',['-c','import pathlib,sys,json; p=pathlib.Path(sys.argv[1]); print(json.dumps(sorted(str(f.relative_to(p)) for f in p.rglob("*") if f.is_file())))',extractedSourceRoot],{encoding:'utf8'});
      expect(list.status,list.stderr).toBe(0);expect(JSON.parse(list.stdout)).toEqual(['README.md',...baseFiles].sort());
      const blocks=reader.locator('#'+baseId).locator('..').locator('.code-container');
      for(const [index,path] of baseFiles.entries())expect(readFileSync(join(extractedSourceRoot,path),'utf8')).toBe(await blocks.nth(index).locator('pre code').textContent());
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
