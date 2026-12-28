import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {LOCAL_LAB_LOG,LOCAL_LAB_LOG_FILENAME} from '../src/data/localLabs';
import {supplementalTrainingLogId} from '../src/lib/supplementalTrainingLog';

const samples=[
  ['database-performance-engineering','db-date-range-index-proof','db-query-count-lab'],
  ['python-backend-foundation','python-iterator-validation-proof','python-type-hints-lab'],
  ['python-backend-foundation','python-zip-identity-proof','python-type-hints-lab'],
  ['database-performance-engineering','db-left-join-filter-proof','db-query-count-lab'],
  ['auth-permissions','auth-response-fields-proof','auth-current-role-local-lab'],
  ['mcp-protocol','mcp-page-coverage-proof','mcp-tool-result-local-lab'],
] as const;
for(const javaScriptEnabled of [true,false]){
  test('supplemental examples offer same blank log before the code and return after (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      for(const [slug,id,primary] of samples){
        const route='/learn/'+slug;
        await page.goto(route+'#'+id);
        const section=page.locator('section[aria-labelledby="'+id+'"]');
        const guide=section.locator('[data-supplemental-training-log="'+id+'"]');
        const after=section.locator('[data-supplemental-training-return="'+id+'"]');
        const link=guide.getByRole('link',{name:/نزّل سجل التدريب الفارغ للمثال/});
        await expect(guide).toContainText('اترك «لم يُنفّذ»');
        await expect(guide).toContainText(id);
        await expect(link).toHaveAttribute('download',LOCAL_LAB_LOG_FILENAME);
        await expect(page.locator('[data-supplemental-training-log="'+primary+'"]')).toHaveCount(0);
        expect(await guide.evaluate(node=>Boolean(node.compareDocumentPosition(node.closest('section')!.querySelector('pre code')!) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const before=await page.evaluate(()=>JSON.stringify({...localStorage}));
        const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
        expect(file.suggestedFilename()).toBe(LOCAL_LAB_LOG_FILENAME);
        expect(readFileSync(await file.path(),'utf8')).toBe(LOCAL_LAB_LOG);
        const back=after.getByRole('link',{name:'ارجع لسجل التدريب الفارغ لهذا المثال',exact:true});
        await expect(after).toContainText('ورقة دليل المشروع منفصلة');
        expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await back.press('Enter');
        await expect(page).toHaveURL(route+'#'+supplementalTrainingLogId(id,'reader'));
        await expect(guide).toBeFocused();
        const changed=await page.evaluate(()=>JSON.stringify({...localStorage}));
        for(const key of ['ai-agents-reader-place-v1:'+slug,'ai-agents-practical-assessments-v1'])expect(JSON.parse(changed)[key]).toEqual(JSON.parse(before)[key]);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({media:'print'});
        await expect(guide).toBeHidden();
        await expect(after).toBeHidden();
        await expect(section.locator('pre code')).toBeVisible();
        await page.emulateMedia({media:'screen'});
      }
    }finally{await context.close();}
  });
}
test('both extracted archives link to the original shared blank log with local return, not filled project evidence',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const external:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const logPath='resources/local-labs/'+LOCAL_LAB_LOG_FILENAME;
      expect(readFileSync(root+'/'+logPath,'utf8')).toBe(LOCAL_LAB_LOG);
      for(const [slug,id] of samples){
        const url=pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href;
        await reader.goto(url+'#'+id);
        const guide=reader.locator('[data-supplemental-training-log="'+id+'"]');
        const after=reader.locator('[data-supplemental-training-return="'+id+'"]');
        const link=guide.getByRole('link',{name:/افتح سجل التدريب الفارغ للمثال/});
        await expect(link).toHaveAttribute('href','../../../'+logPath);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await after.getByRole('link',{name:'ارجع لسجل التدريب الفارغ لهذا المثال'}).press('Enter');
        await expect(reader).toHaveURL(url+'#'+supplementalTrainingLogId(id,'archive'));
        await expect(guide).toBeFocused();
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await reader.emulateMedia({media:'print'});
        await expect(guide).toBeHidden();
        await expect(after).toBeHidden();
        await reader.emulateMedia({media:'screen'});
      }
    }
    expect(external).toEqual([]);
  }finally{await context.close();}
});
