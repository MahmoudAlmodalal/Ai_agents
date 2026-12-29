import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const route='/learn/production/16';
const id='no-model-routing-redelivery';
const field='إذا تكرر تسليم حدث';

for(const javaScriptEnabled of [true,false]){
  test(`synthetic redelivery keeps exact event records without claiming external delivery (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#no-model-routing-proof');
      const previous=page.locator('#no-model-routing-proof');
      if(!await previous.locator('..').evaluate((el:HTMLDetailsElement)=>el.open))await previous.press('Enter');
      await page.getByRole('link',{name:'تابع لفحص إعادة تسليم الحدث'}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const summary=page.locator('#'+id);
      const block=summary.locator('..');
      if(!await block.evaluate((el:HTMLDetailsElement)=>el.open))await summary.press('Enter');
      await expect(summary).toBeFocused();
      const region=block.getByRole('region',{name:'سبع محاولات توجيه، كم سجلًا يُضاف؟'});
      await expect(region.getByRole('list',{name:'محاولات تسليم الأحداث'}).getByRole('listitem')).toHaveCount(7);
      const results=region.getByRole('list',{name:'نتائج محاولات التسليم'});
      await expect(results).toBeHidden();
      const reveal=region.getByText('اعرض نتيجة كل محاولة وعدد السجلات',{exact:true});
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const rows=results.getByRole('listitem');
      expect(await rows.evaluateAll(items=>items.map(el=>el.getAttribute('data-redelivery-verdict')))).toEqual(['recorded','already-recorded','recorded','conflicting-event','unreadable','recorded','already-recorded']);
      expect(await rows.locator('div bdi').allTextContents()).toEqual(['1','1','2','2','2','3','3']);
      const sink=region.getByRole('list',{name:'السجلات النهائية في الصندوق المحلي'});
      await expect(sink.locator('li bdi')).toHaveText(['E-01','TEST-BOX · DEMO-A','E-02','TEST-BOX · DEMO-A','E-03','TEST-BOX · DEMO-B']);
      await expect(region).toContainText('تنتج 6 سجلات مرشحة');
      await expect(region).toContainText('لا يحمي من تشغيلين متزامنين أو إعادة تشغيل التطبيق');
      await expect(region).toContainText('ما في إرسال أو اختبار تكامل خارجي هون');
      const recheck=region.getByRole('region',{name:'حالة مستقلة: الحدث كان مقبولًا، ثم اختفى المرفق من القراءة',exact:true});
      const recheckRows=recheck.getByRole('list',{name:'نتائج مراجعة الحدث المقبول'}).getByRole('listitem');
      expect(await recheckRows.evaluateAll(items=>items.map(el=>el.getAttribute('data-recheck-verdict')))).toEqual([
        'repeat-unconfirmed','conflicting-event','repeat-unconfirmed','conflicting-event','conflicting-event','already-recorded',
      ]);
      await expect(recheckRows.nth(0)).toContainText('نفس A؛ الملف غير متاح');
      await expect(recheckRows.nth(1)).toContainText('المرجع أصبح Z؛ الملف غير متاح');
      await expect(recheckRows.nth(2)).toContainText('مرجع المرفق غائب');
      expect(await recheckRows.locator('p:last-child bdi').allTextContents()).toEqual(['1','1','1','1','1','1']);
      await expect(recheck).toContainText('لم نحذف سجلًا ولا نعدّ المحاولة غير المؤكدة نجاحًا جديدًا');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await results.screenshot({path:testInfo.outputPath('redelivery-verdicts-320.png')});
      await sink.screenshot({path:testInfo.outputPath('redelivery-records-320.png')});
      await region.getByRole('link',{name:'افتح قالب توثيق إعادة تسليم الحدث'}).press('Enter');
      await expect(page).toHaveURL(route+'#ai-evaluation-worksheet');
      const worksheetSummary=page.locator('#ai-evaluation-worksheet');
      const worksheet=worksheetSummary.locator('..');
      if(!await worksheet.evaluate((el:HTMLDetailsElement)=>el.open))await worksheetSummary.press('Enter');
      const template=worksheet.getByRole('textbox',{name:'قالب Markdown'});
      const source=await template.inputValue();
      expect(source).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
      expect(source).toContain(field);
      expect(source).toContain("حالة السجل المقبول سابقًا مستقلة عن حالة المحاولة");
      expect(source).not.toMatch(/D-01|D-08|E-03|DEMO-A/);
      const [file]=await Promise.all([page.waitForEvent('download'),worksheet.getByRole('link',{name:'تنزيل القالب: ai-evaluation.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(source);
      await worksheet.getByRole('link',{name:'جرّب فحص تكرار الحدث',exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      await expect(summary).toBeFocused();
      await block.getByRole('link',{name:'ارجع لقاعدة التوجيه الأولى'}).press('Enter');
      await expect(page).toHaveURL(route+'#no-model-routing-proof');
      await expect(previous).toBeFocused();
    }finally{await context.close();}
  });
}

test('both ZIPs include a blank redelivery evidence field without actual outcomes',async({page},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
    const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
    expect(extract.status,extract.stderr).toBe(0);
    const text=readFileSync(root+'/resources/production-worksheets/ai-evaluation.md','utf8');
    expect(text).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
    expect(text).toContain(field);
    expect(text).toContain("حالة السجل المقبول سابقًا مستقلة عن حالة المحاولة");
    expect(text).not.toMatch(/D-01|D-08|E-03|DEMO-A/);
    expect(JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8')).trainingFileIndex.entries).toBe(77);
  }
});
