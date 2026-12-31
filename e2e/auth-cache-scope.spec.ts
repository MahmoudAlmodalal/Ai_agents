import { expect, test } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { getTopicLearningContent } from '../src/lib/learningContent';

const route = '/learn/auth-permissions';
const id = 'auth-cache-scope-proof';
const title = 'تمرين: نفس رابط الطلبات، لكن صلاحية المستخدم تغيّرت';

function verify(code:string) {
  const result = spawnSync('python3', ['-I', '-c', code], {
    env: { NODE_ENV: 'test', PATH: process.env.PATH! }, encoding: 'utf8', timeout: 5000,
  });
  expect(result.status, result.stderr).toBe(0);
  expect(result.stderr).toBe('');
  expect(result.stdout.trim().split('\n')).toEqual([
    "path-only (('allowed', ('R-A',)), ('allowed', ('R-A',)), ('allowed', ('R-A',)), ('allowed', ('R-A',)))",
    "actor-only (('allowed', ('R-A',)), ('allowed', ('R-B',)), ('allowed', ('R-A',)), ('allowed', ('R-B',)))",
    "no-protected-response-cache (('allowed', ('R-A',)), ('allowed', ('R-B',)), ('denied', ()), ('allowed', ('R-B',)))",
    "permission-before-cache (('allowed', ('R-A', 'R-B')), ('allowed', ('R-A', 'R-B')), ('allowed', ('R-A', 'R-B')), ('denied', ()), ('allowed', ('R-A', 'R-B')))",
    "fresh-scope (('allowed', ('R-A', 'R-B')), ('allowed', ('R-A',)), ('allowed', ()), ('denied', ()), ('allowed', ('R-A',)))",
  ]);

  for (const [original,changed,diagnostic] of [
    ['if scope is None:', 'if not scope:', 'permission-before-cache'],
    ['if mode == "permission-before-cache":', 'if mode in ("permission-before-cache", "fresh-scope"):', 'fresh-scope'],
  ] as const) {
    expect(code.split(original)).toHaveLength(2);
    const mutant=spawnSync('python3',['-I','-c',code.replace(original,changed)],{
      env:{NODE_ENV:'test',PATH:process.env.PATH!},encoding:'utf8',timeout:5000,
    });
    expect(mutant.status,mutant.stderr).not.toBe(0);
    expect(mutant.stderr).toContain('AssertionError: '+diagnostic);
  }
}

for (const javaScriptEnabled of [true, false]) {
  test('protected response cache comparison at 320px, scripts ' + javaScriptEnabled, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ baseURL, javaScriptEnabled, viewport: { width: 320, height: 800 } });
    try {
      const page = await context.newPage();
      await page.goto(route + '#' + id);
      const example = page.getByRole('region', { name: title, exact: true });
      await expect(example.getByRole('heading')).toBeFocused();
      const code = await example.locator('pre code').textContent();
      verify(code!);
      const summary = example.locator('summary');
      await expect(example.getByRole('list')).toBeHidden();
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.getByRole('listitem')).toHaveCount(3);
      await expect(example.getByRole('listitem').nth(1)).toContainText('الرد القديم يتجاوز سحب الإذن');
      await expect(example.getByRole('listitem').last()).toContainText('يُرفض A بلا سجل');
      await expect(example).toContainText('ليس Redis أو browser cache أو CDN أو اختبار HTTP حقيقيًا');
      await expect(example).toContainText('لا تعتبر ردّ 200 وحده نجاحًا');
      await expect(example).toContainText('الصفر ضمن نطاق مسموح ليس رفض القراءة');
      await page.evaluate(()=>document.documentElement.style.fontSize='32px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
      await example.getByRole('link', { name: 'ارجع لنفس المثال في فهرس الدرس' }).press('Enter');
      await expect(page.locator('#reader-example-index-link-' + id)).toBeFocused();
      const link = example.getByRole('link', { name: 'راجع تمرين TTL والإبطال في الموضوع 48' });
      expect((await link.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await link.press('Enter');
      await expect(page).toHaveURL(/redis-optional-infrastructure#cache-aside-clock-local-lab$/);
      await expect(page.locator('#cache-aside-clock-local-lab')).toBeVisible();
    } finally {
      await context.close();
    }
  });
}

test('saved authorization topic keeps the exact scoped response example offline',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route+'#'+id);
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
  const recovered=(await lab.locator('pre code').textContent())!;
  expect(recovered).toBe(source);verify(recovered);
  await expect(fresh.locator('[data-offline-content-version]')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent('auth-permissions')!.contentVersion));
});

test('both actual extracted ZIPs preserve the narrowed-scope response example',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/course/topics/auth-permissions/lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      const recovered=(await lab.locator('pre code').textContent())!;
      expect(recovered).toBe(source);verify(recovered);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('الصفر ضمن نطاق مسموح ليس رفض القراءة');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
