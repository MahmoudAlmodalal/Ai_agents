import { expect,test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const route='/learn/production/16';
const id='no-model-routing-proof';
const field='إذا اختبرت وجهة محلية اصطناعية';
for(const javaScriptEnabled of [true,false]){
  test(`model-free routing checks a fixed local destination and exact content (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#no-model-attachment-routing');
      const forward=page.getByRole('link',{name:'جرّب القاعدة نفسها في صندوق محلي اصطناعي'});
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const summary=page.locator('#'+id);
      const block=summary.locator('..');
      if(!await block.evaluate((el:HTMLDetailsElement)=>el.open))await summary.press('Enter');
      await expect(summary).toBeFocused();
      const region=block.getByRole('region',{name:'أي حدث رح يضيف سجلًا إلى الصندوق المحلي؟'});
      await expect(region.getByRole('list',{name:'المدخلات الاصطناعية'}).getByRole('listitem')).toHaveCount(6);
      const results=region.getByRole('list',{name:'نتائج تنفيذ القاعدة'});
      await expect(results).toBeHidden();
      const reveal=region.getByText('اعرض نتيجة تنفيذ القاعدة على المدخلات',{exact:true});
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const rows=results.getByRole('listitem');
      expect(await rows.evaluateAll(items=>items.map(el=>el.getAttribute('data-routing-verdict')))).toEqual(['recorded','skip-text','unknown-kind','missing-reference','unreadable','destination-mismatch']);
      const sink=region.locator('pre[aria-label="محتوى الصندوق المحلي"]');
      expect(JSON.parse((await sink.textContent())!)).toEqual([{eventId:'R-01',destination:'TEST-BOX',payload:'DEMO-A'}]);
      await expect(region).toContainText('فحص النموذج: لا ينطبق؛ تكامل المصدر والتسليم الحقيقي: لم يُختبرا');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await results.screenshot({path:testInfo.outputPath('routing-verdicts-320.png')});
      await sink.screenshot({path:testInfo.outputPath('routing-sink-320.png')});
      await region.getByRole('link',{name:'افتح القالب لتوثيق تجربتك بدل نسخ نتيجة العينة'}).press('Enter');
      await expect(page).toHaveURL(route+'#ai-evaluation-worksheet');
      const worksheetSummary=page.locator('#ai-evaluation-worksheet');
      const worksheet=worksheetSummary.locator('..');
      if(!await worksheet.evaluate((el:HTMLDetailsElement)=>el.open))await worksheetSummary.press('Enter');
      const template=worksheet.getByRole('textbox',{name:'قالب Markdown'});
      const source=await template.inputValue();
      expect(source).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
      expect(source).toContain(field);
      expect(source).not.toMatch(/R-01|TEST-BOX|DEMO-A/);
      const [file]=await Promise.all([page.waitForEvent('download'),worksheet.getByRole('link',{name:'تنزيل القالب: ai-evaluation.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(source);
      await worksheet.getByRole('link',{name:'جرّب فحص القاعدة في الذاكرة',exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      await expect(summary).toBeFocused();
    }finally{await context.close();}
  });
}
test('both real ZIPs include the empty routing evidence field and no fixture outcomes',async({page},testInfo)=>{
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
    expect(text).not.toMatch(/R-01|TEST-BOX|DEMO-A/);
    expect(JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8')).trainingFileIndex.entries).toBe(77);
  }
});
