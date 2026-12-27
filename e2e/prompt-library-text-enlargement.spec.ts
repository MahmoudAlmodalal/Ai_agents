import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { BORROWHUB_PRESET, STUDENT_BACKEND_PROMPTS, renderPrompt } from '../src/lib/promptCustomizer';
import { BACKEND_PROMPT_PROJECT_KEY } from '../src/lib/backendPromptProjectStorage';

// Controlled root font enlargement, not actual browser zoom or a full WCAG audit.
async function inspect(page:Page,font:number){
  return page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const root=document.querySelector('main > [class*="prompt-library_page__"]') as HTMLElement;
    root.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true);
    const nodes=[...root.querySelectorAll('*')].flatMap(el=>{
      const rect=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!rect.width||!rect.height||s.visibility!=='visible'||el.closest('[hidden],[aria-hidden=true],.sr-only')||el.parentElement?.closest('pre,.overflow-auto,.overflow-x-auto'))return [];
      const control=el.matches('a[href],button,summary,input,select,textarea')&&!el.matches(':disabled,[aria-disabled=true]');
      const card=el.closest('[data-backend-prompt]');const cr=card?.getBoundingClientRect();
      return [{label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,85),tag:el.tagName,display:s.display,l:rect.left,r:rect.right,w:rect.width,h:rect.height,
        clipped:cr?rect.left<cr.left-.1||rect.right>cr.right+.1:false,scroll:el.scrollWidth,client:el.clientWidth,horizontalScroll:['auto','scroll'].includes(s.overflowX),control}];
    });
    const overflow=nodes.filter(el=>el.l<-.1||el.r>innerWidth+.1||el.clipped||(el.client>0&&el.scroll>el.client+1&&!el.horizontalScroll&&!['inline','contents'].includes(el.display)&&!['INPUT','TEXTAREA'].includes(el.tag)));
    const controls=nodes.filter(el=>el.control);
    const small=controls.filter(el=>(el.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(el.display))&&(el.w<43.99||el.h<43.99));
    const steps=root.querySelector('ul[aria-label="اختصارات الخطوات الظاهرة"]');
    return {font:getComputedStyle(document.documentElement).fontSize,doc:document.documentElement.scrollWidth,root:root.scrollWidth,width:root.clientWidth,controls:controls.length,overflow,small,tracks:steps?getComputedStyle(steps).gridTemplateColumns.split(' ').length:null};
  },font);
}

async function fit(page:Page,width:number,font:number){
  const result=await inspect(page,font);
  console.log({width,font,controls:result.controls,root:result.root,tracks:result.tracks});
  expect(result.font).toBe(font+'px');
  expect(result.doc).toBe(width);
  expect(result.root).toBe(result.width);
  expect(result.controls).toBeGreaterThan(10);
  expect(result.overflow).toEqual([]);
  expect(result.small).toEqual([]);
  return result;
}

