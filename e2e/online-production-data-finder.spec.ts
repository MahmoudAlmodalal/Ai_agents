import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';

const route='/learn/training-files';
const files=[
  ['assignment-id-sample.csv','assignment_id,title\r\n00017,واجب المختبر\r\n17,واجب القراءة\r\n'],
  ['assignment-id-lf-sample.csv','assignment_id,title\n00017,واجب المختبر\n17,واجب القراءة\n'],
  ['assignment-multiline-sample.csv','assignment_id,note\r\nHW-21,"راجع المسودة, ثم أكمل\r\nالفقرة الثانية"\r\nHW-22,تمت المراجعة\r\n'],
] as const;
const anchor=(name:string)=>'release-csv-sample-'+name.replace(/\.csv$/,'');
const archivePath=(name:string)=>'resources/production-data/'+name;

for(const javaScriptEnabled of [true,false]){
  test('native CSV directory entries target the exact sample without an automatic download scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(route);
      await expect(page.locator('li[data-training-kind]')).toHaveCount(77);
      await expect(page.locator('[data-supplemental-training-path]')).toHaveCount(3);
      const section=page.getByRole('region',{name:/عينات بيانات محاضرة 18/});
      await expect(section.locator('[data-production-data-path]')).toHaveCount(3);
      await expect(section).toContainText('ليست كودًا أو مختبرات جديدة');
      for(const [name,content] of files){
        const link=section.getByRole('link',{name:'افتح خيار تنزيل عينة البيانات: '+name,exact:true});
        const href='/learn/production/18#'+anchor(name);
        await expect(link).toHaveAttribute('href',href);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const previous=downloads;
        await link.press('Enter');
        await expect(page).toHaveURL(href);
        const download=page.locator('#'+anchor(name));
        await expect(download).toBeVisible();
        await expect(download).toBeFocused();
        for(const details of await download.locator('xpath=ancestor::details').all()) await expect(details).toHaveAttribute('open','');
        await expect(download).toHaveAttribute('download',name);
        expect(downloads).toBe(previous);
        const [file]=await Promise.all([page.waitForEvent('download'),download.press('Enter')]);
        expect(file.suggestedFilename()).toBe(name);
        expect(readFileSync(await file.path(),'utf8')).toBe(content);
        expect(downloads).toBe(previous+1);
        await page.goBack();
        await expect(page).toHaveURL(route);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
    }finally{await context.close();}
  });
}

test('CSV filename and archive path search preserve the result on Back, distinct from code or worksheet',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  const field=search.getByRole('searchbox');
  const results=search.locator('a[data-file-result]');
  await field.fill('assignment');
  await expect(results).toHaveCount(3);
  await expect(search.getByRole('status')).toContainText('من عينات بيانات محاضرة 18');
  for(const [name] of files){
    await field.fill('«'+name.toUpperCase()+'»،');
    await expect(results).toHaveCount(1);
    await expect(results.first()).toHaveAttribute('href','/learn/production/18#'+anchor(name));
    await expect(search).toContainText('عينة بيانات اصطناعية، مش كود أو اختبار مشروع');
    await field.press('Enter');
    await expect(results.first()).toBeFocused();
    await expect(page).toHaveURL(route);
    expect(downloads).toBe(0);
  }
  const name=files[2][0],query=archivePath(name);
  await field.fill(query);
  await expect(results).toHaveCount(1);
  await expect(search.getByRole('status')).toContainText('مطابقة مسار داخل الحزمة');
  await expect(search.locator('[data-extracted-path]')).toHaveText(query);
  await expect(search.locator('details')).toHaveAttribute('open','');
  await field.press('Enter');
  await results.first().press('Enter');
  await expect(page).toHaveURL('/learn/production/18#'+anchor(name));
  await expect(page.locator('#'+anchor(name))).toBeFocused();
  expect(downloads).toBe(0);
  await page.goBack();
  await expect(page).toHaveURL(route);
  await expect(field).toHaveValue(query);
  await expect(results.first()).toBeFocused();
  await expect(search.locator('details')).toHaveAttribute('open','');
  await results.first().press('Escape');
  await expect(field).toBeFocused();
  await field.press('Escape');
  await expect(field).toHaveValue('');
  for(const input of ['/tmp/'+name,'https://foreign.invalid/'+name,'resources/production-data/absent.csv']){
    await field.fill(input);
    await expect(results).toHaveCount(0);
    await field.press('Enter');
    await expect(field).toBeFocused();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  expect(downloads).toBe(0);
});
