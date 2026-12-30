import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/backend-database-deployment';
const id = 'backend-schema-readiness-proof';
const title = 'مختبر الجاهزية: SELECT 1 نجح، بس المخطط مش جاهز';
const expected = [
  'closed connection: 200 | 503 | 503',
  'missing table: 200 | 200 | 503',
  'old schema: 200 | 200 | 503',
  'required columns: 200 | 200 | 200',
  'expected marker: ready=200 | marker=matching | fixture id=101',
  'different marker: ready=200 | marker=different | fixture id=102',
  'no marker row: ready=200 | marker=unknown | fixture id=103',
  'ambiguous markers: ready=200 | marker=unknown | fixture id=104',
  'no marker table: ready=200 | marker=unknown | fixture id=105',
  'copied marker: ready=200 | marker=matching | fixture id=106',
];
const run = (source:string) => spawnSync('python3',['-I','-c',source], {
  env:{NODE_ENV:'test',PATH:process.env.PATH!}, encoding:'utf8', timeout:20000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stdout.trim().split('\n')).toEqual(expected);
}

for (const javaScriptEnabled of [true, false]) {
  test(`schema readiness reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('SELECT id, status FROM loans LIMIT 0');
      expect(source).toContain('PRAGMA query_only = ON');
      expect(source).toContain('sqlite3.connect(":memory:", check_same_thread=False)');
      const parse = spawnSync('python3', ['-I','-c','import ast,sys; ast.parse(sys.stdin.read())'], {
        input: source!, env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
      });
      expect(parse.status, parse.stderr).toBe(0);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('الجدول موجود، لكن العمود status غير موجود');
      await expect(lab.locator('details')).toContainText('لا تُعدّل قاعدة البيانات تلقائيًا من مسار الصحة');
      await expect(lab.locator('details')).toContainText('تطابق العلامة لا يثبت هوية القاعدة');
      await expect(lab.locator('details')).toContainText('id 106 بدل 101');
      await expect(lab).toContainText('لا إثبات مطابقة المخطط كله أو هدف قاعدة البيانات');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر جاهزية المخطط' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>getComputedStyle(document.documentElement).fontSize)).toBe('32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1)).toBe(true);
    } finally { await context.close(); }
  });
}

test('execute rendered FastAPI schema readiness lab with actual local SQLite', async ({ page }) => {
  test.skip(process.env.AI_FASTAPI_TEST !== '1', 'Opt in when a compatible FastAPI and TestClient runtime is installed.');
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  verify(source!);
  for(const [from,to] of [
    ['SELECT id, status FROM loans LIMIT 0','SELECT 1'],
    ['return "matching" if rows[0][0] == target else "different"','return "matching"'],
    ['if len(rows) != 1 or not isinstance(rows[0][0], str) or not rows[0][0]:','if not rows:'],
    ['except sqlite3.Error:\n        return "unknown"','except sqlite3.Error:\n        return "matching"'],
  ] as const){
    const changed=source!.replace(from,to);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('copied marker:');
  }
});

test('the genuine offline schema readiness lesson downloads and executes exact current source',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  expect(await lab.locator('pre code').textContent()).toBe(source);
  const link=lab.getByRole('link',{name:'تنزيل ملف المختبر: schema_readiness_lab.py',exact:true});
  const [file]=await Promise.all([fresh.waitForEvent('download'),link.press('Enter')]);
  const bytes=readFileSync(await file.path(),'utf8');
  expect(bytes).toBe(source);
  if(process.env.AI_FASTAPI_TEST==='1')verify(bytes);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('backend-database-deployment')!.contentVersion));
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('تطابق العلامة لا يثبت هوية القاعدة');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