for(const javaScriptEnabled of [true,false]){
  test('prompt catalog and numbered shortcuts reflow with enlarged text (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto('/prompts');await page.evaluate(()=>document.fonts.ready);
      const search=page.getByRole('searchbox',{name:'ابحث في البرومبتات'});
      if(javaScriptEnabled)await expect(search).toBeVisible();
      else await expect(search).toHaveCount(0);
      for(const width of [1280,320]){
        await page.setViewportSize({width,height:800});
        for(const font of [16,32]){
          const result=await fit(page,width,font);
          if(width===320&&font===16)expect(result.tracks).toBe(4);
          if(width===320&&font===32)expect(result.tracks).toBeLessThanOrEqual(4);
        }
      }
      if(javaScriptEnabled){
        await search.fill('docs/PRD.md');
        const role=page.getByRole('combobox',{name:'دور الوثيقة في البرومبت'});
        await role.selectOption('output');
        const links=page.locator('#prompt-catalog a[href^="/prompts/"]');
        await expect(links).toHaveCount(1);
        const view=page.getByRole('group',{name:'طريقة العرض'});
        for(const name of ['شبكة','قائمة مرقّمة']){
          await view.getByRole('button',{name,exact:true}).press('Enter');
          await expect(links).toHaveCount(1);
          await fit(page,320,32);
        }
        const shell=search.locator('..'),icon=shell.locator('svg');
        const field=(await search.boundingBox())!,glyph=(await icon.boundingBox())!;
        expect(glyph.x-(field.x+field.width)).toBeGreaterThanOrEqual(4);
        expect(Math.abs(field.y+field.height/2-glyph.y-glyph.height/2)).toBeLessThanOrEqual(2);
        await search.press('Enter');await expect(links).toBeFocused();
        await links.press('Enter');
        await expect(page).toHaveURL('/prompts/prompt-02-generate-prd-after-grill-me#prompt-use-details');
        await page.goBack();
        await expect(search).toHaveValue('docs/PRD.md');
        await expect(role).toHaveValue('output');
        await expect(links).toBeFocused();
        await fit(page,320,32);
      }else{
        const backend=page.getByRole('navigation',{name:'أقسام مكتبة البرومبتات'}).getByRole('link',{name:/السقالات التفاعلية/});
        await backend.press('Enter');
        await expect(page.locator('#backend-generator')).toBeFocused();
        const original=page.getByRole('link',{name:'نزّل نص قالب تخطيط الباك إند'});
        const [file]=await Promise.all([page.waitForEvent('download'),original.press('Enter')]);
        expect(file.suggestedFilename()).toBe('django-backend-planning.txt');
        expect(await readFile(await file.path(),'utf8')).toBe(STUDENT_BACKEND_PROMPTS[0].rawTemplate);
      }
    }finally{await context.close();}
  });
}

test('all nine enlarged backend prompt cards keep controls inside the clipping frame and private files exact',async({page,context})=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/prompts#backend-generator');
  await page.evaluate(()=>document.fonts.ready);
  const generator=page.locator('#backend-generator');
  const project=generator.getByRole('textbox',{name:'اسم المشروع',exact:true});
  await expect(project).toHaveValue(BORROWHUB_PRESET.projectName);
  const variables={...BORROWHUB_PRESET,projectName:'Synthetic enlarged backend [APP_NAME] $&',domainSummary:''};
  await project.fill(variables.projectName);
  await generator.getByRole('textbox',{name:'فكرة المشروع والمجال',exact:true}).fill('');
  const read=()=>page.evaluate(key=>localStorage.getItem(key),BACKEND_PROMPT_PROJECT_KEY);
  await expect.poll(read).toBe(JSON.stringify(variables));
  for(const template of STUDENT_BACKEND_PROMPTS){
    const card=generator.locator('[data-backend-prompt="'+template.number+'"]');
    const expand=card.getByRole('button',{name:'عرض النص',exact:true});
    if(await expand.count())await expand.press('Enter');
    await expect(card.locator('pre code')).toHaveText(renderPrompt(template,variables).rendered);
  }
  for(const width of [1280,320]){
    await page.setViewportSize({width,height:800});
    for(const font of [16,32])await fit(page,width,font);
  }
  const before=await read();
  await context.setOffline(true);
  for(const template of STUDENT_BACKEND_PROMPTS){
    const card=generator.locator('[data-backend-prompt="'+template.number+'"]');
    const expected=renderPrompt(template,variables).rendered;
    const copy=card.getByRole('button',{name:'نسخ البرومبت '+template.number,exact:true});
    await copy.press('Enter');
    await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(expected);
    const privateDownload=card.getByRole('button',{name:'نزّل البرومبت '+template.number+' كملف خاص',exact:true});
    const [file]=await Promise.all([page.waitForEvent('download'),privateDownload.press('Enter')]);
    expect(file.suggestedFilename()).toBe('backend-prompt-'+String(template.number).padStart(2,'0')+'-private.txt');
    expect(await readFile(await file.path(),'utf8')).toBe(expected);
    await expect(privateDownload).toBeFocused();
    expect(await read()).toBe(before);
  }
  await fit(page,320,32);
});
