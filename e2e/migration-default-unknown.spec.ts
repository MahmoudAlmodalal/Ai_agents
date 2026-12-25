import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug='postgresql-database-setup',anchor='migration-default-unknown-proof';
const title='ترحيل ناجح، لكن القيمة الافتراضية أخفت بيانات مجهولة';
const output=[
  'default: [(101, 0), (102, 0)]',
  'values without evidence: [102]',
  'staged: [(101, 0), (102, None)]',
  'unresolved IDs: [102]',
  'required constraint: deferred',
];

function execute(code:string){
  const run=spawnSync('python3',['-I','-c',code],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
  expect(run.status,run.stderr).toBe(0);
  expect(run.stderr).toBe('');
  expect(run.stdout.trim().split('\n')).toEqual(output);
}

for(const javaScriptEnabled of [true,false]){
  test(`migration default can read an unknown legacy value as zero (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await expect(lab).toContainText('المصدر التدريبي المراجع يثبت أن كمية 101 تساوي صفرًا');
      await expect(lab).toContainText('كمية 102 غير معروفة');
      const source=(await lab.locator('pre code').textContent())!;
      expect(source).toContain('sqlite3.connect(":memory:")');
      expect(source).toContain('available_count INTEGER NOT NULL DEFAULT 0');
      expect(source).toContain('verified_counts = {101: 0}');
      execute(source);
      const Reveal=lab.locator('summary');
      await Reveal.press('Enter');
      await expect(Reveal).toBeFocused();
      const expected=lab.getByLabel('مخرجات ترحيل القيم المجهولة المتوقعة');
      expect(await expected.textContent()).toBe(output.join('\n'));
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expected.screenshot({path:testInfo.outputPath('migration-unknown-320.png')});
      await expect(lab).toContainText('ما في دليل كمية للسجل 102');
      await expect(lab).toContainText('لا تعرض المجهول كأنه صفر');
      await expect(lab).toContainText('هذا المثال لا ينفذ ترحيل PostgreSQL أو ORM');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مثال ترحيل القيم المجهولة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لفحص تكرارات القيد الفريد قبل الترحيل'}).press('Enter');
      await expect(page.locator('#migration-unique-local-lab')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL('/learn/'+slug+'#'+anchor);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both actual extracted archives run the same migration-default fixture without a project connection',async({page,browser},testInfo)=>{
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
      const manifest=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(manifest.trainingFileIndex.entries).toBe(77);
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+anchor);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      execute((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('مخرجات ترحيل القيم المجهولة المتوقعة').textContent()).toBe(output.join('\n'));
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('لا تعتمد إلزام الحقل النهائي');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
