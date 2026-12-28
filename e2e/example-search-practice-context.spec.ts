import {expect,test} from '@playwright/test';
import {getAllTopics} from '../src/lib/topicRegistry';
import {exampleDirectory} from '../src/lib/exampleDirectory';
import {pythonDataPracticeExamples} from '../src/lib/pythonDataPracticeExamples';
import {sqlitePracticeExamples} from '../src/lib/sqlitePracticeExamples';
import {frameworkPracticeExamples} from '../src/lib/frameworkPracticeExamples';
import {postgresPracticeExamples} from '../src/lib/postgresPracticeExamples';
import {nodePracticeExamples} from '../src/lib/nodePracticeExamples';
import {cachePracticeExamples} from '../src/lib/cachePracticeExamples';
import {typescriptPracticeExamples} from '../src/lib/typescriptPracticeExamples';
import {gitPracticeExamples} from '../src/lib/gitPracticeExamples';
import {browserPracticeExamples} from '../src/lib/browserPracticeExamples';

const topics=exampleDirectory(getAllTopics());
const groups=[pythonDataPracticeExamples(topics),sqlitePracticeExamples(topics),
  cachePracticeExamples(topics),frameworkPracticeExamples(topics),postgresPracticeExamples(topics),
  nodePracticeExamples(topics),typescriptPracticeExamples(topics),gitPracticeExamples(topics),browserPracticeExamples(topics)];
const entries=groups.flat();
const pattern=(s:string)=>new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));

test('copy-only practice found by filename exposes its confirmed runtime and limitations',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/examples');
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox');
  const item=entries.find(item=>item.filename==='reset_baseline_lab.html')!;
  const key=item.slug+'#'+item.anchor;
  await field.fill(item.filename);
  const link=search.locator('a[data-example-result="'+key+'"]');
  await expect(link).toHaveAccessibleDescription(pattern(item.runtime),{timeout:2000});
  await expect(link).toHaveAccessibleDescription(pattern(item.limit));
  await expect(link).toHaveAccessibleDescription(pattern(item.filename));
});

test('every current curated practice has matching search metadata, exact navigation and no inferred runtime',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/examples');
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox');
  const filter=search.getByRole('button',{name:'فقط العناوين اللي فيها اسم ملف كود',exact:true});
  await filter.press('Enter');
  await expect(filter).toHaveAttribute('aria-pressed','true');
  expect(new Set(entries.map(item=>item.slug+'#'+item.anchor)).size).toBe(entries.length);
  for(const item of entries){
    const key=item.slug+'#'+item.anchor;
    await field.fill(item.filename);
    const result=search.locator('a[data-example-result="'+key+'"]');
    const meta=search.locator('[data-example-search-practice-context="'+key+'"]');
    await expect(meta).toContainText(item.runtime);
    await expect(meta).toContainText(item.limit);
    await expect(meta).toContainText('بيئة تشغيل المثال الحالي');
    await expect(meta).toContainText('مش تنزيل مستقل');
    await expect(result).toHaveAccessibleDescription(pattern(item.runtime));
    await expect(result).toHaveAccessibleDescription(pattern(item.limit));
    await expect(result).toHaveAccessibleDescription(pattern(item.filename));
    await expect(result).toHaveAttribute('href','/learn/'+key);
    await expect(result.locator('..').locator('a[download]')).toHaveCount(0);
    const saved=search.locator('a[data-example-saved-result="'+key+'"]');
    await expect(saved).not.toHaveAttribute('aria-describedby');
    const refs=(await result.getAttribute('aria-describedby'))!.split(/\s+/);
    expect(refs).toHaveLength(2);
    for(const id of refs)await expect(page.locator('[id="'+id+'"]')).toHaveCount(1);
    const bounds=(await result.boundingBox())!;
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x+bounds.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }
  const selected=entries.find(item=>item.filename==='reset_baseline_lab.html')!;
  const key=selected.slug+'#'+selected.anchor;
  await field.fill(selected.filename);
  const result=search.locator('a[data-example-result="'+key+'"]');
  await field.press('Enter');
  await expect(result).toBeFocused();
  await result.press('Enter');
  await expect(page).toHaveURL('/learn/'+key);
  await expect(page.locator('#'+selected.anchor)).toBeFocused();
  await page.goBack();
  await expect(result).toBeFocused();
  await expect(field).toHaveValue(selected.filename);
  await expect(filter).toHaveAttribute('aria-pressed','true');
  await expect(result).toHaveAccessibleDescription(pattern(selected.runtime));
  await field.fill('quantity_lab.py');
  await expect(search.locator('[data-example-search-practice-context]')).toHaveCount(0);
  await expect(search.locator('a[data-example-result]').first()).toHaveAccessibleDescription(/quantity_lab\.py/);
  await filter.press('Enter');
  const unnamed=topics.flatMap(topic=>topic.entries).find(entry=>entry.codeFilenames.length===0)!;
  await field.fill(unnamed.slug+'#'+unnamed.anchor);
  await expect(search.locator('a[data-example-result]')).toHaveCount(1);
  await expect(search.locator('a[data-example-result]')).not.toHaveAttribute('aria-describedby');
  await expect(search.locator('[data-example-search-practice-context]')).toHaveCount(0);
  await field.fill('not-a-real-lab.py');
  await expect(search.locator('a[data-example-result]')).toHaveCount(0);
  await expect(search.locator('[data-example-search-practice-context]')).toHaveCount(0);
});

test('practice search context still fits at increased text size and remains unnecessary without scripts',async({page,browser,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/examples');
  const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
  const field=search.getByRole('searchbox');
  for(const width of [320,1280]){
    await page.setViewportSize({width,height:800});
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','32px','important'));
    for(const item of groups.map(items=>items[0])){
      const key=item.slug+'#'+item.anchor;
      await field.fill(item.filename);
      const meta=search.locator('[data-example-search-practice-context="'+key+'"]');
      const box=(await meta.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x+box.width).toBeLessThanOrEqual(width);
      expect(await meta.evaluate(node=>node.scrollWidth<=node.clientWidth)).toBe(true);
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
    }
  }
  const context=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const doc=await context.newPage();await doc.goto('/learn/examples');
    await expect(doc.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'})).toHaveCount(0);
    await expect(doc.getByText('القائمة الكاملة بالأسفل متاحة حتى بدون JavaScript',{exact:false})).toBeVisible();
    const item=entries.find(item=>item.filename==='reset_baseline_lab.html')!;
    const link=doc.locator('a[data-browser-practice="'+item.slug+'#'+item.anchor+'"]');
    await expect(link).toHaveAccessibleDescription(pattern(item.runtime));
    await expect(link).toHaveAccessibleDescription(pattern(item.limit));
    expect(await doc.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
});
