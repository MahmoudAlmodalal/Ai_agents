import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const diagrams=[
  ['django-backend','Django Architecture Diagram','شرح مخطط معمارية Django'],
  ['fastapi-backend','FastAPI Architecture Diagram','شرح مخطط معمارية FastAPI'],
  ['auth-permissions','Auth Sequence Diagram','شرح مخطط المصادقة والصلاحيات'],
  ['services-selectors','Services and Selectors Diagram','شرح مخطط الخدمات والمحددات'],
] as const;

async function check(page:Page,name:string,description:string,archive=false){
  const svg=page.getByRole('img',{name,exact:true});
  await expect(svg).toBeVisible();
  const colors=await svg.evaluate((el,archive)=>{
    const root=el.querySelector('rect')!;
    const style=getComputedStyle(el);
    const probe=document.createElement('span');
    document.body.append(probe);
    const color=(key:string)=>{
      probe.style.color=style.getPropertyValue(key).trim();
      return getComputedStyle(probe).color;
    };
    const result={fill:getComputedStyle(root).fill,stroke:getComputedStyle(root).stroke,text:getComputedStyle(el.querySelector('text')!).fill,
      expectedFill:color(archive?'--surface':'--bg-surface'),expectedStroke:color(archive?'--line':'--border-color'),expectedText:color(archive?'--text':'--text-main'),width:el.getBoundingClientRect().width};
    probe.remove();
    return result;
  },archive);
  console.log(name,colors);
  expect(colors.fill).toBe(colors.expectedFill);
  expect(colors.stroke).toBe(colors.expectedStroke);
  expect(colors.text).toBe(colors.expectedText);
  expect(colors.fill).not.toBe(colors.text);
  expect(colors.width).toBeGreaterThanOrEqual(799);
  const region=svg.locator('..');
  await expect(region).toHaveAttribute('role','region');
  await expect(region).toHaveAccessibleDescription(/التمرير الأفقي/);
  await region.focus();
  await expect(region).toBeFocused();
  expect(await region.evaluate(el=>el.getBoundingClientRect().top-(document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0))).toBeGreaterThanOrEqual(-1);
  const position=()=>region.evaluate(el=>el.scrollLeft);
  const initial=await position();
  expect(await region.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeGreaterThan(100);
  async function settle(matches:(offset:number)=>boolean){
    let previous=NaN,stable=0;
    await expect.poll(async()=>{
      const current=await position();
      stable=matches(current)&&current===previous?stable+1:0;
      previous=current;
      return stable;
    },{intervals:[150,150,150,150]}).toBeGreaterThanOrEqual(2);
    return previous;
  }
  await region.press('ArrowRight');
  const right=await settle(left=>left>initial);
  await region.press('ArrowLeft');
  await settle(left=>left<right);
  expect(await position()).toBe(initial);
  const explanation=page.getByRole('region',{name:description,exact:true});
  await expect(explanation).toBeVisible();
  await expect(explanation.getByRole('listitem')).toHaveCount(3);
  if(name==='Django Architecture Diagram'){
    await expect(explanation).toContainText('makemigrations يولّد ملفات التهجير');
    await expect(explanation).toContainText('migrate يطبّقها');
  }else if(name==='Auth Sequence Diagram'){
    await expect(svg).toContainText('جلب سجل المستخدم والتجزئة المخزّنة');
    await expect(svg).toContainText('بعد تحقق الخادم');
    await expect(explanation).toContainText('لا يرسل التجزئة للواجهة');
  }else if(name==='Services and Selectors Diagram'){
    const arrows=svg.locator('path[marker-end="url(#arrow-selector)"]');
    await expect(arrows).toHaveCount(2);
    const colors=await arrows.evaluateAll(nodes=>nodes.map(node=>getComputedStyle(node).stroke));
    expect(colors).toEqual([colors[0],colors[0]]);
    expect(colors[0]).toBe(await svg.locator('#arrow-selector path').evaluate(el=>getComputedStyle(el).fill));
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({media:'print'});
  const printed=await svg.evaluate(el=>({width:el.getBoundingClientRect().width,box:el.parentElement!.clientWidth}));
  expect(printed.width).toBeGreaterThan(0);
  expect(printed.width).toBeLessThanOrEqual(printed.box+1);
  await page.emulateMedia({media:'screen'});
}
for(const javaScriptEnabled of [true,false]){
  test('backend diagrams have actual themed node colors and local keyboard scroll, scripts '+javaScriptEnabled,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      for(const [slug,name,description] of diagrams){
        await page.goto('/learn/'+slug);
        await check(page,name,description);
        if(javaScriptEnabled)await page.getByRole('img',{name,exact:true}).locator('..').screenshot({path:testInfo.outputPath(slug+'-diagram-mobile.png')});
      }
    }finally{await context.close();}
  });
}
test('both extracted ZIPs retain four backend diagrams and text alternatives in light and dark colors',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();const network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
    for(const [name,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.emulateMedia({colorScheme:kind==='materials'?'light':'dark'});
      for(const [slug,label,description] of diagrams){
        await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
        await check(reader,label,description,true);
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
