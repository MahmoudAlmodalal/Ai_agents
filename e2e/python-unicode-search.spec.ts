import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='python-backend-foundation';
const route='/learn/'+slug;
const id='python-unicode-search-proof';
const title='مختبر Python: الكلمتان تظهران بنفس الشكل، ليش البحث لقى نتيجة واحدة؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'raw equal=False NFC equal=True codepoints=4/5',
    "composed: ['E-01', 'E-02']",
    "decomposed: ['E-01', 'E-02']",
    "plain alif: ['E-03']",
    "taa marbuta: ['E-04']",
    "heh: ['E-05']",
    'empty: []',
    "ascii id: ['Meter']",
    "wide id: ['Other meter']",
    'lowercase id: []',
    'NFKC would merge the two ID spellings; original rows unchanged',
    "lower strasse: ['cam-a']",
    "folded strasse: ['CAM-A', 'cam-a']",
    "folded accented: ['CAFE-1', 'CAFE-2']",
    "folded plain: ['CAFE-3']",
    'Casefold would merge two exact IDs; source labels preserved',
    'Synthetic strings only; database collation and API NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['return normalize("NFC", text)','return text','AssertionError: canonical equality'],
    ['if item_id == raw','if normalize("NFKC", item_id) == normalize("NFKC", raw)',"AssertionError: ('ascii id'"],
    ['return normalize("NFC", text)','return normalize("NFC", text).replace("ة", "ه")',"AssertionError: ('taa marbuta'"],
    ['return [item_id for item_id, name in records if nfc(name) == nfc(query)]','return [item_id for item_id, name in records if nfc(name) == nfc(query)][:1]',"AssertionError: ('composed'"],
    ['return nfc(nfc(text).casefold())','return nfc(text).lower()',"AssertionError: ('folded strasse'"],
    ['return nfc(nfc(text).casefold())','return text.casefold()',"AssertionError: ('folded accented'"],
    ['for item_id, name in international if item_id == raw','for item_id, name in international if folded_key(item_id) == folded_key(raw)',"AssertionError: ('exact international ID'"],
  ]){
    const changed=source.replace(before,after);
    expect(changed).not.toBe(source);
    const bad=run(changed);
    expect(bad.status).not.toBe(0);
    expect(bad.stderr).toContain(diagnostic);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual Python Unicode NFC search preserves distinct exact IDs scripts '+javaScriptEnabled,async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('لا ندمجهما');
      await expect(lab.locator('details')).toContainText('NFC ليس حذف همزات');
      await expect(lab.locator('details')).toContainText('casefold يرجع CAM-A وcam-a');
      await expect(lab).toContainText('لا تعمم سياسة البحث على معرّفات أو رموز اعتماد أو كلمات مرور');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تطبيع النص العربي'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع معنى الرموز في البحث بقاعدة البيانات عند الاتصال'}).press('Enter');
      await expect(page).toHaveURL('/learn/database-performance-engineering#db-literal-like-proof');
      await expect(page.locator('#db-literal-like-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both extracted archives preserve exact Unicode name fixture and ID boundaries',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(), network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('لا ندمجهما');
      await expect(lab).toContainText('casefold يرجع CAM-A وcam-a');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('NFC يطابق التمثيلين المتكافئين لنفس الاسم دون دمج السجلين');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});

test('genuine saved Python lesson preserves Unicode casefold and the exact ID policy',async({page,context})=>{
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
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('casefold يرجع CAM-A وcam-a');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await fresh.evaluate(()=>{document.documentElement.style.fontSize='32px';});
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
