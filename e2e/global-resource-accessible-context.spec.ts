import {expect,test} from '@playwright/test';

const resources=[
  {query:'local-lab-evidence.md',href:'/learn#learn-local-lab-log-title',scope:/قالب تدريب عام فارغ/},
  {query:'borrowhub-acceptance-drafts.md',href:'/borrowhub#borrowhub-acceptance-pack',scope:/مسودات دراسة الحالة الأصلية/},
  {query:'resources/production-data/assignment-multiline-sample.csv',href:'/learn/production/18#release-csv-sample-assignment-multiline-sample',scope:/عينة بيانات CSV اصطناعية/},
  {query:'resources/production-worksheets/local-deployment.md',href:'/learn/production/17#clean-start-worksheet',scope:/قالب محاضرة إنتاج فارغ/},
  {query:'rubric-evidence-project-idea-mvp.md',href:'/learn/project-idea-mvp#reader-rubric',scope:/ورقة دليل تقييم ذاتي فارغة/},
  {query:'rubric-evidence-project-idea-mvp-print.html',href:'/learn/project-idea-mvp#reader-rubric-print',scope:/نسخة HTML فارغة للطباعة/},
] as const;

for(const [route,label,regionRole,regionName,id] of [
  ['/learn/missing-resource-type','اسم الدرس أو رقمه','region','دور على الدرس اللي كنت بدك تفتحه','recovery-search-status'],
  ['/templates','ابحث باسم المرجع أو اختصاره أو اسم الملف','search','بحث القوالب المرجعية','reference-template-search-status'],
] as const){
  test('exact resource links announce their own visible type and no automatic action at enlarged text on '+route,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    let downloads=0;page.on('download',()=>downloads++);
    await page.goto(route);
    const region=page.getByRole(regionRole,{name:regionName,exact:true});
    const field=region.getByRole('searchbox',{name:label,exact:true});
    const status=page.locator('#'+id);
    const match=region.locator('a[aria-describedby="'+id+'"]');
    for(const item of resources){
      await field.fill(item.query);
      await expect(match).toHaveCount(1);
      await expect(match).toHaveAttribute('href',item.href);
      await expect(status).toContainText(item.scope);
      await expect(match).toHaveAccessibleDescription(item.scope);
      await expect(match).toHaveAccessibleDescription((await status.textContent())!.trim());
      await expect(match).toHaveAccessibleDescription(/بدون تنزيل تلقائي/);
      await field.press('Enter');await expect(match).toBeFocused();
      for(const [width,font] of [[320,16],[320,32],[1280,32]]){
        await page.setViewportSize({width,height:800});
        await page.evaluate(font=>document.documentElement.style.setProperty('font-size',font+'px','important'),font);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
        const bounds=(await match.boundingBox())!;
        expect(bounds.width).toBeGreaterThanOrEqual(44);
        expect(bounds.height).toBeGreaterThanOrEqual(44);
        expect(bounds.x).toBeGreaterThanOrEqual(0);
        expect(bounds.x+bounds.width).toBeLessThanOrEqual(width+.1);
        expect(await match.evaluate(el=>el.scrollWidth)).toBeLessThanOrEqual(await match.evaluate(el=>el.clientWidth)+1);
        await expect(match).toBeFocused();
      }
      await match.press('Escape');await expect(field).toBeFocused();
      await expect(field).toHaveValue(item.query);
      expect(downloads).toBe(0);
    }
    await field.fill('not-an-existing-training-resource.xyz');
    await expect(match).toHaveCount(0);
    expect(downloads).toBe(0);
  });
}
