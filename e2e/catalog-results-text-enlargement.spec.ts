import { expect, test, type Page } from '@playwright/test';
import { CATEGORY_METADATA } from '../src/data/topicCategories';

// Controlled root enlargement; the card grid and search header have separate
// checks. Collapsed chips intentionally scroll, and expanded chips must fit.
async function fit(page:Page,width:number,font:number){
  const result=await page.evaluate(font=>{
    document.documentElement.style.fontSize=font+'px';
    const filter=document.querySelector('.filter-toolbar') as HTMLElement;
    const shell=document.querySelector('.catalog-result-shell') as HTMLElement;
    const nodes=[...filter.querySelectorAll('*'),...shell.querySelectorAll('*')].flatMap(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el);
      if(!r.width||!r.height||s.visibility!=='visible'||el.closest('[aria-hidden=true],.sr-only,[hidden],#topics')||
         el.parentElement?.closest('.overflow-x-auto,.overflow-auto,pre'))return [];
      const control=el.matches('a[href],button,input,summary')&&!el.matches(':disabled,[aria-disabled=true]');
      const clipped=control&&(()=>{
        const root=filter.contains(el)?filter:shell;
        for(let p=el.parentElement;p&&root.contains(p);p=p.parentElement){
          const bounds=p.getBoundingClientRect();
          if(['hidden','clip','auto','scroll'].includes(getComputedStyle(p).overflowX)&&
             (r.left<bounds.left-1||r.right>bounds.right+1))return true;
        }return false;
      })();
      return [{label:(el.getAttribute('aria-label')||el.textContent||el.id).trim().slice(0,80),tag:el.tagName,
        l:r.left,r:r.right,w:r.width,h:r.height,c:el.clientWidth,sc:el.scrollWidth,display:s.display,
        scroll:['auto','scroll'].includes(s.overflowX),control,clipped}];
    });
    const out=nodes.filter(n=>n.clipped||n.l<-.1||n.r>innerWidth+.1||
      (n.c>0&&n.sc>n.c+1&&!n.scroll&&!['inline','contents'].includes(n.display)&&n.tag!=='INPUT'));
    const small=nodes.filter(n=>n.control&&(n.tag!=='A'||['flex','inline-flex','block','grid','inline-grid'].includes(n.display))&&(n.w<43.99||n.h<43.99));
    const groups=[...filter.querySelectorAll('#topic-category-options,#topic-content-type-options')].map(el=>{
      const s=getComputedStyle(el),r=el.getBoundingClientRect();
      return {id:el.id,width:el.clientWidth,scroll:el.scrollWidth,mode:s.overflowX,
        wrap:s.flexWrap,buttons:[...el.querySelectorAll('button')].map(b=>{
          const bounds=b.getBoundingClientRect();
          return {w:bounds.width,h:bounds.height,inside:bounds.left>=r.left-.1&&bounds.right<=r.right+.1,sw:b.scrollWidth,cw:b.clientWidth};
        })};
    });
    return {font:getComputedStyle(document.documentElement).fontSize,filter:filter.scrollWidth,shell:shell.scrollWidth,
      filterClient:filter.clientWidth,shellClient:shell.clientWidth,out,small,groups};
  },font);
  console.log({width,font,filter:result.filter,shell:result.shell,groups:result.groups.map(g=>[g.id,g.width,g.scroll,g.mode])});
  expect(result.font).toBe(font+'px');
  expect(result.filter).toBe(result.filterClient);
  expect(result.shell).toBe(result.shellClient);
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
  expect(result.groups.map(g=>g.buttons.length)).toEqual([CATEGORY_METADATA.length+1,6]);
  for(const group of result.groups){
    expect(group.width).toBeGreaterThanOrEqual(100);
    for(const button of group.buttons){
      expect(button.w).toBeGreaterThanOrEqual(43.99);
      expect(button.h).toBeGreaterThanOrEqual(43.99);
      expect(button.sw).toBeLessThanOrEqual(button.cw+1);
      if(group.mode==='visible')expect(button.inside).toBe(true);
    }
    if(group.mode==='visible')expect(group.scroll).toBe(group.width);
    else if(width===320)expect(group.scroll).toBeGreaterThan(group.width);
  }
}

