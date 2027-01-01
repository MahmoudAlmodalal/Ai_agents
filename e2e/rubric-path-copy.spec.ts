import {expect,test} from '@playwright/test';

const route='/learn/rubric-worksheets';
const md='rubric-evidence-python-backend-foundation.md';
const print='rubric-evidence-python-backend-foundation-print.html';
const folder='course/topics/python-backend-foundation/';
const mdPath=folder+md,printPath=folder+print;
const lecture='ai-evaluation.md';
const lecturePath='resources/production-worksheets/'+lecture;
const otherLecture='local-deployment.md';
const searchName='بحث أوراق دليل التقييم';
test.use({viewport:{width:320,height:800}});

test('rubric result copies exact Markdown, HTML and production archive paths without downloading or changing ratings',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  let downloads=0;page.on('download',()=>downloads++);
  await page.goto(route);
  const before=await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'));
  const search=page.getByRole('search',{name:searchName}),query=search.getByRole('searchbox');
  const rows=search.getByRole('list',{name:'نتائج بحث أوراق التقييم'});
  await query.fill('موضوع ٣٨');
  const details=rows.locator('details');
  await details.locator('summary').press('Enter');
  for(const [filename,path,kind] of [[md,mdPath,'markdown'],[print,printPath,'print']] as const){
    await expect(details.locator('[data-rubric-extracted-path="'+kind+'"]')).toHaveText(path);
    const copy=details.getByRole('button',{name:'نسخ المسار: '+filename,exact:true});
    await expect(copy).toBeEnabled();
    expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await copy.press('Enter');
    await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(path);
    await expect(copy).toBeFocused();
    await expect(details.getByText('تم نسخ المسار.',{exact:true})).toHaveCount(1);
  }
  await query.fill('«'+print.toUpperCase()+'»،');
  await expect(rows.getByRole('button',{name:'نسخ المسار: '+md,exact:true})).toHaveCount(0);
  await expect(rows.locator('a[data-rubric-result]')).toHaveAttribute('href','/learn/python-backend-foundation#reader-rubric-print');
  await query.fill('محاضرة ١٦');
  await expect(rows).toHaveCount(0);
  await expect(search.locator('[data-production-worksheet-archive-path]')).toHaveText(lecturePath);
  const copy=search.getByRole('button',{name:'نسخ المسار: '+lecture,exact:true});
  await expect(copy).toBeEnabled();
  await copy.press('Enter');
  await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(lecturePath);
  await expect(query).toHaveValue('محاضرة ١٦');
  await expect(page).toHaveURL(route);
  expect(downloads).toBe(0);
  expect(await page.evaluate(()=>localStorage.getItem('ai-agents-practical-assessments-v1'))).toBe(before);
  await page.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('pending rubric path copy cannot race a different format or production result, and denial keeps exact manual text',async({page})=>{
  await page.addInitScript(()=>{
    const writes:string[]=[];
    const finish:((success:boolean)=>void)[]=[];
    Object.assign(window,{rubricPathClipboard:{writes,finish:(index:number,success:boolean)=>finish[index](success)}});
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:(text:string)=>new Promise<void>((resolve,reject)=>{
      writes.push(text);finish.push(success=>success?resolve():reject(new DOMException('Denied','NotAllowedError')));
    })}});
  });
  type Harness={rubricPathClipboard:{writes:string[];finish:(index:number,success:boolean)=>void}};
  const attempts=()=>page.evaluate(()=>(window as unknown as Harness).rubricPathClipboard.writes);
  const settle=(index:number,success:boolean)=>page.evaluate(({index,success})=>(window as unknown as Harness).rubricPathClipboard.finish(index,success),{index,success});
  await page.goto(route);
  const search=page.getByRole('search',{name:searchName}),query=search.getByRole('searchbox');
  const button=(filename:string)=>search.getByRole('button',{name:'نسخ المسار: '+filename,exact:true});
  await query.fill(mdPath);
  await expect(button(md)).toBeEnabled();
  await button(md).press('Enter');
  await expect.poll(attempts).toEqual([mdPath]);

  await query.fill(printPath);
  await expect(button(md)).toHaveCount(0);
  await expect(button(print)).toHaveAttribute('aria-disabled','true');
  await button(print).press('Enter');
  expect(await attempts()).toEqual([mdPath]);
  await settle(0,false); // old result unmounted
  await expect(button(print)).not.toHaveAttribute('aria-disabled','true');
  await expect(search.getByRole('textbox')).toHaveCount(0);
  await button(print).press('Enter');
  await expect.poll(attempts).toEqual([mdPath,printPath]);
  await settle(1,false);
  const manual=search.getByRole('textbox',{name:'نص المسار للنسخ اليدوي : '+print,exact:true});
  await expect(manual).toHaveValue(printPath);
  await expect(manual).toHaveAttribute('dir','ltr');
  await expect(manual).toHaveAttribute('readonly','');
  await search.getByRole('button',{name:'تحديد نص المسار : '+print,exact:true}).press('Enter');
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((el:HTMLTextAreaElement)=>[el.selectionStart,el.selectionEnd])).toEqual([0,printPath.length]);
  await manual.press('Escape');
  await expect(manual).toHaveCount(0);
  await expect(button(print)).toBeFocused();
  await expect(query).toHaveValue(printPath);

  await query.fill(lecture);
  await expect(button(lecture)).toBeEnabled();
  await button(lecture).press('Enter');
  await expect.poll(attempts).toEqual([mdPath,printPath,lecturePath]);
  await query.fill('محاضرة ١٧');
  await expect(button(lecture)).toHaveCount(0);
  await expect(button(otherLecture)).toHaveAttribute('aria-disabled','true');
  await button(otherLecture).press('Enter');
  expect(await attempts()).toEqual([mdPath,printPath,lecturePath]);
  await settle(2,true);
  await expect(button(otherLecture)).not.toHaveAttribute('aria-disabled','true');
  await expect(search.getByText('تم نسخ المسار.',{exact:true})).toHaveCount(0);
  await button(otherLecture).press('Enter');
  const otherPath='resources/production-worksheets/'+otherLecture;
  await expect.poll(attempts).toEqual([mdPath,printPath,lecturePath,otherPath]);
  await settle(3,true);
  await expect(search.getByText('تم نسخ المسار.',{exact:true})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('scriptless native rubric paths retain exact text without interactive copy buttons',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route);
    const row=page.locator('[data-rubric-topic="python-backend-foundation"]');
    await row.locator('summary').press('Enter');
    await expect(row.locator('[data-rubric-extracted-path="markdown"]')).toHaveText(mdPath);
    await expect(row.locator('[data-rubric-extracted-path="print"]')).toHaveText(printPath);
    await expect(row.getByRole('button',{name:/نسخ المسار/})).toHaveCount(0);
    await expect(page.getByText('تم نسخ المسار.',{exact:true})).toHaveCount(0);
  }finally{await context.close();}
});
