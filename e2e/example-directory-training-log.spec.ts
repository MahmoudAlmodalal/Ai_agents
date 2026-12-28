import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {LOCAL_LAB_LOG,LOCAL_LAB_LOG_FILENAME} from '../src/data/localLabs';
import {LOCAL_LAB_LOG_RESOURCE} from '../src/data/sharedTrainingResources';
import {EXAMPLE_DIRECTORY_LOG_ID} from '../src/lib/exampleDirectory';
import {NODE_PRACTICE_ID,NODE_PRACTICE_TITLE,NODE_PRACTICE_CANDIDATES} from '../src/lib/nodePracticeExamples';

const route='/learn/examples';
const groupHref=route+'#'+NODE_PRACTICE_ID;
const headingName='جهّز سجل التدريب قبل تشغيل المثال';
for(const javaScriptEnabled of [true,false]){
  test('example group opens an exact blank training log before running anything scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();let downloads=0;page.on('download',()=>downloads++);
      await page.goto(groupHref);
      const group=page.getByRole('region',{name:NODE_PRACTICE_TITLE+' ('+NODE_PRACTICE_CANDIDATES.length+')'});
      const shortcut=group.getByRole('link',{name:'جهّز سجل التدريب · '+NODE_PRACTICE_TITLE});
      await expect(shortcut).toHaveAttribute('href','#'+EXAMPLE_DIRECTORY_LOG_ID);
      expect((await shortcut.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await shortcut.press('Enter');
      await expect(page).toHaveURL(route+'#'+EXAMPLE_DIRECTORY_LOG_ID);
      const guide=page.getByRole('region',{name:headingName});
      await expect(guide.getByRole('heading')).toBeFocused();
      await expect(guide).toContainText('أبقِ الحالة «لم يُنفّذ»');
      await expect(guide).toContainText('سجل التدريب مستقل عن تقرير مشروعك الحقيقي');
      const link=guide.getByRole('link',{name:/نزّل سجل التدريب الفارغ/});
      await expect(link).toHaveAttribute('download',LOCAL_LAB_LOG_FILENAME);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
      await context.setOffline(true);
      const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
      expect(file.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
      expect(readFileSync(await file.path(),'utf8')).toBe(LOCAL_LAB_LOG);
      expect(downloads).toBe(1);
      expect(await page.evaluate(()=>JSON.stringify({...localStorage}))).toBe(before);
      await expect(page).toHaveURL(route+'#'+EXAMPLE_DIRECTORY_LOG_ID);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.goBack();
      await expect(page).toHaveURL(groupHref);
      await expect(group.locator('#'+NODE_PRACTICE_ID)).toBeVisible();
    }finally{await context.close();}
  });
}
test('both extracted example indices open the shared blank log directly, without network or a new file',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [archive]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await archive.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const logPath=root+'/'+LOCAL_LAB_LOG_RESOURCE.path;
      expect(readFileSync(logPath,'utf8')).toBe(LOCAL_LAB_LOG);
      const index=pathToFileURL(root+'/resources/examples.html').href;
      await reader.goto(index+'#'+NODE_PRACTICE_ID);
      const group=reader.getByRole('region',{name:NODE_PRACTICE_TITLE+' ('+NODE_PRACTICE_CANDIDATES.length+')'});
      await group.getByRole('link',{name:'جهّز سجل التدريب · '+NODE_PRACTICE_TITLE}).press('Enter');
      await expect(reader).toHaveURL(index+'#'+EXAMPLE_DIRECTORY_LOG_ID);
      const guide=reader.getByRole('region',{name:headingName});
      await expect(guide.getByRole('heading')).toBeFocused();
      await expect(guide).toContainText('خارج ملفات الحزمة؛ هذا القالب الأصلي فارغ');
      const link=guide.getByRole('link',{name:/افتح سجل التدريب الفارغ المرفق/});
      await expect(link).toHaveAttribute('href','./local-labs/'+LOCAL_LAB_LOG_FILENAME);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reader.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(logPath).href);
      await expect(reader.locator('body')).toContainText('حالة التنفيذ: لم يُنفّذ');
      await reader.goBack();
      await expect(reader).toHaveURL(index+'#'+EXAMPLE_DIRECTORY_LOG_ID);
      expect(readFileSync(logPath,'utf8')).toBe(LOCAL_LAB_LOG);
      await reader.goBack();
      await expect(reader).toHaveURL(index+'#'+NODE_PRACTICE_ID);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
