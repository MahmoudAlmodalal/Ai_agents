import {expect,test} from '@playwright/test';
import {qaEvidenceChoiceLinkId} from '../src/data/qaEvidenceChoice';
import {testEvidenceChoiceLinkId} from '../src/data/testEvidenceChoice';
import {integrationDecisionLinkId} from '../src/data/integrationDecisionGuide';
import {readerExampleIndexEntryId} from '../src/lib/readerAnchors';
import {getTopicLearningContent} from '../src/lib/learningContent';

const cases=[
  {slug:'integrated-project-qa',anchor:'qa-blank-title-contract-proof',row:qaEvidenceChoiceLinkId('qa-blank-title-contract-proof')},
  {slug:'full-stack-journey-testing',anchor:'test-pairwise-coverage-proof',row:testEvidenceChoiceLinkId('test-pairwise-coverage-proof')},
  {slug:'frontend-backend-integration',anchor:'api-abort-write-proof',row:integrationDecisionLinkId('api-abort-write-proof')},
  {slug:'srs',anchor:'srs-trace-evidence-title',row:readerExampleIndexEntryId('srs-trace-evidence-title')},
];
for(const item of cases){
  test('deep-linked example row suggests only the exact public reading place in '+item.slug,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    const route='/learn/'+item.slug,key='ai-agents-reader-place-v1:'+item.slug;
    const version=getTopicLearningContent(item.slug)!.contentVersion;
    const original=JSON.stringify({version,anchor:'reader-explanation'});
    // Seed only this synthetic initial record, so reload after explicit save tests actual persistence.
    await page.goto(route);
    await page.evaluate(({key,original})=>localStorage.setItem(key,original),{key,original});
    await page.goto(route+'?local=synthetic#'+item.row);
    const picker=page.getByRole('region',{name:'موضع الرجوع في هذا الدرس'}),field=picker.getByRole('combobox');
    const share=page.getByRole('group',{name:'مشاركة قسم من الدرس'}).getByRole('combobox');
    await expect(page.locator('#'+item.row)).toBeFocused();
    await picker.locator('summary').press('Enter');
    await expect(field).toHaveValue(item.anchor);
    await expect(share).toHaveValue(item.anchor);
    await expect(picker.getByRole('link',{name:'تابع من: الشرح الكامل'})).toHaveAttribute('href','#reader-explanation');
    await expect(field).toHaveAccessibleDescription(/اختيارك الحالي مش محفوظ.*رابط الرجوع ما تغيّر/);
    expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(original);
    await expect(picker.locator('option[value="'+item.row+'"]')).toHaveCount(0);
    // A manual draft remains separate from both share selection and subsequent navigation.
    await field.selectOption('reader-checklist');
    await page.locator('#'+item.row).press('Enter');
    await expect(page.locator('#'+item.anchor)).toBeFocused();
    await expect(field).toHaveValue('reader-checklist');
    await expect(share).toHaveValue(item.anchor);
    expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(original);
    await picker.getByRole('button',{name:'ارجع للاختيار المحفوظ'}).press('Enter');
    await expect(field).toHaveValue('reader-explanation');
    await expect(field).toBeFocused();
    await page.evaluate(row=>{location.hash=row},item.row);
    await expect(field).toHaveValue(item.anchor);
    const preview=picker.getByRole('link',{name:'افتح القسم المختار بدون حفظ'});
    await expect(preview).toHaveAttribute('href','#'+item.anchor);
    await preview.press('Enter');
    await expect(page.locator('#'+item.anchor)).toBeFocused();
    expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(original);
    await picker.getByRole('button',{name:'احفظ الموضع'}).press('Enter');
    expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key)).toEqual({version,anchor:item.anchor});
    await page.goto(route);
    await picker.getByRole('link',{name:/تابع من:/}).press('Enter');
    await expect(page).toHaveURL(route+'#'+item.anchor);
    await expect(page.locator('#'+item.anchor)).toBeFocused();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  });
}
test('mismatched, missing and unpublished example guide rows do not suggest an unconfirmed reading place',async({page})=>{
  const item=cases[0],route='/learn/'+item.slug,key='ai-agents-reader-place-v1:'+item.slug;
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const picker=page.getByRole('region',{name:'موضع الرجوع في هذا الدرس'}),field=picker.getByRole('combobox');
  await picker.locator('summary').press('Enter');
  await expect(field).toHaveValue('');
  const link=page.locator('#'+item.row);
  await link.evaluate(el=>el.setAttribute('href','#reader-explanation'));
  await page.evaluate(async row=>{await new Promise<void>(resolve=>{window.addEventListener('hashchange',()=>resolve(),{once:true});location.hash=row;});await new Promise(requestAnimationFrame);},item.row);
  await expect(field).toHaveValue('');
  await page.evaluate(()=>{location.hash='unpublished-fragment'});
  await link.evaluate((el,anchor)=>el.setAttribute('href','#'+anchor),item.anchor);
  await page.locator('#'+item.anchor).evaluate(el=>el.removeAttribute('id'));
  await page.evaluate(async row=>{await new Promise<void>(resolve=>{window.addEventListener('hashchange',()=>resolve(),{once:true});location.hash=row;});await new Promise(requestAnimationFrame);},item.row);
  await expect(field).toHaveValue('');
  expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
});
test('verified offline QA row suggests the same heading but saves only after explicit action',async({page,context})=>{
  const item=cases[0],route='/learn/'+item.slug,key='ai-agents-reader-place-v1:'+item.slug;
  await page.setViewportSize({width:320,height:800});await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+item.row))?.fromServiceWorker()).toBe(true);
  const picker=fresh.getByRole('region',{name:'موضع الرجوع في هذا الدرس'});
  await picker.locator('summary').press('Enter');
  await expect(picker.getByRole('combobox')).toHaveValue(item.anchor);
  await expect(picker.getByRole('link',{name:/تابع من:/})).toHaveCount(0);
  expect(await fresh.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
  await picker.getByRole('button',{name:'احفظ الموضع'}).press('Enter');
  expect(await fresh.evaluate(k=>JSON.parse(localStorage.getItem(k)!).anchor,key)).toBe(item.anchor);
  await fresh.reload();
  await picker.getByRole('link',{name:/تابع من:/}).press('Enter');
  await expect(fresh.locator('#'+item.anchor)).toBeFocused();
});

