import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='project-operations-runbook',route='/learn/'+slug;
const id='restore-relation-proof';
const title='مختبر الاستعادة: سلامة الملف ok، شو وضع العلاقات؟';
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:8000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "complete (True, True, True, True, True, True) [] [(10, 1)] sample passes",
    "dangling (True, False, True, True, True, False) [('loans', 10, 'items', 0)] [(10, 99)] reject",
    "missing constraint (True, True, False, False, True, True) [] [(10, 1)] reject",
    "wrong valid item (True, True, True, True, True, False) [] [(10, 2)] reject",
    "delete cascade (True, True, True, False, True, True) [] [(10, 1)] reject",
    "update cascade (True, True, True, False, True, True) [] [(10, 1)] reject",
    "nullable present (True, True, True, True, False, True) [] [(10, 1)] reject",
    "nullable missing (True, True, True, True, False, False) [] [(10, None)] reject",
    "NO ACTION on rejected items: [(1, 'Camera'), (2, 'Mic')] loans: [(10, 1)] violations: []",
    "NO ACTION off committed items: [(2, 'Mic')] loans: [(10, 1)] violations: [('loans', 10, 'items', 0)]",
    "CASCADE on committed items: [(2, 'Mic')] loans: [] violations: []",
    "All three probes affected memory copies only",
    "Eight local restores and three isolated delete probes; app, PostgreSQL and RPO/RTO NOT RUN",
  ]);
  for(const [before,after,diagnosis] of [
    ['violations == [],','True,','dangling'],
    ['schema == EXPECTED_FK,','True,','missing constraint'],
    ['loans == EXPECTED,','len(loans) == 1,','dangling'],
    ['if all(checks) else "reject"','if checks[0] else "reject"','AssertionError'],
    ['fk = (", FOREIGN KEY(item_id) REFERENCES items(id)" + action_clause) if has_fk else ""','fk = ""','complete'],
    ['actions == EXPECTED_ACTIONS,','[r[0] for r in actions] == ["NO ACTION"],','delete cascade'],
    ['actions == EXPECTED_ACTIONS,','[r[1] for r in actions] == ["NO ACTION"],','update cascade'],
    ['required_column == [("item_id", 1)],','True,','nullable present'],
    ['probe.execute("PRAGMA foreign_keys = " + str(enforcement))','probe.execute("PRAGMA foreign_keys = 0")','NO ACTION on'],
    ['probe.execute("DELETE FROM items WHERE id=1")','probe.execute("DELETE FROM items WHERE id=2")','NO ACTION on'],
    ['("CASCADE on", 4, 1,','("CASCADE on", 0, 1,','CASCADE on'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failure=run(mutation);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain('AssertionError');
    expect(failure.stderr).toContain(diagnosis);
  }
}
for(const javaScriptEnabled of [true,false]){
  test('actual SQLite restore checks schema relations and exact values scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await ctx.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;verify(code);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab).toContainText('المخطط لا يعرّف المرجع المطلوب');
      await expect(lab).toContainText('الطلب 10 مربوط بالمعدّة 2 بدل 1');
      await expect(lab).toContainText('تفعيل foreign_keys في اتصال التحقق لا يصلح تلقائيًا');
      await expect(lab).toContainText('نفس المخطط لكن اتصال الاختبار لا يفعّل القيد');
      await expect(lab).toContainText('لا تعديل للمصدر أو ملف الاستعادة');
      await expect(lab).toContainText('لم نختبر تنفيذ ON UPDATE أو القيود المؤجلة');
      await expect(lab).toContainText('لا يظهر خرق FK لمجرد NULL');
      if(javaScriptEnabled){
        await ctx.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر علاقات البيانات المستعادة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع هوية النسخة قبل الاستعادة'}).press('Enter');await expect(page.locator('#backup-identity-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await ctx.close();}
  });
}
test('genuine saved operations lesson keeps restore relations proof and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);verify(source);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
});
test('both extracted archives preserve restore relation checks, prior native lab and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),requests:string[]=[];reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;expect(code).toBe(source);verify(code);
      await lab.locator(':scope > details > summary').press('Enter');await expect(lab).toContainText('نفس العدد في الحالات الثماني');
      expect(existsSync(folder+'labs/restore_relations_lab.py')).toBe(false);
      expect(existsSync(folder+'labs/restore_lab.py')).toBe(true);
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('NO ACTION مع تفعيل FK يرفض حذف المعدّة');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
