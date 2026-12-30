import { expect, test } from '@playwright/test';
import { NO_MODEL_DECISION_PATH } from '../src/lib/productionAnchors';

for (const [label,destination,inside] of [
  ['القوالب المرجعية وحالة توفرها ←','/templates',false],
  ['سجّل السؤال المفتوح في مسودة القرارات','/templates#starter-decisions-log',true],
  ['وثّق فرق معيار القبول في مسودة المراجعة','/templates#starter-prd-review',true],
  ['راجع الفرق بين المحادثة ووكيل البرمجة','/learn/ai-coding-agent',true],
  ['راجع كيف توثّق اختيار الحل الأبسط',NO_MODEL_DECISION_PATH,true],
] as const){
  test('tool overview reference restores private search, filters and disclosures: '+label,async({page,context})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto('/tools');
    const guide=page.getByRole('region',{name:'دليل أدوات المسار'});
    const search=guide.getByRole('searchbox');
    const stage=guide.getByRole('group',{name:'تصفية الأدوات بحسب مرحلة الاستخدام'}).getByRole('button',{name:/^التصميم \(/});
    const category=page.getByRole('group',{name:'تصفية حسب نوع الوكيل'}).getByRole('button',{name:/^وكيل طرفية CLI/});
    await search.fill('stitch');
    await stage.press('Enter');
    await category.press('Enter');
    const intro=guide.getByText('محادثة ولا وكيل؟ اختَر حسب المطلوب',{exact:true});
    const index=guide.locator('#course-tool-card-index');
    await index.press('Enter');
    await expect(index.locator('..')).toHaveAttribute('open','');
    if(inside)await intro.press('Enter');
    const link=guide.getByRole('link',{name:label,exact:true});
    await expect(link).toBeVisible();
    await link.press('Enter');
    await expect(page).toHaveURL(destination);
    await page.goBack();
    await expect(page).toHaveURL('/tools');
    await expect(search).toHaveValue('stitch');
    await expect(stage).toHaveAttribute('aria-pressed','true');
    await expect(category).toHaveAttribute('aria-pressed','true');
    await expect(index.locator('..')).toHaveAttribute('open','');
    if(inside)await expect(intro.locator('..')).toHaveAttribute('open','');
    else await expect(intro.locator('..')).not.toHaveAttribute('open','');
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    const fresh=await context.newPage();await fresh.goto('/tools');
    await expect(fresh.getByRole('searchbox')).toHaveValue('');
    await fresh.close();
    expect(await page.evaluate(()=>JSON.stringify([location.href,{...sessionStorage},{...localStorage}]))).not.toContain('stitch');
  });
}

test('intro choices remain native links when scripts are disabled',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto('/tools');
    const guide=page.getByRole('region',{name:'دليل أدوات المسار'});
    await guide.getByText('محادثة ولا وكيل؟ اختَر حسب المطلوب',{exact:true}).press('Enter');
    const link=guide.getByRole('link',{name:'سجّل السؤال المفتوح في مسودة القرارات',exact:true});
    await expect(link).toHaveAttribute('href','/templates#starter-decisions-log');
    await link.press('Enter');await expect(page).toHaveURL('/templates#starter-decisions-log');
    await expect(page.locator('#starter-decisions-log')).toBeFocused();
  }finally{await context.close();}
});

test('returning from an agent guidance reference preserves its open result index and current filters',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/tools');
  const field=page.getByRole('searchbox');
  const group=page.getByRole('group',{name:'تصفية حسب نوع الوكيل'});
  const cli=group.getByRole('button',{name:/^وكيل طرفية CLI/});
  const stage=page.getByRole('group',{name:'تصفية الأدوات بحسب مرحلة الاستخدام'}).getByRole('button',{name:/^التصميم \(/});
  await field.fill('OpenCode');await stage.press('Enter');await cli.press('Enter');
  const summary=page.locator('#agent-directory-card-index');
  await summary.press('Enter');
  await expect(summary.locator('..')).toHaveAttribute('open','');
  const link=page.getByRole('link',{name:'افتح قالب مقارنة الجواب على نفس المهمة',exact:true});
  await link.press('Enter');await expect(page).toHaveURL('/models#model-trial-template');
  await page.goBack();
  await expect(field).toHaveValue('OpenCode');await expect(cli).toHaveAttribute('aria-pressed','true');
  await expect(stage).toHaveAttribute('aria-pressed','true');
  await expect(summary.locator('..')).toHaveAttribute('open','');
  await expect(link).toBeFocused();
  await expect(page.getByRole('navigation',{name:'روابط بطاقات الوكلاء المعروضة'}).getByRole('link',{name:'OpenCode',exact:true})).toBeVisible();
});
