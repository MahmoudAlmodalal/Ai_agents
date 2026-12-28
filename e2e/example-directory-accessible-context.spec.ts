import { expect,test,type Page } from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {exampleDirectory} from '../src/lib/exampleDirectory';
import {getAllTopics} from '../src/lib/topicRegistry';
import {pythonDataPracticeExamples} from '../src/lib/pythonDataPracticeExamples';
import {sqlitePracticeExamples} from '../src/lib/sqlitePracticeExamples';
import {frameworkPracticeExamples} from '../src/lib/frameworkPracticeExamples';
import {postgresPracticeExamples} from '../src/lib/postgresPracticeExamples';
import {nodePracticeExamples} from '../src/lib/nodePracticeExamples';
import {cachePracticeExamples} from '../src/lib/cachePracticeExamples';
import {typescriptPracticeExamples} from '../src/lib/typescriptPracticeExamples';
import {gitPracticeExamples} from '../src/lib/gitPracticeExamples';
import {browserPracticeExamples} from '../src/lib/browserPracticeExamples';

const topics=exampleDirectory(getAllTopics());
const groups=[
  ['python-data',pythonDataPracticeExamples(topics)],
  ['sqlite',sqlitePracticeExamples(topics)],
  ['cache',cachePracticeExamples(topics)],
  ['framework',frameworkPracticeExamples(topics)],
  ['postgres',postgresPracticeExamples(topics)],
  ['node',nodePracticeExamples(topics)],
  ['typescript',typescriptPracticeExamples(topics)],
  ['git',gitPracticeExamples(topics)],
  ['browser',browserPracticeExamples(topics)],
] as const;
const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const literal=(s:string)=>new RegExp(escape(s));
const latest=groups[0][1].find(item=>item.filename==='mutable_default_lab.py')!;
const key=latest.slug+'#'+latest.anchor;

async function inspect(page:Page,archive:boolean){
  // Every reference must resolve exactly once, and card context must match
  // the authored data rather than a neighboring example or hidden group.
  const invalid=await page.locator('a[aria-describedby]').evaluateAll(nodes=>nodes.flatMap(node=>{
    const refs=node.getAttribute('aria-describedby')!.split(/\s+/);
    return refs.filter(id=>document.querySelectorAll('#'+CSS.escape(id)).length!==1);
  }));
  expect(invalid).toEqual([]);
  for(const [kind,items] of groups){
    const links=page.locator('a[data-'+kind+'-practice]');
    await expect(links).toHaveCount(items.length);
    for(const item of items){
      const link=page.locator('a[data-'+kind+'-practice="'+item.slug+'#'+item.anchor+'"]');
      // BidiText isolates technical words; Chromium may insert spaces at
      // direction boundaries. Preserve every visible non-space character.
      const namePattern=new RegExp('^'+Array.from(item.question.replace(/\s/g,'')).map(escape).join('\\s*')+'$');
      await expect(link).toHaveAccessibleName(namePattern);
      await expect(link).toHaveAccessibleDescription(literal(item.runtime));
      await expect(link).toHaveAccessibleDescription(literal(item.filename));
      await expect(link).toHaveAccessibleDescription(literal(item.limit));
      await expect(link).toHaveAccessibleDescription(/انسخ الكود باسم/);
      const bounds=(await link.boundingBox())!;
      expect(bounds.height).toBeGreaterThanOrEqual(44);
      expect(bounds.width).toBeGreaterThanOrEqual(44);
      expect(bounds.x).toBeGreaterThanOrEqual(0);
      expect(bounds.x+bounds.width).toBeLessThanOrEqual(320);
    }
  }
  const selector=archive?'data-archive-authored-example':'data-authored-example';
  for(const topic of topics){
    for(const entry of topic.entries){
      const link=page.locator('a['+selector+'="'+entry.slug+'#'+entry.anchor+'"]');
      if(entry.codeFilenames.length){
        await expect(link).toHaveAccessibleDescription(/ليس رابط تنزيل/);
        for(const name of entry.codeFilenames)await expect(link).toHaveAccessibleDescription(literal(name));
      }else await expect(link).not.toHaveAttribute('aria-describedby');
    }
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
}

test('new Python practice link exposes runtime and exact file in computed description',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto('/learn/examples#example-python-data-practice');
  const link=page.locator('a[data-python-data-practice="'+key+'"]');
  await expect(link).toHaveAccessibleDescription(literal(latest.runtime),{timeout:2000});
  await expect(link).toHaveAccessibleDescription(literal(latest.filename));
});

for(const javaScriptEnabled of [true,false]){
  test('all authored and practice directory link contexts, scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await ctx.newPage();
      await page.goto('/learn/examples');
      await inspect(page,false);
      const link=page.locator('a[data-python-data-practice="'+key+'"]');
      await link.press('Enter');
      await expect(page).toHaveURL('/learn/'+key);
      await expect(page.locator('#'+latest.anchor)).toBeFocused();
      if(javaScriptEnabled){
        await page.goto('/learn/examples');
        const search=page.getByRole('search',{name:'بحث أمثلة وأقسام الشرح'});
        const field=search.getByRole('searchbox');
        await field.fill(latest.filename);
        const result=search.locator('a[data-example-result]');
        await expect(result).toHaveCount(1);
        await expect(result).toHaveAccessibleDescription(literal(latest.filename));
        await expect(result).toHaveAccessibleDescription(/ليس رابط تنزيل/);
        // Static, practice, and search contexts coexist without duplicate IDs.
        const refs=await result.getAttribute('aria-describedby');
        expect(refs).toBeTruthy();
        for(const id of refs!.split(/\s+/))await expect(page.locator('[id="'+id+'"]')).toHaveCount(1);
        await field.press('Enter');
        await expect(result).toBeFocused();
        await result.press('Enter');
        await expect(page.locator('#'+latest.anchor)).toBeFocused();
        await page.goBack();
        await expect(result).toBeFocused();
        await expect(result).toHaveAccessibleDescription(literal(latest.filename));
      }
    }finally{await ctx.close();}
  });
}

test('both real extracted archives expose matching descriptions without scripts or network',async({page,browser},testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const ctx=await browser.newContext({javaScriptEnabled:false,offline:true,viewport:{width:320,height:800}});
  try{
    const reader=await ctx.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      await reader.goto(pathToFileURL(root+'/resources/examples.html').href);
      await inspect(reader,true);
      const link=reader.locator('a[data-python-data-practice="'+key+'"]');
      await link.press('Enter');
      await expect(reader.locator('#'+latest.anchor)).toBeFocused();
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/'+latest.slug+'/lesson.html').href+'#'+latest.anchor);
    }
    expect(network).toEqual([]);
  }finally{await ctx.close();}
});
