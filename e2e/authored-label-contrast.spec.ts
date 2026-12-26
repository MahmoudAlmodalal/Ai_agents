import {expect,test,type Page} from '@playwright/test';
import {getAllTopics} from '../src/lib/topicRegistry';
import {spawnSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
const topics=getAllTopics();
// Measure explicitly colored authored prose/labels on solid CSS fills.
// Excludes code, links, controls, diagram SVG/canvas and visually hidden text.
async function measure(page:Page, rootSelector='.topic-authored-html'){
  return page.locator(rootSelector).evaluateAll(roots=>{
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
    const readings:{text:string;ratio:number;threshold:number;fg:string;bg:number[];classes:string;owner:string;tag:string;section:string}[]=[];
    const skipped:{text:string;className:string;reason:string}[]=[];
    const semantic=/^(?:dark:)?text-(?:red|rose|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|slate|gray|zinc|neutral|stone)-[0-9]+$/;
    for(const root of roots){
      for(const el of root.querySelectorAll('*')){
        if(el.closest('a,pre,code,svg,canvas,button,input,select,textarea,style,script,[role=img],[aria-hidden=true],.sr-only')||!el.getClientRects().length||getComputedStyle(el).visibility!=='visible')continue;
        const text=[...el.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent??'').join(' ').trim();
        if(!text)continue;
        let owner:Element|null=el;
        while(owner&&owner!==root&&!Array.from(owner.classList).some(part=>semantic.test(part)))owner=owner.parentElement;
        if(!owner||owner===root)continue;
        const layers:number[][]=[];let reason='',opaque=false;
        for(let p:Element|null=el;p;p=p.parentElement){
          const style=getComputedStyle(p);
          if(Number(style.opacity)!==1||style.mixBlendMode!=='normal'||style.filter!=='none'){
            reason='opacity, blend or filter';break;
          }
          if(opaque)continue;
          if(style.backgroundImage!=='none'){reason='background image';break;}
          const layer=rgba(style.backgroundColor);layers.unshift(layer);
          if(layer[3]===255)opaque=true;
        }
        if(reason){skipped.push({text:text.slice(0,80),className:owner.className.toString().slice(0,150),reason});continue;}
        const bg=layers.reduce((bottom,top)=>composite(top,bottom),[255,255,255,255]);
        const style=getComputedStyle(el),fg=style.color;
        const a=luminance(composite(rgba(fg),bg)),b=luminance(bg);
        const size=parseFloat(style.fontSize),weight=parseInt(style.fontWeight,10);
        const threshold=size>=24||(size>=18.6667&&weight>=700)?3:4.5;
        readings.push({text:text.slice(0,100),ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),threshold,fg,bg,classes:el.className.toString().slice(0,150),owner:owner.className.toString().slice(0,150),tag:owner.tagName,section:el.closest('[aria-labelledby]')?.getAttribute('aria-labelledby')??''});
      }
    }
    return {count:readings.length,skipped,low:readings.filter(r=>r.ratio<r.threshold),minRelative:Math.min(...readings.map(r=>r.ratio/r.threshold))};
  });
}
for(const theme of ['light','dark'] as const){
  for(let offset=0;offset<topics.length;offset+=20){
    test('authored label contrast '+theme+' '+(offset+1)+'–'+Math.min(offset+20,topics.length),async({page})=>{
      await page.setViewportSize({width:320,height:800});
      await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
      await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
      let count=0,minRelative=Infinity;
      for(const topic of topics.slice(offset,offset+20)){
        await page.goto('/learn/'+topic.slug);
        await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
        await expect(page.getByRole('button',{name:'إرسال الإجابات',exact:true})).toBeEnabled();
        await page.locator('.topic-authored-html details').evaluateAll(els=>els.forEach(el=>(el as HTMLDetailsElement).open=true));
        await page.evaluate(async()=>{await document.fonts.ready;await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));});
        let result:Awaited<ReturnType<typeof measure>>|undefined;
        await expect.poll(async()=>{
          result=await measure(page);
          return result.low;
        },{message:theme+' '+topic.slug+' explicit colored labels (unrounded normal/large threshold)'}).toEqual([]);
        expect(result!.skipped,theme+' '+topic.slug+' unsupported surfaces').toEqual([]);
        count+=result!.count;
        if(result!.count)minRelative=Math.min(minRelative,result!.minRelative);

      }
      console.log(theme+' measured colored text runs '+count+'; minimum ratio/threshold '+minRelative.toFixed(4));
      expect(count).toBeGreaterThan(0);
    });
  }
}


// A code-like, permanently dark error panel uses a bright foreground in
// both themes. Do not change this example to the light-surface rose token.
for(const theme of ['light','dark'] as const){
  test('fixed dark Mermaid error sample keeps its original color '+theme,async({page})=>{
    await page.setViewportSize({width:320,height:800});
    await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'});
    await page.addInitScript(t=>localStorage.setItem('theme',t),theme);
    await page.goto('/learn/mermaid-syntax');
    await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
    const sample=page.locator('.topic-authored-html .bg-slate-900.text-rose-400.font-mono');
    await expect(sample).toHaveCount(1);
    expect(await sample.evaluate(el=>{
      const probe=document.createElement('span');probe.style.color='var(--color-rose-400)';
      document.body.append(probe);
      const expected=getComputedStyle(probe).color;
      probe.remove();
      return getComputedStyle(el).color===expected;
    })).toBe(true);
  });
}

// The extracted lesson renderer has separate CSS without Tailwind. Verify
// the actual affected files in both ZIP flavors rather than assuming the
// online theme override applies to them.
const affected=['django-backend','auth-permissions','ai-coding-agent','services-selectors',
  'mcp-protocol','conceptual-domain-model','react-components-state','ui-ux-pro-max-review',
  'spec-kit-workflow','backend-architecture-api-contracts'];
for(const theme of ['light','dark'] as const){
  test('affected extracted labels retain readable text offline '+theme,async({page,browser},testInfo)=>{
    await page.goto('/dashboard');
    await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
    const context=await browser.newContext({colorScheme:theme,offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
    try{
      const reader=await context.newPage(),network:string[]=[];
      reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
      for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
        const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
        const root=testInfo.outputPath(kind);
        const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
        expect(unpack.status,unpack.stderr).toBe(0);
        let count=0,minRelative=Infinity;
        for(const slug of affected){
          await reader.goto(pathToFileURL(root+'/course/topics/'+slug+'/lesson.html').href);
          expect(await reader.evaluate(()=>matchMedia('(prefers-color-scheme: dark)').matches)).toBe(theme==='dark');
          await reader.locator('article details').evaluateAll(els=>els.forEach(el=>(el as HTMLDetailsElement).open=true));
          const result=await measure(reader,'article');
          expect(result.low,kind+' '+theme+' '+slug).toEqual([]);
          expect(result.skipped,kind+' '+theme+' '+slug).toEqual([]);
          expect(result.count,slug).toBeGreaterThan(0);
          count+=result.count;minRelative=Math.min(minRelative,result.minRelative);
        }
        console.log(kind+' '+theme+' extracted colored label runs '+count+'; minimum ratio/threshold '+minRelative.toFixed(4));
        expect(network).toEqual([]);
      }
    }finally{await context.close();}
  });
}
