import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {readFileSync} from 'node:fs';
import {getTopicLearningContent} from '../src/lib/learningContent';

const route = '/learn/database-performance-engineering';
const id = 'db-coverage-aggregate-proof';
const title = 'مختبر: مجموع الطلبات صفر، ولا فترات ما انقاست؟';
function run(source: string) {
  const result = spawnSync('python3', ['-I', '-c', source], { env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 15000 });
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "A slots: [('A', 1, 'measured', 0), ('A', 2, 'missing-row', None), ('A', 3, 'unknown-value', None), ('A', 4, 'measured', 3)]",
    "E raw: [(1, 0, 'integer'), (2, 1.5, 'real'), (3, 'unknown', 'text'), (4, 2, 'integer')] naive count/sum: (4, 3.5)",
    "E slots: [('E', 1, 'measured', 0), ('E', 2, 'invalid-value', None), ('E', 3, 'invalid-value', None), ('E', 4, 'measured', 2)]",
    "('A', 4, 3, 2, 1, 1, 0, 3, 3, None)",
    "('B', 2, 2, 2, 0, 0, 0, 0, 0, 0)",
    "('C', 2, 0, 0, 2, 0, 0, None, 0, None)",
    "('D', 2, 2, 2, 0, 0, 0, 5, 5, 5)",
    "('E', 4, 4, 2, 0, 0, 2, 2, 3.5, None)",
    'F coverage=2/2; SUM=9223372036854775807; exact=9223372036854775807; int(TOTAL)=9223372036854775808',
    'G coverage=2/2; SUM=OVERFLOW; exact=9223372036854775809; int(TOTAL)=9223372036854775808',
    'F/G TOTAL equal despite different exact sums: True',
    'SQLite fixtures only; real telemetry / PostgreSQL / speed: NOT RUN',
  ]);
  for(const [from,to] of [
    ["typeof(m.requests) != 'integer' OR m.requests < 0","m.requests < 0"],
    ["COUNT(valid_requests) AS measured_slots","COUNT(raw_requests) AS measured_slots"],
    ["SUM(valid_requests) AS known_subtotal","SUM(raw_requests) AS known_subtotal"],
    ["CASE WHEN COUNT(valid_requests) = COUNT(*)","CASE WHEN COUNT(raw_requests) = COUNT(*)"],
    ["THEN 'invalid-value'","THEN 'unknown-value'"],
    ['aggregate = "OVERFLOW"','aggregate = 0'],
    ['exact = sum(value for value, _ in values)','exact = int(db.execute("SELECT TOTAL(requests) FROM samples").fetchone()[0])'],
    ['right = large_total(2)','right = large_total(0)'],
  ]){
    const altered=source.replace(from,to);expect(altered).not.toBe(source);
    const bad=spawnSync('python3',['-I','-c',altered],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000});
    expect(bad.status).not.toBe(0);expect(bad.stderr).toContain('AssertionError');
  }
}

for (const javaScriptEnabled of [true, false]) {
  test(`coverage aggregate keeps unknown rows distinct from zero (scripts=${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      run(source);
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('المجموع الجزئي 3، والمجموع الكامل غير معلوم');
      await expect(lab.locator('details')).toContainText('المجموع الكامل صفر مؤكّد');
      await expect(lab.locator('details')).toContainText('المجموع الجزئي والكامل غير معلومَين');
      await expect(lab).toContainText('هذه رحلة اختبار منفصلة لم تُنفّذ هنا');
      await expect(lab).toContainText('أربعة سجلات واصلة، لكن فترتين صالحتين فقط');
      await expect(lab).toContainText('خطأ integer overflow رغم التغطية 2/2');
      await expect(lab.getByRole('link',{name:'عقد SRS لحالات التقرير'})).toHaveAttribute('href','/learn/srs#srs-missing-report-proof');
      await expect(lab.getByRole('link',{name:'مختبر نوع التخزين في SQLite'})).toHaveAttribute('href','/learn/relational-erd-design#erd-quantity-storage-proof');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر تغطية الفترات' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await lab.getByRole('link', { name: 'مختبر التجميع قبل الربط' }).press('Enter');
      await expect(page.locator('#db-join-aggregate-proof')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link', { name: 'مثال حدود تغطية القياس في المحاضرة 19' }).press('Enter');
      await expect(page).toHaveURL('/learn/production/19#incident-coverage-example');
      await expect(page.locator('#incident-coverage-example')).toBeVisible();
    } finally { await context.close(); }
  });
}
test('both extracted ZIPs preserve the exact coverage aggregate source and explanation', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const online = (await page.locator('#' + id).locator('..').locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unzip = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], { encoding: 'utf8' });
      expect(unzip.status, unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root + '/course/topics/database-performance-engineering/lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const lab = reader.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = (await lab.locator('pre code').textContent())!;
      expect(source).toBe(online);
      run(source);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('المجموع الجزئي والكامل غير معلومَين');
      await expect(lab).toContainText('TOTAL يرجع عددًا عشريًا تقريبيًا متساويًا في العينتين');
      expect(readFileSync(root+'/course/topics/database-performance-engineering/learning-summary.md','utf8')).toContain('تغطية كاملة مع فشل حساب المجموع');
      await expect(lab).toContainText('أربعة سجلات واصلة، لكن فترتين صالحتين فقط');
      await expect(lab).toContainText('خطأ integer overflow رغم التغطية 2/2');
      await lab.getByRole('link',{name:'عقد SRS لحالات التقرير'}).press('Enter');
      await expect(reader.locator('#srs-missing-report-proof')).toBeFocused();
      await reader.goBack();await expect(lab.getByRole('heading')).toBeVisible();
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف', exact: true }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    }
  } finally { await context.close(); }
});

test('genuine saved coverage lesson keeps classified invalid values and exact version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});await expect(save).toBeEnabled();await save.press('Enter');
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;expect(recovered).toBe(source);run(recovered);
  await lab.locator('summary').press('Enter');await expect(lab).toContainText('أربعة سجلات واصلة، لكن فترتين صالحتين فقط');
  await expect(lab).toContainText('خطأ integer overflow رغم التغطية 2/2');
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('database-performance-engineering')!.contentVersion));
});
