import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const diagrams=[
  ['stitch-mcp-integration','مخطط معمارية ربط Stitch MCP وإدارة الأسرار والبديل اليدوي','شرح مسار ربط Stitch MCP'],
  ['design-md-spec','مخطط استخراج وثيقة DESIGN.md والمراجعة التعليمية للمطابقة','شرح مسار استخراج وثيقة التصميم'],
] as const;

async function verifyDiagram(page:Page,label:string,description:string){
  const svg=page.getByRole('img',{name:label,exact:true});
  await expect(svg).toBeVisible();
  const initial=await svg.evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height,attribute:el.getAttribute('height')}));
  console.log(label,initial);
  expect(initial.width).toBeGreaterThanOrEqual(799);
  expect(initial.width/initial.height).toBeCloseTo(800/370,1);
  await expect(svg).toHaveAttribute('height','370');
  const viewport=svg.locator('..');
  await expect(viewport).toHaveAttribute('role','region');
  await expect(viewport).toHaveAttribute('tabindex','0');
  await expect(viewport).toHaveAccessibleDescription(/التمرير الأفقي/);
  const size=()=>viewport.evaluate(el=>({width:el.clientWidth,scroll:el.scrollWidth,left:el.scrollLeft}));
  const before=await size();
  expect(before.scroll).toBeGreaterThan(before.width+100);
  await viewport.focus();
  await expect(viewport).toBeFocused();
  const clearance=await viewport.evaluate(el=>el.getBoundingClientRect().top-(document.querySelector('.site-header-main')?.getBoundingClientRect().bottom??0));
  expect(clearance).toBeGreaterThanOrEqual(-1);
  // Chromium animates native keyboard scrolling. Observe the settled
  // offset, including when the page's own JavaScript is disabled.
  async function settle(matches:(offset:number)=>boolean){
    let previous=NaN,stable=0;
    await expect.poll(async()=>{
      const current=(await size()).left;
      stable=matches(current)&&current===previous?stable+1:0;
      previous=current;
      return stable;
    },{intervals:[150,150,150,150]}).toBeGreaterThanOrEqual(2);
    return previous;
  }
  await viewport.press('ArrowRight');
  const right=await settle(left=>left>before.left);
  await viewport.press('ArrowLeft');
  await settle(left=>left<right);
  expect((await size()).left).toBe(before.left);
  await expect(viewport).toBeFocused();
  const summary=page.getByRole('region',{name:description,exact:true});
  await expect(summary).toBeVisible();
  await expect(summary.getByRole('listitem')).toHaveCount(3);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  // Print the complete figure rather than a clipped scroll viewport.
  await page.emulateMedia({media:'print'});
  const print=await svg.evaluate(el=>({svg:el.getBoundingClientRect().width,box:el.parentElement!.clientWidth}));
  expect(print.svg).toBeGreaterThan(0);
  expect(print.svg).toBeLessThanOrEqual(print.box+1);
  await page.emulateMedia({media:'screen'});
}

for(const javaScriptEnabled of [true,false]){
  test('Stitch diagrams stay readable at native size and keyboard scroll inside the phone viewport, scripts '+javaScriptEnabled,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      const errors:string[]=[];
      page.on('console',m=>{if(m.text().includes('<svg> attribute height'))errors.push(m.text())});
      for(const [slug,label,description] of diagrams){
        await page.goto('/learn/'+slug);
        await verifyDiagram(page,label,description);
        if(javaScriptEnabled){
          await page.getByRole('img',{name:label,exact:true}).locator('..').screenshot({path:testInfo.outputPath(slug+'-mobile-scroll.png')});
          await page.getByRole('region',{name:description,exact:true}).screenshot({path:testInfo.outputPath(slug+'-mobile-text.png')});
        }
        await page.setViewportSize({width:1280,height:800});
        const desktop=await page.getByRole('img',{name:label,exact:true}).evaluate(el=>({width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}));
        expect(desktop.width).toBeGreaterThanOrEqual(799);
        expect(desktop.width/desktop.height).toBeCloseTo(800/370,1);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(1280);
        await page.setViewportSize({width:320,height:800});
      }
      expect(errors).toEqual([]);
    }finally{await context.close();}
  });
}
test('both extracted ZIPs preserve readable Stitch diagram scroll and text equivalents without network',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({javaScriptEnabled:false,offline:true,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const network:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.emulateMedia({colorScheme:kind==='materials'?'light':'dark'});
      for(const [slug,name,description] of diagrams){
        await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
        await verifyDiagram(reader,name,description);
        const svg=reader.getByRole('img',{name,exact:true});
        const colors=await svg.evaluate(el=>({
          bg:getComputedStyle(el.querySelector('rect')!).fill,
          expected:getComputedStyle(el).getPropertyValue('--surface').trim(),
          text:getComputedStyle(el.querySelector('text[fill="var(--text-main)"]')!).fill,
        }));
        const expectedColor=await reader.evaluate(value=>{const probe=document.createElement('span');probe.style.color=value;document.body.append(probe);const color=getComputedStyle(probe).color;probe.remove();return color;},colors.expected);
        expect(colors.bg).toBe(expectedColor);
        expect(colors.text).not.toBe(colors.bg);
      }
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
