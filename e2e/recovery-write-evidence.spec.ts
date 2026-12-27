import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {PRODUCTION_WORKSHEET_TEXT} from '../src/data/productionWorksheets';

const route='/learn/production/19';
const field='إذا كانت الكتابة بعد الاستعادة شرطًا للتعافي:';
const markers=/R-81|R-82|R-83|R-84/;

for(const javaScriptEnabled of [true,false]){
  test('readback after restoration is not evidence for identifier allocation or new writes, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#incident-runbook-worksheet');
      const sheet=page.locator('#incident-runbook-worksheet');
      await expect(sheet).toBeFocused();
      if(javaScriptEnabled)await expect(sheet.locator('..')).toHaveAttribute('open','');
      else if(await sheet.locator('..').getAttribute('open')===null)await sheet.press('Enter');
      const link=sheet.locator('..').getByRole('link',{name:'راجع فحص إنشاء سجل جديد بعد الاستعادة',exact:true});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      let downloads=0;page.on('download',()=>downloads++);
      await link.press('Enter');
      await expect(page).toHaveURL(route+'#incident-restore-new-write');
      const summary=page.locator('#incident-restore-new-write');
      await expect(summary).toBeFocused();
      if(javaScriptEnabled)await expect(summary.locator('..')).toHaveAttribute('open','');
      else if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const example=page.getByRole('region',{name:'فحص القراءة لا يثبت جاهزية الكتابة بعد الاستعادة',exact:true});
      await expect(example).toBeVisible();
      const cases=example.locator('dl > div');
      await expect(cases).toHaveCount(3);
      await expect(cases.nth(0)).toContainText('R-83');
      await expect(cases.nth(0)).toContainText('شرط عدم إعادة إصدار رقم سابق فشل');
      await expect(cases.nth(1)).toContainText('الكتابة لم تُفحص');
      await expect(cases.nth(1)).toContainText('ليست نتيجة فشل');
      await expect(cases.nth(2)).toContainText('R-84');
      await expect(cases.nth(2)).toContainText('اجتاز فحص الإنشاء في العينة فقط');
      await expect(example).toContainText('لا توقف حساب زمن التعافي عند نجاح القراءة وحدها');
      await expect(example).toContainText('لم ننفّذ استعادة أو كتابة في خدمة أو قاعدة مشروعك');
      await expect(example).toContainText('لا تعِد ضبط مولّد المعرّف');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const lab=example.getByRole('link',{name:'جرّب مختبر تاريخ المعرّفات (الموضوع 55)',exact:true});
      expect((await lab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await lab.press('Enter');
      await expect(page).toHaveURL('/learn/project-operations-runbook#restore-id-history-proof');
      await expect(page.locator('#restore-id-history-proof')).toBeFocused();
      await page.goto(route+'#incident-restore-new-write');
      if(javaScriptEnabled)await expect(summary.locator('..')).toHaveAttribute('open','');
      else if(await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      const blank=example.getByRole('link',{name:'افتح النص الفارغ لتوثيق الكتابة بعد الاستعادة',exact:true});
      expect((await blank.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await blank.press('Enter');
      await expect(page).toHaveURL(route+'#incident-runbook-blank');
      await expect(page.locator('#incident-runbook-blank')).toBeFocused();
      const panel=sheet.locator('..');
      await expect(panel).toHaveAttribute('open','');
      const text=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(text).toHaveValue(PRODUCTION_WORKSHEET_TEXT[19]);
      expect(await text.inputValue()).toContain(field);
      expect(await text.inputValue()).not.toMatch(markers);
      expect(downloads).toBe(0);
      await context.setOffline(true);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: runbook.md',exact:true}).press('Enter')]);
      expect(file.suggestedFilename()).toBe('runbook.md');
      expect(readFileSync(await file.path(),'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[19]);
      expect(downloads).toBe(1);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both extracted course ZIPs link the recovery evidence guidance, actual Topic55 and blank worksheet',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
  for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
    const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
    expect(unzip.status,unzip.stderr).toBe(0);
    const text=readFileSync(root+'/resources/production-worksheets/runbook.md','utf8');
    expect(text).toBe(PRODUCTION_WORKSHEET_TEXT[19]);
    expect(text).toContain(field);
    expect(text).not.toMatch(markers);
    const guide=pathToFileURL(root+'/resources/production-labs/read.html').href;
    await reader.goto(guide+'#read-production-lab-19');
    const section=reader.getByRole('region',{name:'بعد الاستعادة: افصل القراءة عن إنشاء سجل جديد',exact:true});
    await expect(section).toBeVisible();
    await expect(section).toContainText('سجّل فشل شرط الإنشاء إذا شاهدت ذلك، أو «لم يُفحص» إذا قرأت فقط');
    await expect(section).toContainText('فلا تعمم النجاح على كل الحالات');
    await expect(section).toContainText('هذه إرشادات لفحص مشروعك، ليست نتيجة استعادة أو كتابة حقيقية');
    const lab=section.getByRole('link',{name:'اقرأ مختبر تاريخ المعرّفات في الموضوع 55',exact:true});
    expect((await lab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await expect(lab).toHaveAttribute('href','../../course/topics/project-operations-runbook/lesson.html#restore-id-history-proof');
    await lab.press('Enter');
    await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/project-operations-runbook/lesson.html').href+'#restore-id-history-proof');
    await expect(reader.locator('#restore-id-history-proof')).toBeFocused();
    await expect(reader.locator('#restore-id-history-proof').locator('..')).toContainText('restore_id_history_lab.py');
    await reader.goBack();await expect(reader).toHaveURL(guide+'#read-production-lab-19');
    const blank=section.getByRole('link',{name:'افتح قالب توثيق الكتابة بعد الاستعادة الفارغ: runbook.md',exact:true});
    await expect(blank).toHaveAttribute('href','../production-worksheets/runbook.md');
    expect((await blank.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    const destination=pathToFileURL(root+'/resources/production-worksheets/runbook.md').href;
    const opened=Promise.any([
      reader.waitForEvent('download',{timeout:6000}).then(file=>({file})),
      reader.waitForURL(destination,{timeout:6000}).then(()=>({file:null})),
    ]);
    await blank.press('Enter');
    const found=await opened;
    if(found.file)expect(readFileSync(await found.file.path(),'utf8')).toBe(text);
    else {await expect(reader).toHaveURL(destination);await reader.goBack();await expect(reader).toHaveURL(guide+'#read-production-lab-19');}
    expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await reader.locator('article').count()).toBe(7);
  }
  expect(requests).toEqual([]);
  }finally{await context.close();}
});
