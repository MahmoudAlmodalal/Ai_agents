import { expect, test } from '@playwright/test';

const directory = '/learn/examples';
const query = 'cache_shared_miss_lab.py';
const key = 'postgresql-database-setup#postgres-not-valid-proof';
const reader = '/learn/' + key;
test.use({ serviceWorkers: 'block' });

for (const kind of ['practice','authored'] as const) {
  test('held static '+kind+' transition offers an adjacent direct reader and restores the original card', async ({page, context, baseURL}) => {
    const origin = new URL(baseURL!).origin;
    let entered = false;
    let release: () => void = () => {};
    const gate = new Promise<void>(resolve => { release = resolve; });
    await context.route(url => url.origin === origin && url.pathname === '/learn/postgresql-database-setup', async route => {
      const request = route.request();
      if (request.isNavigationRequest() || !(request.headers().rsc === '1' || new URL(request.url()).searchParams.has('_rsc'))) {
        await route.continue();
        return;
      }
      entered = true;
      await gate;
      await route.continue().catch(() => {});
    });
    try {
      await page.setViewportSize({width:320,height:800});
      await page.goto(directory);
      const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
      const field=search.getByRole('searchbox');
      const code=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود'});
      const practice=search.getByRole('button',{name:'فقط التجارب الإضافية المصنّفة ببيئة تشغيل'});
      const group=search.getByRole('combobox',{name:'مجموعة التجارب الإضافية'});
      await field.fill(query);
      await code.press('Enter');
      await practice.press('Enter');
      await group.selectOption('cache');
      if(kind==='authored')await page.getByRole('navigation',{name:'نطاقات أرقام المواضيع'}).getByRole('link',{name:'31–40',exact:true}).press('Enter');
      const from=directory+(kind==='authored'?'#examples-range-31':'');
      await expect(page).toHaveURL(from);
      const link=page.locator('a['+(kind==='authored'?'data-authored-example':'data-postgres-practice')+'="'+key+'"]');
      const parent=link.locator('..');
      await link.press('Enter');
      await expect.poll(()=>entered).toBe(true);
      await expect(page).toHaveURL(from);
      const pending=parent.locator('[data-example-static-pending]');
      await expect(pending.getByRole('status')).toContainText('طلب فتح المثال بدأ');
      await expect(page.locator('[data-example-static-pending]')).toHaveCount(1);
      await expect(search.locator('[data-example-pending]')).toHaveCount(0);
      const direct=pending.getByRole('link',{name:'افتح الدرس مباشرةً في تبويب جديد'});
      await expect(direct).toHaveAttribute('href',reader);
      await expect(direct).toHaveAttribute('target','_blank');
      await expect(direct).toHaveAttribute('rel','noopener noreferrer');
      expect((await direct.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(link).toBeFocused();
      await page.keyboard.press('Tab');
      await expect(direct).toBeFocused();
      const [fresh]=await Promise.all([context.waitForEvent('page'),direct.press('Enter')]);
      await expect(fresh).toHaveURL(reader);
      await expect(fresh.locator('#postgres-not-valid-proof')).toBeFocused();
      expect(new URL(fresh.url()).search).toBe('');
      await expect(page).toHaveURL(from);
      await expect(field).toHaveValue(query);
      await expect(group).toHaveValue('cache');
      await fresh.close();
      await link.focus();
      release();
      await expect(page).toHaveURL(reader);
      await expect(page.locator('#postgres-not-valid-proof')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL(from);
      await expect(field).toHaveValue(query);
      await expect(code).toHaveAttribute('aria-pressed','true');
      await expect(practice).toHaveAttribute('aria-pressed','true');
      await expect(group).toHaveValue('cache');
      await expect(link).toBeFocused();
      await expect(page.locator('[data-example-static-pending]')).toHaveCount(0);
      expect(await page.evaluate(()=>JSON.stringify([history.state,{...localStorage},{...sessionStorage}]))).not.toContain(query);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally {
      release();
      await context.unrouteAll({behavior:'wait'});
    }
  });
}

test('modified static practice click does not announce a same-tab transition',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(directory);
  const field=page.getByRole('searchbox');
  await field.fill(query);
  const link=page.locator('a[data-postgres-practice="'+key+'"]');
  const [fresh]=await Promise.all([context.waitForEvent('page'),link.click({modifiers:['Control']})]);
  await expect(fresh).toHaveURL(reader);
  await expect(page).toHaveURL(directory);
  await expect(field).toHaveValue(query);
  await expect(page.locator('[data-example-static-pending]')).toHaveCount(0);
  await fresh.close();
});
