import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,mkdirSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {PYTHON_DATA_PRACTICE_CANDIDATES,PYTHON_DATA_PRACTICE_ID,PYTHON_DATA_PRACTICE_LINK,PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID} from '../src/lib/pythonDataPracticeExamples';

const examplePath='/learn/examples#'+PYTHON_DATA_PRACTICE_ID;
const runtimePath='/learn#learn-lab-runtime-python';

for(const javaScriptEnabled of [true,false]){
  test('Python data optional practice navigation and exact code (scripts '+javaScriptEnabled+')',async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(runtimePath);
      const runtime=page.locator('section[aria-labelledby="learn-lab-runtime-python"]');
      await expect(runtime).toContainText('23 تجارب إضافية عن التقريب');
      await expect(page.getByRole('region',{name:'مختبرات برمجية للتشغيل المحلي (56)'}).getByRole('listitem')).toHaveCount(56);
      await runtime.getByRole('link',{name:PYTHON_DATA_PRACTICE_LINK,exact:true}).press('Enter');
      await expect(page).toHaveURL(examplePath);
      const catalog=page.getByRole('region',{name:'تجارب Python لعقود البيانات والإعداد (23)'});
      const links=catalog.locator('a[data-python-data-practice]');
      await expect(links).toHaveCount(23);
      await expect(catalog.getByRole('heading',{level:2})).toBeFocused();
      await expect(catalog).toContainText('مكتبات Python القياسية فقط');
      await expect(catalog).toContainText('لا يوجد ملف تنزيل مستقل لهذه الأمثلة');
      await expect(catalog).toContainText('لا تفتح برنامج جداول');
      const scratch=testInfo.outputPath('python-data-fixtures');
      mkdirSync(scratch,{recursive:true});
      for(const [index,item] of PYTHON_DATA_PRACTICE_CANDIDATES.entries()){
        const link=links.nth(index),href='/learn/'+item.slug+'#'+item.anchor;
        await expect(link).toHaveAttribute('href',href);
        await expect(link.locator('..').locator('bdi[dir="ltr"]').first()).toHaveText(item.runtime);
        await expect(link.locator('..').locator('bdi[dir="ltr"]').last()).toHaveText(item.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        const heading=page.locator('#'+item.anchor);
        await expect(heading).toBeFocused();
        const section=heading.locator('..');
        await expect(section.locator('.code-header .code-lang')).toContainText(item.filename);
        await expect(section.locator('a[download="'+item.filename+'"]')).toHaveCount(0);
        await expect(section.locator('a[download="local-lab-evidence.md"]')).toHaveCount(1);
        if(javaScriptEnabled){
          // Actual author-provided synthetic source only; never real input files or app settings.
          const source=await section.locator('pre.code-content code').textContent();
          expect(source).toContain('assert');
          const result=spawnSync('python3',['-I','-B','-c',source!],{cwd:scratch,env:{NODE_ENV:'test',PATH:process.env.PATH!,LANG:'C.UTF-8'},encoding:'utf8',timeout:15000});
          expect(result.status,item.filename+'\n'+result.stderr).toBe(0);
          expect(result.stdout.trim(),item.filename).not.toBe('');
          console.log(item.filename+': isolated training assertions completed');
        }
        await page.goBack();
        await expect(page).toHaveURL(examplePath);
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await catalog.getByRole('link',{name:'ارجع لفحص بيئة Python'}).press('Enter');
      await expect(page).toHaveURL(runtimePath);
      await expect(page.locator('#learn-lab-runtime-python')).toBeFocused();
    }finally{await context.close();}
  });
}

test('all twenty-three Python data copy-only examples remain native local links in both extracted archives',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const network:string[]=[];reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      expect(manifest.includedStandalonePythonLabs).toHaveLength(30);
      const indexUrl=pathToFileURL(root+'/index.html').href;
      const exampleUrl=pathToFileURL(root+'/resources/examples.html').href+'#'+PYTHON_DATA_PRACTICE_ID;
      if(kind==='materials'){
        await reader.goto(indexUrl);
        const entry=reader.locator('#'+PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID);
        await expect(entry.locator('..')).toContainText('23 تجربة Python للنسخ');
        await entry.press('Enter');
      }else{
        expect(existsSync(root+'/index.html')).toBe(false);
        await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
        await reader.getByRole('link',{name:PYTHON_DATA_PRACTICE_LINK,exact:true}).press('Enter');
      }
      await expect(reader).toHaveURL(exampleUrl);
      const catalog=reader.getByRole('region',{name:'تجارب Python لعقود البيانات والإعداد (23)'});
      const links=catalog.locator('a[data-python-data-practice]');
      await expect(links).toHaveCount(23);
      for(const [index,item] of PYTHON_DATA_PRACTICE_CANDIDATES.entries()){
        const link=links.nth(index),folder=root+'/course/topics/'+item.slug;
        await expect(link).toHaveAttribute('href','../course/topics/'+item.slug+'/lesson.html#'+item.anchor);
        expect(existsSync(folder+'/labs/'+item.filename)).toBe(false);
        expect(existsSync(folder+'/examples/'+item.filename)).toBe(false);
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(folder+'/lesson.html').href+'#'+item.anchor);
        const heading=reader.locator('#'+item.anchor);
        await expect(heading).toBeFocused();
        await expect(heading.locator('..').locator('.code-header .code-lang')).toContainText(item.filename);
        await reader.goBack();
        await expect(reader).toHaveURL(exampleUrl);
      }
      const back=catalog.getByRole('link',{name:'ارجع لاختيار تجارب Python لعقود البيانات في الحزمة'});
      await expect(back).toHaveCount(kind==='materials'?1:0);
      if(kind==='materials'){
        await back.press('Enter');
        await expect(reader).toHaveURL(indexUrl+'#'+PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID);
        await expect(reader.locator('#'+PYTHON_DATA_PRACTICE_ARCHIVE_ENTRY_ID)).toBeFocused();
      }
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
