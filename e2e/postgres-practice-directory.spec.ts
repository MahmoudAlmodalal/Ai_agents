import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {POSTGRES_PRACTICE_CANDIDATES,POSTGRES_PRACTICE_ID,POSTGRES_PRACTICE_LINK} from '../src/lib/postgresPracticeExamples';

const examplePath='/learn/examples#'+POSTGRES_PRACTICE_ID;
const rootPath='/learn#learn-lab-runtime-node';

for(const javaScriptEnabled of [true,false]){
  test('PostgreSQL optional practice navigation reaches all exact copy-only examples (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(rootPath);
      const runtime=page.getByRole('region',{name:'Node.js (6)'});
      await expect(runtime.getByRole('listitem')).toHaveCount(6);
      await expect(page.getByRole('region',{name:'مختبرات برمجية للتشغيل المحلي (56)'}).getByRole('listitem')).toHaveCount(56);
      await runtime.getByRole('link',{name:POSTGRES_PRACTICE_LINK,exact:true}).press('Enter');
      await expect(page).toHaveURL(examplePath);
      const catalog=page.getByRole('region',{name:'تجارب PostgreSQL المضمّنة (3)'});
      const links=catalog.locator('a[data-postgres-practice]');
      await expect(links).toHaveCount(3);
      await expect(catalog.getByRole('heading')).toBeFocused();
      await expect(catalog.getByRole('heading')).toBeInViewport();
      await expect(catalog).toContainText('لا يوجد ملف تنزيل مستقل لهذه الأمثلة');
      await expect(catalog).toContainText('التثبيت الأول يحتاج إنترنت');
      for(const [index,item] of POSTGRES_PRACTICE_CANDIDATES.entries()){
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
      await catalog.getByRole('link',{name:'ارجع لفحص بيئة Node.js'}).press('Enter');
      await expect(page).toHaveURL(rootPath);
      await expect(page.locator('#learn-lab-runtime-node')).toBeFocused();
    }finally{await context.close();}
  });
}

test('three PostgreSQL practice shortcuts remain local and copy-only in both extracted archives',async({page,browser},testInfo)=>{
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
      const url=pathToFileURL(root+'/resources/examples.html').href+'#'+POSTGRES_PRACTICE_ID;
      if(kind==='materials'){
        await reader.goto(pathToFileURL(root+'/index.html').href+'#archive-lab-runtime-node');
        const group=reader.getByRole('region',{name:'Node.js (6)'});
        await expect(group.getByRole('listitem')).toHaveCount(6);
        await group.getByRole('link',{name:POSTGRES_PRACTICE_LINK,exact:true}).press('Enter');
      }else{
        expect(existsSync(root+'/index.html')).toBe(false);
        await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
        await reader.getByRole('link',{name:POSTGRES_PRACTICE_LINK,exact:true}).press('Enter');
      }
      await expect(reader).toHaveURL(url);
      const catalog=reader.getByRole('region',{name:'تجارب PostgreSQL المضمّنة (3)'});
      const links=catalog.locator('a[data-postgres-practice]');
      await expect(links).toHaveCount(3);
      await expect(reader.locator('#'+POSTGRES_PRACTICE_ID)).toBeInViewport();
      await expect(catalog).toContainText('لا يوجد ملف تنزيل مستقل لهذه الأمثلة');
      await expect(catalog).toContainText('التثبيت الأول يحتاج إنترنت');
      for(const [index,item] of POSTGRES_PRACTICE_CANDIDATES.entries()){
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
      const back=catalog.getByRole('link',{name:'ارجع لاختيار بيئة المختبر'});
      await expect(back).toHaveCount(kind==='materials'?1:0);
      if(kind==='materials'){
        await back.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root+'/index.html').href+'#archive-local-labs');
        await expect(reader.locator('#archive-local-labs')).toBeFocused();
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
