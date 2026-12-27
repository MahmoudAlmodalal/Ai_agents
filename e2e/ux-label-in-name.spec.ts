import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='ui-ux-pro-max-review',route='/learn/'+slug,id='ux-label-in-name-proof';
const title='مختبر المراجعة: النص المكتوب على الرابط، هل هو داخل اسم الوصول؟';

async function readAX(page:Page,id:string){
  const cdp=await page.context().newCDPSession(page);
  try{
    const {root}=await cdp.send('DOM.getDocument');
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#'+id});
    const {nodes}=await cdp.send('Accessibility.getPartialAXTree',{nodeId,fetchRelatives:false});
    const node=nodes.find(item=>item.role?.value==='link'&&!item.ignored);
    expect(node,id).toBeTruthy();
    return {name:String(node!.name?.value??''),description:String(node!.description?.value??'')};
  }finally{await cdp.detach();}
}
async function verifyLab(page:Page){
  const items=[
    ['bad','تفاصيل المعدة','اقرأ الكاميرا',''],
    ['good','تفاصيل المعدة','تفاصيل المعدة CAM-01',''],
    ['ordered','تفاصيل المعدة','CAM-02 تفاصيل المعدة',''],
    ['described','تفاصيل المعدة','تفاصيل المعدة','معرف المعدة CAM-03'],
    ['icon','','تفاصيل المعدة CAM-04',''],
  ];
  for(const [id,visible,name,description] of items){
    const locator=page.locator('#'+id);
    expect((await locator.innerText()).trim()).toBe(visible);
    const ax=await readAX(page,id);expect(ax).toEqual({name,description});
    await expect(locator).toHaveAccessibleName(name);
    if(description)await expect(locator).toHaveAccessibleDescription(description);
    expect((await locator.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await locator.boundingBox())!.width).toBeGreaterThanOrEqual(44);
  }
  for(const id of ['bad','good']){
    await page.locator('#'+id).press('Enter');await expect(page.locator('#reference')).toBeFocused();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe((await page.viewportSize())!.width);
}

for(const javaScriptEnabled of [true,false]){
  test('UX label in name example is accessible from the actual reader (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;expect(source).toContain('aria-labelledby="context visible-label"');
      const summary=example.locator('summary');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');await expect(example.locator('details')).toContainText('الوصف لا يضاف تلقائيًا إلى الاسم');
      await expect(example).toContainText('لا تدّعِ تشغيلهما');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);await example.getByRole('button',{name:'نسخ مختبر التسمية المرئية واسم الوصول'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('UX label in name exact HTML measures real Chromium AX names separately from descriptions and detects three variations',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');mkdirSync(root,{recursive:true});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const lab=await context.newPage(),network:string[]=[];lab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    const file=root+'/ux_label_in_name_lab.html';writeFileSync(file,source,'utf8');
    await lab.goto(pathToFileURL(file).href);await verifyLab(lab);
    await lab.setViewportSize({width:1280,height:900});await lab.goto(pathToFileURL(file).href);await verifyLab(lab);
    for(const [name,variant,item,want] of [
      ['reorder',source.replace('aria-labelledby="context visible-label"','aria-labelledby="visible-label context"'),'ordered',{name:'تفاصيل المعدة CAM-02',description:''}],
      ['rename',source.replace('aria-label="تفاصيل المعدة CAM-01"','aria-label="اقرأ الكاميرا"'),'good',{name:'اقرأ الكاميرا',description:''}],
      ['remove-description',source.replace(' aria-describedby="detail"',''),'described',{name:'تفاصيل المعدة',description:''}],
    ] as const){
      expect(variant).not.toBe(source);const file=root+'/'+name+'.html';writeFileSync(file,variant,'utf8');await lab.goto(pathToFileURL(file).href);
      expect(await readAX(lab,item)).toEqual(want);
      expect(await lab.locator('#'+item).innerText()).toBe('تفاصيل المعدة');
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('UX label in name source reopens from a genuine offline saved lesson',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const example=fresh.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();expect(await example.locator('pre code').textContent()).toBe(source);
  await example.locator('summary').press('Enter');await expect(example.locator('details')).toContainText('الوصف لا يضاف تلقائيًا إلى الاسم');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives preserve UX label in name exact source and measured behavior without network',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),runner=await context.newPage(),network:string[]=[];
    for(const tab of [reader,runner])tab.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();expect(await example.locator('pre code').textContent()).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');await expect(example).toContainText('الوصف لا يضاف تلقائيًا إلى الاسم');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر التسمية المرئية');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      const file=root+'/ux-label-in-name-copy.html';writeFileSync(file,source,'utf8');await runner.goto(pathToFileURL(file).href);await verifyLab(runner);
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
