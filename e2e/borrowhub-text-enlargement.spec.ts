import {expect,test,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {ACCEPTANCE_SCENARIOS} from '../src/app/borrowhub/scenarioLab';
import {BORROWHUB_ACCEPTANCE_PACK_FILENAME,scenarioAcceptanceDraft,scenarioAcceptancePack} from '../src/app/borrowhub/scenarioDraft';
import {flow,reviewPrompt} from '../src/app/borrowhub/caseStudy';

const scenario=ACCEPTANCE_SCENARIOS.find(item=>item.id==='pickup-start-unknown')!;
const caseId='#borrowhub-case-'+scenario.id;
const route='/borrowhub';

async function fit(page:Page,state:string,width:number,font:number){
  await page.setViewportSize({width,height:800});
  await page.evaluate(font=>{document.documentElement.style.fontSize=font+'px'},font);
  await page.waitForTimeout(180);
  const r=await page.evaluate(()=>{
    const area=document.querySelector('.borrowhub-surface')!;
    area.querySelectorAll('details:not([hidden])').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[area,...area.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden]')||el.parentElement?.closest('.overflow-x-auto,.overflow-auto,pre,svg,.mermaid-viewport'))return [];
      const control=el.matches('a[href],button,summary,input,textarea,select,label:has(input[type=radio])')&&!el.matches(':disabled,[aria-disabled=true],label:has(input:disabled),input[type=radio]');
      return {tag:el.tagName,label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,scroll:['auto','scroll'].includes(s.overflowX),control};
    });
    const out=nodes.filter(n=>n.l<-.1||n.r>innerWidth+.1||(n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    return {font:getComputedStyle(document.documentElement).fontSize,padding:getComputedStyle(area).paddingInlineStart,controls:nodes.filter(n=>n.control).length,out,small,scroll:area.scrollWidth,client:area.clientWidth};
  });
  console.log({state,width,font,padding:r.padding,controls:r.controls});
  expect(r.font).toBe(font+'px');expect(r.controls).toBeGreaterThan(100);
  expect(r.scroll).toBeLessThanOrEqual(r.client+1);
  expect(r.out).toEqual([]);expect(r.small).toEqual([]);
}
async function fourSizes(page:Page,state:string){
  for(const width of [320,1280])for(const font of [16,32])await fit(page,state,width,font);
}
test('BorrowHub scriptless case study reflows and downloads every original acceptance draft offline',async({browser,baseURL})=>{
  // Chromium's rapid multiple-download behavior can suppress the eleventh
  // native data download even on a page of plain links. Use independent
  // contexts for individual-file checks, not a bulk-download guarantee.
  const batches=[ACCEPTANCE_SCENARIOS.slice(0,6),ACCEPTANCE_SCENARIOS.slice(6)];
  for(const [batchIndex,items] of batches.entries()){
    const context=await browser.newContext({baseURL,javaScriptEnabled:false,serviceWorkers:'block',viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route);await page.evaluate(()=>document.fonts.ready);
      if(batchIndex===0)await fourSizes(page,'scriptless');
      const index=page.getByRole('navigation',{name:'التنقل بين حالات BorrowHub'});
      await expect(index.getByRole('link')).toHaveCount(ACCEPTANCE_SCENARIOS.length);
      await fit(page,'scriptless',320,32);
      await context.setOffline(true);
      for(const item of items){
        console.log('Native case',item.id);
        const entry=index.getByRole('link',{name:item.title,exact:true});
        await entry.press('Enter');
        const heading=page.locator('#borrowhub-case-'+item.id);
        await expect(heading).toBeFocused();
        const card=heading.locator('..');
        const file=card.locator('a[download="borrowhub-'+item.id+'-acceptance.md"]');
        await expect(file).toHaveCount(1);
        const [download]=await Promise.all([page.waitForEvent('download',{timeout:10000}),file.press('Enter',{timeout:10000})]);
        expect(download.suggestedFilename()).toBe('borrowhub-'+item.id+'-acceptance.md');
        expect(await download.failure()).toBeNull();
        expect(await readFile(await download.path(),'utf8')).toBe(scenarioAcceptanceDraft(item));
        await card.getByRole('link',{name:'ارجع لموضع هاي الحالة في الفهرس',exact:true}).press('Enter');
        await expect(entry).toBeFocused();
      }
    }finally{await context.close();}
  }
});
test('all twelve original acceptance drafts download in one portable file offline',async({browser,baseURL})=>{
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,serviceWorkers:'block',viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();
    await page.goto(route+'?note=synthetic-private'+caseId);
    await page.evaluate(()=>document.fonts.ready);
    await page.evaluate(()=>{document.documentElement.style.fontSize='32px'});
    const region=page.getByRole('complementary',{name:'ملف مسودات اختبار القبول المجمّع'});
    const link=region.getByRole('link',{name:'نزّل كل مسودات اختبار القبول (ملف واحد)',exact:true});
    await expect(link).toHaveAccessibleDescription(/12 مسودة تعليمية أصلية بملف Markdown واحد؛ لا إجاباتك ولا نتائجك/);
    expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await context.setOffline(true);
    await link.focus();
    await expect(link).toBeFocused();
    const [download]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
    expect(download.suggestedFilename()).toBe(BORROWHUB_ACCEPTANCE_PACK_FILENAME);
    expect(await download.failure()).toBeNull();
    const data=await readFile(await download.path(),'utf8');
    expect(data).toBe(scenarioAcceptancePack(ACCEPTANCE_SCENARIOS));
    expect(data.match(/^- الحالة: لم يُنفّذ$/gm)).toHaveLength(12);
    expect(data).not.toContain('synthetic-private');
    expect(data).not.toContain('اختيارك يطابق القاعدة');
    expect(data.slice(data.indexOf('# اختبار قبول:'))).toBe(ACCEPTANCE_SCENARIOS.map(scenarioAcceptanceDraft).join('\n---\n\n'));
  }finally{await context.close();}
});
test('BorrowHub native diagram and review prompt remain exact at enlarged text with network off',async({browser,baseURL})=>{
  // Separate browser context from the acceptance draft downloads so the browser's
  // multiple-download handling cannot obscure the source-file check.
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,serviceWorkers:'block',viewport:{width:320,height:800}});
  try{
    const page=await context.newPage();await page.goto(route);await page.evaluate(()=>document.fonts.ready);
    await page.evaluate(()=>{document.documentElement.style.fontSize='32px'});
    await page.waitForTimeout(180);
    const diagram=page.getByRole('region',{name:'مسار الطالب الأساسي'});
    await context.setOffline(true);
    await diagram.getByText('كود Mermaid القابل للمراجعة',{exact:true}).press('Enter');
    await expect(diagram.locator('pre')).toHaveText(flow);
    for(const [name,expected] of [['borrowhub-student-flow.mmd',flow],['borrowhub-review-prompt.txt',reviewPrompt]] as const){
      const link=page.locator('a[download="'+name+'"]');
      await expect(link).toBeVisible();
      const [download]=await Promise.all([page.waitForEvent('download',{timeout:10000}),link.press('Enter',{timeout:10000})]);
      expect(await readFile(await download.path(),'utf8')).toBe(expected);
    }
  }finally{await context.close();}
});
test('BorrowHub active review, manual sharing, reading and source copy preserve choices and exact evidence',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('Synthetic denied'))}}));
  await page.goto(route+'?note=synthetic-private'+caseId);
  await page.evaluate(()=>document.fonts.ready);
  const card=page.locator(caseId).locator('..');
  const answer=card.getByRole('radio',{name:/لا، لازم نعرف/});
  await expect(answer).toBeEnabled();
  await fourSizes(page,'initial');
  await fit(page,'initial',320,32);
  await answer.check();
  await card.getByRole('button',{name:'راجع اختياري'}).press('Enter');
  await expect(card.getByText('اختيارك يطابق القاعدة.',{exact:true})).toBeVisible();
  await fourSizes(page,'review');
  await fit(page,'review',320,32);
  const draft=card.locator('a[download="borrowhub-'+scenario.id+'-acceptance.md"]');
  const [download]=await Promise.all([page.waitForEvent('download'),draft.press('Enter')]);
  expect(await readFile(await download.path(),'utf8')).toBe(scenarioAcceptanceDraft(scenario));
  const share=card.getByRole('button',{name:'نسخ رابط الحالة',exact:true});
  await share.press('Enter');
  const manual=card.getByRole('textbox',{name:'رابط الحالة للنسخ اليدوي',exact:true});
  const publicURL=new URL(route+caseId,page.url()).href;
  await expect(manual).toHaveValue(publicURL);
  await card.getByRole('button',{name:'تحديد رابط الحالة',exact:true}).press('Enter');
  await expect(manual).toBeFocused();
  expect(await manual.evaluate((el:HTMLInputElement)=>el.value.slice(el.selectionStart!,el.selectionEnd!))).toBe(publicURL);
  await fit(page,'manual share',320,32);
  await manual.press('Escape');await expect(share).toBeFocused();
  const reading=card.getByRole('button',{name:/وضع القراءة/});
  await reading.press('Enter');await expect(reading).toHaveAttribute('aria-pressed','true');
  await fit(page,'reading',320,32);
  await reading.press('Enter');await expect(answer).toBeChecked();
  await expect(card.getByText('اختيارك يطابق القاعدة.',{exact:true})).toBeVisible();
  const source=page.getByRole('button',{name:'نسخ كود مسار الطالب',exact:true});
  await source.press('Enter');
  const textarea=page.getByRole('textbox',{name:'كود Mermaid للنسخ اليدوي'});
  await expect(textarea).toHaveValue(flow);
  await fit(page,'manual source',320,32);
  await textarea.press('Escape');
  await expect(source).toBeFocused();
  await expect(answer).toBeChecked();
});
