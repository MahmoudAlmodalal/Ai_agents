import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync,readdirSync,mkdirSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {dirname,join} from 'node:path';
import {buildCourseMaterialsExportFiles} from '../src/lib/learningExport';
import {getAllTopics} from '../src/lib/topicRegistry';
import {FRAMEWORK_PRACTICE_CANDIDATES,FRAMEWORK_PRACTICE_ID,FRAMEWORK_PRACTICE_LINK} from '../src/lib/frameworkPracticeExamples';

const examplePath='/learn/examples#'+FRAMEWORK_PRACTICE_ID;
const rootPath='/learn#learn-lab-runtime-framework';

for(const javaScriptEnabled of [true,false]){
  test('framework optional practice navigation reaches all exact copy-only examples (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(rootPath);
      const runtime=page.getByRole('region',{name:'Python frameworks (3)'});
      await expect(runtime.getByRole('listitem')).toHaveCount(3);
      await expect(runtime).toContainText('23 تجارب إضافية من الشرح');
      await expect(page.getByRole('region',{name:'مختبرات برمجية للتشغيل المحلي (56)'}).getByRole('listitem')).toHaveCount(56);
      await runtime.getByRole('link',{name:FRAMEWORK_PRACTICE_LINK,exact:true}).press('Enter');
      await expect(page).toHaveURL(examplePath);
      const catalog=page.getByRole('region',{name:'تجارب إضافية في أطر Python (23)'});
      const links=catalog.locator('a[data-framework-practice]');
      await expect(links).toHaveCount(23);
      await expect(catalog.getByRole('heading',{level:2})).toBeFocused();
      await expect(catalog.getByRole('heading',{level:2})).toBeInViewport();
      await expect(catalog).toContainText('لا يوجد ملف تنزيل مستقل لهذه الأمثلة');
      for(const [index,item] of FRAMEWORK_PRACTICE_CANDIDATES.entries()){
        const link=links.nth(index),href='/learn/'+item.slug+'#'+item.anchor;
        await expect(link).toHaveAttribute('href',href);
        await expect(link.locator('..').locator('bdi[dir="ltr"]').last()).toHaveText(item.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        const heading=page.locator('#'+item.anchor);
        await expect(heading).toBeFocused();
        await expect(heading.locator('..').locator('.code-header .code-lang')).toContainText(item.filename);
        await expect(heading.locator('..').locator('a[download="'+item.filename+'"]')).toHaveCount(0);
        await expect(heading.locator('..').locator('a[download="local-lab-evidence.md"]')).toHaveCount(1);
        await page.goBack();
        await expect(page).toHaveURL(examplePath);
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await catalog.getByRole('link',{name:'ارجع لفحص بيئة Python frameworks'}).press('Enter');
      await expect(page).toHaveURL(rootPath);
      await expect(page.locator('#learn-lab-runtime-framework')).toBeFocused();
    }finally{await context.close();}
  });
}

test('twenty-three framework practice shortcuts remain local and copy-only in both extracted archives',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const network:string[]=[];reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      expect(manifest.includedStandaloneFrameworkLabs).toHaveLength(3);
      const url=pathToFileURL(root+'/resources/examples.html').href+'#'+FRAMEWORK_PRACTICE_ID;
      if(kind==='materials'){
        await reader.goto(pathToFileURL(root+'/index.html').href+'#archive-lab-runtime-framework');
        const group=reader.getByRole('region',{name:'Python frameworks (3)'});
        await expect(group.getByRole('listitem')).toHaveCount(3);
        await expect(group).toContainText('23 تجارب إضافية من الشرح');
        await group.getByRole('link',{name:FRAMEWORK_PRACTICE_LINK,exact:true}).press('Enter');
      }else{
        expect(existsSync(root+'/index.html')).toBe(false);
        await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
        await reader.getByRole('link',{name:FRAMEWORK_PRACTICE_LINK,exact:true}).press('Enter');
      }
      await expect(reader).toHaveURL(url);
      const catalog=reader.getByRole('region',{name:'تجارب إضافية في أطر Python (23)'});
      const links=catalog.locator('a[data-framework-practice]');
      await expect(links).toHaveCount(23);
      await expect(reader.locator('#'+FRAMEWORK_PRACTICE_ID)).toBeInViewport();
      await expect(catalog).toContainText('لا يوجد ملف تنزيل مستقل لهذه الأمثلة');
      for(const [index,item] of FRAMEWORK_PRACTICE_CANDIDATES.entries()){
        const link=links.nth(index);
        await expect(link).toHaveAttribute('href','../course/topics/'+item.slug+'/lesson.html#'+item.anchor);
        await expect(link.locator('..').locator('bdi[dir="ltr"]').last()).toHaveText(item.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const folder=root+'/course/topics/'+item.slug;
        expect(existsSync(folder+'/labs/'+item.filename)).toBe(false);
        if(existsSync(folder+'/labs'))expect(readdirSync(folder+'/labs')).not.toContain(item.filename);
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(folder+'/lesson.html').href+'#'+item.anchor);
        const heading=reader.locator('#'+item.anchor);
        await expect(heading).toBeFocused();
        await expect(heading.locator('..').locator('.code-header .code-lang')).toContainText(item.filename);
        await reader.goBack();
        await expect(reader).toHaveURL(url);
      }
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await expect(catalog.getByRole('link',{name:'ارجع لفحص بيئة Python frameworks'})).toHaveCount(kind==='materials'?1:0);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});


