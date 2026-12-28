import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {BORROWHUB_ACCEPTANCE_PACK_RESOURCE as resource,scenarioAcceptancePack} from '../src/app/borrowhub/scenarioDraft';
import {ACCEPTANCE_SCENARIOS} from '../src/app/borrowhub/scenarioLab';
import {trainingFileEntryId} from '../src/lib/trainingFileIndex';

const expected=scenarioAcceptancePack(ACCEPTANCE_SCENARIOS);
for(const javaScriptEnabled of [true,false]){
  test('case study file is distinct, reachable and downloadable, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/training-files');
      await expect(page.locator('[data-training-kind]')).toHaveCount(77);
      const section=page.getByRole('region',{name:'مسودات قبول BorrowHub (ملف واحد)'});
      const card=section.locator('[data-case-study-training-path]');
      const link=card.locator('#'+trainingFileEntryId(resource.path));
      await expect(link).toHaveAttribute('href',resource.href);
      await expect(link).not.toHaveAttribute('download');
      await expect(link).toHaveAccessibleDescription(/غير منفذة.*صفحة BorrowHub التفاعلية مش مرفقة/);
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const details=card.locator('summary');
      await details.press('Enter');
      await expect(card.locator('[data-extracted-path]')).toHaveText(resource.path);
      let downloads=0;page.on('download',()=>downloads++);
      if(javaScriptEnabled){
        const field=page.getByRole('searchbox',{name:'ابحث باسم ملف التدريب'});
        for(const query of [resource.filename,resource.path]){
          await field.fill(query);
          const result=page.locator('a[data-file-result="'+resource.path+'"]');
          await expect(result).toHaveCount(1);
          await expect(result).toHaveAccessibleDescription(/مسودات دراسة الحالة الأصلية، مش نتائج أو مختبر أساسي/);
          await field.press('Enter');await expect(result).toBeFocused();
          await result.press('Enter');
          await expect(page).toHaveURL(resource.href);
          await expect(page.locator('#borrowhub-acceptance-pack')).toBeInViewport();
          await page.goBack();
          await expect(field).toHaveValue(query);
          await expect(result).toBeFocused();
        }
      }
      await link.press('Enter');
      await expect(page).toHaveURL(resource.href);
      const pack=page.getByRole('complementary',{name:'ملف مسودات اختبار القبول المجمّع'});
      await expect(pack).toBeFocused();
      expect(downloads).toBe(0);
      await context.setOffline(true);
      const [file]=await Promise.all([page.waitForEvent('download'),pack.getByRole('link',{name:'نزّل كل مسودات اختبار القبول (ملف واحد)',exact:true}).press('Enter')]);
      expect(file.suggestedFilename()).toBe(resource.filename);
      expect(readFileSync((await file.path())!,'utf8')).toBe(expected);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted ZIPs expose the exact single original case-study file without counting it as a core lab',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      expect(readFileSync(root+'/'+resource.path,'utf8')).toBe(expected);
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.includedBorrowHubAcceptancePack).toEqual({filename:resource.filename,path:resource.path,scenarioCount:12,scope:'original-case-study-drafts-not-run',interactivePageIncluded:false});
      expect(readFileSync(root+'/README.md','utf8')).toContain(resource.path);
      await reader.goto(pathToFileURL(root+'/resources/training-files.html').href);
      await expect(reader.locator('[data-training-kind]')).toHaveCount(77);
      const card=reader.locator('[data-case-study-training-path="'+resource.path+'"]'),link=card.locator('a');
      await expect(link).toHaveAttribute('href','../'+resource.path);
      await expect(link).toHaveAccessibleDescription(/ليست نتائج تنفيذ أو اختيارات الطالب.*صفحة الحالة التفاعلية نفسها ليست مرفقة/);
      await expect(card.locator('a')).toHaveCount(1);
      await reader.evaluate(()=>document.documentElement.style.fontSize='32px');
      await card.locator('summary').press('Enter');
      await expect(card.locator('[data-extracted-path]')).toHaveText(resource.path);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await link.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/'+resource.path).href);
      await expect(reader.locator('body')).toContainText('مسودات اختبارات قبول BorrowHub');
      await expect(reader.locator('body')).toContainText('الحالة: لم يُنفّذ');
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});
