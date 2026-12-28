import { expect, test, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const cases = [
  ['/learn/project-idea-mvp', ['.learning-reader-header', '.learning-reader-header h1', '.learning-reader-header p', '.content-area', '.topic-authored-html p', '.topic-authored-html .code-container pre']],
  ['/learn/auth-permissions', ['.content-area', '.topic-authored-html p', '.topic-authored-html .text-emerald-600', '.topic-authored-html .text-rose-500']],
  ['/learn/mermaid-syntax', ['.content-area', '.topic-authored-html p', '.topic-authored-html .bg-slate-900.text-rose-400.font-mono']],
  ['/learn/production/15', ['main article[class*="shell"]', 'main article[class*="shell"] h1', 'main article[class*="shell"] p[class*="lead"]']],
] as const;

async function palette(page: Page, selectors: readonly string[]) {
  return page.evaluate(selectors => {
    return selectors.map(selector => {
      const el = document.querySelector(selector);
      if (!el) throw new Error('Missing ' + selector);
      const style = getComputedStyle(el);
      return {
        selector, color: style.color, background: style.backgroundColor,
        image: style.backgroundImage, border: style.borderColor,
        text: el.textContent?.trim().slice(0, 70),
      };
    });
  }, [...selectors]);
}

test('online lesson print palette is independent of the stored theme; actual A4 paper first pages match', async ({ browser, baseURL }, testInfo) => {
  const contexts = await Promise.all(['light','dark'].map(colorScheme => browser.newContext({
    baseURL, colorScheme: colorScheme as 'light'|'dark',
    reducedMotion: 'reduce', viewport: { width: 1000, height: 900 },
  })));
  const pdfs: string[] = [], rasters: string[] = [];
  let lightPrint: Awaited<ReturnType<typeof palette>>[] = [];
  try {
    for (const [i,theme] of ['light','dark'].entries()) {
      const context=contexts[i];
      await context.addInitScript(t=>localStorage.setItem('theme',t),theme);
      const page=await context.newPage();
      for (const [index,[route,selectors]] of cases.entries()) {
        await page.goto(route);
        await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
        await expect(page.locator('body')).toHaveCSS('transition-property','none');
        await expect(page.locator(selectors[0]).first()).toHaveCSS('transition-property','none');
        await expect(page.getByRole('main').getByRole('heading',{level:1})).toBeVisible();
        if (!route.includes('/production/')) await expect(page.getByRole('button',{name:'إرسال الإجابات',exact:true})).toBeEnabled();
        await page.evaluate(()=>document.fonts.ready);
        const screen=await palette(page,selectors);
        if (theme==='dark') {
          // The reader must still be dark before and after printing.
          expect(screen[0].background==='rgb(21, 29, 25)' || screen[0].color==='rgb(237, 242, 238)').toBe(true);
        }
        const stored=await page.evaluate(()=>localStorage.getItem('theme'));
        await page.emulateMedia({media:'print'});
        // Allow the screen-to-paper style transition to settle before the
        // computed snapshot; the PDF below checks the actual paper result.
        await page.evaluate(()=>new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        if(route==='/learn/mermaid-syntax'){
          await expect.poll(()=>page.locator('.topic-authored-html .bg-slate-900.text-rose-400.font-mono').evaluate(el=>getComputedStyle(el).color)).toBe('rgb(159, 18, 57)');
        }
        await expect.poll(()=>page.evaluate(()=>matchMedia('print').matches)).toBe(true);
        await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)');
        await expect.poll(()=>page.evaluate(()=>getComputedStyle(document.body).colorScheme)).toBe('light');
        if(i!==0)await expect.poll(()=>palette(page,selectors),{message:route+' settled paper palette'}).toEqual(lightPrint[index]);
        const printed=await palette(page,selectors);
        if(i===0)lightPrint[index]=printed;

        if(route==='/learn/mermaid-syntax'){
          const sample=printed.at(-1)!;
          expect(sample.color).toBe('rgb(159, 18, 57)');
          expect(sample.background).toBe('rgb(255, 255, 255)');
        }
        if(route==='/learn/project-idea-mvp'){
          for(const printBackground of [false,true]){
            const kind=printBackground?'background':'no-background';
            const path=testInfo.outputPath(theme+'-'+kind+'.pdf');
            const file=await page.pdf({path,preferCSSPageSize:true,printBackground,pageRanges:'1'});
            expect(file.subarray(0,5).toString()).toBe('%PDF-');
            const info=spawnSync('pdfinfo',[path],{encoding:'utf8'});
            expect(info.status,info.stderr).toBe(0);
            expect(info.stdout).toMatch(/Page size:.*\(A4\)/);
            const text=spawnSync('pdftotext',['-layout',path,'-'],{encoding:'utf8'});
            expect(text.status,text.stderr).toBe(0);
            expect(text.stdout).toContain('MVP');
            expect(text.stdout).toContain('PROJECT_CONTEXT.md');
            const rasterPrefix=testInfo.outputPath(theme+'-'+kind);
            const raster=spawnSync('pdftoppm',['-png','-f','1','-l','1','-r','100',path,rasterPrefix],{encoding:'utf8'});
            expect(raster.status,raster.stderr).toBe(0);
            pdfs.push(path);rasters.push(rasterPrefix+'-1.png');
          }
        }
        await expect(page.locator('html')).toHaveAttribute('data-theme',theme);
        expect(await page.evaluate(()=>localStorage.getItem('theme'))).toBe(stored);
        await page.emulateMedia({media:'screen'});
        await expect.poll(()=>palette(page,selectors)).toEqual(screen);
      }
    }
    // Actual printed paper—not a screenshot of the screen preview.
    for(const [a,b] of [[0,2],[1,3]]){
      const first=spawnSync('pdftotext',['-layout',pdfs[a],'-'],{encoding:'utf8'});
      const second=spawnSync('pdftotext',['-layout',pdfs[b],'-'],{encoding:'utf8'});
      expect(second.stdout).toBe(first.stdout);
      const check=spawnSync('python3',['-c',`from PIL import Image,ImageChops
import sys
a,b=(Image.open(s).convert("RGB") for s in sys.argv[1:])
assert a.size==b.size
diff=ImageChops.difference(a,b)
changed=sum(1 for p in diff.getdata() if max(p)>16)
print(changed/(a.width*a.height))`,rasters[a],rasters[b]],{encoding:'utf8'});
      expect(check.status,check.stderr).toBe(0);
      const difference=Number(check.stdout.trim());
      console.log('actual A4 first-page pixel difference:',difference);
      expect(difference).toBeLessThan(0.005);
    }
  } finally { await Promise.all(contexts.map(context=>context.close())); }
});

test('extracted lesson print palette stays light from both OS themes without scripts or network', async ({ page, browser },testInfo)=>{
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const contexts=await Promise.all(['light','dark'].map(colorScheme=>browser.newContext({
    colorScheme:colorScheme as 'light'|'dark',offline:true,javaScriptEnabled:false,viewport:{width:320,height:800},
  })));
  try{
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      let first:Awaited<ReturnType<typeof palette>>|undefined;
      for(const context of contexts){
        const reader=await context.newPage(),network:string[]=[];
        reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
        await reader.goto(pathToFileURL(root+'/course/topics/project-idea-mvp/lesson.html').href);
        const selectors=['body','.archive-lesson-header','.archive-lesson-header .archive-label','article','article p','article pre','article a'];
        const screen=await palette(reader,selectors);
        await reader.emulateMedia({media:'print'});
        const printed=await palette(reader,selectors);
        if(!first)first=printed;else expect(printed).toEqual(first);
        expect(printed[0].background).toBe('rgb(255, 255, 255)');
        await reader.emulateMedia({media:'screen'});
        expect(await palette(reader,selectors)).toEqual(screen);
        expect(network).toEqual([]);
        await reader.close();
      }
    }
  }finally{await Promise.all(contexts.map(context=>context.close()));}
});


test('the page canvas switches instantly for reduced motion while preserving normal theme transitions', async({browser,baseURL})=>{
  for(const reducedMotion of ['reduce','no-preference'] as const){
    const context=await browser.newContext({baseURL,reducedMotion,colorScheme:'dark',viewport:{width:320,height:800}});
    try{
      const page=await context.newPage(); await page.goto('/learn/project-idea-mvp');
      await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
      const body=page.locator('body');
      if(reducedMotion==='reduce'){
        await expect(body).toHaveCSS('transition-property','none');
        await expect(body).toHaveCSS('transition-duration','0s');
      }else{
        await expect.poll(()=>body.evaluate(el=>getComputedStyle(el).transitionProperty)).toContain('color');
        expect(await body.evaluate(el=>getComputedStyle(el).transitionDuration.split(',').some(duration=>parseFloat(duration)>0))).toBe(true);
      }
      const toggle=page.getByRole('button',{name:'التحويل إلى النمط النهاري'});
      await toggle.press('Enter');
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      expect(await page.evaluate(()=>localStorage.getItem('theme'))).toBe('light');
      if(reducedMotion==='reduce')await expect(body).toHaveCSS('transition-property','none');
    }finally{await context.close();}
  }
});
