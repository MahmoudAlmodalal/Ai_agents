import {expect,test,type Locator} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';
const route='/learn/mcp-protocol',id='mcp-page-coverage-proof';
const title='مختبر نتائج الأداة: الصفحة الأولى ما فيها الشاشة C، هل هذا دليل أنها غير موجودة؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:10000});
async function verifyProtocolContrast(lab:Locator){
  const contrast=lab.locator('#mcp-wire-pagination-contrast');
  await expect(contrast).toBeVisible();
  await expect(contrast).toContainText('2026-07-28');
  await expect(contrast.locator('li')).toHaveCount(3);
  await expect(contrast.locator('li').nth(0)).toContainText('غياب حقل nextCursor يعني نهاية هذه القائمة');
  await expect(contrast.locator('li').nth(1)).toContainText('nextCursor: "" مؤشر متابعة صالح، وليس نهاية');
  await expect(contrast.locator('li').nth(2)).toContainText('غياب next_cursor يعني أن التغطية غير معلومة، والنص الفارغ مرفوض حسب عقد العينة');
  await expect(contrast).toContainText('resultType: "complete" قد يرافق مؤشر متابعة');
  await expect(contrast).toContainText('لا يثبت السرد لقطة ثابتة');
  await expect(contrast).toContainText('لا اتصال فعلي أو تحقق من صلاحية');
  await expect(contrast.getByRole('link',{name:'Pagination',exact:true})).toHaveAttribute('href','https://modelcontextprotocol.io/specification/2026-07-28/server/utilities/pagination');
  await expect(contrast.getByRole('link',{name:'Tools: Capabilities',exact:true})).toHaveAttribute('href','https://modelcontextprotocol.io/specification/2026-07-28/server/tools#capabilities');
}
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "no page | incomplete [] unknown",
    "first only | incomplete ['A', 'B'] unknown",
    "two valid pages | complete ['A', 'B', 'C'] observed",
    "final without C | complete ['A', 'B'] not-in-completed-scope",
    "empty page continues | complete ['C'] observed",
    "wrong cursor | cursor-mismatch ['A', 'B'] unknown",
    "wrong revision | scope-mismatch ['A', 'B'] unknown",
    "wrong reader | scope-mismatch ['A', 'B'] unknown",
    "wrong filter | scope-mismatch ['A', 'B'] unknown",
    "other reader first | scope-mismatch [] unknown",
    "missing filter in scope | scope-mismatch ['A', 'B'] unknown",
    "page error | tool-error ['A', 'B'] unknown",
    "duplicate row | duplicate-id ['A', 'B'] unknown",
    "loop | cursor-loop ['A', 'B', 'C'] observed",
    "missing continuation | incomplete-record [] unknown",
    "missing error marker | incomplete-record [] unknown",
    "extra after end | extra-after-end ['A', 'B'] unknown",
    "text instead of list | invalid-ids [] unknown",
    "null ids | invalid-ids ['A', 'B'] unknown",
    "numeric id | invalid-ids ['A', 'B'] unknown",
    "object id | invalid-ids ['A', 'B'] unknown",
    "blank id | invalid-ids ['A', 'B'] unknown",
    "list continuation | invalid-continuation ['A', 'B'] unknown",
    "empty continuation | invalid-continuation ['A', 'B'] unknown",
    "blank continuation | invalid-continuation ['A', 'B'] unknown",
    "malformed page | invalid-record ['A', 'B'] unknown",
    "empty final list | complete ['A', 'B'] not-in-completed-scope",
    "exact both limits | complete ['A', 'B', 'D', 'E', 'F'] not-in-completed-scope",
    "distinct cursors exceed page budget | page-budget ['A', 'B', 'D', 'E'] unknown",
    "observed within page budget | page-budget ['C'] observed",
    "too many ids in next page | item-budget ['A', 'B'] unknown",
    "five ids then empty final page | complete ['A', 'B', 'C', 'D', 'E'] observed",
    "Synthetic transcript only; live MCP and access checks NOT RUN",
  ]);
  for(const [from,to,label] of [
    ['if nxt is None:', 'if nxt is None or position == 0:', 'first only'],
    ['if item.get("scope") != SCOPE:', 'if False:', 'wrong revision'],
    ['if item.get("scope") != SCOPE:', 'if item.get("scope")[:2] + item.get("scope")[3:] != SCOPE[:2] + SCOPE[3:]:', 'wrong reader'],
    ['if item.get("scope") != SCOPE:', 'if item.get("scope")[:3] != SCOPE[:3]:', 'wrong filter'],
    ['if nxt in visited_cursors:', 'if False:', 'loop'],
    ['if not isinstance(ids, list):', 'if False:', 'text instead of list'],
    ['if any(not isinstance(value, str) or not value.strip() for value in ids):', 'if False:', 'numeric id'],
    ['if nxt is not None and (not isinstance(nxt, str) or not nxt.strip()):', 'if False:', 'list continuation'],
    ['or not value.strip() for value in ids', 'for value in ids', 'blank id'],
    ['or not nxt.strip()', 'or False', 'empty continuation'],
    ['if not isinstance(item, dict):', 'if False:', 'malformed page'],
    ['if position + 1 >= MAX_PAGES:', 'if False:', 'distinct cursors exceed page budget'],
    ['if len(observed) + len(ids) > MAX_IDS:', 'if False:', 'too many ids in next page'],
    ['if len(observed) + len(ids) > MAX_IDS:', 'if len(observed) + len(ids) >= MAX_IDS:', 'exact both limits'],

  ]){
    const mutation=source.replace(from,to);
    expect(mutation).not.toBe(source);
    const failed=run(mutation);
    expect(failed.status).not.toBe(0);
    if(label==='list continuation'){
      expect(failed.stderr).toContain("TypeError: unhashable type: 'list'");
    }else if(label==='malformed page'){
      expect(failed.stderr).toContain("AttributeError: 'NoneType' object has no attribute 'get'");
    }else{
      expect(failed.stderr).toContain("AssertionError: ('"+label+"'");
    }
  }
}
for(const javaScriptEnabled of [true,false]){
  test('read-only synthetic page evidence differentiates incomplete and absent (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      verify(source);
      await verifyProtocolContrast(lab);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('not-in-completed-scope');
      await expect(lab.locator('details')).toContainText('ظهورها مع بقاء القائمة غير مكتملة');
      await expect(lab.locator('details')).toContainText('invalid-continuation');
      await expect(lab.locator('details')).toContainText('قبل دمج أي معرّف من الصفحة');
      await expect(lab.locator('details')).toContainText('نفس المشروع والإصدار، نطاق آخر');
      await expect(lab.locator('details')).toContainText('بلوغ خمسة معرّفات ليس نهاية بحد ذاته');
      await expect(lab).toContainText('ليس شكل رسائل MCP المعياري');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر اكتمال صفحات الأداة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لمختبر نتيجة طلب القراءة المفرد'}).press('Enter');
      await expect(page.locator('#mcp-tool-result-local-lab')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('both extracted archives preserve exact MCP page review source and native navigation',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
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
      await reader.goto(pathToFileURL(root+'/course/topics/mcp-protocol/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      verify(actual);
      await verifyProtocolContrast(lab);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('ظهورها مع بقاء القائمة غير مكتملة');
      await expect(lab.locator(':scope > details')).toContainText('invalid-ids');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});

test('genuine saved MCP topic retains validated page source and version offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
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
  await verifyProtocolContrast(lab);
  await lab.locator('summary').press('Enter');
  await expect(lab.locator('details')).toContainText('قبل دمج أي معرّف من الصفحة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('mcp-protocol')!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
