import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';
import { observeWorkerReadiness } from './support/worker-readiness';

const slug='frontend-backend-integration',route='/learn/'+slug;
const id='api-rate-retry-proof';
const title='مختبر HTTP: 429، متى تحاول القراءة مرة ثانية؟';
const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  input:source,env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:15000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'recover: ready | GET 0,2100 | end 2200',
    'too long: budget | GET 0 | end 100',
    'exact limit: budget | GET 0 | end 100',
    'finish at limit: ready | GET 0,2100 | end 2200',
    'finish too late: budget | GET 0,2100 | end 2200',
    'first reply too late: budget | GET 0 | end 100',
    'second delay too long: budget | GET 0,2100 | end 2200',
    'absent: no_delay | GET 0 | end 100',
    'date unsupported: no_delay | GET 0 | end 100',
    'fraction invalid: no_delay | GET 0 | end 100',
    'repeated header: no_delay | GET 0 | end 100',
    'huge delay: no_delay | GET 0 | end 100',
    'zero repeatedly: attempt_limit | GET 0,100,200 | end 300',
    'forbidden: http_error | GET 0 | end 100',
    'forbidden after 429: http_error | GET 0,100 | end 200',
    'redirect: http_error | GET 0 | end 100',
    'redirect after 429: http_error | GET 0,100 | end 200',
    'pre-cancel: cancelled | GET none | end 0',
    'during wait: cancelled | GET 0 | end 100',
    'release then cancel: cancelled | GET 0 | end 100',
    'default redirect: one Fetch, catalog GET=1, target GET=1, status=200',
    'Actual loopback replies, virtual clock; provider and real delay NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['const delay = Number(raw) * 1000','const delay = Number(raw)','recover starts'],
    ['if (now + delay >= budget)','if (now + delay > budget)','exact limit clock'],
    ['if (raw === null || !/^[0-9]+$/.test(raw))','if (raw !== null && !/^[0-9]+$/.test(raw))','absent outcome'],
    ['if (attempt === 3) return "attempt_limit";','if (attempt === 4) return "attempt_limit";','unreachable'],
    ['if (reply.status !== 429) return "http_error";','if (false) return "http_error";','forbidden outcome'],
    ['if (now > budget) return "budget";','if (false) return "budget";','finish too late outcome'],
    ['if (now > budget) return "budget";','if (now >= budget) return "budget";','finish at limit outcome'],
    ['if (now + delay >= budget)','if ((attempt === 1 ? now : 100) + delay >= budget)','second delay too long clock'],
    ['const raw = reply.headers.get("retry-after");','const raw = reply.headers.get("retry-after")?.split(",")[0] ?? null;','repeated header received'],
    ['if (reply.status !== 429) return "http_error";','if (reply.status !== 429 && attempt === 1) return "http_error";','forbidden after 429 outcome'],
    ['redirect: "manual", signal: AbortSignal.timeout(5000)', 'signal: AbortSignal.timeout(5000)', 'redirect outcome'],
    ['const weak = await fetch(url, { signal: AbortSignal.timeout(5000) });','const weak = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(5000) });','default redirect status'],
    ['if (signal?.aborted) return "cancelled";\n      if (now >= budget)', 'if (now >= budget)', 'pre-cancel starts'],
    ['await pause(delay); // Test gate or immediate virtual release, not a timer.\n      if (signal?.aborted) return "cancelled";', 'await pause(delay);', 'during wait clock'],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const rejected=run(changed);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual HTTP 429 responses obey the simulated retry budget and attempt limit scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('لا توجد محاولة رابعة ولو بقي وقت');
      await expect(lab.locator('details')).toContainText('لا نفسّرها كصفر أو نخفض المدة المفروضة');
      await expect(lab.locator('details')).toContainText('رد 200 اكتمل عند 2200 بعد الحد');
      await expect(lab.locator('details')).toContainText('لا نرسل قراءة ثالثة');
      await expect(lab.locator('details')).toContainText('2, 3');
      await expect(lab.locator('details')).toContainText('لا ننتقي الأصغر أو الأول تلقائيًا');
      await expect(lab.locator('details')).toContainText('حتى عندما وصل بعد 429');
      await expect(lab).toContainText('الخادم رصد طلبَي GET');
      await expect(lab.locator('details')).toContainText('الإلغاء قبل أول GET يعني صفر طلبات');
      await expect(lab.locator('details')).toContainText('افحص signal.aborted مرة أخرى بعد await');
      await expect(lab).toContainText('لم نفحص مزود AI');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر إعادة القراءة بعد 429'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع مهلة المحاولة والميزانية الكلية في درس Docker'}).press('Enter');
      await expect(page).toHaveURL('/learn/docker-container-workflow#docker-readiness-budget-proof');
      await expect(page.locator('#docker-readiness-budget-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('a genuine cached integration reader preserves the 429 source, caveat and authoritative version',async({page,context,baseURL})=>{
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
  await expect(lab.getByRole('heading')).toBeFocused();
  const cached=(await lab.locator('pre code').textContent())!;
  expect(cached).toBe(source);
  verify(cached);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('لا توجد محاولة رابعة');
  await expect(lab.locator('details')).toContainText('لا تبدأ قراءة ثانية رغم توفر الوقت');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted ZIPs retain exact 429 source and blank evidence, separate from provider tests',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await expect(entry.locator('..').locator('[data-example-code-filename]')).toHaveText('rate_retry_lab.mjs');
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا توجد محاولة رابعة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('تكرار الصفر يقف بعد ثلاث محاولات');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('اكتمال متأخر رغم بدء القراءة عند 2100');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('قبل أول GET فلا طلبات');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
