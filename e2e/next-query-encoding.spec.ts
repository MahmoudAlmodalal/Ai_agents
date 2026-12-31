import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='nextjs-app-router',route='/learn/'+slug,id='next-query-encoding-proof';
const title='مختبر نص البحث في الرابط: كتبت C++، ليش رجعت مسافات؟';
function run(source:string){
  return spawnSync(process.execPath,['--input-type=module','-e',source],{
    env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
  });
}
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    '"C++" -> /equipment?q=C%2B%2B',
    '"لوحة + C++ & #1" -> /equipment?q=%D9%84%D9%88%D8%AD%D8%A9+%2B+C%2B%2B+%26+%231',
    '"%2B" -> /equipment?q=%252B',
    '"100%" -> /equipment?q=100%25',
    '"اسم=قيمة" -> /equipment?q=%D8%A7%D8%B3%D9%85%3D%D9%82%D9%8A%D9%85%D8%A9',
    'raw plus: "C  "',
    'raw separators: changed query and fragment',
    'double decoding: changes literal or throws',
    '%FF parsed: "�" strict: ["INVALID_ENCODING",null]',
    '%EF%BF%BD parsed: "�" strict: ["OK","�"]',
    '%ZZ parsed: "%ZZ" strict: ["INVALID_ENCODING",null]',
    '%25ZZ parsed: "%ZZ" strict: ["OK","%ZZ"]',
    'C%2B%2B+kit parsed: "C++ kit" strict: ["OK","C++ kit"]',
    'Local URL values only; no Next router or API',
  ]);
  const raw=source.replace('const next = new URL(base);\n  next.searchParams.set("q", query);\n  return next.pathname + next.search;','return "/equipment?q=" + query;');
  expect(raw).not.toBe(source);
  const rawResult=run(raw);
  expect(rawResult.status).not.toBe(0);
  expect(rawResult.stderr).toContain('round trip: C++');
  const decoded=source.replace('return values[0];','return decodeURIComponent(values[0]);');
  expect(decoded).not.toBe(source);
  const decodedResult=run(decoded);
  expect(decodedResult.status).not.toBe(0);
  expect(decodedResult.stderr).toContain('round trip: %2B');
  const forgiving=source.replace('decodeURIComponent(raw.replace(/\\+/g, " "))','new URLSearchParams("q=" + raw).get("q")');
  expect(forgiving).not.toBe(source);
  const forgivingResult=run(forgiving);
  expect(forgivingResult.status).not.toBe(0);
  expect(forgivingResult.stderr).toContain('raw encoding: %FF');
  const overreject=source.replace('return ["OK", decodeURIComponent(raw.replace(/\\+/g, " "))];','const value = decodeURIComponent(raw.replace(/\\+/g, " ")); if (value.includes("�")) throw new URIError(); return ["OK", value];');
  expect(overreject).not.toBe(source);
  const overrejectResult=run(overreject);
  expect(overrejectResult.status).not.toBe(0);
  expect(overrejectResult.stderr).toContain('raw encoding: %EF%BF%BD');

}

for(const javaScriptEnabled of [true,false]){
  test(`the search encoding source preserves exact query values (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('/equipment?q=C%2B%2B');
      await expect(lab).toContainText('فك الترميز مرة ثانية');
      await expect(lab).toContainText('لا تستنتج من U+FFFD أو %ZZ');
      await expect(lab).toContainText('الترميز قابل للعكس وليس تشفيرًا');
      await expect(lab).toContainText('لم نختبر Next.js router أو API');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر ترميز نص البحث'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لعقد معاملات الفلتر المسموحة'}).press('Enter');
      await expect(page.locator('#next-query-filter-proof')).toBeFocused();
    }finally{await context.close();}
  });
}

test('saved Next topic reopens its exact encoding source and executes it offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  const save=page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true});
  await expect(save).toBeEnabled();await save.press('Enter');
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.getByRole('group',{name:'أدوات قراءة الموضوع'}).getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await context.setOffline(true);await page.close();
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);verify(recovered);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});

test('both actual extracted archives preserve the query encoding trial',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);verify(recovered);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('/equipment?q=C%2B%2B');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
