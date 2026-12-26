import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';

const route='/learn/services-selectors',id='services-outbox-retry-proof';
const title='مختبر: الطلب محفوظ، بس كيف نضمن ما يضيع حدث التنبيه أو يتكرر أثره؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'rollback: no request or event',
    'committed, before delivery: pending E1',
    'receiver committed, source still pending: one effect',
    'retry: two attempts, one effect, source sent',
    'next scan: no pending event',
    'Synthetic sequential SQLite only; network and OS crash NOT RUN',
  ]);
  const mutations=[
    {text:source.replace('if inserted:', 'if True:'), expected:'receiver committed, source still pending: one effect'},
    {text:source.replace('db.execute("INSERT INTO requests VALUES (?)", (request_id,))','db.execute("INSERT INTO requests VALUES (?)", (request_id,))\n            db.commit()'),expected:''},
  ];
  for(const mutation of mutations){
    expect(mutation.text).not.toBe(source);
    const failed=run(mutation.text);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain('AssertionError');
    if(mutation.expected)expect(failed.stdout).toContain(mutation.expected);
    else expect(failed.stdout).toBe('');
  }
}
for(const javaScriptEnabled of [true,false]){
  test('outbox example uses actual local transactions, retries and exact readback (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('محاولتان، إيصال واحد، أثر واحد');
      await expect(lab).toContainText('ليس انهيار عملية OS مُنفّذًا');
      await expect(lab).toContainText('لا تَعِد بتسليم خارجي exactly-once');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر سجل الإرسال المؤجل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمثال فشل التنبيه بعد الالتزام'}).press('Enter');
      await expect(page.locator('#services-on-commit-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both extracted ZIPs preserve exact outbox source, readback and native return',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/services-selectors/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('محاولتان، إيصال واحد، أثر واحد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
