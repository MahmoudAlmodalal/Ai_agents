import {expect,test,type Browser} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {getTopicLearningContent} from '../src/lib/learningContent';

const slug='mermaid-syntax',route='/learn/'+slug,id='mermaid-node-identity-proof';
const title='تجربة Mermaid: نفس المعرّف، هل هما عقدتان؟';

async function renderSources(browser:Browser,sources:string[]){
  // All modules are the installed lockfile-controlled renderer. No network or
  // learner data is sent to an external Mermaid site.
  const isolated=await browser.newContext();
  const origin='http://mermaid-identity-test.invalid';
  const dist=resolve('node_modules/mermaid/dist'),blocked:string[]=[];
  try{
    await isolated.route('**/*',async intercepted=>{
      const url=new URL(intercepted.request().url());
      if(url.origin===origin&&url.pathname==='/')return intercepted.fulfill({contentType:'text/html',body:'<!doctype html><html><body></body></html>'});
      if(url.origin===origin&&url.pathname.startsWith('/bundle/')){
        const file=resolve(dist,url.pathname.slice('/bundle/'.length));
        if(file.startsWith(dist+sep)&&file.endsWith('.mjs'))return intercepted.fulfill({contentType:'text/javascript',body:readFileSync(file)});
      }
      blocked.push(url.href);await intercepted.abort();
    });
    const renderer=await isolated.newPage();await renderer.goto(origin);
    const actual=await renderer.evaluate(async diagrams=>{
      const moduleUrl='/bundle/mermaid.esm.min.mjs';
      const {default:mermaid}=await import(moduleUrl);
      mermaid.initialize({startOnLoad:false,securityLevel:'strict',flowchart:{htmlLabels:false}});
      const results=[];
      for(const [i,source] of diagrams.entries()){
        await mermaid.parse(source);
        const {svg}=await mermaid.render('identity-'+i,source);
        const doc=new DOMParser().parseFromString(svg,'image/svg+xml');
        const nodes=Array.from(doc.querySelectorAll('g.node')).map(node=>{
          const match=node.id.match(/flowchart-([A-Za-z]+)-\d+$/);
          if(!match)throw Error('Unexpected SVG node id: '+node.id);
          return {id:match[1],label:(node.querySelector('.nodeLabel')?.textContent??node.textContent??'').replace(/\s+/g,' ').trim()};
        }).sort((a,b)=>a.id.localeCompare(b.id));
        const edges=Array.from(doc.querySelectorAll('path.flowchart-link')).map(path=>{
          const match=path.id.match(/L_([A-Za-z]+)_([A-Za-z]+)_\d+$/);
          if(!match)throw Error('Unexpected SVG edge id: '+path.id);
          return [match[1],match[2]];
        });
        const visit=(exclude:string)=>{
          const pending=['Open'],seen=new Set<string>();
          while(pending.length){
            const node=pending.pop()!;
            if(node===exclude||seen.has(node))continue;
            if(node==='Record')return true;
            seen.add(node);
            pending.push(...edges.filter(edge=>edge[0]===node).map(edge=>edge[1]));
          }
          return false;
        };
        results.push({nodes,edges:edges.map(edge=>edge.join('→')).sort(),reaches:visit(''),bypass:visit('Submit')});
      }
      return results;
    },sources);
    expect(blocked.filter(url=>!url.endsWith('/favicon.ico'))).toEqual([]);
    return actual;
  }finally{await isolated.close();}
}

function verifyPair(actual:Awaited<ReturnType<typeof renderSources>>){
  expect(actual).toHaveLength(2);
  expect(actual[0].nodes).toEqual([
    {id:'Open',label:'فتح المسودة'},{id:'Record',label:'تسجيل القرار'},
    {id:'Review',label:'مراجعة المسؤول'},{id:'Submit',label:'إرسال الطلب'},
  ]);
  expect(actual[0].edges).toEqual(['Open→Review','Review→Record','Review→Submit','Submit→Review'].sort());
  expect(actual[0].reaches).toBe(true);expect(actual[0].bypass).toBe(true);
  expect(actual[1].nodes).toEqual([
    {id:'Open',label:'فتح المسودة'},{id:'Record',label:'تسجيل القرار'},
    {id:'StaffReview',label:'مراجعة المسؤول'},{id:'StudentReview',label:'مراجعة الطالب'},{id:'Submit',label:'إرسال الطلب'},
  ]);
  expect(actual[1].edges).toEqual(['Open→StudentReview','StaffReview→Record','StudentReview→Submit','Submit→StaffReview'].sort());
  expect(actual[1].reaches).toBe(true);expect(actual[1].bypass).toBe(false);
}

