import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='services-selectors';
const id='services-seed-conflict-proof';
const route='/learn/'+slug;
const title='مختبر: أمر تجهيز البيانات ما رجّع خطأ، لكن هل كل صف جاهز؟';
const relatedId='api-replay-key-proof';
const relatedLabel='راجع إعادة نفس العملية والحمولة في عقد HTTP';

const run=(source:string)=>spawnSync('python3',['-'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!,PYTHONNOUSERSITE:'1'},encoding:'utf8',timeout:15000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  const suffix=" [('A', 2), ('B', 3)]";
  expect(actual.stdout.trim().split('\n')).toEqual([
    ...['broad new INSERTED','broad same IGNORED','broad different IGNORED','broad zero IGNORED','broad unknown IGNORED',
      'targeted new INSERTED','targeted same REPLAY','targeted different CONFLICT','targeted zero REJECTED','targeted unknown REJECTED'].map(line=>line+suffix),
    'Sequential SQLite memory only; project seed, PostgreSQL and API NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['"INSERT INTO items VALUES (?, ?) "','"INSERT OR IGNORE INTO items VALUES (?, ?) "','\'zero\''],
    ['if changed == 0 and saved == (item_id, qty):','if changed == 0:',"different"],
    ['qty INTEGER NOT NULL CHECK(qty > 0)','qty INTEGER NOT NULL',"zero"],
    ['qty INTEGER NOT NULL CHECK(qty > 0)','qty INTEGER CHECK(qty > 0)',"unknown"],
  ]){
    let changed=source.replace(before,after);
    if(before.includes('INSERT INTO'))changed=changed.replace('"ON CONFLICT(id) DO NOTHING"','""');
    expect(changed).not.toBe(source);
    const rejected=run(changed);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(diagnostic);
  }
}

async function exercise(page:Page){
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.getByRole('heading')).toBeFocused();
  await expect(region).toContainText('INSERT OR IGNORE');
  await expect(region).toContainText('seed_conflict_lab.py');
  await expect(region).toContainText('كل محاولة بمعاملة خاصة');
  const answer=region.locator(':scope > details');
  await expect(answer).not.toHaveAttribute('open','');
  const summary=answer.locator('summary');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  const rows=answer.getByRole('listitem');
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText('IGNORED');
  await expect(rows.nth(1)).toContainText('REPLAY');
  await expect(rows.nth(1)).toContainText('CONFLICT');
  await expect(rows.nth(2)).toContainText('REJECTED');
  await expect(rows.nth(3)).toContainText('القراءة النهائية في الطريقتين نفسها');
  await expect(region).toContainText('لم ننفّذ أمر Seed لمشروع حقيقي');
  await expect(region).toContainText('لم يُنفّذ');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  return region;
}

for(const javaScriptEnabled of [true,false]){
  test('seed conflict example distinguishes ignored, replay, conflict and rejected outcomes (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/examples');
      await page.locator('a[data-authored-example="'+slug+'#'+id+'"]').press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const region=await exercise(page);
      const source=(await region.locator('pre code').textContent())!;
      verify(source);
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await region.getByRole('button',{name:'نسخ مختبر تعارض بيانات التدريب'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await region.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      const entry=page.locator('#reader-example-index-link-'+id);
      await expect(entry).toBeFocused();
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('seed_conflict_lab.py');
      await entry.press('Enter');
      const related=region.getByRole('link',{name:relatedLabel,exact:true});
      expect((await related.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await related.press('Enter');
      await expect(page).toHaveURL('/learn/frontend-backend-integration#'+relatedId);
      await expect(page.locator('#'+relatedId)).toBeFocused();
    }finally{await context.close();}
  });
}

test('seed conflict example keeps the distinction in a genuine offline saved lesson',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const region=await exercise(fresh);
  const actual=(await region.locator('pre code').textContent())!;
  expect(actual).toBe(source);
  verify(actual);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
  test('seed conflict example and backend reference are local in extracted '+kind+' ZIP',async({page,browser},testInfo)=>{
    await page.goto(route+'#'+id);
    const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
    const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
    const root=testInfo.outputPath(kind);
    const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
    expect(unzip.status,unzip.stderr).toBe(0);
    const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const reader=await context.newPage(),network:string[]=[];
      reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
      await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
      await reader.locator('a[data-archive-authored-example="'+slug+'#'+id+'"]').press('Enter');
      const region=await exercise(reader);
      const actual=(await region.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      const folder=root+'/course/topics/'+slug+'/';
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('الصفوف النهائية نفسها A=2 وB=3');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await region.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      const entry=reader.locator('#archive-example-link-'+id);
      await expect(entry).toBeFocused();
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('seed_conflict_lab.py');
      await entry.press('Enter');
      const related=region.getByRole('link',{name:relatedLabel,exact:true});
      await related.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/frontend-backend-integration/lesson.html').href+'#'+relatedId);
      await expect(reader.locator('#'+relatedId)).toBeFocused();
      expect(network).toEqual([]);
    }finally{await context.close();}
  });
}
