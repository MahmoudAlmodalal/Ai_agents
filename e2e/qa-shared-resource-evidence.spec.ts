import {expect,test} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {PRODUCTION_WORKSHEET_TEXT} from '../src/data/productionWorksheets';

const route='/learn/production/15',id='qa-proof-shared-resource-scope';
const srs='/learn/srs#srs-shared-resource-overlap';
const erd='/learn/relational-erd-design#erd-postgres-overlap-proof';

for(const javaScriptEnabled of [true,false]){
  test('resource overlap QA distinguishes two narrow proofs from a missing application journey (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#qa-evidence-example-index');
      const navigation=page.getByRole('navigation',{name:'أمثلة أدلة الاختبار',exact:true});
      const jump=navigation.getByRole('link',{name:'تعارض الموردين بين التخزين والواجهة',exact:true});
      if(javaScriptEnabled){
        const search=page.getByRole('search',{name:'بحث أمثلة أدلة الاختبار',exact:true});
        await search.getByRole('searchbox').fill('تعارض الموردين');
        const result=search.locator('a[data-production-case-result]');
        await expect(result).toHaveCount(1);
        await expect(result).toHaveAttribute('href','#'+id);
        await search.getByRole('searchbox').press('Enter');
        await expect(result).toBeFocused();
        await result.press('Enter');
      }else{
        expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await jump.press('Enter');
      }
      await expect(page).toHaveURL(route+'#'+id);
      const summary=page.locator('summary#'+id),example=summary.locator('..');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await example.getAttribute('open')===null)await summary.press('Enter');
      await expect(example).toHaveAttribute('open','');
      for(const expected of ['سجل أدلة افتراضي','C1 تتداخل مع المشرف وحده، وC2 مع المحطة وحدها','بقاء A1 وA2 بكل قيمهما','C4 بموارد مختلفة وC5 عند نهاية A1','23P01','409','لم يتصل الاختبار بخدمة التخزين الفعلية','لم يُنفّذ طلب API فعلي','لم تُنفّذ قراءة مستقلة','ولم تُنفّذ رحلة المتصفح','التزامن فحص مستقل','لا تشغيل لتطبيق BorrowHub أو لقاعدة خارجية']){
        await expect(example).toContainText(expected);
      }
      const membership=example.getByRole('region',{name:'فحصنا إنشاء عضوية ثانية. هل فحصنا تفعيل عضوية مؤرشفة؟',exact:true});
      await expect(membership).toContainText('مسار الإنشاء طابق الشرط؛ ما مننقل نجاحه لمسار تعديل الحالة');
      await expect(membership).toContainText('طلب تفعيل MEM-102 رجّع 500 بدل 409');
      await expect(membership).toContainText('سلامة السجلين طابقت، لكن استجابة الخدمة خالفت العقد');
      await expect(membership).toContainText('لا تؤرشف العضوية الأولى تلقائيًا');
      await expect(membership).toContainText('لم نرسل طلبات API أو نغيّر عضويات حقيقية');
      const activeLab=membership.getByRole('link',{name:'شغّل مختبر التفرد الجزئي للعضويات'});
      await expect(activeLab).toHaveAttribute('href','/learn/postgresql-database-setup#postgres-active-unique-proof');
      expect((await activeLab.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(membership.getByRole('link',{name:'وثّق دليل كل مسار يغيّر حالة التفرد'})).toHaveAttribute('href','#qa-evidence-worksheet');
      for(const font of [16,32]){
        await page.evaluate(font=>document.documentElement.style.setProperty('font-size',font+'px','important'),font);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      const back=example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الاختبار'});
      await back.press('Enter');await expect(jump).toBeFocused();
      await jump.press('Enter');await expect(example).toHaveAttribute('open','');
      const contract=example.getByRole('link',{name:'راجع عقد قبول تعارض الموارد'});
      const storage=example.getByRole('link',{name:'راجع مختبر قيد الموردين في التخزين'});
      await expect(contract).toHaveAttribute('href',srs);
      await expect(storage).toHaveAttribute('href',erd);
      const template=example.getByRole('link',{name:'افتح قالب توثيق حدود دليل التعارض'});
      expect((await template.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await template.press('Enter');
      const sheet=page.locator('summary#qa-evidence-worksheet');
      await expect(sheet).toBeFocused();
      if(!javaScriptEnabled&&await sheet.locator('..').getAttribute('open')===null)await sheet.press('Enter');
      const contents=sheet.locator('..').getByRole('textbox',{name:'قالب Markdown'});
      await expect(contents).toHaveValue(PRODUCTION_WORKSHEET_TEXT[15]);
      await expect(contents).toHaveValue(/إذا اشتركت عدة عمليات بقيد حالة السجل:.*لكل مسار إنشاء أو تغيير حالة.*رد الخدمة المتوقع والمشاهَد.*قراءة الحالات والهوية قبل وبعد.*حالة قبول مستقلة.*لم يُفحص/);
      await expect(contents).not.toHaveValue(/23P01|C1 تتداخل|المورد غير متاح|MEM-101|MEM-102|500 بدل 409/);
      const [download]=await Promise.all([page.waitForEvent('download'),sheet.locator('..').getByRole('link',{name:'تنزيل القالب: qa-evidence.md',exact:true}).press('Enter')]);
      expect(await readFile(await download.path(),'utf8')).toBe(await contents.inputValue());
      await contract.press('Enter');await expect(page).toHaveURL(srs);
      const srsExample=page.locator('#srs-shared-resource-overlap');
      await expect(srsExample).toBeFocused();
      await srsExample.locator('..').getByRole('link',{name:/تابع تطبيق شرط المورد/}).press('Enter');
      await expect(page).toHaveURL(erd);
      const dbExample=page.locator('#erd-postgres-overlap-proof');
      await expect(dbExample).toBeFocused();
      await dbExample.locator('..').getByRole('link',{name:/تابع حدود دليل القيد والواجهة/}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await example.getAttribute('open')===null)await summary.press('Enter');
      await expect(example).toContainText('ما بنعتبر شرط إصدار التطبيق ناجحًا');
      await activeLab.press('Enter');
      await expect(page).toHaveURL('/learn/postgresql-database-setup#postgres-active-unique-proof');
      const activeHeading=page.locator('#postgres-active-unique-proof');
      await expect(activeHeading).toBeFocused();
      await expect(activeHeading.locator('..').locator('.code-lang')).toContainText('postgres_active_unique_lab.mjs');
    }finally{await context.close();}
  });
}
