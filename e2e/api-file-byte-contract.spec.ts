import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug='backend-architecture-api-contracts';
const anchor='api-file-byte-contract-proof';
const title='مختبر: اسم ملف JSON مش دليل على محتواه';
const expectedOutput=[
  'valid: 13 bytes, read 13 -> PREVIEW',
  'wrong suffix: 13 bytes, read 0 -> METADATA',
  'wrong type: 13 bytes, read 0 -> METADATA',
  'not JSON: 10 bytes, read 10 -> JSON',
  'bad UTF8: 1 bytes, read 1 -> ENCODING',
  'wrong shape: 10 bytes, read 10 -> SHAPE',
  'duplicate: 23 bytes, read 23 -> JSON',
  'exact limit: 64 bytes, read 64 -> PREVIEW',
  'over limit: 65 bytes, read 65 -> SIZE',
  'large: 1000 bytes, read 65 -> SIZE',
].join('\n');

function run(source:string){
  const execution=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  expect(execution.status,execution.stderr).toBe(0);
  expect(execution.stderr).toBe('');
  expect(execution.stdout.trim()).toBe(expectedOutput);
}

for(const javaScriptEnabled of [true,false]){
  test('actual UTF-8 JSON file bytes differ from declared metadata (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      expect(source).toContain('stream.read(MAX_BYTES + 1)');
      expect(source).toContain('object_pairs_hook=unique_object');
      expect(source).toContain('len(edge.decode("utf-8")) < MAX_BYTES');
      run(source);
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      const output=lab.getByLabel('مخرجات عقد الملف المتوقعة');
      expect(await output.textContent()).toBe(expectedOutput);
      expect(await output.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expect(lab).toContainText('الرفض لا ينتج معاينة');
      await expect(lab).toContainText('تدفق حقيقي قد يعيد قراءات جزئية');
      await expect(lab).toContainText('لم نفحص HTTP أو multipart');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر عقد الملف'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      await lab.getByRole('link',{name:'راجع عقد JSON الخام وتكرار المفاتيح'}).press('Enter');
      await expect(page.locator('#api-request-contract-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted archives preserve runnable file byte contract and scope',async({page,browser},testInfo)=>{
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
      expect(await lab.getByLabel('مخرجات عقد الملف المتوقعة').textContent()).toBe(expectedOutput);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('المعاينة المحلية لا تثبت رفعًا');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
