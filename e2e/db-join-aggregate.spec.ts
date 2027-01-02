import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const route = '/learn/database-performance-engineering';
const id = 'db-join-aggregate-proof';
const title = 'مختبر: JOIN واحد بدل عدة استعلامات، بس الأعداد تضاعفت';

function run(source: string) {
  const result = spawnSync('python3', ['-I','-c',source], {
    env:{NODE_ENV:'test',PATH:process.env.PATH!}, encoding:'utf8', timeout:5000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "naive: [('A', 4, 8, 4), ('B', 1, 1, 0), ('C', 0, 0, 0)]",
    "distinct: [('A', 2, 2, 2), ('B', 1, 1, 0), ('C', 0, 0, 0)]",
    "pre-aggregate: [('A', 2, 4, 2), ('B', 1, 1, 0), ('C', 0, 0, 0)]",
    "mixed grain: [('A', 2, 2, 4, 2), ('A', 3, 1, 3, 2), ('B', 1, 1, 1, 0), ('C', None, 0, 0, 0)]",
    "late regroup: [('A', 3, 7, 4), ('B', 1, 1, 0), ('C', 0, 0, 0)]",
    "roll up before join: [('A', 3, 7, 2), ('B', 1, 1, 0), ('C', 0, 0, 0)]",
  ]);
  for(const [before,after] of [
    ['SUM(DISTINCT l.qty)','SUM(l.qty)'],
    ['FROM loans GROUP BY item_id, qty','FROM loans GROUP BY item_id'],
    ['SUM(n) AS n, SUM(total_qty) AS total_qty','COUNT(*) AS n, SUM(total_qty) AS total_qty'],
    ['LEFT JOIN loan_by_item l ON l.item_id=e.id','LEFT JOIN by_quantity l ON l.item_id=e.id'],
  ]){
    expect(source.split(before)).toHaveLength(2);
    const bad=spawnSync('python3',['-I','-c',source.replace(before,after)],{
      env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
    });
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
  }
}

for (const javaScriptEnabled of [true,false]) {
  test('JOIN aggregate evidence at 320px, scripts ' + javaScriptEnabled, async ({browser,baseURL}) => {
    const context = await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try {
      const page = await context.newPage();
      await page.goto(route+'#'+id);
      const lab = page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      run(source);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(3);
      await expect(lab.locator('details')).toContainText('A: (4, 8, 4)');
      await expect(lab.locator('details')).toContainText('A: (2, 2, 2)');
      await expect(lab.locator('details')).toContainText('A: (2, 4, 2)');
      await expect(lab.locator('details')).toContainText('ليس بديلًا عن تمييز المجهول من الصفر');
      await expect(lab.locator('details')).toContainText('late regroup: A (3, 7, 4)');
      await expect(lab.locator('details')).toContainText('roll up before join: A (3, 7, 2)');
      await expect(lab).toContainText('لا يقيس الزمن أو يختبر PostgreSQL');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تجميع العلاقات'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('actual materials and personal ZIPs retain the same JOIN aggregate exercise', async ({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try {
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/database-performance-engineering/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('A: (2, 4, 2)');
      await expect(lab).toContainText('roll up before join: A (3, 7, 2)');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});

test('saved report lesson preserves the exact grain example and current version', async ({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const readiness=observeWorkerReadiness(page,new URL(baseURL!).origin);
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await readiness.wait();
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();
  await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  run(source);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('roll up before join: A (3, 7, 2)');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('database-performance-engineering')!.contentVersion));
  await fresh.evaluate(()=>document.documentElement.style.fontSize='32px');
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