test('an auth-only materials bundle offers its exact optional framework practice and a working return without a core framework group',async({browser},testInfo)=>{
  const auth=getAllTopics().find(topic=>topic.slug==='auth-permissions')!;
  const files=buildCourseMaterialsExportFiles('2026-12-27T18:00:00Z',[auth],[],[],[]);
  const root=testInfo.outputPath('auth-only-materials');
  for(const file of files){
    const path=join(root,file.path);
    mkdirSync(dirname(path),{recursive:true});
    writeFileSync(path,file.contents);
  }
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    const network:string[]=[];page.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    const indexUrl=pathToFileURL(join(root,'index.html')).href;
    const examplesUrl=pathToFileURL(join(root,'resources/examples.html')).href+'#'+FRAMEWORK_PRACTICE_ID;
    await page.goto(indexUrl);
    await expect(page.locator('#archive-lab-runtime-framework')).toHaveCount(0);
    const entry=page.getByRole('link',{name:FRAMEWORK_PRACTICE_LINK,exact:true});
    await expect(entry).toHaveAttribute('id','archive-framework-practice-entry');
    await expect(entry.locator('..')).toContainText('1 تجربة إضافية من الشرح');
    expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await entry.press('Enter');
    await expect(page).toHaveURL(examplesUrl);
    const group=page.getByRole('region',{name:'تجارب إضافية في أطر Python (1)'});
    const nav=group.getByRole('navigation',{name:'اختَر إطار Python للتجربة',exact:true});
    await expect(nav.getByRole('link')).toHaveCount(1);
    await expect(nav.getByRole('link')).toHaveAttribute('href','#framework-practice-purpose-fastapi');
    await expect(page.locator('#framework-practice-purpose-django')).toHaveCount(0);
    await nav.getByRole('link').press('Enter');
    await expect(page.locator('#framework-practice-purpose-fastapi')).toBeFocused();
    await group.getByRole('link',{name:'ارجع لاختيار إطار Python للتجربة · FastAPI · عقود المدخلات والموارد والصلاحيات',exact:true}).press('Enter');
    await expect(nav).toBeFocused();
    await page.goto(examplesUrl);
    const item=group.locator('a[data-framework-practice]');
    await expect(item).toHaveCount(1);
    await expect(item).toHaveAttribute('href','../course/topics/auth-permissions/lesson.html#auth-action-scope-proof');
    await item.press('Enter');
    const heading=page.locator('#auth-action-scope-proof');
    await expect(heading).toBeFocused();
    await expect(heading.locator('..').locator('.code-header .code-lang')).toContainText('auth_action_scope_lab.py');
    expect(existsSync(join(root,'course/topics/auth-permissions/labs/auth_action_scope_lab.py'))).toBe(false);
    await page.goBack();
    await expect(page).toHaveURL(examplesUrl);
    const back=group.getByRole('link',{name:'ارجع لاختيار تجارب أطر Python في الحزمة'});
    await back.press('Enter');
    await expect(page).toHaveURL(indexUrl+'#archive-framework-practice-entry');
    await expect(entry).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(network).toEqual([]);
  }finally{await context.close();}
});
