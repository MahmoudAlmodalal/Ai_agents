import {expect,test,type Page} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getAllTopics} from '../src/lib/topicRegistry';
import {onlineTrainingFiles,onlineSupplementalTrainingFiles,onlineProductionDataFiles} from '../src/lib/onlineTrainingFiles';
import {trainingFileEntryId,TRAINING_FILE_GROUPS} from '../src/lib/trainingFileIndex';

const route='/learn/training-files';
const topics=getAllTopics(),core=onlineTrainingFiles(topics),extra=onlineSupplementalTrainingFiles(topics),data=onlineProductionDataFiles();
const all=[...core,...extra,...data];
const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const containsText=(s:string)=>new RegExp(Array.from(s.replace(/\s/g,'')).map(escape).join('\\s*'));
const named=(path:string)=>'[id="'+trainingFileEntryId(path)+'"]';
const codeFile='batch_result_lab.py';
const codeTarget='/learn/backend-architecture-api-contracts#api-batch-result-proof';

async function checkReferences(page:Page){
  const invalid=await page.locator('a[aria-describedby]').evaluateAll(nodes=>nodes.flatMap(node=>
    node.getAttribute('aria-describedby')!.split(/\s+/).filter(id=>document.querySelectorAll('#'+CSS.escape(id)).length!==1)));
  expect(invalid).toEqual([]);
}

test('code-only search link conveys exact filename and no-download context in the accessibility description',async({page})=>{
  await page.setViewportSize({width:320,height:800});
  await page.goto(route);
  const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
  await search.getByRole('searchbox').fill(codeFile);
  const link=search.locator('a[data-training-code-result]');
  await expect(link).toHaveAccessibleDescription(containsText(codeFile),{timeout:2000});
  await expect(link).toHaveAccessibleDescription(/مش ملفات تنزيل/);
});

async function inspectDirectory(page:Page,archive:boolean){
  await checkReferences(page);
  for(const file of archive?[...core,...extra]:all){
    const link=page.locator(named(file.path));
    await expect(link).toHaveAccessibleDescription(containsText(file.label));
    const card=link.locator('..');
    // An actual file or README target remains distinct from an explanation.
    await expect(card.locator('[data-extracted-path]')).toHaveText(file.path);
    const bounds=(await link.boundingBox())!;
    expect(bounds.height).toBeGreaterThanOrEqual(44);
    expect(bounds.width).toBeGreaterThanOrEqual(44);
    expect(bounds.x).toBeGreaterThanOrEqual(0);
    expect(bounds.x+bounds.width).toBeLessThanOrEqual(320);
    if(file.kind==='core-packs'){
      await expect(link).toHaveAccessibleDescription(/README/);
      await expect(link).toHaveAccessibleDescription(/ZIP/);
    }else if(file.kind==='supplemental-examples')await expect(link).toHaveAccessibleDescription(/خارج عدد الفهرس الأساسي|خارج عدد الفهرس/);
    else if(file.kind==='production-data')await expect(link).toHaveAccessibleDescription(/اصطناعية/);
    else if(file.kind==='production-worksheets')await expect(link).toHaveAccessibleDescription(/فارغة|للتعبئة/);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
}

for(const javaScriptEnabled of [true,false]){
  test('all actual training directory links expose their material context scripts '+javaScriptEnabled,async({browser,baseURL})=>{
    const ctx=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await ctx.newPage();
      let downloads=0;page.on('download',()=>downloads++);
      await page.goto(route);
      await inspectDirectory(page,false);
      if(javaScriptEnabled){
        const search=page.getByRole('search',{name:'بحث أسماء ملفات التدريب'});
        const field=search.getByRole('searchbox');
        for(const file of all.filter((file,index,list)=>list.findIndex(f=>f.kind===file.kind)===index)){
          await field.fill(file.path);
          const result=search.locator('a[data-file-result]');
          await expect(result).toHaveCount(1);
          await expect(result).toHaveAccessibleDescription(containsText(file.label));
          const category=TRAINING_FILE_GROUPS.find(group=>group.id===file.kind)?.title;
          if(category)await expect(result).toHaveAccessibleDescription(containsText(category));
          else if(file.kind==='supplemental-examples')await expect(result).toHaveAccessibleDescription(/مصدر مثال إضافي/);
          else await expect(result).toHaveAccessibleDescription(/عينة بيانات اصطناعية/);
          await expect(result).toHaveAttribute('href',file.href);
          await checkReferences(page);
        }
        await field.fill(codeFile);
        const code=search.locator('a[data-training-code-result]');
        await expect(code).toHaveCount(1);
        await expect(code).toHaveAccessibleDescription(containsText(codeFile));
        await expect(code).toHaveAccessibleDescription(/مش ملفات تنزيل/);
        await expect(search.locator('a[data-training-code-saved-result]')).toHaveAccessibleDescription(/لا يثبت أن هذا المثال موجود فيها/);
        await expect(search.locator('a[data-file-result]')).toHaveCount(0);
        await field.press('Enter');await expect(code).toBeFocused();
        await code.press('Enter');
        await expect(page).toHaveURL(codeTarget);
        await expect(page.locator('#api-batch-result-proof')).toBeFocused();
        await page.goBack();
        await expect(field).toHaveValue(codeFile);
        await expect(code).toBeFocused();
        await expect(code).toHaveAccessibleDescription(containsText(codeFile));
        await checkReferences(page);
      }
      expect(downloads).toBe(0);
    }finally{await ctx.close();}
  });
}

test('both extracted training-file indexes preserve actual labels and group guidance offline',async({page,browser},testInfo)=>{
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
      await reader.goto(pathToFileURL(root+'/resources/training-files.html').href);
      await inspectDirectory(reader,true);
      const pack=core.find(item=>item.kind==='core-packs')!;
      const link=reader.locator(named(pack.path));
      await expect(link).toHaveAttribute('href','../'+pack.path);
      const target=pathToFileURL(root+'/'+pack.path).href;
      const opened=Promise.any([reader.waitForEvent('download',{timeout:6000}).then(file=>({file})),reader.waitForURL(target,{timeout:6000}).then(()=>({file:null}))]);
      await link.press('Enter');
      const result=await opened;
      if(result.file)expect(readFileSync(await result.file.path())).toEqual(readFileSync(root+'/'+pack.path));
      else await expect(reader).toHaveURL(target);
    }
    expect(network).toEqual([]);
  }finally{await ctx.close();}
});
