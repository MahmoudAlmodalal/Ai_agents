import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='mcp-protocol', route='/learn/'+slug;
const id='mcp-tool-binding-proof';
const title='مختبر MCP: نفس اسم الأداة، هل تعني نفس التفويض؟';
const run=(source:string)=>spawnSync('python3',['-I','-B','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'name-only lookup: design-B, not the intended design-A',
    "exact: planning-match; route=('design-A', 'set_review_state')",
    'other server: connection-or-tool-mismatch; route=None',
    'new connection: connection-or-tool-mismatch; route=None',
    'changed descriptor: descriptor-changed; route=None',
    'changed arguments: arguments-changed; route=None',
    'disabled: capability-disabled; route=None',
    'missing: unavailable; route=None',
    'no approval: approval-required; route=None',
    "same args different order: planning-match; route=('design-A', 'set_review_state')",
    "same revision: planning-match; route=('design-A', 'set_review_state')",
    'new revision: resource-revision-changed; route=None',
    'only other server known: resource-revision-unknown; route=None',
    'no reviewed revision: resource-revision-unknown; route=None',
    'approval revoked: approval-required; route=None',
    "fresh revision review: planning-match; route=('design-A', 'set_review_state')",
    'Host fixture only; dispatch, MCP, identity and actual permissions NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['if actual[:3] != approved[:3]:','if actual[2] != approved[2]:',"('other server'"],
    ['if actual[:3] != approved[:3]:','if (actual[0],actual[2]) != (approved[0],approved[2]):',"('new connection'"],
    ['if actual[3] != approved[3]:','if False:',"('changed descriptor'"],
    ['if actual[4] != approved[4]:','if False:',"('changed arguments'"],
    ['if key not in enabled:','if False:',"('disabled'"],
    ['if current != reviewed_revision:','if False:',"('new revision'"],
    ['current = observed.get((key[0], args["screen"]))','current = next((rev for (server, screen), rev in observed.items() if screen == args["screen"]), None)',"('only other server known'"],
    ['if current is None or reviewed_revision is None:','if current is None:',"('no reviewed revision'"],
    ['if decision[0] != "planning-match":','if False:',"('approval revoked'"],

  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError: '+diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual MCP host fixture binds approved tool to connection and descriptor scripts '+javaScriptEnabled, async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('ترفض الخادم الآخر وإعادة الاتصال');
      await expect(lab.locator('details')).toContainText('لا يمكن استعارة REV-1');
      await expect(lab.locator('details')).toContainText('إعادة ترتيب مفاتيح JSON');
      await expect(lab).toContainText('لا يختبر بروتوكولًا أو خادمًا أو إذنًا فعليًا');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر ربط تفويض أداة MCP'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع لماذا رد الأداة لا يمنح التفويض'}).press('Enter');
      await expect(page.locator('#mcp-result-authority-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('genuine saved Python lesson keeps MCP tool binding sample and authoritative version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('إعادة ترتيب مفاتيح JSON');
  await expect(lab.locator('details')).toContainText('لا يمكن استعارة REV-1');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve MCP tool binding source, example and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('إعادة ترتيب مفاتيح JSON');
      await expect(lab).toContainText('لا يمكن استعارة REV-1');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر ربط الأداة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع لماذا رد الأداة لا يمنح التفويض'}).press('Enter');
      await expect(reader.locator('#mcp-result-authority-proof')).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
