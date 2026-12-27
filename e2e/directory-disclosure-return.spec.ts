import { expect,test } from '@playwright/test';

for(const directory of ['training','rubric'] as const){
  test('return restores actual open and closed result paths, not just query ('+directory+')',async({page})=>{
    await page.setViewportSize({width:320,height:800});
    const isTraining=directory==='training';
    const route=isTraining?'/learn/training-files':'/learn/rubric-worksheets';
    await page.goto(route);
    const search=page.getByRole('search',{name:isTraining?'بحث أسماء ملفات التدريب':'بحث أوراق دليل التقييم'});
    const field=search.getByRole('searchbox');
    const list=search.getByRole('list');
    const rows=list.locator(':scope > li');
    const query=isTraining?'sources zip':'Next.js';
    const key=isTraining?'data-file-result':'data-rubric-result';
    const primary=list.locator('a['+key+']');
    const snapshots=()=>rows.evaluateAll(els=>els.map(row=>(row.querySelector('details') as HTMLDetailsElement).open));
    const dataKey=()=>primary.evaluateAll((els,attribute)=>els.map(el=>el.getAttribute(attribute)),key);
    let downloads=0;page.on('download',()=>downloads++);
    await field.fill(query);
    await expect.poll(()=>rows.count()).toBeGreaterThanOrEqual(3);
    const identities=await dataKey();
    await rows.nth(0).locator('summary').press('Enter');
    await rows.nth(2).locator('summary').press('Enter');
    const before=await snapshots();
    expect(before.slice(0,3)).toEqual([true,false,true]);
    const link=isTraining?primary.nth(1):rows.nth(1).locator('[data-rubric-print-result]');
    const destination=(await link.getAttribute('href'))!;
    await link.press('Enter');
    await expect(page).toHaveURL(destination);
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(field).toHaveValue(query);
    await expect(link).toBeFocused();
    expect(await dataKey()).toEqual(identities);
    expect(await snapshots()).toEqual(before);
    await link.press('Escape');
    await expect(field).toBeFocused();
    // Exact paths default open, but closing one explicitly must survive Back.
    const exactPath=isTraining?'course/topics/python-backend-foundation/labs/quantity_lab.py':
      'course/topics/python-backend-foundation/rubric-evidence-python-backend-foundation-print.html';
    await field.fill(exactPath);
    await expect(rows).toHaveCount(1);
    await expect(rows.locator('details')).toHaveAttribute('open','');
    await rows.locator('summary').press('Enter');
    await expect(rows.locator('details')).not.toHaveAttribute('open','');
    const exactLink=primary.first();
    await exactLink.press('Enter');
    await expect(page).toHaveURL(isTraining?'/learn/python-backend-foundation#python-type-hints-lab':'/learn/python-backend-foundation#reader-rubric-print');
    await page.goBack();
    await expect(page).toHaveURL(route);
    await expect(field).toHaveValue(exactPath);
    await expect(exactLink).toBeFocused();
    await expect(rows.locator('details')).not.toHaveAttribute('open','');
    await exactLink.press('Escape');
    await field.fill('');
    await field.fill(exactPath);
    await expect(rows.locator('details')).toHaveAttribute('open','');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    expect(await page.evaluate(()=>JSON.stringify([location.href,{...localStorage},{...sessionStorage}]))).not.toContain(exactPath);
    expect(downloads).toBe(0);
  });
}
