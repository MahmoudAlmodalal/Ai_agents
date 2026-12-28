import {expect,test} from '@playwright/test';
import {readFileSync,mkdirSync,writeFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {SUPPLEMENTAL_EXAMPLE_SOURCES,supplementalExampleSourcePath} from '../src/data/supplementalExampleSources';

for(const javaScriptEnabled of [true,false]){
  test('additional example sources download exact displayed code, independently of core lab controls, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      for(const example of SUPPLEMENTAL_EXAMPLE_SOURCES){
        const {slug,anchor,filename}=example;
        const route='/learn/'+slug;
        const before=downloads;
        await page.goto(route);
        const core=page.getByRole('navigation',{name:'ملفات التدريب في هذا الدرس',exact:true});
        await expect(core.getByText(filename,{exact:true})).toHaveCount(0);
        const extra=page.getByRole('navigation',{name:'مصادر أمثلة إضافية في هذا الدرس',exact:true});
        const jump=extra.getByRole('link',{name:'اعرض خيار تنزيل المصدر الإضافي: '+filename,exact:true});
        expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await jump.press('Enter');
        const link=page.getByRole('link',{name:'تنزيل مصدر المثال الإضافي: '+filename,exact:true});
        await expect(page).toHaveURL(route+'#reader-supplemental-source-'+filename);
        await expect(link).toBeFocused();
        expect(downloads).toBe(before);
        const source=(await page.locator('[aria-labelledby="'+anchor+'"]').locator('pre code').textContent())!;
        const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
        expect(file.suggestedFilename()).toBe(filename);
        expect(readFileSync(await file.path(),'utf8')).toBe(source);
        expect(downloads).toBe(before+1);
        await page.getByRole('link',{name:'ارجع لاختصار المصدر الإضافي: '+filename,exact:true}).press('Enter');
        await expect(jump).toBeFocused();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({media:'print'});
        await expect(jump).toBeHidden();
        await expect(page.locator('#'+anchor)).toBeVisible();
        await page.emulateMedia({media:'screen'});
      }
    }finally{await context.close();}
  });
}

test('both extracted ZIPs expose actual additional example files with the same bytes without increasing main inventory',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const external:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))external.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extraction=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extraction.status,extraction.stderr).toBe(0);
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.includedSupplementalExampleSources).toHaveLength(3);
      expect(manifest.trainingFileIndex.entries).toBe(77);
      expect(manifest.includedLocalLabExamples).toHaveLength(56);
      for(const example of SUPPLEMENTAL_EXAMPLE_SOURCES){
        const {slug,anchor,filename}=example;
        await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href+'#'+anchor);
        const region=reader.locator('[aria-labelledby="'+anchor+'"]');
        const source=(await region.locator('pre code').textContent())!;
        const link=region.getByRole('link',{name:'افتح مصدر المثال الإضافي: '+filename,exact:true});
        await expect(link).toHaveAttribute('href','./examples/'+filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(readFileSync(root+'/'+supplementalExampleSourcePath(example),'utf8')).toBe(source);
        // A file URL may download rather than display script source; verify
        // actual target via extracted bytes without running it automatically.
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
    }
    expect(external).toEqual([]);
  }finally{await context.close();}
});


test('the downloaded Python supplemental response-field proof refuses disabled assertions before work',async({page},testInfo)=>{
  await page.goto('/learn/auth-permissions#auth-response-fields-proof');
  const lab=page.locator('section[aria-labelledby="auth-response-fields-proof"]');
  const source=(await lab.locator('pre code').textContent())!;
  const link=page.getByRole('link',{name:'تنزيل مصدر المثال الإضافي: response_fields_lab.py',exact:true});
  const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
  expect(file.suggestedFilename()).toBe('response_fields_lab.py');
  const root=testInfo.outputPath('training');
  mkdirSync(root,{recursive:true});
  const path=root+'/response_fields_lab.py';
  const bytes=readFileSync(await file.path());
  expect(bytes).toEqual(Buffer.from(source,'utf8'));writeFileSync(path,bytes);
  const env={PATH:process.env.PATH!,HOME:root,TMPDIR:root,NODE_ENV:'test' as const};
  for(const [flags,extra] of [[['-O'],{}],[[],{PYTHONOPTIMIZE:'1'}],[[],{PYTHONOPTIMIZE:'2'}]] as const){
    const blocked=spawnSync('python3',[...flags,'-B',path],{cwd:root,env:{...env,...extra},encoding:'utf8',timeout:10000});
    expect(blocked.status,blocked.stderr).toBe(1);
    expect(blocked.stdout).toBe('');
    expect(blocked.stderr.trim()).toBe('Checks not run: disable -O and unset PYTHONOPTIMIZE, then rerun.');
    expect(readdirSync(root)).toEqual(['response_fields_lab.py']);
  }
  const ordinary=spawnSync('python3',['-B',path],{cwd:root,env,encoding:'utf8',timeout:10000});
  expect(ordinary.status,ordinary.stderr).toBe(0);
  expect(ordinary.stderr).toBe('');
  expect(createHash('sha256').update(ordinary.stdout).digest('hex')).toBe('a0acdb2975ee5def4ca7b2f87d86d7d5303564afaee06c65b4747bfc6d3268e6');
  expect(readdirSync(root)).toEqual(['response_fields_lab.py']);
});
