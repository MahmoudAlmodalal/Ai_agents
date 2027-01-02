import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';
import {observeWorkerReadiness} from './support/worker-readiness';

const route='/learn/linux-server-operations';
const id='linux-working-directory-proof';
const title='مختبر: نفس السكربت، ليش قرأ إعدادًا من مجلد ثاني؟';

const execute = (source:string) => spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
});
function run(source:string){
  const result=execute(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    'app relative=APP-TRAINING anchored=APP-TRAINING',
    'launcher relative=OTHER-TRAINING anchored=APP-TRAINING',
    'empty relative=MISSING anchored=APP-TRAINING',
    'app off CONFIG_OK pipeline=0 reader=0 sink=0',
    'app on CONFIG_OK pipeline=0 reader=0 sink=0',
    'launcher off CONFIG_WRONG pipeline=0 reader=7 sink=0',
    'launcher on CONFIG_WRONG pipeline=7 reader=7 sink=0',
    'empty off CONFIG_MISSING pipeline=0 reader=8 sink=0',
    'empty on CONFIG_MISSING pipeline=8 reader=8 sink=0',
    'app direct CONFIG_OK STEP_READY OUTER_READY exit=0',
    'app conditional CONFIG_OK STEP_READY OUTER_READY exit=0',
    'app checked CONFIG_OK STEP_READY OUTER_READY exit=0',
    'launcher direct CONFIG_WRONG exit=7',
    'launcher conditional CONFIG_WRONG STEP_READY OUTER_READY exit=0',
    'launcher checked CONFIG_WRONG OUTER_BLOCKED=7 exit=7',
    'empty direct CONFIG_MISSING exit=8',
    'empty conditional CONFIG_MISSING STEP_READY OUTER_READY exit=0',
    'empty checked CONFIG_MISSING OUTER_BLOCKED=8 exit=8',
  ]);
  for(const [before,after,label] of [
    ['then set -o pipefail','then set +o pipefail', "('launcher', 'on'"],
    ['statuses=("$?" "${PIPESTATUS[@]}")','statuses=("$?" 0 0)',"('launcher', 'off'"],
    ['sys.exit(7)','sys.exit(0)',"('launcher', 'off'"],
    ['set -e','set +e',"('gate', 'launcher', 'direct'"],
    ['|| return "$?"','|| true',"('gate', 'launcher', 'checked'"],
    ['exit "$code"','exit 0',"('gate', 'launcher', 'checked'"],
  ]){
    const mutated=source.replace(before,after);
    expect(mutated).not.toBe(source);
    const rejected=execute(mutated);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain('AssertionError: '+label);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('working directory and configuration identity at 320px scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.getByRole('listitem')).toHaveCount(3);
      await expect(lab.locator('details')).toContainText('relative=OTHER-TRAINING');
      await expect(lab.locator('details')).toContainText('relative=MISSING');
      await expect(lab.locator('details')).toContainText('رمز خروج العملية وحده لا يثبت هوية الملف');
      await expect(lab.locator('details')).toContainText('رمز خروج الخط كله صفرًا حتى في حالتي الخطأ');
      await expect(lab.locator('details')).toContainText('قبل أمر آخر قد يغيّرهما');
      await expect(lab.locator('details')).toContainText('شرط if قد يخفي الخطأ داخل الدالة');
      await expect(lab.locator('details')).toContainText('OUTER_BLOCKED');
      await expect(lab).toContainText('لا تختبر systemd أو Docker أو نشرًا حقيقيًا');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر مجلد العمل'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('saved Linux lesson preserves the actual pipeline status example offline',async({page,context,baseURL})=>{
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
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);run(recovered);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('رمز خروج الخط كله صفرًا حتى في حالتي الخطأ');
  await expect(lab).toContainText('شرط if قد يخفي الخطأ داخل الدالة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('linux-server-operations')!.contentVersion));
});

test('both extracted ZIPs retain the executable working directory example',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/course/topics/linux-server-operations/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      run((await lab.locator('pre code').textContent())!);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('relative=OTHER-TRAINING');
      await expect(lab).toContainText('رمز خروج الخط كله صفرًا حتى في حالتي الخطأ');
      await expect(lab).toContainText('شرط if قد يخفي الخطأ داخل الدالة');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
