import { expect, test } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { PROMPT_DOCUMENT_INDEX_PATH, promptDocumentGroupId } from '../src/lib/archivePromptDocuments';
import { buildPromptFileIndex } from '../src/lib/promptFileSearch';
import { PROMPT_LIBRARY } from '../src/lib/promptLibrary';
import { PROMPT_CUSTOMIZATIONS_STORAGE_KEY, promptSourceRevision } from '../src/lib/promptCustomization';

const index=buildPromptFileIndex(PROMPT_LIBRARY);

for(const personal of [false,true]){
  test(`extracted ${personal?'personal':'materials'} archive has a native document-role index with exact original text (offline)`,async({page,browser},testInfo)=>{
    const marker='private-study-test-marker-8127';
    const edited=PROMPT_LIBRARY[0];
    await page.addInitScript(({key,marker,slug,revision})=>{
      localStorage.setItem(key,JSON.stringify({schemaVersion:1,records:{[slug]:{promptSlug:slug,text:marker,sourceRevision:revision,updatedAt:'2026-12-25T00:00:00Z'}}}));
    },{key:PROMPT_CUSTOMIZATIONS_STORAGE_KEY,marker,slug:edited.slug,revision:promptSourceRevision(edited.body)});
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
    const [zip]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:personal?'تنزيل الحزمة مع سجلاتي':'تنزيل مواد المسار فقط',exact:true}).press('Enter')]);
    const root=testInfo.outputPath('extracted');
    const extraction=spawnSync('python3',['-m','zipfile','-e',await zip.path(),root],{encoding:'utf8'});
    expect(extraction.status,extraction.stderr).toBe(0);
    const availability=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
    expect(availability.promptDocumentIndex).toEqual({path:PROMPT_DOCUMENT_INDEX_PATH,documents:31,inputReferences:56,outputReferences:35,scope:'included-original-prompt-metadata-only'});
    expect(readFileSync(root+'/'+PROMPT_DOCUMENT_INDEX_PATH,'utf8')).not.toContain(marker);
    expect(readFileSync(root+'/README.md','utf8')).toContain(PROMPT_DOCUMENT_INDEX_PATH);
    if(personal) expect(readFileSync(root+'/prompts/customized/'+edited.slug+'.txt','utf8')).toBe(marker);
    else expect(existsSync(root+'/prompts/customized/'+edited.slug+'.txt')).toBe(false);
    const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const reader=await context.newPage();
      const requests:string[]=[];
      reader.on('request',request=>{if(/^https?:/.test(request.url()))requests.push(request.url());});
      const url=pathToFileURL(root+'/'+PROMPT_DOCUMENT_INDEX_PATH).href;
      const entry=pathToFileURL(root+(personal?'/resources/training-files.html':'/index.html')).href;
      await reader.goto(entry);
      await reader.getByRole('link',{name:'افتح فهرس وثائق البرومبتات المرفقة',exact:true}).press('Enter');
      await expect(reader).toHaveURL(url);
      await expect(reader.getByRole('heading',{level:1})).toHaveText('فهرس وثائق البرومبتات المرفقة');
      await expect(reader.locator('script,form,iframe')).toHaveCount(0);
      const nav=reader.getByRole('navigation',{name:'أسماء وثائق البرومبتات'});
      await expect(nav.getByRole('link')).toHaveCount(31);
      let inputs=0,outputs=0;
      for(const doc of index.values()){
        const id=promptDocumentGroupId(doc.path);
        const jump=nav.locator('a[href="#'+id+'"]');
        expect((await jump.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await jump.press('Enter');
        await expect(reader.locator('#'+id)).toBeFocused();
        const section=reader.locator('[data-prompt-document="'+doc.path+'"]');
        for(const role of ['input','output'] as const){
          const rows=[...doc.prompts].flatMap(([slug,matches])=>(role==='input'?matches.inputs:matches.outputs).map(match=>({slug,...match})));
          const group=section.locator('[data-document-role="'+role+'"]');
          await expect(group.getByRole('link')).toHaveCount(rows.length);
          for(const [i,row] of rows.entries()){
            const link=group.getByRole('link').nth(i);
            const path='prompts/original/'+row.slug+'.txt';
            await expect(link).toHaveAttribute('href','../'+path);
            expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
            await expect(link.locator('..')).toContainText(row.label);
            expect(readFileSync(root+'/'+path,'utf8')).toBe(PROMPT_LIBRARY.find(p=>p.slug===row.slug)!.body);
            if(role==='input')inputs++;else outputs++;
          }
        }
        if(doc.path==='docs/PRD.md') await section.locator('[data-document-role="output"]').screenshot({path:testInfo.outputPath('prd-output.png')});
      }
      expect({inputs,outputs}).toEqual({inputs:56,outputs:35});
      const prd=reader.locator('[data-prompt-document="docs/PRD.md"]');
      await expect(prd.locator('[data-document-role="input"] a')).toHaveCount(22);
      await expect(prd.locator('[data-document-role="output"] a')).toHaveCount(1);
      const summary=prd.getByRole('link',{name:/اقرأ شرح الوثيقة من ملخص الموضوع/});
      await summary.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/prd-specification/learning-summary.md').href);
      await expect(reader.locator('body')).toContainText('docs/PRD.md');
      await reader.goto(pathToFileURL(root+'/course/topics/user-flow-modeling/lesson.html').href);
      await reader.locator('#archive-prompt-file-relations').press('Enter');
      const relation=reader.locator('[data-prompt-file-relations="docs/user-flow.md"]');
      await relation.locator('summary').press('Enter');
      await relation.getByRole('link',{name:'افتح فهرس هذه الوثيقة والبرومبتات',exact:true}).press('Enter');
      await expect(reader).toHaveURL(url+'#'+promptDocumentGroupId('docs/user-flow.md'));
      await expect(reader.locator('#'+promptDocumentGroupId('docs/user-flow.md'))).toBeFocused();
      const optional=reader.locator('[data-prompt-document="docs/user-flow.md"] [data-document-role="input"] a[href$="prompt-06-conceptual-domain-model-not-uml.txt"]');
      await expect(optional.locator('..')).toContainText('عند توفره فقط');
      await optional.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/prompts/original/prompt-06-conceptual-domain-model-not-uml.txt').href);
      expect(requests).toEqual([]);
      await reader.goto(url);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
