import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync,readdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {BROWSER_PRACTICE_CANDIDATES,BROWSER_PRACTICE_ID,BROWSER_PRACTICE_LINK,BROWSER_PRACTICE_PURPOSE_INDEX} from '../src/lib/browserPracticeExamples';

const examplePath='/learn/examples#'+BROWSER_PRACTICE_ID;
const rootPath='/learn#learn-lab-runtime-browser';
const purposes=[
  {key:'access',label:'الوصول والكيبورد وحالات الأزرار',count:9},
  {key:'forms',label:'النماذج والبيانات وحدود الاختيار',count:11},
  {key:'layout',label:'التصميم والتجاوب وقياسات العرض',count:7},
] as const;
const ordered=purposes.flatMap(purpose=>BROWSER_PRACTICE_CANDIDATES.filter(item=>item.purpose===purpose.key));
async function checkPurposeIndex(page:import('@playwright/test').Page){
  const index=page.getByRole('navigation',{name:'اختَر هدف تجربة المتصفح'});
  await expect(index.getByRole('link')).toHaveCount(3);
  for(const purpose of purposes){
    const target='browser-practice-purpose-'+purpose.key;
    const link=index.getByRole('link',{name:purpose.label+' ('+purpose.count+')',exact:true});
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await link.press('Enter');
    const heading=page.locator('#'+target);
    await expect(heading).toBeFocused();
    const section=page.getByRole('region',{name:purpose.label+' ('+purpose.count+')',exact:true});
    const cards=section.locator('a[data-browser-practice]');
    await expect(cards).toHaveCount(purpose.count);
    expect(await cards.evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-browser-practice')))).toEqual(BROWSER_PRACTICE_CANDIDATES.filter(item=>item.purpose===purpose.key).map(item=>item.slug+'#'+item.anchor));
    await section.getByRole('link',{name:'ارجع لأهداف تجارب المتصفح · '+purpose.label,exact:true}).press('Enter');
    await expect(page.locator('#'+BROWSER_PRACTICE_PURPOSE_INDEX)).toBeFocused();
  }
}


for(const javaScriptEnabled of [true,false]){
  test('Browser optional practice navigation reaches all exact copy-only examples (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(rootPath);
      const runtime=page.getByRole('region',{name:'Browser / HTML (9)'});
      await expect(runtime.getByRole('listitem')).toHaveCount(9);
      await expect(page.getByRole('region',{name:'مختبرات برمجية للتشغيل المحلي (56)'}).getByRole('listitem')).toHaveCount(56);
      await runtime.getByRole('link',{name:BROWSER_PRACTICE_LINK,exact:true}).press('Enter');
      await expect(page).toHaveURL(examplePath);
      const catalog=page.getByRole('region',{name:'تجارب إضافية لفحص الواجهة في المتصفح (27)'});
      const links=catalog.locator('a[data-browser-practice]');
      await expect(links).toHaveCount(27);
      await expect(catalog.getByRole('heading',{level:2})).toBeFocused();
      await expect(catalog.getByRole('heading',{level:2})).toBeInViewport();
      await expect(catalog).toContainText('لا ملفات تنزيل مستقلة');
      await expect(catalog).toContainText('لا تحتاج Node.js أو خادمًا');
      const status=links.filter({hasText:'هل رسالة حالة الحفظ الظاهرة هي نفسها وصف الزر في شجرة الوصول؟'});
      await expect(status.locator('..')).toContainText('لا حفظ حقيقي أو API أو إعلان قارئ شاشة فعلي');
      await expect(status.locator('..').locator('bdi').first()).toHaveText('HTML + JS');
      await checkPurposeIndex(page);
      await page.goto(examplePath);
      for(const [index,item] of ordered.entries()){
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
        await expect(heading.locator('..').locator('pre code')).toContainText('<!doctype html>');
        await page.goBack();
        await expect(page).toHaveURL(examplePath);
      }
      expect(downloads).toBe(0);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await catalog.getByRole('link',{name:'ارجع لفحص بيئة المتصفح'}).press('Enter');
      await expect(page).toHaveURL(rootPath);
      await expect(page.locator('#learn-lab-runtime-browser')).toBeFocused();
    }finally{await context.close();}
  });
}

test('twenty-seven browser practice shortcuts remain local and copy-only in both extracted archives',async({page,browser},testInfo)=>{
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
      expect(manifest.includedStandaloneBrowserLabs).toHaveLength(9);
      const url=pathToFileURL(root+'/resources/examples.html').href+'#'+BROWSER_PRACTICE_ID;
      if(kind==='materials'){
        await reader.goto(pathToFileURL(root+'/index.html').href+'#archive-lab-runtime-browser');
        const group=reader.getByRole('region',{name:'Browser / HTML (9)'});
        await expect(group.getByRole('listitem')).toHaveCount(9);
        await group.getByRole('link',{name:BROWSER_PRACTICE_LINK,exact:true}).press('Enter');
      }else{
        expect(existsSync(root+'/index.html')).toBe(false);
        await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
        await reader.getByRole('link',{name:BROWSER_PRACTICE_LINK,exact:true}).press('Enter');
      }
      await expect(reader).toHaveURL(url);
      const catalog=reader.getByRole('region',{name:'تجارب إضافية لفحص الواجهة في المتصفح (27)'});
      const links=catalog.locator('a[data-browser-practice]');
      await expect(links).toHaveCount(27);
      await expect(reader.locator('#'+BROWSER_PRACTICE_ID)).toBeInViewport();
      await expect(catalog).toContainText('لا ملفات تنزيل مستقلة');
      await expect(catalog).toContainText('لا تحتاج Node.js أو خادمًا');
      const status=links.filter({hasText:'هل رسالة حالة الحفظ الظاهرة هي نفسها وصف الزر في شجرة الوصول؟'});
      await expect(status.locator('..')).toContainText('لا حفظ حقيقي أو API أو إعلان قارئ شاشة فعلي');
      await expect(status.locator('..').locator('bdi').first()).toHaveText('HTML + JS');
      await checkPurposeIndex(reader);
      await reader.goto(url);
      for(const [index,item] of ordered.entries()){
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
      const back=catalog.getByRole('link',{name:'ارجع لاختيار تجارب الواجهة في الحزمة'});
      await expect(back).toHaveCount(kind==='materials'?1:0);
      if(kind==='materials'){
        await back.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root+'/index.html').href+'#archive-browser-practice-entry');
        await expect(reader.locator('#archive-browser-practice-entry')).toBeFocused();
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