for(const javaScriptEnabled of [true,false]){
  test('Mermaid node identity examples are accessible through the native reader '+javaScriptEnabled,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();await page.goto(route);
      const index=page.locator('#reader-example-index');await index.press('Enter');
      await index.locator('..').getByRole('link',{name:title,exact:true}).press('Enter');
      await expect(page).toHaveURL(route+'#'+id);
      const example=page.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const codes=example.locator('pre code');await expect(codes).toHaveCount(2);
      await expect(codes.nth(0)).toContainText('Submit --> Review["مراجعة المسؤول"]');
      await expect(codes.nth(1)).toContainText('Submit --> StaffReview["مراجعة المسؤول"]');
      const summary=example.locator('summary');expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');await expect(example.locator('details')).toContainText('عدد الأسهم وحده لم يكشف الخلل');
      await expect(example).toContainText('لا يوجد ملف تنزيل مستقل');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        for(const [n,button] of ['نسخ مخطط المعرّف المكرر','نسخ مخطط المعرّفات المستقلة'].entries()){
          await example.getByRole('button',{name:button,exact:true}).press('Enter');
          await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(await codes.nth(n).textContent());
        }
      }
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('Mermaid node identity exact sources render but only the distinct IDs prevent the bypass; label and edge changes are independent',async({page,browser})=>{
  await page.goto(route+'#'+id);
  const sources=await page.getByRole('region',{name:title,exact:true}).locator('pre code').allTextContents();
  verifyPair(await renderSources(browser,sources));
  const correct=sources[1];
  const sameLabels=correct.replace('مراجعة الطالب','مراجعة').replace('مراجعة المسؤول','مراجعة');
  const merged=correct.replaceAll('StaffReview','StudentReview');
  const badEdge=correct.replace('Submit --> StaffReview','StudentReview --> StaffReview');
  const variants=[sameLabels,merged,badEdge];for(const v of variants)expect(v).not.toBe(correct);
  const [same,alias,bypass]=await renderSources(browser,variants);
  expect(same.nodes.filter(node=>node.label==='مراجعة').map(node=>node.id)).toEqual(['StaffReview','StudentReview']);
  expect(same.edges).toEqual(['Open→StudentReview','StaffReview→Record','StudentReview→Submit','Submit→StaffReview'].sort());
  expect(same.bypass).toBe(false);
  expect(alias.nodes).toHaveLength(4);
  expect(alias.nodes.find(node=>node.id==='StudentReview')?.label).toBe('مراجعة المسؤول');
  expect(alias.bypass).toBe(true);
  expect(bypass.nodes).toHaveLength(5);expect(bypass.bypass).toBe(true);
});

test('Mermaid node identity sources reopen from a genuine offline saved lesson',async({page,context})=>{
  await page.setViewportSize({width:320,height:800});await page.goto(route+'#'+id);
  const sources=await page.getByRole('region',{name:title,exact:true}).locator('pre code').allTextContents();
  await expect.poll(()=>page.evaluate(()=>Boolean(navigator.serviceWorker?.controller)),{timeout:20000}).toBe(true);
  await page.getByRole('button',{name:'حفظ للمطالعة بدون إنترنت',exact:true}).click();
  const saved=page.getByRole('button',{name:'إزالة النسخة المحفوظة بدون إنترنت',exact:true});
  const error=page.locator('[aria-label="أدوات قراءة الموضوع"]').getByRole('alert');
  await expect(saved.or(error)).toBeVisible({timeout:90000});if(await error.isVisible())throw Error('Save refused: '+await error.innerText());
  const fresh=await context.newPage();await fresh.setViewportSize({width:320,height:800});
  const cdp=await context.newCDPSession(fresh);await cdp.send('Network.enable');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});
  await page.close();await context.setOffline(true);
  expect((await fresh.goto(route+'#'+id))?.fromServiceWorker()).toBe(true);
  const example=fresh.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
  expect(await example.locator('pre code').allTextContents()).toEqual(sources);
  await example.locator('summary').press('Enter');await expect(example.locator('details')).toContainText('عدد الأسهم وحده لم يكشف الخلل');
  await expect(fresh.locator('.learning-activities')).toHaveAttribute('data-offline-content-version',String(getTopicLearningContent(slug)!.contentVersion));
  expect(await fresh.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});

test('both archives retain exact Mermaid node identity sources, locally rendered results, and blank rubric',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const sources=await page.getByRole('region',{name:title,exact:true}).locator('pre code').allTextContents();
  await page.goto('/dashboard');await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',req=>{if(/^https?:/.test(req.url()))network.push(req.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});expect(unzip.status,unzip.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);await entry.press('Enter');
      const example=reader.getByRole('region',{name:title,exact:true});await expect(example.getByRole('heading',{name:title,exact:true})).toBeFocused();
      const recovered=await example.locator('pre code').allTextContents();expect(recovered).toEqual(sources);
      await example.locator(':scope > details > summary').press('Enter');await expect(example).toContainText('عدد الأسهم وحده لم يكشف الخلل');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('تكرار معرّف واحد يشير لنفس العقدة');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      verifyPair(await renderSources(browser,recovered));
      await example.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');await expect(entry).toBeFocused();
    }
    expect(network).toEqual([]);
  }finally{await context.close();}
});
