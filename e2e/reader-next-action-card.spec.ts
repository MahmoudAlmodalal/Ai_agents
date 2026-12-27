import {expect,test} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {COURSE_NEXT_ACTION_FILENAME,COURSE_NEXT_ACTION_TEXT} from '../src/data/courseNextAction';
import {READER_ANCHORS} from '../src/lib/readerAnchors';
import {getAllTopics} from '../src/lib/topicRegistry';
import {getTopicLearningContent} from '../src/lib/learningContent';

const sample=['project-idea-mvp','srs','project-portfolio-entry'];
const marker='SYNTHETIC-UNSAVED-LEARNER-NOTE-8291';

for(const javaScriptEnabled of [true,false]){
  test('reader next action card downloads exactly the shared blank text without completion, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      for(const slug of sample){
        const url='/learn/'+slug+'#'+READER_ANCHORS.projectNext;
        await page.goto(url);
        await page.evaluate(marker=>localStorage.setItem('synthetic-learner-note',marker),marker);
        const region=page.getByRole('navigation',{name:'بعد الشرح: طبّق وراجع'});
        const link=region.locator('a[download="'+COURSE_NEXT_ACTION_FILENAME+'"]');
        await expect(link).toHaveCount(1);
        await expect(link).toHaveAccessibleDescription(/ما بتحفظ إجاباتك أو تستعيد سجلاتك/);
        expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        const href=(await link.getAttribute('href'))!;
        expect(href.startsWith('data:text/plain;charset=utf-8,')).toBe(true);
        expect(decodeURIComponent(href.split(',').slice(1).join(','))).toBe(COURSE_NEXT_ACTION_TEXT);
        const [download]=await Promise.all([page.waitForEvent('download'),link.press('Enter')]);
        expect(download.suggestedFilename()).toBe(COURSE_NEXT_ACTION_FILENAME);
        expect(readFileSync(await download.path(),'utf8')).toBe(COURSE_NEXT_ACTION_TEXT);
        expect(readFileSync(await download.path(),'utf8')).not.toContain(marker);
        await expect(page).toHaveURL(url);await expect(link).toBeFocused();
        expect(await page.evaluate(slug=>({place:localStorage.getItem('ai-agents-reader-place-v1:'+slug),note:localStorage.getItem('synthetic-learner-note')}),slug)).toEqual({place:null,note:marker});
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        await page.emulateMedia({media:'print'});await expect(region).toBeHidden();
        await page.emulateMedia({media:'screen'});
      }
    }finally{await context.close();}
  });
}

test('every core reader with project actions includes exactly one native blank card and does not serialize learner data',async({page,request})=>{
  await page.goto('/learn/srs');
  const slugs=getAllTopics().filter(topic=>topic.steps?.length&&getTopicLearningContent(topic.slug)).map(topic=>topic.slug);
  expect(slugs).toHaveLength(58);
  for(let i=0;i<slugs.length;i+=5){
    const batch=await Promise.all(slugs.slice(i,i+5).map(async slug=>{
      const response=await request.get('/learn/'+slug);expect(response.status(),slug).toBe(200);
      return {slug,html:await response.text()};
    }));
    for(const {slug,html} of batch){
      const found=await page.evaluate(({html,filename})=>{
        const doc=new DOMParser().parseFromString(html,'text/html');
        const links=doc.querySelectorAll('nav[aria-labelledby="reader-project-next-title"] a[download="'+filename+'"]');
        return [...links].map(link=>({download:link.getAttribute('download'),href:link.getAttribute('href')}));
      },{html,filename:COURSE_NEXT_ACTION_FILENAME});
      expect(found,slug).toEqual([{download:COURSE_NEXT_ACTION_FILENAME,href:'data:text/plain;charset=utf-8,'+encodeURIComponent(COURSE_NEXT_ACTION_TEXT)}]);
    }
  }
});

test('new genuine offline saved reader opens its blank next action card without a network download',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});const route='/learn/srs';
  await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  const url=route+'#'+READER_ANCHORS.projectNext;
  expect((await fresh.goto(url))?.fromServiceWorker()).toBe(true);
  const link=fresh.getByRole('navigation',{name:'بعد الشرح: طبّق وراجع'}).locator('a[download="'+COURSE_NEXT_ACTION_FILENAME+'"]');
  const [download]=await Promise.all([fresh.waitForEvent('download'),link.press('Enter')]);
  expect(download.suggestedFilename()).toBe(COURSE_NEXT_ACTION_FILENAME);
  expect(readFileSync(await download.path(),'utf8')).toBe(COURSE_NEXT_ACTION_TEXT);
  await expect(fresh).toHaveURL(url);await expect(link).toBeFocused();
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
