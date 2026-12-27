import { expect,test,type Page } from '@playwright/test';
import { getAllTopics } from '../src/lib/topicRegistry';
import { readFile } from 'node:fs/promises';
import { COURSE_NEXT_ACTION_FILENAME,COURSE_NEXT_ACTION_TEXT } from '../src/data/courseNextAction';

const topics=getAllTopics();

// Scope: shared steps, practice, assessment, diagram controls and sidebar.
// The authored explanation retains its independent layout and scroll surfaces.
async function fit(page:Page,width:number,font:number){
  const result=await page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const article=document.querySelector('article.reader-main-surface')!;
    const aside=document.querySelector('aside.reader-main-surface')!;
    const areas=[...article.children].filter(el=>el.id!=='reader-explanation').concat(aside);
    areas.forEach(area=>area.querySelectorAll('details').forEach(el=>(el as HTMLDetailsElement).open=true));
    const nodes=areas.flatMap(area=>[area,...area.querySelectorAll('*')]).flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[hidden],[aria-hidden=true],.sr-only')||
        el.parentElement?.closest('.overflow-auto,.overflow-x-auto,pre'))return [];
      const checkbox=el.matches('input:is([type=radio],[type=checkbox])');
      const control=el.matches('a[href],button,summary,select,input,textarea,label:has(input:is([type=radio],[type=checkbox]))')
        && !el.matches(':disabled,[aria-disabled=true]') && !checkbox
        && !el.matches('label:has(input:disabled)');
      const clipped=control&&(()=>{
        for(let p=el.parentElement;p && areas.some(area=>area.contains(p));p=p.parentElement){
          const bounds=p.getBoundingClientRect();
          if(['hidden','clip','auto','scroll'].includes(getComputedStyle(p).overflowX)&&
             (r.left<bounds.left-1||r.right>bounds.right+1))return true;
        }return false;
      })();
      return [{label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,90),tag:el.tagName,
        l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,
        scroll:['auto','scroll'].includes(s.overflowX),control,clipped}];
    });
    const out=nodes.filter(n=>n.clipped||n.l<-.1||n.r>innerWidth+.1||
      (n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&!['INPUT','TEXTAREA'].includes(n.tag)));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    const anchors=areas.flatMap(area=>[...area.querySelectorAll('a[href^="#"]')].map(a=>a.getAttribute('href')!));
    const absent=anchors.filter(href=>!document.getElementById(decodeURIComponent(href.slice(1))));
    return {font:getComputedStyle(document.documentElement).fontSize,areas:areas.length,
      controls:nodes.filter(n=>n.control).length,out,small,absent};
  },font);
  console.log({slug:new URL(page.url()).pathname,width,font,controls:result.controls});
  expect(result.font).toBe(font+'px');
  expect(result.areas).toBeGreaterThanOrEqual(3);
  expect(result.controls).toBeGreaterThan(15);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
  expect(result.absent).toEqual([]);
}

for(let offset=0;offset<topics.length;offset+=20){
  test(`scriptless canonical reader practice and sidebar reflow (topics ${offset+1}–${Math.min(offset+20,topics.length)})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:840}});
    try{
      const page=await context.newPage();
      for(const topic of topics.slice(offset,offset+20)){
        const response=await page.goto('/learn/'+topic.slug);
        expect(response?.status()).toBe(200);
        await page.evaluate(()=>document.fonts.ready);
        await fit(page,320,16);
        await fit(page,320,32);
        const explanation=page.getByText('اقرأ تفسير السؤال 1',{exact:true});
        await expect(explanation).toBeVisible();
        expect((await explanation.boundingBox())!.width).toBeGreaterThanOrEqual(44);
        expect((await explanation.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        await expect(page.getByRole('button',{name:'إرسال الإجابات',exact:true})).toHaveCount(0);
      }
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test(`representative shared reader practice reflows and keeps its evidence local (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:840}});
    try{
      const page=await context.newPage();
      for(const slug of ['prd-specification','design-md-spec','typescript-types','nextjs-app-router','project-portfolio-entry']){
        await page.goto('/learn/'+slug);
        await page.evaluate(()=>document.fonts.ready);
        const quiz=page.locator('section').filter({has:page.locator('#reader-quiz')}).last();
        if(javaScriptEnabled)await expect(page.getByRole('button',{name:'إرسال الإجابات',exact:true})).toBeEnabled();
        for(const width of [1280,320]){
          await page.setViewportSize({width,height:840});
          for(const font of [16,32])await fit(page,width,font);
        }
        if(slug==='typescript-types'&&javaScriptEnabled){
          const mode=quiz.getByRole('button',{name:'مراجعة بدون تسجيل نتيجة',exact:true});
          const questions=quiz.locator('fieldset');
          const first=questions.first().locator('input[type=radio]').first();
          await first.check();
          await mode.press('Enter');
          await expect(mode).toHaveAttribute('aria-pressed','true');
          await fit(page,320,32);
          await expect(quiz.getByText('اقرأ تفسير السؤال 1',{exact:true})).toBeVisible();
          await expect(quiz.getByText(/عرض سجل المحاولات/)).toHaveCount(0);
          await mode.press('Enter');
          await expect(first).toBeChecked();
          for(const question of await questions.all())await question.locator('input[type=radio]').first().check();
          await quiz.getByRole('button',{name:'إرسال الإجابات',exact:true}).press('Enter');
          await expect(quiz.getByRole('button',{name:'تم تصحيح الإجابات',exact:true})).toBeDisabled();
          await expect(quiz.getByText('عرض سجل المحاولات (1)',{exact:true})).toBeVisible();
          await fit(page,320,32);
          await mode.press('Enter');
          await fit(page,320,32);
          await mode.press('Enter');
          await expect(quiz.getByText('عرض سجل المحاولات (1)',{exact:true})).toBeVisible();
          const checklist=page.getByRole('group',{name:'قائمة تحقق التطبيق'});
          const box=checklist.getByRole('checkbox').first();
          await box.check();
          await expect(box).toBeChecked();
          await box.uncheck();
          await expect(box).not.toBeChecked();
          await fit(page,320,32);
        }
      }
      const next=page.getByRole('navigation',{name:'بعد الشرح: طبّق وراجع'});
      const link=next.locator(`a[download="${COURSE_NEXT_ACTION_FILENAME}"]`);
      await context.setOffline(true);
      const [file]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
      expect(file.suggestedFilename()).toBe(COURSE_NEXT_ACTION_FILENAME);
      expect(await readFile(await file.path(),'utf8')).toBe(COURSE_NEXT_ACTION_TEXT);
      await fit(page,320,32);
    }finally{await context.close();}
  });
}
