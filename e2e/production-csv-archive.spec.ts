import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';

const names=['assignment-id-sample.csv','assignment-id-lf-sample.csv','assignment-multiline-sample.csv'];
const path='resources/production-data/csv-comparison.html';
const title='عينات بيانات CSV للمحاضرة 18';
const digest=(data:Buffer)=>createHash('sha256').update(data).digest('hex');

test('actual live CSV downloads match all three local files in both independent extracted course ZIPs',async({page,browser},testInfo)=>{
  await page.goto('/learn/production/18#release-csv-id-preview');
  const summary=page.locator('#release-csv-id-preview');
  await expect(summary.locator('..')).toHaveAttribute('open','');
  const multiline=summary.locator('..').getByText('الملاحظة فيها فاصلة وسطر جديد. قديش عدد السجلات؟',{exact:true});
  await multiline.press('Enter');
  const live:Record<string,Buffer>={};
  for(const name of names){
    const link=page.locator('a[download="'+name+'"]');
    const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
    expect(file.suggestedFilename()).toBe(name);
    live[name]=readFileSync(await file.path());
  }
  expect(live[names[0]].toString('utf8')).toBe('assignment_id,title\r\n00017,واجب المختبر\r\n17,واجب القراءة\r\n');
  expect(live[names[1]].toString('utf8')).toBe(live[names[0]].toString('utf8').replaceAll('\r\n','\n'));
  expect(digest(live[names[0]])).not.toBe(digest(live[names[1]]));
  expect(live[names[2]].toString('utf8')).toBe('assignment_id,note\r\nHW-21,"راجع المسودة, ثم أكمل\r\nالفقرة الثانية"\r\nHW-22,تمت المراجعة\r\n');

  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [zip]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await zip.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.includedProductionCsvSamples.map((x:{filename:string})=>x.filename)).toEqual(names);
      expect(manifest.productionCsvGuide).toEqual({path,scope:'synthetic-data-inputs-not-learner-evidence'});
      expect(manifest.trainingFileIndex.entries).toBe(77);
      expect(manifest.includedProductionSupplementLabs).toHaveLength(7);
      expect(manifest.includedProductionWorksheets).toHaveLength(7);

      const guide=pathToFileURL(root+'/'+path).href;
      await reader.goto(pathToFileURL(root+'/resources/training-files.html').href);
      const entry=reader.getByRole('link',{name:'افتح '+title,exact:true});
      expect((await entry.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await entry.press('Enter');
      await expect(reader).toHaveURL(guide);
      await expect(reader.getByRole('heading',{name:title,level:1})).toBeVisible();
      await expect(reader.locator('script,form,iframe')).toHaveCount(0);
      expect(await reader.locator('a[href^="../../index.html"]').count()).toBe(kind==='materials'?1:0);
      await expect(reader.getByText(/برنامج الجداول المطلوب وملف مشروعك لم يُفحصا هنا/)).toBeVisible();
      for(const name of names){
        const archiveFile=root+'/resources/production-data/'+name;
        expect(existsSync(archiveFile)).toBe(true);
        expect(readFileSync(archiveFile)).toEqual(live[name]);
        const local=reader.getByRole('link',{name:'افتح عينة البيانات المرفقة: '+name,exact:true});
        await expect(local).toHaveAttribute('href','./'+name);
        await local.focus();await expect(local).toBeFocused();
        expect((await local.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const [copy]=await Promise.all([reader.waitForEvent('download'),local.press('Enter')]);
        expect(copy.suggestedFilename()).toBe(name);
        expect(readFileSync(await copy.path())).toEqual(live[name]);
      }

      const parse=spawnSync('python3',['-I','-c',`import csv,json,sys
from pathlib import Path
def rows(name):
    with (Path(sys.argv[1])/name).open(encoding="utf-8",newline="") as f:
        return list(csv.reader(f,strict=True))
print(json.dumps([rows(name) for name in sys.argv[2:]],ensure_ascii=False))`,root+'/resources/production-data',...names],{encoding:'utf8',timeout:5000});
      expect(parse.status,parse.stderr).toBe(0);
      const idRows=[['assignment_id','title'],['00017','واجب المختبر'],['17','واجب القراءة']];
      expect(JSON.parse(parse.stdout)).toEqual([idRows,idRows,[['assignment_id','note'],['HW-21','راجع المسودة, ثم أكمل\r\nالفقرة الثانية'],['HW-22','تمت المراجعة']]]);
      const worksheet=reader.getByRole('link',{name:/افتح قالب قرار الإصدار الفارغ/});
      await expect(worksheet).toHaveAttribute('href','../production-worksheets/release-checklist.md');
      const blank=readFileSync(root+'/resources/production-worksheets/release-checklist.md','utf8');
      expect(blank).toContain('إذا قارنت ملف CSV أصليًا بنسخة أخرى أو إعادة تصدير');
      expect(blank).toContain('إذا اشترط عقد CSV التمييز بين القيمة المجهولة والنص الفارغ');
      expect(blank).not.toMatch(/N-01|N-02|N-03|note_present/);
      const nullable=reader.getByRole('region',{name:'رجع نفس عدد السجلات، هل رجع نفس معنى الملاحظات؟',exact:true});
      await expect(nullable).toContainText('عدد السجلات يطابق المصدر، لكن عقد التصدير خالف الشرط');
      await expect(nullable).toContainText('فحص الملف نجح وشرط الاستعادة فشل');
      await expect(nullable).toContainText('لا توجد عينة تنزيل رابعة');
      const nullLab=nullable.getByRole('link',{name:'اقرأ مختبر Python للقيم المجهولة والفارغة',exact:true});
      expect((await nullLab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await nullLab.press('Enter');
      await expect(reader.locator('#python-csv-null-contract-proof')).toBeFocused();
      await reader.goBack();
      await expect(reader).toHaveURL(guide);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      for(const marker of ['00017','HW-21',digest(live[names[0]])])expect(blank).not.toContain(marker);
      await reader.getByRole('link',{name:'ارجع لمختبر المحاضرة 18 وقالبها',exact:true}).press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/resources/production-labs/read.html').href+'#read-production-lab-18');
      await expect(reader.locator('#read-production-lab-18')).toBeFocused();
      const article=reader.locator('#read-production-lab-18').locator('..');
      await article.getByRole('link',{name:'افتح '+title,exact:true}).press('Enter');
      await expect(reader).toHaveURL(guide);
      await reader.getByRole('link',{name:'اقرأ مختبر Python بعينته المختلفة المرفقة',exact:true}).press('Enter');
      await expect(reader.locator('#python-csv-roundtrip-proof')).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await reader.goBack();
      await expect(reader).toHaveURL(guide);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
