import {expect,test} from '@playwright/test';
import {readdirSync,readFileSync} from 'node:fs';
import {SUPPLEMENTAL_EXAMPLE_SOURCES,supplementalExampleSourcePath} from '../src/data/supplementalExampleSources';

test.use({viewport:{width:320,height:800},serviceWorkers:'block'});
for(const surface of ['home','recovery'] as const){
  test('exact additional example filenames and archive paths resolve separately from core labs: '+surface,async({page})=>{
    let downloads=0,bodyAttempts=0;
    page.on('download',()=>downloads++);
    if(surface==='home'){
      // Only block the deferred full-text index, not unrelated navigation chunks.
      if(process.env.E2E_SERVER==='production'){
        const root='.next/static/chunks';
        const chunks=readdirSync(root,{recursive:true,encoding:'utf8'}).filter(file=>file.endsWith('.js')&&readFileSync(root+'/'+file,'utf8').includes('Missing authored search body:'));
        expect(chunks.length).toBeGreaterThan(0);
        await page.route(url=>chunks.some(chunk=>url.pathname.endsWith('/'+chunk)),route=>{bodyAttempts++;return route.abort();});
      }else{
        await page.route('**/*homeSearchBodies*.js',route=>{bodyAttempts++;return route.abort();});
      }
    }
    const initial=surface==='home'?'/':'/learn/missing-extra-example-source';
    await page.goto(initial);
    const opener=page.getByRole('button',{name:'البحث',exact:true});
    if(surface==='home'){await expect(opener).toHaveAttribute('aria-keyshortcuts','Alt+/');await opener.press('Enter');}
    const search=page.getByRole('searchbox',{name:surface==='home'?'ابحث في المواضيع':'اسم الدرس أو رقمه'});
    await expect(search).toBeEnabled();
    for(const [i,example] of SUPPLEMENTAL_EXAMPLE_SOURCES.entries()){
      const {slug,anchor,filename}=example;
      const query=i===0?'«'+filename.toUpperCase()+'»،':i===1?supplementalExampleSourcePath(example):filename;
      const href='/learn/'+slug+'#'+anchor;
      await search.fill(query);
      const result=surface==='home'
        ?page.locator('#topics article.topic-card').getByRole('link',{name:new RegExp('افتح مصدر المثال الإضافي للموضوع .+: '+filename.replace('.','\\.'))})
        :page.locator('[data-recovery-result]').filter({hasText:filename});
      await expect(result).toHaveAttribute('href',href);
      if(surface==='home'){
        await expect(page.locator('#topics article.topic-card')).toHaveCount(1);
        await expect(page.locator('#active-filter-bar')).toContainText('بحث باسم مصدر مثال إضافي');
      }else{
        await expect(page.getByRole('status').filter({hasText:'لقينا مصدر مثال إضافي'})).toBeVisible();
        await search.press('Enter');
        await expect(result).toBeFocused();
        await result.press('Escape');
        await expect(search).toBeFocused();
        await expect(search).toHaveValue(query);
      }
      expect((await result.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await result.press('Enter');
      await expect(page).toHaveURL(href);
      await expect(page.locator('#'+anchor)).toBeFocused();
      await expect(page.getByRole('link',{name:'تنزيل مصدر المثال الإضافي: '+filename,exact:true})).toHaveAttribute('download',filename);
      expect(downloads).toBe(0);
      await page.goBack();
      await expect(result).toBeFocused();
      if(surface==='home' && !await search.isVisible())await opener.press('Enter');
      await expect(search).toHaveValue(query);
    }
    expect(bodyAttempts).toBe(0);
  });
}
