import {expect,test} from '@playwright/test';
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {getAllTopics} from '../src/lib/topicRegistry';

const archivePath='resources/examples.html';
const targetChecks=`
from html.parser import HTMLParser
from pathlib import Path
from collections import Counter
import json, sys
root=Path(sys.argv[1])
expected=json.loads(sys.argv[2])
class Inspector(HTMLParser):
    def __init__(self):
        super().__init__(); self.ids=Counter(); self.focusable=set()
    def handle_starttag(self, tag, attrs):
        values=dict(attrs); identifier=values.get('id')
        if identifier:
            self.ids[identifier]+=1
            if tag in ('h2','h3','h4') and values.get('tabindex')=='-1':
                self.focusable.add(identifier)
parsed={}
for item in expected:
    slug,anchor=item['key'].split('#',1)
    if slug not in parsed:
        p=Inspector()
        p.feed((root/'course/topics'/slug/'lesson.html').read_text(encoding='utf8'))
        parsed[slug]=p
    p=parsed[slug]
    assert p.ids[anchor]==1 and anchor in p.focusable,(slug,anchor)
    assert p.ids['archive-example-index']==1 and 'archive-example-index' in p.focusable,slug
print(len(expected),len(parsed))
`;

test('both actual extracted course ZIPs have all native authored example destinations and topic returns',async({page,browser},testInfo)=>{
  await page.goto('/learn/examples');
  const onlineNames=await page.locator('a[data-authored-example]').evaluateAll(nodes=>nodes.flatMap(node=>{
    const names=Array.from(node.parentElement!.querySelectorAll('[data-example-code-filename]')).map(el=>el.textContent);
    return names.length?[{key:node.getAttribute('data-authored-example'),names}]:[];
  }));
  expect(onlineNames.length).toBeGreaterThan(100);
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:900}});
  try{
    const reader=await context.newPage();
    const network:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unzip=spawnSync('python3',['-m','zipfile','-e',await download.path(),root],{encoding:'utf8'});
      expect(unzip.status,unzip.stderr).toBe(0);
      const hasIndex=kind==='materials';
      expect(existsSync(root+'/index.html')).toBe(hasIndex);
      expect(readFileSync(root+'/README.md','utf8')).toContain(archivePath);
      await reader.goto(pathToFileURL(root+(hasIndex?'/index.html':'/resources/training-files.html')).href);
      await reader.getByRole('link',{name:'افتح فهرس أمثلة وأقسام الشرح المرفقة',exact:true}).press('Enter');
      const url=pathToFileURL(root+'/'+archivePath).href;
      await expect(reader).toHaveURL(url);
      await expect(reader.getByRole('heading',{level:1})).toHaveText('فهرس أمثلة وأقسام الشرح المرفقة');
      await expect(reader.getByRole('link',{name:'ارجع لفهرس مواد المسار',exact:true})).toHaveCount(hasIndex?1:0);
      await expect(reader.locator('script,form')).toHaveCount(0);
      const expected=await reader.evaluate(topics=>topics.flatMap(topic=>{
        const template=document.createElement('template');template.innerHTML=topic.html;
        const ids=[...template.content.querySelectorAll('[id]')].map(element=>element.id);
        return [...template.content.querySelectorAll('h3[id],h4[id]')].flatMap(heading=>{
          const id=heading.id;
          if(!/^[a-z][a-z0-9_-]*$/.test(id)||id.startsWith('reader-')||ids.filter(other=>other===id).length!==1)return [];
          const walk=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
          const parts:string[]=[];while(walk.nextNode())parts.push(walk.currentNode.nodeValue??'');
          const title=parts.join(' ').replace(/\s+/g,' ').trim();
          return title?[{key:topic.slug+'#'+id,href:'../course/topics/'+topic.slug+'/lesson.html#'+id,name:'موضوع '+topic.number+': '+title}]:[];
        });
      }),getAllTopics().map(topic=>({slug:topic.slug,number:topic.number,html:topic.htmlContent})));
      const links=reader.locator('a[data-archive-authored-example]');
      expect(await links.evaluateAll(nodes=>nodes.map(node=>({key:node.getAttribute('data-archive-authored-example'),href:node.getAttribute('href'),name:node.getAttribute('aria-label')})))).toEqual(expected);
      expect(expected.length).toBeGreaterThanOrEqual(209);
      const inventory=JSON.parse(readFileSync(root+'/resources/availability-manifest.json','utf8'));
      expect(inventory.exampleDirectory).toEqual({path:archivePath,topics:58,entries:expected.length,scope:'authored-heading-shortcuts'});
      expect(inventory.trainingFileIndex.entries).toBe(77);
      const checked=spawnSync('python3',['-I','-c',targetChecks,root,JSON.stringify(expected.map(({key})=>({key})))],{encoding:'utf8',timeout:15000});
      expect(checked.status,checked.stderr).toBe(0);
      expect(checked.stdout.trim()).toBe(expected.length+' 58');
      expect(await links.evaluateAll(nodes=>nodes.every(node=>node.getBoundingClientRect().height>=44))).toBe(true);
      const named=await links.evaluateAll(nodes=>nodes.flatMap(node=>{
        const names=Array.from(node.parentElement!.querySelectorAll('[data-example-code-filename]')).map(el=>el.textContent);
        return names.length?[{key:node.getAttribute('data-archive-authored-example'),names}]:[];
      }));
      expect(named).toEqual(onlineNames);
      const rc=reader.locator('a[data-archive-authored-example="frontend-backend-integration#api-read-revalidation-proof"]');
      await expect(rc.locator('..').locator('[data-example-code-filename]')).toHaveText('read_revalidation_lab.mjs');
      await expect(rc.locator('..')).toContainText('ليس رابط تنزيل');
      await rc.press('Enter');
      await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/frontend-backend-integration/lesson.html').href+'#api-read-revalidation-proof');
      await expect(reader.locator('#api-read-revalidation-proof').locator('..').locator('.code-header .code-lang')).toContainText('read_revalidation_lab.mjs');
      await reader.goBack();
      await expect(reader).toHaveURL(url);
      const shortcuts=reader.locator('a[data-archive-topic-example-index]');
      expect(await shortcuts.evaluateAll(nodes=>nodes.map(node=>({
        slug:node.getAttribute('data-archive-topic-example-index'),
        href:node.getAttribute('href'),name:node.getAttribute('aria-label'),
      })))).toEqual(getAllTopics().map(topic=>({
        slug:topic.slug,href:'../course/topics/'+topic.slug+'/lesson.html#archive-example-index',
        name:'افتح فهرس أمثلة الملف · موضوع '+topic.number,
      })));
      expect(await shortcuts.evaluateAll(nodes=>nodes.every(node=>node.getBoundingClientRect().height>=44))).toBe(true);

      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      const ranges=reader.getByRole('navigation',{name:'نطاقات أرقام المواضيع المرفقة'});
      for(const start of [1,11,21,31,41,51]){
        const rangeId='examples-range-'+start;
        await ranges.locator('a[href="#'+rangeId+'"]').press('Enter');
        await expect(reader.locator('#'+rangeId)).toBeFocused();
        const range=reader.locator('section[aria-labelledby="'+rangeId+'"]');
        for(const edge of ['first','last'] as const){
          const scope=range.locator('a[data-archive-authored-example]');
          const link=edge==='first'?scope.first():scope.last();
          const key=(await link.getAttribute('data-archive-authored-example'))!;
          const [slug,anchor]=key.split('#');
          await link.press('Enter');
          await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href+'#'+anchor);
          await expect(reader.locator('#'+anchor)).toBeFocused();
          const back=reader.getByRole('link',{name:'افتح مجموعة هذا الموضوع في فهرس أمثلة الحزمة',exact:true});
          expect((await back.boundingBox())!.height).toBeGreaterThanOrEqual(44);
          await back.press('Enter');
          await expect(reader).toHaveURL(url+'#examples-topic-'+slug);
          await expect(reader.locator('#examples-topic-'+slug)).toBeFocused();
          const shortcut=reader.locator('a[data-archive-topic-example-index="'+slug+'"]');
          await reader.keyboard.press('Tab');
          await expect(shortcut).toBeFocused();
          await shortcut.press('Enter');
          await expect(reader).toHaveURL(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href+'#archive-example-index');
          const local=reader.locator('#archive-example-index');
          await expect(local).toBeFocused();
          await expect(local.locator('..').getByRole('navigation',{name:'أمثلة هذا الملف'})).toBeVisible();
          await back.press('Enter');
          await expect(reader).toHaveURL(url+'#examples-topic-'+slug);
          await expect(reader.locator('#examples-topic-'+slug)).toBeFocused();

        }
        await range.getByRole('link',{name:'ارجع لنطاقات الأرقام',exact:true}).press('Enter');
        await expect(ranges).toBeFocused();
      }
      await reader.goto(url);
      await reader.screenshot({path:testInfo.outputPath(kind+'-320.png')});
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});
