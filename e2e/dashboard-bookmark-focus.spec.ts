import {expect,test,type Page} from '@playwright/test';

const first='project-idea-mvp',second='discovery-grill-me',third='prd-specification';
const key='engineering_guide_bookmarks';
const bookmarks=(page:Page)=>page.getByTestId('section-bookmarks');
const action=(page:Page,slug:string,kind:'read'|'tools')=>bookmarks(page).locator(
  'a[href="/learn/'+slug+(kind==='tools'?'#reader-save-tools':'')+'"]'
);
const scenarios=[
  {name:'first read link disappears',initial:[first,second],focused:first,kind:'read',removed:first,next:second},
  {name:'last tools link disappears',initial:[first,second],focused:second,kind:'tools',removed:second,next:first},
  {name:'only bookmark disappears',initial:[first],focused:first,kind:'read',removed:first,next:null},
  {name:'unrelated link survives',initial:[first,second,third],focused:second,kind:'tools',removed:first,next:second},
] as const;

for(const scenario of scenarios){
  test('dashboard bookmark focus after cross-tab '+scenario.name,async({page,context})=>{
    await page.setViewportSize({width:320,height:800});
    await page.goto('/dashboard');
    await page.evaluate(({key,items})=>localStorage.setItem(key,JSON.stringify(items)),{key,items:scenario.initial});
    await page.reload();
    const other=await context.newPage();
    await other.goto('/learn/'+scenario.removed);
    const toggle=other.getByRole('button',{name:/إزالة من المفضلة/});
    await expect(toggle).toBeEnabled();
    await page.bringToFront();
    const target=action(page,scenario.focused,scenario.kind);
    await expect(target).toBeVisible();
    await target.focus();
    await expect(target).toBeFocused();
    await other.bringToFront();
    await toggle.press('Enter');
    await expect(other.getByRole('button',{name:'حفظ في المفضلة',exact:true})).toHaveAttribute('aria-pressed','false');
    await expect(action(page,scenario.removed,'read')).toHaveCount(0);
    await page.bringToFront();
    const expected=scenario.next?action(page,scenario.next,scenario.kind):bookmarks(page);
    await expect(expected).toBeFocused();
    await expect(expected).toBeInViewport();
    if(!scenario.next){
      await page.keyboard.press('Tab');
      await expect(bookmarks(page).getByRole('link',{name:'افتح قائمة الدروس المحفوظة بدون إنترنت',exact:true})).toBeFocused();
    }
    await page.evaluate(()=>document.documentElement.style.fontSize='32px');
    expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)??'[]'),key)).toEqual(scenario.initial.filter(slug=>slug!==scenario.removed));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
