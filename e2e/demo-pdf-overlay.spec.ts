import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { PRODUCTION_WORKSHEET_TEXT } from '../src/data/productionWorksheets';

const title='غطّينا النص بمستطيل أسود في PDF. هل صار آمنًا للمشاركة؟';
const marker='DEMO-PRIVATE-42';

for(const javaScriptEnabled of [true,false]){
  test(`visual PDF coverage is not evidence of text removal (scripts ${javaScriptEnabled})`,async({browser,baseURL})=>{
    const context=await browser.newContext({baseURL,javaScriptEnabled,viewport:{width:320,height:800}});
    try{
      const page=await context.newPage();
      await page.goto('/learn/production/20#demo-sharing-check');
      const summary=page.locator('#demo-sharing-check');
      await expect(summary).toBeFocused();
      const parent=summary.locator('..');
      if(!javaScriptEnabled&&await parent.getAttribute('open')===null) await summary.press('Enter');
      await expect(parent).toHaveAttribute('open','');
      const example=parent.getByRole('region',{name:title,exact:true});
      await expect(example.locator('bdi[dir="ltr"] code')).toHaveText(marker);
      await expect(example).toContainText('التغطية البصرية نجحت، لكن إزالة النص من الملف فشلت');
      await expect(example).toContainText('نسخة مشاركة جديدة من المحتوى المصرّح به فقط');
      await expect(example).toContainText('عدم العثور على علامة واحدة مش شهادة خلو الملف');
      await expect(example).toContainText('لا تستخدم ملفًا حقيقيًا حساسًا');
      await expect(example).toContainText('لا ترفع الملف إلى أداة خارجية');
      const layer=example.getByRole('link',{name:'راجع الفرق بين شكل الصفحة وطبقة النص'});
      await expect(layer).toHaveAttribute('href','/learn/production/18#release-pdf-text-layer');
      expect((await layer.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      const forward=example.getByRole('link',{name:'افتح قالب فحص إزالة النص قبل المشاركة'});
      expect((await forward.boundingBox())!.height).toBeGreaterThanOrEqual(44);
      await forward.press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-case-study-worksheet');
      const worksheet=page.locator('#demo-case-study-worksheet');
      const panel=worksheet.locator('..');
      if(!javaScriptEnabled&&await panel.getAttribute('open')===null) await worksheet.press('Enter');
      const field=panel.getByRole('textbox',{name:'قالب Markdown'});
      await expect(field).toHaveValue(PRODUCTION_WORKSHEET_TEXT[20]);
      await expect(field).toHaveValue(/إذا أزلت مادة داخلية من ملف PDF:.*النص القابل للاستخراج والطبقات والتعليقات والمرفقات والبيانات الوصفية.*إذن المشاركة أو غير مؤكّد/);
      await expect(field).not.toHaveValue(/DEMO-PRIVATE-42|التغطية البصرية نجحت/);
      const [file]=await Promise.all([page.waitForEvent('download'),panel.getByRole('link',{name:'تنزيل القالب: case-study.md',exact:true}).press('Enter')]);
      expect(readFileSync(await file.path(),'utf8')).toBe(await field.inputValue());
      await panel.getByRole('link',{name:'راجع مثال النص المخفي بصريًا في PDF'}).press('Enter');
      await expect(page).toHaveURL('/learn/production/20#demo-pdf-overlay');
      await expect(example.getByRole('heading')).toBeFocused();
      await expect(example.getByRole('heading')).toBeInViewport();
      await page.evaluate(()=>{document.documentElement.style.fontSize='32px';});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
    }finally{await context.close();}
  });
}

test('an actual printed synthetic PDF retains covered text but a clean source does not',async({page},testInfo)=>{
  const allowed='DEMO-RESULT: synthetic fixture accepted';
  const style='body{font-family:sans-serif;font-size:18px}.line{position:relative;width:300px;height:40px}.cover{position:absolute;inset:0;background:#000;print-color-adjust:exact;-webkit-print-color-adjust:exact}';
  await page.setContent('<style>'+style+'</style><p>'+allowed+'</p><div class="line"><span id="marker">'+marker+'</span><div class="cover" aria-hidden="true"></div></div>');
  const covered=await page.locator('.line').evaluate(el=>{
    const text=el.querySelector('#marker')!.getBoundingClientRect(),mask=el.querySelector('.cover')!.getBoundingClientRect();
    const center=document.elementFromPoint(text.x+text.width/2,text.y+text.height/2);
    return mask.left<=text.left&&mask.right>=text.right&&mask.top<=text.top&&mask.bottom>=text.bottom&&center?.className==='cover';
  });
  expect(covered).toBe(true);
  const first=testInfo.outputPath('covered-synthetic-only.pdf');
  await page.pdf({path:first,format:'A4',printBackground:true});
  const parsed=spawnSync('pdftotext',[first,'-'],{encoding:'utf8'});
  expect(parsed.status,parsed.stderr).toBe(0);
  expect(parsed.stdout).toContain(allowed);
  expect(parsed.stdout).toContain(marker);
  await page.setContent('<style>'+style+'</style><p>'+allowed+'</p>');
  const second=testInfo.outputPath('clean-synthetic-only.pdf');
  await page.pdf({path:second,format:'A4',printBackground:true});
  const clean=spawnSync('pdftotext',[second,'-'],{encoding:'utf8'});
  expect(clean.status,clean.stderr).toBe(0);
  expect(clean.stdout).toContain(allowed);
  expect(clean.stdout).not.toContain(marker);
});
