import {expect,test,type Locator} from '@playwright/test';

const overflow=(box:Locator)=>box.evaluate(node=>node.scrollWidth-node.clientWidth);
const table=(root:Locator,page:import("@playwright/test").Page)=>root.locator('.table-container').filter({has:page.getByRole('columnheader',{name:'عنصر التصميم',exact:true})});

test('a focused authored table retains its name and focus after its columns fit',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/tailwind-css-responsive');
  const box=table(page.locator('.topic-authored-html'),page);
  await expect(box).toHaveAttribute('data-overflow-x','');
  await box.focus();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(()=>box.evaluate(el=>el.scrollLeft)).toBeLessThan(0);
  await page.setViewportSize({width:1920,height:1000});
  await expect.poll(()=>overflow(box)).toBeLessThanOrEqual(1);
  await expect(box).not.toHaveAttribute('data-overflow-x');
  await expect(box).toBeFocused({timeout:3000});
  await expect(box).toHaveAttribute('tabindex','-1');
  await expect(box).toHaveAccessibleName(/عنصر التصميم.*جدول 1/);
  await expect(box).not.toHaveAttribute('aria-describedby');
  await expect(box).toHaveCSS('outline-width','2px');
  await expect(box.getByRole('table')).toHaveAccessibleName(/عنصر التصميم.*جدول 1/);
  const other=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await other.focus();
  await expect(box).not.toHaveAttribute('tabindex');
  await expect(box).not.toHaveAttribute('role');
  await expect(box.getByRole('table')).toHaveAccessibleName(/عنصر التصميم.*جدول 1/);
  await page.setViewportSize({width:320,height:800});
  await expect(box).toHaveAttribute('tabindex','0');
  await expect(box).toHaveAccessibleDescription(/أعمدة إضافية/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('widening a table in quick preview does not turn arrow keys into lesson navigation',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  // Reproduce a slow initial render: the native disabled search button
  // deliberately does not react to Enter before the catalog is ready.
  let release=()=>{};
  const gate=new Promise<void>(resolve=>{release=resolve;});
  await page.route(/\/_next\/static\/chunks\/.*\.js(?:\?|$)/,async route=>{
    await gate;await route.continue();
  });
  const header=page.locator('.site-header-sub');
  const toggle=header.getByRole('button',{name:'البحث',exact:true});
  const search=header.getByRole('searchbox',{name:'ابحث في المواضيع',exact:true});
  try{
    await page.goto('/',{waitUntil:'commit'});
    await expect(toggle).toBeDisabled();
    await toggle.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded','false');
    await expect(search).toHaveCount(0);
  }finally{release();}
  await expect(toggle).toBeEnabled();
  await toggle.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded','true');
  await expect(search).toBeFocused();
  await search.fill('tailwind-css-responsive');
  const opener=page.locator('article.topic-card').filter({has:page.locator('a[data-catalog-result="tailwind-css-responsive:read"]')}).getByRole('button',{name:'معاينة سريعة'});
  await expect(opener).toBeVisible();await opener.press('Enter');
  const dialog=page.getByRole('dialog',{name:/Tailwind/});
  const box=table(dialog.locator('.topic-authored-html'),page);
  await expect(box).toHaveAttribute('data-overflow-x','');
  await box.focus();
  await page.setViewportSize({width:1920,height:1000});
  await expect.poll(()=>overflow(box)).toBeLessThanOrEqual(1);
  await expect(box).not.toHaveAttribute('data-overflow-x');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog).toBeVisible({timeout:3000});
  await expect(box).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(dialog).toBeVisible();
  await expect(box).toBeFocused();
  await page.setViewportSize({width:320,height:800});
  await expect(box).toHaveAttribute('data-overflow-x','');
  await expect(box).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect.poll(()=>box.evaluate(el=>el.scrollLeft)).toBeLessThan(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});
