import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug='project-handoff-package',anchor='handoff-archive-attribute-proof';
const title='التقرير في Git، بس غايب من ZIP التسليم';
const output=[
  'commit report: present',
  'first ZIP report: missing',
  'uncommitted edit: still missing',
  'second ZIP report: matching',
  'extra note: excluded',
  'original ZIP: unchanged',
  'revisions differ: True',
];

function execute(code:string){
  const run=spawnSync('python3',['-I','-c',code],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
  expect(run.status,run.stderr).toBe(0);
  expect(run.stderr).toBe('');
  expect(run.stdout.trim().split('\n')).toEqual(output);
}

for(const javaScriptEnabled of [true,false]){
  test(`handoff ZIP may omit a tracked report (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await expect(lab).toContainText('التقرير التدريبي موجود في نفس الـ commit');
      await expect(lab).toContainText('المراجع استلم ZIP، مش نسخة Git كاملة');
      const source=(await lab.locator('pre code').textContent())!;
      expect(source).toContain('TemporaryDirectory(prefix="handoff-archive-")');
      expect(source).toContain('git("archive", "--format=zip", commit)');
      expect(source).toContain('archive(first)');
      execute(source);
      const Reveal=lab.locator('summary');
      await Reveal.press('Enter');
      await expect(Reveal).toBeFocused();
      const expected=lab.getByLabel('نتائج التصدير المتوقعة');
      expect(await expected.textContent()).toBe(output.join('\n'));
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expected.screenshot({path:testInfo.outputPath('handoff-archive-320.png')});
      await expect(lab).toContainText('تعديل ملف الخصائص في مجلد العمل دون commit لم يغيّر');
      await expect(lab).toContainText('وجود التقرير في commit لا يثبت وجوده في الملف المُسلَّم');
      await expect(lab).toContainText('ليس حماية للأسرار');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مثال حزمة Git'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both actual extracted archives run the same Git-archive fixture in temporary repositories',async({page,browser},testInfo)=>{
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
      expect(await lab.getByLabel('نتائج التصدير المتوقعة').textContent()).toBe(output.join('\n'));
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('تقرير Not Run متتبع في commit');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
