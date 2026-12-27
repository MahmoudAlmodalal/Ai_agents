import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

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
  'ignored timeout: late 5500ms',
  '  0 + cap 2000 -> 5500: ready',
].join('\n');
function run(source:string){
  const execute=(code:string)=>spawnSync('python3',['-I','-c',code],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  const actual=execute(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim()).toBe(output);
  const wrong=source.replace('limit = min(PER_TRY, remaining) if bounded else PER_TRY','limit = PER_TRY');
  expect(wrong).not.toBe(source);
  const failed=execute(wrong);
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain('AssertionError');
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
      await expect(lab).toContainText('ولا نبدأ قراءة جديدة عند الحد نفسه');
      await expect(lab).toContainText('لا ندّعي أننا أوقفنا ذلك الطلب عند 5000ms');
      await expect(lab).toContainText('لا يشغّل Docker أو HTTP أو قاعدة بيانات');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر ميزانية الجاهزية'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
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
