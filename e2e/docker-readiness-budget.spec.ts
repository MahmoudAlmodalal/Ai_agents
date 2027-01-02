import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='docker-container-workflow';
const anchor='docker-readiness-budget-proof';
const title='مختبر الجاهزية: مهلة كل محاولة مش مهلة الانتظار كاملة';
const output=[
  'per try only: ready 6500ms',
  '  0 + cap 2000 -> 2000: timeout',
  '  3000 + cap 2000 -> 5000: timeout',
  '  6000 + cap 2000 -> 6500: ready',
  'overall limit: not_ready 5000ms',
  '  0 + cap 2000 -> 2000: timeout',
  '  3000 + cap 2000 -> 5000: timeout',
  'exact deadline: ready 5000ms',
  '  0 + cap 2000 -> 500: not_ready',
  '  1500 + cap 2000 -> 3500: not_ready',
  '  4500 + cap 500 -> 5000: ready',
  'beyond deadline: not_ready 5000ms',
  '  0 + cap 2000 -> 500: not_ready',
  '  1500 + cap 2000 -> 3500: not_ready',
  '  4500 + cap 500 -> 5000: timeout',
  'exact attempt cap: ready 2000ms',
  '  0 + cap 2000 -> 2000: ready',
  'ignored attempt cap: attempt_late 2500ms',
  '  0 + cap 2000 -> 2500: ready',
  'ignored cap with not ready: attempt_late 2500ms',
  '  0 + cap 2000 -> 2500: not_ready',
  'ignored timeout: late 5500ms',
  '  0 + cap 2000 -> 5500: ready',
  'denied first: access_denied 200ms',
  '  0 + cap 2000 -> 200: access_denied',
  'unknown reply: invalid_reply 100ms',
  '  0 + cap 2000 -> 100: unexpected',
  'timeout then denied: access_denied 3250ms',
  '  0 + cap 2000 -> 2000: timeout',
  '  3000 + cap 2000 -> 3250: access_denied',
  'late denied: attempt_late 2500ms',
  '  0 + cap 2000 -> 2500: access_denied',
  'chain reset: ready 5300ms; queue cap 2000',
  'chain shared: not_ready 5000ms; queue cap 1500',
  'chain edge: ready 5000ms; queue cap 1500',
  'chain denied: access_denied 100ms; queue NOT RUN',
  'chain exhausted: not_ready 5000ms; queue NOT RUN',
  'fresh within: recent_observations; ages db=999, queue=0',
  'fresh boundary: recent_observations; ages db=1000, queue=0',
  'fresh expired: stale_observation; ages db=1001, queue=0',
  'old at deadline: stale_observation; ages db=1500, queue=0',
  'reset exceeded: deadline_exceeded; ages NOT EVALUATED',
  'queue timeout: not_ready; ages NOT EVALUATED',
  'queue never checked: access_denied; ages NOT EVALUATED',
].join('\n');
function run(source:string){
  const execute=(code:string)=>spawnSync('python3',['-I','-c',code],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  const actual=execute(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim()).toBe(output);
  for(const [before,after,label] of [
    ['limit = min(PER_TRY, remaining) if bounded else PER_TRY','limit = PER_TRY','exact deadline'],
    ['if now - start > limit:','if False:','ignored attempt cap'],
    ['if now - start > limit:','if now - start >= limit:','per try only'],
    ['if bounded and now > budget:','if False:','ignored timeout'],
    ['if bounded and remaining <= 0:','if bounded and remaining < 0:','overall limit'],
    ['if observed == "access_denied":\n            return "access_denied", now, trace','if False: pass','denied first'],
    ['if observed not in ("not_ready", "timeout"):','if False:','unknown reply'],
    ['left = BUDGET - elapsed if shared else BUDGET','left = BUDGET','chain limit'],
    ['if status != "ready":','if False:','chain limit'],
    ['if left <= 0:','if left < 0:','chain no budget'],
    ['if any(age > max_age for _, age in ages):','if any(age >= max_age for _, age in ages):','fresh boundary'],
    ['if any(age > max_age for _, age in ages):','if False:','fresh expired'],
    ['elapsed - end','0','fresh within'],
    ['if elapsed > BUDGET:','if False:','reset exceeded'],
    ['if status != "ready":\n        return status, []','if False: pass','queue timeout'],
  ]){
    const wrong=source.replace(before,after);
    expect(wrong).not.toBe(source);
    const failed=execute(wrong);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError');
    expect(failed.stderr).toContain(label);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('readiness budget caps the final attempt and rejects late readiness (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const result=lab.getByLabel('مخرجات ميزانية الجاهزية المتوقعة');
      expect(await result.textContent()).toBe(output);
      expect(await result.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expect(lab).toContainText('ولا نبدأ قراءة جديدة عند الحد الإجمالي نفسه');
      await expect(lab).toContainText('لا ندّعي أننا أوقفنا ذلك الطلب عند 5000ms');
      await expect(lab).toContainText('المحاولة تجاوزت عقدها');
      await expect(lab).toContainText('حتى لو رجع not_ready عند 2500ms فالتجاوز حدث');
      await expect(lab).toContainText('الالتزام بالميزانية لم يحقق شرط الحداثة');
      await expect(lab).toContainText('عمر الرد منذ استلامه لا يثبت عمر القياس عند المصدر');
      await expect(lab).toContainText('لا يشغّل Docker أو HTTP أو قاعدة بيانات');
      await expect(lab).toContainText('لا نفترض أن إعادة المحاولة تصلح الصلاحيات');
      await expect(lab).toContainText('لا يثبت أنهما بقيتا جاهزتين في اللحظة نفسها');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر ميزانية الجاهزية'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'راجع الفرق بين الاتصال وجاهزية المخطط'}).press('Enter');
      await expect(page).toHaveURL('/learn/backend-database-deployment#backend-schema-readiness-proof');
      await expect(page.locator('#backend-schema-readiness-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both extracted offline ZIPs preserve the bounded simulated readiness evidence',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('مخرجات ميزانية الجاهزية المتوقعة').textContent()).toBe(output);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('ميزانية انتظار الجاهزية');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('genuine offline saved Docker lesson retains both timeout boundaries and its exact source',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  const route='/learn/'+slug+'#'+anchor;
  await page.goto(route);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const actual=(await lab.locator('pre code').textContent())!;
  expect(actual).toBe(source);run(actual);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('المحاولة تجاوزت عقدها');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
