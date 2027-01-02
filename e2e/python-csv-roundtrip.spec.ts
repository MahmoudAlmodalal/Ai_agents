import { expect,test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const slug='python-backend-foundation', route='/learn/'+slug;
const id='python-csv-roundtrip-proof';
const title='مختبر Python: ملف CSV فيه أربعة أسطر، قديش فيه سجلات؟';
const literalId='python-csv-literal-cells-proof';
const literalTitle='مختبر Python: الاقتباس حافظ على نص CSV، هل يحدّد نوع الخلية؟';
function verifyLiteral(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "minimal ('00017', '=1+1')",
    "quote-all ('00017', '=1+1')",
    "Both preserve IDs and formula-looking text as CSV values",
    "Spreadsheet display and formula handling NOT RUN",
  ]);
  const mutated=source.replace('writer.writerows(rows)','writer.writerows([(str(int(id)), note) for id, note in rows])');
  expect(mutated).not.toBe(source);
  const failed=run(mutated);
  expect(failed.status).not.toBe(0);
  expect(failed.stderr).toContain('AssertionError');
}

const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
});
function verify(source:string){
  const actual=run(source);
  expect(actual.status,actual.stderr).toBe(0);
  expect(actual.stderr).toBe('');
  expect(actual.stdout.trim().split('\n')).toEqual([
    'physical lines=4; naive records=3, first width=3',
    'CSV records=2, columns=2; exact Arabic/quote/newline/empty',
    'IDs: 00017 and 17 distinct as text',
    'same record/column counts, truncated note: content mismatch',
    'duplicate header: rejected',
    'short row: rejected',
    'extra column: rejected',
    'duplicate id: rejected',
    'unclosed quote: rejected',
    'invalid UTF-8: rejected',
    'DictReader duplicate label: earlier cell lost',
    'DictReader short row: None, not empty text',
    'DictReader extra field: None key contains y',
    'Valid empty note: exact empty string',
    'BOM under strict header: rejected',
    'two initial BOMs: rejected',
    'BOM inside header: rejected',
    'optional initial BOM: both encodings preserve exact rows',
    'interior U+FEFF preserved; no global character replacement',
    'Original bytes retained; spreadsheet, database and API NOT RUN',
  ]);
  for(const [before,after,diagnostic] of [
    ['if next(reader, None) != HEADER:', 'if next(reader, None) is None:', 'accepted invalid: duplicate header'],
    ['if any(len(row) != len(HEADER) for row in rows):','if False:', 'accepted invalid: short row'],
    ['strict=True','strict=False', 'accepted invalid: unclosed quote'],
    ['errors="strict"','errors="replace"', 'accepted invalid: invalid UTF-8'],
    ['ids = [row[0] for row in rows]','ids = [int(row[0]) for row in rows]', 'ValueError: id'],
    ['newline=""), strict=True))','newline=""), strict=True, restval=""))', 'AssertionError'],
    ['newline=""), strict=True))','newline=""), strict=True, restkey="extra"))', 'AssertionError'],
    ['empty_note = b"id,note\\r\\n00017,\\r\\n"','empty_note = missing_note', 'AssertionError'],
    ['codec = "utf-8-sig" if allow_bom else "utf-8"','codec = "utf-8-sig"', 'accepted invalid: BOM under strict header'],
    ['codec = "utf-8-sig" if allow_bom else "utf-8"','codec = "utf-8"', 'ValueError: header'],
    ['text = payload.decode(codec, errors="strict")','text = payload.decode(codec, errors="strict").replace(chr(0xFEFF), "")', 'accepted invalid: BOM under strict header'],
    ['return rows','return [[row[0], row[1].replace(chr(0xFEFF), "")] for row in rows]', 'AssertionError'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    expect(failed.stderr).toContain(diagnostic);
  }
}

for(const javaScriptEnabled of [true,false]){
  test('actual Python CSV reader preserves logical records and exact values scripts '+javaScriptEnabled, async({browser,baseURL})=>{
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
      await expect(lab.locator('details')).toContainText('الملاحظة تمتد على سطرين لكن هي حقل واحد');
      await expect(lab.locator('details')).toContainText('ما نعتبر التصدير مطابقًا من العدّ وحده');
      await expect(lab.locator('details')).toContainText('تحويل الأعمدة إلى قاموس ليس تحققًا من العقد');
      await expect(lab.locator('details')).toContainText('علامتان في البداية أو علامة داخل الرأس');
      await expect(lab).toContainText('لم نفحص برنامج جداول');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر قراءة CSV'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع قرار الإصدار وفحص CSV في محاضرة 18 عند الاتصال'}).press('Enter');
      await expect(page).toHaveURL('/learn/production/18#release-csv-id-preview');
      await expect(page.locator('#release-csv-id-preview')).toBeInViewport();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

for(const javaScriptEnabled of [true,false]){
  test('CSV quoting preserves literal values without claiming spreadsheet safety scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+literalId);
      const example=page.getByRole('region',{name:literalTitle,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const code=(await example.locator('pre code').textContent())!;
      verifyLiteral(code);
      const summary=example.locator('summary');
      await expect(example.getByRole('list')).toBeHidden();
      await summary.press('Enter');
      await expect(example.getByRole('list')).toContainText('الاقتباس وحده لا يكفي لإثبات المعالجة الآمنة');
      await expect(example).toContainText('إذا ما فحصت برنامج الجداول سجّل «لم يُنفّذ»');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر الخلايا النصية في CSV'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      const link=example.getByRole('link',{name:'ارجع لفحص السجلات والحقول'});
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page.locator('#'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('genuine saved Python lesson keeps CSV sample and authoritative version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const literalSource=(await page.getByRole('region',{name:literalTitle,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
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
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('شكل صحيح، محتوى مختلف');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
  await fresh.locator('#reader-example-index-link-'+literalId).press('Enter');
  const literal=fresh.getByRole('region',{name:literalTitle,exact:true});
  await expect(literal.getByRole('heading')).toBeFocused();
  expect(await literal.locator('pre code').textContent()).toBe(literalSource);
  verifyLiteral(literalSource);
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both extracted archives preserve UTF-8 CSV source, example and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const literalSource=(await page.getByRole('region',{name:literalTitle,exact:true}).locator('pre code').textContent())!;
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
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(code).toBe(source);
      verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('شكل صحيح، محتوى مختلف');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('عينة مبتورة بنفس الأعداد تفشل مطابقة المحتوى');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('DictReader مع strict=True');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      await reader.locator('#archive-example-link-'+literalId).press('Enter');
      const literal=reader.getByRole('region',{name:literalTitle,exact:true});
      await expect(literal.getByRole('heading')).toBeFocused();
      expect(await literal.locator('pre code').textContent()).toBe(literalSource);
      verifyLiteral(literalSource);
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('حدود نوع الخلية عند تصدير CSV');
      await literal.getByRole('link',{name:'ارجع لفحص السجلات والحقول'}).press('Enter');
      await expect(lab.getByRole('heading')).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
