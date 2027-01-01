import { expect, test, type Locator } from '@playwright/test';

const historyKey = 'engineering_guide_recently_viewed';
const slugs = ['project-idea-mvp','fastapi-backend','backend-architecture-api-contracts','frontend-architecture-planning','project-handoff-package'];

async function fit(region: Locator, width: number, font: number) {
  await region.page().setViewportSize({ width, height: 900 });
  await region.page().evaluate(font => { document.documentElement.style.fontSize = font + 'px'; }, font);
  const result = await region.evaluate(root => {
    const bounds = root.getBoundingClientRect();
    const nodes = [...root.querySelectorAll('*')].flatMap(el => {
      const r=el.getBoundingClientRect(), s=getComputedStyle(el);
      if (!r.width || !r.height || s.visibility !== 'visible' || el.closest('[aria-hidden=true],.sr-only')) return [];
      const control = el.matches('button,a[href]') && !el.matches(':disabled,[aria-disabled=true]');
      return [{label:(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0,70),tag:el.tagName,left:r.left,right:r.right,width:r.width,height:r.height,control}];
    });
    return {root:root.scrollWidth,client:root.clientWidth,doc:document.documentElement.scrollWidth,
      out:nodes.filter(n=>n.left<bounds.left-.5 || n.right>bounds.right+.5),
      small:nodes.filter(n=>n.control&&(n.width<43.99||n.height<43.99))};
  });
  console.log({width,font,...result});
  expect(result.out).toEqual([]);
  expect(result.small).toEqual([]);
  expect(result.root).toBe(result.client);
  expect(result.doc).toBe(width);
}

test('seeded recent history and clear review reflow at enlarged text without changing records', async ({page}) => {
  await page.setViewportSize({width:320,height:900});
  await page.addInitScript(({key,slugs})=>localStorage.setItem(key,JSON.stringify(slugs)),{key:historyKey,slugs});
  await page.goto('/');
  await page.evaluate(()=>document.fonts.ready);
  const region=page.getByRole('region',{name:'المواضيع التي شاهدتها مؤخراً'});
  await expect(region.getByRole('article')).toHaveCount(5);
  const clear=region.getByRole('button',{name:'مسح السجل',exact:true});
  for(const [width,font] of [[320,32],[320,16],[768,32],[1280,32]]) await fit(region,width,font);
  await fit(region,320,32);
  await clear.press('Enter');
  const review=region.getByRole('group',{name:'تمسح القراءات الأخيرة؟'});
  const cancel=review.getByRole('button',{name:'إلغاء',exact:true});
  await expect(cancel).toBeFocused();
  await expect(review.getByRole('listitem')).toHaveCount(5);
  await fit(region,320,32);
  await cancel.press('Enter');
  await expect(clear).toBeFocused();
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),historyKey)).toEqual(slugs);
});

test('updates from another tab keep focus when a focused recent card disappears', async ({page,context}) => {
  await page.setViewportSize({width:320,height:900});
  await page.goto('/');
  await page.evaluate(({key,slugs})=>localStorage.setItem(key,JSON.stringify(slugs.slice(0,2))),{key:historyKey,slugs});
  await page.reload();
  const region=page.getByRole('region',{name:'المواضيع التي شاهدتها مؤخراً'});
  await expect(region.getByRole('article')).toHaveCount(2);
  const first=region.locator('a[href="/learn/project-idea-mvp"]');
  const second=region.locator('a[href="/learn/fastapi-backend"]');
  const heading=region.getByRole('heading',{name:'شوهدت مؤخراً'});
  const catalog=page.locator('#catalog-topic-search');
  const other=await context.newPage();
  try {
    await other.goto('/');
    await first.focus();
    await expect(first).toBeFocused();
    await other.evaluate(({key,slug})=>localStorage.setItem(key,JSON.stringify([slug])),{key:historyKey,slug:slugs[1]});
    await expect(first).toHaveCount(0);
    await expect(second).toBeVisible();
    await expect(heading).toBeFocused({timeout:2000});

    await second.focus();
    await expect(second).toBeFocused();
    await other.evaluate(key=>localStorage.setItem(key,'[]'),historyKey);
    await expect(region).toHaveCount(0);
    await expect(catalog).toBeFocused({timeout:2000});
    expect(await page.evaluate(key=>localStorage.getItem(key),historyKey)).toBe('[]');

    await other.evaluate(({key,slug})=>localStorage.setItem(key,JSON.stringify([slug])),{key:historyKey,slug:slugs[0]});
    await expect(region.getByRole('article')).toHaveCount(1);
    await expect(catalog).toBeFocused();

    // Adding another card must not move focus off a surviving link.
    await first.focus();
    await other.evaluate(({key,slugs})=>localStorage.setItem(key,JSON.stringify(slugs.slice(0,2))),{key:historyKey,slugs});
    await expect(region.getByRole('article')).toHaveCount(2);
    await expect(first).toBeFocused();

    // The clear control also disappears when an external update empties
    // the idle history. Its own confirmation flow is covered separately.
    await region.getByRole('button',{name:'مسح السجل',exact:true}).focus();
    await other.evaluate(key=>localStorage.setItem(key,'[]'),historyKey);
    await expect(region).toHaveCount(0);
    await expect(catalog).toBeFocused();

    await other.evaluate(({key,slug})=>localStorage.setItem(key,JSON.stringify([slug])),{key:historyKey,slug:slugs[0]});
    await expect(region.getByRole('article')).toHaveCount(1);
    const unrelated=page.getByRole('link',{name:'ابدأ بالموضوع الأول',exact:true});
    await unrelated.focus();
    await other.evaluate(key=>localStorage.setItem(key,'[]'),historyKey);
    await expect(region).toHaveCount(0);
    await expect(unrelated).toBeFocused();
  }finally{await other.close();}
});
