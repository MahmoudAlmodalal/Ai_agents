import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const route='/learn/sequence-diagram-modeling';
const id='sequence-parallel-order-proof';
const title='مختبر: فرعان في Sequence Diagram، هل لازم يخلص الأول قبل الثاني؟';
function parseDiagram(source:string){
  const result=spawnSync(process.execPath,['--input-type=module','-e',
    'import mermaid from "mermaid"; import {readFileSync} from "node:fs"; console.log((await mermaid.parse(readFileSync(0,"utf8"))).diagramType);'],{
      input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
    });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stdout.trim()).toBe('sequence');
}
function run(source:string){
  const result=spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:30000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "All orders: 120 valid interleavings: 6",
    "Only one drawn order: 1 valid cases lost: 5",
    "A first success-message-order",
    "B first success-message-order",
    "early show ordering-violation",
    "reply before request ordering-violation",
    "duplicate reply unexpected-message-set",
    "other view wrong-view",
    "partial record incomplete-evidence",
    "Synthetic traces only; real concurrency and product test NOT RUN",
  ]);
}

for(const javaScriptEnabled of [true,false]){
  test('parallel sequence partial order at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').last().textContent())!;
      const diagram=(await lab.locator('pre code').first().textContent())!;
      parseDiagram(diagram);
      run(source);
      const mutation=source.replace('(a, SHOW), (b, SHOW)','(a, SHOW)');
      expect(mutation).not.toBe(source);
      const failed=spawnSync('python3',['-I','-c',mutation],{
        env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
      });
      expect(failed.status).not.toBe(0);
      expect(failed.stderr).toContain('AssertionError');
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(3);
      await expect(lab.locator('details')).toContainText('ستة تداخلات صحيحة من 120');
      await expect(lab.locator('details')).toContainText('تثبيت ترتيب واحد يرفض خمسة ترتيبات صحيحة');
      await expect(lab.locator('details')).toContainText('دليل غير مكتمل');
      await expect(lab).toContainText('لا يشغّل عملًا متزامنًا أو يتصل بخادم');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر الترتيب الجزئي للرسائل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع مختبر التسلسل المحدد لطلب واحد'}).press('Enter');
      await expect(page.locator('#sequence-message-local-lab')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both actual extracted ZIPs preserve the parallel sequence example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/sequence-diagram-modeling/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      parseDiagram((await lab.locator('pre code').first().textContent())!);
      run((await lab.locator('pre code').last().textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('ستة تداخلات صحيحة من 120');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
