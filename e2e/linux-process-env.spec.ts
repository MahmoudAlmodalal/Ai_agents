import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {existsSync,readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='linux-server-operations',route='/learn/'+slug;
const id='linux-process-env-proof';
const title='مختبر Linux: إعداد التشغيل تغيّر، هل وصل للعمّال الموجودين؟';
const expected=[
  'old process: REV-A',
  'new process: REV-B',
  'explicit empty: ""',
  'absent: null',
  'old relay, inherited child, explicit child, unchanged relay: REV-A REV-A REV-B REV-A',
  'direct new launcher child: REV-B',
  'putenv B: mapping A, inherited B, explicit mapped A',
  'environ assignment C: mapping C, inherited C',
  'unsetenv: mapping C, inherited null',
  'del environ: mapping null, inherited null',

  'Local Python processes only; service reload NOT RUN',
].join('\n');
const run=(source:string)=>spawnSync('python3',['-I','-c',source],{
  env:{NODE_ENV:'test',PATH:process.env.PATH!,LAB_REVISION:'OUTSIDE_FIXTURE'},
  encoding:'utf8',timeout:12000,
});
function verify(source:string){
  const result=run(source);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim()).toBe(expected);
  for(const [before,after,message] of [
    ['launch = {KEY: "REV-A"}','launch = {KEY: "REV-B"}','AssertionError'],
    ['current = read_new(launch)','current = read_new({KEY: "REV-A"})','AssertionError'],
    ["os.getenv('LAB_REVISION')","os.getenv('LAB_REVISION') or None",'AssertionError'],
    ["os.getenv('LAB_REVISION')","os.getenv('LAB_REVISION', '')",'AssertionError'],
    ['command, env=launch, stdin=subprocess.PIPE','command, stdin=subprocess.PIPE','AssertionError'],
    ['inherited = value(child)','inherited = value(child, env={KEY: requested})','AssertionError'],
    ['explicit = value(child, env={KEY: requested})','explicit = value(child)','AssertionError'],
    ['after = os.getenv(KEY)','os.environ[KEY] = requested\nafter = os.getenv(KEY)','AssertionError'],
    ['os.putenv(KEY, "REV-B")','os.environ[KEY] = "REV-B"','AssertionError'],
    ['inherited = observe()','inherited = observe(env={KEY: mapped})','AssertionError'],
    ['os.environ[KEY] = "REV-C"','os.putenv(KEY, "REV-C")','AssertionError'],
    ['del os.environ[KEY]','os.unsetenv(KEY)','AssertionError'],


    ['if not sys.platform.startswith("linux"):', 'if True:', 'NOT RUN: use a Linux training environment'],
  ]){
    const mutation=source.replace(before,after);
    expect(mutation).not.toBe(source);
    const failure=run(mutation);
    expect(failure.status).not.toBe(0);
    expect(failure.stderr).toContain(message);
    expect(failure.stdout).not.toContain('Local Python processes only');
  }
}
for(const javaScriptEnabled of [true,false]){
  test('Linux environment actual child reads old and new values after launcher change scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      verify(code);
      const summary=lab.locator(':scope > details > summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      expect(await lab.getByLabel('نتائج بيئة العملية المتوقعة').textContent()).toBe(expected);
      await expect(lab).toContainText('لا تطبع الأسرار');
      await expect(lab).toContainText('عملية جديدة لا تعني إعدادًا جديدًا');
      await expect(lab).toContainText('الطفل الذي يرث بيئة العامل يقرأ REV-A فعليًا');
      await expect(lab).toContainText('حتى داخل العملية نفسها، مصدر القراءة مهم');
      await expect(lab).toContainText('الطفل الذي يرث البيئة الفعلية يقرأ B');
      await expect(lab).toContainText('لا يختبر هذا المثال systemd أو Docker');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر بيئة العملية'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع الفرق مع ملف الإعداد المفتوح'}).press('Enter');
      await expect(page.locator('#linux-open-config-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}
test('genuine saved Linux lesson retains exact environment experiment and revision offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const fileSource=(await page.locator('section[aria-labelledby="linux-open-config-proof"] pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});
  if(await error.isVisible())throw Error(await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  await expect(lab.getByRole('heading')).toBeFocused();
  expect(await lab.locator('pre code').textContent()).toBe(source);
  verify(source);
  await lab.locator('summary').press('Enter');
  await expect(lab).toContainText('الطفل الذي يرث بيئة العامل يقرأ REV-A فعليًا');
  await expect(lab).toContainText('حتى داخل العملية نفسها، مصدر القراءة مهم');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  await lab.getByRole('link',{name:'راجع الفرق مع ملف الإعداد المفتوح'}).press('Enter');
  const fileLab=fresh.locator('section[aria-labelledby="linux-open-config-proof"]');
  await expect(fileLab.getByRole('heading')).toBeFocused();
  expect(await fileLab.locator('pre code').textContent()).toBe(fileSource);
  const fileRun=run(fileSource);
  expect(fileRun.status,fileRun.stderr).toBe(0);
  expect(fileRun.stdout).toContain('unlinked: name=MISSING held=REV-A links=0');
  expect(fileRun.stdout).toContain('recreated: same-file=False held=REV-A new-open=REV-C');
  await fileLab.locator('summary').press('Enter');
  await expect(fileLab).toContainText('لم نقس مساحة القرص');
});
test('both extracted ZIPs keep actual Linux environment code and scope, not a new independent file',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),requests:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url());});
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
      expect(code).toBe(source);verify(code);
      await lab.locator(':scope > details > summary').press('Enter');
      expect(await lab.getByLabel('نتائج بيئة العملية المتوقعة').textContent()).toBe(expected);
      expect(existsSync(folder+'labs/linux_env_snapshot.py')).toBe(false);
      expect(existsSync(folder+'labs/linux_umask_lab.sh')).toBe(true);
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(requests).toEqual([]);
  }finally{await ctx.close();}
});
