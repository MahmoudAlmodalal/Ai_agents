import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug='redis-optional-infrastructure';
const anchor='cache-shared-miss-proof';
const title='مختبر: ثلاث قراءات لمفتاح غائب، كم مرة وصلنا للمصدر؟';
const output=[
  'separate: 3 results, 3 source reads',
  'next hit: no additional source read',
  'shared: 3 results, 1 source reads',
  'next hit: no additional source read',
  'shared/failure: 3 errors, 1 source read, no cache',
  'after recovery: source reads 2 cached Camera',
  'next hit: no additional source read',
].join('\n');
function run(source:string){
  const execute=(code:string)=>spawnSync('python3',['-I','-c',code],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000,
  });
  const proof=execute(source);
  expect(proof.status,proof.stderr).toBe(0);
  expect(proof.stderr).toBe('');
  expect(proof.stdout.trim()).toBe(output);
  // Disabling reuse must be caught by the real read-count assertions.
  const wrong=source.replace('task = pending.get(key) if shared else None','task = None');
  expect(wrong).not.toBe(source);
  const failed=execute(wrong);
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain('AssertionError');
}

for(const javaScriptEnabled of [true,false]){
  test('asynchronous misses share a source read but not a failed cached result (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      expect(source).toContain('await joined.wait()');
      expect(source).toContain('release_source.set()');
      run(source);
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      const result=lab.getByLabel('مخرجات دمج قراءة المخبأ المتوقعة');
      expect(await result.textContent()).toBe(output);
      expect(await result.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expect(lab).toContainText('لم نكرر الطلبات السابقة آليًا');
      await expect(lab).toContainText('لا تثبت تنسيقًا بين عمليات أو أجهزة');
      await expect(lab).toContainText('لم نختبر إلغاء أحد المنتظرين');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر دمج قراءة المخبأ'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'راجع مشكلة إعادة ملء قيمة قديمة بعد الإبطال'}).press('Enter');
      await expect(page.locator('#cache-late-refill-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted offline ZIPs preserve exact source and limitations of the shared miss example',async({page,browser},testInfo)=>{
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
      expect(await lab.getByLabel('مخرجات دمج قراءة المخبأ المتوقعة').textContent()).toBe(output);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قراءات متزامنة لمفتاح غائب');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
