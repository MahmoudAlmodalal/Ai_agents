import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getAllTopics} from '../src/lib/topicRegistry';

const slug='stitch-reference-screen';
const label='رسم تخطيطي للشاشة المرجعية تصفح المعدات';

async function verify(page:Page){
  const svg=page.getByRole('img',{name:label,exact:true});
  await expect(svg).toBeVisible();
  const dimensions=await svg.evaluate(el=>({w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height}));
  console.log('reference screen',dimensions);
  expect(dimensions.w).toBeGreaterThanOrEqual(799);
  expect(dimensions.w/dimensions.h).toBeCloseTo(800/420,1);
  await expect(svg).toHaveAttribute('width','800');
  await expect(svg).toHaveAttribute('height','420');
  await expect(svg).toHaveAttribute('direction','ltr');
  const viewport=svg.locator('..');
  await expect(viewport).toHaveAttribute('role','region');
  await expect(viewport).toHaveAttribute('dir','rtl');
  await expect(viewport).toHaveAccessibleDescription(/التمرير الأفقي/);
  await viewport.focus();
  await expect(viewport).toBeFocused();
  expect(await viewport.evaluate(el=>el.getBoundingClientRect().top-(document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0))).toBeGreaterThanOrEqual(-1);
  const offset=()=>viewport.evaluate(el=>el.scrollLeft);
  expect(await offset()).toBe(0);
  // The preview starts at the right edge with the first available card.
  const placement=await svg.evaluate(el=>({right:el.getBoundingClientRect().right,containerRight:el.parentElement!.getBoundingClientRect().right}));
  expect(placement.right).toBeLessThanOrEqual(placement.containerRight+1);
  expect(await viewport.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeGreaterThan(100);
  async function settle(matches:(x:number)=>boolean){
    let previous=NaN,stable=0;
    await expect.poll(async()=>{
      const x=await offset();stable=matches(x)&&x===previous?stable+1:0;previous=x;return stable;
    },{intervals:[150,150,150,150]}).toBeGreaterThanOrEqual(2);
    return previous;
  }
  await viewport.press('ArrowLeft');
  const left=await settle(x=>x<0);
  await viewport.press('ArrowRight');await settle(x=>x>left);
  expect(await offset()).toBe(0);
  await expect(svg.locator('text').filter({hasText:'عرض التفاصيل'})).toHaveCount(2);
  await expect(svg.locator('text').filter({hasText:'طلب استعارة'})).toHaveCount(0);
  await expect(svg.locator('rect[data-diagram-ground]')).toHaveAttribute('fill','#0f172a');
  const summary=page.getByRole('region',{name:'شرح الشاشة المرجعية BorrowHub',exact:true});
  await expect(summary.getByRole('listitem')).toHaveCount(3);
  await expect(summary).toContainText('فتح التفاصيل لا ينشئ طلبًا');
  await expect(summary).toContainText('رسم توضيحي غير تفاعلي');
  await expect(summary).toContainText('ليس قياسًا');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({media:'print'});
  const print=await svg.evaluate(el=>({w:el.getBoundingClientRect().width,box:el.parentElement!.clientWidth}));
  expect(print.w).toBeGreaterThan(0);expect(print.w).toBeLessThanOrEqual(print.box+1);
  await page.emulateMedia({media:'screen'});
}

test('all 22 authored viewBox diagrams are explicitly sized and have named native scroll regions',()=>{
  const inventory=getAllTopics().flatMap(t=>[...t.htmlContent.matchAll(/<svg\b[^>]*\bviewBox="0 0 (\d+) (\d+)"[^>]*>/g)].map(m=>({slug:t.slug,tag:m[0],width:m[1],height:m[2],before:t.htmlContent.slice(0,m.index)})));
  expect(inventory).toHaveLength(22);
  for(const item of inventory){
    expect(item.tag,item.slug).toContain('width="'+item.width+'"');
    expect(item.tag,item.slug).toContain('height="'+item.height+'"');
    expect(item.tag,item.slug).toContain('role="img"');
    expect(item.tag,item.slug).toMatch(/aria-label="[^"]+"/);
    const parent=item.before.slice(item.before.lastIndexOf('<div'));
    expect(parent,item.slug).toContain('data-authored-diagram-scroll');
    expect(parent,item.slug).toContain('role="region"');
    expect(parent,item.slug).toContain('tabindex="0"');
    expect(parent,item.slug).toMatch(/aria-describedby="[^"]+"/);
  }
});
for(const javaScriptEnabled of [true,false]){
  test('RTL reference screen starts at the right and uses native keyboard scrolling at 320px, scripts '+javaScriptEnabled,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug);
      await verify(page);
      if(javaScriptEnabled)await page.getByRole('img',{name:label,exact:true}).locator('..').screenshot({path:testInfo.outputPath('reference-screen-mobile.png')});
    }finally{await context.close();}
  });
}
test('both ZIPs preserve the RTL illustration and its textual explanation offline',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      await verify(reader);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