test('offline reading-place help stays in the verified lesson while local choice and saved place remain separate',async({page,context})=>{
  test.setTimeout(120000);
  const item=cases[0],route='/learn/'+item.slug,key='ai-agents-reader-place-v1:'+item.slug;
  const version=getTopicLearningContent(item.slug)!.contentVersion;
  const original=JSON.stringify({version,anchor:'reader-explanation'});
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.evaluate(({key,original})=>localStorage.setItem(key,original),{key,original});
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+item.row))?.fromServiceWorker()).toBe(true);
  await fresh.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:false});window.dispatchEvent(new Event('offline'));});
  const picker=fresh.getByRole('region',{name:'موضع الرجوع في هذا الدرس'});
  await picker.locator('summary').press('Enter');
  const field=picker.getByRole('combobox');
  const help=picker.getByRole('link',{name:'كيف يشتغل موضع الرجوع؟ (عند الاتصال)'});
  await expect(field).toHaveValue(item.anchor);
  const requests:string[]=[];
  fresh.on('request',request=>{if(request.url().includes('/faq'))requests.push(request.url());});
  await help.press('Enter');
  await expect(fresh).toHaveURL(route+'#'+item.row,{timeout:3000});
  await expect(help).toBeFocused();
  await expect(help).toHaveAttribute('aria-disabled','true');
  await expect(help).not.toHaveAttribute('href');
  await expect(help).toHaveAccessibleDescription(/المتصفح بدون اتصال.*الموضع/);
  expect(requests).toEqual([]);
  expect((await help.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect(field).toHaveValue(item.anchor);
  expect(await fresh.evaluate(k=>localStorage.getItem(k),key)).toBe(original);
  await picker.getByRole('link',{name:'افتح القسم المختار بدون حفظ'}).press('Enter');
  await expect(fresh.locator('#'+item.anchor)).toBeFocused();
  expect(await fresh.evaluate(k=>localStorage.getItem(k),key)).toBe(original);
  await picker.getByRole('button',{name:'احفظ الموضع'}).press('Enter');
  expect(await fresh.evaluate(k=>JSON.parse(localStorage.getItem(k)!),key)).toEqual({version,anchor:item.anchor});
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await help.focus();
  await context.setOffline(false);
  await fresh.evaluate(()=>{Object.defineProperty(navigator,'onLine',{configurable:true,value:true});window.dispatchEvent(new Event('online'));});
  await expect(help).toBeFocused();
  await expect(help).toHaveAttribute('href','/faq#faq-question-reading-place');
  await expect(help).not.toHaveAttribute('aria-disabled');
  await help.press('Enter');
  await expect(fresh).toHaveURL('/faq#faq-question-reading-place');
  await expect(fresh.locator('#faq-question-reading-place')).toBeFocused();
});
