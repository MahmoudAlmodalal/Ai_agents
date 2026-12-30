import { expect, test } from '@playwright/test';

for (const [width, font] of [[1024, 16], [1216, 16], [1280, 16], [1280, 32], [320, 32]] as const) {
  test(`header controls remain reachable at ${width}px / ${font}px root text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/about');
    await page.addStyleTag({ content: `html { font-size: ${font}px !important; }` });
    const header = page.getByRole('banner');
    await expect(header.getByRole('button', { name: /التحويل إلى النمط/ })).toBeEnabled();
    const compact = width < 76*font;
    const trigger = header.getByRole('button', { name: compact ? 'فتح قائمة التنقل الرئيسية' : 'عرض المزيد من أقسام Ai_agents', exact: true });
    await expect(trigger).toBeVisible();
    await expect(trigger).toBeEnabled();
    const metrics = await header.evaluate(header => [...header.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')]
      .filter(el => el.getClientRects().length && getComputedStyle(el).visibility === 'visible')
      .map(el => {
        const box = el.getBoundingClientRect();
        const at = document.elementFromPoint(box.x + box.width/2, box.y + box.height/2);
        return { name: el.getAttribute('aria-label') || el.textContent?.trim(), x: box.x, width: box.width, height: box.height, reachable: !!at && el.contains(at) };
      }));
    expect(metrics.filter(m => !m.reachable || m.x < -0.1 || m.x + m.width > width+0.1), JSON.stringify(metrics)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await trigger.click();
    const menu = compact ? page.getByRole('dialog', {name:'قائمة التنقل الجانبية'}) : page.locator('#desktop-more-navigation');
    await expect(menu).toBeVisible();
    const link=menu.getByRole('link',{name:'فهرس أسماء ملفات التدريب',exact:true});
    await link.focus();
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport();
    await link.press('Enter');
    await expect(page).toHaveURL('/learn/training-files');
    await expect(menu).toBeHidden();
  });
}

test('root text enlargement changes the navigation mode without stranding focus', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/about');
  const desktop = page.getByRole('button', { name: 'عرض المزيد من أقسام Ai_agents', exact: true });
  const compact = page.getByRole('button', { name: 'فتح قائمة التنقل الرئيسية', exact: true });
  await expect(desktop).toBeEnabled();
  await desktop.press('Enter');
  const original = page.locator('#desktop-more-navigation').getByRole('link', { name: /فهرس أسماء ملفات التدريب/ });
  await original.focus();
  const enlarged = await page.addStyleTag({ content: 'html { font-size: 32px !important; }' });
  await expect(compact).toBeFocused();
  await expect(compact).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#desktop-more-navigation')).toBeHidden();
  await compact.press('Enter');
  const drawer = page.getByRole('dialog', { name: 'قائمة التنقل الجانبية' });
  await expect(drawer.getByRole('button', {name:'إغلاق القائمة',exact:true})).toBeFocused();
  const target = drawer.getByRole('link', { name: 'فهرس أسماء ملفات التدريب', exact: true });
  await target.focus();
  await expect(target).toBeInViewport();
  await enlarged.evaluate(el=>el.parentNode?.removeChild(el));
  await expect(drawer).toBeHidden();
  await expect(desktop).toBeFocused();
  await expect(desktop).toHaveAttribute('aria-expanded','false');
  await expect(page.locator('#main-content')).not.toHaveAttribute('inert');
});

test('enlarged mobile drawer keeps all destination links inside its own scrollable panel', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('/about');
  await page.addStyleTag({content:'html { font-size: 32px !important; }'});
  const trigger=page.getByRole('button',{name:'فتح قائمة التنقل الرئيسية',exact:true});
  await expect(trigger).toBeEnabled();
  await trigger.click();
  const drawer=page.getByRole('dialog',{name:'قائمة التنقل الجانبية'});
  await expect(drawer.getByRole('button',{name:'إغلاق القائمة',exact:true})).toBeFocused();
  const destinations=drawer.locator('a[href]');
  await expect(destinations).toHaveCount(25);
  for (const link of await destinations.all()) {
    await link.focus();
    await expect(link).toBeFocused();
    await expect.poll(async () => link.evaluate(el=>{
      const panel=el.closest('[role="dialog"]')!;
      const r=el.getBoundingClientRect(), p=panel.getBoundingClientRect();
      const at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return r.height>=43.99 && r.width>=44 && r.x>=p.x-0.1 && r.right<=p.right+0.1 && Boolean(at && el.contains(at));
    })).toBe(true);
  }
  const target=drawer.getByRole('link',{name:'فهرس أسماء ملفات التدريب',exact:true});
  await target.press('Enter');
  await expect(page).toHaveURL('/learn/training-files');
  await expect(drawer).toBeHidden();
});

test('scriptless native navigation remains available after increasing text size', async ({ browser, baseURL }) => {
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,serviceWorkers:'block',viewport:{width:320,height:800}});
  try {
    const page=await context.newPage();
    await page.goto('/about');
    await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
    expect(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize)).toBe('32px');
    const summary=page.locator('summary').filter({hasText:'تصفّح الأقسام بدون JavaScript'});
    await expect(summary).toBeVisible();
    await summary.press('Enter');
    await expect(summary.locator('..')).toHaveAttribute('open','');
    const navigation=page.getByRole('navigation',{name:'أقسام الموقع دون JavaScript'});
    const target=navigation.getByRole('link',{name:'فهرس أسماء ملفات التدريب',exact:true});
    await expect(target).toBeVisible();
    await target.press('Enter');
    await expect(page).toHaveURL('/learn/training-files');
  } finally {await context.close();}
});
