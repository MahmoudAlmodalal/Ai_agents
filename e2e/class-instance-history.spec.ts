import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug = 'class-diagram-design';
const route = '/learn/' + slug;
const id = 'class-instance-history-proof';
const title = 'مختبر الكلاسات: طلبان من نفس الكلاس، ليش ظهر سجل الأول عند الثاني؟';

function run(source: string) {
  return spawnSync('python3', ['-I', '-c', source], {
    encoding: 'utf8', timeout: 5000, env: { NODE_ENV: 'test', PATH: process.env.PATH! },
  });
}

function verify(source: string) {
  const actual = run(source);
  expect(actual.status, actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    "class-level after A: shared=True A=['R101:submitted'] B=['R101:submitted']",
    "class-level final: A=['R101:submitted', 'R102:submitted', 'R101:reviewed'] B=['R101:submitted', 'R102:submitted', 'R101:reviewed'] C=['R101:submitted', 'R102:submitted', 'R101:reviewed']",
    "per-instance after A: shared=False A=['R101:submitted'] B=[]",
    "per-instance final: A=['R101:submitted', 'R101:reviewed'] B=['R102:submitted'] C=[]",
    'shallow-copy: outer-shared=False nested-shared=True',
    "shallow-copy: A=['reviewed'] B=['reviewed'] C=['reviewed'] template=['reviewed']",
    'shallow-copy: lengths=2,1,1,1',
    'deep-copy: outer-shared=False nested-shared=False',
    "deep-copy: A=['reviewed'] B=[] C=[] template=[]",
    'deep-copy: lengths=2,1,1,1',
    'Synthetic Python objects only; persistence and API NOT RUN',
  ]);
  for (const [before, after, failure] of [
    ['if per_instance:', 'if False:', "AssertionError: ('per-instance', 'identity'"],
    ['f"{self.request_id}:{action}"', 'f"R101:{action}"', "AssertionError: ('class-level', 'final'"],
    ['f"{self.request_id}:{action}"', 'action', "AssertionError: ('class-level', 'first'"],
    ['deepcopy(template) if independent', 'list(template) if independent', "AssertionError: ('deep-copy', 'nested'"],
    ['else list(template)', 'else template', "AssertionError: ('shallow-copy', 'outer'"],
    ['a.events[0]["tags"].append("reviewed")', 'b.events[0]["tags"].append("reviewed")', "AssertionError: ('deep-copy', 'A'"],
  ]) {
    const changed = source.replace(before, after);
    expect(changed).not.toBe(source);
    const bad = run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(failure);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('actual Python objects separate history only when each instance owns its list scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const region = page.getByRole('region', { name: title, exact: true });
      await expect(region.getByRole('heading')).toBeFocused();
      const source = (await region.locator('pre code').textContent())!;
      verify(source);
      const question = region.locator('summary');
      expect((await question.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await question.press('Enter');
      await expect(region.locator('details')).toContainText('وسجل C فارغ بالفعل');
      await expect(region).toContainText('ليس دليلًا على تخزين أو صلاحية API أو خصوصية بين جلسات مستخدمين');
      await expect(region).toContainText('فحص طول القائمة أو هويتها الخارجية لا يكفي وحده');
      await expect(region).toContainText('لا يعني أن النسخ العميق مناسب لكل كائن');
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await region.getByRole('button', { name: 'نسخ مختبر ملكية سجل الكائن' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await region.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      await region.getByRole('link', { name: 'راجع دليل توزيع مسؤولية العملية' }).press('Enter');
      await expect(page.locator('#class-operation-local-lab')).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('both extracted lesson ZIPs preserve exact per-instance Python evidence', async ({ page, browser }, testInfo) => {
  await page.goto(route + '#' + id);
  const source = (await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز', { timeout: 30000 });
  const context = await browser.newContext({ offline: true, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const reader = await context.newPage();
    const network: string[] = [];
    reader.on('request', r => { if (/^https?:/.test(r.url())) network.push(r.url()); });
    for (const [label, kind] of [['تنزيل مواد المسار فقط', 'materials'], ['تنزيل الحزمة مع سجلاتي', 'personal']] as const) {
      const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).press('Enter')]);
      const root = testInfo.outputPath(kind);
      const unpack = spawnSync('python3', ['-m','zipfile','-e',await file.path(),root], { encoding: 'utf8' });
      expect(unpack.status, unpack.stderr).toBe(0);
      const folder = root + '/course/topics/' + slug + '/';
      await reader.goto(pathToFileURL(folder + 'lesson.html').href);
      const entry = reader.locator('#archive-example-link-' + id);
      await entry.press('Enter');
      const lab = reader.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual = (await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('وسجل C فارغ بالفعل');
      expect(readFileSync(folder + 'learning-summary.md', 'utf8')).toContain('تساوي قائمتين فارغتين لا يثبت استقلالهما');
      expect(readFileSync(folder + 'rubric-evidence-' + slug + '.md', 'utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس هذا الملف' }).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  } finally { await context.close(); }
});

test('genuine saved Class lesson preserves nested list ownership experiment',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).press('Enter');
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
  const actual=(await lab.locator('pre code').textContent())!;
  expect(actual).toBe(source);
  verify(actual);
  await expect(lab).toContainText('لا يعني أن النسخ العميق مناسب لكل كائن');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
