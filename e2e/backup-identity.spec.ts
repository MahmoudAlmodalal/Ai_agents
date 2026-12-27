import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';

const route = '/learn/project-operations-runbook';
const id = 'backup-identity-proof';
const title = 'مختبر النسخ: ملفان سليمان وبنفس الاسم، مين النسخة المطلوبة؟';

for (const javaScriptEnabled of [true, false]) {
  test(`backup identity reader at 320px (scripts ${javaScriptEnabled})`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const lab = page.getByRole('region', { name: title, exact: true });
      await expect(lab.getByRole('heading')).toBeFocused();
      const source = await lab.locator('pre code').textContent();
      expect(source).toContain('hashlib.sha256(path.read_bytes())');
      expect(source).toContain('manifest["sha256"]');
      expect(source).toContain('assert not restored.exists()');
      const summary = lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(summary).toBeFocused();
      await expect(lab.locator('details')).toContainText('integrity=ok | count=2 | match=False');
      await expect(lab.locator('details')).toContainText('نرفض استعادته قبل إنشاء ملف الهدف');
      await expect(lab).toContainText('لا تعتبرهما دليلًا مستقلًا');
      await expect(lab).toContainText('لا نقيس RPO/RTO');
      if (javaScriptEnabled) {
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button', { name: 'نسخ مختبر هوية النسخة الاحتياطية' }).press('Enter');
        await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    } finally { await context.close(); }
  });
}

test('execute rendered backup identity lab against distinct synthetic SQLite files', async ({ page }) => {
  await page.goto(route + '#' + id);
  const source = await page.getByRole('region', { name: title, exact: true }).locator('pre code').textContent();
  const run = spawnSync('python3', ['-I','-c',source!], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
  expect(run.status, run.stderr).toBe(0);
  expect(run.stdout.trim().split('\n')).toEqual([
    'Requested: A-001 test-a',
    'wrong file: integrity=ok | count=2 | match=False',
    'rejected before restore',
    'correct file: integrity=ok | count=2 | match=True',
    "restored: [(1, 'Test A camera'), (2, 'Test A mic')]",
  ]);
});

const targetProbeId='restore-target-probe-proof';
const targetProbeTitle='فحص الاستعادة: التطبيق بيقرأ من أي قاعدة؟';
const probeOutput=[
  "wrong: ('source.sqlite3', True, False, False)",
  "right: ('restored.sqlite3', True, True, True)",
];

for(const javaScriptEnabled of [true,false]){
  test(`restore target probe demonstrates matching row from wrong connection (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#reader-example-index');
      const index=page.locator('#reader-example-index');
      const details=index.locator('..');
      if(await details.getAttribute('open')===null)await index.press('Enter');
      const entry=page.getByRole('link',{name:targetProbeTitle,exact:true});
      await entry.press('Enter');
      const lab=page.getByRole('region',{name:targetProbeTitle,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=await lab.locator('pre code').textContent();
      expect(code).toContain('TemporaryDirectory(prefix="restore-probe-training-")');
      expect(code).toContain('mode=ro');
      expect(code).toContain('PRAGMA database_list');
      await expect(lab).toContainText('ما في تنزيل ملف مستقل لهذا المثال');
      await lab.locator('summary').press('Enter');
      await expect(lab.locator('summary')).toBeFocused();
      const expected=lab.getByLabel('مخرجات هوية الهدف المتوقعة');
      expect(await expected.textContent()).toBe(probeOutput.join('\n'));
      await expect(lab).toContainText('لا يثبت تشغيل تطبيقك');
      await expect(lab).toContainText('معيار «فصل الإجراءين»');
      expect(await expected.evaluate(el=>[getComputedStyle(el).direction,el.scrollWidth<=el.clientWidth])).toEqual(['ltr',true]);
      await expected.screenshot({path:testInfo.outputPath('restore-target-probe-output.png')});
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مثال هوية هدف الاستعادة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      const run=spawnSync('python3',['-I','-c',code!],{env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000});
      expect(run.status,run.stderr).toBe(0);
      expect(run.stdout.trim().split('\n')).toEqual(probeOutput);
      await lab.getByRole('link',{name:'ارجع لفحص هوية ملف النسخة قبل الاستعادة'}).press('Enter');
      await expect(page.locator('#backup-identity-proof')).toBeFocused();
      await page.goBack();
      await expect(page).toHaveURL(route+'#'+targetProbeId);
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس',exact:true}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+targetProbeId)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted restore-target examples run the exact fixture with no site or project connection',async({page,browser},testInfo)=>{
  const {readFileSync}=await import('node:fs');
  const {pathToFileURL}=await import('node:url');
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage();
    const requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(extract.status,extract.stderr).toBe(0);
      const path=root+'/course/topics/project-operations-runbook/';
      const url=pathToFileURL(path+'lesson.html').href;
      await reader.goto(url);
      const entry=reader.locator('#archive-example-link-'+targetProbeId);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:targetProbeTitle,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('مخرجات هوية الهدف المتوقعة').textContent()).toBe(probeOutput.join('\n'));
      const code=await lab.locator('pre code').textContent();
      const run=spawnSync('python3',['-I','-c',code!],{encoding:'utf8',timeout:5000});
      expect(run.status,run.stderr).toBe(0);
      expect(run.stdout.trim().split('\n')).toEqual(probeOutput);
      expect(readFileSync(path+'learning-summary.md','utf8')).toContain('قراءة السجل المتوقع قد تنجح من المصدر الخطأ');
      expect(readFileSync(path+'rubric-evidence-project-operations-runbook.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف',exact:true}).press('Enter');
      await expect(entry).toBeFocused();
      expect(requests).toEqual([]);
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
  }finally{await context.close();}
});
