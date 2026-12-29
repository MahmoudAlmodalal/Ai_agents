import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {PRODUCTION_WORKSHEET_TEXT} from '../src/data/productionWorksheets';

const route='/learn/production/16', id='draft-case-task-classification';
const title='الدقّة نفسها ومهام ضائعة أو مخترعة';
const field='إذا قيّمت تصنيف وجود مهمة';

for(const javaScriptEnabled of [true,false]){
  test('equal binary accuracy conceals missing and unsupported tasks scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route);
      const jump=page.getByRole('navigation',{name:'أمثلة مراجعة اقتراح الذكاء'}).getByRole('link',{name:title,exact:true});
      expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await jump.press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const summary=page.locator('#'+id), example=summary.locator('..');
      await expect(summary).toBeFocused();
      if(javaScriptEnabled)await expect(example).toHaveAttribute('open','');
      else if(await example.getAttribute('open')===null)await summary.press('Enter');
      await expect(example.getByRole('list',{name:'حالات التصنيف المفترضة'}).getByRole('listitem')).toHaveCount(3);
      await expect(example).toContainText('لا يوجد رد مفقود أو حكم مجهول في هذه العينة');
      const reveal=example.getByText('اكشف الفرق بين الدقّة والاسترجاع وصحة الاقتراحات',{exact:true});
      await reveal.press('Enter');
      const a=example.getByRole('region',{name:'الجولة أ'}),b=example.getByRole('region',{name:'الجولة ب'});
      await expect(a.locator('dd')).toHaveText(['0','18','0','2','18/20 = 90%','غير قابلة للحساب (المقام صفر)','0/2 = 0%']);
      await expect(b.locator('dd')).toHaveText(['2','16','2','0','18/20 = 90%','2/4 = 50%','2/2 = 100%']);
      await expect(example).toContainText('لا تعتمد الجولة ب تلقائيًا');
      await expect(example).toContainText('لا تحسب الحالة «لا مهمة»');
      await expect(example).toContainText('لم يُشغّل نموذج أو تُختبر رحلة الحفظ');
      const partial=example.getByRole('region',{name:'عينة مستقلة: ١٠٠٪ من الحالات المحكّمة، شو اللي ما اتحكم؟',exact:true});
      await expect(partial.getByRole('list',{name:'حالات التغطية الجزئية'}).getByRole('listitem')).toHaveCount(3);
      await expect(partial.locator('dd')).toHaveText(['16/20 = 80%','4/20','16/16 = 100%','غير قابلة للحساب (المقام صفر)','غير قابلة للحساب (المقام صفر)']);
      await expect(partial).toContainText('الرد مفقود');
      await expect(partial).toContainText('المرجع غير محكّم');
      await expect(partial).toContainText('لا نعلن دقّة المجموعة الكاملة ١٠٠٪');
      await expect(partial).toContainText('الخاصية الغائبة ليست قيمة null صريحة');
      for(const size of [16,32]){
        await page.evaluate(size=>document.documentElement.style.setProperty('font-size',size+'px','important'),size);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      const back=example.getByRole('link',{name:'ارجع لنفس المثال في فهرس المراجعة'});
      await back.press('Enter');
      await expect(jump).toBeFocused();
      await jump.press('Enter');
      const worksheetLink=example.getByRole('link',{name:'افتح قالب توثيق تصنيف المهام'});
      await worksheetLink.press('Enter');
      const worksheet=page.locator('#ai-evaluation-worksheet'),panel=worksheet.locator('..');
      await expect(worksheet).toBeFocused();
      if(javaScriptEnabled)await expect(panel).toHaveAttribute('open','');
      else if(await panel.getAttribute('open')===null)await worksheet.press('Enter');
      const textbox=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(textbox).toHaveValue(PRODUCTION_WORKSHEET_TEXT[16]);
      await expect(textbox).toHaveValue(new RegExp(field+'.*TP/TN/FP/FN.*مقام صفر'));
      await expect(textbox).toHaveValue(/الحالة: لم تُختبر/);
      await expect(textbox).not.toHaveValue(/M-01|P-01|18\/20 = 90%|2\/4 = 50%|16\/16 = 100%/);
      const [download]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: ai-evaluation.md'}).press('Enter')]);
      expect(readFileSync(await download.path(),'utf8')).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
    }finally{await context.close();}
  });
}

test('both actual archives contain the blank classification worksheet, not the synthetic results',async({page},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
    expect(unzip.status,unzip.stderr).toBe(0);
    const worksheet=readFileSync(root+'/resources/production-worksheets/ai-evaluation.md','utf8');
    expect(worksheet).toBe(PRODUCTION_WORKSHEET_TEXT[16]);
    expect(worksheet).toContain(field);
    expect(worksheet).not.toMatch(/M-01|P-01|18\/20 = 90%|2\/4 = 50%|16\/16 = 100%/);
  }
});
