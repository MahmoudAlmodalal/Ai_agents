import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='frontend-backend-integration';
const id='integration-session-switch-proof';
const route='/learn/'+slug;
const title='تدريب: تبدّل الحساب، لكن رد القراءة القديم وصل متأخرًا';
const relatedId='auth-scoped-pages-proof';
const relatedLabel='راجع نطاق قراءة السجلات وصلاحيات الخادم في درس Auth';

const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'A visible: ready N-A','signed out: signed-out','B waiting: pending',
    'B visible: ready N-B','old A after B: ready N-B',
    'A visible: ready N-A','signed out: signed-out','B waiting: pending',
    'old A before B: pending','B visible: ready N-B',
    'A visible: ready N-A','signed out: signed-out','B waiting: pending',
    'B visible: ready N-B','old A error: ready N-B',
    'A new session waiting: pending','A new session: ready N-A-new',
    'same session latest: ready N-B-new','sign out from ready: signed-out',
    'late after sign out: signed-out','current error: error',
    'independent notes: ready N-A | pending',
    'both A panels: ready N-A | ready W-A',
    'older notes ignored: pending | ready W-A',
    'new notes independent: ready N-A-new | ready W-A',
    'both cleared: signed-out | signed-out',
    'old notice after B: ready N-B | pending',
    'both B panels: ready N-B | ready W-B',
    'same owner new session: pending | pending',
    'new session notes: ready N-A-new | pending',
    'In-memory view model only; real authentication, HTTP and browser NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['session === generation &&','true &&','A new session waiting'],
    ['request === latest','true','same session latest'],
    ['if (isCurrent()) view = ["ready", note];','view = ["ready", note];','old A after B'],
    ['if (isCurrent()) view = ["error"];','view = ["error"];','old A error'],
    ['account === null ? ["signed-out"] : ["pending"]','account === null ? view : ["pending"]','signed out'],
    ['if (isCurrent()) view = ["error"];','if (false) view = ["error"];','current error'],
    ['request === latestByPanel[panel]','request === serial','independent notes'],
    ['const ownsPanel = () => session === generation &&','const ownsPanel = () => true &&','same owner new session'],
    ['if (ownsPanel()) views[panel] = ["error"];','views[panel] = ["error"];','old notice after B'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const rejected=run(changed);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(diagnostic);
  }
}

async function exercise(page:Page){
  const region=page.getByRole('region',{name:title,exact:true});
  await expect(region.getByRole('heading')).toBeFocused();
  await expect(region).toContainText('GET /demo/notes');
  await expect(region).toContainText('session_switch_lab.mjs');
  await expect(region).toContainText('لا يفتح صفحة أو يجري طلب HTTP أو يسجل دخولًا');
  await expect(region).toContainText('لا نستخدم حسابات أو ملاحظات حقيقية');
  const answer=region.locator(':scope > details');
  await expect(answer).not.toHaveAttribute('open','');
  const summary=answer.locator('summary');
  expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await summary.press('Enter');
  const rows=answer.getByRole('listitem');
  await expect(rows).toHaveCount(4);
  await expect(rows.nth(0)).toContainText('أزل بيانات A الخاصة من العرض');
  await expect(rows.nth(1)).toContainText('N-B');
  await expect(rows.nth(2)).toContainText('حتى الرد الصحيح 200 لا ينتمي للجلسة الحالية');
  await expect(rows.nth(2)).toContainText('لا يمحو بيانات B');
  await expect(rows.nth(3)).toContainText('تسجيل دخول جديد يعني دورة جلسة جديدة');
  await expect(answer).toContainText('حرّر رد A بينما B ما زال ينتظر');
  await expect(answer).toContainText('تجاهل نتيجة الجلسة المنتهية حتى عند نجاحها');
  await expect(region).toContainText('حذف بيانات الواجهة ليس إبطالًا لجلسة الخادم');
  await expect(region).toContainText('لم ننفّذ تسجيل دخول أو قراءة محمية أو اختبار صلاحيات فعليًا');
  await expect(region).toContainText('أحدث طلب لأي لوحة؟');
  await expect(region).toContainText('لا يلغي قراءة الملاحظات');
  await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
  await expect(region).toContainText('لم يُنفّذ');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  return region;
}

for(const javaScriptEnabled of [true,false]){
  test('session switch example explains late response and account isolation (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
        await region.getByRole('button',{name:'نسخ مختبر تبديل الجلسة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await region.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      const entry=page.locator('#reader-example-index-link-'+id);
      await expect(entry).toBeFocused();
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('session_switch_lab.mjs');
      await entry.press('Enter');
      const related=region.getByRole('link',{name:relatedLabel,exact:true});
      expect((await related.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await related.press('Enter');
      await expect(page).toHaveURL('/learn/auth-permissions#'+relatedId);
      await expect(page.locator('#'+relatedId)).toBeFocused();
    }finally{await context.close();}
  });
}

test('session switch example keeps the distinction in a genuine offline saved lesson',async({page,context})=>{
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
  test('session switch example and backend reference are local in extracted '+kind+' ZIP',async({page,browser},testInfo)=>{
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
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('ليس نموذج مصادقة أو اختبار HTTP أو واجهة متصفح');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await region.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      const entry=reader.locator('#archive-example-link-'+id);
      await expect(entry).toBeFocused();
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('session_switch_lab.mjs');
      await entry.press('Enter');
      const related=region.getByRole('link',{name:relatedLabel,exact:true});
      await related.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/auth-permissions/lesson.html').href+'#'+relatedId);
      await expect(reader.locator('#'+relatedId)).toBeFocused();
      expect(network).toEqual([]);
    }finally{await context.close();}
  });
}
