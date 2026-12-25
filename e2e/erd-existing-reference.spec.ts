import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug='relational-erd-design';
const anchor='erd-existing-reference-proof';
const title='فحص ERD: القيد صار مفعّل، شو صار بالبيانات القديمة؟';
const output=[
  "integrity_check: [('ok',)]",
  "foreign_key_check: [('items', 2, 'categories', 0)]",
  'new invalid reference: rejected',
  'remaining rows: [(1, 1), (2, 99)]',
];

function runCode(code:string){
  const run=spawnSync('python3',['-I','-c',code],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
  expect(run.status,run.stderr).toBe(0);
  expect(run.stderr).toBe('');
  expect(run.stdout.trim().split('\n')).toEqual(output);
}

for(const javaScriptEnabled of [true,false]){
  test(`ERD existing orphan reference remains despite a successful structural check (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      const entry=page.getByRole('link',{name:title,exact:true});
      await entry.press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await expect(lab).toContainText('قاعدة ذاكرة فارغة فقط');
      await expect(lab).toContainText('ما في تنزيل ملف مستقل');
      await expect(lab.getByRole('link',{name:'مرجع فحص المفاتيح الأجنبية في SQLite'})).toHaveAttribute('href','https://www.sqlite.org/pragma.html#foreign_key_check');
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toContain('sqlite3.connect(":memory:")');
      expect(code).toContain('db.commit()');
      expect(code).toContain('PRAGMA foreign_key_check');
      const reveal=lab.locator('summary');
      expect((await reveal.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await reveal.press('Enter');
      await expect(reveal).toBeFocused();
      const expected=lab.getByLabel('مخرجات فحص المراجع المتوقعة');
      expect(await expected.textContent()).toBe(output.join('\n'));
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      expect((await expected.boundingBox())!.width).toBeGreaterThanOrEqual(195);
      await expected.screenshot({path:testInfo.outputPath('fk-old-rows-output.png')});
      await expect(lab).toContainText('لا يصلح الصف القديم 2 تلقائيًا');
      await expect(lab).toContainText('المثال لا يفحص PostgreSQL أو الترحيلات أو التزامن لمشروعك');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مثال فحص المراجع القديمة',exact:true}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      runCode(code);
      await lab.getByRole('link',{name:'ارجع لمختبر تفعيل القيد والإدخالات الجديدة'}).press('Enter');
      await expect(page.locator('#erd-foreign-key-local-lab')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL('/learn/'+slug+'#'+anchor);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both actual extracted archives contain the same existing-reference proof without a fake independent download',async({page,browser},testInfo)=>{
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
      const extracted=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extracted.status,extracted.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      expect(manifest.includedStandalonePythonLabs.filter((lab:{topicSlug:string})=>lab.topicSlug===slug)).toHaveLength(1);
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('مخرجات فحص المراجع المتوقعة').textContent()).toBe(output.join('\n'));
      const code=(await lab.locator('pre code').textContent())!;
      runCode(code);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('لكنهما لا يصلحان البيانات القديمة تلقائياً');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(requests).toEqual([]);
    }
  }finally{await context.close();}
});
