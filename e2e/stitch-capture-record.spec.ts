import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';
import {BORROWHUB_SCREEN_ROUTES} from '../src/data/borrowHubScreenRoutes';

const slug='stitch-mcp-integration',route='/learn/'+slug;
const labId='stitch-screenshot-scale-proof',templateId='stitch-capture-record-template';
const title='قالب سجل اللقطة ضمن وثيقة مراجع الشاشات';
const marker='## Optional Screenshot Capture Record — one actual capture per record';
const blank=[
  '- Local screen ID: UNKNOWN',
  '- Approved revision / reference: UNKNOWN',
  '- Visible role / state / direction: UNKNOWN',
  '- Image path / source: UNKNOWN',
  '- CSS viewport (width x height, CSS px) / evidence: UNKNOWN',
  '- Image dimensions (width x height, image px): UNKNOWN',
  '- Device pixel ratio (DPR) / evidence: UNKNOWN',
  '- Capture scale / method / evidence: UNKNOWN',
  '- Cropping / resizing: UNKNOWN',
  '- Observed spacing (value, unit, source): UNKNOWN',
  '- Approved spacing token / approval source: UNKNOWN',
  '- Unresolved fields / reason: UNKNOWN',
  '- Review status: Not Run',
  '- Duplicate this blank record for each actual capture. Record separately from Stitch connection status.',
];
function verifyMarkdown(source:string){
  const start=source.indexOf(marker),end=source.indexOf('## Illustrative Palette',start);
  expect(start).toBeGreaterThan(0);expect(end).toBeGreaterThan(start);
  expect(source.split(marker)).toHaveLength(2);
  expect(source.slice(start,end).trim().split('\n')).toEqual([marker,...blank]);
  const rows=source.split('\n').filter(line=>line.startsWith('| SCR-'));
  expect(rows).toHaveLength(6);
  for(const [id,route] of Object.entries(BORROWHUB_SCREEN_ROUTES)){
    const row=rows.find(line=>line.startsWith('| '+id+' |'));
    expect(row).toContain(' / '+route+' |');
    expect(row).toContain('| UNKNOWN | UNKNOWN | Not Run |');
  }
  expect(source).toContain('Stitch MCP connection: Not Run in this example');
  expect(source).toContain('Repository exclusion/track-history verification: Not Run');
}
async function followTemplate(page:Page,base:string){
  const lab=page.locator('#'+labId).locator('..');
  const link=lab.getByRole('link',{name:'افتح قالب سجل اللقطة لمشروعك',exact:true});
  expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await link.press('Enter');await expect(page).toHaveURL(base+'#'+templateId);
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.getByRole('heading',{name:title,exact:true})).toBeFocused();
  await expect(region.getByRole('heading',{name:title,exact:true})).toBeInViewport();
  await expect(region).toContainText('ارتفاعها وعرض CSS وكثافة الجهاز وطريقة الالتقاط والتوكن المعتمد تبقى UNKNOWN');
  await expect(region).toContainText('لا تنقل أرقام مختبر المتصفح إلى سجل مشروعك');
  const source=(await region.locator('pre code').textContent())!;
  verifyMarkdown(source);
  return {region,source};
}
async function returnToLab(page:Page,base:string){
  const region=page.getByRole('region',{name:title,exact:true});
  const back=region.getByRole('link',{name:'ارجع لمختبر عرض اللقطة',exact:true});
  expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await back.press('Enter');await expect(page).toHaveURL(base+'#'+labId);
  await expect(page.locator('#'+labId)).toBeFocused();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
}
for(const javaScriptEnabled of [true,false]){
  test('Stitch capture record is directly reachable and blank (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+labId);
      const {region,source}=await followTemplate(page,route);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await region.getByRole('button',{name:'نسخ نموذج STITCH_SCREEN_REFERENCES.md',exact:true}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await returnToLab(page,route);
    }finally{await context.close();}
  });
}
test('Stitch capture record reopens and remains blank in a genuinely offline saved lesson',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+labId);
  const online=await followTemplate(page,route);
  const source=online.source;await returnToLab(page,route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+labId))?.fromServiceWorker()).toBe(true);
  expect((await followTemplate(fresh,route)).source).toBe(source);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await returnToLab(fresh,route);
});
test('both extracted archives contain the exact optional blank Stitch capture record and reciprocal links',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+labId);const {source}=await followTemplate(page,route);
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const local=pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href;
      await reader.goto(local+'#'+labId);
      expect((await followTemplate(reader,local)).source).toBe(source);
      await returnToLab(reader,local);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
