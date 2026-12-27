import { expect, test } from '@playwright/test';
import { getTopicLearningContent } from '../src/lib/learningContent';

const recentKey = 'engineering_guide_recently_viewed';
const placeKey = (slug:string) => 'ai-agents-reader-place-v1:'+slug;
function version(slug:string){
  const content=getTopicLearningContent(slug);
  if(!content)throw new Error('Missing content: '+slug);
  return content.contentVersion;
}
const marker=(slug:string,offset=0,anchor='reader-explanation')=>JSON.stringify({version:version(slug)+offset,anchor});

test('dashboard distinguishes five reading-place outcomes without changing saved records',async({page})=>{
  const slugs=['srs','project-idea-mvp','discovery-grill-me','prd-specification','activity-diagram'];
  const entries:Record<string,string> = {
    [placeKey(slugs[0])]:marker(slugs[0],-1),
    [placeKey(slugs[1])]:marker(slugs[1],1),
    [placeKey(slugs[2])]:'not-json',
    [placeKey(slugs[3])]:marker(slugs[3]),
  };
  const unavailableKey=placeKey(slugs[3]);
  await page.addInitScript(({slugs,entries,unavailableKey,recentKey})=>{
    localStorage.setItem(recentKey,JSON.stringify(slugs));
    for(const [key,value] of Object.entries(entries))localStorage.setItem(key,value);
    const original=Storage.prototype.getItem;
    Object.defineProperty(window,'readRawPlaceForTest',{value:(key:string)=>original.call(localStorage,key)});
    Storage.prototype.getItem=function(key){
      if(key===unavailableKey)throw new DOMException('Test blocked place','SecurityError');
      return original.call(this,key);
    };
  },{slugs,entries,unavailableKey,recentKey});
  await page.setViewportSize({width:320,height:800});
  await page.goto('/dashboard');
  const recent=page.getByRole('region',{name:'زيارات المواضيع الأخيرة',exact:true});
  const card=(slug:string)=>recent.locator('[data-dashboard-reading-entry]').filter({has:page.locator('a[href="/learn/'+slug+'"]')});
  await expect(recent.locator('[data-dashboard-reading-entry]')).toHaveCount(5);
  await expect(card(slugs[0]).locator('[data-reading-place-status="stale"]')).toContainText('نسخة مختلفة أو قسم لم يعد موجودًا');
  await expect(card(slugs[1]).locator('[data-reading-place-status="newer"]')).toContainText('نسخة أحدث من الفهرس المعروض');
  await expect(card(slugs[2]).locator('[data-reading-place-status="invalid"]')).toContainText('السجل بقي كما هو');
  await expect(card(slugs[3]).locator('[data-reading-place-status="unavailable"]')).toContainText('مش دليل إنه ما في موضع محفوظ');
  await expect(card(slugs[4]).locator('[data-reading-place-status]')).toHaveCount(0);
  await expect(recent.getByRole('link',{name:/^تابع من:/})).toHaveCount(0);
  const latest=page.locator('#dashboard-latest-visit-shortcut').locator('..');
  await expect(latest.locator('[data-reading-place-status="stale"]')).toBeVisible();
  const stored=await page.evaluate(keys=>Object.fromEntries(keys.map(key=>[key,Reflect.get(window,'readRawPlaceForTest')(key)])),Object.keys(entries));
  expect(stored).toEqual(entries);
  expect(await page.evaluate(key=>localStorage.getItem(key),recentKey)).toBe(JSON.stringify(slugs));
  await expect(page.getByTestId('metric-recent-views')).toContainText('5');
  await expect(page.getByTestId('metric-quizzes')).toContainText('0');
  await expect(page.getByTestId('metric-assessments')).toContainText('0');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('reading marker changed in another tab updates dashboard notice and restores focused resume link safely',async({page,context})=>{
  const slug='srs';
  const key=placeKey(slug);
  const initial=marker(slug);
  await page.addInitScript(({slug,key,initial,recentKey})=>{
    localStorage.setItem(recentKey,JSON.stringify([slug]));
    localStorage.setItem(key,initial);
  },{slug,key,initial,recentKey});
  await page.setViewportSize({width:320,height:800});
  await page.goto('/dashboard');
  const latest=page.locator('#dashboard-latest-visit-shortcut');
  const top=latest.locator('..');
  const latestResume=top.getByRole('link',{name:/^تابع آخر موضوع من:/});
  const recent=page.getByRole('region',{name:'زيارات المواضيع الأخيرة',exact:true});
  const resume=recent.getByRole('link',{name:/^تابع من:/});
  await expect(latestResume).toHaveAttribute('href','/learn/srs#reader-explanation');
  await expect(resume).toHaveAttribute('href','/learn/srs#reader-explanation');
  const other=await context.newPage();
  try {
    await other.goto('/about');
    await latestResume.focus();
    // Same content version but its saved ID no longer exists.
    const stale=marker(slug,0,'retired-example');
    await other.evaluate(({key,stale})=>localStorage.setItem(key,stale),{key,stale});
    await expect(top.locator('[data-reading-place-status="stale"]')).toBeVisible();
    await expect(recent.locator('[data-reading-place-status="stale"]')).toBeVisible();
    await expect(latestResume).toHaveCount(0);
    await expect(latest).toBeFocused();
    expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBe(stale);
    const newer=marker(slug,1);
    await other.evaluate(({key,newer})=>localStorage.setItem(key,newer),{key,newer});
    await expect(top.locator('[data-reading-place-status="newer"]')).toBeVisible();
    await expect(latest).toBeFocused();
    const updated=marker(slug,0,'reader-quiz');
    await other.evaluate(({key,updated})=>localStorage.setItem(key,updated),{key,updated});
    await expect(latestResume).toHaveAttribute('href','/learn/srs#reader-quiz');
    await expect(resume).toHaveAttribute('href','/learn/srs#reader-quiz');
    await expect(top.locator('[data-reading-place-status]')).toHaveCount(0);
    await expect(latest).toBeFocused();
    await resume.focus();
    await other.evaluate(key=>localStorage.removeItem(key),key);
    await expect(resume).toHaveCount(0);
    await expect(recent.locator('a[href="/learn/srs"]')).toBeFocused();
    await expect(top.locator('[data-reading-place-status]')).toHaveCount(0);
    await expect(recent.locator('[data-reading-place-status]')).toHaveCount(0);
    expect(await page.evaluate(key=>localStorage.getItem(key),key)).toBeNull();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  } finally {await other.close();}
});
