import { expect, test } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';
import { PROMPT_LIBRARY } from '../src/lib/promptLibrary';
import { topicPromptRelations } from '../src/lib/topicPromptRelations';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const entries = getAllTopics().map(topic=>({topic,groups:topicPromptRelations(topic,PROMPT_LIBRARY)})).filter(x=>x.groups.length);

for(const javaScriptEnabled of [true,false]){
  test(`document relations show 86 exact role-specific prompt references from the reader (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,viewport:{width:320,height:800},javaScriptEnabled});
    try{
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      let inputs=0,outputs=0;
      for(const {topic,groups} of entries){
        const url='/learn/'+topic.slug+'#reader-outputs';
        await page.goto(url);
        const toggle=page.locator('#reader-prompt-file-relations');
        const panel=toggle.locator('..');
        await expect(panel.locator('[data-prompt-file-relations]')).toHaveCount(groups.length);
        await expect(panel.locator('[data-prompt-file-relations]').first()).toBeHidden();
        await toggle.press('Enter');
        await expect(toggle).toBeFocused();
        await expect(panel).toContainText('مش ترتيب تنفيذ أو دليل وجود/اعتماد الملف');
        for(const relation of groups){
          const file=panel.locator('[data-prompt-file-relations="'+relation.path+'"]');
          if(await file.getAttribute('open')===null) await file.locator('summary').press('Enter');
          for(const [role,rows] of [['output',relation.outputs],['input',relation.inputs]] as const){
            const section=file.locator('[data-prompt-relation-role="'+role+'"]');
            if(!rows.length){await expect(section).toHaveCount(0);continue;}
            const links=section.getByRole('link');
            await expect(links).toHaveCount(rows.length);
            for(const [i,row] of rows.entries()){
              const link=links.nth(i);
              const href='/prompts/'+row.slug+'#'+row.anchor;
              await expect(link).toHaveAttribute('href',href);
              await expect(link.locator('..')).toContainText(row.operation);
              expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
              if(role==='input') inputs++;else outputs++;
            }
          }
          if(relation.path==='docs/user-flow.md'){
            const conditional=relation.inputs.find(r=>r.match==='optional-path')!;
            const link=file.locator('a[href="/prompts/'+conditional.slug+'#'+conditional.anchor+'"]');
            await expect(link.locator('..')).toContainText('عند توفره فقط');
            await link.locator('..').screenshot({path:testInfo.outputPath('conditional-reverse.png')});
            await link.press('Enter');
            await expect(page).toHaveURL('/prompts/'+conditional.slug+'#'+conditional.anchor);
            const row=page.locator('#'+conditional.anchor);
            await expect(row).toBeFocused();
            await expect(row).toContainText(conditional.label);
            await expect(row).toContainText('عند توفره فقط');
            await page.goto(url);
            await toggle.press('Enter');
          }
          if(relation.path==='docs/database-review.md'){
            const refs=relation.outputs;
            expect(refs.some(row=>row.operation==='تحليل فقط')).toBe(true);
            const review=refs.find(row=>row.operation==='تحليل فقط')!;
            const link=file.locator('a[href="/prompts/'+review.slug+'#'+review.anchor+'"]');
            await link.press('Enter');
            await expect(page.locator('#'+review.anchor)).toBeFocused();
            await expect(page.locator('#'+review.anchor)).toContainText(relation.path);
            await page.goto(url);
            await toggle.press('Enter');
          }
        }
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      expect({inputs,outputs}).toEqual({inputs:55,outputs:31});
      await page.goto('/learn/project-portfolio-entry#reader-outputs');
      await expect(page.locator('#reader-prompt-file-relations')).toHaveCount(0);
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}

test('both extracted archives retain exact original prompts as local reverse references without network',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url())) requests.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [zip]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extraction=spawnSync('python3',['-m','zipfile','-e',await zip.path(),root],{encoding:'utf8'});
      expect(extraction.status,extraction.stderr).toBe(0);
      for(const {topic,groups} of entries){
        const html=readFileSync(root+'/course/topics/'+topic.slug+'/lesson.html','utf8');
        for(const group of groups){
          expect(html).toContain('data-prompt-file-relations="'+group.path+'"');
          for(const row of [...group.inputs,...group.outputs]){
            expect(html).toContain('../../../prompts/original/'+row.slug+'.txt');
            expect(readFileSync(root+'/prompts/original/'+row.slug+'.txt','utf8')).toBe(PROMPT_LIBRARY.find(p=>p.slug===row.slug)!.body);
          }
        }
      }
      const url=pathToFileURL(root+'/course/topics/user-flow-modeling/lesson.html').href;
      await reader.goto(url);
      const toggle=reader.locator('#archive-prompt-file-relations');
      await toggle.press('Enter');
      const file=reader.locator('[data-prompt-file-relations="docs/user-flow.md"]');
      await file.locator('summary').press('Enter');
      const link=file.locator('[data-prompt-relation-role="input"] a[href$="prompt-06-conceptual-domain-model-not-uml.txt"]');
      await expect(link.locator('..')).toContainText('عند توفره فقط');
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/prompts/original/prompt-06-conceptual-domain-model-not-uml.txt').href);
      expect(requests).toEqual([]);
    }
  }finally{await context.close();}
});
