import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
const route = '/learn/auth-permissions';
const id = 'auth-scoped-pages-proof';
const title = 'مختبر: صفحة الطلبات تعرض طلباتي فقط، شو عن العدد الكلي؟';
const expected = [
  'Wrong: A offsets 0,1,2: R-A1, empty, R-A2; total=4',
  'anonymous: 401',
  'A two scoped pages; beyond=empty total=2; own 200; other and missing 404',
  'B two scoped pages; beyond=empty total=2; own 200; other and missing 404',
  'C: empty scope, total 0',
  'non-student route: 403',
  'override removed: 401',
];
function run(source:string){
  return spawnSync('python3', ['-I', '-c', source], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000,
  });
}
function verify(source:string){
  if(process.env.AI_FASTAPI_TEST!=='1')return;
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stdout.trim().split('\n')).toEqual(expected);
}

for (const javaScriptEnabled of [true, false]) {
  test(`scoped list and detail permissions lesson at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const code = await example.locator('pre code').textContent();
      expect(code).toContain('"total": len(scoped)');
      expect(code).toContain('app.dependency_overrides.clear()');
      const parsed = spawnSync('python3', ['-I', '-c', 'import ast,sys; ast.parse(sys.stdin.read())'], {input: code!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000});
      expect(parsed.status, parsed.stderr).toBe(0);
      await expect(example).toContainText('لا يوجد JWT أو قاعدة بيانات أو حفظ');
      const summary = example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(example.locator('details')).toContainText('نفس رمز وجسم 404');
      await expect(example.locator('details')).toContainText('لا يثبت ذلك عدم كشف الوجود عبر التوقيت');
      await expect(example.locator('details')).toContainText('العدد 4 يكشف حجم النطاق العام');
      await expect(example.locator('details')).toContainText('فراغ صفحة لا يعني فراغ كل النطاق');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر نطاق صلاحيات الطلبات'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally {
      await context.close();
    }
  });
}

test('execute the rendered scoped authorization fixture using FastAPI TestClient', async ({ page }) => {
  test.skip(process.env.AI_FASTAPI_TEST !== '1', 'Requires an installed FastAPI and httpx test runtime.');
  await page.goto(route + '#' + id);
  const code = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  verify(code!);
  for(const [from,to] of [
    ['"total": len(scoped)', '"total": len(records)'],
    ['for row in scoped[offset:offset + limit]', 'for row in records[offset:offset + limit] if row["owner"] == actor["id"]'],
    ['"total": len(scoped)', '"total": len(scoped[offset:offset + limit])'],
    ['page = records[offset:offset + 1]', 'page = [row for row in records if row["owner"] == actor_id][offset:offset + 1]'],
  ]){
    const mutated=code!.replace(from,to);
    expect(mutated).not.toBe(code);
    const failure=run(mutated);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain('AssertionError');
    expect(failure.stdout).not.toContain('override removed: 401');
  }
});

test('scoped pagination source in genuine saved topic and both extracted archives',async({page,context,browser},testInfo)=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await fresh.setViewportSize({width:320,height:800});
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(code);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('فراغ صفحة لا يعني فراغ كل النطاق');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('auth-permissions')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await fresh.close();
  await context.setOffline(false);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const archive=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await archive.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/auth-permissions/lesson.html').href);
      await reader.locator('#archive-example-link-'+id).press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const archived=(await example.locator('pre code').textContent())!;
      expect(archived).toBe(code);
      verify(archived);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example.locator(':scope > details')).toContainText('فراغ صفحة لا يعني فراغ كل النطاق');
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await archive.close();}
});
