import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicBySlug} from '../src/lib/topicRegistry';
import {authoredHeadingSections} from '../src/lib/readerPlace';
import {navigableExampleSections} from '../src/lib/exampleNeighborNavigation';

const slug='database-performance-engineering';
const topic=getTopicBySlug(slug)!;
const sequence=navigableExampleSections(topic.htmlContent,authoredHeadingSections(topic.htmlContent));

async function walk(page:Page,base:string){
  const navs=page.locator('[data-example-neighbors]');
  await expect(navs).toHaveCount(sequence.length);
  await expect(navs.first()).toContainText('مش إنجازًا محفوظًا');
  await expect(navs.first().locator('[data-example-direction="prev"]')).toHaveCount(0);
  await expect(navs.last().locator('[data-example-direction="next"]')).toHaveCount(0);
  let downloads=0;page.on('download',()=>downloads++);
  for(const [i,[id]] of sequence.entries()){
    const current=page.locator('[data-example-neighbors="'+id+'"]');
    await expect(page).toHaveURL(base+'#'+id);
    await expect(page.locator('#'+id)).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    if(i+1<sequence.length){
      const next=current.locator('[data-example-direction="next"]');
      await expect(next).toHaveAttribute('href','#'+sequence[i+1][0]);
      await expect(next).toContainText(sequence[i+1][1]);
      expect((await next.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await next.press('Enter');
    }
  }
  for(let i=sequence.length-1;i>0;i--){
    const previous=page.locator('[data-example-neighbors="'+sequence[i][0]+'"] [data-example-direction="prev"]');
    await expect(previous).toHaveAttribute('href','#'+sequence[i-1][0]);
    expect((await previous.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    await previous.press('Enter');
    await expect(page.locator('#'+sequence[i-1][0])).toBeFocused();
  }
  expect(downloads).toBe(0);
  await page.emulateMedia({media:'print'});
  for(const nav of await navs.all())await expect(nav).toBeHidden();
  await expect(page.locator('#'+sequence[0][0])).toBeVisible();
}
for(const javaScriptEnabled of [true,false]){
  test('reader moves between exact adjacent examples, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      const base='/learn/'+slug;
      await page.goto(base+'#'+sequence[0][0]);
      expect(sequence.map(([id])=>id)).toEqual([
        'db-query-count-lab','db-django-prefetch-filter-proof','db-index-plan-proof','db-date-range-index-proof','db-join-aggregate-proof','db-union-event-identity-proof','db-coverage-aggregate-proof','db-weighted-mean-proof',
        'db-null-exclusion-proof','db-left-join-filter-proof','db-literal-like-proof','db-sort-field-proof','db-latest-reading-proof','db-order-contract-proof','db-postgres-running-total-proof','db-pooled-percentile-proof',
      ]);
      await walk(page,base);
      expect(await page.evaluate(slug=>localStorage.getItem('ai-agents-reader-place-v1:'+slug),slug)).toBeNull();
    }finally{await context.close();}
  });
}
test('both extracted ZIPs support the same native example sequence without scripts or network',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const external:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const base=pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href;
      await reader.emulateMedia({media:'screen'});
      await reader.goto(base+'#'+sequence[0][0]);
      await walk(reader,base);
    }
    expect(external).toEqual([]);
  }finally{await context.close();}
});
