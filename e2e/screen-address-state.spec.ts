import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='screen-inventory',route='/learn/'+slug,id='screen-address-state-proof';
const title='مختبر: ستة عناوين، هل معناها ست شاشات؟';
const filename='screen_inventory_states_lab.py';
const expected=[
  'complete urls=6 screens=2 missing=[] unknown=[] implementation-test=not-run',
  "missing-error urls=6 screens=2 missing=['CATALOG:error'] unknown=[] implementation-test=not-run",
  "missing-dialog urls=6 screens=2 missing=['DETAIL:dialog-open'] unknown=[] implementation-test=not-run",
  'one-detail-instance urls=5 screens=2 missing=[] unknown=[] implementation-test=not-run',
  "extra-route urls=7 screens=2 missing=[] unknown=['X1:route'] implementation-test=not-run",
  "extra-state urls=6 screens=2 missing=[] unknown=['X2:state'] implementation-test=not-run",
  'ready-correct identity-matched implementation-test=not-run',
  'ready-old-record identity-mismatch implementation-test=not-run',
  'ready-not-read record-unconfirmed implementation-test=not-run',
  'ready-empty required-record-missing implementation-test=not-run',
  'dialog-old-record identity-mismatch implementation-test=not-run',
  'not-found-absent absent-as-expected implementation-test=not-run',
  'not-found-old-record unexpected-record implementation-test=not-run',
  'not-found-not-read record-unconfirmed implementation-test=not-run',
  'state-not-approved unknown-state implementation-test=not-run',
  'text-observation invalid-observation implementation-test=not-run',
  'wrong-template wrong-template implementation-test=not-run',
];
function run(source:string,root:string){
  mkdirSync(root,{recursive:true});
  const target=root+'/'+filename;
  writeFileSync(target,source,'utf8');
  return spawnSync('python3',[target],{cwd:root,encoding:'utf8',timeout:5000,env:{NODE_ENV:'test',PATH:process.env.PATH!,HOME:root,PYTHONNOUSERSITE:'1'}});
}
function checkRun(source:string,root:string){
  const result=run(source,root);
  expect(result.status,result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual(expected);
}
for(const javaScriptEnabled of [true,false]){
  test('screen address state is reachable from the exact reader index (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route);
      const index=page.locator('#reader-example-index');
      await index.press('Enter');
      await index.locator('..').getByRole('link',{name:title,exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const source=(await example.locator('pre code').textContent())!;
      expect(source).toContain('for case, url, state in rows:');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('يحافظ كل منهما على العددين نفسيهما');
      await expect(example).toContainText('لا تثبت أن الواجهة تعرض الحالة');
      await expect(example).toContainText('نفس الشاشة ونفس الحالة، لكن هل السجل الصحيح ظاهر؟');
      await expect(example).toContainText('ليست غيابًا مؤكدًا');
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر عناوين الشاشات وحالاتها'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('exact screen address state source distinguishes URL counts, coverage and record identity',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root);
  for(const [name,from,to,marker] of [
    ['raw-url','path = parts.path','path = url',"AssertionError: ('complete', (6, 2"],
    ['prefix-too-broad','re.fullmatch(r"/catalog/DEMO-[0-9]+", path)','path.startswith("/catalog/")',"AssertionError: ('extra-route', (7, 2, [], [])"],
    ['state-unchecked','if state not in EXPECTED[screen]:','if False:',"AssertionError: ('extra-state', (6, 2, [], [])"],
    ['error-not-required','{"loading", "ready", "empty", "error"}','{"loading", "ready", "empty"}',"AssertionError: ('complete', (6, 2, [], ['C4:state'])"],
    ['identity-unchecked','shown_id == requested_id','True',"AssertionError: ('ready-old-record'"],
    ['observation-unchecked','if not observed:', 'if False:',"AssertionError: ('ready-not-read'"],
    ['absence-unchecked','if shown_id is None else "unexpected-record"', 'if True else "unexpected-record"',"AssertionError: ('not-found-old-record'"],
  ] as const){
    const variant=source.replace(from,to);
    expect(variant).not.toBe(source);
    const rejected=run(variant,root+'/'+name);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(marker);
  }
});

test('screen address state source and correct revision reopen from a genuine offline saved lesson',async({page,context},testInfo)=>{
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
  await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const example=fresh.getByRole('region',{name:title,exact:true});
  await expect(example.getByRole('heading')).toBeFocused();
  const recovered=(await example.locator('pre code').textContent())!;
  expect(recovered).toBe(source);
  checkRun(recovered,testInfo.outputPath('offline-training'));
  await example.locator('summary').press('Enter');
  await expect(example.locator('details')).toContainText('يحافظ كل منهما على العددين نفسيهما');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain the exact screen address state source, blank rubric and local return',async({page,browser},testInfo)=>{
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
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});
      await expect(example.getByRole('heading')).toBeFocused();
      const recovered=(await example.locator('pre code').textContent())!;
      expect(recovered).toBe(source);
      await example.locator(':scope > details > summary').press('Enter');
      await expect(example).toContainText('يحافظ كل منهما على العددين نفسيهما');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('عدد العناوين لا يثبت تغطية الحالات');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      checkRun(recovered,root+'/training');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
