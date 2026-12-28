import {expect,test} from '@playwright/test';
import {QA_EVIDENCE_CHOICES,qaEvidenceChoiceLinkId,QA_EVIDENCE_CHOICE_ID} from '../src/data/qaEvidenceChoice';
import {TEST_EVIDENCE_CHOICES,testEvidenceChoiceLinkId,TEST_EVIDENCE_CHOICE_ID} from '../src/data/testEvidenceChoice';
import {INTEGRATION_DECISION_GROUPS,integrationDecisionLinkId,INTEGRATION_DECISION_GUIDE_ID} from '../src/data/integrationDecisionGuide';
import {getTopicLearningContent} from '../src/lib/learningContent';

const guides=[
  {slug:'integrated-project-qa',id:QA_EVIDENCE_CHOICE_ID,rows:QA_EVIDENCE_CHOICES.map(g=>g.items).flat().map(x=>({anchor:x.anchor,linkId:qaEvidenceChoiceLinkId(x.anchor)})),back:'ارجع لسؤال هذا المثال في دليل QA'},
  {slug:'full-stack-journey-testing',id:TEST_EVIDENCE_CHOICE_ID,rows:TEST_EVIDENCE_CHOICES.map(g=>g.items).flat().map(x=>({anchor:x.anchor,linkId:testEvidenceChoiceLinkId(x.anchor)})),back:'ارجع لسؤال هذا التمرين في دليل الاختيار'},
  {slug:'frontend-backend-integration',id:INTEGRATION_DECISION_GUIDE_ID,rows:INTEGRATION_DECISION_GROUPS.map(g=>g.items).flat().map(x=>({anchor:x.anchor,linkId:integrationDecisionLinkId(x.anchor)})),back:'ارجع للحالة نفسها في دليل قرار الربط'},
];
for(const guide of guides){
  test('public section picker follows exact choice links and copies canonical heading in '+guide.slug,async({page,browser,context,baseURL})=>{
    await page.setViewportSize({width:320,height:800});
    await context.grantPermissions(['clipboard-read','clipboard-write']);
    const key='ai-agents-reader-place-v1:'+guide.slug;
    const marker=JSON.stringify({version:getTopicLearningContent(guide.slug)!.contentVersion,anchor:'reader-explanation'});
    await page.addInitScript(({key,marker})=>localStorage.setItem(key,marker),{key,marker});
    const route='/learn/'+guide.slug;
    const source=route+'?local=synthetic-marker';
    await page.goto(source+'#'+guide.id);
    const group=page.getByRole('group',{name:'مشاركة قسم من الدرس'});
    const picker=group.getByRole('combobox',{name:'اختَر القسم للمشاركة'});
    await expect(picker).toHaveValue(guide.id);
    const copy=group.getByRole('button',{name:'نسخ رابط القسم',exact:true});
    for(const row of guide.rows){
      const anchor=page.locator('#'+row.anchor),link=page.locator('#'+row.linkId);
      await expect(link).toHaveAttribute('href','#'+row.anchor);
      await link.press('Enter');
      await expect(anchor).toBeFocused();
      await expect(picker).toHaveValue(row.anchor);
      await anchor.locator('..').getByRole('link',{name:guide.back,exact:true}).press('Enter');
      await expect(page).toHaveURL(source+'#'+row.linkId);
      await expect(link).toBeFocused();
      await expect(picker).toHaveValue(row.anchor);
      await expect(copy).toHaveAccessibleDescription(await anchor.innerText().then(s=>new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))));
      await copy.press('Enter');
      await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(baseURL!+route+'#'+row.anchor);
      await expect(page).toHaveURL(source+'#'+row.linkId);
    }
    const first=guide.rows[0];
    // A direct share-index-row URL still resolves to the actual public heading.
    await page.goto(source+'#'+first.linkId);
    await expect(picker).toHaveValue(first.anchor);
    const canonical=baseURL!+route+'#'+first.anchor;
    const recipient=await browser.newContext({baseURL,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const other=await recipient.newPage();await other.goto(canonical);
      await expect(other.locator('#'+first.anchor)).toBeFocused();
      expect(await other.evaluate(k=>localStorage.getItem(k),key)).toBeNull();
    }finally{await recipient.close();}
    // The ID alone is insufficient: a changed link or missing target must not be shared.
    await page.evaluate(()=>{location.hash='unpublished-fragment'});
    await expect(picker).toHaveValue('');
    await page.locator('#'+first.linkId).evaluate(el=>el.setAttribute('href','#reader-explanation'));
    await page.evaluate(id=>{location.hash=id},first.linkId);
    await expect(picker).toHaveValue('');
    await expect(copy).toHaveCount(0);
    await page.evaluate(()=>{location.hash='unpublished-fragment'});
    await page.locator('#'+first.linkId).evaluate((el,anchor)=>el.setAttribute('href','#'+anchor),first.anchor);
    await page.locator('#'+first.anchor).evaluate(el=>el.removeAttribute('id'));
    await page.evaluate(id=>{location.hash=id},first.linkId);
    await expect(picker).toHaveValue('');
    await expect(copy).toHaveCount(0);
    expect(await page.evaluate(k=>localStorage.getItem(k),key)).toBe(marker);
  });
}
test('saved QA guide uses canonical manual share URL without changing reading position',async({page,context,baseURL})=>{
  const guide=guides[0],first=guide.rows[0],route='/learn/'+guide.slug;
  await page.setViewportSize({width:320,height:800});
  const key='ai-agents-reader-place-v1:'+guide.slug,marker=JSON.stringify({version:getTopicLearningContent(guide.slug)!.contentVersion,anchor:'reader-explanation'});
  await page.addInitScript(({key,marker})=>{
    localStorage.setItem(key,marker);
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:()=>Promise.reject(new DOMException('Denied','NotAllowedError'))}});
  },{key,marker});
  await page.goto(route+'#'+guide.id);
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+first.linkId))?.fromServiceWorker()).toBe(true);
  const group=fresh.getByRole('group',{name:'مشاركة قسم من الدرس'}),picker=group.getByRole('combobox');
  await expect(picker).toHaveValue(first.anchor);
  await group.getByRole('button',{name:'نسخ رابط القسم',exact:true}).press('Enter');
  await expect(group.getByRole('textbox',{name:'رابط القسم للنسخ اليدوي'})).toHaveValue(baseURL!+route+'#'+first.anchor);
  await expect(group.getByText('تم نسخ رابط القسم.')).toHaveCount(0);
  expect(await fresh.evaluate(k=>localStorage.getItem(k),key)).toBe(marker);
});
