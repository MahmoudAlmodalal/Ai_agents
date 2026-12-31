import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const route = '/learn/ai-coding-agent';
const id = 'agent-test-contract-proof';
const title = 'تمرين مراجعة الوكيل: نفس اسم الاختبار، لكن الشرط تغيّر';

function run(source: string) {
  const result = spawnSync('python3',['-I','-c',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "original ran: 2 failed: ['test_zero_rejected']",
    'changed test only ran: 2 failed: []',
    "denied but wrote ran: 2 failed: ['test_zero_rejected']",
    'response-only assertion ran: 2 failed: []',
    'both zero calls wrote [0], despite returned denied',
    'fixed implementation ran: 2 failed: []',
    'fixture comparison: OK',
  ]);
  for(const [before,after] of [
    ['reserve = staticmethod(denied_with_write)','reserve = staticmethod(fixed_reserve)'],
    ['class WeakenedEffectTest(SideEffectImplementation):','class WeakenedEffectTest(OriginalTests):'],
    ['run("response-only assertion", WeakenedEffectTest, [])','run("response-only assertion", SideEffectImplementation, [])'],
  ]){
    const variant=source.replace(before,after);
    expect(variant).not.toBe(source);
    const bad=spawnSync('python3',['-I','-c',variant],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain('AssertionError');
    expect(bad.stdout).not.toContain('fixture comparison: OK');
  }
}

for (const javaScriptEnabled of [true,false]) {
  test('agent review preserves original acceptance test at 320px, scripts '+javaScriptEnabled, async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      run(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(5);
      await expect(lab.locator('details')).toContainText('لا تعتبر الرد الصحيح إصلاحًا للكتابة');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      await expect(lab.locator('details')).toContainText('الحالة الصفرية لم تُنفّذ إطلاقًا');
      await expect(lab.locator('details')).toContainText('0 يرفض ولا يضيف سجلًا');
      await expect(lab).toContainText('إذا تغيّر المتطلب فعلًا');
      await expect(lab).toContainText('لا يوجد نموذج AI أو HTTP أو تخزين دائم');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر مراجعة شرط الاختبار'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع فحص الرفض وأثره على السجلات في الموضوع 46'}).press('Enter');
      await expect(page.locator('#test-rejection-snapshot-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('both extracted course archives preserve agent test contract example', async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/ai-coding-agent/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الحالة الصفرية لم تُنفّذ إطلاقًا');
      await expect(lab).toContainText('لا تعتبر الرد الصحيح إصلاحًا للكتابة');
      expect(readFileSync(root+'/course/topics/ai-coding-agent/learning-summary.md','utf8')).toContain('راجع تأكيد الأثر لا رد الرفض وحده');
      expect(readFileSync(root+'/course/topics/ai-coding-agent/rubric-evidence-ai-coding-agent.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('the cached agent lesson preserves weakened-state-test evidence and exact source offline',async({page,context,baseURL})=>{
  await page.setViewportSize({width:320,height:800});
  const workerReadiness = observeWorkerReadiness(page, new URL(baseURL!).origin);
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await workerReadiness.wait();
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();
  await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);run(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('لا تعتبر الرد الصحيح إصلاحًا للكتابة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('ai-coding-agent')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
