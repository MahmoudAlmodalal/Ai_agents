import { expect,test } from '@playwright/test';
import { readFileSync,existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import {getAllTopics} from '../src/lib/topicRegistry';
import {authoredHeadingSections} from '../src/lib/readerPlace';
import {MODEL_COMPARISON_MATERIALS} from '../src/data/modelComparisonMaterials';

const guide=readFileSync('README.md','utf8').split('#### وين أفتح الفهارس بعد فكّ الحزمة؟')[1]?.split('### جرّب حفظ درس')[0]??'';
const rows=[...guide.matchAll(/^\| [^|]+ \| `(\/[\w/-]+)` \| `(resources\/[\w-]+\.html)` \|$/gm)].map(([,route,path])=>({route,path}));
const expectedExamples=getAllTopics().flatMap(topic=>authoredHeadingSections(topic.htmlContent).map(([id])=>topic.slug+'#'+id));
const offlineHeadings=['اختصار أسماء ملفات التدريب','فهرس أمثلة وأقسام الشرح المرفقة','فهرس أوراق دليل التقييم المرفقة','فهرس وثائق البرومبتات المرفقة'];

for(const javaScriptEnabled of [true,false]){
  test(`README online resource paths and dashboard help agree (scripts ${javaScriptEnabled})`,async({browser,baseURL},testInfo)=>{
    expect(rows).toEqual([
      {route:'/learn/training-files',path:'resources/training-files.html'},
      {route:'/learn/examples',path:'resources/examples.html'},
      {route:'/learn/rubric-worksheets',path:'resources/rubric-worksheets.html'},
      {route:'/prompts',path:'resources/prompt-documents.html'},
    ]);
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      let downloads=0;
      page.on('download',()=>downloads++);
      await page.goto('/dashboard');
      await page.getByText('شو جوّا حزمة التعلّم؟',{exact:true}).press('Enter');
      const help=page.getByTestId('archive-local-index-help');
      await expect(help).toBeVisible();
      await expect(help.locator('code')).toHaveText(rows.map(row=>row.path));
      await expect(help).toContainText('ما بيجعل مشاركة الحزمة آمنة');
      const comparisonHelp=help.locator('#archive-model-comparison-help');
      await expect(comparisonHelp).toContainText('فتح الملف ما بيشغّل موديلًا');
      for(const item of MODEL_COMPARISON_MATERIALS){
        await expect(comparisonHelp).toContainText(item.filename);
        expect(guide).toContain(item.path);
      }
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      await help.screenshot({path:testInfo.outputPath('archive-local-guide-320.png')});
      for(const [index,row] of rows.entries()){
        expect((await page.goto(row.route))?.status()).toBe(200);
        if(row.route==='/learn/training-files')await expect(page.locator('[data-training-kind]')).toHaveCount(77);
        else if(row.route==='/learn/examples'){
          const links=page.locator('a[data-authored-example]');
          await expect(links).toHaveCount(expectedExamples.length);
          expect(await links.evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-authored-example')))).toEqual(expectedExamples);
        }
        else if(row.route==='/learn/rubric-worksheets')await expect(page.locator('[data-rubric-topic]')).toHaveCount(58);
        else if(javaScriptEnabled){
          await page.getByRole('searchbox',{name:'ابحث في البرومبتات'}).fill('docs/PRD.md');
          const roles=page.getByRole('combobox',{name:'دور الوثيقة في البرومبت'});
          await expect(roles).toBeVisible();
          await roles.selectOption('input');
          await expect(roles).toHaveValue('input');
          await roles.selectOption('output');
          await expect(roles).toHaveValue('output');
        }else await expect(page.getByRole('heading',{level:1})).toContainText('مكتبة البرومبتات');
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      }
      expect(downloads).toBe(0);
    }finally{await context.close();}
  });
}

for(const personal of [false,true]){
  test(`README paths open from the extracted ${personal?'personal':'materials'} ZIP without a server or scripts`,async({page,browser},testInfo)=>{
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
    const [archive]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:personal?'تنزيل الحزمة مع سجلاتي':'تنزيل مواد المسار فقط',exact:true}).press('Enter')]);
    const root=testInfo.outputPath('extracted');
    const extraction=spawnSync('python3',['-m','zipfile','-e',await archive.path(),root],{encoding:'utf8'});
    expect(extraction.status,extraction.stderr).toBe(0);
    expect(existsSync(root+'/index.html')).toBe(!personal);
    const archiveReadme=readFileSync(root+'/README.md','utf8');
    const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const reader=await context.newPage();
      const requests:string[]=[];
      reader.on('request',request=>{if(/^https?:/.test(request.url()))requests.push(request.url());});
      for(const [index,row] of rows.entries()){
        expect(archiveReadme).toContain(row.path);
        const url=pathToFileURL(root+'/'+row.path).href;
        await reader.goto(url);
        await expect(reader.getByRole('heading',{level:1})).toHaveText(offlineHeadings[index]);
        await expect(reader.locator('script,form,iframe')).toHaveCount(0);
        expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
        // These are actual native links from the extracted indexes, including the
        // already-unpacked source pack rather than a second ZIP.
        if(row.route==='/learn/training-files'){
          const lab=reader.getByRole('link',{name:'افتح الملف: quantity_lab.py',exact:true});
          await expect(lab).toHaveAttribute('href','../course/topics/python-backend-foundation/labs/quantity_lab.py');
          const pack=reader.getByRole('link',{name:'افتح تعليمات حزمة المصادر: next-layout-lab-sources.zip',exact:true});
          await expect(pack).toHaveAttribute('href','../course/topics/nextjs-app-router/build-sources/README.md');
          await pack.press('Enter');
          await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/nextjs-app-router/build-sources/README.md').href);
          await expect(reader.locator('body')).toContainText('Next.js');
        }else if(row.route==='/learn/examples'){
          const links=reader.locator('a[data-archive-authored-example]');
          await expect(links).toHaveCount(expectedExamples.length);
          expect(await links.evaluateAll(nodes=>nodes.map(node=>node.getAttribute('data-archive-authored-example')))).toEqual(expectedExamples);
          const link=reader.locator('a[data-archive-authored-example="frontend-backend-integration#api-read-revalidation-proof"]');
          await expect(link).toHaveAttribute('href','../course/topics/frontend-backend-integration/lesson.html#api-read-revalidation-proof');
          await link.press('Enter');
          await expect(reader).toHaveURL(/lesson\.html#api-read-revalidation-proof$/);
          await expect(reader.locator('#api-read-revalidation-proof')).toBeVisible();
        }else if(row.route==='/learn/rubric-worksheets'){
          await expect(reader.locator('[data-rubric-topic]')).toHaveCount(58);
          const target=reader.locator('[data-rubric-topic]').first().getByRole('link',{name:/افتح شرح ورقة الموضوع/});
          await target.press('Enter');
          await expect(reader).toHaveURL(/lesson\.html#archive-rubric-worksheet$/);
        }else{
          const prd=reader.locator('[data-prompt-document="docs/PRD.md"]');
          await expect(prd.locator('[data-document-role="input"] a')).toHaveCount(22);
          await expect(prd.locator('[data-document-role="output"] a')).toHaveCount(1);
          await prd.locator('[data-document-role="output"] a').press('Enter');
          await expect(reader).toHaveURL(/\/prompts\/original\/.*\.txt$/);
          await expect(reader.locator('body')).toContainText('PRD');
        }
      }
      await reader.goto(pathToFileURL(root+'/resources/training-files.html').href+'#model-comparison-materials');
      for(const item of MODEL_COMPARISON_MATERIALS){
        expect(guide).toContain(item.path);
        expect(archiveReadme).toContain(item.path);
        expect(readFileSync(root+'/'+item.path,'utf8')).toBe(item.contents);
        if(item.filename==='model-comparison.md'){
          expect(item.contents).toContain('الحالات الحرجة قبل الجولة وقاعدة القرار: [');
          expect(item.contents).toContain('نتيجة كل حالة حرجة للخيارين: [');
          expect(item.contents).not.toMatch(/CASE-[123]|٢ من ٣/);
        }
        const link=reader.getByRole('link',{name:'افتح مادة المقارنة المرفقة: '+item.filename,exact:true});
        await expect(link).toBeVisible();
        await link.press('Enter');
        await expect(reader).toHaveURL(pathToFileURL(root+'/'+item.path).href);
        await expect(reader.locator('body')).toContainText(item.contents.split('\n')[0]);
        await reader.goBack();
      }
      expect(requests).toEqual([]);
    }finally{await context.close();}
  });
}
