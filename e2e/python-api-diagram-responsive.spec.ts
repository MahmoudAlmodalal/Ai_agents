import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const cases=[
  ['python-backend-foundation','مخطط معمارية بيئة عمل Python','شرح بيئة تشغيل Python',260,'البيئة الافتراضية لا تعزل صلاحيات الملفات'],
  ['postgresql-database-setup','مخطط الفصل بين تخطيط وتطبيق قاعدة البيانات','شرح تخطيط وتطبيق PostgreSQL',260,'توليد ملف الترحيل لا يثبت تطبيقه'],
  ['backend-architecture-api-contracts','مخطط معمارية وعقود API','شرح مخطط معالجة طلب API',280,'رمز النجاح لا يثبت الحفظ الفعلي'],
] as const;

async function verify(page:Page,[slug,label,description,height,limit]:typeof cases[number]){
  const svg=page.getByRole('img',{name:label,exact:true});
  await expect(svg).toBeVisible();
  const size=await svg.evaluate(el=>({w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height}));
  console.log(slug,size);
  expect(size.w).toBeGreaterThanOrEqual(839);
  expect(size.w/size.h).toBeCloseTo(840/height,1);
  await expect(svg).toHaveAttribute('width','840');
  await expect(svg).toHaveAttribute('height',String(height));
  const ground=svg.locator('rect[data-diagram-ground]');
  await expect(ground).toHaveAttribute('fill','#0f172a');
  expect(await ground.evaluate(el=>getComputedStyle(el).fill)).toBe('rgb(15, 23, 42)');
  const viewport=svg.locator('..');
  await expect(viewport).toHaveAttribute('role','region');
  await expect(viewport).toHaveAccessibleDescription(/التمرير الأفقي/);
  await viewport.focus();
  await expect(viewport).toBeFocused();
  expect(await viewport.evaluate(el=>el.getBoundingClientRect().top-(document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0))).toBeGreaterThanOrEqual(-1);
  const offset=()=>viewport.evaluate(el=>el.scrollLeft);
  expect(await viewport.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeGreaterThan(100);
  const initial=await offset();
  async function settle(matches:(left:number)=>boolean){
    let previous=NaN,stable=0;
    await expect.poll(async()=>{
      const left=await offset();
      stable=matches(left)&&left===previous?stable+1:0;
      previous=left;return stable;
    },{intervals:[150,150,150,150]}).toBeGreaterThanOrEqual(2);
    return previous;
  }
  await viewport.press('ArrowRight');
  const right=await settle(x=>x>initial);
  await viewport.press('ArrowLeft');
  await settle(x=>x<right);
  expect(await offset()).toBe(initial);
  const explanation=page.getByRole('region',{name:description,exact:true});
  await expect(explanation).toBeVisible();
  await expect(explanation.getByRole('listitem')).toHaveCount(3);
  await expect(explanation).toContainText(limit);
  if(slug==='postgresql-database-setup'){
    await expect(svg).toContainText('افحص قابلية التراجع');
    await expect(svg).toContainText('تحقق من المخطط والقيم');
  }
  if(slug==='python-backend-foundation'){
    await expect(svg).toContainText('افحص عدم تتبع القيم في Git');
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({media:'print'});
  const print=await svg.evaluate(el=>({w:el.getBoundingClientRect().width,box:el.parentElement!.clientWidth}));
  expect(print.w).toBeGreaterThan(0);expect(print.w).toBeLessThanOrEqual(print.box+1);
  await page.emulateMedia({media:'screen'});
}
for(const javaScriptEnabled of [true,false]){
  test('Python and API diagrams retain 840px coordinate size and distinguish plans from observed storage, scripts '+javaScriptEnabled,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      for(const item of cases){
        await page.goto('/learn/'+item[0]);
        await verify(page,item);
        if(javaScriptEnabled)await page.getByRole('img',{name:item[1],exact:true}).locator('..').screenshot({path:testInfo.outputPath(item[0]+'-mobile.png')});
      }
    }finally{await context.close();}
  });
}
test('both ZIPs preserve three scrollable Python and API diagrams with dark ground and text alternatives',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();const network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      await reader.emulateMedia({colorScheme:kind==='materials'?'light':'dark'});
      for(const item of cases){
        await reader.goto(pathToFileURL(root+'/course/topics/'+item[0]+'/lesson.html').href);
        await verify(reader,item);
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
