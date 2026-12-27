import { expect, test, type Browser, type Page } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const slug = 'tailwind-css-responsive';
const route = '/learn/' + slug;
const id = 'tailwind-intrinsic-width-proof';
const title = 'مختبر التجاوب: ليش المعرّف الطويل قصّ خيار القراءة رغم أن الصفحة ما بتتمرّر؟';
const serial = 'BHLAB2026QADEVICESERIAL000000001REVCABCDEF123456';

async function measure(page: Page) {
  return page.locator('.card').evaluateAll(cards => cards.map(card => {
    const action=card.querySelector('a')!,code=card.querySelector('code')!;
    const a=action.getBoundingClientRect(),b=card.getBoundingClientRect();
    const range=document.createRange();range.selectNodeContents(code);
    return {
      kind:(card as HTMLElement).dataset.case,
      inside:a.left>=b.left-.1 && a.right<=b.right+.1,
      textFits:code.scrollWidth<=code.clientWidth,
      lines:range.getClientRects().length,
      serial:code.textContent,
      actionWidth:a.width,actionHeight:a.height,
    };
  }));
}

async function runFixture(browser: Browser, source: string) {
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try {
    const page=await context.newPage(),network:string[]=[];
    page.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    await page.setContent(source);
    for(const width of [320,1280]){
      await page.setViewportSize({width,height:800});
      for(const direction of ['rtl','ltr']){
        await page.evaluate(dir=>{document.documentElement.dir=dir;},direction);
        const rows=await measure(page);
        expect(rows.map(row=>row.kind)).toEqual(['clip','wrap','shrink','fixed']);
        expect(rows.every(row=>row.serial===serial)).toBe(true);
        expect(rows.every(row=>row.actionWidth>=44&&row.actionHeight>=44)).toBe(true);
        expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(width);
        if(width===320){
          expect(rows.map(row=>row.inside)).toEqual([false,false,true,true]);
          expect(rows.map(row=>row.textFits)).toEqual([true,true,false,true]);
          expect(rows.slice(0,3).map(row=>row.lines)).toEqual([1,1,1]);
          expect(rows[3].lines).toBeGreaterThan(1);
        }else{
          expect(rows.every(row=>row.inside&&row.textFits&&row.lines===1)).toBe(true);
        }
      }
    }
    await page.setViewportSize({width:320,height:800});
    await page.evaluate(()=>{document.documentElement.dir='rtl';});
    const link=page.locator('[data-case="fixed"]').getByRole('link',{name:'اقرأ',exact:true});
    await link.focus();
    await expect(link).toBeFocused();
    expect(await link.evaluate(el=>getComputedStyle(el).outlineStyle)).not.toBe('none');
    await link.press('Enter');
    await expect(page.locator('#record')).toBeFocused();
    expect(network).toEqual([]);

    // Mutation checks use fresh native documents. Removing either correction
    // breaks an independent geometry requirement even though page width fits.
    for(const [remove,inside,textFits] of [
      ['.fixed .info{min-inline-size:0}',false,true],
      ['.fixed .serial{overflow-wrap:break-word}',true,false],
    ] as const){
      expect(source).toContain(remove);
      const broken=await context.newPage();
      await broken.setContent(source.replace(remove,''));
      const result=(await measure(broken)).find(row=>row.kind==='fixed')!;
      expect([result.inside,result.textFits]).toEqual([inside,textFits]);
      expect([result.inside,result.textFits]).not.toEqual([true,true]);
      expect(result.serial).toBe(serial);
      await broken.close();
    }
  }finally{await context.close();}
}

for(const javaScriptEnabled of [true,false]){
  test('native intrinsic card width exposes clipping and text overflow in both directions (scripts '+javaScriptEnabled+')',async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto(route+'#'+id);
      const lab=page.getByRole('region',{name:title,exact:true});
      await expect(lab.getByRole('heading')).toBeFocused();
      const source=(await lab.locator('pre code').textContent())!;
      await runFixture(browser,source);
      const summary=lab.locator('summary');
      expect((await summary.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await summary.press('Enter');
      await expect(lab.locator('details')).toContainText('لا يصغّر الحد الأدنى المحسوب');
      await expect(lab.locator('details')).toContainText('محتواه أعرض من صندوقه');
      await expect(lab).toContainText('لا يثبت بناء Tailwind');
      if(javaScriptEnabled){
        await context.grantPermissions(['clipboard-read','clipboard-write']);
        await lab.getByRole('button',{name:'نسخ مختبر انكماش البطاقة والتفاف النص'}).press('Enter');
        await expect.poll(()=>page.evaluate(()=>navigator.clipboard.readText())).toBe(source);
      }
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس الدرس'}).press('Enter');
      await expect(page.locator('#reader-example-index-link-'+id)).toBeFocused();
      await lab.getByRole('link',{name:'راجع اختبار القص المرئي قبل حلّ النص الطويل'}).press('Enter');
      await expect(page.locator('#tailwind-clipped-control-proof')).toBeFocused();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('both extracted archives preserve native intrinsic card width and independent scope',async({page,browser},testInfo)=>{
  await page.goto(route+'#'+id);
  const source=(await page.getByRole('region',{name:title,exact:true}).locator('pre code').textContent())!;
  await page.goto('/dashboard');
  await expect(page.getByTestId('archive-readiness')).toContainText('الحزمتان جاهزتان للتجهيز',{timeout:30000});
  const context=await browser.newContext({offline:true,javaScriptEnabled:false,viewport:{width:320,height:800}});
  try{
    const reader=await context.newPage(),network:string[]=[];
    reader.on('request',request=>{if(/^https?:/.test(request.url()))network.push(request.url());});
    for(const [label,kind] of [['تنزيل مواد المسار فقط','materials'],['تنزيل الحزمة مع سجلاتي','personal']] as const){
      const [file]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:label,exact:true}).press('Enter')]);
      const root=testInfo.outputPath(kind);
      const unpack=spawnSync('python3',['-m','zipfile','-e',await file.path(),root],{encoding:'utf8'});
      expect(unpack.status,unpack.stderr).toBe(0);
      const folder=root+'/course/topics/'+slug+'/';
      await reader.goto(pathToFileURL(folder+'lesson.html').href);
      const entry=reader.locator('#archive-example-link-'+id);
      await entry.press('Enter');
      const lab=reader.getByRole('region',{name:title,exact:true});
      const actual=(await lab.locator('pre code').textContent())!;
      expect(actual).toBe(source);
      await runFixture(browser,actual);
      await lab.locator(':scope > details > summary').press('Enter');
      await expect(lab).toContainText('محتواه أعرض من صندوقه');
      expect(readFileSync(folder+'learning-summary.md','utf8')).toContain('min-inline-size:0 يسمح بالانكماش لكنه لا يضمن التفاف النص');
      expect(readFileSync(folder+'rubric-evidence-'+slug+'.md','utf8')).toContain('لم يُفحص بعد');
      await lab.getByRole('link',{name:'ارجع لنفس المثال في فهرس هذا الملف'}).press('Enter');
      await expect(entry).toBeFocused();
      expect(await reader.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
      expect(network).toEqual([]);
    }
  }finally{await context.close();}
});
