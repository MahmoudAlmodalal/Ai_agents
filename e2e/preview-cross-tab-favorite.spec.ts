import { expect, test, type Page } from '@playwright/test';

const first = 'project-idea-mvp';
const second = 'discovery-grill-me';
const third = 'prd-specification';
const fourth = 'srs';
const fifth = 'git-project-docs';
const card = (page:Page, slug:string) => page.locator('article.topic-card').filter({has:page.locator('h3 a[href="/learn/'+slug+'"]')});
const favorite = (page:Page, slug:string, saved:boolean) => card(page,slug).getByRole('button',{name:saved?'إزالة من المفضلة':'حفظ في المفضلة',exact:true});

const scenarios: readonly {name:string; initial:readonly string[]; opened:string; remove:readonly string[]; target:string|null; query?:string}[] = [
  {name:'last favorite removed', initial:[first], opened:first, remove:[first], target:null},
  {name:'first of two favorites removed', initial:[first,second], opened:first, remove:[first], target:second},
  {name:'last of two favorites removed', initial:[first,second], opened:second, remove:[second], target:first},
  {name:'opener shifts before its removal', initial:[first,second,third,fourth,fifth], opened:third, remove:[first,third], target:fourth},
  {name:'different favorite removed; opener survives', initial:[first,second], opened:second, remove:[first], target:second},
  {name:'only matching favorite removed; other remains saved', initial:[first,second], opened:first, remove:[first], target:null, query:first},
];

for(const scenario of scenarios){
  test('preview restores focus after cross-tab '+scenario.name,async({page,context})=>{
    await page.setViewportSize({width:320,height:820});
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.goto('/');
    for(const slug of scenario.initial){
      await expect(favorite(page,slug,false)).toBeEnabled({timeout:30000});
      await favorite(page,slug,false).press('Enter');
      await expect(favorite(page,slug,true)).toHaveAttribute('aria-pressed','true');
    }
    const other=await context.newPage();
    await other.setViewportSize({width:320,height:820});
    await other.goto('/');
    const favorites=page.getByRole('button',{name:'عرض المفضلة',exact:true});
    await page.bringToFront();
    await expect(favorites).toBeEnabled();
    await favorites.press('Enter');
    const cards=page.locator('article.topic-card');
    if(scenario.query){
      await page.getByRole('button',{name:'البحث',exact:true}).press('Enter');
      await page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true}).fill(scenario.query);
    }
    const visibleCount=(items:readonly string[])=>scenario.query?items.filter(slug=>slug===scenario.query).length:items.length;
    await expect(cards).toHaveCount(visibleCount(scenario.initial));
    const opener=card(page,scenario.opened).getByRole('button',{name:'معاينة سريعة',exact:true});
    await expect(opener).toBeEnabled();
    await opener.press('Enter');
    const dialog=page.getByRole('dialog');
    const close=dialog.getByRole('button',{name:'إغلاق',exact:true});
    await expect(close).toBeFocused({timeout:30000});
    const remaining=[...scenario.initial] as string[];
    for(const slug of scenario.remove){
      await other.bringToFront();
      await expect(favorite(other,slug,true)).toBeEnabled({timeout:30000});
      await favorite(other,slug,true).press('Enter');
      await expect(favorite(other,slug,false)).toHaveAttribute('aria-pressed','false');
      remaining.splice(remaining.indexOf(slug),1);
      await expect(cards).toHaveCount(visibleCount(remaining));
      await page.bringToFront();
      await expect(dialog).toBeVisible();
      await expect(close).toBeFocused();
      await expect(page.locator('#main-content')).toHaveAttribute('inert','');
    }
    const openerRemains=remaining.includes(scenario.opened);
    await expect(dialog.getByRole('button',{name:openerRemains?'إزالة من المفضلة':'حفظ في المفضلة',exact:true})).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
    await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
    await expect(favorites).toHaveAttribute('aria-pressed','true');
    const target=scenario.target
      ? openerRemains?opener:card(page,scenario.target).locator('h3 a[href]')
      : page.getByRole('heading',{name:remaining.length?'لا توجد مواضيع مفضلة مطابقة':'قائمة المفضلة فارغة حالياً',exact:true});
    await expect(target).toBeFocused();
    await expect(target).toBeInViewport();
    if(!scenario.target&&!remaining.length){
      await page.keyboard.press('Tab');
      await expect(page.getByRole('button',{name:'استعراض كافة المواضيع',exact:true})).toBeFocused();
    }
    if(scenario.query){
      await expect(page.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true})).toHaveValue(scenario.query);
      await expect(page.getByText('مواضيعك المفضلة ما زالت محفوظة.',{exact:false})).toBeVisible();
    }
    expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('engineering_guide_bookmarks')||'[]'))).toEqual(remaining);
    expect(await other.evaluate(()=>JSON.parse(localStorage.getItem('engineering_guide_bookmarks')||'[]'))).toEqual(remaining);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    await expect(page).toHaveURL('/');
  });
}
