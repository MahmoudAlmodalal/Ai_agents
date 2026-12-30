import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='frontend-architecture-planning',route='/learn/'+slug,id='frontend-parallel-scope-proof';
const title='مختبر المهام: جاهزتين للبدء، هل نقدر نشتغل عليهما بالتوازي؟';
const filename='frontend_parallel_scope_lab.py';
const expected=[
  'read-read NO_DECLARED_OVERLAP - executed=0',
  'write-write REVIEW_REQUIRED WW:src/types/project.ts executed=0',
  'reader-needs-input REVIEW_REQUIRED A-W/B-R:src/types/project.ts executed=0',
  'reverse-reader REVIEW_REQUIRED B-W/A-R:src/types/project.ts executed=0',
  'both-kinds REVIEW_REQUIRED WW:src/components/Card.tsx,B-W/A-R:src/types/project.ts executed=0',
  'unknown SCOPE_UNKNOWN A:reads,B:writes executed=0',
  'same-basename NO_DECLARED_OVERLAP - executed=0',
  'dot-alias SCOPE_INVALID A:writes executed=0',
  'parent-alias SCOPE_INVALID A:writes executed=0',
  'double-slash SCOPE_INVALID A:writes executed=0',
  'absolute SCOPE_INVALID A:writes executed=0',
  'windows-path SCOPE_INVALID B:reads executed=0',
  'wildcard SCOPE_INVALID A:writes executed=0',
  'directory-suffix SCOPE_INVALID A:writes executed=0',
  'missing-field SCOPE_UNKNOWN A:writes executed=0',
  'string-scope SCOPE_INVALID A:writes executed=0',
  'list-scope SCOPE_INVALID A:writes executed=0',
  'non-string-path SCOPE_INVALID A:writes executed=0',
  'invalid-task SCOPE_INVALID A:task executed=0',
  'mixed-invalid-unknown SCOPE_INVALID A:writes executed=0',
  'known-empty NO_DECLARED_OVERLAP - executed=0',
  'literal-route REVIEW_REQUIRED A-W/B-R:src/app/[id]/page.tsx executed=0',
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
  test('frontend parallel scope is reachable from the exact reader index (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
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
      expect(source).toContain('if unknown:');
      expect(source).toContain('DESIGN = "DESIGN.md"');
      expect(source).not.toContain('docs/DESIGN.md');
      await expect(example).toContainText('في جذر المشروع');
      const summary=example.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(example.locator('details')).toContainText('عدم وجود تقاطع بين المسارات المعلنة');
      await expect(example.locator('details')).toContainText('SCOPE_INVALID');
      await expect(example).toContainText('لا تمنح إذنًا بالتنفيذ المتوازي');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await example.getByRole('button',{name:'نسخ مختبر تقاطع نطاق المهام'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('exact frontend parallel scope source distinguishes read/write conflicts and detects deliberately changed guards',async({page},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  const root=testInfo.outputPath('training');
  checkRun(source,root);
  for(const [name,from,to,marker] of [
    ['ignore-shared-write','aw & bw','set()',"AssertionError: ('write-write', ('NO_DECLARED_OVERLAP'"],
    ['ignore-a-write','aw & br','set()',"AssertionError: ('reader-needs-input', ('NO_DECLARED_OVERLAP'"],
    ['ignore-b-write','bw & ar','set()',"AssertionError: ('reverse-reader', ('NO_DECLARED_OVERLAP'"],
    ['unknown-as-empty','if unknown:','if False:',"AssertionError: ('unknown', ('NO_DECLARED_OVERLAP'"],
    ['skip-invalid','if invalid:','if False:',"AssertionError: ('dot-alias', ('NO_DECLARED_OVERLAP'"],
    ['ignore-dot-parts','part not in ("", ".", "..")','part not in ("", "..")',"AssertionError: ('dot-alias', ('NO_DECLARED_OVERLAP'"],
    ['ignore-parent-parts','part not in ("", ".", "..")','part not in ("", ".")',"AssertionError: ('parent-alias', ('NO_DECLARED_OVERLAP'"],
  ] as const){
    const variant=source.replace(from,to);
    expect(variant).not.toBe(source);
    const rejected=run(variant,root+'/'+name);
    expect(rejected.status).not.toBe(0);
    expect(rejected.stderr).toContain(marker);
  }
});

test('frontend parallel scope source and correct revision reopen from a genuine offline saved lesson',async({page,context})=>{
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
  expect(await example.locator('pre code').textContent()).toBe(source);
  await example.locator('summary').press('Enter');
  await expect(example.locator('details')).toContainText('عدم وجود تقاطع بين المسارات المعلنة');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain the exact frontend parallel scope source, blank rubric and local return',async({page,browser},testInfo)=>{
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
      await expect(example).toContainText('عدم وجود تقاطع بين المسارات المعلنة');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('نطاق القراءة والكتابة المعلن');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      checkRun(recovered,root+'/training');
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});

test('the root design handoff is consistent across the public stage, tool and detailed roadmap without scripts', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false, viewport: { width: 320, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto('/learn#overview-stage-04');
    const stage = page.locator('#overview-stage-04').locator('xpath=ancestor::article[1]');
    await expect(stage).toContainText('DESIGN.md (نظام ومواصفات التصميم)');
    await expect(stage).not.toContainText('docs/DESIGN.md');
    await page.goto('/tools#course-tool-card-design-md');
    const tool = page.locator('#course-tool-card-design-md').locator('xpath=ancestor::article[1]');
    await expect(tool).toContainText('ملف DESIGN.md وتقرير فحص البنية والتنسيق');
    await expect(tool).not.toContainText('docs/DESIGN.md');
    await page.goto('/start#project-group-10');
    const group = page.locator('#project-group-10').locator('xpath=ancestor::article[1]');
    await expect(group).toContainText('وتوثيق لغة ومواصفات التصميم في DESIGN.md');
    await expect(group).not.toContainText('docs/DESIGN.md');
    const lessonLink = group.locator('#project-group-10-lesson-design-md-spec');
    await expect(lessonLink).toHaveAttribute('href', '/learn/design-md-spec');
    const direct = group.getByRole('link', { name: /^فتح الموضوع مباشرة: 29/ });
    await expect(direct).toHaveAttribute('href', '/learn/design-md-spec');
    await lessonLink.press('Enter');
    await expect(page).toHaveURL('/learn/design-md-spec');
    const header = page.locator('header.rounded-3xl');
    await expect(header).toContainText('DESIGN.md');
    await expect(header).not.toContainText('docs/DESIGN.md');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  } finally {
    await context.close();
  }
});