for(const javaScriptEnabled of [true,false]){
  test(`catalog filter and result controls reflow at enlarged text (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:840}});
    if(javaScriptEnabled)await context.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{
      value:{writeText:()=>Promise.reject(new Error('Synthetic clipboard denial'))}
    }));
    try{
      const page=await context.newPage();
      await page.goto('/');
      await page.evaluate(()=>document.fonts.ready);
      const filter=page.locator('.filter-toolbar');
      const header=page.locator('.site-header-sub');
      const search=header.getByRole('searchbox',{name:'ابحث في المواضيع'});
      if(javaScriptEnabled)await expect(header.getByRole('button',{name:'البحث',exact:true})).toHaveAttribute('aria-keyshortcuts','Alt+/');
      const checkAllSizes=async()=>{
        for(const width of [1280,320]){
          await page.setViewportSize({width,height:840});
          for(const font of [16,32])await fit(page,width,font);
        }
      };
      await checkAllSizes();
      if(!javaScriptEnabled)return;
      const categories=filter.getByRole('group',{name:'تصفية حسب قسم الموضوع'});
      const types=filter.getByRole('group',{name:'تصفية حسب نوع المحتوى'});
      const toggle=filter.getByRole('button',{name:'إظهار كل الفلاتر'});
      await toggle.press('Enter');
      await expect(categories.getByRole('button',{name:'المفضلة',exact:true})).toBeFocused();
      await fit(page,320,32);
      const category=categories.getByRole('button',{name:/المعمارية والنمذجة/});
      await category.press('Enter');
      await expect(category).toHaveAttribute('aria-pressed','true');
      const type=types.getByRole('button',{name:'مخططات',exact:true});
      await type.press('Enter');
      await expect(type).toHaveAttribute('aria-pressed','true');
      await type.press('Escape');
      await expect(toggle).toBeFocused();
      await expect(toggle).toHaveAttribute('aria-expanded','false');
      await header.getByRole('button',{name:'البحث',exact:true}).press('Enter');
      await search.fill('user-flow');
      await expect(page.locator('article.topic-card h3 a[href="/learn/user-flow-modeling"]')).toBeVisible();
      const bar=page.getByRole('group',{name:'نتائج تصفية المواضيع'});
      await expect(bar).toContainText('نوع: مخططات');
      await checkAllSizes();
      const copy=bar.getByRole('button',{name:'نسخ رابط نتائج البحث',exact:true});
      await copy.press('Enter');
      const manual=bar.getByRole('textbox',{name:'رابط نتائج البحث للنسخ اليدوي'});
      const share=new URL(await manual.inputValue());
      expect(share.search).toBe('');
      expect(Object.fromEntries(new URLSearchParams(share.hash.slice(1)))).toEqual({'topic-search':'user-flow',category:'architecture',type:'diagram'});
      await checkAllSizes();
      await bar.getByRole('button',{name:'تحديد الرابط للنسخ'}).press('Enter');
      await expect(manual).toBeFocused();
      expect(await manual.evaluate((el:HTMLInputElement)=>el.value.slice(el.selectionStart!,el.selectionEnd!))).toBe(share.href);
      await manual.press('Escape');
      await expect(manual).toHaveCount(0);
      await expect(copy).toBeFocused();
      await expect(search).toHaveValue('user-flow');
      const longQuery='zzNoCourse'+'LongLatinFilenameSegment'.repeat(6);
      await search.fill(longQuery);
      await expect(page.locator('#catalog-empty-results-title')).toBeVisible();
      await checkAllSizes();
      await expect(search).toHaveValue(longQuery);
      for(const [resource,title,status] of [
        ['rubric-evidence-project-idea-mvp-print.html','نسخة HTML فارغة للطباعة','نسخة HTML فارغة للطباعة'],
        ['rubric-evidence-project-idea-mvp.md','ورقة دليل تقييم ذاتي فارغة','ورقة دليل تقييم ذاتي فارغة'],
        ['local-lab-evidence.md','قالب تدريب عام فارغ','قالب تدريب عام فارغ'],
        ['borrowhub-acceptance-drafts.md','مسودات دراسة الحالة الأصلية','ملف مسودات دراسة الحالة الأصلية'],
        ['resources/production-data/assignment-multiline-sample.csv','عينة بيانات CSV للمحاضرة 18','عينة بيانات CSV اصطناعية للمحاضرة 18'],
        ['resources/production-worksheets/local-deployment.md','قالب محاضرة إنتاج فارغ','قالب محاضرة إنتاج فارغ'],
      ]){
        await search.fill(resource);
        await expect(page.locator('#shared-resource-search-title')).toHaveText(title);
        await expect(filter.locator('#catalog-result-status')).toContainText(status);
        await expect(page.locator('#shared-resource-search-result')).toHaveAccessibleDescription((await page.locator('#shared-resource-search-description').textContent())!);
        await checkAllSizes();
      }
      await filter.getByRole('button',{name:'مسح بحث المواضيع والفلاتر',exact:true}).press('Enter');
      await expect(bar).toHaveCount(0);
      await expect(page.getByRole('group',{name:'المواضيع',exact:true})).toBeFocused();
      await expect(search).toHaveValue('');
      await expect(category).toHaveAttribute('aria-pressed','false');
      await expect(type).toHaveAttribute('aria-pressed','false');
      await fit(page,320,32);
    }finally{await context.close();}
  });
}
