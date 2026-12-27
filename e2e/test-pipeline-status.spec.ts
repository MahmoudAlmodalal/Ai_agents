import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, readdirSync, rmdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const slug='full-stack-journey-testing',anchor='test-pipeline-status-proof';
const title='الاختبار فشل، بس أمر حفظ السجل رجّع صفر';
const output=[
  'without: pipeline=0',
  'steps: test=7 tee=0',
  'with: pipeline=7',
  'steps: test=7 tee=0',
  'logs: identical',
  'fixture check: OK',
];

function execute(code:string){
  const folder=mkdtempSync(join(tmpdir(),'training-pipeline-'));
  try{
    const run=spawnSync('bash',['--noprofile','--norc','-c',code],{env:{NODE_ENV:'test',PATH:process.env.PATH!,TMPDIR:folder},encoding:'utf8',timeout:10000});
    expect(run.status,run.stderr).toBe(0);
    expect(run.stderr).toBe('');
    expect(run.stdout.trim().split('\n')).toEqual(output);
    expect(readdirSync(folder)).toEqual([]);
  }finally{if(readdirSync(folder).length===0)rmdirSync(folder);}
}

for(const javaScriptEnabled of [true,false]){
  test(`pipeline logging can hide the failing test exit status (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/'+slug+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      if(await index.locator('..').getAttribute('open')===null)await index.press('Enter');
      await page.getByRole('link',{name:title,exact:true}).press('Enter');
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await expect(lab).toContainText('نجاح tee قد يخفي فشل أمر الاختبار');
      await expect(lab).toContainText('رمز السلسلة 0 لأن Bash يأخذ رمز آخر أمر افتراضيًا');
      const source=(await lab.locator('pre code').textContent())!;
      expect(source).toContain('lab=$(mktemp -d)');
      expect(source).toContain('set -o pipefail');
      expect(source).toContain('PIPESTATUS[@]');
      execute(source);
      const Reveal=lab.locator('summary');
      await Reveal.press('Enter');
      await expect(Reveal).toBeFocused();
      const expected=lab.getByLabel('نتائج سلسلة الأوامر المتوقعة');
      expect(await expected.textContent()).toBe(output.join('\n'));
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expected.screenshot({path:testInfo.outputPath('pipeline-status-320.png')});
      await expect(lab).toContainText('الملفان متطابقان لكن رمز السلسلة مختلف');
      await expect(lab).toContainText('لا أن الاختبار الوهمي نجح');
      await expect(lab).toContainText('لم يختبر CI أو مشروعك الحقيقي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر رمز خروج الاختبار'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+anchor)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both actual extracted archives run the same Bash pipeline fixture and leave no temporary logs',async({page,browser},testInfo)=>{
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
      expect(await lab.getByLabel('نتائج سلسلة الأوامر المتوقعة').textContent()).toBe(output.join('\n'));
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('بدون pipefail يكون رمز السلسلة 0 ومعه يكون 7');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
