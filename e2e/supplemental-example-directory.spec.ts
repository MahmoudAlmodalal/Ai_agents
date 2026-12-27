import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {SUPPLEMENTAL_EXAMPLE_SOURCES,supplementalExampleSourcePath} from '../src/data/supplementalExampleSources';
import {TRAINING_FILE_INDEX_PATH,trainingFileEntryId,SUPPLEMENTAL_TRAINING_SECTION_ID} from '../src/lib/trainingFileIndex';

for(const javaScriptEnabled of [true,false]){
  test('native supplemental directory and return links (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto('/learn/training-files');
      await expect(page.locator('[data-training-kind]')).toHaveCount(77);
      await page.locator('a[href="#'+SUPPLEMENTAL_TRAINING_SECTION_ID+'"]').press('Enter');
      await expect(page.locator('#'+SUPPLEMENTAL_TRAINING_SECTION_ID)).toBeFocused();
      const section=page.locator('section[aria-labelledby="'+SUPPLEMENTAL_TRAINING_SECTION_ID+'"]');
      await expect(section.locator('[data-supplemental-training-path]')).toHaveCount(3);
      for(const example of SUPPLEMENTAL_EXAMPLE_SOURCES){
        const {slug,anchor,filename}=example,path=supplementalExampleSourcePath(example);
        const row=section.locator('[data-supplemental-training-path="'+path+'"]');
        const link=row.getByRole('link',{name:'افتح شرح المثال الإضافي: '+filename,exact:true});
        const summary=row.locator('summary');
        await expect(link).toHaveAttribute('id',trainingFileEntryId(path));
        expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await summary.press('Enter');
        await expect(row.locator('[data-extracted-path]')).toHaveText(path);
        await expect(row.locator('[data-extracted-path]')).toBeVisible();
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(page).toHaveURL('/learn/'+slug+'#'+anchor);
        await expect(page.locator('#'+anchor)).toBeFocused();
        await expect(page.getByRole('link',{name:'تنزيل مصدر المثال الإضافي: '+filename,exact:true})).toHaveAttribute('download',filename);
        expect(downloads).toBe(0);
        const back=page.getByRole('link',{name:'ارجع لمدخل المصدر الإضافي في الفهرس: '+filename,exact:true});
        await back.press('Enter');
        await expect(page).toHaveURL('/learn/training-files#'+trainingFileEntryId(path));
        await expect(link).toBeFocused();
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      if(javaScriptEnabled){
        const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
        const field=search.getByRole('searchbox');
        const example=SUPPLEMENTAL_EXAMPLE_SOURCES[0],path=supplementalExampleSourcePath(example);
        await field.fill(path);
        await expect(search.getByRole('status')).toContainText('من مصادر الأمثلة الإضافية');
        const result=search.getByRole('link',{name:'افتح شرح نتيجة البحث: '+example.filename,exact:true});
        await field.press('Enter');
        await expect(result).toBeFocused();
        await result.press('Enter');
        await expect(page).toHaveURL('/learn/'+example.slug+'#'+example.anchor);
        await page.goBack();
        await expect(result).toBeFocused();
        await expect(field).toHaveValue(path);
      }
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}
test('both extracted archives have a separate supplementary index with exact paths and native lesson round trips',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const external:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
    let downloads=0;reader.on('download',()=>downloads++);
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extraction=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extraction.status,extraction.stderr).toBe(0);
      const index=pathToFileURL(root+'/'+TRAINING_FILE_INDEX_PATH).href;
      await reader.goto(index);
      await expect(reader.locator('[data-training-kind]')).toHaveCount(77);
      await reader.locator('a[href="#'+SUPPLEMENTAL_TRAINING_SECTION_ID+'"]').press('Enter');
      await expect(reader.locator('#'+SUPPLEMENTAL_TRAINING_SECTION_ID)).toBeFocused();
      await expect(reader.locator('[data-supplemental-training-path]')).toHaveCount(3);
      for(const example of SUPPLEMENTAL_EXAMPLE_SOURCES){
        const {slug,anchor,filename}=example,path=supplementalExampleSourcePath(example);
        const row=reader.locator('[data-supplemental-training-path="'+path+'"]');
        await row.locator('summary').press('Enter');
        await expect(row.locator('[data-extracted-path]')).toHaveText(path);
        const link=row.getByRole('link',{name:'افتح شرح المثال الإضافي: '+filename,exact:true});
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href+'#'+anchor);
        await expect(reader.locator('#'+anchor)).toBeFocused();
        const source=await reader.locator('section[aria-labelledby="'+anchor+'"] pre code').textContent();
        expect(readFileSync(root+'/'+path,'utf8')).toBe(source);
        await reader.getByRole('link',{name:'ارجع لمدخل المصدر الإضافي في الفهرس: '+filename,exact:true}).press('Enter');
        await expect(reader).toHaveURL(index+'#'+trainingFileEntryId(path));
        await expect(link).toBeFocused();
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
    }
    expect(downloads).toBe(0);expect(external).toEqual([]);
  }finally{await context.close();}
});
