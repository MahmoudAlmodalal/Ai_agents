import {expect,test,type Page} from '@playwright/test';
import {getAllTopics} from '../src/lib/topicRegistry';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const topics=getAllTopics();
// Declared CSS foreground over composited solid fills, not screenshots or
// a WCAG certification. Unsupported backgrounds are reported, never assumed safe.
async function measure(page:Page, selector:string){
  return page.locator(selector).evaluateAll(anchors=>{
    const canvas=document.createElement('canvas');canvas.width=canvas.height=1;
    const ctx=canvas.getContext('2d',{willReadFrequently:true})!;
    const rgba=(value:string)=>{
      ctx.clearRect(0,0,1,1);ctx.fillStyle=value;ctx.fillRect(0,0,1,1);
      return Array.from(ctx.getImageData(0,0,1,1).data);
    };
    const composite=(top:number[],bottom:number[])=>{
      const a=top[3]/255;return [...top.slice(0,3).map((n,i)=>n*a+bottom[i]*(1-a)),255];
    };
    const luminance=(c:number[])=>c.slice(0,3).map(n=>n/255)
      .map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4)
      .reduce((sum,n,i)=>sum+n*[.2126,.7152,.0722][i],0);
    const readings:{text:string;href:string;ratio:number;fg:string;bg:number[];classes:string;parent:string}[]=[];
    const skipped:{text:string;href:string;reason:string}[]=[];
    for(const anchor of anchors){
      if(anchor.matches('[aria-disabled=true]')||anchor.closest('[aria-hidden=true]'))continue;
      for(const el of [anchor,...anchor.querySelectorAll('*')]){
        if(el.closest('[aria-hidden=true]')||!el.getClientRects().length||getComputedStyle(el).visibility!=='visible')continue;
        const text=[...el.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent??'').join(' ').trim();
        if(!text)continue;
        const href=anchor.getAttribute('href')??'';
        const layers:number[][]=[];let reason='',opaque=false;
        for(let p:Element|null=el;p;p=p.parentElement){
          const style=getComputedStyle(p);
          if(Number(style.opacity)!==1||style.mixBlendMode!=='normal'||style.filter!=='none'){
            reason='opacity, blend or filter';break;
          }
          if(opaque)continue; // Backgrounds behind opaque fills cannot affect contrast.
          if(style.backgroundImage!=='none'){reason='background image';break;}
          const layer=rgba(style.backgroundColor);layers.unshift(layer);
          if(layer[3]===255)opaque=true;
        }
        if(reason){skipped.push({text,href,reason});continue;}
        const bg=layers.reduce((bottom,top)=>composite(top,bottom),[255,255,255,255]);
        const fg=getComputedStyle(el).color;
        const a=luminance(composite(rgba(fg),bg)),b=luminance(bg);
        readings.push({text:text.slice(0,100),href,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),fg,bg,classes:anchor.className.toString().slice(0,150),parent:anchor.parentElement?.className.toString().slice(0,120)??''});
      }
    }
    return {count:readings.length,skipped,low:readings.filter(r=>r.ratio<4.5),min:Math.min(...readings.map(r=>r.ratio))};
  });
}
async function assertSolidLinks(page:Page,selector:string,scope:string,renderFrames=true){
  // Wait for fonts and a rendered frame after opening disclosures/theme.
  // Poll measured values to distinguish a transient style from settled text.
  await page.evaluate(async()=>document.fonts.ready.then(()=>undefined));
  if(renderFrames)await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  let result:Awaited<ReturnType<typeof measure>>|undefined;
  await expect.poll(async()=>{
    result=await measure(page,selector);
    return result.low;
  },{message:scope+' unrounded normal text contrast (>=4.5)'}).toEqual([]);
  expect(result!.skipped,scope+' unsupported surfaces').toEqual([]);
  expect(result!.count,scope+' visible link text runs').toBeGreaterThan(0);
  return result!;
}
for(const theme of ['light','dark'] as const){
  for(let offset=0;offset<topics.length;offset+=20){
    test('authored link contrast '+theme+' '+(offset+1)+'–'+Math.min(offset+20,topics.length),async({page})=>{
      await page.setViewportSize({width:320,height:800});
      await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
      await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
      let count=0,min=Infinity;
      for(const topic of topics.slice(offset,offset+20)){
        await page.goto('/learn/'+topic.slug);
        await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
        await expect(page.getByRole('button',{name:'إرسال الإجابات',exact:true})).toBeEnabled();
        await page.locator('.topic-authored-html details').evaluateAll(els=>els.forEach(el=>(el as HTMLDetailsElement).open=true));
        const result=await assertSolidLinks(page,'.topic-authored-html a[href]',theme+' '+topic.slug);
        count+=result.count;min=Math.min(min,result.min);
      }
      console.log(theme+' measured link text runs '+count+'; minimum '+min.toFixed(4));
    });
  }
}


// Both portable archives have independent CSS. Check the actual exported
// affected topics in both native color schemes, without fetching references.
const affected=['plantuml','stitch-reference-screen','interactive-prototype','ai-coding-agent',
  'google-ai-studio','stitch-mcp-integration','ui-ux-pro-max-review','spec-kit-workflow'];
for(const theme of ['light','dark'] as const){
  test('affected extracted lesson links are readable offline '+theme,async({page,browser},testInfo)=>{
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
    const context=await browser.newContext({colorScheme:theme,offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const reader=await context.newPage(),network:string[]=[];
      reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
      for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
        const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
        const root=testInfo.outputPath(kind);
        const extract=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
        expect(extract.status,extract.stderr).toBe(0);
        let count=0,min=Infinity;
        for(const slug of affected){
          await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
          expect(await reader.evaluate(()=>matchMedia('(prefers-color-scheme: dark)').matches)).toBe(theme==='dark');
          await reader.locator('article details').evaluateAll(els=>els.forEach(el=>(el as HTMLDetailsElement).open=true));
          const result=await assertSolidLinks(reader,'article a[href]',kind+' '+theme+' '+slug,false);
          count+=result.count;min=Math.min(min,result.min);
        }
        console.log(kind+' '+theme+' extracted link text runs '+count+'; minimum '+min.toFixed(4));
        expect(network).toEqual([]);
      }
    }finally{await context.close();}
  });
}
