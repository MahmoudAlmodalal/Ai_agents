import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {NODE_PRACTICE_CANDIDATES,NODE_PRACTICE_ID,NODE_PRACTICE_LINK,NODE_PRACTICE_TITLE} from '../src/lib/nodePracticeExamples';

const examplePath='/learn/examples#'+NODE_PRACTICE_ID;
const rootPath='/learn#learn-lab-runtime-node';
for(const javaScriptEnabled of [true,false]){
  test('Node practice clearly distinguishes built-in, loopback and Playwright environments scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(rootPath);
      const runtime=page.getByRole('region',{name:'Node.js (6)'});
      await expect(runtime.getByRole('listitem')).toHaveCount(6);
      await expect(page.getByRole('region',{name:'مختبرات برمجية للتشغيل المحلي (56)'}).getByRole('listitem')).toHaveCount(56);
      await runtime.getByRole('link',{name:NODE_PRACTICE_LINK,exact:true}).press('Enter');
      await expect(page).toHaveURL(examplePath);
      const catalog=page.getByRole('region',{name:NODE_PRACTICE_TITLE+' (17)'});
      const links=catalog.locator('a[data-node-practice]');
      await expect(links).toHaveCount(17);
      await expect(catalog.getByRole('heading',{level:2})).toBeFocused();
      await expect(catalog).toContainText('لا ملفات تنزيل مستقلة');
      await expect(catalog).toContainText('التثبيت الأول يحتاج إنترنت');
      await expect(catalog.locator('a[data-node-practice="frontend-backend-integration#integration-session-switch-proof"]').locator('..')).toContainText('لا مصادقة أو HTTP أو متصفح فعلي');
      for(const [index,item] of NODE_PRACTICE_CANDIDATES.entries()){
        const link=links.nth(index),href='/learn/'+item.slug+'#'+item.anchor;
        await expect(link).toHaveAttribute('href',href);
        await expect(link.locator('..').locator('bdi[dir="ltr"]').first()).toHaveText(item.runtime);
        await expect(link.locator('..').locator('bdi[dir="ltr"]').last()).toHaveText(item.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        const heading=page.locator('#'+item.anchor);
        await expect(heading).toBeFocused();
        await expect(heading.locator('..').locator('.code-header .code-lang')).toContainText(item.filename);
        await expect(heading.locator('..').locator('a[download="'+item.filename+'"]')).toHaveCount(0);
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
test('seventeen Node practice links stay local and copy-only in both extracted archives',async({page,browser},testInfo)=>{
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
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      expect(manifest.includedStandaloneNodeLabs).toHaveLength(6);
      const url=pathToFileURL(root+'/resources/examples.html').href+'#'+NODE_PRACTICE_ID;
      if(kind==='materials'){
        await reader.goto(pathToFileURL(root+'/index.html').href+'#archive-lab-runtime-node');
        const group=reader.getByRole('region',{name:'Node.js (6)'});
        await expect(group.getByRole('listitem')).toHaveCount(6);
        await group.getByRole('link',{name:NODE_PRACTICE_LINK,exact:true}).press('Enter');
      }else{
        expect(existsSync(root+'/index.html')).toBe(false);
        await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
        await reader.getByRole('link',{name:NODE_PRACTICE_LINK,exact:true}).press('Enter');
      }
      await expect(reader).toHaveURL(url);
      const catalog=reader.getByRole('region',{name:NODE_PRACTICE_TITLE+' (17)'});
      const links=catalog.locator('a[data-node-practice]');
      await expect(links).toHaveCount(17);
      await expect(reader.locator('#'+NODE_PRACTICE_ID)).toBeInViewport();
      await expect(catalog.locator('a[data-node-practice="frontend-backend-integration#integration-session-switch-proof"]').locator('..')).toContainText('لا مصادقة أو HTTP أو متصفح فعلي');
      for(const [index,item] of NODE_PRACTICE_CANDIDATES.entries()){
        const link=links.nth(index),folder=root+'/course/topics/'+item.slug;
        await expect(link).toHaveAttribute('href','../course/topics/'+item.slug+'/lesson.html#'+item.anchor);
        await expect(link.locator('..').locator('bdi[dir="ltr"]').first()).toHaveText(item.runtime);
        await expect(link.locator('..').locator('bdi[dir="ltr"]').last()).toHaveText(item.filename);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        expect(existsSync(folder+'/labs/'+item.filename)).toBe(false);
        expect(existsSync(folder+'/examples/'+item.filename)).toBe(false);
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(folder+'/lesson.html').href+'#'+item.anchor);
        const heading=reader.locator('#'+item.anchor);
        await expect(heading).toBeFocused();
        await expect(heading.locator('..').locator('.code-header .code-lang')).toContainText(item.filename);
        await reader.goBack();await expect(reader).toHaveURL(url);
      }
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const back=catalog.getByRole('link',{name:'ارجع لاختيار تجارب Node.js في الحزمة'});
      await expect(back).toHaveCount(kind==='materials'?1:0);
      if(kind==='materials'){
        await back.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root+'/index.html').href+'#archive-node-practice-entry');
        await expect(reader.locator('#archive-node-practice-entry')).toBeFocused();
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
