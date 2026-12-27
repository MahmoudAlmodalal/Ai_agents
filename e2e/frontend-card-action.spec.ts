import {expect,test,type Browser} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='frontend-incremental-implementation',route='/learn/'+slug;
const id='frontend-card-action-proof',title='مختبر البطاقة: ضغطت المفضلة، ليش فتحت التفاصيل كمان؟';

async function runFixture(browser:Browser,source:string){
  const context=await browser.newContext({offline:true,viewport:{width:320,height:800}});
  try{
    const page=await context.newPage(),requests:string[]=[];
    page.on('request',r=>requests.push(r.url()));
    await page.setContent(source);
    await expect(page.locator('#ready')).toHaveText('جاهز لمحاكاة محلية فقط.');
    for(const [cardId,broken] of [['bad',true],['good',false]] as const){
      const card=page.locator('#'+cardId);
      const favorite=card.getByRole('button',{name:'مفضلة الكاميرا',exact:true});
      const detail=card.getByRole('button',{name:'تفاصيل الكاميرا',exact:true});
      const opens=card.locator('[data-opens]'),changes=card.locator('[data-changes]'),trace=card.locator('[data-trace]');
      for(const control of [favorite,detail])expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await expect(opens).toHaveText('0');await expect(changes).toHaveText('0');
      await expect(favorite).toHaveAttribute('aria-pressed','false');
      await favorite.locator('span').click();
      await expect(opens).toHaveText(broken?'1':'0');
      await expect(changes).toHaveText('1');
      await expect(trace).toHaveText(broken?'SPAN → BUTTON | SPAN → ARTICLE':'SPAN → BUTTON');
      await expect(favorite).toHaveAttribute('aria-pressed','true');
      await favorite.press('Enter');
      await expect(favorite).toBeFocused();
      await expect(favorite).toHaveAttribute('aria-pressed','false');
      await expect(opens).toHaveText(broken?'2':'0');await expect(changes).toHaveText('2');
      await favorite.press('Space');
      await expect(favorite).toBeFocused();await expect(favorite).toHaveAttribute('aria-pressed','true');
      await expect(opens).toHaveText(broken?'3':'0');await expect(changes).toHaveText('3');
      await detail.press('Enter');
      await expect(opens).toHaveText(broken?'4':'1');await expect(changes).toHaveText('3');
      await expect(favorite).toHaveAttribute('aria-pressed','true');
      await detail.click();
      await expect(opens).toHaveText(broken?'5':'2');await expect(changes).toHaveText('3');
      await expect(favorite).toHaveAttribute('aria-pressed','true');
    }
    expect(requests).toEqual([]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test('rendered event-bubbling fixture separates the native card actions, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre.code-content code').textContent())!;
      await runFixture(browser,source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('SPAN → BUTTON | SPAN → ARTICLE');
      await expect(lab).toContainText('لا يثبت الحفظ أو الانتقال بين صفحات حقيقية');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر إجراءات البطاقة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمختبر حالات الكتالوج'}).press('Enter');
      await expect(page.locator('#frontend-catalog-local-lab')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved frontend lesson preserves the exact executable event fixture and version offline',async({page,context,browser})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:60000});
  const cdp=await context.newCDPSession(page);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);expect((await page.reload())?.fromServiceWorker()).toBe(true);
  const lab=page.getByRole('region',{name:title,exact:true});
  expect(await lab.locator('pre.code-content code').textContent()).toBe(source);
  await runFixture(browser,source);
  await expect(page.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both actual extracted archives retain executable HTML and the blank project rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre.code-content code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre.code-content code').textContent())!;
      expect(actual).toBe(source);await runFixture(browser,actual);
      expect(existsSync(folder+'labs/card_action_events_lab.html')).toBe(false);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('فصل إجراءات البطاقة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
  }finally{await context.close();}
});
