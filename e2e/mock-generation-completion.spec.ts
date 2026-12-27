import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='google-ai-studio', route='/learn/'+slug;
const id='mock-generation-completion-proof';
const title='مختبر مخرجات النموذج: JSON كامل، هل انتهى التوليد بنجاح؟';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module','-e',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'complete: READY_FOR_REVIEW; rows=2',
    'same bytes while streaming: PENDING; rows=not-confirmed',
    'same bytes after limit: INCOMPLETE; rows=not-confirmed',
    'same bytes but blocked: BLOCKED; rows=not-confirmed',
    'same bytes unknown: COMPLETION_UNKNOWN; rows=not-confirmed',
    'unknown state: COMPLETION_UNKNOWN; rows=not-confirmed',
    'no content: NO_CONTENT; rows=not-confirmed',
    'cut JSON: INVALID_JSON; rows=not-confirmed',
    'empty: CONTRACT_MISMATCH; rows=not-confirmed',
    'wrong reference: CONTRACT_MISMATCH; rows=not-confirmed',
    'duplicate: CONTRACT_MISMATCH; rows=not-confirmed',
    'reordered: READY_FOR_REVIEW; rows=2',
    'Host fixture only; provider, API, import and storage NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['if (record.state !== "complete")','if (false)','same bytes while streaming'],
    ['EXPECTED.get(row.id) !== row.categoryId','false','wrong reference'],
    ['rows.length !== EXPECTED.size','false','empty'],
    ['seen.has(row.id)','false','duplicate'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual Node model fixture distinguishes complete JSON and generation state scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('نفس النص الكامل في خمس حالات');
      await expect(lab.locator('details')).toContainText('الاكتمال لا يكفي لتجاوز فحص العقد');
      await expect(lab).toContainText('لم يُنفّذ مزود أو API أو استيراد أو قاعدة بيانات فعلية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر اكتمال مخرجات النموذج'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع عقد JSON الخام'}).press('Enter');
      await expect(page).toHaveURL('/learn/backend-architecture-api-contracts#api-request-contract-proof');
      await expect(page.locator('#api-request-contract-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('genuine saved Python lesson keeps generation completion sample and authoritative version offline',async({page,context})=>{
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
  await expect(lab.locator('details')).toContainText('الاكتمال لا يكفي لتجاوز فحص العقد');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve generation completion source, example and blank rubric',async({page,browser},testInfo)=>{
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
      await expect(lab).toContainText('الاكتمال لا يكفي لتجاوز فحص العقد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('مختبر اكتمال التوليد');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع عقد JSON الخام'}).press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/backend-architecture-api-contracts/lesson.html').href+'#api-request-contract-proof');
      await expect(reader.locator('#api-request-contract-proof')).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
