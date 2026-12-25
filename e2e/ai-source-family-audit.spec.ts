import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const route='/learn/production/16';
const id='ai-evaluation-source-audit';
const worksheetId='ai-evaluation-worksheet';
const fieldText='تدقيق تداخل مجموعات المصدر قبل التقييم';

for(const javaScriptEnabled of [true,false]){
  test(`source-family audit reveals overlapping and unresolved evaluation cases (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const summary=page.locator('#'+id);
      const block=summary.locator('..');
      if(!await block.evaluate((el:HTMLDetailsElement)=>el.open))await summary.press('Enter');
      await expect(summary).toBeFocused();
      const example=block.getByRole('region',{name:'أربع حالات جديدة بالاسم، كم حالة من مصدر غير متداخل؟'});
      await expect(example.getByRole('list',{name:'حالات الضبط ومجموعاتها'}).getByRole('listitem')).toHaveCount(2);
      await expect(example.getByRole('list',{name:'حالات التقييم ومجموعاتها'}).getByRole('listitem')).toHaveCount(4);
      const results=example.getByRole('list',{name:'أحكام تدقيق الحالات'});
      await expect(results).toBeHidden();
      const reveal=example.getByText('اعرض تدقيق المعرّفات والحكم على الحالات',{exact:true});
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      const rows=results.getByRole('listitem');
      await expect(rows.nth(0)).toContainText('E-01 · مجموعة مصدر مشتركة مع الضبط');
      await expect(rows.nth(1)).toContainText('E-02 · لا تداخل في المعرّفات المسجّلة');
      await expect(rows.nth(2)).toContainText('E-03 · لا تداخل في المعرّفات المسجّلة');
      await expect(rows.nth(3)).toContainText('E-04 · تداخل غير مؤكّد');
      await expect(example).toContainText('1/4 متداخلة مؤكدة، و3 غير محسومة، و0 حالة');
      await expect(example).toContainText('نقص معرّفات الضبط يمنع حسم عدم التداخل');
      await expect(example).toContainText('نسب التداخل ليست دقّة النموذج');
      await results.screenshot({path:testInfo.outputPath('source-family-audit-320.png')});
      await example.getByRole('link',{name:'افتح قالب تقييم الاقتراح لتسجيل المجموعات'}).press('Enter');
      await expect(page).toHaveURL(route+'#'+worksheetId);
      const worksheetSummary=page.locator('#'+worksheetId);
      const worksheet=worksheetSummary.locator('..');
      if(!await worksheet.evaluate((el:HTMLDetailsElement)=>el.open))await worksheetSummary.press('Enter');
      const template=worksheet.getByRole('textbox',{name:'قالب Markdown'});
      const source=await template.inputValue();
      expect(source).toContain(fieldText);
      expect(source).not.toContain('E-01');
      expect(source).not.toContain('F-03');
      const [file]=await Promise.all([page.waitForEvent('download'),worksheet.getByRole('link',{name:'تنزيل القالب: ai-evaluation.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
      expect(source).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
      await worksheet.getByRole('link',{name:'جرّب تدقيق مجموعات الضبط والتقييم'}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      await expect(summary).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both real archives contain the same blank source-family audit worksheet without synthetic verdicts',async({page},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const extract=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
    expect(extract.status,extract.stderr).toBe(0);
    const text=readFileSync(root+'/resources/production-worksheets/ai-evaluation.md','utf8');
    expect(text).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
    expect(text).toContain(fieldText);
    expect(text).not.toContain('E-01');
    const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
    expect(manifest.trainingFileIndex.entries).toBe(77);
  }
});
