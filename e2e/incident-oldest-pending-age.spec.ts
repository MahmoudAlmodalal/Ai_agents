import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const title='عدد الطلبات المعلّقة ثابت. هل وقت الانتظار ثابت كمان؟';

for(const javaScriptEnabled of [true,false]){
  test(`pending count and oldest age describe different recovery evidence (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/19#incident-pending-before-recovery');
      const summary=page.locator('#incident-pending-before-recovery');
      await expect(summary).toBeFocused();
      const parent=summary.locator('..');
      if(!javaScriptEnabled&&await parent.getAttribute('open')===null) await summary.press('Enter');
      await expect(parent).toHaveAttribute('open','');
      const example=parent.getByRole('region',{name:title,exact:true});
      const first=example.getByRole('definition').nth(0);
      const second=example.getByRole('definition').nth(1);
      const decision=example.getByRole('definition').nth(2);
      const values=await example.locator('bdi').allTextContents();
      expect(values).toEqual(['10:00 UTC','REPORT-41','09:50 UTC','10:10 UTC','REPORT-41']);
      const minute=(text:string)=>{const [h,m]=text.split(' ')[0].split(':').map(Number);return h*60+m;};
      const accepted=minute(values[2]),oldAge=minute(values[0])-accepted,newAge=minute(values[3])-accepted;
      expect(oldAge).toBe(10);
      expect(newAge).toBe(20);
      expect(newAge-15).toBe(5);
      expect(10-8+8).toBe(10);
      await expect(first).toContainText('عمره في اللقطة ١٠ دقائق');
      await expect(second).toContainText('العدد بقي ١٠');
      await expect(second).toContainText('صار عمره ٢٠ دقيقة، أي تجاوز الحد بخمس دقائق');
      await expect(decision).toContainText('شرط أقصى عمر للطلب المعلّق فشل');
      await expect(decision).toContainText('لسه ما عنا نتيجة نهائية للطلب القديم');
      await expect(example).toContainText('افصل عمر طلب لم يكتمل عن مدة طلب مكتمل');
      await expect(example).toContainText('ما قسنا طابورًا حقيقيًا');
      const release=example.getByRole('link',{name:'راجع توافق الطلبات المعلّقة عند تغيير الإصدار'});
      await expect(release).toHaveAttribute('href','/learn/production/18#release-queued-job-version');
      expect((await release.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const forward=example.getByRole('link',{name:'وثّق عدد الطلبات وعمر أقدمها في القالب الفارغ'});
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-runbook-blank');
      const blank=page.locator('#incident-runbook-blank').locator('..');
      const field=blank.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(PRODUCTION_WORKSHEET_TEXT[19]);
      await expect(field).toHaveValue(/إذا قست عمر المعلّقات:.*معرّف ووقت قبول أقدم طلب بكل لقطة.*النتيجة النهائية منفصلة أو مجهولة/);
      await expect(field).not.toHaveValue(/REPORT-41|10:10 UTC|تجاوز الحد بخمس دقائق/);
      const [file]=await Promise.all([page.waitForEvent('download'),blank.getByRole('link',{name:'تنزيل القالب: runbook.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      await page.getByRole('link',{name:'راجع مثال عمر أقدم طلب معلّق'}).press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-oldest-pending-age');
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
