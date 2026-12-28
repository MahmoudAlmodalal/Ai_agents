import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='services-selectors',route='/learn/'+slug,id='postgres-conflict-mapping-proof';
const title='مختبر PostgreSQL: أي تعارض يتحوّل إلى رد الخدمة؟';
const qa='/learn/production/15#qa-proof-shared-resource-scope';

const run=(source:string)=>spawnSync(process.execPath,['--input-type=module'],{
  cwd:process.env.AI_PGLITE_TEST_PATH!,input:source,env:{PATH:process.env.PATH!,NODE_ENV:'test'},
  encoding:'utf8',timeout:20000,maxBuffer:8*1024*1024
});

for(const javaScriptEnabled of [true,false]){
  test('conflict mapping example preserves scope and native navigation scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const code=(await lab.locator('pre code').textContent())!;
      expect(spawnSync(process.execPath,['--check','--input-type=module'],{input:code,encoding:'utf8'}).status).toBe(0);
      await expect(lab).toContainText('لا يوجد حساب أو فحص صلاحية في المختبر');
      await expect(lab).toContainText('ليس طابور إشعار أو خدمة إرسال');
      await expect(lab).toContainText('لا HTTP أو مصادقة أو صلاحيات أو تزامن');
      await lab.locator('summary').press('Enter');
      await expect(lab.getByRole('listitem')).toHaveCount(4);
      await expect(lab.locator('details')).toContainText('بقاء A1 وحده بلا علامة حدث');
      await expect(lab.locator('details')).toContainText('لكن المخطط مختلف');
      await expect(lab.locator('details')).toContainText('وعلامة حدث واحدة له');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر تصنيف تعارض الخدمة'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(code);
      }
      for(const font of [16,32]){
        await page.evaluate(font=>document.documentElement.style.setProperty('font-size',font+'px','important'),font);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      const link=lab.getByRole('link',{name:/راجع دليل التطبيق الناقص/});
      await expect(link).toHaveAttribute('href',qa);
      await link.press('Enter');await expect(page).toHaveURL(qa);
      const summary=page.locator('#qa-proof-shared-resource-scope');
      await expect(summary).toBeFocused();
      if(!javaScriptEnabled&&await summary.locator('..').getAttribute('open')===null)await summary.press('Enter');
      await summary.locator('..').getByRole('link',{name:'افتح مختبر تصنيف التعارض بعد التراجع'}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      await expect(lab.getByRole('heading')).toBeFocused();
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
    }finally{await context.close();}
  });
}

test('actual authored PGlite conflict classification and rollback detect four broken implementations',async({page})=>{
  test.skip(!process.env.AI_PGLITE_TEST_PATH,'Requires isolated directory with PGlite 0.6.4.');
  await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const good=run(code);
  expect(good.status,good.stderr).toBe(0);expect(good.stderr).toBe('');
  expect(good.stdout.trim().split('\n')).toEqual([
    'C1 409; no appointment or event',
    'C2 409; no appointment or event',
    'A1 23505 not mapped to resource conflict',
    'C7 23514 not mapped to resource conflict',
    'X 23P01 not mapped to resource conflict',
    'C4 201; exact appointment and event',
    'local PGlite + response objects only; HTTP and concurrency NOT RUN'
  ]);
  const mutations=[
    code.replace('error.schema === "public" && ', ''),
    code.replace('error.code === "23P01" &&\n      error.schema === "public" && error.table === "appointments" &&\n      ["reviewer_overlap", "bench_overlap"].includes(error.constraint)', 'error.code.startsWith("23")'),
    code.replace('await db.transaction(async tx => {\n      await tx.query("INSERT INTO public.events VALUES ($1)", [row[0]]);','await db.query("INSERT INTO public.events VALUES ($1)", [row[0]]);\n    await db.transaction(async tx => {'),
    code.replace('["reviewer_overlap", "bench_overlap"].includes(error.constraint)','error.constraint === "reviewer_overlap"')
  ];
  for(const broken of mutations){
    expect(broken).not.toBe(code);
    const result=run(broken);
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/AssertionError|conflicting key value violates exclusion constraint/);
    expect(result.stdout).not.toContain('HTTP and concurrency NOT RUN');
  }
});

test('saved conflict mapping example retains exact source and explicit online-only case reference',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const code=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  await expect(page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true})).toBeVisible({timeout:90000});
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const lab=fresh.getByRole('region',{name:title,exact:true});
  expect(await lab.locator('pre code').textContent()).toBe(code);
  await expect(lab.getByRole('link',{name:/راجع دليل التطبيق الناقص.*تحتاج اتصالًا/})).toHaveAttribute('href',qa);
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
