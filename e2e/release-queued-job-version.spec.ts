import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const title='التقرير الجديد نجح. شو صار بالطلب اللي ظلّ بالطابور قبل التحديث؟';

for(const javaScriptEnabled of [true,false]){
  test(`queued work retains its producer version across a worker release (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/18#release-side-effect-rollback');
      const summary=page.locator('#release-side-effect-rollback');
      await expect(summary).toBeFocused();
      const parent=summary.locator('..');
      if(!javaScriptEnabled && await parent.getAttribute('open')===null) await summary.press('Enter');
      await expect(parent).toHaveAttribute('open','');
      const example=parent.getByRole('region',{name:title,exact:true});
      await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(['JOB-31','language','locale','JOB-32','JOB-31']);
      const newJob=example.getByText('الطلب الجديد',{exact:true}).locator('..');
      await expect(newJob).toContainText('B إلى B في هذه المحاولة فقط');
      const oldJob=example.getByText('الطلب المعلّق من النسخة القديمة',{exact:true}).locator('..');
      await expect(oldJob).toContainText('فشلًا نهائيًا بسبب غياب حقل اللغة بالاسم الجديد');
      await expect(oldJob).toContainText('عدم وجود ملف مرتبط بها');
      await expect(oldJob).toContainText('شرط التوافق مع طلب قديم فشل');
      await expect(example).toContainText('هذه التركيبة لم تُفحص');
      await expect(example).toContainText('لا تفرغ الطابور ولا تعِد إرسال طلبات معلّقة');
      await expect(example).toContainText('ما نفّذنا نشرًا أو رجوعًا أو معالجة طابور حقيقيًا');
      const contract=example.getByRole('link',{name:'راجع أثر تغيير اسم حقل على عميل قديم'});
      const lab=example.getByRole('link',{name:'جرّب الفرق بين قبول الطلب وجاهزية التقرير'});
      await expect(contract).toHaveAttribute('href','/learn/backend-architecture-api-contracts#api-old-client-example');
      await expect(lab).toHaveAttribute('href','/learn/frontend-backend-integration#api-accepted-job-proof');
      for(const link of [contract,lab]) expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const forward=example.getByRole('link',{name:'افتح قالب توثيق توافق المهام المعلّقة'});
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-decision-worksheet');
      const worksheet=page.locator('#release-decision-worksheet');
      const panel=worksheet.locator('..');
      if(!javaScriptEnabled&&await panel.getAttribute('open')===null) await worksheet.press('Enter');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(PRODUCTION_WORKSHEET_TEXT[18]);
      await expect(field).toHaveValue(/إذا بقيت مهام معلّقة بين إصدارات:.*نسخة المنتج والعامل وصيغة كل مهمة.*التركيبة العكسية عند الرجوع أو لم تُفحص/);
      await expect(field).not.toHaveValue(/JOB-31|JOB-32|فشلًا نهائيًا/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: release-checklist.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      await panel.getByRole('link',{name:'راجع توافق المهام المعلّقة بين الإصدارات'}).press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-queued-job-version');
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
